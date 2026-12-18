"""Orthographic CPU renderer for player and prop clips. No OpenGL context needed."""
from pathlib import Path
import math, io, base64, shutil, subprocess
from PIL import Image,ImageFilter
import numpy as np
from motion import rotation
from checks import boxes
from formats import WEB
from geometry import prop_boxes
from art import decode
BG=(13,9,17)

def ffmpeg():
    binary=shutil.which('ffmpeg')
    if binary:return binary
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except (ImportError,RuntimeError):return None

def draw(mesh,index,colors,angle,kind,size=480,transparent=False):
    # Depth at each sample is interpolated analytically on the projected face.
    res=round(size*1.5)
    cam=rotation([9 if kind=='repair' else 5,0,0])@rotation([0,angle,0])
    zoom=res/dict(cheer=48,repair=43,unbox=44,paperplane=43).get(kind,39)
    cx=res/2 if kind=='cheer' else res*(.422 if kind=='point' else .5)
    cy=res*(.925 if kind=='cheer' else .91)
    depth=np.full((res,res),-1000,dtype=np.float32)
    rgb=np.zeros((res,res,4),dtype=np.uint8)
    if not transparent:
        rgb[:]=[*BG,255]
        yy,xx=np.ogrid[0:res,0:res]
        height=max(0,min(c[index,1]-(abs(r[index,1])@h) for n,(c,r,h) in mesh.items() if "/" not in n))
        blur=1+height*.065
        shadow=np.exp(-((xx-cx)/(8.8*zoom*blur))**2-((yy-cy)/(1.17*zoom*blur))**2)
        rgb[:,:,:3]=(np.array(BG)*(1-shadow[:,:,None]*.88/blur)).astype('uint8')
    for n,(centers,rotations,half) in mesh.items():
        prop='/' in n
        if prop:
            half=half[index]
            if half.max()<.002:continue
        center=cam@centers[index]
        axes=cam@rotations[index]
        for j in range(3):
            s=1 if axes[2,j]>0 else -1
            normal=s*axes[:,j]
            if normal[2]<1e-6:continue
            u,v=(j+1)%3,(j+2)%3
            U,V=axes[:,u]*half[u],axes[:,v]*half[v]
            O=center+normal*half[j]
            x,y=cx+zoom*O[0],cy-zoom*O[1]
            w,h=zoom*(abs(U[:2])+abs(V[:2]))
            x0,x1=max(0,int(x-w)),min(res,int(x+w)+1)
            y0,y1=max(0,int(y-h)),min(res,int(y+h)+1)
            if x1<=x0 or y1<=y0:continue
            sy,sx=np.ogrid[y0:y1,x0:x1]
            dx=(sx+.5-x)/zoom
            dy=(y-sy-.5)/zoom
            det=U[0]*V[1]-U[1]*V[0]
            a=(dx*V[1]-dy*V[0])/det
            b=(dy*U[0]-dx*U[1])/det
            z=O[2]+a*U[2]+b*V[2]
            tile=depth[y0:y1,x0:x1]
            mask=(abs(a)<=1)&(abs(b)<=1)&(z>tile)
            if not mask.any():continue
            tile[mask]=z[mask]
            # The neutral template has one flat sample per face, no character detail.
            base=colors[n][2*j+int(s<0)]
            if prop:
                aa,bb=a[mask],b[mask]
                if j==2:X,Y=s*aa,-bb
                elif j==1:X,Y=bb,s*aa
                else:X,Y=-s*bb,-aa
                tx=np.minimum(((X+1)*base.shape[1]/2).astype(int),base.shape[1]-1)
                ty=np.minimum(((Y+1)*base.shape[0]/2).astype(int),base.shape[0]-1)
                base=base[ty,tx,:3].astype(float)
            key=max(0,normal@[-.46,.74,.49])
            rim=max(0,normal@[.82,.52,-.12])**2
            color=base*(.94+.74*key)+rim*np.array([56,29,76])
            shade=1+.12*b[mask]*V[1]/half[v]+.12*a[mask]*U[1]/half[u]
            edge=np.maximum(abs(a[mask])-(1-.08/half[u]),abs(b[mask])-(1-.08/half[v]))>0
            lit=color*shade[:,None]+edge[:,None]*[13,8,17]
            if prop:
                lit=base*(.72+.35*key+.11*normal[2])+rim*np.array([25,15,28])
                lit=lit*(.98+.02*shade[:,None])+edge[:,None]*[7,4,8]
            rgb[y0:y1,x0:x1,:3][mask]=np.clip(lit,0,255).astype('uint8')
            rgb[y0:y1,x0:x1,3][mask]=255
    if not ((kind=='unbox' and (index<17 or 155<index<185)) or (kind=='paperplane' and 90<=index<122)):
        assert (depth[:2]<-900).all() and (depth[-2:]<-900).all(),(kind,index,angle,'height')
        assert (depth[:,:2]<-900).all() and (depth[:,-2:]<-900).all(),(kind,index,angle,'width')
    # Screen-space contact shading within the silhouette.
    mask=depth>-900
    y,x=np.where(mask)
    occlusion=np.zeros(len(y),dtype=np.float32)
    for dx,dy in [(1,0),(0,1),(-1,0),(0,-1),(-1,-1),(1,1),(1,-1),(-1,1)]:
        step=round(zoom*.76)
        diff=depth[(y+dy*step).clip(0,res-1),(x+dx*step).clip(0,res-1)]-depth[y,x]
        occlusion+=np.clip((diff-.7)*.7,0,1)
    rgb[y,x,:3]=(rgb[y,x,:3]*(1-occlusion[:,None]*.068)).astype('uint8')
    frame=Image.fromarray(rgb)
    if not transparent:frame=frame.convert('RGB')
    return frame.resize((size,size),Image.Resampling.LANCZOS)

