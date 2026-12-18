"""Compile an offline preview from actual Nyron tracks, GLB buffers and pixel atlases."""
import json,struct,io,base64
import numpy as np
from formats import WEB,TOOLS,Image
from motion import rotation
from symbol_export import faces
def read(p):return json.loads((WEB/p).read_bytes())
def png(b):return 'data:image/png;base64,'+base64.b64encode(b).decode()
def face(p,uv):return np.round(np.array([*p[[0,1,3]].flatten(),*uv]),6).tolist()
def object_scene(item):
    raw=(WEB/item['file']).read_bytes()
    magic,version,length,j,tag=struct.unpack_from('<4sIII4s',raw)
    assert (magic,version,length,tag)==(b'glTF',2,len(raw),b'JSON')
    doc=json.loads(raw[20:20+j])
    size,tag=struct.unpack_from('<I4s',raw,20+j)
    buf=raw[28+j:]
    assert tag==b'BIN\0' and size==len(buf) and doc['buffers'][0]['byteLength']==size
    assert doc['samplers']==[dict(magFilter=9728,minFilter=9728)]
    mat=doc['materials'][0]['pbrMetallicRoughness']
    assert mat['metallicFactor']==0 and mat['roughnessFactor']==1
    def view(i):
        v=doc['bufferViews'][i];a=v['byteOffset'];b=a+v['byteLength']
        assert a%4==0 and b<=size
        return buf[a:b]
    def arr(i):
        a=doc['accessors'][i]
        result=np.frombuffer(view(a['bufferView']),{5126:'<f4',5123:'<u2'}[a['componentType']]).reshape(a['count'],-1)
        assert np.isfinite(result).all()
        return result.astype(float)
    texture=view(doc['images'][0]['bufferView'])
    assert len(doc['images'])==1 and Image.open(io.BytesIO(texture)).size==(128,128)
    nodes={}
    names=[n['name'] for n in doc['nodes']]
    def visit(i,parent):
        node=doc['nodes'][i];name=names[i]
        geo=[]
        if 'mesh' in node:
            p=doc['meshes'][node['mesh']]['primitives'][0]
            xyz=arr(p['attributes']['POSITION']).reshape(-1,4,3)*16
            uv=arr(p['attributes']['TEXCOORD_0']).reshape(-1,4,2)*128
            assert arr(p['indices']).max()<xyz.size/3 and uv.min()>=0 and uv.max()<=128
            geo=[face(q,r[[0,2]].flatten()) for q,r in zip(xyz,uv,strict=True)]
        nodes[name]=dict(parent=parent,base=(np.array(node.get('translation',[0,0,0]))*16).tolist(),faces=geo)
        for k in node.get('children',[]):visit(k,name)
    for i in doc['scenes'][0]['nodes']:visit(i,None)
    clips={}
    for anim in doc['animations']:
        tracks={}
        for channel in anim['channels']:
            target=channel['target'];path=target['path']
            sampler=anim['samplers'][channel['sampler']]
            assert sampler['interpolation']=='LINEAR'
            times=arr(sampler['input']).flatten()
            values=arr(sampler['output'])
            assert times[0]==0 and (np.diff(times)>0).all() and len(times)==len(values)
            if path=='translation':values*=16
            keys=np.column_stack([times,values]).round(7).tolist()
            tracks.setdefault(names[target['node']],{})[path]=keys
        clips[anim['name']]=dict(duration=round(float(times[-1]),7),tracks=tracks)
    assert list(clips)==item['animations']
    k=item['id']
    center,span,yaw,pitch={'island':(0,92,-17,16),'islandWinter':(0,92,-17,16),
        'key':(16,39,-25,12),'book':(12,40,-14,10),'chest':(15,46,-19,20),'gears':(13,38,-16,12),
        'figure':(15,41,-21,16),'palette':(15,42,-14,10),'loader':(10,33,-16,11)}[k]
    return dict(id=k,title=item['title'],kind=1,texture=png(texture),nodes=nodes,clips=clips,camera=[center,span,yaw,pitch])
