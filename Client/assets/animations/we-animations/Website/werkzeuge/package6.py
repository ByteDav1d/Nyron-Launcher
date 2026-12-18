"""Build the final archive. Reuse earlier deliverables without changing their models."""
import subprocess,zipfile,sys,json,base64,re
from urllib.parse import unquote
from PIL import Image
import numpy as np
from formats import dump,WEB
from gallery import read,compile_page,object_scene
import effects,loader
def verify(item):
    size=(WEB/item['file']).stat().st_size
    assert size<80000
    bb=read(item['model'])
    assert bb['meta']['model_format']=='free' and bb['meta']['format_version']=='5.0'
    scene=object_scene(item)
    assert scene['texture']==bb['textures'][0]['source']
    animation=bb['animations'][0]
    assert animation['loop']=='loop' and animation['length']==.8 and animation['snapping']==24
    assert animation['name']=='roll' and len(bb['elements'])==1
    assert np.allclose(np.array(bb['elements'][0]['to'])-bb['elements'][0]['from'],[16]*3)
    ids=[a['uuid'] for a in bb['elements']+bb['groups']+bb['textures']+bb['animations']]
    for g in bb['groups']:
        n=g['name']
        keys=animation['animators'][g['uuid']]['keyframes']
        ids.extend(k['uuid'] for k in keys)
        for path,track in scene['clips']['roll']['tracks'][n].items():
            channel='position' if path=='translation' else path
            kk=[k for k in keys if k['channel']==channel]
            assert len(kk)==len(track)==21
            for i,(k,(time,*values)) in enumerate(zip(kk,track)):
                assert abs(time-min(.8,i/24))<1e-6 and abs(k['time']-time)<1e-6
                raw=loader.motion('roll',i)[n,path]
                if path=='rotation':expected=loader.quat(raw)
                elif path=='translation':expected=np.array(g['origin'])+raw
                else:expected=raw
                assert np.allclose(values,expected,atol=2e-6)
                v=[float(k['data_points'][0][axis]) for axis in 'xyz']
                assert np.allclose(v,np.array(raw)*([-1,1,1] if path=='translation' else [1]*3))
    assert len(set(ids))==len(ids)
    sheet=Image.open(WEB/item['sprite'])
    assert sheet.size==(768,64) and sheet.mode=='RGBA'
    for i in range(12):assert sheet.crop((64*i,0,64*i+64,64)).getextrema()[3]==(0,255)
    parts=read('Partikel/Partikel.json')
    for p in parts['items']:
        im=Image.open(WEB/'Partikel'/p['sprite'])
        assert im.size==(32,8) and im.mode=='RGBA'
        for i in range(4):assert im.crop((8*i,0,8*i+8,8)).getbbox()
    assert [sum(p['count'][device] for p in parts['items']) for device in ['desktop','mobile']]==[40,12]
    return size,len(ids)

