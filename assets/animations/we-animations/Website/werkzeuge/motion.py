"""Hand-directed gestures. Time in frames until export. World space in model pixels."""
import numpy as np
from math import sin, cos, atan2, asin, degrees
from formats import BONES

PIVOT = dict(body=[0,24,0],head=[0,24,0],rightArm=[-5,22,0],leftArm=[5,22,0],
             rightLeg=[-1.9,12,0],leftLeg=[1.9,12,0])
SIDE = [(-1,'right'),(1,'left')]

def rotation(v):
    x,y,z = np.deg2rad(v)
    a,b,c,d,e,f=cos(x),sin(x),cos(y),sin(y),cos(z),sin(z)
    return np.array([[c*e,b*d*e-a*f,a*d*e+b*f],[c*f,b*d*f+a*e,a*d*f-b*e],[-d,c*b,c*a]])

def euler(m):
    return [degrees(atan2(m[2,1],m[2,2])),degrees(asin(-m[2,0])),degrees(atan2(m[1,0],m[0,0]))]

def curve(t,*points):
    # Monotone cubic Hermite between intentional extrema.
    if t<=points[0]:return points[1]
    if t>=points[-2]:return points[-1]
    def slope(i):
        if i==0 or i==len(points)-2:return 0
        a=(points[i+1]-points[i-1])/(points[i]-points[i-2])
        b=(points[i+3]-points[i+1])/(points[i+2]-points[i])
        return 2*a*b/(a+b) if a*b>0 else 0
    i=0
    while t>points[i+2]:i+=2
    dt=points[i+2]-points[i]
    u=(t-points[i])/dt
    return points[i+1]+(points[i+3]-points[i+1])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*slope(i)-u*slope(i+2))

def cheer(f):
    def c(*keys):return curve(f,*keys)
    # Compress, launch, ballistic arc, asymmetric kick, soft landing.
    y=c(0,0,2,.08,6,-1.5,8,0,19,0,21,-1.12,26,.17,30,0,34,.10,38,0,42,.06,48,0)
    if 8<f<19:y=7.1*(1-((f-13.5)/5.5)**2)
    knee=c(0,0,2,0,6,-39.8,8,0,18,0,19,-18,21,-36,25,0)
    hip=c(0,0,2,.12,6,-5.7,8,-.25,12,.3,17,.15,19,-2.35,21,-5.2,25,0,31,-.08,36,0,48,0)
    torso=[c(0,0,2,-1,6,19,9,0,13,-7,17,-3,21,17,25,-2,31,2,34,-1,37,1.3,44,0),
           c(0,0,6,-7,12,9,17,6,21,-3,25,5,34,-2,45,0),
           c(0,0,6,-2,11,-6,16,-3,21,1,24,-3,30,.8,45,0)]
    look=[c(0,0,3,-2,7,10,12,-13,17,-6,21,7,25,-5,29,11,32,-3,35,8,39,-1.6,46,0),
          c(0,0,5,3,13,-9,19,-4,25,3,31,-1,38,2,48,0),
          c(0,0,6,3,12,-5,18,-2,22,3,26,-3,35,1,44,0)]
    arms=[
        (c(0,4,5,11,7,25,10,88,14,165,17,115,20,165,23,124,26,160,30,97,35,17,39,7,43,9,48,4),
         c(0,0,6,31,10,-16,14,-10,17,-19,20,-7,23,-15,26,-8,32,-28,37,8,42,-3,48,0),
         c(0,0,6,-.15,10,.5,14,2.77,17,.08,20,3.10,23,.28,26,2.52,31,.1,37,-.3,44,0)),
        (c(0,4,6,8,11,38,14,51,19,33,22,18,26,10,31,5,37,8,48,4),
         c(0,0,6,39,10,-8,14,-15,19,11,22,-9,26,7,30,-5,36,3,46,0),
         c(0,0,7,-.2,12,.45,20,-.26,25,.15,39,0))]
    legs=[knee+c(8,0,13,-18,18,0),knee+c(8,0,14,26,18,0)]
    return y,hip,0,torso,look,arms,legs,c(8,0,14,7,18,0),0

def point(f):
    def c(*keys):return curve(f,*keys)
    # Lead with the gaze. Two extensions have different lengths and recovery times.
    yaw=c(0,0,2,0,12,8.5,19,7,26,10,32,8,40,9,48,8,55,7,66,-.8,72,0)
    torso=[c(0,0,12,-1,18,1,27,-1,40,.75,54,0,62,1,70,0),yaw,
           c(0,0,13,-2,17,-.8,25,-4,31,-2,35,-4.6,40,-2.2,45,-4,52,-2.7,62,.8,72,0)]
    look=[c(0,0,6,-2,13,2,22,-1.6,30,0,34,-3,39,9,44,-2,49,1,56,1,64,-2,72,0),
          c(0,0,2,1,11,32,16,28,25,31,35,28,42,23,48,27,54,24,66,-2,72,0),
          c(0,0,12,-3,23,1,36,-2,45,-4,54,-2,67,.8,72,0)]
    arms=[
        (c(0,4,10,9,20,6,27,8,35,6,48,7,56,5,63,8,72,4),
         c(0,0,11,-5,21,8,28,5,36,8,46,6,55,5,63,-5,72,0),
         c(0,0,11,-.18,26,-.32,38,-.2,52,-.24,66,0)),
        (c(0,4,10,5,13,9,19,58,24,97,29,91,32,89,35,96,39,91,42,90,45,95,49,92,53,91,58,69,65,10,68,5,72,4),
         c(0,0,11,5,15,2,21,-25,25,-19,31,-27,35,-17,40,-24,45,-17,51,-22,58,-26,64,-9,68,3,72,0),
         c(0,0,13,-.25,17,-.28,21,-.62,25,-.28,31,-.48,35,-.44,40,-.8,45,-.58,50,-.61,55,-.84,59,-.34,65,-.19,72,0))]
    shift=c(0,0,12,.21,18,.05,25,.43,31,.14,35,.57,40,.21,45,.49,51,.24,64,-.1,72,0)
    return 0,0,shift,torso,look,arms,[0,0],0,c(0,0,11,.05,25,.14,35,.08,47,.16,61,0)

