"""Evaluate the exported key streams, including their interpolated subframes."""
import numpy as np
from itertools import combinations
from formats import BONES, UUID, compare, json, tracks, Image, io, base64
from motion import rotation

def sample(keys,times):
    q=np.asarray(keys)
    i=np.clip(np.searchsorted(q[:,0],times,side='right')-1,0,len(q)-2)
    u=((times-q[i,0])/(q[i+1,0]-q[i,0]))[:,None]
    a,b,c,d=[q[np.clip(i+k,0,len(q)-1),1:] for k in (-1,0,1,2)]
    return b+0.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))

def boxes(model,clip,times):
    # Derive centres and axes directly from the exported cube and pivot coordinates.
    sign=np.array([-1,1,-1])
    origin={g['name']:np.array(g['origin'])*sign for g in model['groups']}
    lift=sample(clip['bones']['root']['position'],times)
    out={}
    for cube in model['elements']:
        if not cube['name'].endswith('_base'):continue
        n=cube['name'][:-5]
        bone=clip['bones'][n]
        R=np.array([rotation(a) for a in sample(bone['rotation'],times)])
        p=origin[n]+sample(bone['position'],times)+lift
        a,b=np.array(cube['from']),np.array(cube['to'])
        center=p+R@((a+b)*sign/2-origin[n])
        out[n]=(center,R,(b-a)/2)
    assert set(out)==set(BONES[1:])
    return out

def gap(A,B):
    a,U,u=A
    b,V,v=B
    # Separating axis test on all 3+3+9 axes of the two oriented boxes.
    X,Y=U.transpose(0,2,1),V.transpose(0,2,1)
    cross=np.cross(X[:,:,None,:],Y[:,None,:,:]).reshape(len(X),9,3)
    dirs=np.concatenate((X,Y,cross),axis=1)
    norm=np.linalg.norm(dirs,axis=2)
    dirs/=np.maximum(norm,1e-10)[:,:,None]
    distance=abs(np.einsum('ijk,ik->ij',dirs,a-b))-abs(dirs@U)@u-abs(dirs@V)@v
    distance[norm<1e-9]=-np.inf
    return distance.max(axis=1)

def contacts(m,clip):
    t=np.arange(clip['duration']*240+1)/240
    mesh=boxes(m,clip,t)
    pairs=[(arm,other) for arm in ['rightArm','leftArm'] for other in ['body','head','rightLeg','leftLeg']]
    pairs+=[('rightLeg','leftLeg'),('rightArm','leftArm')]
    results={}
    for a,b in pairs:
        g=gap(mesh[a],mesh[b])
        results[a+'/'+b]=(float(g.min()),float(t[g.argmin()]),int((g<0).sum()))
    return results

def validate(clip,idle,model,bed,template):
    assert clip['fps']==24 and set(clip['bones'])==set(BONES) and clip['loop']==(clip['name']=='nyron.web.repair')
    assert set(clip['bones']['root'])=={'position'}
    assert all(x==z==0 for t,x,y,z in clip['bones']['root']['position'])
    delta=0
    for n,channels in tracks(clip).items():
        if n in BONES:assert channels.keys()==idle['bones'][n].keys() and 'scale' not in channels
        else:assert set(channels)=={'rotation','position','scale'} and clip['scaleInterpolation']=='linear'
        for ch,values in channels.items():
            a=np.array(values)
            assert np.isfinite(a).all() and (np.diff(a[:,0])>0).all()
            assert a[0,0]==0 and a[-1,0]==clip['duration']
            assert (abs(a[:,0]*24-np.rint(a[:,0]*24))<1e-6).all()
            if ch=='rotation':assert (abs(np.diff(a[:,1:],axis=0))<180).all()
            if clip['loop']:
                assert np.array_equal(a[0,1:],a[-1,1:])
                assert np.array_equal(a[0,1:],a[1,1:]) and np.array_equal(a[-1,1:],a[-2,1:])
            elif n in BONES:delta=max(delta,float(abs(a[[0,-1],1:]-idle['bones'][n][ch][0][1:]).max()))
            else:assert (a[0,1:]==a[-1,1:]).all()
    assert not delta
    for key in ['meta','resolution','groups','elements','textures','outliner']:
        assert model[key]==template[key]
    tex=model['textures'][0]
    props='props' in clip
    assert tex['name']==('Silhouette und Requisiten.png' if props else 'Silhouette.png')
    im=Image.open(io.BytesIO(base64.b64decode(tex['source'].split(',')[1])))
    assert im.size==((256,256) if props else (64,64))
    im.verify()
    ids=[]
    def visit(obj):
        if isinstance(obj,dict):
            if 'uuid' in obj:ids.append(UUID(obj['uuid']))
            for v in obj.values():visit(v)
        elif isinstance(obj,list):
            for v in obj:visit(v)
    for k in ['groups','elements','textures','animations']:visit(model[k])
    assert len(set(ids))==len(ids)
    assert model['animations'][0]['name']==clip['name']
    count,bb_error,bed_error=compare(clip,model,bed)
    results=contacts(model,clip)
    assert all(v[0]>=0 for v in results.values()),results
    return count,len(ids),min(v[0] for v in results.values()),delta,bb_error,bed_error

def check_art(template,idle_model,rig,clip):
    from art import decode
    assert set(rig['groups'])==set(clip['props'])
    atlas=decode(rig['atlas'])
    assert atlas.size==(256,256) and atlas.crop((0,0,64,64)).getbbox() is None
    sheet=decode(template['textures'][0]['source'])
    assert sheet.crop((0,0,64,64)).tobytes()==decode(idle_model['textures'][0]['source']).tobytes()
    sheet.paste((0,0,0,0),(0,0,64,64))
    assert sheet.tobytes()==atlas.tobytes()
    for x,y,r,b in rig['uv'].values():
        assert 0<=x<r<=256 and 0<=y<b<=256 and (x>=64 or y>=64)
    assert template['elements'][:12]==idle_model['elements']
    assert template['groups'][:7]==idle_model['groups']
    assert template['outliner'][0]==idle_model['outliner'][0]
    groups={g['name']:g['uuid'] for g in template['groups']}
    elems={e['uuid']:e for e in template['elements']}
    for n,g in rig['groups'].items():
        node=next(o for o in template['outliner'] if o['uuid']==groups[n])
        for child,c in zip(node['children'],g['cubes'],strict=True):
            box=elems[child]
            half=(np.array(box['to'])-box['from'])/2
            assert np.allclose(half,np.array(c['size'])/2,atol=.00001)
            assert np.allclose((np.array(box['from'])+half)*[-1,1,-1],c['center'])
            assert np.allclose(np.array(box['rotation'])*[-1,1,-1],c.get('rotation',[0,0,0]))
            for face,source in box['faces'].items():
                uv=rig['uv'][c.get('faces',{}).get(face,c['material'])]
                x,y,r,b=source['uv']
                assert [min(x,r),min(y,b),max(x,r),max(y,b)]==uv