def pack():
    source=WEB.parent/'we-animations - Paket 5.zip'
    dest=WEB.parent/'we-animations - Paket 6.zip'
    with zipfile.ZipFile(source) as old:
        assert old.testzip() is None
        files=[n[8:] for n in old.namelist() if not n.endswith('/')]
        folders=[n for n in old.namelist() if n.endswith('/')]
        catalog=json.loads(old.read('Website/Website-Animationen.json'))
        report=old.read('Website/BERICHT.md').decode().replace('\r\n','\n')
        for n in files:
            if n not in ['BERICHT.md','Website-Animationen.json']:
                before,after=old.read('Website/'+n),(WEB/n).read_bytes()
                if n.endswith(('.md','.py','.json','.bbmodel')):
                    before,after=[b.replace(b'\r\n',b'\n') for b in (before,after)]
                assert after==before,n
    item=dict(id='loader',title='Lade-Würfel',file='Objekte/Lade-Würfel.glb',model='Objekte/Lade-Würfel.bbmodel',
        animations=['roll'],poster='Standbilder/Lade-Würfel.png',previews=dict(roll='Vorschau/Lade-Würfel.mp4'),
        contactSheets=dict(roll='Vorschau/Lade-Würfel - Kontaktbogen.png'),fps=24,durations=dict(roll=.8),
        sprite='Objekte/Lade-Würfel.png',spriteFrames=12,spriteSize=64,spriteFps=15)
    catalog['objects'].append(item)
    catalog.update(particles='Partikel/Partikel.json',gaze=dict(config='Referenz/Blickverfolgung.json',module='Referenz/Blickverfolgung.js'),preview='Vorschau.html')
    assert len(catalog['clips'])==14 and len(catalog['objects'])==9
    for c in catalog['clips']:
        for k in ['animation','rig','fallback','poster','preview','preview20','contactSheet','bedrock']:
            if c.get(k):assert (WEB/c[k]).is_file()
    size,ids=verify(item)
    compile_page(catalog)
    new=[item[k] for k in ['file','model','poster','sprite']]+[item['previews']['roll'],item['contactSheets']['roll'],
        catalog['particles'],*catalog['gaze'].values(),'Vorschau.html']+['Partikel/'+n+'.png' for n in effects.NAMES]
    new+=['werkzeuge/'+n for n in ['package6.py','loader.py','effects.py','gallery.py','viewer.template','Finale.md']]
    files+=new
    links='\n'.join('- ['+p+']('+p.replace(' ','%20')+')' for p in new)
    intro="""### Abschluss und Offline-Vorschau

[Vorschau öffnen](Vorschau.html) · [Einbindung und erneuter Build](werkzeuge/Finale.md)

Die Vorschau enthält 14 Figurenclips, neun Objekte und vier Partikeleffekte. Die Daten für die Darstellung sind eingebettet. Für die Standbilder, Modelle und einzeln nutzbaren Skripte gilt der [Katalog](Website-Animationen.json). Die sieben vorhandenen Launcher-Clips bleiben darin über ihre Originalpfade verknüpft.

"""+links
    tests=f"""### Lade-Würfel und Effekte

Der GLB-Lesetest prüft den Container, die vier Spuren mit jeweils 21 Schlüsseln, 16 × 16 × 16 Modellpixel, die eingebettete PNG mit 128 × 128 Pixeln, NEAREST für beide Filter, Metallanteil 0 und Rauheit 1. Das Modell belegt {size} Byte. Das freie Blockbench-Projekt in Version 5.0 hat {ids} eindeutige UUIDs. Die linearen Schlüssel stimmen nach der Umrechnung bis auf 0,000002 mit den Sollwerten überein. Anfangs- und Endbild sind visuell deckungsgleich.

Blender 5.3.1 importierte Modell, Textur und Animation. Der Three.js-Test mit simuliertem Bilddecoder prüfte 193 Zeitpunkte bei 240 Hz. Die lineare Interpolation der Rollbahn zwischen zwei Abtastungen unterschreitet die Bodenhöhe um höchstens 0,054 Modellpixel. Die Vorschau zeigt fünf Durchläufe in 96 Bildern bei 24 Bildern/s, H.264, 480 × 480 Pixel. Der transparente Sprite-Streifen misst 768 × 64 Pixel und enthält zwölf Bilder. Der Kontaktbogen zeigt acht Phasen.

Die vier Partikelstreifen haben je 32 × 8 Pixel und vier sichtbare Einzelbilder. Zusammen erreichen die Obergrenzen 40 auf dem Desktop und 12 auf dem Handy. Der Test des Blickmoduls bei 24, 60 und 144 Hz prüfte Grenzwerte, verzögerte Rumpfdrehung, Rückkehr zur Mitte und Deaktivierung außerhalb von Idle. Für die Offline-Vorschau wurden die Szenen in Chrome aus einer lokalen Datei ohne externe Bibliotheken gerendert."""
    notes="""- Ein Rollzyklus dauert 0,8 s. Nach dem Raster bis 19/24 s folgt ein kurzer Abschluss bis 0,8 s. Die Würfelgruppe rollt um −90° und lokal 16 Pixel nach rechts. Die übergeordnete Gruppe gleicht den Weg weich aus, damit der Würfel im Ladefeld bleibt. Das Muster ist vierteldrehsymmetrisch.
- Die Vorschau zeigt die neutrale Figur mit breiten Armen. Partikel werden zur Inspektion vergrößert, auch außerhalb ihrer Saison. Die Website entscheidet über die tatsächliche Auslösung."""
    report=report.replace('Website-Animationen · Paket 5','Website-Animationen · Paket 6')
    for heading,section in [('Gebaut',intro),('Geprüft',tests),('Annahmen',notes)]:
        report=report.replace('## '+heading+'\n','## '+heading+'\n\n'+section+'\n')
    report=report.replace('Die Objektliste enthält beide Inselmodelle und sechs Funktionssymbole. Lade-Würfel und Partikel folgen.','Die Objektliste enthält die beiden Inseln, sechs Funktionssymbole und den Lade-Würfel.')
    report=report.replace('Es wurde kein Website-Code geschrieben.','Die Vorschau und das Blickmodul sind separat nutzbar. Es wurde keine produktive Website geändert.')
    report=report.replace('Keine für Paket 5. Paket 6 beginnt erst nach „weiter“.','Keine für die Auslieferung der sechs Pakete.')
    for path in re.findall(r'\]\((.+?)\)',report):assert unquote(path) in files,path
    (WEB/'BERICHT.md').write_text(report,encoding='utf8')
    dump(WEB/'Website-Animationen.json',catalog)
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for folder in folders:z.mkdir(folder)
        for n in files:
            if n.endswith(('.bbmodel','.json')):json.loads((WEB/n).read_bytes())
            z.write(WEB/n,'Website/'+n)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None and len(set(files))==len(files)
        for n in files:assert z.read('Website/'+n)==(WEB/n).read_bytes()
    print(dest,len(files),dest.stat().st_size)
if __name__=='__main__':
    if not (WEB.parent/'we-animations - Paket 5.zip').exists():
        subprocess.run([sys.executable,'-B',str(WEB/'werkzeuge/package5.py')],check=True)
    effects.create()
    loader.create()
    pack()
