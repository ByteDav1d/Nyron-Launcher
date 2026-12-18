"""Nyron feature icons. Coordinates in model pixels, angles in degrees."""
import io,random
import numpy as np
from PIL import Image,ImageDraw
from math import sin,cos,pi,radians,degrees,atan2
from formats import WEB
TITLES=['Schlüssel','Buch','Truhe','Zahnräder','Figur auf Sockel','Farbpalette mit Pinsel']
IDS=['key','book','chest','gears','figure','palette']
def atlas():
    colors='36263f 59316d 9246ad c45ff0 e6a6ff 784e36 d48c46 f5bf67 ffe49b fff3da ccb592 442c32 714438 945c41 976e5e 52465c 817886 bbb6c1 e0dde2 6c6772 e58191 83cdaa'.split()
    image=Image.new('RGB',(128,128))
    d=ImageDraw.Draw(image)
    rng=random.Random(231)
    for i,c in enumerate(colors):
        rgb=np.array(list(bytes.fromhex(c)))
        x=i%8*16;y=i//8*16
        d.rectangle((x,y,x+15,y+15),fill='#'+c)
        for _ in range(53):
            u,v=rng.randrange(16),rng.randrange(16)
            w=rng.choice([1,1,2,3]) if i not in (11,12,13,14) else rng.randrange(3,10)
            delta=rng.choice([-17,-11,-7,8,12,19])*(.45 if i in (9,17,18) else 1)
            col=tuple(map(int,np.clip(rgb+delta*np.array([1,.9,.68]),0,255)))
            d.line((x+u,y+v,x+min(15,u+w-1),y+v),fill=col)
    data=io.BytesIO()
    image.save(data,format='PNG',optimize=True)
    return data.getvalue()
def rotation(axis,a):
    c,s=cos(radians(a)),sin(radians(a))
    matrix=np.eye(3)
    i,j=(axis+1)%3,(axis+2)%3
    matrix[i,i]=matrix[j,j]=c
    matrix[i,j]=-s;matrix[j,i]=s
    return matrix
def quat(v):
    a=radians(sum(v))/2
    return [sin(a) if x else 0 for x in v]+[cos(a)]
def smooth(x):
    x=max(0,min(1,x))
    return x*x*(3-2*x)
