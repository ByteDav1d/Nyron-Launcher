"""Original sprite art and the dependency-free idle gaze reference."""
from formats import WEB,dump,json
from PIL import Image,ImageDraw
NAMES=['Schneeflocke','Glühwürmchen','Funke','Blatt']
IDS=['snow','firefly','spark','leaf']
def strip(i):
    image=Image.new('RGBA',(32,8))
    for f in range(4):
        tile=Image.new('RGBA',(8,8))
        d=ImageDraw.Draw(tile)
        if i==0:
            c=['#d7c8e8','#f4eefa','#ffffff','#eee1ff'][f]
            for a,b in [((0,3),(6,3)),((3,0),(3,6)),((1,1),(5,5)),((1,5),(5,1))]:d.line((a,b),c)
            for x,y in [(2,0),(0,4),(6,2),(4,6)][: [0,2,4,1][f]]:d.point((x,y),'#e7c7ff')
            d.point((3,3),'#fffaff')
        elif i==1:
            a=[55,100,170,100][f]
            d.ellipse((0,0,7,7),(196,95,240,a//3))
            d.ellipse((1,1,6,6),(213,125,255,a))
            d.rectangle((2,2,5,5),(227,156,255,min(255,a*2)))
            d.rectangle((3,3,4,4),'#fff3cf')
        elif i==2:
            r=[1,3,2,1][f]
            d.line((3,3-r,3,3+r),'#c45ff0')
            d.line((3-r,3,3+r,3),'#d07ff3')
            if f==1:d.rectangle((2,2,4,4),'#ecaaff')
            d.point((3,3),'#fff2ff')
            if f==3:d.point((6,1),'#aa4de2')
        else:
            for j,row in enumerate([['     gg','  ggggg',' gghhgg',' ghhgs','  sss',' s','s'],
                ['','  hhhh',' gggggg','sssss','s'],[' ggg',' gghg',' gghhg','  gghg','   ssg','      s','       s'],
                ['','','   ggghh','sssggg','  sss']][f]):
                for k,v in enumerate(row):
                    if v!=' ':d.point((k,j),dict(g='#8caa66',h='#d0d684',s='#705047')[v])
        image.paste(tile,(8*f,0))
    return image

GAZE="""// Call once per frame. Coordinates are normalized to [-1,1], positive down/right.
// Time is monotonic seconds. Output is additive XYZ in model degrees.
export const defaults = CONFIG;
export function createGaze(config = defaults) {
  let prev, last, x, y, history = [];
  const head = [0,0], pitch = [0,0], body = [0,0];
  function spring(state, target, dt) {
    const w = 4.744 / config.settle95Seconds;
    const d = state[0] - target, b = state[1] + w*d, e = Math.exp(-w*dt);
    state[0] = target + (d + b*dt)*e;
    state[1] = (state[1] - w*b*dt)*e;
    return state[0];
  }
  return function gaze(px, py, time, idle = true) {
    if (![px,py,time].every(Number.isFinite)) throw new TypeError('Expected finite coordinates and seconds');
    if (!idle || time < prev) {
      for (const s of [head,pitch,body]) s.fill(0);
      x = y = last = prev = undefined;
      history = [];
      return {head:[0,0,0],body:[0,0,0]};
    }
    const dt = prev === undefined ? 0 : time - prev;
    prev = time;
    const clamp = n => Math.max(-1,Math.min(1,n));
    if (px !== x || py !== y) {
      x = px; y = py; last = time;
      history.push([time,clamp(x)]);
    }
    const dx = time-last >= config.returnAfterSeconds ? 0 : clamp(x);
    const dy = time-last >= config.returnAfterSeconds ? 0 : clamp(y);
    const before = time - config.bodyDelaySeconds;
    while (history.length > 1 && history[1][0] <= before) history.shift();
    const delayed = history[0][0] <= before && before-last < config.returnAfterSeconds ? history[0][1] : 0;
    return {
      head:[spring(pitch,dy*(dy<0 ? -config.headPitchMin : config.headPitchMax),dt), spring(head,dx*config.headYaw,dt),0],
      body:[0,spring(body,delayed*config.bodyYaw,dt),0]
    };
  };
}
"""
def create():
    folder=WEB/'Partikel'
    items=[]
    for i,name in enumerate(NAMES):
        sprite=name+'.png'
        strip(i).save(folder/sprite)
        items.append(dict(id=IDS[i],name=name,sprite=sprite,count=dict(desktop=[18,9,6,7][i],mobile=[5,3,2,2][i]),
            velocityY=[22,-6,-45,17][i],driftX=[10,8,18,14][i],scale=[2,2,3,3][i],
            lifetimeSeconds=[12,9,.85,8][i],opacity=[.78,.85,1,.87][i],fps=[5,6,12,7][i],
            period=dict(start='12-01',end='01-06') if i==0 else None))
    dump(folder/'Partikel.json',dict(version=1,frames=4,frameSize=8,smoothing=False,
        units='CSS px/s',positiveY='down',items=items))
    config=dict(headYaw=35,headPitchMin=-15,headPitchMax=20,bodyYaw=8,bodyDelaySeconds=.12,
        dampingRatio=1,settle95Seconds=.25,returnAfterSeconds=2,idleOnly=True)
    dump(WEB/'Referenz/Blickverfolgung.json',config)
    (WEB/'Referenz/Blickverfolgung.js').write_text(GAZE.replace('CONFIG',json.dumps(config,indent=2)),encoding='utf8')
if __name__=='__main__':create()