def pose(f,kind):
    lift,z,shift,tr,hr,arms,legs,kick,breath = (cheer if kind=='cheer' else point)(f)
    body=rotation(tr)
    neck=np.array([shift,12+lift+breath,z])+body@[0,12,0]
    head=rotation(hr)
    result={'root':dict(position=[0,lift,0])}
    def add(name,p,r):
        result[name]=dict(position=p-np.array(PIVOT[name])-[0,lift,0],rotation=r)
    add('body',neck,tr)
    add('head',neck+[0,.004*abs(hr[0]-tr[0]),0],hr)
    for i,(s,side) in enumerate(SIDE):
        leg=[legs[i],0,s*kick]
        foot=rotation(leg)
        height=12*foot[1,1]+2*(abs(foot[1,0])+abs(foot[1,2]))
        # Leave the feet planted during breathing and the two nods.
        base=max(height,12+lift) if 8<f<19 else height
        # The Catmull tangent accelerates across toe-off and decelerates at contact.
        if kind=='cheer':base+={7:.035,8:.34,19:.18}.get(f,0)
        add(side+'Leg',np.array([s*2.206,base,z]),leg)
        roll,pitch,rise=arms[i]
        arm=body@rotation([pitch,0,s*roll])
        # Solve the shoulder on the torso's lateral supporting plane.
        axis=s*body[:,0]
        along=axis@arm
        extent=np.abs(along)@[2,6,2] - along@[s,-4,0]
        clearance=.012*(1-min(1,abs(roll-4)/5))+.087*min(1,abs(roll-4)/5)
        shoulder=neck+body@[s*(4+extent+clearance),-2.80976+rise,0]
        # Include the swept corners of the head, also during the head turn.
        center=shoulder+arm@[s,-4,0]
        face=neck+head@[0,4,0]+[0,.004*abs(hr[0]-tr[0]),0]
        dirs=np.vstack([head.T,arm.T,np.cross(head.T[:,None,:],arm.T).reshape(-1,3)])
        dirs=dirs[np.linalg.norm(dirs,axis=1)>1e-8]
        dirs/=np.linalg.norm(dirs,axis=1)[:,None]
        sep=np.abs(dirs@(center-face))-np.abs(dirs@arm)@[2,6,2]-np.abs(dirs@head)@[4,4,4]
        if max(sep)<.19:
            options=[]
            for direction in ((axis,) if kind=="cheer" else (-body[:,1],)):
                speed=(dirs@direction)*np.sign(dirs@(center-face))
                mask=speed>.05
                if mask.any():
                    mag=min((.19-sep[mask])/speed[mask])
                    options.append((mag,mag*direction))
            if options:shoulder+=options[0][1]
        add(side+'Arm',shoulder,euler(arm))
    return result

def support_feet(frames):
    # Project subframe floor violations onto the two neighbouring height keys.
    count=len(frames)
    times=np.arange(count*10-9)/10
    i=np.minimum(times.astype(int),count-2)
    u=times-i
    basis=np.eye(count)
    a,b,c,d=[basis[np.clip(i+k,0,count-1)] for k in (-1,0,1,2)]
    w=u[:,None]
    matrix=b+.5*w*(c-a+w*(2*a-5*b+4*c-d+w*(3*(b-c)+d-a)))
    for _,side in SIDE:
        legs=[p[side+'Leg'] for p in frames]
        angle=matrix@np.array([leg['rotation'] for leg in legs])
        extent=np.array([rotation(x)[1] for x in angle])
        required=extent[:,1]*12+2*np.abs(extent[:,[0,2]]).sum(axis=1)
        height=np.array([12+p['root']['position'][1]+leg['position'][1] for p,leg in zip(frames,legs)])
        for _ in range(10):
            short=required-matrix@height
            if short.max()<.0001:break
            extra=np.zeros(count)
            for k in np.flatnonzero(short>0):
                j=i[k] if u[k]<.5 else i[k]+1
                j=max(1,min(count-2,j))
                extra[j]=max(extra[j],(short[k]+.0001)/matrix[k,j])
            height+=extra
            for leg,dy in zip(legs,extra):leg['position'][1]+=dy

def make(kind,idle):
    duration={'point':3,'cheer':2}[kind]
    clip={k:v for k,v in idle.items() if k!='bones'}
    clip.update(duration=duration,loop=False,name='nyron.web.'+kind,bones={})
    frames=[pose(i,kind) for i in range(24*duration+1)]
    if kind=='cheer':support_feet(frames)
    for n in BONES:
        clip['bones'][n]={}
        for ch,defaults in idle['bones'][n].items():
            keys=[[round(i/24,8),*[float(round(v,5)) or 0 for v in x[n][ch]]] for i,x in enumerate(frames)]
            keys[0][1:]=keys[-1][1:]=defaults[0][1:]
            # Retain two equal neighbours at the ends of constant intervals.
            keep=[k for i,k in enumerate(keys) if i<2 or i>=len(keys)-2 or
                  any(q[1:]!=k[1:] for q in keys[i-2:i+3])]
            if all(row[1:]==keep[0][1:] for row in keep):keep=keep[::len(keep)-1]
            clip['bones'][n][ch]=keep
    return clip
