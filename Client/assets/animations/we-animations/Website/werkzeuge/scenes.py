"""Two pantomimes. A shared wrist target for both arm widths is the midpoint between their end faces."""
from math import degrees, atan2, cos, sin, radians
import numpy as np
from motion import SIDE, PIVOT, curve, rotation, euler
from formats import BONES,TITLES
ZERO=[0,0,0]
DUR={'lost':9,'search':8,'repair':4,'unbox':10,'paperplane':6}
GRIPS={'lost':{'mapWest':'rightArm','mapEast':'leftArm'},'search':{'magnifier':'rightArm'}}
GRIPS.update(repair={'hammer':'rightArm'},unbox={},
             paperplane={'sheetWest':'rightArm','sheetEast':'leftArm','plane':'rightArm'})
OFF=.0001

def c_at(t):
    return lambda *v:curve(t,*v)

def acting(f,kind):
    c=c_at(f)
    if kind=='lost':
        lean=c(0,0,8,-2,18,1,29,-1,40,2,53,3,68,1,87,4,103,2,111,-2,126,5,138,0,150,-3,166,1,186,-1,208,0)
        yaw=c(0,0,11,-10,17,-8,29,10,35,7,43,-5,56,-3,65,0,86,-1,105,1,119,0,132,1,146,-1,160,0,182,5,196,2,216,0)
        roll=c(0,0,13,3,20,1,31,-3,42,-5,51,-4,64,0,88,1,103,-1,113,-2,127,1,137,0,150,3,166,0,184,-2,205,0)
        shift=c(0,0,12,-.36,30,.4,43,.23,56,.15,67,0,93,-.17,118,.2,132,-.13,147,-.32,163,0,182,.3,203,0)
        shrug=c(136,0,143,-.2,150,1.52,156,1.27,164,-.15,173,0)
        hr=[c(0,0,9,-4,16,3,27,-4,33,1,43,9,47,7,52,10,58,4,67,18,77,21,86,24,97,17,105,23,113,12,123,24,130,19,136,-11,143,-6,150,1,160,6,171,15,186,-4,198,2,216,0),
            c(0,0,2,-3,10,-41,16,-36,26,40,31,37,42,12,50,8,56,10,66,2,76,-4,85,-12,97,11,104,8,112,-4,121,-10,130,7,137,19,144,14,154,3,168,0,182,-16,199,3,216,0),
            c(0,0,11,3,28,-5,37,-3,43,-1,46,1,49,-1,52,1,55,-1,65,2,77,-1,92,-5,105,6,115,2,127,-5,136,-9,143,-6,151,12,157,10,167,1,183,-4,202,1,216,0)]
    else:
        lean=c(0,0,15,3,24,-1.5,35,4,53,6,83,4,102,9,111,8,120,0,126,-3,135,2,148,-1,161,4,178,-1,192,0)
        yaw=c(0,0,17,-5,32,1,56,-10,66,-8,87,11,98,9,109,3,117,-2,122,1,133,0,148,-4,164,1,192,0)
        roll=c(0,0,19,1,31,-1,54,4,66,2,89,-4,103,-2,113,2,122,0,137,1,150,2,172,-1,192,0)
        shift=c(0,0,17,-.2,32,0,57,-.52,67,-.4,87,.53,97,.43,113,-.15,122,0,140,-.23,153,-.3,172,.15,192,0)
        shrug=0
        hr=[c(0,0,12,13,20,9,32,0,45,-6,60,-2,75,-4,87,1,96,6,109,22,116,17,123,-2,128,-4,134,12,141,-2,146,0,158,9,171,2,181,-1,192,0),
            c(0,0,13,-21,23,-15,33,-6,52,-29,60,-31,68,-23,84,25,91,29,101,21,111,-5,116,-8,123,1,134,0,143,-4,157,-15,174,3,192,0),
            c(0,0,18,4,32,-3,54,6,72,1,90,-5,105,-7,115,4,121,0,132,-2,145,3,158,5,177,-1,192,0)]
    breath=.14*sin(f/16)**2*c(0,0,10,1,DUR[kind]*24-14,1,DUR[kind]*24,0)
    body=rotation([lean,yaw,roll])
    neck=np.array([shift,12+breath,0])+body@[0,12,0]
    chin=neck+[0,.012*abs(hr[0]-lean)+.005*abs(hr[2]-roll),0]
    return body,neck,rotation(hr),chin,shrug

