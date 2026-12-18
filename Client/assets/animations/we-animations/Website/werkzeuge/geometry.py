"""Sample prop tracks, including scale and contact with the exact base-layer arm cubes."""
import numpy as np
from motion import rotation
from checks import boxes,sample
from scenes import GRIPS

def world(rig,clip,times):
    out={}
    for n,g in rig['groups'].items():
        ch=clip['props'][n]
        R=np.array([rotation(x) for x in sample(ch['rotation'],times)])
        scale=np.array(ch['scale'])
        size=np.stack([np.interp(times,scale[:,0],scale[:,i]) for i in [1,2,3]],axis=1)
        center=sample(ch['position'],times)+g['origin']
        assert g['parent'] is None
        out[n]=(center,R,size)
    return out

def prop_boxes(rig,clip,times):
    out={}
    for n,(pos,R,k) in world(rig,clip,times).items():
        for i,c in enumerate(rig['groups'][n]['cubes']):
            center=pos+np.einsum('ijk,ik->ij',R,k*c['center'])
            axes=R@rotation(c.get('rotation',[0,0,0]))
            half=k*np.array(c['size'])/2
            out[n+'/'+str(i)]=(center,axes,half)
    return out

def check_grips(kind,clip,rig,model):
    t=np.arange(clip['duration']*240+1)/240
    mesh=boxes(model,clip,t)
    tips={}
    transforms=world(rig,clip,t)
    for n in GRIPS[kind]:
        P,R,k=transforms[n]
        # Cubes and group origins are authored around the contact point (0,0,0).
        c,arm,h=mesh[GRIPS[kind][n]]
        contact=t<=82/24 if n=='plane' else np.ones(len(t),dtype=bool)
        tips[n]=float(np.linalg.norm(P-(c-arm[:,:,1]*h[1]),axis=1)[contact].max())
        assert tips[n]<=.5,(n,tips[n])
        assert k.min()>=.0001 and k.max()==1
        if not clip['loop']:assert k[0].min()==k[-1].min()==.0001
    bounds=[]
    for name,(P,A,h) in prop_boxes(rig,clip,t).items():
        radius=np.einsum('ijk,ik->ij',abs(A),h)
        n=name.split('/')[0]
        if n=='plane' or n=='star' or n.startswith('glint'):
            # These are explicit exits. Bound up to release / start of final ascent.
            cutoff=82 if n=='plane' else 156
            selected=t<=cutoff/24
            assert np.all(transforms[n][2][t>=(121 if n=='plane' else 182)/24]<=.00011)
            P,radius=P[selected],radius[selected]
        bounds.append([(P-radius).min(0),(P+radius).max(0)])
    low=np.min(bounds,0)[0]
    high=np.max(bounds,0)[1]
    assert (low>=[-24,-2,-16]).all() and (high<=[24,48,16]).all(),(low,high)
    seam=0
    if kind=='lost':
        edges=[]
        for n,s in [('mapWest',1),('mapEast',-1)]:
            p,R,k=transforms[n]
            edges.append(np.stack([p+R@[s*6.5,y,0] for y in [-4,0,4]],axis=1))
        seam=float(np.max(np.linalg.norm((edges[0]-edges[1])[k.min(axis=1)>.999999],axis=2)))
        assert seam<.1,seam
    if kind=='repair':
        p,R,k=transforms['hammer']
        strike=p+R@[2.45,5.83,0]
        assert np.allclose(strike[[140,360]],[0,16.36,10.87],atol=.00001)
        assert strike[:,1].min()>=16.3599
        for frame in [140,360]:
            assert all(transforms['spark'+str(i)][2][frame+10,0]>.8 for i in range(3))
    if kind=='unbox':
        assert transforms['parcel'][0][t<=8,1].min()>-.01
        for n in ('flapWest','flapEast'):
            assert 109<=max(abs(v[-1]) for v in clip['props'][n]['rotation'])<=115
    if kind=='paperplane':
        p,R,k=transforms['plane']
        assert np.all(np.diff(p[820:1201:10,0])>0) and np.all(np.diff(p[820:1201:10,1])>0)
        velocity=np.diff(p[820:1201:10],axis=0)
        unit=velocity/np.linalg.norm(velocity,axis=1)[:,None]
        assert np.min(np.sum(unit*R[820:1200:10,:,0],axis=1))>.999
    return dict(tips=tips,low=low,high=high,seam=seam)
