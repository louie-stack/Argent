import { makeWorld } from './world.js'; import { FILMS } from './films.js';
const q = new URLSearchParams(location.search), f = q.get('f'), get = u => fetch(u).then(r => r.ok ? r.json() : {}).catch(() => ({})), WORDS = await get('/__film/vo2/words.json'), LEN = await get('/__film/vo2/len.json'), TXT = await get('/__film/vo2/text.json');
// one narration line after another: gaps are tight, so nothing on screen waits for the voice
const GAP = .5, HEAD = 1.75, TAIL = 2.9, order = { trade: /^trade/, earn: /^earn/, launch: /^launch/, different: /^(diff|hour|native|machine)/ }[f], beats = {}; let t = HEAD;
for (const k of Object.keys(TXT).filter(k => order && order.test(k))) { const n = LEN[k] || TXT[k].split(' ').length / 2.75; beats[k] = [t, t + n]; t += n + GAP; } beats.end = t - GAP;
// when a word is spoken: at('trade4', 'see') -> seconds (n = which occurrence)
const at = (k, w, n = 0) => { const s = WORDS[k], T = TXT[k].toLowerCase().replace(/[^a-z ]/g, '').split(' '); let c = -1; if (s) for (const [a, , x] of s) if (x.toLowerCase().replace(/[^a-z]/g, '') === w && ++c === n) return beats[k][0] + a; c = -1; const i = T.findIndex(x => x === w && ++c === n); return beats[k][0] + (i < 0 ? .3 : i / T.length) * (beats[k][1] - beats[k][0]); };
const w = await makeWorld(document.getElementById('c')), F = FILMS[f](w, beats, at), len = F.len || beats.end + TAIL, o = document.getElementById('o'), g = o.getContext('2d', { willReadFrequently: false });
let cur = null;
const upd = (s, tf) => { const S = F.shots, i = Math.max(0, S.findIndex((x, n) => tf >= x.a && (n === S.length - 1 || tf < S[n + 1].a))), sh = S[i]; if (sh.ui) s = tf; w.hideAll(); w.look(sh.look || 'slate'); const c = sh.go(s, s - sh.a, cl01((s - sh.a) / ((S[i + 1] ? S[i + 1].a : len) - sh.a))); if (c.floor === false) w.floorG.visible = false; return c; };
const cl01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
window.film = { len, beats, at: F.at || {}, cuts: F.shots.map(s => s.a), seek: (s, n) => { const cov = F.cards.some(c => s > c.a + .55 && s < c.b - .55); if (!cov) w.shot(s, upd, n || 16); g.globalAlpha = 1; g.drawImage(document.getElementById('c'), 0, 0); for (const c of F.cards) if (s >= c.a && s < c.b) c.paint(g, s); } }; window.ready = true;
