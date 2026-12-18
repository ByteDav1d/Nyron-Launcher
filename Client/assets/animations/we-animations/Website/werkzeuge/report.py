"""Generate the German acceptance report for package three."""
from formats import WEB, TITLES, WIDTHS, json

def report(tests,stats,prefix,ext):
    durations={c['id']:c['duration'] for c in json.loads((WEB/'Website-Animationen.json').read_bytes())['clips']}
    sample_count=sum(1+durations[r[0]]*240 for r in stats)
    lines=['# Nyron · Website-Animationen · Paket 3','','## Gebaut','']
    lines+=['Neu sind die Werkbank für die Wartungsseite, das Paket für den Versionsverlauf und der Papierflieger für die Kontaktseite. Die vier bisherigen Website-Szenen sind enthalten. Die Projekte zeigen die neutrale Silhouette der Vorlagen. Der Player kann den Skin zur Laufzeit setzen.','']
    for kind in ['repair','unbox','paperplane','cheer','point','lost','search']:
        title=TITLES[kind]
        lines.append('### '+title)
        lines.append('')
        if kind=='repair':
            lines.append('In der viersekündigen Schleife schlägt die Figur zweimal auf ein Zahnrad. Bei jedem Treffer springen drei Funken auseinander. Sie beugt sich zum Werkstück, dreht es, wischt sich über die Stirn und kehrt in die Arbeitspose zurück. Die Holzbank hat Metallbeschläge und einen Schraubstock.')
        elif kind=='unbox':
            lines.append('Bei einer neuen Version landet ein Paket mit hellem Band vor der Figur. Es federt nach, die Klappen öffnen sich nacheinander und ein rotierender Stern steigt auf. Nach einem kleinen Freudensprung schaut die Figur dem Stern nach. Die Klappen schließen sich. Dauer 10 s.')
        elif kind=='paperplane':
            lines.append('Nach erfolgreichem Nachrichtenversand faltet die Figur ein Blatt vor der Brust. Sie holt aus, wirft den Flieger nach rechts oben und schaut ihm mit der linken Hand an der Stirn nach. Dauer 6 s.')
        elif kind=='lost':
            lines.append('In 9 s schaut sich die Figur um, kratzt sich dreimal am Hinterkopf, öffnet das gefaltete Blatt und dreht es um 180°. Ein fragender Blick und ein Schulterzucken gehen dem Zusammenklappen voraus. Die 404-Seite soll nach jedem Durchlauf 6 s Idle zeigen. Der Clip selbst läuft einmal.')
        elif kind=='search':
            lines.append('Beim Klick ins Suchfeld auf der Hilfeseite hebt die Figur eine Lupe mit Holzgriff und Messingfassung. Sie sucht von links nach rechts und nach unten. Ein kurzer Stopp, ein Hochheben der Lupe und ein Nicken schließen die Suche ab. Dauer 8 s.')
        elif kind=='cheer':
            lines.append('Die Figur holt Schwung, springt, pumpt zweimal mit der rechten Faust und nickt zweimal. Dauer 2 s. Der Download-Klick löst den Clip auf der Startseite und der Downloadseite aus.')
        else:
            lines.append('Der Blick führt, der Oberkörper dreht mit, der Arm zeigt nach rechts. Zwei kurze Nachdrückbewegungen und ein Nicken betonen das Ziel. Dauer 3 s. Vorgesehen nach mehr als 1,5 s über dem Download-Knopf auf der Startseite.')
        lines.append('')
        if kind in ('lost','search','repair','unbox','paperplane'):
            path='Figur/'+title+'.rig.json'
            lines.append('- ['+path+']('+path.replace(' ','%20')+')')
        for folder,suffixes in [('Figur',['.nyron.json','.animation.json']+[' - '+w+'.bbmodel' for w in WIDTHS]),
                                ('Vorschau',[ext,' - 20 Grad'+ext,' - Kontaktbogen.png']),('Standbilder',['.png'])]:
            for suffix in suffixes:
                path=folder+'/'+title+suffix
                lines.append('- ['+path+']('+path.replace(' ','%20')+')')
        lines.append('')
    lines+=['Der [Website-Katalog](Website-Animationen.json) enthält 14 Einträge. Sieben verweisen auf den Bestand, sieben auf die Website-Clips. Objekte und Partikel folgen in späteren Paketen. Die Skripte und ihre [Anleitung](werkzeuge/Anleitung.md) liegen in `werkzeuge/`.','',
            '## Geprüft','','### Vorlagen und Umrechnung','',
            'Python hat alle 13 Dateien der Vorlagen-ZIP gelesen. Das Spielerrig besteht aus `root` sowie sechs direkten Kindern. Die Ruhepunkte im Nyron-Raum sind (0, 0, 0) für die Wurzel, (0, 24, 0) für Kopf und Rumpf, (∓5, 22, 0) für die Arme und (∓1,9, 12, 0) für die Beine. Das erste Vorzeichen gilt für die anatomisch rechte Seite.','',
            'Die Schlüssel speichern [Sekunden, x, y, z]. +X zeigt im Bild nach rechts, +Y nach oben, +Z zum Betrachter. Positionen sind additive Modellpixel. Winkel werden in Grad mit uniformem Catmull-Rom interpoliert. Feste Achsen XYZ ergeben Rz · Ry · Rx, in three.js intrinsisch ZYX nach Umrechnung in Radiant.','',
            'Blockbench spiegelt bei Positionen und Winkeln X und Z, also (−x, y, −z). Bedrock erhält Positionen (x, y, −z) und Winkel (x, −y, −z). Skalierungen bleiben in beiden Formaten unverändert und werden linear interpoliert. Die vier Vergleiche umfassen Zeiten und alle drei Komponenten jedes Schlüssels. Toleranz 0,0001.','',
            '| Vorlage | Arme | Schlüssel | Max. Fehler Blockbench | Max. Fehler Bedrock |','|---|---|---:|---:|---:|']
    for name,w,count,bb,bed in tests:lines.append(f'| {name} | {w} | {count} | {bb:g} | {bed:g} |')
    lines+=['','Die Lesevorlage hat sechs Requisitengruppen. Ihr Rig enthält Elternbezüge, Drehpunkte, Quader, Materialzuordnungen und ein eingebettetes PNG mit 256 × 256 Pixeln. Der Bereich links oben mit 64 × 64 Pixeln ist im Rig transparent. Die kombinierten Blockbench-Modelle tragen dort die Silhouette. Der Vergleich umfasst auch die Skalierungen der Requisiten.','',
            '### Neue Dateien','',
            'Sieben Nyron-Dateien, fünf Requisiten-Rigs und sieben Bedrock-Exporte wurden nach dem Schreiben eingelesen. Alle 13 Spielerkanäle je Clip beginnen bei 0 und enden bei der Cliplänge. Alle Zeiten sind streng aufsteigend, innerhalb des Clips und auf 1/24 s gerundet mit acht Nachkommastellen. Die Wurzel bewegt sich nur vertikal. Die sieben Spielergruppen haben keine Skalierung. Bei sechs einmaligen Clips stimmen alle Spielerkanäle an beiden Enden exakt mit dem ersten Idle-Bild überein. Alle Kanäle der Werkbank haben bei Bild 0, 1, 95 und 96 denselben Wert. Die Schleife schließt mit beidseitig ruhendem Übergang.','',
            '| Clip | Arme | Schlüssel | Eindeutige UUIDs je Projekt | Posen bei 240 Hz | Kleinster Trennabstand in px | Max. Fehler Idle bzw. Schleife / BB / Bedrock |',
            '|---|---|---:|---:|---:|---:|---:|']
    for kind,w,n,ids,dist,delta,bb,bed,extra in stats:
        lines.append(f'| {kind} | {w} | {n} | {ids} | {1+durations[kind]*240} | {dist:.6f} | {delta:g} / {bb:g} / {bed:g} |')
    lines+=['','Die Kollisionsprüfung verwendet die sechs Grundquader der jeweiligen Blockbench-Datei und ihre animierten Drehungen. Sie prüft beide Arme gegen Rumpf, Kopf und beide Beine sowie die Arme und Beine jeweils untereinander. Bei '+f'{sample_count:,}'.replace(',','.')+' Posen mit Anfangs- und Endbild ergaben '+f'{sample_count*10:,}'.replace(',','.')+' Paarprüfungen null Durchdringungen. Die Kratzbewegung ist eine gewollte Annäherung an den Hinterkopf. Die äußere Kleidungsschicht ist ausgenommen. Der Trennabstand beschreibt die größte Lücke der geprüften Projektionen pro Paar, minimiert über alle Paare und Zeitpunkte.','',
            'Alle 14 Projekte verwenden das Bedrock-Modellformat 5.0 mit unveränderten Spielerquadern und Pivots. Sie haben eindeutige UUIDs je Datei und gültige Animatorverweise. Es gibt sieben Spielergruppen und je nach Szene zusätzlich 0, 2 (Karte), 1 (Lupe), 6 (Werkbank), 7 (Paket) oder 3 (Papierflieger) Requisitengruppen. Die Schlüsselwerte sind Text. Das Raster beträgt 24 Bilder/s, die Interpolation ist Catmull-Rom und bei Requisitenskalierungen linear. Die sieben Bedrock-Dateien verwenden Version 1.8.0.','',
            '### Griffpunkte und räumliche Grenzen','',
            'Die Prüfung vergleicht den Griffursprung mit der Mitte der unteren Armfläche nach der vollständigen Rotation und Verschiebung. Sie umfasst auch unsichtbare Abschnitte. Beim Flieger endet die Griffprüfung mit dem Abwurf in Bild 82. Toleranz 0,5 Modellpixel. Die Raumprüfung nutzt die gedrehten und skalierten Ecken aller Quader bei 240 Hz. Erlaubt sind X von −24 bis 24, Y von −2 bis 48 und Z von −16 bis 16. Beim Flieger gelten diese Grenzen bis zum Abwurf und beim Stern samt Glanzpunkten bis zum letzten Aufstieg in Bild 156. Danach verlassen sie das Bild. Ab Bild 121 bzw. 182 bleiben sie bis zum Ende auf unsichtbarer Größe.','',
            '| Clip | Arme | Größter Grifffehler je Gruppe in px | X | Y | Z |','|---|---|---|---|---|---|']
    for kind,w,*_,extra in stats:
        if not extra:continue
        tips=', '.join(f'{name} {err:.5f}' for name,err in extra['tips'].items()) or 'keine Handrequisite'
        bounds=' | '.join(f'{x:.3f} bis {y:.3f}' for x,y in zip(extra['low'],extra['high']))
        lines.append(f'| {kind} | {w} | {tips} | {bounds} |')
    seam=max(row[-1]['seam'] for row in stats if row[-1])
    lines+=['',f'Bei voller Größe beträgt der größte Versatz der Kartenhälften an der Falz {seam:.6f} px. Geprüft wurden beide Enden und die Mitte. Alle Requisiten verwenden unabhängige Gruppen ohne Eltern. Die Karte hat zwei Quader und zwei Druckseiten. Der Griff der Lupe steckt in der rechten Hand. Die fünf Rigs haben jeweils eine eigene eingebettete 256 × 256-Pixeltextur. Die Spielerfläche oben links ist im Rig vollständig transparent. Die Texturen wurden mit dem Python-Skript erstellt und enthalten keine Schrift. Die zwei Modelle je Szene mit Requisiten ergänzen ausschließlich die neutrale Silhouette aus der Vorlage im reservierten Bereich.','',
            'Die Schlagfläche erreicht bei Bild 14 und 36 den Punkt X = 0, Y = 16,36 und Z = 10,87 am Zahnrad. Die drei Funken sind jeweils ein Bild später sichtbar. Das Paket wird beim ersten Aufsetzen auf 84 % seiner Höhe gestaucht. Die Klappen erreichen 114° und 112° und pendeln sich bei 110° ein. Die Flugbahn des Papierfliegers steigt von Bild 82 bis 120 in jedem Schritt nach rechts oben. Das Skalarprodukt aus Flugrichtung und Längsachse liegt für alle 38 Schritte über 0,999.','',
            '### Vorschauen und Katalog','',
            'Sieben Paare stummer Vorschauen mit breiten Armen zeigen die Front und eine Drehung um 20°. '+('Die H.264-Videos wurden vollständig dekodiert.' if ext=='.mp4' else 'Ohne FFmpeg wurden die Bildzahlen der GIFs geprüft.')+' Bei 480 × 480 Pixeln und 24 Bildern/s sind das pro Ansicht 48 Bilder für den Jubel, 72 für das Zeigen, 216 für die Karte, 192 für die Lupe, 96 für die Werkbank, 240 für das Paket und 144 für den Papierflieger. Alle sieben Kontaktbögen enthalten je acht gleichmäßig ausgewählte Bilder. Die sieben Standbilder sind 600 × 600 Pixel groß und haben transparente Hintergründe. Die Skripte prüfen die relativen Pfade aller Katalogeinträge im Projekt.','',
            'Die erste GLB-Datei ist für Paket 4 vorgesehen. Die GLB-Prüfungen entfallen hier.','',
            '## Nicht geprüft','',
            'Die neuen Projekte wurden nicht in Blockbench geöffnet. Die Vorschauen stammen aus dem eigenen Python-Renderer. Die Wiedergabe in der Website, echte Klicks, der Kontowechsel sowie persönliche Skins und Kleidung wurden nicht im Browser geprüft.','',
            '## Annahmen','',
            '- Das Zahnrad bleibt auf der Werkbank gelagert. Die linke Hand dreht es an. Die Klappen drehen sich um ihre eigenen Scharniere. Handgebunden sind bei den neuen Clips der Hammer, die beiden Blatthälften und der Flieger bis zum Loslassen. Die Wischbewegung und das Abschirmen der Augen führen die Hand bewusst dicht an die Stirn.',
            '- Das Blatt geht durch gegenläufige Skalierung in einen separaten Flieger über. Die kleinen Funken und Lichtpunkte sind animierte Quader. Sie funktionieren auch ohne das spätere Partikelsystem.',
            '- Die ZIP enthält keinen Bedrock-Export für „Umschauen“. Für den Vergleich wurde die vorhandene Projektdatei `afk/glance.animation.json` verwendet.',
            '- Die beiden Papierhälften drehen sich um die Linie zwischen den Händen. Beim Einblenden wird zuerst die Falz verbunden und dann die Höhe sichtbar. Beim Umwenden kann die Hand für einen Moment den Papierrand verdecken. Die helle, lilafarbene Linse zeigt eine gemalte Reflexion. Eine optische Vergrößerung wäre eine separate Funktion des Website-Renderers.',
            '- Der Knopf steht rechts im Bild. Aus der Frontansicht zeigt die Figur mit ihrem anatomisch linken Arm (`leftArm`) dorthin. Die Formulierung „rechter Arm“ wurde als Bildrichtung gelesen. Beim Jubel hebt sich der anatomisch rechte Arm.',
            '- Die zwei Faustbewegungen laufen bis Bild 26 bei 1,083 s kurz in das erste Nicken hinein. So bleibt der zweite Akzent nach der Landung sichtbar.',
            '- Die sieben vorhandenen Clips sind nur im Katalog erfasst. Ihre Originale liegen relativ zum Katalog unter `'+prefix+'`. Beim Verschieben des Website-Ordners muss dieser Bezug erhalten bleiben oder angepasst werden. Der vorhandene Liegestütz-Clip hat zwei zusätzliche Unterarme. Für sieben Gruppen verweist `fallback` auf die bestehende Variante mit starren Armen.',
            '- Die Dateinamen im Katalog sind relativ zum Katalog selbst. Für bestehende Clips ohne eigene Website-Vorschauen sind die Medienfelder leer. Die Auslöser sind Metadaten. Es wurde kein Website-Code geschrieben.','',
            '## Offene Fragen','','Keine für Paket 3. Paket 4 beginnt erst nach „weiter“.','']
    (WEB/'BERICHT.md').write_text('\n'.join(lines),encoding='utf8')