def map_pose(f,s):
    c=c_at(f)
    # Rotate about the line through both hands. The print on the reverse becomes inverted.
    pitch=c(63,5,84,14,99,10,104,6,108,10,119,196,123,190,131,201,142,205,154,207,167,185,189,180,205,5)
    roll=c(63,0,85,4,97,-4,108,-2,119,3,131,-3,141,1,151,5,163,0)
    bend=c(68,64,73,62,84,8,89,12,99,7,107,0,121,0,128,-9,141,-7,152,-4,158,-13,169,-64,177,-64,188,0,205,0,215,64)
    dx=c(62,0,85,-.44,99,.47,109,.25,124,-.18,134,-.3,149,.4,162,0)
    dy=c(62,15.75,72,16.3,84,18.3,97,18.85,105,18.5,113,19,121,18.4,131,18.1,140,16.2,146,16,152,17.35,160,16.25,172,15.6)
    dz=c(62,8.52,72,8.72,84,10.05,98,10.1,114,10.2,123,10.35,135,9.96,146,9.2,153,9.9,158,9.47,167,8.55)
    M=rotation([pitch,0,roll])
    w=6.5*cos(radians(bend))
    target=np.array([dx,dy,dz])+M@[s*w,0,0]
    R=M@rotation([0,s*bend,0])
    rot=euler(R)
    if rot[0]<-70:rot[0]+=360
    scale=c(65,OFF,72,1,170,1,177,OFF)
    return target,rot,scale

def free_arm(f,s,kind):
    c=c_at(f)
    if s==1:
        if kind=='lost':
            return [c(0,0,12,8,29,-7,45,11,56,4,68,-15,160,-15,180,-6,188,7,199,-4,216,0),0,
                c(0,4,15,10,29,7,43,14,54,11,70,7,163,7,180,12,190,7,205,5,216,4)]
        return [c(0,0,14,-4,30,7,54,14,86,-8,107,12,124,3,134,7,153,-5,167,3,192,0),0,
                c(0,4,17,8,32,7,54,13,84,8,106,14,124,8,134,11,155,8,173,6,192,4)]
    if kind=='lost':
        return [c(0,0,11,-5,27,6,33,12,39,23,41,36,43,24,45,36,47,24,49,36,51,24,53,36,57,11,62,-25,67,-44,171,-45,183,-12,192,7,203,-2,216,0),0,
                c(0,-4,12,-7,27,-12,32,-19,36,-90,41,-171,43,-171,45,-171,47,-171,49,-171,51,-171,53,-171,58,-90,63,-28,67,-8,170,-9,180,-14,195,-6,216,-4)]
    return [0,0,-4]

def arm_pose(kind,f,s,body,neck,shrug):
    c=c_at(f)
    free=free_arm(f,s,kind)
    rise=c(31,0,38,.22,41,-1.23,43,.08,45,-1.08,47,.22,49,-1.18,51,.1,53,-1.01,63,0) if kind=='lost' and s<0 else 0
    base=neck+body@[s*6.15,-2.81+rise,0]
    A=body@rotation(free)
    raw=euler(A)
    if free[2]<-140 and raw[2]>100:raw[2]-=360
    if kind=='lost':
        target,pr,scale=map_pose(f,s)
        # Aim inward to reach the folded ends with rigid arms.
        weight=c(58 if s<0 else 51,0,65,1,177,1,190,0)
        # Minimise shoulder separation while anchoring the paper edge at the hand.
        lo,hi=4.5,9.5
        if weight==0:return base,raw,pr,scale
        for _ in range(13):
            reach=(lo+hi)/2
            d=target-[s*reach,20.54+shrug,0]
            aim=[-degrees(atan2(np.hypot(d[0],d[2]),-d[1])),degrees(atan2(d[0],d[2])),0]
            Q=rotation(aim)
            center=target+Q@[s*.25,10,0]
            dist=displace(center+Q@[0,-4,0],Q,[2,6,2],neck+body@[0,-6,0],body,[4,6,2],s*body[:,0],True)
            if dist<.19:lo=reach
            else:hi=reach
        return (1-weight)*base+weight*center,np.array(raw)*(1-weight)+np.array(aim)*weight,pr,scale
    if s==1:return base,raw,ZERO,OFF
    # The handle rests at the centre of the bottom face. The lens leads the head by a few frames.
    scale=c(4,OFF,19,1,148,1,165,OFF)
    pr=[c(0,3,19,14,35,-6,53,-3,89,-7,109,-14,121,0,134,4,149,10,165,15,185,0),
        c(0,0,20,-21,32,-5,52,-19,65,-14,89,15,104,7,112,-6,121,0,145,-8,162,-21,187,0),
        c(0,-9,15,12,25,-10,34,-26,51,-7,61,-4,83,-40,91,-43,99,-41,113,-25,121,-29,128,-36,136,-25,147,1,165,17,192,0)]
    aim=[c(0,0,9,-16,21,-45,34,-88,40,-86,51,-92,62,-87,77,-90,90,-84,99,-77,111,-63,120,-80,127,-95,135,-85,144,-78,158,-42,169,-16,180,4,192,0),
         c(0,0,13,-12,22,-4,34,11,54,-5,65,-1,82,16,91,19,100,16,113,8,125,13,133,9,144,-4,153,-12,171,-7,192,0),
         c(0,-4,12,-12,23,-6,37,0,53,-2,69,0,90,2,113,0,135,0,158,-9,168,-15,178,-6,192,-4)]
    delta=c(0,0,18,.1,33,-.4,48,-.5,62,-.3,88,-.7,99,-.35,114,-.34,130,-.35,156,0)
    return base+body@[c(0,0,13,.31,22,.04,26,0,154,0,161,.12,171,0),delta,0],aim,pr,scale

