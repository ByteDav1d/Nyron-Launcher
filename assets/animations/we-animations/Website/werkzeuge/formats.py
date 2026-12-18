"""Nyron, Blockbench and Bedrock data. All template inputs are read only."""
from pathlib import Path
from zipfile import ZipFile
from uuid import uuid5, NAMESPACE_URL, UUID
import json, re, copy, io, base64
from PIL import Image

WEB = Path(__file__).resolve().parents[1]
ROOT = WEB.parents[1]
TOOLS = WEB/'werkzeuge'
PLAYER = 'Alle Animationen/'
IDLE = 'Ruhig stehen und atmen'
WIDTHS = ['Breite Arme', 'Schmale Arme']
TITLES = {'cheer':'Freuen nach dem Download', 'point':'Auf den Knopf zeigen',
          'lost':'Verlaufen mit Karte','search':'Suchen mit Lupe',
          'repair':'Werkbank-Hämmern','unbox':'Paket auspacken','paperplane':'Papierflieger'}
BONES = ['root','body','head','rightArm','leftArm','rightLeg','leftLeg']

def dump(p, obj):
    text = json.dumps(obj, indent=2, ensure_ascii=False, allow_nan=False)
    text = re.sub(r'\[\s*([-0-9.,\s]+)\s*\]',lambda m:'['+' '.join(m[1].split())+']',text)
    if p.name.endswith('.nyron.json'):
        text = re.sub(r'(?m)^( +)\[([\d.]+),',lambda m:m[1]+'['+format(float(m[2]),'.8f')+',',text)
    p.write_text(text+'\n', encoding='utf8')

def uid(s):
    return str(uuid5(NAMESPACE_URL,'nyron-web/'+s))

def convert(ch, xyz, bb):
    x,y,z = xyz
    if ch == 'scale':
        return [x,y,z]
    if bb:
        return [-x,y,-z]
    return [x,-y if ch=='rotation' else y,-z]

def tracks(clip):
    return {**clip['bones'],**clip.get('props',{})}

def bedrock(clip):
    bones = {}
    for n, channels in tracks(clip).items():
        bones[n] = {}
        for ch, keys in channels.items():
            data = {}
            for time,*xyz in keys:
                v = convert(ch,xyz,False)
                data[str(float(time))] = v if ch=='scale' else dict(post=v,lerp_mode='catmullrom')
            bones[n][ch] = data
    info = dict(loop=clip['loop'],animation_length=clip['duration'],bones=bones)
    return dict(format_version='1.8.0',animations={clip['name']:info})

def bbmodel(clip,template,title):
    m = copy.deepcopy(template)
    m['name'] = title
    m['model_identifier'] = clip['name']
    anim = dict(uuid=uid(title),name=clip['name'],loop='loop' if clip['loop'] else 'once',
                length=clip['duration'],snapping=24,animators={})
    for g in m['groups']:
        n=g['name']
        frames=[]
        for ch, keys in tracks(clip)[n].items():
            for i,(time,*values) in enumerate(keys):
                v=convert(ch,values,True)
                data = dict(zip('xyz',[str(x) if x else '0' for x in v]))
                frames.append(dict(channel=ch,data_points=[data],uuid=uid(f'{title}/{n}/{ch}/{i}'),
                                   time=time,interpolation='linear' if ch=='scale' else 'catmullrom'))
        anim['animators'][g['uuid']]=dict(name=n,type='bone',keyframes=frames)
    m['animations']=[anim]
    m['editor_state']['previews']['main'].update(target=[0,19,0],position=[0,19,-95],zoom=.31)
    return m

def numeric(data,bb):
    out={}
    if bb:
        gs={g['uuid']:g['name'] for g in data['groups']}
        a=data['animations'][0]
        assert a['snapping']==24 and set(a['animators'])==set(gs)
        for k,anim in a['animators'].items():
            assert gs[k]==anim['name'] and anim['type']=='bone'
            for key in anim['keyframes']:
                ch=key['channel']
                assert key['interpolation']==('linear' if ch=='scale' else 'catmullrom')
                point=key['data_points'][0]
                assert all(isinstance(point[l],str) for l in 'xyz')
                out.setdefault((gs[k],ch),[]).append([key['time'],*[float(point[l]) for l in 'xyz']])
    else:
        for name,channels in data['bones'].items():
            for ch,channel in channels.items():
                for ts,p in channel.items():
                    if ch!='scale':
                        assert p['lerp_mode']=='catmullrom'
                        p=p['post']
                    out.setdefault((name,ch),[]).append([float(ts),*p])
    return out

def compare(clip, model, bed):
    assert bed['format_version']=='1.8.0'
    name=clip['name']
    ba=bed['animations'][name]
    a=model['animations'][0]
    assert a['length']==ba['animation_length']==clip['duration']
    assert ba['loop']==clip['loop']==(a['loop']=='loop')
    errors=[]
    for bb,original,generated in [
        (True,model,bbmodel(clip,model,'check')),
        (False,ba,bedrock(clip)['animations'][name])]:
        src=numeric(original,bb)
        dst=numeric(generated,bb)
        assert set(src)==set(dst)=={(n,ch) for n,b in tracks(clip).items() for ch in b}
        diffs=[]
        for k,v in src.items():
            assert len(v)==len(dst[k])
            for p,q in zip(v,dst[k],strict=True):
                diffs.extend(abs(i-j) for i,j in zip(p,q,strict=True))
        assert max(diffs)<=.0001,(name,bb,max(diffs))
        errors.append(max(diffs))
    return sum(map(len,src.values())),*errors

def references(src,root):
    with ZipFile(src) as z:
        assert z.testzip() is None
        files={f:json.loads(z.read(f)) if f.endswith(('.bbmodel','.json')) else z.read(f).decode('utf-8-sig')
               for f in z.namelist() if not f.endswith('/')}
    assert all('XYZ' in files[f] for f in ['README.md','afk/README.md'])
    assert files[PLAYER+'Animationskatalog.json']['version']==1
    rig=files[PLAYER+'Buch lesen im Lehnstuhl.rig.json']
    atlas=Image.open(io.BytesIO(base64.b64decode(rig['atlas'].split(',')[1])))
    assert atlas.size==(256,256) and atlas.crop((0,0,64,64)).getbbox() is None
    assert all(v[0]>=64 or v[1]>=64 for v in rig['uv'].values())
    tests=[]
    for title,bedfile in [(IDLE,'player-emotes.animation.json'),('Umschauen','afk/glance.animation.json'),
                          ('Buch lesen im Lehnstuhl','afk/reading.animation.json')]:
        clip=files[PLAYER+title+'.nyron.json']
        bed=files[bedfile] if bedfile in files else json.loads((root/bedfile).read_bytes())
        for width in WIDTHS:
            path=PLAYER+title+' - '+width+'.bbmodel'
            if path not in files and width==WIDTHS[1] and title!=IDLE: continue
            tests.append((title,width,*compare(clip,files[path],bed)))
    return files,tests

def idle_model(files,width):
    return files[PLAYER+IDLE+' - '+width+'.bbmodel']

if __name__=='__main__':
    files,tests=references(ROOT.parents[1]/'docs/website/Nyron-Animationsvorlagen.zip',ROOT)
    print(len(files),tests)
