"""Gradi datoteke igre iz alati/pitanja-izvor.json i alati/karta.json.

Pokretanje (iz mape rezultati):  python alati/napravi.py
Izlaz:
  js/pitanja.js              pitanja za preglednik, BEZ rješenja i objašnjenja
  js/karta.js                SVG putanje županija
  supabase/0002_rjesenja.sql rješenja za bazu (briše i ponovno upisuje tablicu razred.rjesenja)
  qr.svg                     QR kod adrese za učenike
"""
import json, os, sys

KORIJEN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADRESA = 'https://kvizoman.github.io/priroda-4/?u'


def put(*d):
    return os.path.join(KORIJEN, *d)


pitanja = json.load(open(put('alati', 'pitanja-izvor.json'), encoding='utf-8'))

# Provjere izvora
greske = []
for i, p in enumerate(pitanja, 1):
    ids = [o['id'] for o in p['opcije']]
    if len(set(ids)) != len(ids):
        greske.append(f'{i}: ponovljeni id opcije')
    rj = p['rjesenje']
    if p['tip'] == 'odabir':
        if rj not in ids:
            greske.append(f'{i}: rješenje nije među opcijama')
    else:
        if not isinstance(rj, list) or any(x not in ids for x in rj):
            greske.append(f'{i}: rješenje nije popis postojećih opcija')
    if p['tip'] == 'redom' and len(p['upute']) != len(rj):
        greske.append(f'{i}: broj uputa ne odgovara rješenju')
    if p['tip'] == 'redom' and len(rj) != len(ids):
        greske.append(f'{i}: redom mora rasporediti sve opcije')
    for o in p['opcije']:
        if 'slika' in o and not os.path.exists(put(o['slika'])):
            greske.append(f'{i}: nema slike {o["slika"]}')
    pr = p.get('prikaz', {})
    if pr.get('vrsta') == 'slika' and not os.path.exists(put(pr['src'])):
        greske.append(f'{i}: nema slike {pr["src"]}')
if greske:
    print('\n'.join(greske))
    sys.exit(1)

javna = []
for i, p in enumerate(pitanja, 1):
    j = {k: v for k, v in p.items() if k not in ('rjesenje', 'objasnjenje')}
    j['br'] = i
    javna.append(j)
with open(put('js', 'pitanja.js'), 'w', encoding='utf-8') as f:
    f.write('// Generirano iz alati/pitanja-izvor.json (python alati/napravi.py). Ne uređivati ručno.\n')
    f.write('window.PITANJA = ' + json.dumps(javna, ensure_ascii=False, indent=1) + ';\n')


def sql_str(s):
    return "'" + s.replace("'", "''") + "'"


with open(put('supabase', '0002_rjesenja.sql'), 'w', encoding='utf-8') as f:
    f.write('-- Generirano iz alati/pitanja-izvor.json (python alati/napravi.py).\n')
    f.write('delete from razred.rjesenja;\n')
    f.write('insert into razred.rjesenja (br, tip, rjesenje, vrijeme, objasnjenje) values\n')
    redovi = []
    for i, p in enumerate(pitanja, 1):
        redovi.append(f"  ({i}, {sql_str(p['tip'])}, {sql_str(json.dumps(p['rjesenje'], ensure_ascii=False))}::jsonb, "
                      f"{p['vrijeme']}, {sql_str(p['objasnjenje'])})")
    f.write(',\n'.join(redovi) + ';\n')

karta = json.load(open(put('alati', 'karta.json'), encoding='utf-8'))
with open(put('js', 'karta.js'), 'w', encoding='utf-8') as f:
    f.write('// Granice: geoBoundaries BIH ADM2 (javno vlasništvo), pojednostavljeno. Generirano (alati/napravi.py).\n')
    f.write('window.KARTA = ' + json.dumps(karta, ensure_ascii=False) + ';\n')

import qrcode
import qrcode.image.svg
img = qrcode.make(ADRESA, image_factory=qrcode.image.svg.SvgPathFillImage, box_size=10, border=2)
img.save(put('qr.svg'))

print(f'{len(pitanja)} pitanja; tipovi:',
      {t: sum(1 for p in pitanja if p['tip'] == t) for t in ('odabir', 'vise', 'redom')})
