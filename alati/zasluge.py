"""Gradi zasluge.html iz CREDITS.md. Pokretanje iz mape rezultati: python alati/zasluge.py"""
import re, html
md = open('CREDITS.md', encoding='utf-8').read()
def inline(t):
    t = html.escape(t)
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', t)
out = []; intable = False
for ln in md.splitlines():
    if ln.startswith('|'):
        cells = [c.strip() for c in ln.strip('|').split('|')]
        if set(ln.replace('|', '').strip()) <= set('-'):
            continue
        if not intable:
            out.append('<table><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in cells) + '</tr>'); intable = True
        else:
            out.append('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in cells) + '</tr>')
        continue
    if intable:
        out.append('</table>'); intable = False
    if ln.startswith('## '): out.append(f'<h2>{inline(ln[3:])}</h2>')
    elif ln.startswith('# '): out.append(f'<h1>{inline(ln[2:])}</h1>')
    elif ln.strip(): out.append(f'<p>{inline(ln)}</p>')
if intable: out.append('</table>')
stil = 'main{max-width:900px;margin:0 auto;padding:24px}h2{margin:1em 0 .4em}table{border-collapse:collapse;background:white;width:100%;font-size:.95rem}td,th{border:1px solid var(--crta);padding:6px 8px;text-align:left;vertical-align:top}a{color:var(--more)}'
page = ('<!DOCTYPE html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>Zasluge za slike, kviz Moj zavičaj</title><meta name="robots" content="noindex"><link rel="stylesheet" href="css/stil.css">'
        f'<style>{stil}</style></head><body><main>{"".join(out)}<p><a href="./">Natrag na kviz</a></p></main></body></html>')
open('zasluge.html', 'w', encoding='utf-8').write(page)
print('zasluge.html', len(page))
