"""Build the third website delivery from immutable launcher inputs."""
import argparse, os, sys, json, zipfile
from pathlib import Path
from formats import (WEB,ROOT,TOOLS,TITLES,WIDTHS,PLAYER,IDLE,dump,references,
                     idle_model,bbmodel,bedrock)
from motion import make
from checks import validate,check_art
from art import add_art,build_rig
from geometry import check_grips
from scenes import scene,DUR
from render import render, ffmpeg

FOLDERS=['Figur','Objekte','Partikel','Vorschau','Standbilder','Referenz','werkzeuge']

def read(file):
    return json.loads(file.read_bytes(),parse_constant=lambda v:sys.exit(v))

def catalog(files,root,ext):
    old=files[PLAYER+'Animationskatalog.json']
    items=[]
    prefix=Path(os.path.relpath(root/PLAYER,WEB)).as_posix()+'/'
    for identifier,filename in [('idle',old['idle']),('welcome',old['welcome'])]+[
            (c['id'],c['animation']) for c in old['clips']]:
        entry=next((x for x in old['clips'] if x['id']==identifier),{})
        clip=read(root/PLAYER/filename)
        trigger={'idle':'Durchgehend zwischen den Aktionen',
                 'welcome':'Beim ersten Besuch sowie nach der Anmeldung mit dem aktiven Skin'
                 }.get(identifier,'Zufällig nach einer Ruhezeit')
        data=dict(id=identifier,name=clip['name'],title=filename.removesuffix('.nyron.json'),
                  page='home',trigger=trigger,duration=clip['duration'],fps=clip['fps'],loop=clip['loop'],
                  animation=prefix+filename,rig=prefix+entry['rig'] if 'rig' in entry else None,
                  poster=None,preview=None,existing=True)
        if 'fallback' in entry:data['fallback']=prefix+entry['fallback']
        items.append(data)
    for k,title in TITLES.items():
        name='Figur/'+title
        clip=read(WEB/(name+'.nyron.json'))
        pages,trigger={
            'cheer':(['download','home'],'Klick auf den Download-Knopf'),
            'point':(['home'],'Maus länger als 1,5 s über dem Download-Knopf'),
            'lost':(['404'],'Beim Aufruf der Fehlerseite, nach 6 Sekunden Idle wiederholen'),
            'search':(['help'],'Klick in das Suchfeld auf der Hilfeseite'),
            'repair':(['maintenance'],'Fortlaufend während der Wartung'),
            'unbox':(['changelog'],'Wenn eine neue Version erschienen ist'),
            'paperplane':(['contact'],'Erst nach erfolgreichem Versand der Nachricht')
        }[k]
        items.append(dict(id=k,name=clip['name'],title=title,page=pages[0],pages=pages,trigger=trigger,
            duration=clip['duration'],fps=24,loop=clip['loop'],animation=name+'.nyron.json',
            rig='Figur/'+clip['rig'] if 'rig' in clip else None,
            poster='Standbilder/'+title+'.png',preview='Vorschau/'+title+ext,
            preview20='Vorschau/'+title+' - 20 Grad'+ext,contactSheet='Vorschau/'+title+' - Kontaktbogen.png',
            bedrock=name+'.animation.json',models=[name+' - '+w+'.bbmodel' for w in WIDTHS],existing=False))
        if k=='lost':items[-1]['repeatAfterIdleSeconds']=6
    result=dict(version=1,idle=items[0]['animation'],clips=items,objects=[],particles=None)
    dump(WEB/'Website-Animationen.json',result)
    assert len({c['id'] for c in items})==14
    for c in items:
        for field in ('animation','rig','poster','preview','preview20','contactSheet','bedrock','fallback'):
            if c.get(field):
                assert not Path(c[field]).is_absolute() and (WEB/c[field]).is_file(),c[field]
        for m in c.get('models',[]):assert (WEB/m).is_file()
        assert c['name']==read(WEB/c['animation'])['name']
    return prefix

def export(files):
    idle=files[PLAYER+IDLE+'.nyron.json']
    stats=[]
    for kind,title in TITLES.items():
        clip=scene(kind,idle) if kind in DUR else make(kind,idle)
        dst=WEB/'Figur'
        dump(dst/(title+'.nyron.json'),clip)
        dump(dst/(title+'.animation.json'),bedrock(clip))
        parsed=read(dst/(title+'.nyron.json'))
        bed=read(dst/(title+'.animation.json'))
        rig=None
        if kind in DUR:
            dump(dst/parsed['rig'],build_rig(kind))
            rig=read(dst/parsed['rig'])
        for width in WIDTHS:
            base=idle_model(files,width)
            template=add_art(base,rig,kind) if rig else base
            label=title+' - '+width
            f=dst/(label+'.bbmodel')
            dump(f,bbmodel(clip,template,label))
            model=read(f)
            stat=validate(parsed,idle,model,bed,template)
            if rig:
                check_art(model,base,rig,parsed)
                extra=check_grips(kind,parsed,rig,model)
            else:extra=None
            stats.append((kind,width,*stat,extra))
            print(label,stat,flush=True)
    return stats

def previews():
    for kind,title in TITLES.items():
        model=read(WEB/'Figur'/(title+' - Breite Arme.bbmodel'))
        clip=read(WEB/'Figur'/(title+'.nyron.json'))
        rig=read(WEB/'Figur'/clip['rig']) if 'rig' in clip else None
        ext=render(model,clip,kind,title,rig)
        print('Rendered',title,ext,flush=True)
    return ext

def package(ext):
    output=WEB.parent/'we-animations - Paket 3.zip'
    source=['build.py','formats.py','motion.py','checks.py','art.py','scenes.py','geometry.py','actions.py','workshop.py','render.py','report.py','Anleitung.md']
    files=[WEB/'Website-Animationen.json',WEB/'BERICHT.md']+[TOOLS/f for f in source]
    for k,t in TITLES.items():
        if k in DUR:files.append(WEB/'Figur'/(t+'.rig.json'))
        files.extend(WEB/'Figur'/(t+suffix) for suffix in ['.nyron.json','.animation.json']+
                     [' - '+w+'.bbmodel' for w in WIDTHS])
        files.extend([WEB/'Standbilder'/(t+'.png'),WEB/'Vorschau'/(t+' - Kontaktbogen.png'),
                      WEB/'Vorschau'/(t+ext), WEB/'Vorschau'/(t+' - 20 Grad'+ext)])
    with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for folder in FOLDERS:z.mkdir('Website/'+folder+'/')
        for p in files:
            if p.suffix in ('.json','.bbmodel'):read(p)
            z.write(p,p.relative_to(WEB.parent).as_posix())
    with zipfile.ZipFile(output) as z:
        assert z.testzip() is None
        for p in files:assert z.read(p.relative_to(WEB.parent).as_posix())==p.read_bytes()
    print(output,len(files),'files',output.stat().st_size,'bytes')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--assets',type=Path,default=ROOT)
    parser.add_argument('--templates',type=Path)
    opt=parser.parse_args()
    root=opt.assets.resolve()
    src=opt.templates or root.parents[1]/'docs/website/Nyron-Animationsvorlagen.zip'
    files,tests=references(src,root)
    print('Templates',tests,flush=True)
    for folder in FOLDERS:(WEB/folder).mkdir(exist_ok=True)
    stats=export(files)
    ext=previews()
    prefix=catalog(files,root,ext)
    from report import report
    report(tests,stats,prefix,ext)
    package(ext)

if __name__=='__main__':main()