class Icon:
    def __init__(self,i):
        self.i=i
        self.title=TITLES[i]
        self.length=dict(hover_in=[12,18,14,12,12,16][i],hover_loop=[48,72,48,96,48,72][i],hover_out=10)
        self.groups={}
        self.pivots={}
        def group(g,x=0,y=0,z=0):
            self.groups[g]=[]
            self.pivots[g]=[x,y,z]
            def box(x,y,z,w,h,d,m,a=0):
                self.groups[g].append(([x,y,z],[w,h,d],m,a))
            return box
        if i==0:
            b=group('key')
            b(0,9,0,3.2,18,3.2,7)
            b(-.95,8,1.64,.65,14,.18,8)
            for x,y,w,h in [(2.8,1.5,4,3),(2.3,6,3,2)]:b(x,y,0,w,h,2.6,6)
            for y in [13,16]:b(0,y,0,5,1.4,4.2,6)
            b(0,14.5,0,4.6,1.6,4,2)
            for s in [-1,1]:
                b(s*6,23,0,3,8,3.5,7)
                b(0,23+s*5.5,0,10,3,3.5,7)
                for k in [-1,1]:b(s*5,23+k*4,0,3,3,3.6,6)
            b(0,23,0,5,5,4.2,2,45)
            b(0,23,2.25,3,3,.65,4,45)
            b(0,23,0,10,1,1,6)
        elif i==1:
            b=group('back')
            b(7,12,-2.2,15,24,1,1)
            b(7,12,-1,13.3,22,1.4,10)
            b(7,12,-.22,13.2,21.8,.18,9)
            b(0,12,-.6,1.5,24,2.8,2)
            for y in [3,21]:
                b(7,y,-.09,10,.23,.09,10)
                b(7,y,.01,1.2,1.2,.17,6,45)
            b(10,2,-.25,1.5,4,.4,3)
            b=group('cover')
            b(7,12,1.35,15,24,1.35,2)
            b(7,12,.44,13.2,22,.45,9)
            for y in [3,21]:
                b(7,y,.18,10,.23,.14,10)
                b(7,y,.14,1.2,1.2,.24,6,45)
            b(7,12,2.15,12.6,21,.36,1)
            for y in [2,22]:b(7,y,2.4,12.8,.7,.42,7)
            for x in [1,13]:b(x,12,2.4,.65,20,.42,6)
            b(7,12,2.48,6.6,6.6,.6,7,45)
            b(7,12,2.9,5,5,.5,2,45)
            b(7,12,3.3,2.6,2.6,.34,4,45)
            for j in range(2):
                b=group('page'+str(j))
                b(6.75,12,.02,13.1,21.5,.12,9)
                b(12.5,12,.01,.65,21.5,.16,10)
                b(10.5,20,0,2.1,2.1,.19,3 if j else 7,45)
        elif i==2:
            b=group('case')
            b(0,2,0,27,3,16,11)
            for s in [-1,1]:
                b(s*12.7,8,0,1.6,10,16,12)
                for j in range(3):b(0,4.95+j*3.25,s*7.25,24,3.1,1.5,12+j%2)
                for k in [-1,1]:
                    b(s*11,7,k*7.6,2.5,13,1.8,2)
                    b(s*11,1,k*6.8,4,2,3.8,1)
                    for y in (3,10):b(s*11,y,k*8.6,1,1,.45,7)
            b(0,12.75,8,26,1,1,1)
            b(0,9,8.5,5,5,1.2,6,45)
            b(0,9,9.3,3,3,.8,4,45)
            b(0,3.7,0,23.6,.5,12.5,3)
            b=group('lid',0,13.25,-8)
            b(0,14.7,0,27,2.9,16,13)
            b(0,17,0,26,2,13,12)
            b(0,18.75,0,25,1.5,9,13)
            for x in [-11,11]:
                for y,h,d in [(14.7,3,17),(17,2,14),(18.9,1.8,10)]:b(x,y,0,2.6,h,d,2)
                b(x,14.8,8.6,1,1,.4,7)
            b(0,14.3,8.4,3.2,2,1.2,7)
            for j in range(4):group('glint'+str(j))(0,0,0,1.55,1.55,1.55,[4,3,4,3][j],45)
        elif i==3:
            for j,(x,y,r,n) in enumerate([(-5,10,9,12),(7,19,6,8)]):
                b=group('wheel'+str(j),x,y)
                m=7 if j else 3
                for k in range(n):
                    a=degrees(atan2(9,12))+360*(k+.5*j)/n
                    def radial(radius,w,h,d,z,col):
                        b(x+radius*cos(radians(a)),y+radius*sin(radians(a)),z,w,h,d,col,a)
                    radial(r-.56,2.68,1.55,3.6,0,m)
                    radial(r-2.25,1.85,2*(r-1.3)*np.tan(pi/n)+.02,4,0,m-1)
                    if k%2==0:radial((r-2)/2,r-2,1.36,2.6,0,m-1)
                b(x,y,0,5,5,4.6,15,45)
                b(x,y,2.55,3.2,3.2,.7,m,45)
                b(x,y,3,1.7,1.7,.45,9,45)
        elif i==4:
            b=group('plinth')
            for y,w,h,m in [(1,19,2,0),(2.5,18,1,3),(4,16,2,15),(5.2,14,.4,16)]:b(0,y,0,w,h,w*.79,m)
            b(0,2.5,7.36,3,1,.55,4)
            b=group('figure',0,5.4)
            for s in [-1,1]:
                b(s*2,9.1,0,3.5,7.4,4,19)
                b(s*2,6.3,.55,3.7,1.8,5.2,16)
                b(s*6,16.9,0,3.1,7.4,4,16,s*8)
                b(s*6.6,13.5,0,3.2,2.3,4.1,17,s*8)
            b(0,17,0,8.3,8.4,5,17)
            b(0,13.5,0,8.5,1.35,5.2,16)
            b(0,21,0,5,2,4,19)
            b(0,25.9,0,9,8,7.5,18)
            b(0,25.5,3.85,7,3.8,.5,16)
            for s in [-1,1]:b(s*1.95,25.5,4.17,1.1,1.6,.22,18)
        else:
            b=group('palette')
            for x,y,w,h in [(0,9,18,18),(-11,9,4,13),(11,11,4,10),(0,19,13,2),(10,4,2,4)]:
                b(x,y,0,w,h,3,12)
                b(x,y,1.6,w,h,.4,13)
            b(-7,6,1.9,5,5,.55,6,45)
            b(-7,6,2.25,3.5,3.5,.4,11,45)
            for x,y,m in [(-8,13,3),(0,15,20),(8,12,21),(4,5,7)]:
                b(x,y,2,5,3.6,1,m)
                b(x,y,2,3.6,5,.94,m)
                b(x-.8,y+1,2.55,1.6,.65,.25,9)
            b=group('brush')
            for y,w,h,m in [(10,2.1,12,1),(15.5,2.3,1,7),(6.1,2.65,4,7),(7.5,2.85,.65,8),(4.7,2.85,.7,6),(3,2.5,3,10)]:
                b(0,y,0,w,h,w,m)
            for j,m in enumerate([3,20,21]):
                b=group('ink'+str(j))
                b(0,1.3,0,2.55,1.65,2.55,m)
                b(0,.35,0,1.55,.7,1.55,m)
        if i in (2,3):
            offset=np.array([0,4.2,0]) if i==2 else np.array([.5211327,-.19751548,0])
            for g,items in self.groups.items():
                self.pivots[g]=(self.pivots[g]+offset).tolist()
                self.groups[g]=[((c+offset).tolist(),s,m,a) for c,s,m,a in items]
            if i==2:
                for x in [-10,10]:
                    self.groups['case'].append(([x,2.1,0],[5.8,4.2,15],11,0))
                    self.groups['case'].append(([x,1.3,0],[6.3,1.2,15.5],2,0))
                self.groups['case'].append(([0,3.8,0],[27.5,1.6,16.3],1,0))
    def motion(self,name,f):
        t=f/self.length[name]
        h=smooth(t) if name=='hover_in' else smooth(1-t) if name=='hover_out' else 1
        u=t if name=='hover_loop' else 0
        wave=sin(pi*u)**2
        out={}
        def move(g,x=0,y=0,z=0):out[g,'translation']=[x,y,z]
        def turn(g,x=0,y=0,z=0):out[g,'rotation']=[x,y,z]
        def scale(g,k):out[g,'scale']=[max(.0001,k)]*3
        if self.i==0:
            move('key',y=2*h+.48*wave)
            turn('key',y=90*h-8*wave)
        elif self.i==1:
            for g in self.groups:move(g,x=-7*(1-h))
            turn('cover',y=-157*h)
            for j in range(2):
                g='page'+str(j)
                p=(u-.02-.46*j)/.44
                turn(g,y=-155*smooth((p-.07)/.86)*(1-smooth((p-1)*12)))
                scale(g,smooth(p*30)*smooth((1-p)*30))
        elif self.i==2:
            turn('lid',x=-70*h)
            for j in range(4):
                g='glint'+str(j)
                p=(u-.05*j)/.82
                k=max(0,min(1,p))
                move(g,(j-1.5)*4+1.4*sin(6*k+j),8+21*k-22*smooth((p-.87)/.13),2*cos(j))
                scale(g,smooth(p*4)*smooth((.86-p)*5)*(.82+.24*cos(13*p)))
                turn(g,z=360*k)
                if p>=1:move(g,(j-1.5)*4+1.4*sin(j),8,2*cos(j))
        elif self.i==3:
            for j in range(2):
                turn('wheel'+str(j),z=(42*h+720*u)*(-1.5 if j else 1))
        elif self.i==4:
            turn('figure',y=28*h+360*u)
            move('figure',y=1.35*h)
        else:
            points=[(-8,13),(0,15),(8,12)]
            seg=min(int(u*3),2)
            v=u*3-seg
            p=smooth((v-.12)/.76)
            x,y=np.array(points[seg])*(1-p)+np.array(points[(seg+1)%3])*p
            x=9*(1-h)+x*h
            y=8.4*(1-h)+y*h+3.4*sin(pi*p)
            for g in ['brush','ink0','ink1','ink2']:
                move(g,x,y,6-2.74*h+3*sin(pi*p))
                turn(g,z=-26+12*x/9)
            for j in range(3):
                scale('ink'+str(j),1 if j==(seg+(v>.93))%3 else .0001)
        return out
