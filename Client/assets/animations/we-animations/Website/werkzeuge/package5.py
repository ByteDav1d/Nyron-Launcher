"""Build the cumulative delivery on top of package 4."""
import subprocess,zipfile,sys,json
from PIL import Image
from formats import dump,WEB
from symbol_preview import preview,ffmpeg
from symbol_export import create,TITLES,IDS,Icon
from symbol_checks import check,gear_clearance
OVERVIEW='Vorschau/Funktionssymbole.mp4'
def overview():
    frames=[Image.new('RGB',(960,640),(13,9,17)) for _ in range(144)]
    for i,title in enumerate(TITLES):
        clips=[]
        for name,count in Icon(i).length.items():
            raw=subprocess.check_output([ffmpeg(),'-v','error','-i',str(WEB/'Vorschau'/(title+' - '+name+'.mp4')),
                    '-vf','scale=320:320:flags=lanczos','-f','rawvideo','-pix_fmt','rgb24','-'])
            stride=320*320*3
            assert len(raw)==stride*count
            clips.append([Image.frombytes('RGB',(320,320),raw[f*stride:(f+1)*stride]) for f in range(count)])
        a,b,c=clips
        seq=a+b*(2 if len(b)==48 else 1)+c
        for f,frame in enumerate(frames):
            frame.paste(seq[min(len(seq)-1,max(0,f-10))],(320*(i%3),320*(i//3)))
    subprocess.run([ffmpeg(),'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x640','-r','24','-i','-',
        '-an','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(WEB/OVERVIEW)],
        input=b''.join(frame.tobytes() for frame in frames),check=True)

def pack():
    source=WEB.parent/'we-animations - Paket 4.zip'
    dest=WEB.parent/'we-animations - Paket 5.zip'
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
    files+=['werkzeuge/'+n for n in ('package5.py','symbols.py','symbol_export.py','symbol_checks.py','symbol_preview.py','Symbole.md')]
    files.append(OVERVIEW)
    intro=['### Sechs Funktionssymbole','',
      '[Alle sechs Bewegungen ansehen](Vorschau/Funktionssymbole.mp4) · [Anleitung](werkzeuge/Symbole.md)','',
      'Der Schlüssel für Konten hebt sich um zwei Pixel und dreht sich um 90°. Im Profilbuch blättern zwei Seiten um. Der Deckel der Truhe für Mods öffnet sich um 70° und vier Lichtwürfel steigen auf. Die Zahnräder stehen für die automatische Java-Verwaltung. Die graue Figur auf dem Sockel dreht sich in zwei Sekunden einmal um die eigene Achse. Auf der Palette wechselt die Pinselspitze zwischen Lila, Koralle und Mint.','']
    table=['### Funktionssymbole','', '| Datei | Quader | GLB in Byte | Eindeutige UUIDs | Bilder für Ein / Schleife / Aus |','|---|---:|---:|---:|---|']
    for i,t in enumerate(TITLES):
        LENGTH=Icon(i).length
        n,size,ids=check(t)
        counts=' / '.join(map(str,LENGTH.values()))
        table.append(f'| {t}.glb | {n} | {size} | {ids} | {counts} |')
        entry=dict(id=IDS[i],title=t,page='home',file='Objekte/'+t+'.glb',model='Objekte/'+t+'.bbmodel',
            animations=list(LENGTH),poster='Standbilder/'+t+'.png',previews={},contactSheets={},fps=24,
            durations={name:frames/24 for name,frames in LENGTH.items()})
        intro+=['#### '+t,'']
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
    table+=['','Die sechs GLB-Dateien liegen unter 80.000 Byte. Jede enthält eine eigene eingebettete PNG-Textur mit 128 × 128 Pixeln, NEAREST für beide Filter, Metallanteil 0 und Rauheit 1. Die freien Blockbench-Projekte verwenden Format 5.0. Der Lesetest prüft GLB-Header, Puffer, Dreiecke, Normalen, UV-Grenzen, übereinstimmende Quader und Texturen, eindeutige UUIDs und alle Schlüssel bei 24 Hz. Eine glTF-Einheit entspricht 16 Modellpixeln.','',
    'Alle 18 Clips verwenden lineare Interpolation. Aktivierung und Rückkehr laufen einmal. Die Endpose der Aktivierung, beide Enden der Schleife und die Startpose der Rückkehr stimmen räumlich überein. Das Ende der Rückkehr entspricht dem Anfang der Aktivierung. Entgegengesetzte Quaternionen gelten als gleiche Drehung. Die Aktivierung dauert 0,5 bis 0,75 s und die Rückkehr 10/24 s.','',
    f'Das große Zahnrad hat zwölf Zähne, das kleine acht. Sie drehen sich in vier Sekunden um +720° und −1080°. Die Prüfung über eine Zahnteilung in 240 Schritten zu 0,125° ergibt eine kleinste gemessene Trennung von {gear_clearance():.4f} Modellpixeln.','',
    'Beim Test der Auslieferung importierte Blender 5.3.1 alle sechs Dateien mit Atlas und drei Animationen. Three.js spielte die Clips mit simuliertem Bilddecoder ab und verglich die Weltmatrizen an allen Übergängen. Die Höhe der ruhenden Modelle liegt zwischen 24 und 30 Pixeln. Alle 18 stummen H.264-Videos wurden mit 480 × 480 Pixeln und 24 Bildern/s dekodiert. Pro Clip gibt es einen Kontaktbogen mit acht Phasen, pro Symbol ein transparentes Standbild mit 600 × 600 Pixeln.','']
    report=report.replace('Website-Animationen · Paket 4','Website-Animationen · Paket 5')
    report=report.replace('## Gebaut\\n\\n','## Gebaut\\n\\n'+'\\n'.join(intro)+'\\n')
    report=report.replace('## Geprüft\\n\\n','## Geprüft\\n\\n'+'\\n'.join(table)+'\\n')
    report=report.replace('Die Objektliste enthält beide Inselmodelle. Weitere Objekte und Partikel folgen.','Die Objektliste enthält beide Inselmodelle und sechs Funktionssymbole. Lade-Würfel und Partikel folgen.')
    report=report.replace('## Annahmen\\n','## Annahmen\\n\\n- Die drei Spuren je Symbol heißen `hover_in`, `hover_loop` und `hover_out`. Bei einem Abbruch mitten in der Schleife sollte der spätere Player zur Rückkehr überblenden. Die Clips selbst schließen an den Phasengrenzen an. Der Schlüssel bewegt sich in der aktiven Pose leicht weiter. Die graue Figur ist eine eigene Miniatur ohne Skin.\\n')
    report=report.replace('Keine für Paket 4. Paket 5','Keine für Paket 5. Paket 6')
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
    if not (WEB.parent/'we-animations - Paket 4.zip').exists():
        subprocess.run([sys.executable,'-B',str(WEB/'werkzeuge/package4.py')],check=True)
    for i in range(6):
        create(i)
        preview(i)
    overview()
    pack()
