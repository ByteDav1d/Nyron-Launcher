"""Direct the seven rigid bones and synchronise independent prop groups at 24 Hz."""
from math import sin,cos,pi,atan2,degrees
import numpy as np
from motion import PIVOT,SIDE,rotation,euler
from scenes import c_at,displace,OFF,ZERO

def track(p,r=ZERO,k=1):
    return dict(position=p,rotation=r,scale=[k]*3 if np.isscalar(k) else k)

class Actor:
    def __init__(self,f,torso,head,shift=0,lift=0,hip=0,kick=0):
        self.f=f
        self.lift=lift
        self.c=c_at(f)
        self.B=B=rotation(torso)
        self.H=H=rotation(head)
        self.N=N=np.array([shift,12+lift,hip])+B@[0,12,0]
        self.C=C=N+[0,.008*abs(torso[0]-head[0]),0]
        self.bones={'root':dict(position=[0,lift,0])}
        self.add('body',N,torso)
        self.add('head',C,head)
        for s,side in SIDE:
            leg=[s*kick*1.6,0,s*kick]
            self.add(side+'Leg',np.array([s*2.206,12+max(0,lift),0]),leg)

    def add(self,n,p,rot):
        self.bones[n]=dict(position=p-PIVOT[n]-[0,self.lift,0],rotation=rot)

    def arm(self,s,pitch,roll,yaw=0,rise=0,target=None,mix=0,level=20.8):
        B,N=self.B,self.N
        U=B@rotation([pitch,yaw,s*roll])
        angles=np.array(euler(U))
        shoulder=N+B@[s*6.14908,-2.80976+rise,0]
        axis=s*B[:,0]
        torso=(N+B@[0,-6,0],B,[4,6,2])
        head=(self.C+self.H@[0,4,0],self.H,[4,4,4])
        leg=(np.array([s*2.306,6+max(0,self.lift),0]),np.eye(3),[2,6,2])
        if target is not None and mix>0:
            # At full reach the two possible hand centres straddle the target by 0.25 px.
            target=np.asarray(target)
            lo,hi=2.8,11.0
            for _ in range(13):
                reach=(lo+hi)/2
                d=target-[s*reach,level,0]
                aim=np.array([-degrees(atan2(np.hypot(d[0],d[2]),-d[1])),degrees(atan2(d[0],d[2])),0])
                Q=rotation(aim)
                center=target+Q@[s*.25,10,0]
                sep=min(displace(center+Q@[0,-4,0],Q,[2,6,2],*part,axis,True) for part in (torso,head,leg))
                if sep<.2:lo=reach
                else:hi=reach
            angles=angles*(1-mix)+aim*mix
            shoulder=shoulder*(1-mix)+center*mix
            U=rotation(angles)
        # Keep the inner shoulder on the edge of the torso throughout a lateral raise.
        if roll>10 and mix==0:
            along=axis@U
            shoulder=shoulder+axis*(4.15+abs(along)@[2,6,2]+4*along[1]-6.14908)
        for _ in range(2):
            for part in (torso,head,leg):
                offset=displace(shoulder+U@[0,-4,0],U,[2,6,2],*part,axis,margin=.14)
                shoulder+=offset*axis
        pivot=shoulder-U@[s,0,0]
        self.add('rightArm' if s<0 else 'leftArm',pivot,angles)
        return pivot+U@[s*.75,-10,0]