def setup(model,clip,rig=None):
    skin=Image.open(io.BytesIO(base64.b64decode(model['textures'][0]['source'].split(',')[1])))
    colors={}
    for cube in model['elements']:
        if not cube['name'].endswith('_base'):continue
        samples=[]
        for face in ['west','east','up','down','north','south']:
            x,y,r,b=cube['faces'][face]['uv']
            patch=np.asarray(skin.crop((min(x,r),min(y,b),max(x,r),max(y,b))))
            assert patch[:,:,3].min()==255
            samples.append(patch[:,:,:3].mean(axis=(0,1)))
        colors[cube['name'][:-5]]=np.array(samples)
    times=np.arange(clip['duration']*24)/24
    mesh=boxes(model,clip,times)
    if rig:
        atlas=decode(rig['atlas'])
        mesh.update(prop_boxes(rig,clip,times))
        for n,g in rig['groups'].items():
            for i,c in enumerate(g['cubes']):
                samples=[]
                for face in ['west','east','up','down','north','south']:
                    region=rig['uv'][c.get('faces',{}).get(face,c['material'])]
                    samples.append(np.asarray(atlas.crop(region)))
                colors[n+'/'+str(i)]=samples
    return mesh,colors

def save_video(frames,path,exe):
    if not exe:
        frames[0].save(path,save_all=True,append_images=frames[1:],loop=0,disposal=2,
                       duration=[10*(round((i+1)*100/24)-round(i*100/24)) for i in range(len(frames))])
        with Image.open(path) as gif:assert gif.n_frames==len(frames)
        return
    cmd=[exe,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','480x480','-r','24',
         '-i','-','-an','-vcodec','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p',
         '-movflags','+faststart',str(path)]
    subprocess.run(cmd,input=b''.join(im.tobytes() for im in frames),check=True)
    check=subprocess.run([exe,'-v','error','-xerror','-i',str(path),'-f','rawvideo','-pix_fmt','rgb24','-'],
                         check=True,capture_output=True)
    assert len(check.stdout)==480*480*3*len(frames)

def render(model,clip,kind,title,rig=None):
    mesh,colors=setup(model,clip,rig)
    exe=ffmpeg()
    ext='.mp4' if exe else '.gif'
    count=clip['duration']*24
    poster=WEB/'Standbilder'/(title+'.png')
    image=draw(mesh,dict(cheer=14,point=35,lost=88,search=56,repair=17,unbox=112,paperplane=94)[kind],colors,0,kind,600,True)
    assert image.size==(600,600) and image.getextrema()[3]==(0,255)
    image.save(poster)
    sheet=Image.new('RGB',(1280,640),BG)
    for angle in (0,20):
        frames=[draw(mesh,i,colors,angle,kind) for i in range(count)]
        path=WEB/'Vorschau'/(title+(' - 20 Grad' if angle else '')+ext)
        save_video(frames,path,exe)
        if not angle:
            for i,f in enumerate(np.linspace(0,count-1,8).round().astype(int)):
                sheet.paste(frames[f].resize((320,320),Image.Resampling.LANCZOS),(320*(i%4),320*(i//4)))
            sheet.save(WEB/'Vorschau'/(title+' - Kontaktbogen.png'))
    return ext