def displace(a,U,u,b,V,v,axis,measure=False,margin=.14):
    dirs=np.vstack((U.T,V.T,np.cross(U.T[:,None,:],V.T).reshape(-1,3)))
    dirs=dirs[np.linalg.norm(dirs,axis=1)>1.e-7]
    dirs/=np.linalg.norm(dirs,axis=1)[:,None]
    proj=dirs@(a-b)
    gap=np.abs(proj)-abs(dirs@U)@u-abs(dirs@V)@v
    if measure:return max(gap)
    if max(gap)>margin:return 0.
    speed=(dirs@axis)*np.sign(proj)
    mask=speed>.001
    return min((margin-gap[mask])/speed[mask])

def directed(f,kind):
    B,N,H,C,shrug=acting(f,kind)
    p={'root':dict(position=ZERO)}
    props={}
    def add(n,x,angles):
        p[n]=dict(position=x-PIVOT[n],rotation=angles)
    add('body',N,euler(B))
    add('head',C,euler(H))
    for s,side in SIDE:
        add(side+'Leg',np.array([s*2.206,12,0]),ZERO)
        center,rot,pr,scale=arm_pose(kind,f,s,B,N,shrug)
        U=rotation(rot)
        axis=s*B[:,0]
        if kind=='lost' and s<0 and 31<=f<=59:
            # Place the upper cap of the raised arm on the shoulder, palm behind the head.
            w=c_at(f)(31,0,39,1,55,1,59,0)
            center+=w*(B@[.15,.42,-.73])
        margin=c_at(f)(0,.012,9,.14,DUR[kind]*24-10,.14,DUR[kind]*24,.012)
        for _ in range(2):
            for b,V,v in [(N+B@[0,-6,0],B,[4,6,2]),(C+H@[0,4,0],H,[4,4,4]),
                          (np.array([s*2.306,6,0]),np.eye(3),[2,6,2])]:
                amount=displace(center+U@[0,-4,0],U,[2,6,2],b,V,v,axis,margin=margin)
                center+=amount*axis
        shoulder=center-U@[s,0,0]
        add(side+'Arm',shoulder,rot)
        group=next((k for k,a in GRIPS[kind].items() if a==side+'Arm'),None)
        if group:
            # Keep the seam joined by revealing the width first, then the paper height.
            width=1 if kind=="lost" and 65<=f<=177 else scale
            grip=shoulder+U@[s*.75,-10,0]
            if kind=='lost':
                grip[2]+=c_at(f)(65,0,76,.18,108,.22,120,.19,166,0)
            props[group]=dict(position=grip,rotation=pr,scale=[width,scale,scale])
    return p,props

def scene(kind,idle):
    result={k:v for k,v in idle.items() if k!='bones'}
    duration=DUR[kind]
    from actions import ACTIONS,throw
    if kind in ACTIONS:
        frames=[ACTIONS[kind](f) for f in range(duration*24+1)]
        if kind=='paperplane':throw(frames)
    else:frames=[directed(f,kind) for f in range(duration*24+1)]
    result.update(name='nyron.web.'+kind,duration=duration,loop=kind=='repair',bones={},props={},
                  scaleInterpolation='linear',rig=TITLES[kind]+'.rig.json')
    for index,key in enumerate(['bones','props']):
        for name,channels in frames[0][index].items():
            dst=result[key][name]={}
            for channel in channels:
                values=np.array([p[index][name][channel] for p in frames],dtype=float)
                if channel=='rotation':values=np.unwrap(values,period=360,axis=0)
                if index==0 and not result['loop']:
                    values[0]=values[-1]=idle['bones'][name][channel][0][1:]
                else:values[-1]=values[0]
                data=[[round(i/24,8),*[float(round(v,6)) or 0 for v in x]] for i,x in enumerate(values)]
                # Preserve a constant span on each side of a moving section.
                if all(row[1:]==data[0][1:] for row in data):
                    data=[data[0],data[-1]]
                else:
                    data=[row for i,row in enumerate(data) if i<2 or i>=len(data)-2 or
                          any(r[1:]!=row[1:] for r in data[i-2:i+3])]
                dst[channel]=data
    return result