def repair(f):
    c=c_at(f)
    lean=c(2,7,10,-3,15,12,19,6,29,-1,37,12,44,9,53,17,60,15,68,4,77,-3,85,4,94,7)
    yaw=c(2,-4,10,-14,15,6,21,-4,29,-12,37,5,45,1,55,6,67,2,75,-8,83,-1,94,-4)
    roll=c(2,1,10,-4,15,4,19,0,29,-3,37,4,43,0,53,-3,66,2,78,4,94,1)
    head=[c(2,20,10,11,16,26,22,18,30,12,38,27,45,21,54,32,63,26,71,-2,79,-7,84,5,94,20),
          c(2,-6,11,-18,15,-3,27,-10,36,0,49,6,58,-4,68,2,76,-14,83,-8,94,-6),
          c(2,-3,13,1,18,-2,33,-1,38,2,48,-7,54,-10,66,6,75,1,82,-5,94,-3)]
    p=Actor(f,[lean,yaw,roll],head,c(2,0,11,-.65,16,.22,29,-.5,37,.3,51,.1,78,-.34,94,0))
    wind=c(2,0,9,1,11,.93,14,0,17,.19,20,.06,28,.94,31,.91,36,0,39,.2,43,0)
    hit=c(0,0,8,0,11,.12,14,1,17,.42,20,.64,28,0,31,.12,36,1,39,.38,45,0)
    # Mirror the adjacent striking keys so the contact tangent has zero velocity.
    if f in (15,37):
        wind=c_at(f-2)(2,0,9,1,11,.93,14,0,17,.19,20,.06,28,.94,31,.91,36,0,39,.2,43,0)
        hit=c_at(f-2)(0,0,8,0,11,.12,14,1,17,.42,20,.64,28,0,31,.12,36,1,39,.38,45,0)
    rest=c(37,0,47,1,77,1,94,0)
    base=np.array([-8.1-3.1*wind-1.6*rest,18.7+6.6*wind-3.7*rest,9.25-2.95*wind-1.85*rest])
    grip=base*(1-hit)+np.array([-5.83,18.81,10.87])*hit
    palm=p.arm(-1,-55,6,target=grip,mix=1,level=20.22)
    hammer=c_at(f-2 if f in (15,37) else f)(2,-41,10,14,11,7,14,-90,17,-60,20,-72,29,12,31,8,36,-90,39,-58,42,-72,48,-14,60,-6,75,-13,84,-20,94,-41)
    props={'bench':track(ZERO),'hammer':track(palm,[wind*-9,wind*13,hammer])}
    turn=c(46,0,56,-31,63,0)
    props['gear']=track([0,13.36,10.87],[0,0,turn])
    examine=c(39,0,47,1,62,1,67,0)
    wipe=c(65,0,72,1,79,1,86,0)
    touch=rotation([0,0,turn])@[2.16,2.16,0]+[0,13.36,10.87]
    brow=[c(66,4,72,4.2,78,2.2,81,3.8,84,5),c(66,24,72,28.5,78,29.0,85,23),6.55]
    p.arm(1,c(2,-22,11,-5,16,-24,29,-7,38,-24,53,-45,65,-57,72,-117,79,-114,87,-41,94,-22),
          c(2,8,11,14,16,7,30,12,39,7,61,6,70,12,80,11,87,14,94,8),
          target=touch if f<=65 else brow,mix=examine+wipe,level=20.56+.23*wipe)
    for i,(dx,dy,dz) in enumerate([(-4.65,4.6,1.9),(1.6,5.3,2.3),(5.5,3.1,1)]):
        start=14 if f<29 else 36
        t=max(0,min(1,(f-start)/10))
        if f>start+10:t=c_at(f-start)(10,1,14,0)
        k=c_at(t)(0,OFF,.12,1,.45,.82,1,OFF) if f<=start+10 else OFF
        if start==36:dx*=-.93
        props['spark'+str(i)]=track([dx*t,16.36+4*dy*t*(1-t)-t,11.94+dz*t],
            [0,0,125*sin(pi*t)],k)
    return p.bones,props

