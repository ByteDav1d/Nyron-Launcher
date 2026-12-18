"""Original paper, ink, brass and glass. Local grip coordinates are zero."""
from formats import Image,io,base64,uid,copy
from PIL import ImageDraw
from math import sin,cos,pi
import random
import numpy as np

def png(im):
    stream=io.BytesIO()
    im.save(stream,'PNG',optimize=True)
    return 'data:image/png;base64,'+base64.b64encode(stream.getvalue()).decode()

def decode(text):
    return Image.open(io.BytesIO(base64.b64decode(text.split(',')[1]))).convert('RGBA')

def build_rig(kind):
    if kind in ('repair','unbox','paperplane'):
        from workshop import make_rig
        return make_rig(kind)
    atlas=Image.new('RGBA',(256,256))
    uv={}
    groups={}
    rng=random.Random(736)
    def tile(name,im,x,y):
        assert x>=64 or y>=64
        atlas.paste(im,(x,y))
        uv[name]=[x,y,x+im.width,y+im.height]
    def material(name,colour):
        tile(name,Image.new('RGBA',(4,4),colour),64+len(uv)*5,220)
    def group(name):
        g=groups[name]=dict(parent=None,origin=[0,0,0],cubes=[])
        def box(label,c,size,mat,faces=None,rotation=None):
            data=dict(name=label,center=c,size=size,material=mat)
            if faces:data['faces']=faces
            if rotation:data['rotation']=rotation
            g['cubes'].append(data)
        return box
    if kind=='lost':
        # Continuous 78 x 48 paper print. Both sides preserve the same route.
        paper=Image.new('RGB',(78,48),'#f4daac')
        d=ImageDraw.Draw(paper)
        for i in range(470):
            x,y=rng.randrange(78),rng.randrange(48)
            d.line((x,y,x+rng.choice([0,1,2]),y),rng.choice(['#f8e2bb','#edcf9f','#efd4a7']))
        for x,y,w,h in [(14,14,9,5),(29,34,8,7),(53,18,8,4),(67,32,8,7),(36,9,6,3)]:
            for j in range(-h,h+1):
                length=max(1,int(w*(1-(j/(h+1))**2)**.6))
                left=x-length+rng.randrange(-1,2)
                d.line((left,y+j,x+length,y+j),rng.choice(['#c3c28e','#c3c28e','#c7c594']))
            for _ in range(12):
                xx=x+rng.randint(-w+2,w-2);yy=y+rng.randint(-h+2,h-2)
                d.line((xx,yy,xx+1,yy),'#a6ab7b')
        def route(points,col,wide):
            d.line(points,col,width=wide,joint='curve')
        route([(2,23),(15,23),(23,15),(35,15),(38,18),(43,18),(54,7),(67,7),(76,16)],'#fcf1cb',4)
        route([(2,23),(15,23),(23,15),(35,15),(38,18),(43,18),(54,7),(67,7),(76,16)],'#b68aba',2)
        route([(19,3),(19,12),(12,19),(12,30),(19,37),(31,37),(41,27),(57,27),(69,39),(75,39)],'#fbefd0',4)
        route([(19,3),(19,12),(12,19),(12,30),(19,37),(31,37),(41,27),(57,27),(69,39),(75,39)],'#9161ac',2)
        for x,y in [(12,23),(31,37),(54,7),(41,27)]:
            d.rectangle((x-2,y-2,x+2,y+2),'#704369')
            d.rectangle((x-1,y-1,x+1,y+1),'#fff4c9')
        path=[(8,38),(19,27),(25,27),(32,20),(44,20),(49,25),(54,25),(65,14)]
        for a,b in zip(path,path[1:]):
            n=max(abs(a[0]-b[0]),abs(a[1]-b[1]))
            for i in range(n):
                if i%5<3:
                    x=round(a[0]+(b[0]-a[0])*i/n);y=round(a[1]+(b[1]-a[1])*i/n)
                    d.rectangle((x,y,x+1,y+1),'#593651')
        for s in [-1,1]:
            for j in [-1,0,1]:
                d.line((61+j,14-4*s,69+j,14+4*s),'#a53859')
        d.rectangle((7,37,10,40),'#b15240')
        d.rectangle((0,0,77,47),outline='#a57061')
        d.rectangle((1,1,76,46),outline='#ffe6bc')
        for x in [2,75]:
            for y in [2,45]:d.point((x,y),'#c99572')
        for x in [19,38,39,58]:
            for y in range(1,47):
                d.point((x,y),tuple(int(v*(.85 if x in (19,38) else 1.035)) for v in paper.getpixel((x,y))))
        material('edge','#b77f63')
        material('paper','#ffebc6')
        for i,(name,s) in enumerate([('mapWest',-1),('mapEast',1)]):
            part=paper.crop((39*i,0,39*(i+1),48))
            tile(name+'Face',part,64+i*42,0)
            tile(name+'Back',part,64+i*42,50)
            box=group(name)
            box('folded paper',[-s*3.25,0,0],[6.5,8,.112],'edge',
                dict(north=name+'Face',south=name+'Back',up='paper'))
    else:
        for name,colour in [('gold','#e3a34c'),('light','#ffe6a2'),('shine','#fff6cb'),
                ('dark','#87503e'),('shadow','#63394b'),('bevel','#bd7640'),
                ('grip','#532e30'),('inlay','#C45FF0'),('violet','#793e93'),('gleam','#e8c1ff')]:
            material(name,colour)
        grain=Image.new('RGB',(8,18),'#854037')
        d=ImageDraw.Draw(grain)
        for i,c in enumerate(['#632f36','#884232','#bc6c43','#d18a54','#b05838','#a25238','#7b3b34','#572d39']):
            d.line((i,0,i,17),c)
        for i in range(11):
            x,y=rng.randrange(1,7),rng.randrange(16)
            d.line((x,y,x,y+2),rng.choice(['#aa5538','#8c4334']))
        tile('walnut',grain,66,2)
        glass=Image.new('RGB',(32,32))
        for x in range(32):
            for y in range(32):
                r=((x-15.5)**2+(y-15.5)**2)**.5
                q=x+y
                tone=['#f1d8ff','#e1b8fa','#d3a0f1','#b781e2','#a870d5','#9459ba'][min(5,(y+x//3)//8)]
                if 14<=q<=17 or 20<=q<=21 or 39<=q<=41:tone='#f5e2ff' if q<=21 else '#ce9ced'
                if r>15:tone='#8957af'
                if r<10 and q<25:tone='#f6dfff'
                if (x==10 and 5<=y<=11) or (y==8 and 7<=x<=13):tone='#fffbfe'
                glass.putpixel((x,y),tuple(bytes.fromhex(tone[1:])))
        tile('lens',glass,80,0)
        box=group('magnifier')
        box('walnut grip',[0,.83,0],[1.18,5.25,1.14],'walnut')
        box('end cap',[0,-1.7,0],[1.32,.42,1.27],'gold',{'up':'light','down':'dark'})
        box('violet enamel',[0,1.56,0],[1.24,.54,1.18],'violet',{'north':'inlay'})
        for y in [1.21,1.91]:
            box('brass wire',[0,y,0],[1.28,.14,1.21],'light')
        box('ferrule',[0,3.22,0],[1.6,.9,1.32],'gold',{'north':'light','down':'bevel'})
        box('ferrule inset',[0,3.22,.69],[.45,.46,.09],'violet',{'north':'inlay'},[0,0,45])
        # Five clipped glass strips, each with a matching crop of one continuous reflection.
        cy=7.32
        for i,(lo,hi,w) in enumerate([(0,3,7),(3,9,13),(9,23,16),(23,29,13),(29,32,7)]):
            key='lens' if i==2 else 'glass'+str(i)
            uv[key]=[96-w,lo,96+w,hi]
            box('faceted lens',[0,cy+(16-(lo+hi)*.5)*.198,0],[w*.396,(hi-lo)*.198,.25],
                key,{'north':key,'south':key})
        # A dodecagonal, stepped bezel. Each segment has a highlight and a recessed inner lip.
        for j in range(12):
            a=2*pi*j/12
            for radius,depth,thick,z,mat in [(3.39,.94,.71,0,'bevel'),(3.42,.19,.53,.52,'gold'),(3.1,.16,.19,.39,'dark')]:
                shade=mat
                if mat=='gold':shade=['light','gold','bevel','bevel','gold','light','gold','bevel','gold','light','shine','light'][j]
                box('bezel',[round(radius*sin(a),6),round(cy+radius*cos(a),6),z],
                    [round(2*radius*.268+.09,6),thick,depth],mat,{'north':shade,'up':'light','down':'dark'},[0,0,-30*j])
        box('brass stud',[-3.4,cy,.65],[.34,.34,.12],'light')
        box('brass stud',[3.4,cy,.65],[.34,.34,.12],'light')
    return dict(atlas=png(atlas),uv=uv,groups=groups)

def add_art(template,rig,kind):
    model=copy.deepcopy(template)
    sign=np.array([-1,1,-1])
    tex=model['textures'][0]
    atlas=decode(rig['atlas'])
    atlas.paste(decode(tex['source']),(0,0))
    tex.update(name='Silhouette und Requisiten.png',width=256,height=256,uv_width=256,uv_height=256,source=png(atlas))
    model['resolution']=dict(width=256,height=256)
    for n,g in rig['groups'].items():
        assert g['parent'] is None
        gid=uid(kind+'/'+n)
        node=dict(uuid=gid,isOpen=False,children=[])
        model['outliner'].append(node)
        model['groups'].append(dict(uuid=gid,name=n,origin=g['origin'],rotation=[0,0,0],color=3))
        for i,c in enumerate(g['cubes']):
            center=sign*np.array(c['center'])
            half=np.array(c['size'])/2
            faces={}
            for face in ['north','east','west','south','up','down']:
                x,y,r,b=rig['uv'][c.get('faces',{}).get(face,c['material'])]
                region=[r,b,x,y] if face=='up' else [r,y,x,b] if face=='down' else [x,y,r,b]
                faces[face]=dict(uv=region,texture=0)
            eid=uid(kind+'/'+n+'/'+str(i))
            node['children'].append(eid)
            model['elements'].append(dict(type='cube',name=c['name'].replace(' ','_')+'_'+str(i),
                uuid=eid,origin=center.tolist(),rotation=(sign*c.get('rotation',[0,0,0])).tolist(),
                **{'from':(center-half).round(7).tolist(),'to':(center+half).round(7).tolist()},
                box_uv=False,faces=faces,inflate=0,color=3))
    return model
