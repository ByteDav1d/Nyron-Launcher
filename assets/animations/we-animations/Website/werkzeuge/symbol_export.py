"""Free model and glTF 2.0 export. Units are pixels until serialization."""
import json,struct,base64,io
import numpy as np
from PIL import Image
from symbols import *
from formats import uid,dump
DIR=WEB/'Objekte'
FACES=['east','west','up','down','south','north']

def tile(m,size):
    u,v=m%8*16,m//8*16
    return [u,v,u+min(16,max(1,round(size[0]*2))),v+min(16,max(1,round(size[1]*2)))]
def faces(c,size,m,angle):
    mat=rotation(2,angle)
    for i,(axis,right,down) in enumerate([(1,-3,-2),(-1,3,-2),(2,1,3),(-2,1,-3),(3,1,-2),(-3,-1,-2)]):
        def vec(j):return np.eye(3)[abs(j)-1]*np.sign(j)
        n=vec(axis)
        a,b=vec(right)*size,vec(down)*size
        p=c+(n*size-a-b)/2
        yield mat@n,(np.array([p,p+a,p+a+b,p+b])-c)@mat.T+c,tile(m,[abs(a).sum(),abs(b).sum()])
def project(title,boxes,png):
    def id(s):return uid(title+'/'+str(s))
    tex=dict(name=title+'.png',id='0',uuid=id('atlas'),internal=True,width=128,height=128,uv_width=128,uv_height=128,
             source='data:image/png;base64,'+base64.b64encode(png).decode())
    rest=motion('hover_in',0)
    obj=dict(name=title,meta=dict(format_version='5.0',model_format='free',box_uv=False),resolution=dict(width=128,height=128),
             groups=[],outliner=[],textures=[tex],elements=[],animations=[])
    for g,items in boxes.items():
        node=dict(uuid=id(g),children=[],isOpen=False)
        obj['outliner'].append(node)
        offset=np.array(rest.get((g,'translation'),[0]*3))
        obj['groups'].append(dict(name=g,uuid=id(g),origin=(PIVOTS[g]+offset).tolist(),rotation=[0]*3,color=2))
        for i,(c,s,m,t) in enumerate(items):
            c=(np.array(c)+offset).tolist()
            h=np.array(s)/2
            name=g+'_'+str(i)
            uv={face:dict(uv=rect,texture=0) for face,(_,_,rect) in zip(FACES,faces(c,s,m,t))}
            obj['elements'].append(dict(type='cube',name=name,uuid=id(name),origin=c,box_uv=False,
                rotation=[0,0,t],faces=uv,**{'from':(c-h).tolist(),'to':(c+h).tolist()}))
            node['children'].append(id(name))
    for name,length in LENGTH.items():
        a=dict(name=name,length=length/24,loop='loop' if name=='hover_loop' else 'once',snapping=24,uuid=id(name),animators={})
        for f in range(length+1):
            for (g,ch),v in motion(name,f).items():
                keys=a['animators'].setdefault(id(g),dict(type='bone',name=g,keyframes=[]))['keyframes']
                if ch=='rotation':v=[-v[0],-v[1],v[2]]
                if ch=='translation':v=((np.array(v)-rest[g,ch])*[-1,1,1]).tolist()
                keys.append(dict(time=round(f/24,8),channel='rotation' if ch=='rotation' else 'position' if ch=='translation' else 'scale',
                    interpolation='linear',uuid=id(name+g+ch+str(f)),data_points=[dict(zip('xyz',map(str,v)))]))
        obj['animations'].append(a)
    dump(DIR/(title+'.bbmodel'),obj)
def glb(title,boxes,png):
    raw=bytearray()
    doc=dict(asset=dict(version='2.0',generator='Nyron'),scene=0,scenes=[dict(nodes=list(range(len(boxes))))],nodes=[],meshes=[],animations=[],
        buffers=[],bufferViews=[],accessors=[],samplers=[dict(magFilter=9728,minFilter=9728)],
        textures=[dict(source=0,sampler=0)],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),
        metallicFactor=0,roughnessFactor=1))])
    def view(data):
        raw.extend(bytes(-len(raw)%4))
        doc['bufferViews'].append(dict(buffer=0,byteOffset=len(raw),byteLength=len(data)))
        raw.extend(data)
        return len(doc['bufferViews'])-1
    def add(data,typ,idx=False):
        a=np.array(data,dtype='<u2' if idx else '<f4').reshape(-1,dict(SCALAR=1,VEC3=3,VEC2=2,VEC4=4)[typ])
        info=dict(bufferView=view(a.tobytes()),componentType=5123 if idx else 5126,count=len(a),type=typ)
        if typ in ('SCALAR','VEC3'):info.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        doc['accessors'].append(info)
        return len(doc['accessors'])-1
    doc['images']=[dict(mimeType='image/png',bufferView=view(png))]
    for j,(g,items) in enumerate(boxes.items()):
        node=dict(name=g,mesh=j,translation=(np.array(PIVOTS[g])/16).tolist())
        for (target,ch),v in motion('hover_in',0).items():
            if target==g:node[ch]=quat(v) if ch=='rotation' else v if ch=='scale' else ((np.array(PIVOTS[g])+v)/16).tolist()
        doc['nodes'].append(node)
        positions=[];normals=[];uv=[];indices=[]
        for c,s,m,t in items:
            for n,p,(u,v,x,y) in faces(c,s,m,t):
                k=len(positions)
                indices.extend([k,k+2,k+1,k,k+3,k+2])
                positions.extend((p-PIVOTS[g])/16)
                normals.extend([n]*4)
                uv.extend([[u,v],[x,v],[x,y],[u,y]])
        attr=dict(POSITION=add(positions,'VEC3'),NORMAL=add(normals,'VEC3'),TEXCOORD_0=add(np.array(uv)/128,'VEC2'))
        doc['meshes'].append(dict(primitives=[dict(attributes=attr,material=0,indices=add(indices,'SCALAR',True))]))
    for name,length in LENGTH.items():
        time=add(np.arange(length+1)/24,'SCALAR')
        anim=dict(name=name,samplers=[],channels=[])
        for j,(g,ch) in enumerate(motion(name,0)):
            values=[]
            for f in range(length+1):
                v=motion(name,f)[g,ch]
                if ch=='translation':values.append((np.array(PIVOTS[g])+v)/16)
                else:values.append(quat(v) if ch=='rotation' else v)
            out=add(values,'VEC4' if ch=='rotation' else 'VEC3')
            anim['samplers'].append(dict(input=time,output=out,interpolation='LINEAR'))
            anim['channels'].append(dict(sampler=j,target=dict(node=list(boxes).index(g),path=ch)))
        doc['animations'].append(anim)
    doc['buffers']=[dict(byteLength=len(raw))]
    def chunk(tag,b,pad):
        b+=pad*(-len(b)%4)
        return struct.pack('<I4s',len(b),tag)+b
    body=chunk(b'JSON',json.dumps(doc,separators=(',',':')).encode(),b' ')+chunk(b'BIN\0',raw,b'\0')
    (DIR/(title+'.glb')).write_bytes(struct.pack('<4sII',b'glTF',2,len(body)+12)+body)
def create(i):
    global LENGTH,PIVOTS,motion
    icon=Icon(i)
    LENGTH,PIVOTS,motion=icon.length,icon.pivots,icon.motion
    project(icon.title,icon.groups,atlas())
    glb(icon.title,icon.groups,atlas())
    print(icon.title,(DIR/(icon.title+'.glb')).stat().st_size)
if __name__=='__main__':
    for i in range(6):create(i)
