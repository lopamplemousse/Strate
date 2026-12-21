# Refait sw.js : liste de tous les fichiers à garder hors ligne, numéro de version.
import os, json, re, sys
racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(racine)
F = ['./']
for d, _, fs in os.walk('.'):
    if d.startswith(('./.git', './outils', './captures', './guide')): continue  # guide/ et guides/ : chargés à la demande
    for f in sorted(fs):
        p = os.path.join(d, f)[2:]
        if d.startswith('./fichiers') and not f.endswith('.stl'): continue  # 3MF et FCStd à la demande
        if p in ('sw.js',) or p.endswith(('.md', '.txt', '.py')) or f.startswith('.'): continue
        F.append(p)
v = open('js/maj.js').read(); n = re.search(r'const VERSION = (\d+)', v).group(1)
t = open('outils/sw.tpl.js').read().replace('__V__', n).replace('__F__', json.dumps(sorted(set(F), key=lambda x: (x != './', x)), ensure_ascii=False))
open('sw.js', 'w').write(t); print(len(F), 'fichiers, version', n)
