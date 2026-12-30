"""Keep the main film on its old music: "Every hour" at 13.242, "So the more" at 44.742, last line at 48.527, 56.14 s long."""
import re, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); a = json.load(open('len.json')); H, T3, D3, N = 13.242, 44.742, 48.527, 56.14; h = 1.4
g = {}; w = (H - h - a['diff1'] - a['diff2']) / 1.25; g['diff1'], g['diff2'] = .55 * w, .7 * w
old = dict(hour1=.588, native1=.788, machine1=.588, machine2=.686); x = (T3 - H - sum(a[k] for k in old) - sum(old.values())) / 4; g.update({k: v + x for k, v in old.items()}); g['machine3'] = D3 - T3 - a['machine3']; t = N - D3 - a['diff3']
s = open('../film.js').read(); s, n = re.subn(r'different: \{ head: [^{]*gaps: \{[^}]*\} *\}', lambda m: f"different: {{ head: {h}, tail: {t:.4f}, gaps: {{ " + ', '.join(f'{k}: {v:.4f}' for k, v in g.items()) + ' } }', s, count=1); assert n == 1; open('../film.js', 'w').write(s); print({k: round(v, 2) for k, v in g.items()}, 'tail', round(t, 2))