def player_scene(item,base):
    clip=read(item['animation'])
    rig=read(item['rig']) if item.get('rig') else {}
    texture=Image.new('RGBA',(256,256))
    if 'atlas' in rig:texture=Image.open(io.BytesIO(base64.b64decode(rig['atlas'].split(',')[1]))).convert('RGBA')
    texture.paste(Image.open(io.BytesIO(base64.b64decode(base['textures'][0]['source'].split(',')[1]))),(0,0))
    data=io.BytesIO();texture.save(data,format='PNG')
    nodes={'root':dict(parent=None,base=[0]*3,faces=[])}
    sign=np.array([-1,1,-1])
    origins={g['name']:np.array(g['origin'])*sign for g in base['groups']}
    labels=['west','east','up','down','north','south']
    for cube in base['elements']:
        if not cube['name'].endswith('_base'):continue
        n=cube['name'][:-5]
        start,end=np.array(cube['from']),np.array(cube['to'])
        center=sign*(start+end)/2;size=end-start
        parts=[(n,center,origins[n])]
        if 'forearms' in rig and n.endswith('Arm'):
            size[1]=6
            lower=n.replace('Arm','Forearm')
            parts=[(n,center+[0,3,0],origins[n]),(lower,center-[0,3,0],np.array(rig['forearms'][lower]['origin']))]
        for name,c,o in parts:
            geo=[]
            for l,(_,v,_) in zip(labels,faces(c-o,size,0,0)):
                uv=cube['faces'][l]['uv']
                geo.append(face(v,uv))
            nodes[name]=dict(parent='root',base=o.tolist(),faces=geo)
    for n,g in rig.get('groups',{}).items():
        geo=[]
        for c in g['cubes']:
            mat=rotation(c.get('rotation',[0,0,0]))
            for l,(_,v,_) in zip(labels,faces(np.zeros(3),c['size'],0,0)):
                uv=rig['uv'][c.get('faces',{}).get(l,c['material'])]
                geo.append(face(v@mat.T+c['center'],uv))
        nodes[n]=dict(parent=g['parent'],base=g['origin'],faces=geo)
    assert set(nodes)==set(clip['bones'])|set(clip.get('props',{}))
    k=item['id']
    camera={'sunbreak':[18,68,-19,10],'reading':[16,49,-16,8],'pushups':[14,46,-53,17],
            'welcome':[26,62,0,5],'cheer':[19,48,0,5],'repair':[16,44,-12,9],
            'unbox':[17,45,0,5],'paperplane':[17,46,0,5]}.get(k,[16,42,0,5])
    return dict(id=k,title=item['title'],kind=0,texture=png(data.getvalue()),nodes=nodes,
                clips=dict(play=dict(duration=clip['duration'],tracks={**clip['bones'],**clip.get('props',{})},loop=clip['loop'])),camera=camera)
def compile_page(catalog):
    base=read('Figur/Freuen nach dem Download - Breite Arme.bbmodel')
    scenes=[player_scene(c,base) for c in catalog['clips']]+[object_scene(c) for c in catalog['objects']]
    for p in read('Partikel/Partikel.json')['items']:
        scenes.append(dict(id=p['id'],title=p['name'],kind=2,texture=png((WEB/'Partikel'/p['sprite']).read_bytes()),particle=p,clips=dict(play=dict(duration=p['lifetimeSeconds']))))
    page=(TOOLS/'viewer.template').read_text(encoding='utf8')
    gaze=(WEB/'Referenz/Blickverfolgung.js').read_text(encoding='utf8').replace('export ','')
    (WEB/'Vorschau.html').write_text(page.replace('/*GAZE*/',gaze).replace('/*DATA*/',json.dumps(scenes,separators=(',',':'),ensure_ascii=False).replace('</','<\\/')),encoding='utf8')
