"""Validate serialized GLB chunks and the matching free-format project."""
import io,struct,json,base64,importlib.util
import numpy as np
from PIL import Image
from symbol_export import DIR,Icon,TITLES,rotation,quat
def check(title):
    icon=Icon(TITLES.index(title))
    PIVOTS,LENGTH,motion=icon.pivots,icon.length,icon.motion
    rest=motion('hover_in',0)
    def pose(name,f):
        return {k:np.array(quat(v) if k[1]=='rotation' else v) for k,v in motion(name,f).items()}
    clips=list(LENGTH)
    for a,b in zip(clips,clips[1:]+clips[:1]):
        start=pose(b,0)
        end=pose(a,LENGTH[a])
        assert start.keys()==end.keys()
        for k,v in start.items():
            assert np.allclose(v,end[k]) or (k[1]=='rotation' and np.allclose(v,-end[k])),(a,b,k,v,end[k])
    data=(DIR/(title+'.glb')).read_bytes()
    assert len(data)<=80000
    magic,version,length,j,tag=struct.unpack_from('<4sIII4s',data)
    assert (magic,version,length,tag)==(b'glTF',2,len(data),b'JSON') and j%4==0
    doc=json.loads(data[20:20+j])
    size,tag=struct.unpack_from('<I4s',data,20+j)
    binary=data[28+j:]
    assert tag==b'BIN\0' and size==len(binary)==doc['buffers'][0]['byteLength'] and size%4==0
    assert doc['asset']['version']=='2.0' and doc['samplers']==[dict(magFilter=9728,minFilter=9728)]
    assert len(doc['images'])==len(doc['textures'])==len(doc['materials'])==1
    mat=doc['materials'][0]['pbrMetallicRoughness']
    assert mat['metallicFactor']==0 and mat['roughnessFactor']==1
    def view(i):
        v=doc['bufferViews'][i]
        a=v['byteOffset'];b=a+v['byteLength']
        assert 0<=a<b<=size and a%4==0
        return binary[a:b]
    def array(i):
        a=doc['accessors'][i]
        arr=np.frombuffer(view(a['bufferView']),{5126:'<f4',5123:'<u2'}[a['componentType']]).reshape(a['count'],-1)
        assert np.isfinite(arr).all()
        if 'min' in a:assert np.allclose(arr.min(0),a['min']) and np.allclose(arr.max(0),a['max'])
        return arr
    png=view(doc['images'][0]['bufferView'])
    im=Image.open(io.BytesIO(png))
    assert im.size==(128,128) and im.format=='PNG'
    im.verify()
    bb=json.loads((DIR/(title+'.bbmodel')).read_bytes())
    assert bb['meta']['model_format']=='free' and bb['meta']['format_version']=='5.0'
    assert len(bb['textures'])==1 and base64.b64decode(bb['textures'][0]['source'].split(',')[1])==png
    assert [n['name'] for n in doc['nodes']]==list(PIVOTS)
    ids=[g['uuid'] for g in bb['groups']+bb['elements']+bb['textures']+bb['animations']]
    elements={e['uuid']:e for e in bb['elements']}
    groups=bb['outliner']
    count=0
    for node,g,group in zip(doc['nodes'],bb['groups'],groups,strict=True):
        assert group['uuid']==g['uuid'] and node['name']==g['name']
        assert np.allclose(np.array(node['translation'])*16,g['origin'])
        p=doc['meshes'][node['mesh']]['primitives'][0]
        xyz,n,uv=[array(p['attributes'][key]) for key in ('POSITION','NORMAL','TEXCOORD_0')]
        idx=array(p['indices']).reshape(-1,3)
        assert idx.max()<len(xyz) and uv.min()>=0 and uv.max()<=1
        a,b,c=xyz[idx].transpose(1,0,2)
        assert (np.sum(np.cross(b-a,c-a)*n[idx[:,0]],axis=1)>0).all()
        for key,verts in zip([x for x in group['children'] if isinstance(x,str)],xyz.reshape(-1,24,3),strict=True):
            e=elements[key]
            pts=(verts*16+g['origin']-e['origin'])@rotation(2,e['rotation'][2])+e['origin']
            assert np.allclose(pts.min(0),elements[key]['from'],atol=1e-5)
            assert np.allclose(pts.max(0),elements[key]['to'],atol=1e-5)
            count+=1
    assert len(elements)==count
    for anim,ba,name in zip(doc['animations'],bb['animations'],LENGTH,strict=True):
        assert anim['name']==ba['name']==name and ba['loop']==('loop' if name=='hover_loop' else 'once') and ba['snapping']==24
        assert len(anim['channels'])==len(motion(name,0))
        for ch in anim['channels']:
            target=ch['target']
            g=bb['groups'][target['node']]
            sampler=anim['samplers'][ch['sampler']]
            xs=array(sampler['input']).ravel()
            values=array(sampler['output'])
            assert np.allclose(xs,np.arange(LENGTH[name]+1)/24,atol=2e-6,rtol=0) and sampler['interpolation']=='LINEAR'
            path=target['path']
            channel={'rotation':'rotation','translation':'position','scale':'scale'}[path]
            keys=[k for k in ba['animators'][g['uuid']]['keyframes'] if k['channel']==channel]
            for f,(v,key) in enumerate(zip(values,keys,strict=True)):
                ids.append(key['uuid'])
                vec=motion(name,f)[g['name'],path]
                assert path==target['path'] and abs(key['time']-f/24)<1e-7
                actual=[float(key['data_points'][0][k]) for k in 'xyz']
                if path=='rotation':
                    theta=np.radians(sum(vec))/2
                    assert np.allclose(actual,np.array(vec)*[-1,-1,1])
                    assert np.allclose(v,quat(vec),atol=1e-6)
                elif path=='scale':
                    assert np.allclose(actual,vec) and np.allclose(v,vec)
                else:
                    offset=rest[g['name'],path]
                    assert np.allclose(actual,(np.array(vec)-offset)*[-1,1,1]) and np.allclose(v*16,np.array(g['origin'])+np.array(vec)-offset,atol=1e-5)
            if name=='hover_loop':
                assert np.allclose(values[0],values[-1],atol=1e-6) or (path=='rotation' and np.allclose(values[0],-values[-1],atol=1e-6))
    assert len(ids)==len(set(ids))
    if importlib.util.find_spec('trimesh'):
        import trimesh
        assert trimesh.load(str(DIR/(title+'.glb')),force='scene').geometry
    if importlib.util.find_spec('pygltflib'):
        from pygltflib import GLTF2
        assert len(GLTF2().load(str(DIR/(title+'.glb'))).animations)==3
    return count,len(data),len(ids)


def gear_clearance():
    ic=Icon(3)
    a,b=ic.groups.values()
    def sat(h,k):
     a,b=h[:2],k[:2]
     u,v=h[2:4],k[2:4]
     p,q=h[4:],k[4:]
     return max(abs((a-b)@axis)-sum(abs(w@axis) for w in [u,v,p,q]) for axis in [u/np.linalg.norm(u),v/np.linalg.norm(v),p/np.linalg.norm(p),q/np.linalg.norm(q)])
    def pose(j,t):
     pos=np.array(list(ic.pivots.values())[j])[:2]
     for idx,(c,s,m,alpha) in enumerate([a,b][j]):
      mat=rotation(2,t+alpha)[:2,:2]
      yield np.r_[pos+rotation(2,t)[:2,:2]@(np.array(c[:2])-pos),mat[:,0]*s[0]/2,mat[:,1]*s[1]/2]
    best=(10,)
    for t in np.arange(0,30,.125):
     aa,bb=list(pose(0,t)),list(pose(1,-1.5*t))
     for i,x in enumerate(aa):
      for j,y in enumerate(bb):
       if np.sum((x[:2]-y[:2])**2)<20:best=min(best,(sat(x,y),i,j,t))
    assert best[0]>0
    return best[0]
