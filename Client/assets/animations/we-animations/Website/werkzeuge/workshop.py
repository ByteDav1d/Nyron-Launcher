"""Materials and cuboid geometry for the workbench, parcel and folded paper."""
from art import png, Image, ImageDraw
from math import sin, cos, pi
from random import Random

def make_rig(kind):
    atlas=Image.new('RGBA',(256,256))
    uv,groups={},{}
    rng=Random(319)
    def tile(name,pic):
        index=len(uv)
        x=64+(index%6)*32
        y=(index//6)*32
        assert y<256
        atlas.paste(pic,(x,y))
        uv[name]=[x,y,x+pic.width,y+pic.height]
    def pixel(name,hexcode):
        tile(name,Image.new('RGBA',(4,4),'#'+hexcode))
    def grain(name,palette,cloth=False,vertical=False):
        colors=['#'+color for color in palette.split()]
        image=Image.new('RGB',(32,16),colors[1])
        d=ImageDraw.Draw(image)
        for y in range(16):
            for _ in range(4 if cloth else 7):
                x=rng.randrange(32)
                length=rng.randrange(1,3 if cloth else 12)
                d.line([x,y,x+length,y],rng.choice(colors[1:]))
        d.line([0,0,31,0],colors[-1])
        d.line([0,15,31,15],colors[0])
        if not cloth:
            for x,y in [(8,6),(26,11)]:
                d.line([x-3,y,x+3,y],colors[0])
                d.line([x-1,y+1,x+2,y+1],colors[2])
        tile(name,image.transpose(Image.Transpose.ROTATE_90) if vertical else image)
    def group(name):
        g=groups[name]=dict(parent=None,origin=[0,0,0],cubes=[])
        def box(label,c,size,mat,faces=None,rot=None):
            data=dict(name=label,center=c,size=size,material=mat)
            if faces:data['faces']=faces
            if rot:data['rotation']=rot
            g['cubes'].append(data)
        return box
    for name,color in dict(cream='fff1c8',bronze='b6643e',gold='f7b755',sun='fff09b',deep='442342',
        violet='863eba',lilac='c45ff0',light='e6adff',pink='ffdcf9',ink='302239',snow='fffafd').items():
        pixel(name,color)
    if kind=='repair':
        grain('oak','432335 874531 784036 a85a37 b76b42')
        grain('walnut','3e2532 6a3531 854234 955036 a76647',vertical=True)
        grain('handle','603331 ad623c d08948 b87044 eaa960',vertical=True)
        grain('steel','493555 817088 91819a 75647d cfc4d1',True)
        grain('plum','351e3c 563362 673c78 74478a b679c7',True)
        grain('brass','a85b34 e99845 f6b34b fbc667 ffdd87',True)
        b=group('bench')
        for s in [-1,1]:
            for z in [6.8,12.85]:
                x=s*10.45
                b('oak post',[x,4.4,z],[2.5,8.8,2.25],'walnut')
                b('foot',[x,.73,z],[2.78,1.46,2.47],'plum',{'up':'violet'})
                b('socket',[x,7.44,z],[2.73,2.15,2.5],'plum')
                b('pin',[x,7.27,z+1.29],[.6,.6,.16],'brass')
        b('rail',[0,3.55,7],[20.1,1.46,1.58],'oak')
        b('apron',[0,7.48,12.52],[19,1.96,1.92],'oak')
        for i in range(3):
            b('planed timber',[0,9.24,6.6+i*3.23],[26,1.52,3.2],'oak',{'up':'oak','down':'deep'})
        for s in [-1,1]:
            b('strap',[s*11.54,9.27,14.53],[2.9,1.66,.35],'plum',{'up':'violet'})
            b('corner',[s*12.98,9.27,9.91],[.24,1.68,9.56],'plum',{'up':'violet'})
            for x in [10.78,12.23]:b('rivet',[s*x,9.27,14.75],[.44,.44,.17],'light')
        b('pad',[0,10.18,10.87],[9.4,.36,3.85],'plum',{'up':'steel'})
        b('pin',[0,13.36,10.68],[1.94,1.94,2.1],'plum',{'north':'gold'})
        b('pin core',[0,13.36,11.8],[.96,.96,.2],'deep')
        b('axle mount',[0,11.9,9.25],[3,3.72,1.2],'plum')
        # Compact engineer's vice with two distinct jaws and a horizontal screw.
        b('vise base',[10.6,10.4,8.6],[5,.8,4.6],'plum')
        b('slide',[10.7,11.39,8.55],[4.4,1.23,2.1],'steel')
        for x in [9.07,12.33]:
            b('jaw',[x,12.11,8.6],[1.19,2.92,3.29],'plum',{'north':'violet'})
            b('jaw face',[x,13.52,8.6],[1.45,.64,3.58],'steel')
        b('screw',[13.73,11.55,8.65],[1.84,.85,.85],'steel')
        b('vise lever',[14.63,11.58,8.65],[.42,3.47,.43],'steel',rot=[0,0,-13])
        for s in [-1,1]:b('knob',[14.63+s*.38,11.58+s*1.65,8.65],[.68,.64,.65],'gold')
        b=group('gear')
        for j in range(8):
            a=pi*j/4
            def radial(label,d,w,h,depth,col):
                b(label,[round(d*sin(a),6),round(d*cos(a),6),0],[w,h,depth],col,
                  {'up':'sun','down':'bronze'},[0,0,-45*j])
            radial('rim',1.72,1.54,.9,1.46,'brass')
            radial('tooth',2.55,1.13,.9,1.27,'gold')
        b=group('hammer')
        b('grip',[0,2.29,0],[1.04,8.32,1.02],'handle')
        b('pommel',[0,-1.69,0],[1.25,.48,1.21],'bronze')
        b('binding',[0,3.96,0],[1.22,1.14,1.18],'plum',{'north':'violet'})
        for y in [3.44,4.4]:b('wire',[0,y,0],[1.26,.19,1.2],'gold')
        b('head',[0,5.83,0],[3.58,2.42,2.22],'plum',{'up':'violet'})
        b('socket',[0,5.83,1.13],[1.45,1.66,.16],'brass')
        b('socket pin',[0,5.83,1.24],[.73,.75,.19],'deep')
        for s in [-1,1]:
            b('steel cheek',[s*2.08,5.83,0],[.74,2.74,2.56],'steel')
            b('band',[s*1.53,5.83,0],[.31,2.52,2.36],'lilac')
        for i,col in enumerate(['lilac','sun','cream']):
            group('spark'+str(i))('spark',[0,0,0],[.72,.72,.72],col,{'up':'snow','west':'light'})
    elif kind=='unbox':
        grain('carton','44204d 6e327e 703684 743a86 9147aa',True)
        grain('lid','66296e 9845b0 9645b8 9447b6 c16ad2',True)
        grain('silk','d48f68 fde0ae ffe3bf ffe4bf fff5de',True)
        grain('star','7734a7 c45ff0 ca68ed c965ee e992ff',True)
        b=group('parcel')
        b('base',[0,.36,0],[12,.72,8.8],'deep')
        for s in [-1,1]:
            b('long panel',[0,5,4.18*s],[12,10,.44],'carton',{'up':'light'})
            b('short panel',[5.78*s,5,0],[.44,10,7.96],'carton',{'up':'light'})
            b('silk cross',[0,4.91,4.44*s],[1.92,9.82,.12],'silk')
            b('gold piping',[0,8.73,4.44*s],[12,.16,.12],'gold')
            b('foot trim',[0,.56,4.45*s],[12,.42,.12],'lid')
            b('side silk',[s*6.05,4.95,0],[.1,9.9,1.6],'silk')
            for j in [-1,1]:
                b('corner',[s*5.61,.82,j*4.52],[.75,1.61,.22],'bronze',{'north':'gold','up':'cream'})
                b('stitch',[s*5.55,8.23,j*4.51],[.38,.38,.2],'cream')
        for i,(w,h,col) in enumerate([(3.2,2.08,'bronze'),(2.94,1.9,'gold'),(2.2,1.46,'deep'),(1.3,1.12,'lilac'),(.66,.62,'pink')]):
            b('seal',[0,6.53,4.61+i*.12],[w,h,.16],col)
        for s in [-1,1]:
            b=group('flapWest' if s<0 else 'flapEast')
            b('lid',[-s*3,0,0],[5.98,.49,9.08],'lid',{'up':'lid','down':'carton'})
            b('lid silk',[-s*3,.02,0],[5.99,.57,1.6],'silk')
            b('seam',[-s*5.5,.04,0],[.93,.62,9.09],'cream')
        b=group('star')
        # A faceted four-point sparkle, built one voxel row at a time.
        for j in range(-5,6):
            w=[11,7,5,3,1,1][abs(j)]
            thick=[2.6,2.4,1.92,1.52,1.04,.8][abs(j)]
            b('amethyst',[0,j*.66,0],[w*.66,.667,thick],'star',{'up':'light','west':'violet','down':'violet'})
            if abs(j)<=2:
                for s in [-1,1]:
                    b('bright heart',[0,j*.66,s*(thick/2+.03)],[[4.5,2.05,.64][abs(j)],.667,.12],
                      'pink' if j else 'snow')
        for j in range(3):group('glint'+str(j))('dust',[0,0,0],[.57,.57,.57],['cream','lilac','pink'][j])
    else:
        grain('vellum','ae86c2 eedff7 ecdcf4 eedff7 fff7ff',True)
        grain('crease','714887 b68bd0 b991d0 b78dd1 d3a4eb',True)
        for name,s in [('sheetWest',-1),('sheetEast',1)]:
            b=group(name)
            b('paper',[-s*2.93,0,0],[5.86,7.28,.095],'vellum',{'south':'light','down':'violet'})
            b('fold',[-s*5.78,0,.056],[.16,7.26,.024],'crease')
            b('stripe',[-s*2.94,-2.87,.059],[5.84,.25,.034],'lilac')
            b('rule',[-s*2.94,-2.52,.059],[5.84,.083,.036],'violet')
        b=group('plane')
        for i in range(17):
            x=-3.6+i*.54
            span=(17-i)*.212+.08
            h=.3+(16-i)*.088
            b('keel',[x,.73-h/2,0],[.545,h,.34],'crease',{'down':'violet','north':'light'})
            for s in [-1,1]:
                b('wing',[x,.79+.115*span,s*span/2],[.546,.197,span+.052],
                  'vellum' if s==1 else 'cream',{'up':'snow' if s==1 else 'vellum','down':'crease'},[-s*13,0,0])
                b('edge',[x,.8+.223*span,s*(span-.077)],[.55,.237,.24],
                  'lilac' if i<14 else 'light',{'up':'violet'})
        b('trailing fold',[-3.65,1.1,0],[.38,.26,7.25],'violet')
    return dict(atlas=png(atlas),uv=uv,groups=groups)