def unbox(f):
    c=c_at(f)
    react=c(6,0,18,1,26,.17,34,0)
    bend=c(24,0,48,1,54,.96,68,.93,78,.99,88,.78,105,0)
    bounce=c(107,0,113,-.92,116,0,129,0,132,-.68,139,0)
    if 116<f<129:bounce=4.7*(1-((f-122.5)/6.5)**2)
    up=c(104,0,113,.12,121,1,127,.95,133,.77,141,.91,153,.55,168,.14,183,0)
    lean=25*bend-10*react-4*up+c(107,0,114,10,118,0,126,0,132,9,139,0,170,-4,198,2,230,0)
    yaw=c(0,0,16,-6,33,1,49,-7,60,-4,73,7,85,4,95,-3,111,12,126,5,141,11,166,9,183,3,200,-4,228,0)
    roll=c(0,0,19,-2,29,0,53,3,72,-3,88,1,105,-4,116,1,124,-4,134,2,143,-3,160,-2,194,1,235,0)
    head=[c(0,0,6,-18,12,-6,20,32,25,24,40,35,58,27,71,32,87,31,100,6,111,-11,123,1,133,-6,146,-9,158,-15,172,-30,180,-25,192,6,207,-2,232,0),
          c(0,0,12,3,19,-7,35,1,52,-16,75,17,87,0,97,5,110,24,121,18,138,27,149,21,169,14,187,6,199,-7,219,2,240,0),
          c(0,0,22,-4,35,2,58,7,74,-4,91,3,105,-8,119,1,130,-4,153,-8,178,-3,193,5,206,2,230,0)]
    p=Actor(f,[lean,yaw,roll],head,c(0,0,53,-.42,72,.41,87,0,111,.35,133,0,172,.31,199,-.1,226,0),
            bounce,-2.16*bend-1.65*react,c(116,0,122,6,129,0))
    for s,side in SIDE:
        accent=c(44 if s<0 else 60,0,54 if s<0 else 71,1,65 if s<0 else 83,0)
        pitch=-bend*58+react*15-up*13+c(99,0,113,22,119,0,144,-5,164,-12,181,9,199,-4,225,0)
        armroll=4+react*24+accent*22+up*(141 if s<0 else 124)+c(18,0,25,5,40,1,84,5,106,14,113,1,134,0,154,10,183,3,208,0)
        reach=c(32,0,46,1,52,1,62,0) if s<0 else c(42,0,55,1,66,1,79,0)
        edge=c(46,3.9,51,4.45,62,8.35) if s<0 else c(59,3.9,65,4.43,77,8.35)
        p.arm(s,pitch,armroll,rise=1.79*up-.16*bend,target=[s*edge,10.75+2*accent,6.1],mix=reach,level=20.1)
    # A parabolic fall into a damped bounce. The lid hinges track the box even during squash.
    heights=[8.5,4.35,1.12,0,1.12,1.42,1.14,.6,.16,0,.16,.22,.15,.04,.004]
    y=37*(1-(f/16)**2) if f<14 else heights[f-14] if f<=28 else 0
    y+=c(195,0,228,37)
    scale=c(0,OFF,3,1,181,1,192,OFF)
    sy=scale*c(15,1,17,.84,20,1.055,25,.967,29,1)
    sx=scale*c(15,1,17,1.065,20,.98,25,1.014,29,1)
    pos=np.array([0,y,10.1])
    props={'parcel':track(pos,ZERO,[sx,sy,sx])}
    for s,n in [(-1,'flapWest'),(1,'flapEast')]:
        angle=c(47,0,62,114,66,108,71,110,170,110,184,0) if s<0 else c(61,0,78,112,83,106,87,110,157,110,171,0)
        props[n]=track(pos+[s*6*sx,10.23*sy,0],[0,0,-s*angle],[sx,sy,sx])
    # Rise through the opening, hover beside the character, exit through the top.
    star=np.array([c(80,0,91,1,104,10,114,11.8,127,11,140,12.6,154,11.2,173,8,184,7,216,0),
             c(80,5,92,15,107,28,116,26.8,128,29.4,140,27.2,151,29.1,156,28.7,175,46,182,53,210,5),
             c(80,9.8,96,10.2,118,7.2,140,6,158,7,178,5,207,9.8)])
    k=c(82,OFF,89,.63,99,1,161,1,174,.67,181,OFF)
    spin=c(80,0,94,168,109,365,123,402,137,509,151,556,174,830,182,885,212,0)
    props['star']=track(star,[c(84,0,110,-12,149,12,165,-5,181,0),spin,14*sin((f-80)/8)],k)
    for i in range(3):
        q=(f-82)/8+i*2*pi/3
        glint=star+[4.95*cos(q),4.62*sin(q),1.3*sin(q)]
        props['glint'+str(i)]=track(glint,[0,0,42*sin(q)],max(OFF,k*(.61+.39*cos(q*2.7))) if 89<f<176 else OFF)
    # Reset hidden spin and glints well before the last key.
    u=c(200,0,232,1)
    if u>0:
        first=unbox(0)[1]
        for n in ('star','glint0','glint1','glint2'):
            for field in ['position','rotation']:
                props[n][field]=(1-u)*np.array(props[n][field])+u*np.array(first[n][field])
    return p.bones,props

