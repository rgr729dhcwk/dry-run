// Reads the resort's public lift and trail feed and writes status.json
import fs from 'fs';
const src = 'https://www.breckenridge.com/the-mountain/mountain-conditions/terrain-and-lift-status.aspx';
const r = await fetch(src, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('resort page answered ' + r.status);
console.log('cors', r.headers.get('access-control-allow-origin'), 'cache', r.headers.get('cache-control'), r.headers.get('age'));
const h = await r.text(), i = h.indexOf('FR.TerrainStatusFeed ='); if (i < 0) { console.log('page', r.status, r.url, h.length, (h.match(/<title>[^<]*/) || [''])[0], h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400), (h.match(/.{0,60}TerrainStatus.{0,120}/g) || []).slice(0, 5)); throw new Error('no feed on the page'); }
let a = h.indexOf('{', i), d = 0, q = false, e = a; for (; e < h.length; e++) { const c = h[e]; if (q) { if (c === '\\') e++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && !--d) break; }
const F = JSON.parse(h.slice(a, e + 1)), at = new Date(+F.Date.match(/\d+/)[0]), S = { src, when: '', at: at.toISOString(), lifts: {}, trails: {}, waits: {}, hold: [] };
S.when = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(at).replace(' AM', ' am').replace(' PM', ' pm').replace('\u202fAM', ' am').replace('\u202fPM', ' pm');
const t = s => s.replace(/^0/, ''), seen = {};
for (const g of F.GroomingAreas) for (const x of g.Trails) { const n = x.Name.trim(), v = x.IsOpen ? x.IsGroomed ? 'G' : 'O' : x.IsGroomed ? 'C' : 'X'; if (S.trails[n] == null || /[XC]/.test(v)) S.trails[n] = v; }
for (const x of F.Lifts) { const n = x.Name.trim(); (seen[x.Status] ||= []).push(n); S.lifts[n] = (x.Status === 1 || x.Status === 3) && x.OpenTime && x.CloseTime ? `${t(x.OpenTime)}-${t(x.CloseTime)}` : 'Closed'; if (x.Status === 2) S.hold.push(n); if (x.Status === 1 && x.WaitTimeInMinutes != null) S.waits[n] = x.WaitTimeInMinutes; }
if (Object.keys(S.trails).length < 150 || Object.keys(S.lifts).length < 25) throw new Error('feed looks incomplete');
fs.writeFileSync('status.json', JSON.stringify(S)); console.log(S.when, JSON.stringify(seen), JSON.stringify(S.waits), Object.keys(S.trails).length);
