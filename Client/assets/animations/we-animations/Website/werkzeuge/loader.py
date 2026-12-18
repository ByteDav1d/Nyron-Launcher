"""Free model and glTF 2.0 export. Units are pixels until serialization."""
import json,struct,base64,io
import numpy as np
from PIL import Image
from symbols import *
from formats import uid,dump
DIR=WEB/'Objekte'
from symbol_export import faces,FACES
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
        a=dict(name=name,length=.8,loop='loop',snapping=24,uuid=id(name),animators={})
        for f in range(length+1):
            for (g,ch),v in motion(name,f).items():
                keys=a['animators'].setdefault(id(g),dict(type='bone',name=g,keyframes=[]))['keyframes']
                if ch=='rotation':v=[-v[0],-v[1],v[2]]
                if ch=='translation':v=((np.array(v)-rest[g,ch])*[-1,1,1]).tolist()
                keys.append(dict(time=min(.8,round(f/24,8)),channel='rotation' if ch=='rotation' else 'position' if ch=='translation' else 'scale',
                    interpolation='linear',uuid=id(name+g+ch+str(f)),data_points=[dict(zip('xyz',map(str,v)))]))
        obj['animations'].append(a)
    obj['outliner']=[dict(uuid=id('stage'),children=obj['outliner'],isOpen=True)]
    obj['groups'].append(dict(name='stage',uuid=id('stage'),origin=[0,0,0],rotation=[0]*3,color=2))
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
    doc['nodes'].append(dict(name='stage',children=[0]))
    doc['scenes'][0]['nodes']=[1]
    for name,length in LENGTH.items():
        time=add(np.minimum(np.arange(length+1)/24,.8),'SCALAR')
        anim=dict(name=name,samplers=[],channels=[])
        for j,(g,ch) in enumerate(motion(name,0)):
            values=[]
            for f in range(length+1):
                v=motion(name,f)[g,ch]
                if ch=='translation':values.append((np.array(PIVOTS[g])+v)/16)
                else:values.append(quat(v) if ch=='rotation' else v)
            out=add(values,'VEC4' if ch=='rotation' else 'VEC3')
            anim['samplers'].append(dict(input=time,output=out,interpolation='LINEAR'))
            anim['channels'].append(dict(sampler=j,target=dict(node=list(PIVOTS).index(g),path=ch)))
        doc['animations'].append(anim)
    doc['buffers']=[dict(byteLength=len(raw))]
    def chunk(tag,b,pad):
        b+=pad*(-len(b)%4)
        return struct.pack('<I4s',len(b),tag)+b
    body=chunk(b'JSON',json.dumps(doc,separators=(',',':')).encode(),b' ')+chunk(b'BIN\0',raw,b'\0')
    (DIR/(title+'.glb')).write_bytes(struct.pack('<4sII',b'glTF',2,len(body)+12)+body)
from render import save_video,ffmpeg
from symbol_preview import draw
TITLE='Lade-Würfel'
LENGTH={'roll':20}
PIVOTS=dict(cube=[0,8,0],stage=[0,0,0])
def motion(name,f):
    f=min(19.2,f)
    u=smooth((f-2)/12)
    a=pi*u/2
    squash=np.interp(f,[0,14,15,17,19.2],[1,1,.89,1.035,1])
    shift=-16*smooth(f/19.2)
    return {('cube','translation'):[8*(1-cos(a)+sin(a)),8*((cos(a)+sin(a))*squash-1),0],
        ('cube','rotation'):[0,0,-90*u],('cube','scale'):[squash,1/np.sqrt(squash),1/np.sqrt(squash)],
        ('stage','translation'):[shift,0,0]}
def pattern():
    tile=Image.new('RGB',(16,16))
    for y in range(16):
        for x in range(16):
            i,j=sorted([min(x,15-x),min(y,15-y)])
            color='752b98' if i==0 else 'df99ff' if i==1 else 'a744c7' if i==2 else 'c45ff0'
            if (i,j) in [(1,1),(3,3),(4,4),(7,7)]:color='f4cbff'
            if (i,j) in [(3,6),(3,7),(5,5),(5,6),(5,7)]:color='943abf'
            tile.putpixel((x,y),tuple(bytes.fromhex(color)))
    assert np.array_equal(np.array(tile),np.rot90(np.array(tile)))
    im=Image.new('RGB',(128,128))
    im.paste(tile)
    raw=io.BytesIO()
    im.save(raw,format='PNG')
    return raw.getvalue()
class View:
    i=1
    groups=['cube']
    pivots=PIVOTS
    def motion(self,name,f):
        m=motion(name,f)
        m['cube','translation'][0]+=m['stage','translation'][0]
        m['cube','translation'][1]+=2
        return m
def create():
    boxes={'cube':[([0,8,0],[16,16,16],0,0)]}
    png=pattern()
    project(TITLE,boxes,png)
    glb(TITLE,boxes,png)
    p=[];rect=[]
    for n,v,r in faces(*boxes['cube'][0]):
        p.append(v[[0,1,3]])
        rect.append(r)
    model=(View(),np.array(p),np.array(rect),np.zeros(6),np.array(Image.open(io.BytesIO(png))))
    def frame(f,size=480,alpha=False):
        width=round(size*1.22)
        q=(width-size)//2
        return draw(model,'roll',f,width,alpha).crop((q,q,q+size,q+size))
    assert np.abs(np.asarray(frame(0),float)-np.asarray(frame(19.2),float)).mean()<.1
    frames=[frame((f*5%96)/5) for f in range(96)]
    save_video(frames,WEB/'Vorschau'/(TITLE+'.mp4'),ffmpeg())
    frame(8,600,True).save(WEB/'Standbilder'/(TITLE+'.png'))
    sheet=Image.new('RGBA',(768,64))
    for j in range(12):sheet.paste(frame(j*1.6,64,True),(j*64,0))
    sheet.save(DIR/(TITLE+'.png'))
    contact=Image.new('RGB',(1280,640))
    for j in range(8):contact.paste(frame(j*2.4,320),(j%4*320,j//4*320))
    contact.save(WEB/'Vorschau'/(TITLE+' - Kontaktbogen.png'))
if __name__=='__main__':create()
