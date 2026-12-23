import { makeWorld } from './world.js'; import { FILMS } from './films.js';
const q = new URLSearchParams(location.search), f = q.get('f'), LEN = await (await fetch('/__film/vo/len.json')).json(), GAP = .75, HEAD = .9, TAIL = 1.9;
const order = { trade: k => /^trade/.test(k), earn: k => /^earn/.test(k), launch: k => /^launch/.test(k), different: k => /^(diff|hour|native|machine)/.test(k) };
const beats = {}; let t = HEAD; for (const k of Object.keys(LEN).filter(order[f] || (() => false))) { beats[k] = [t, t + LEN[k]]; t += LEN[k] + GAP; } beats.end = t - GAP; let len = beats.end + TAIL;
const w = await makeWorld(document.getElementById('c')), F = FILMS[f](w, beats); if (F.len) len = F.len;
const upd = s => { const c = F.update(s); if (!F.len) c.fade = Math.min(1, (len - s) / .6); return c; };
window.film = { len, beats, at: F.at || {}, seek: (s, n) => { w.shot(s, upd, n || 16); } }; window.ready = true;
