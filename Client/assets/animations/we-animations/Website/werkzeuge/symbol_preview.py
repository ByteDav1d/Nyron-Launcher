"""Orthographic rasterizer for textured cuboid faces."""
from symbol_export import *
from render import ffmpeg
import subprocess
def setup(i):
    icon=Icon(i)
    boxes,png=icon.groups,atlas()
    p=[];uv=[];groups=[]
    for j,(g,items) in enumerate(boxes.items()):
        for c,s,m,t in items:
            for n,vertices,rect in faces(c,s,m,t):
                p.append(vertices[[0,1,3]])
                uv.append(rect)
                groups.append(j)
    return icon,np.array(p),np.array(uv),np.array(groups),np.asarray(Image.open(io.BytesIO(png)))
def draw(model,name,f,res=480,alpha=False):
    icon,points,rect,groups,atlas=model
    p=points.copy()
    yaw=radians([-25,-14,-19,-16,-21,-14][icon.i])
    pitch=radians([12,10,20,12,16,10][icon.i])
    m=icon.motion(name,f)
    for j,g in enumerate(icon.groups):
        v=m.get((g,'rotation'),[0]*3)
        mat=rotation(int(np.argmax(np.abs(v))),sum(v))
        origin=np.array(icon.pivots[g])
        p[groups==j]=((p[groups==j]-origin)*m.get((g,'scale'),1))@mat.T+origin+m.get((g,'translation'),0)
    p[:,: ,1]-=[16,12,15.4,13,15,15][icon.i]
    p=p@np.array([[cos(yaw),0,-sin(yaw)],[0,1,0],[sin(yaw),0,cos(yaw)]])
    p=p@np.array([[1,0,0],[0,-cos(pitch),sin(pitch)],[0,sin(pitch),cos(pitch)]])
    p=p*res/[40,39,43,38,40,41][icon.i]+[res*.5,res*.5,0]
    a,b,c=p.transpose(1,2,0)
    u=b-a;v=c-a
    cross=np.cross(u.T,v.T)
    ids=np.flatnonzero(cross[:,2]>.0000000001)
    light=np.clip(.86+cross@[-.29,-.44,.02]/np.linalg.norm(cross,axis=1),.54,1.18)
    lo=np.floor(a+np.minimum(u,0)+np.minimum(v,0)).astype(int)
    hi=np.ceil(a+np.maximum(u,0)+np.maximum(v,0)).astype(int)
    assert lo[:2].min()>=0 and hi[:2].max()<res
    w,h=(hi-lo)[:2]
    sizes=(w*h)[ids]
    k=np.repeat(ids,sizes)
    q=np.arange(len(k))-np.repeat(np.cumsum(sizes)-sizes,sizes)
    x=lo[0,k]+q%w[k];y=lo[1,k]+q//w[k]
    dx=x+.5-a[0,k];dy=y+.5-a[1,k]
    det=cross[k,2]
    s=(dx*v[1,k]-dy*v[0,k])/det
    t=(dy*u[0,k]-dx*u[1,k])/det
    valid=(s>=0)&(s<1)&(t>=0)&(t<1)
    index=(y*res+x)[valid];k=k[valid];s=s[valid];t=t[valid]
    z=a[2,k]+s*u[2,k]+t*v[2,k]
    depth=np.full(res*res,-np.inf)
    np.maximum.at(depth,index,z)
    vis=depth[index]==z
    k=k[vis];s=s[vis];t=t[vis]
    l,r,b,d=rect[k].T
    rgb=atlas[(r+(d-r)*t).astype(int),(l+(b-l)*s).astype(int)]
    out=np.zeros((res*res,4),dtype=np.uint8)
    if not alpha:out[:]=[13,9,17,255]
    index=index[vis]
    out[index,:3]=np.clip(rgb*light[k,None],0,255)
    out[index,3]=255
    return Image.fromarray(out.reshape(res,res,4)).convert('RGBA' if alpha else 'RGB')
def preview(i):
    model=setup(i)
    title=TITLES[i]
    LENGTH=model[0].length
    draw(model,'hover_loop',[0,18,22,10,0,1][i],600,True).save(WEB/'Standbilder'/(title+'.png'))
    for name,count in LENGTH.items():
        path=WEB/'Vorschau'/(title+' - '+name+'.mp4')
        sheet=Image.new('RGB',(1280,640))
        with subprocess.Popen([ffmpeg(),'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','480x480','-r','24','-i','-',
            '-an','-vcodec','libx264','-threads','2','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=subprocess.PIPE) as proc:
            for f in range(count):
                frame=draw(model,name,f)
                proc.stdin.write(frame.tobytes())
                if f in [int(k*count/8) for k in range(8)]:
                    j=[int(k*count/8) for k in range(8)].index(f)
                    sheet.paste(frame.resize((320,320)),(320*(j%4),320*(j//4)))
            proc.stdin.close()
            assert proc.wait()==0
        sheet.save(path.with_name(path.stem+' - Kontaktbogen.png'))
        print(path,flush=True)
if __name__=='__main__':
    for i in range(6):preview(i)