def paperplane(f):
    c=c_at(f)
    lean=c(0,0,15,4,27,6,46,3,56,4,67,-3,75,-7,82,5,89,1,103,-2,119,-3,132,2,144,0)
    yaw=c(0,0,13,1,25,-1,35,2,46,-2,56,1,62,-4,75,-24,83,17,91,6,109,8,120,7,135,-2,144,0)
    roll=c(0,0,16,1,28,2,40,-2,51,1,62,2,73,4,83,-3,94,-1,110,-2,122,-1,136,1,144,0)
    head=[c(0,0,10,11,23,23,31,20,43,26,54,17,60,8,74,-2,81,1,89,-10,101,-17,116,-23,126,-18,138,3,144,0),
          c(0,0,16,-7,28,9,39,-9,50,5,60,-9,71,-18,78,11,84,20,95,34,112,45,124,39,138,-1,144,0),
          c(0,0,11,1,25,-5,40,4,56,-4,70,6,83,-4,109,-6,130,2,144,0)]
    p=Actor(f,[lean,yaw,roll],head,c(0,0,14,-.07,36,.12,56,-.1,74,-.45,84,.58,106,.3,130,.11,144,0))
    props={}
    for s,side in SIDE:
        fold=c(9,4,15,8,21,30,27,19,34,42,39,34,47,51,51,39,58,56)
        tilt=c(12,21,23,38,31,24,44,37,55,18,62,15)
        phi=c(10,0,20,6,29,-5,40,6,53,-3,62,0)
        M=rotation([tilt,0,phi])
        target=np.array([c(12,0,22,-.23,31,.32,48,0,59,-.34),
                         c(9,17,16,18.5,23,17.42,30,18.68,36,17.4,42,18.22,48,17.6,56,18.42,61,19),
                         c(10,9.3,17,10,24,9.5,32,9.8,43,9.32,54,9.6,60,9.1)])
        target+=M@[s*5.86*cos(fold*pi/180),0,0]
        hold=c(0,0,11,1,58,1,70 if s<0 else 69,0)
        if s==-1:
            pitch=c(0,0,10,-71,59,-63,68,-68,75,-73,78,-81,81,-94,83,-106,87,-98,94,-41,105,4,117,-9,129,4,144,0)
            arc=c(0,4,16,6,46,6,59,12,68,31,75,39,78,26,83,8,91,9,99,18,112,19,126,17,132,11,144,4)
            # Pull the throwing shoulder back. Swing toward a release point in front of the chest.
            heading=c(58,0,68,-10,75,-27,80,6,84,7,92,0)
            palm=p.arm(-1,pitch,arc,heading,target=target,mix=hold)
            launch=palm
        else:
            brow=c(83,0,95,1,117,1,131,0)
            pos=[c(85,7,96,5,107,5.3,118,5.6),c(85,22,96,29.6,112,29.9,121,29.3),7.25]
            palm=p.arm(1,c(0,0,12,-70,59,-62,73,10,79,6,88,-72,98,-118,119,-111,129,-26,135,3,144,0),
                   c(0,4,12,7,58,7,72,21,80,17,89,14,95,7,118,8,130,18,139,7,144,4),
                   target=pos if f>80 else target,mix=hold+brow,level=20.58+brow*.1)
        name='sheetWest' if s<0 else 'sheetEast'
        k=c(11,OFF,16,1,49,1,58,OFF)
        # A continuous ridge joins the two leaves until the final fold.
        props[name]=track(palm,euler(M@rotation([0,s*fold,0])),[1 if 11<=f<=53 else k,k,k])
    k=c(49,OFF,59,1,113,1,121,OFF)
    props['plane']=track(launch,[c(50,12,60,24,70,38,76,15,82,11),
        c(48,0,58,-22,70,-31,76,-16,82,-4),c(48,0,60,10,72,24,76,9,82,41)],k)
    if f>61:
        for n,s in [('sheetWest',-1),('sheetEast',1)]:
            v=c(62,0,84,1)
            final=euler(rotation([21,0,0])@rotation([0,s*4,0]))
            props[n]['rotation']=(1-v)*np.array(props[n]['rotation'])+v*np.array(final)
    if f in (0,144):
        for s,n in [(-1,'sheetWest'),(1,'sheetEast')]:
            hand=np.array([5*s+s*.14908,21.19024,0])+rotation([0,0,s*4])@[s*.75,-10,0]
            props[n]['position']=hand
            if s==-1:props['plane']['position']=hand
    return p.bones,props

def throw(frames):
    start=82
    release=frames[start][1]['plane']['position']
    for i,(_,props) in enumerate(frames):
        if i<=start:continue
        t=(i-start)/38
        pos=release+np.array([32*t,28*t-12*t*t,3*t-6*t*t])
        dx,dy,dz=32,28-24*t,3-12*t
        rot=[11+21*sin(t*2*pi),-degrees(atan2(dz,np.hypot(dx,dy))),degrees(atan2(dy,dx))]
        if i>=121:
            # The entire return occurs at invisible scale.
            u=c_at(i)(121,0,142,1)
            pos=(1-u)*pos+u*np.array(frames[0][1]['plane']['position'])
            rot=(1-u)*np.array(rot)+u*np.array(frames[0][1]['plane']['rotation'])
        props['plane'].update(position=pos,rotation=rot)

ACTIONS={'repair':repair,'unbox':unbox,'paperplane':paperplane}
