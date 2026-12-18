"""Build the cumulative delivery on top of package 3."""
import subprocess,zipfile,sys,json
from PIL import Image
from formats import dump,WEB
from island_preview import preview,ffmpeg
from objects import create,TITLES,LENGTH
from read_object import check

def pack():
    source=WEB.parent/'we-animations - Paket 3.zip'
    dest=WEB.parent/'we-animations - Paket 4.zip'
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
    files+=['werkzeuge/'+n for n in ('package4.py','island.py','objects.py','read_object.py','island_preview.py','Insel.md')]
    intro=['### Schwebende Insel und Wintervariante','',
      'Die Bühne der Startseite hat eine freie Mitte bei Y = 0. Die 48 × 32 Pixel große Plattform verjüngt sich bis Y = −40. Über den Felsen stehen ein Baum, Blüten und eine Laterne. Drei Kristalle schweben zwischen den Wurzeln. Beide Fassungen enthalten ausschließlich die Insel.','']
    table=['### Inselmodelle','', '| Datei | Quader | GLB in Byte | Eindeutige UUIDs im Projekt |','|---|---:|---:|---:|']
    from island import design
    summer,snow=(design(i)[0] for i in range(2))
    for group in ('shardA','shardB','shardC'):assert summer[group]==snow[group]
    for a,b in zip(summer['island'][:84],snow['island'][:84],strict=True):assert a[:2]==b[:2]
    for i,t in enumerate(TITLES):
        n,size,ids=check(t)
        table.append(f'| {t}.glb | {n} | {size} | {ids} |')
        entry=dict(id='islandWinter' if i else 'island',title=t,page='home',file='Objekte/'+t+'.glb',model='Objekte/'+t+'.bbmodel',
            animations=list(LENGTH),poster='Standbilder/'+t+'.png',previews={},contactSheets={})
        if i:entry.update(variantOf='island',season=dict(start='12-01',end='01-06'))
        else:entry.update(winterVariant='islandWinter')
        paths=[entry[k] for k in ('file','model','poster')]
        poster=Image.open(WEB/entry['poster'])
        assert poster.size==(600,600) and poster.mode=='RGBA' and poster.getextrema()[3]==(0,255)
        for name,count in LENGTH.items():
            base='Vorschau/'+t+' - '+name
            movie=base+'.mp4'
            sheet=base+' - Kontaktbogen.png'
            entry['previews'][name]=movie
            entry['contactSheets'][name]=sheet
            paths.extend([movie,sheet])
            assert Image.open(WEB/sheet).size==(1280,640)
            result=subprocess.run([ffmpeg(),'-hide_banner','-xerror','-i',str(WEB/movie),'-f','null','-'],capture_output=True,check=True)
            log=result.stderr.decode('utf8','replace')
            assert all(x in log for x in ('480x480','24 fps','Video: h264')) and 'Audio:' not in log
            assert int(log.split('frame=')[-1].split()[0])==count
        catalog['objects'].append(entry)
        files+=paths
        intro+=['- ['+p+']('+p.replace(' ','%20')+')' for p in paths]+['']
    table+=['','Die ersten 84 Quader der Plattform und die Kristalle haben in beiden Varianten identische Maße und Positionen. Beide GLB-Dateien liegen unter 250.000 Byte. Der Lesetest prüft GLB 2.0, beide Chunks, Puffergrenzen, Dreiecke und Normalen, alle Quadergrenzen und die gemeinsame 128 × 128-PNG je Variante. Der Sampler nutzt 9728 für beide Filter. Metallanteil 0, Rauheit 1. Die freien Blockbench-Projekte verwenden Format 5.0. Der Maßstab beträgt 16 Modellpixel pro glTF-Einheit.','',
      'Beim ursprünglichen Paket-4-Test lud Blender 5.3.1 beide GLB-Dateien mit je fünf Meshes, einer 128 × 128-Textur und beiden Animationen. Three.js spielte beide Spurenfolgen mit simuliertem Bilddecoder ab.','',
      'Die Schleife `float` enthält fünf Spuren mit je 145 Schlüsseln über 6 s. Die Insel bewegt sich um ±1 Pixel, die drei Kristalle zusätzlich phasenversetzt um ±0,5 Pixel und die Baumkrone um ±3°. `turn` dreht die Insel in 40 s um 360° auf der Y-Achse mit 961 Schlüsseln. Die Abtastung beträgt 24 Hz, die Interpolation ist linear. Der Lesetest vergleicht jeden Schlüssel mit der berechneten Bewegung. Anfang und Ende stimmen räumlich bis 0,000001 überein. Dabei beschreiben entgegengesetzte Quaternionen dieselbe Drehung.','',
      'Alle vier stummen H.264-Videos wurden dekodiert. Sie enthalten je 144 bzw. 960 Bilder bei 480 × 480 Pixeln und 24 Bildern/s. Je Animation gibt es einen Kontaktbogen mit acht Phasen. Jede Variante hat ein transparentes Standbild mit 600 × 600 Pixeln.','']
    report=report.replace('Website-Animationen · Paket 3','Website-Animationen · Paket 4').replace('Neu sind die Werkbank','In Paket 3 erschienen die Werkbank')
    report=report.replace('## Gebaut\n\n','## Gebaut\n\n'+'\n'.join(intro)+'\n### Bisherige Figurenclips\n\n')
    report=report.replace('## Geprüft\n\n','## Geprüft\n\n'+'\n'.join(table)+'\n')
    report=report.replace('Objekte und Partikel folgen in späteren Paketen.','Die Objektliste enthält beide Inselmodelle. Weitere Objekte und Partikel folgen.')
    report=report.replace('Die erste GLB-Datei ist für Paket 4 vorgesehen. Die GLB-Prüfungen entfallen hier.','Die Anleitung für die Insel steht in [Insel.md](werkzeuge/Insel.md).')
    report=report.replace('## Annahmen\n','## Annahmen\n\n- Die Wintervariante gilt vom 1. Dezember bis einschließlich 6. Januar. Ihre Schneedecke endet auf Y = 0. Beide Varianten haben denselben Standpunkt. Für die spätere Integration sollte die Figur der Bewegung der Inselwurzel folgen. Die Laterne verwendet helle Texturfarben ohne dynamische Lichtquelle.\n')
    report=report.replace('Die neuen Projekte wurden nicht in Blockbench geöffnet.', 'Die Projekte wurden nicht in Blockbench geöffnet. Die Winterumschaltung und die Position der separat eingebundenen Figur wurden nicht auf einer Website getestet.')
    report=report.replace('Keine für Paket 3. Paket 4','Keine für Paket 4. Paket 5')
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
    if not (WEB.parent/'we-animations - Paket 3.zip').exists():
        subprocess.run([sys.executable,'-B',str(WEB/'werkzeuge/build.py')],check=True)
    create()
    for i in range(2):preview(i)
    pack()
