"""Hand-built terraced rock, windswept pine and lantern."""
import random, io
from math import sin,cos,pi,radians
import numpy as np
from PIL import Image,ImageDraw
from formats import WEB
TITLES=['Schwebende Insel','Schwebende Insel - Winter']
PIVOTS=dict(island=[0,0,0],crown=[-17,16,-8],shardA=[-11,-18,12],shardB=[8,-24,8],shardC=[19,-12,-6])
def motion(name,f):
    if name=='turn':return {'island':('rotation',[0,360*f/960,0])}
    a=2*pi*(f%144)/144
    return dict(island=('translation',[0,sin(a),0]),crown=('rotation',[0,0,3*sin(a)]),
        **{g:('translation',[0,.5*sin(a+i*2*pi/3+.6),0]) for i,g in enumerate(list(PIVOTS)[2:])})
def design(winter):
    rng=random.Random(137)
    boxes={k:[] for k in PIVOTS}
    colors='706078 564860 41354e 30283e 948098 66775b 84936c 415745 31483f 536d51 755044 503442 a87550 d2a664 39273f 81439e c45ff0 f6caff fff8d8 c0b9d1 dad4e3 9d94af'.split()
    atlas=Image.new('RGB',(128,128))
    d=ImageDraw.Draw(atlas)
    for i,c in enumerate(colors):
        x,y=i%8*16,i//8*16
        rgb=np.array(list(bytes.fromhex(c)))
        d.rectangle((x,y,x+15,y+15),fill=tuple(map(int,rgb)))
        for _ in range(64):
            u,v=rng.randrange(16),rng.randrange(16)
            w,h=rng.choice([(1,1),(3,1),(2,2),(4,2)])
            if i in (10,11):w,h=1,5
            delta=rng.choice([-18,-11,-7,8,12,22]) if i not in (17,18,20) else rng.randrange(-8,8)
            col=tuple(map(int,np.clip(rgb+delta*np.array([1,.87,.68]),0,255)))
            d.rectangle((x+u,y+v,x+min(15,u+w-1),y+min(15,v+h-1)),fill=col)
    data=io.BytesIO()
    atlas.save(data,format='PNG',optimize=True)
    def box(x,y,z,w,h,b,m,g='island',top=None):
        boxes[g].append(([x,y,z],[w,h,b],m,m if top is None else top))
    # Broken basalt columns. Neighbouring top faces meet without overlap.
    for i in range(-4,4):
        for j in range(-2,2):
            x,z=6*i+3,8*j+4
            if abs(x)==21 and abs(z)==12:continue
            depth=round(37-1.09*abs(x)-.85*abs(z)+rng.randrange(-5,5))
            depth=max(6,depth)
            if i==-1 and j==0:depth=40
            skin=rng.choice([1.2,1.6,2])
            moss,grass=rng.choice([7,5]),rng.choice([5,6])
            box(x,-skin/2,z,6,skin,8,19 if winter else moss,top=(19 if (i+j*3)%5==0 else 20) if winter else grass)
            cut=min(depth-2,rng.randint(5,10))
            box(x,-(skin+cut)/2,z,5.99,cut-skin,7.99,rng.choice([0,1,1,4]))
            box(x,-(depth+cut)/2,z,5.7,depth-cut,7.6,rng.choice([1,2,2,3]))
            if depth>16:
                box(x,-depth+2,z,5.76,1,7.66,3)
    for x,z,h in [(-15,16,16),(15,-8.25,18),(3,16.3,18),(-21,-8.2,15),(9,-16.3,17),(21,8.35,14)]:
        box(x,-2,z,1.3,4,1.45,10)
        box(x+.7,-(h+3)/2,z+.35,1,h-3,1,10)
        box(x+1.3,-h-1,z+.3,.55,3,.6,10)
        box(x-.2,-h*.67,z+.4,1.6,.72,.74,12)
        box(x-.8,-h*.67-1.6,z+.5,.55,3,.6,10)
    for g in list(PIVOTS)[2:]:
        x,y,z=PIVOTS[g]
        if g=='shardA':z=16.8
        if g=='shardB':z=9.6
        if g=='shardC':x=22
        for offset,w,h,m in [(0,2.4,4,15),(-.38,1.55,6,16),(-.46,.86,7.5,17)]:
            box(x+offset,y,z,w,h,w,g=g,m=m)
        box(x-.85,y+.4,z+1.23,.48,2,.18,18,g)
        box(x+.25,y,z+1.21,.95,4.7,.26,16,g)
        box(x+.75,y+.3,z+1.32,.37,2.4,.16,17,g)
    # Forked trunk, sculpted shelves of needles and snow.
    for x,y,z,w,h,b in [(-17,5,-8,4,10,4),(-18,13,-8,3.5,8,3.5),(-16,20,-8,3,9,3),
                         (-13,13,-8,7,2,2),(-10,15,-8,2,5,2),(-20,17,-8,5,2,2),
                         (-14,1,-7,5,2,2),(-17,.7,-5,2,1.4,4)]:
        box(x,y,z,w,h,b,10,top=12)
    for i,(x,y,z,w,h,b) in enumerate([(-17,19,-8,18,5,11),(-11,20,-6,9,5,10),(-23,20,-9,9,4,9),
        (-17,22,-4,12,4,8),(-17,24,-10,16,5,12),(-20,26,-6,11,5,9),(-14,28,-7,10,5,10),
        (-17,32,-8,10,5,8),(-18,36,-8,6,4,6),(-18,39,-8,3,2,3)]):
        box(x,y,z,w,h,b,7+i%3,'crown',top=5)
        if i<8:
            box(x-w*.27,y-.5,z+b/2+.24,2.3,2.4,1.3,9,'crown',5)
            if not winter:box(x-w*.27,y-1.55,z+b/2+1,1.1,1.2,.65,16,'crown',17)
        if winter:box(x,y+h/2+.5,z,w+.5,1,b+.5,19,'crown',20)
    # Oil lamp on a brass plinth.
    for y,w,h,m in [(1,7,2,1),(2.4,6,.8,13),(3.4,5.5,1.2,14),(6.75,4.6,5.5,16),
                    (9.9,6,.8,13),(10.8,7,1,14),(11.8,5,1,15),(12.8,3,1,13),(14,1.4,1.4,14)]:
        box(17,y,3,w,h,w,m)
        if winter and y in (10.8,11.8,12.8):box(17,y+.85,3,w+.28,.7,w+.28,19,top=20)
    for a in [-1,1]:
        for b in [-1,1]:box(17+2.35*a,6.75,3+2.35*b,.72,5.5,.72,14)
        box(17,6.75,3+a*2.35,2.5,4,.2,17)
        box(17+a*2.35,6.75,3,.2,4,2.5,17)
    for x,z in [(-16,7),(-12,10),(-19,3),(10,-10),(14,-8),(9,12),(5,13),(-3,-12)]:
        box(x,.88,z,.7,1.76,.7,7)
        box(x,1,z,2.6,.75,1,9)
        box(x,2,z,1.9,1,1.9,16 if not winter else 19,top=17 if not winter else 20)
        box(x,2.7,z,.8,.55,.8,18)
    return boxes,data.getvalue()
