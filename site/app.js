'use strict';
const A = window.ARCHIVE, $ = s => document.querySelector(s), view = $('#view'), tools = $('#tools');
const P = A.people, S = A.sources;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BR = { mastrone: 'var(--mastrone)', hajdu: 'var(--hajdu)', langan: 'var(--langan)', caron: 'var(--caron)' };
const color = b => BR[b] || '#e6e0d0';
const img = s => '../' + encodeURI(s.image);
const year = d => (String(d || '').match(/\d{4}/) || [''])[0];
const dates = p => p.living ? (year(p.birth?.date) ? `born ${year(p.birth.date)}` : 'Living') : (year(p.birth?.date) || year(p.death?.date)) ? `${year(p.birth?.date) || '?'} – ${year(p.death?.date) || '?'}` : '';
const initials = n => n.split(/\s+/).map(w => w[0]).filter((c, i, a) => i === 0 || i === a.length - 1).join('');
const srcList = Object.values(S);

/* ancestors by Ahnentafel number: 1 = root, 2n = father, 2n+1 = mother */
function ancestors(id) {
  const s = { 1: id };
  for (let n = 1; n < 2 ** 14; n++) {
    const p = P[s[n]];
    if (!p) continue;
    if (p.father && P[p.father]) s[2 * n] = p.father;
    if (p.mother && P[p.mother]) s[2 * n + 1] = p.mother;
  }
  return s;
}
const slots = ancestors(A.root);
const gen = n => Math.floor(Math.log2(n));
function relation(id) {
  const n = +Object.keys(slots).find(k => slots[k] === id);
  if (n === 1) return 'You';
  if (n) {
    const g = gen(n), base = n % 2 ? 'mother' : 'father';
    if (g === 1) return base;
    const k = g - 2, ord = k + (['th', 'st', 'nd', 'rd'][(k % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][k % 100] || 'th');
    return (k === 0 ? '' : k === 1 ? 'great-' : ord + ' great-') + 'grand' + base;
  }
  return 'relative';
}
const kids = id => Object.values(P).filter(p => p.father === id || p.mother === id);

/* ---------- tree ---------- */
let gens = innerWidth < 760 ? 4 : 0, showLeads = true, fanBox = null;
let focus = [];   // people opened as their own fan, latest last; empty = the whole tree
function tree() {
  const own = focus.at(-1), at = own ? ancestors(own) : slots;
  const maxKnown = Math.max(1, ...Object.keys(at).map(n => gen(+n)));
  const G = gens || maxKnown + 1, R0 = 62, W = 118;
  const R = R0 + G * W;
  const pt = (r, a) => [r * Math.cos(a), -r * Math.sin(a)];
  let out = '';
  for (let g = 1; g <= G; g++) for (let i = 0; i < 2 ** g; i++) {
    const n = 2 ** g + i, p = P[at[n]], child = P[at[n >> 1]];
    if (!p && !child && g > 3) continue;            // only show empty slots next to known people
    const a0 = Math.PI - i * Math.PI / 2 ** g, a1 = a0 - Math.PI / 2 ** g;
    const r0 = R0 + (g - 1) * W, r1 = r0 + W;
    const d = `M${pt(r0, a0)}L${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 0 0 ${pt(r0, a0)}Z`;
    const branch = g === 1 ? (n === 2 ? 'mastrone' : 'langan') : ['mastrone', 'hajdu', 'langan', 'caron'][(n >> (g - 2)) - 4];
    const rel = n % 2 ? 'mother' : 'father';
    const leads = child && showLeads ? A.leads.filter(l => l.personId === child.id && l.relation === rel && l.grade !== 'Disproven') : [];
    const am = (a0 + a1) / 2, rm = (r0 + r1) / 2, [x, y] = pt(rm, am);
    const arc = rm * Math.PI / 2 ** g, radial = arc < 110;
    let rot = 90 - am * 180 / Math.PI;
    if (radial) rot += rot < 0 ? 90 : -90;
    const fs = Math.max(2.5, Math.min(14, (radial ? arc / 3.2 : arc / 11)));
    const t = (s, dy, cls = '', size = fs) => `<text class="${cls}" font-size="${size}" transform="translate(${x},${y}) rotate(${rot})" dy="${dy}">${esc(s)}</text>`;
    if (p) {
      const weak = child && !['Proven', 'Probable'].includes(child[rel + 'Grade']);
      out += `<path d="${d}" fill="${own ? lineColor(p.id) : color(branch)}" class="${weak ? 'weak' : ''}" data-p="${p.id}"><title>${esc(p.name)}${FLAG.of(p.id) ? ' · ' + FLAG.of(p.id).label : ''}</title></path>`;
      const w = p.name.split(' ');
      out += t(w.slice(0, -1).join(' '), -fs) + t(w.at(-1), 0.15 * fs) + t(dates(p), fs * 1.35, 'sub', fs * .72);
      const fw = Math.max(3, Math.min(18, arc * .6)), [fx, fy] = pt(r1 - fw * .45 - 3, am);
      out += FLAG.svg(p.id, fx, fy, fw, 90 - am * 180 / Math.PI);
    } else if (leads.length) {
      out += `<path d="${d}" fill="url(#hatch)" class="weak" data-l="${child.id}"><title>Unproven lead</title></path>`;
      out += t(leads[0].candidate || 'Lead', 0) + t('lead' + (leads.length > 1 ? ` ×${leads.length}` : ''), fs * 1.3, 'sub', fs * .75);
    } else out += `<path d="${d}" class="slot"/>` + t('Unknown', 0, 'sub', fs * .8);
  }
  const me = P[own || A.root], words = me.name.replace(/\s*\([^)]*\)/g, '').split(' ');
  out += `<circle r="${R0 - 6}" fill="var(--card)" stroke="var(--line)" data-p="${me.id}" style="cursor:pointer"/>` +
    (!own ? `<text font-size="17" y="-24">${esc(words[0])}</text><text font-size="12" y="-9" class="sub">you${year(me.birth?.date) ? ` · born ${year(me.birth.date)}` : ''}</text>`
      : [words.slice(0, -1).join(' '), words.at(-1)].map((w, i) => `<text font-size="${Math.min(14, 190 / Math.max(1, w.length))}" y="${-30 + i * 14}">${esc(w)}</text>`).join('') + `<text font-size="9" y="-4" class="sub">${esc(dates(me))}</text>`);
  view.className = 'fixed';
  view.innerHTML = `<svg id="fan"><defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="7" stroke="#b7ad98" stroke-width="2"/></pattern></defs>${out}</svg>`;
  const home = () => ({ x: -R * 1.05, y: -R * 1.18, w: R * 2.1, h: R * 1.38 });
  const svg = $('#fan');
  let vb = fanBox || home();
  const set = () => { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); fanBox = vb; };
  const toSvg = (cx, cy) => new DOMPoint(cx, cy).matrixTransform(svg.getScreenCTM().inverse());
  const zoom = (f, cx = innerWidth / 2, cy = innerHeight / 2) => {
    f = Math.min(Math.max(vb.w * f, 80), R * 5) / vb.w;
    const p = toSvg(cx, cy);
    vb = { x: p.x + (vb.x - p.x) * f, y: p.y + (vb.y - p.y) * f, w: vb.w * f, h: vb.h * f };
    set();
  };
  set();
  svg.onwheel = e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0015), e.clientX, e.clientY); };
  drag(svg, (dx, dy) => { const k = 1 / svg.getScreenCTM().a; vb.x -= dx * k; vb.y -= dy * k; set(); }, el => {
    const p = el.closest('[data-p]'), l = el.closest('[data-l]');
    if (p) person(p.dataset.p); else if (l) person(l.dataset.l, 'Family');
  });
  tools.innerHTML = `${own ? '<button id="back">← Back</button>' : ''}${focus.length > 1 ? '<button id="whole">Whole tree</button>' : ''}<select id="gens" aria-label="Generations">${[0, 2, 3, 4, 5, 6, 8, 10].map(g => `<option value="${g}" ${g === gens ? 'selected' : ''}>${g || 'All'} generations</option>`).join('')}</select>
    <button id="leads" class="${showLeads ? 'on' : ''}">Leads</button><button id="zo" aria-label="Zoom out">−</button><button id="fit">Fit</button><button id="zi" aria-label="Zoom in">+</button><button id="full" aria-label="Fullscreen">⛶</button>`;
  $('#gens').onchange = e => { gens = +e.target.value; fanBox = null; tree(); };
  if ($('#back')) $('#back').onclick = () => { focus.pop(); fanBox = null; tree(); };
  if ($('#whole')) $('#whole').onclick = () => { focus = []; fanBox = null; tree(); };
  $('#leads').onclick = () => { showLeads = !showLeads; tree(); };
  $('#zi').onclick = () => zoom(.7);
  $('#zo').onclick = () => zoom(1.4);
  $('#fit').onclick = () => { vb = home(); set(); };
  $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
}
/* pointer drag that still reports clicks */
function drag(el, move, click) {
  let last, moved, target;
  el.onpointerdown = e => { last = [e.clientX, e.clientY]; moved = 0; target = e.target; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => {
    if (!last) return;
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    moved += Math.abs(dx) + Math.abs(dy); last = [e.clientX, e.clientY]; move(dx, dy);
  };
  el.onpointerup = () => { if (last && moved < 5) click(target); last = null; };
}

/* ---------- artifacts ---------- */
let artMode = 'Gallery';
const thumb = s => s.image ? `<img src="${img(s)}" alt="${esc(s.title)}" loading="lazy">` : `<div class="noimg">No image saved<br>${esc(s.type)}</div>`;
function seg(names, cur) { return `<div class="seg">${names.map(n => `<button data-seg="${n}" class="${n === cur ? 'on' : ''}">${n}</button>`).join('')}</div>`; }
function artifacts() {
  view.innerHTML = `<div class="page">${seg(['Gallery', 'Index'], artMode)}${artMode === 'Gallery'
    ? `<div class="gallery">${[...srcList].sort((a, b) => !a.image - !b.image).map(s => `<div class="thumb" data-s="${s.id}">${thumb(s)}<p>${esc(s.title)}</p></div>`).join('')}</div>`
    : `<table><tr><th>Title</th><th>Date</th><th>Type</th><th>Reference</th></tr>${srcList.map(s => `<tr data-s="${s.id}"><td>${esc(s.title)}</td><td>${esc(s.date)}</td><td>${esc(s.type)}</td><td>${esc(s.reference)}</td></tr>`).join('')}</table>`}</div>`;
  view.querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { artMode = b.dataset.seg; artifacts(); });
}
let cur = 0;
function viewer(id) {
  cur = srcList.findIndex(s => s.id === id);
  if (cur < 0) return;
  const s = srcList[cur], v = $('#viewer');
  const related = srcList.filter(o => o !== s && o.people?.some(p => s.people?.includes(p))).slice(0, 8);
  const marked = t => esc(t).replace(/([^\s]*\[\?\])/g, '<mark title="uncertain reading">$1</mark>');
  v.hidden = false;
  v.innerHTML = `<div class="stage"><div class="count">${cur + 1} / ${srcList.length}</div><div class="scroll">${s.image ? `<img src="${img(s)}" alt="">` : '<p>No image saved for this source.</p>'}</div>
    <p class="serif">${esc(s.title)}</p><div class="muted">${esc([s.date, s.repository, s.reference].filter(Boolean).join(' · '))}</div>
    <div class="nav"><button data-go="-1">← Previous</button><button data-go="1">Next →</button></div></div>
    <div class="side"><button class="close" aria-label="Close">✕</button><h4>Summary</h4><div>${esc(s.summary)}</div>
    ${s.extraImage ? `<img src="../${s.extraImage}" alt="" style="width:100%;margin-top:12px">` : ''}${s.full ? `<p><button id="whole" class="on">Show whole page</button></p>` : ''}<h4>Key facts</h4>Type: ${esc(s.type)}<br>Read from: ${esc(s.readFrom || 'not stated')}${s.url ? `<br><a href="${esc(/^https?:/.test(s.url) ? s.url : '#')}" target="_blank" rel="noreferrer">Open at source</a>` : ''}
    <h4>People</h4>${(s.people || []).filter(p => P[p]).map(p => `<div class="link" data-p="${p}">${esc(P[p].name)} ${FLAG.html(p)}</div>`).join('') || '—'}
    <h4>Transcription</h4><pre>${marked(s.transcription) || '—'}</pre>${s.translation ? `<h4>Translation</h4><pre>${marked(s.translation)}</pre>` : ''}
    ${related.length ? `<h4>Related</h4>${related.map(o => `<div class="link" data-s="${o.id}">${esc(o.title)}</div>`).join('')}` : ''}</div>`;
  v.querySelector('.close').onclick = () => v.hidden = true;
  v.querySelectorAll('[data-go]').forEach(b => b.onclick = () => viewer(srcList[(cur + +b.dataset.go + srcList.length) % srcList.length].id));
  const im = v.querySelector('.stage img');
  if (s.full) $('#whole').onclick = () => { const whole = im.src.endsWith('-full.jpg'); im.src = '../' + (whole ? s.image : s.full); im.classList.remove('big'); $('#whole').textContent = whole ? 'Show whole page' : 'Show entry only'; };
  if (im) im.onclick = () => im.classList.toggle('big');
}

/* ---------- events / timeline ---------- */
const events = () => Object.values(P).flatMap(p => (p.events || []).map(e => ({ ...e, person: p.id })));
let tlMode = 'Stories';
function timeline() {
  const items = tlMode === 'Stories' && A.stories.length
    ? A.stories.map(s => ({ date: s.date, title: s.title, text: s.text, sources: s.sources || [], people: s.people || [] }))
    : events().map(e => ({ date: e.date, title: `${e.type[0].toUpperCase() + e.type.slice(1)}: ${P[e.person].name}`, text: [e.text, e.place].filter(Boolean).join(' · '), sources: e.sources || [], people: [e.person] }));
  const by = {};
  items.sort((a, b) => String(a.date).localeCompare(String(b.date))).forEach(i => (by[year(i.date) || '—'] ||= []).push(i));
  view.innerHTML = `<div class="page">${seg(['Stories', 'All events'], tlMode)}${Object.entries(by).map(([y, list]) => `<div class="year"><h2>${y}</h2><div>${list.map(i => {
    const s = i.sources.map(x => S[x]).find(x => x?.image);
    return `<div class="story">${s ? `<img src="${img(s)}" data-s="${s.id}" alt="">` : ''}<div><div class="tags">${lineTags(i.people)}</div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p><div class="muted">${i.people.filter(p => P[p]).map(p => `<span class="link" data-p="${p}">${esc(P[p].name)}</span>`).join(' · ')}</div></div></div>`;
  }).join('')}</div></div>`).join('') || '<p class="empty">No dated events yet. They appear as records are read.</p>'}</div>`;
  view.querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { tlMode = b.dataset.seg; timeline(); });
}

/* ---------- map timelapse ---------- */
const mapState = { month: 12, speed: 1, z: innerWidth < 760 ? 2 : 3, lat: 40, lon: -37, framed: false, year: null, line: 'All' };
let playTimer = null;
const stop = () => { clearTimeout(playTimer); playTimer = null; SFX.stop(); };
const LINES = ['Mastrone', 'Hajdu', 'Langan', 'Caron'];

/* where each direct ancestor was, from dated records only; the root and collateral relatives are left off */
const REGIONS = [['Connecticut', 41.6, -72.7], ['Georgia', 32.7, -83.4], ['Michigan', 42.8, -84.5], ['Várkesző', 47.43, 17.32], ['Baldwin County', 30.66, -87.75], ['Antwerp', 51.22, 4.4], ['Bavaria', 48.9, 11.4], ['Baden', 48.6, 8.2], ['Hamburg', 53.55, 9.99], ['Alabama', 32.8, -86.8], ['Mississippi', 32.7, -89.7], ['Florida', 28.6, -82.4], ['Pennsylvania', 40.9, -77.8], ['Ireland', 53.4, -8], ['Germany', 51, 10], ['Switzerland', 46.8, 8.2], ['Spain', 40.2, -3.7], ['Louisiana', 30.98, -91.96], ['Texas', 31.5, -99.3], ['Virginia', 37.5, -78.9], ['France', 46.6, 2.4], ['Hungary', 47.2, 19.4], ['Italy', 42.8, 12.8]];
function locate(text) {
  if (!text) return null;
  const exact = A.places.filter(p => text.includes(p.name)).sort((a, b) => b.name.length - a.name.length)[0];
  if (exact) return { name: exact.name, lat: exact.lat, lon: exact.lon };
  const r = REGIONS.find(r => text.includes(r[0]));
  return r ? { name: r[0], lat: r[1], lon: r[2], rough: true } : null;
}
function points(p) {
  const out = [], add = (date, text, what) => { const y = +year(date); if (y && text) out.push({ y, text, what }); };
  add(p.birth?.date, p.birth?.place, 'born');
  (p.events || []).forEach(e => add(e.date, e.place, e.type));
  for (const s of (p.sources || []).map(x => S[x]).filter(s => s?.type === 'census')) {
    const town = A.places.find(q => (s.title + ' ' + s.reference).includes(q.name.split(',')[0]));
    if (town) add(s.date, town.name, 'census');
  }
  add(p.death?.date, p.death?.place, 'died');
  return out.sort((a, b) => a.y - b.y || (a.what === 'died') - (b.what === 'died'));
}
function lived(p) {
  const list = eventsFor(p, points(p), new Date().getFullYear());
  if (!list.length) return '';
  return '<h3>History they lived through</h3>' + list.map(e => `<div class="row"><b>${e.s}${e.e > e.s ? '–' + e.e : ''}</b> ${wikiA(WIKI.event[e.title], esc(e.title))}${e.from === null ? '' : ` <span class="muted">· ${e.to > e.from ? `age ${e.from}–${e.to}` : e.to ? `age ${e.to}` : 'as a baby'}</span>`}<div>${esc(e.text)}</div></div>`).join('') + '<p class="muted">General history, matched by where and when the records place them. It is not a record of their own experience.</p>';
}
function townLinks(p) {
  const seen = new Map();
  points(p).filter(x => x.what !== 'burial').forEach(x => { const t = wikiTown(x.text); if (t && !seen.has(t)) seen.set(t, x.text.split(',')[0]); });
  return seen.size ? '<h3>Places they lived</h3><p>' + [...seen].map(([t, name]) => wikiA(t, esc(t.split(',')[0]))).join(' · ') + '</p>' : '';
}
function tracks() {
  const out = [];
  for (const id of new Set(Object.entries(slots).filter(([n]) => +n > 1).map(([, id]) => id))) {
    const p = P[id];
    const pts = [];
    const add = (date, where, what) => { const y = +year(date); if (y && where) pts.push({ y, ...where, what }); };
    add(p.birth?.date, locate(p.birth?.place), 'born');
    (p.events || []).forEach(e => add(e.date, locate(e.place), e.type));
    for (const s of (p.sources || []).map(x => S[x]).filter(s => s?.type === 'census')) {
      const town = A.places.find(q => (s.title + ' ' + s.reference).includes(q.name.split(',')[0]));
      if (town) add(s.date, locate(town.name), 'census');
    }
    add(p.death?.date, locate(p.death?.place), 'died');
    const left = WAR.find(u => u.id === id && u.war === 'civil')?.stops.find(s => s[6] === 'home');
    if (left) add(String(left[0] + 1), locate({ Mobile: 'Mobile, Alabama', Talladega: 'Talladega, Alabama' }[left[2]] || 'New Orleans, Louisiana'), 'home from the war');
    const trip = VOYAGES[id];
    if (trip) {
      const spot = ([name, lat, lon]) => ({ name, lat, lon });
      if (!pts.some(x => x.y < trip.year && x.lon > -30)) add(String(+year(p.birth?.date) || trip.year - 1), spot(trip.from), 'born');
      add(String(trip.year), spot(trip.to), 'immigration');
    }
    if (!pts.length) continue;
    pts.sort((a, b) => a.y - b.y || (a.what === 'died') - (b.what === 'died'));
    out.push({ id, p, pts, from: pts[0].y, to: +year(p.death?.date) || (p.living && (!pts[0].y || !year(p.birth?.date) || +year(p.birth.date) >= 1930) ? new Date().getFullYear() : pts.at(-1).y) });
  }
  return out;
}
const whereAt = (t, y) => y < t.from || y > t.to ? null : t.pts.filter(x => x.y <= y).at(-1);
/* the country a place belonged to in a given year */
/* the Confederacy, as a rough outline: only its land edge matters, since it is clipped to the United States. West Virginia leaves in 1863. */
const isCSA = y => y >= 1861 && y <= 1864;
function csaRing(y) {
  const virginia = y < 1863 ? [-82.6, 38.4, -81.7, 39.2, -80.5, 39.7, -79.5, 39.2] : [-81.2, 37.25, -80.3, 37.5, -79.9, 38.2, -79.2, 38.5, -78.35, 39.45];
  return [-106.6, 31.8, -106.6, 32, -103.06, 32, -103.04, 36.5, -100, 36.5, -100, 34.56, -99, 34.2, -97, 33.9, -95.5, 33.95, -94.45, 33.64, -94.43, 35.4, -94.62, 36.5, -90.15, 36.5, -90.37, 36, -89.7, 36, -89.5, 36.5, -88, 36.6, -83.68, 36.6, -81.97, 37.54,
    ...virginia, -77.7, 39.32, -77.5, 39.1, -77.05, 38.8, -76.9, 38.3, -76.25, 37.9, -75.2, 38, -73, 35, -79, 24, -90, 26, -96.5, 25.6, -97.4, 25.9, -99.5, 27.5, -101.4, 29.8, -103, 29, -104.5, 29.6];
}
function nation(at, y) {
  const n = at.name;
  if (isCSA(y) && at.lon < -30 && shapeAt([{ r: [csaRing(y)] }], at.lon, at.lat, 0)) return 'Confederate States';
  if (at.lon < -30) return /Florida/.test(n) && y < 1821 ? 'Spain' : 'United States';
  if (/Italy|Naples|Caiazzo|Croce/.test(n)) return y < 1816 ? 'Naples' : y < 1861 ? 'Two Sicilies' : 'Italy';
  if (/Mezőterem|Romania/.test(n)) return y < 1867 ? 'Austrian Empire' : y < 1920 ? 'Austria-Hungary' : 'Romania';
  if (/Hungary|Tét|Várkesző/.test(n)) return y < 1867 ? 'Austrian Empire' : y < 1919 ? 'Austria-Hungary' : 'Hungary';
  if (/Bavaria|Baden/.test(n)) return y < 1871 ? n.match(/Bavaria|Baden/)[0] : 'Germany';
  if (/Antwerp|Belgium/.test(n)) return 'Belgium';
  if (/Germany/.test(n)) return y < 1871 ? 'German states' : 'Germany';
  if (/Ireland/.test(n)) return y < 1922 ? 'United Kingdom' : 'Ireland';
  return n.split(',').at(-1).trim();
}
/* the borders in force at the end of a given year (CShapes from 1886, two snapshots before) */
const bordersFor = y => { const d = Math.min(y, 2019) * 10000 + 1231; const list = (window.BORDERS || []).filter(f => f.s <= d && f.e >= d); return y >= 1821 ? withFlorida(list) : list; };
/* Florida passed to the United States in 1821; the 1815 map still draws it apart, so its outline is joined to the US one */
let joined = null;
function withFlorida(list) {
  const fl = list.find(f => f.n === 'Florida (Spain)'), us = list.find(f => f.n === 'United States');
  if (!fl || !us) return list;
  if (!joined) {
    const pairs = r => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]]);
    const u = pairs(us.r[0]), f = pairs(fl.r[0]), same = (a, x, y) => a[0] === x && a[1] === y;
    const at = u.findIndex(p => same(p, -87.53, 31.32)), west = f.findIndex(p => same(p, -87.53, 31.32)), east = f.findIndex(p => same(p, -81.2, 31.59));
    joined = at > 0 && west >= 0 && east >= 0
      ? { ...us, r: [[...u.slice(0, at), ...f.slice(east + 1), ...f.slice(0, west), ...u.slice(at + 1)].flat(), ...us.r.slice(1), ...fl.r.slice(1)] }
      : us;
  }
  return joined === us ? list : list.filter(f => f !== fl).map(f => f === us ? joined : f);
}
const borderNote = y => borderYear(y) + ' · Gold: ancestors lived there (click for flag) · Tan: uninhabited or no mapped state';
const borderYear = y => y > 2019 ? 'Borders as of 2019' : y >= 1886 ? `Borders as of ${y} (CShapes 2.0)` : y > 1870 ? 'Borders: 1880 snapshot (historical-basemaps)' : y >= 1848 ? 'Approximate borders: Americas 1880, elsewhere 1815' : `Borders: ${y >= 1815 ? 1815 : y >= 1800 ? 1800 : y >= 1776 ? 1783 : 1715} snapshot (historical-basemaps)`;
/* the name a country went by at the end of that year, where the map data gives a combined or later one */
/* the formal name of the state in that year; anything not listed keeps its plain name */
const FORMAL = {
  'Confederate States': [[0, 'Confederate States of America']],
  'United States': [[0, 'United States of America']], 'United States of America': [[0, 'United States of America']],
  'Naples': [[0, 'Kingdom of Naples']], 'Two Sicilies': [[0, 'Kingdom of the Two Sicilies']], 'Sardinia': [[0, 'Kingdom of Sardinia']],
  'Italy': [[0, 'Italy'], [1861, 'Kingdom of Italy'], [1946, 'Italian Republic']],
  'Spain': [[0, 'Kingdom of Spain'], [1873, 'Spanish Republic'], [1874, 'Kingdom of Spain'], [1931, 'Spanish Republic'], [1939, 'Spanish State'], [1975, 'Kingdom of Spain']],
  'Austrian Empire': [[0, 'Habsburg Monarchy'], [1804, 'Austrian Empire']], 'Austria-Hungary': [[0, 'Austro-Hungarian Monarchy']],
  'Austria': [[0, 'Austria'], [1919, 'Republic of Austria'], [1938, 'German Reich'], [1945, 'Republic of Austria']],
  'Hungary': [[0, 'Kingdom of Hungary'], [1946, 'Hungarian Republic'], [1949, 'Hungarian People’s Republic'], [1989, 'Republic of Hungary'], [2012, 'Hungary']],
  'Romania': [[0, 'Romania'], [1881, 'Kingdom of Romania'], [1948, 'Romanian People’s Republic'], [1965, 'Socialist Republic of Romania'], [1990, 'Romania']],
  'Bavaria': [[0, 'Electorate of Bavaria'], [1806, 'Kingdom of Bavaria']], 'Baden': [[0, 'Margraviate of Baden'], [1806, 'Grand Duchy of Baden']],
  'Prussia': [[0, 'Kingdom of Prussia']],
  'Germany': [[0, 'German Empire'], [1919, 'German Reich (Weimar Republic)'], [1933, 'German Reich'], [1949, 'Germany'], [1990, 'Federal Republic of Germany']],
  'West Germany': [[0, 'Federal Republic of Germany']], 'East Germany': [[0, 'German Democratic Republic']],
  'United Kingdom': [[0, 'Kingdom of Great Britain'], [1801, 'United Kingdom of Great Britain and Ireland'], [1922, 'United Kingdom']],
  'Ireland': [[0, 'Ireland'], [1922, 'Irish Free State'], [1937, 'Ireland'], [1949, 'Republic of Ireland']],
  'Switzerland': [[0, 'Swiss Confederation'], [1798, 'Helvetic Republic'], [1803, 'Swiss Confederation']],
  'France': [[0, 'Kingdom of France'], [1792, 'French Republic'], [1804, 'French Empire'], [1814, 'Kingdom of France'], [1848, 'French Republic'], [1852, 'French Empire'], [1870, 'French Republic'], [1940, 'French State'], [1944, 'French Republic']],
  'Belgium': [[0, 'Kingdom of Belgium']], 'Netherlands': [[0, 'Kingdom of the Netherlands']], 'Portugal': [[0, 'Kingdom of Portugal'], [1910, 'Portuguese Republic']],
  'Russia': [[0, 'Russian Empire'], [1917, 'Russian Soviet Republic'], [1991, 'Russian Federation']], 'Soviet Union': [[0, 'Union of Soviet Socialist Republics']],
  'China': [[0, 'Qing Empire'], [1912, 'Republic of China'], [1949, 'People’s Republic of China']],
  'Japan': [[0, 'Empire of Japan'], [1947, 'Japan']], 'Mexico': [[0, 'United Mexican States']], 'New Spain': [[0, 'Viceroyalty of New Spain']],
  'Canada': [[0, 'British North America'], [1867, 'Dominion of Canada'], [1982, 'Canada']],
  'Brazil': [[0, 'Empire of Brazil'], [1889, 'Republic of the United States of Brazil'], [1967, 'Federative Republic of Brazil']],
  'Argentina': [[0, 'Argentine Confederation'], [1861, 'Argentine Republic']], 'Persia': [[0, 'Persian Empire']], 'Siam': [[0, 'Kingdom of Siam']],
  'India': [[0, 'India'], [1858, 'British Raj'], [1947, 'Dominion of India'], [1950, 'Republic of India']], 'Egypt': [[0, 'Egypt'], [1914, 'Sultanate of Egypt'], [1922, 'Kingdom of Egypt'], [1953, 'Republic of Egypt'], [1971, 'Arab Republic of Egypt']]
};
const formal = (n, y) => FORMAL[n]?.filter(r => r[0] <= y).at(-1)?.[1] || n;
function countryName(n, y) {
  const by = {
    'Italy/Sardinia': () => y < 1861 ? 'Sardinia' : 'Italy',
    // the older maps are single snapshots, so their names are corrected year by year
    'United States': () => y < 1776 ? 'British colonies' : 'United States',
    'United States of America': () => y < 1776 ? 'British colonies' : 'United States of America',
    'United Kingdom of Great Britain and Ireland': () => y < 1801 ? 'United Kingdom' : 'United Kingdom of Great Britain and Ireland',
    'Two Sicilies': () => y < 1816 ? 'Naples' : y < 1861 ? 'Two Sicilies' : 'Italy',
    'Kingdom of the Two Sicilies': () => y < 1816 ? 'Naples' : y < 1861 ? 'Two Sicilies' : 'Italy',
    'Sardinia': () => y < 1861 ? 'Sardinia' : 'Italy',
    'Kingdom of Sardinia': () => y < 1861 ? 'Sardinia' : 'Italy',
    'United Provinces of the Río de la Plata': () => y < 1816 ? 'Viceroyalty of the Río de la Plata' : 'United Provinces of the Río de la Plata',
    'Austrian Empire': () => y < 1804 ? 'Habsburg Monarchy' : 'Austrian Empire',
    'British Guiana': () => y < 1814 ? 'Dutch Guiana' : 'British Guiana',
    'Kingdom of Brazil': () => y < 1889 ? 'Empire of Brazil' : 'Brazil',
    'Germany (Prussia)': () => y < 1871 ? 'Prussia' : 'Germany',
    'Russia (Soviet Union)': () => y >= 1922 && y < 1991 ? 'Soviet Union' : 'Russia',
    'Turkey (Ottoman Empire)': () => y < 1922 ? 'Ottoman Empire' : 'Turkey',
    'Iran (Persia)': () => y < 1935 ? 'Persia' : 'Iran',
    'Rumania': () => 'Romania',
    'German Federal Republic': () => 'West Germany',
    'German Democratic Republic': () => 'East Germany',
    'Thailand': () => y < 1939 ? 'Siam' : 'Thailand',
    'Belarus (Byelorussia)': () => y < 1991 ? 'Byelorussia' : 'Belarus',
    'Burkina Faso (Upper Volta)': () => y < 1984 ? 'Upper Volta' : 'Burkina Faso',
    'Cambodia (Kampuchea)': () => y >= 1975 && y < 1989 ? 'Kampuchea' : 'Cambodia',
    'Congo, Democratic Republic of (Zaire)': () => y < 1908 ? 'Congo Free State' : y < 1960 ? 'Belgian Congo' : y >= 1971 && y < 1997 ? 'Zaire' : 'DR Congo',
    'Myanmar (Burma)': () => y < 1989 ? 'Burma' : 'Myanmar',
    'Sri Lanka (Ceylon)': () => y < 1972 ? 'Ceylon' : 'Sri Lanka',
    'Tanzania (Tanganyika)': () => y < 1920 ? 'German East Africa' : y < 1964 ? 'Tanganyika' : 'Tanzania',
    'Zimbabwe (Rhodesia)': () => y < 1965 ? 'Southern Rhodesia' : y < 1980 ? 'Rhodesia' : 'Zimbabwe',
    'Swaziland (Eswatini)': () => y < 2018 ? 'Swaziland' : 'Eswatini',
    'Macedonia (FYROM/North Macedonia)': () => y < 2019 ? 'Macedonia' : 'North Macedonia',
    'Madagascar (Malagasy)': () => y >= 1958 && y < 1975 ? 'Malagasy Republic' : 'Madagascar',
    'Yemen (Arab Republic of Yemen)': () => y >= 1962 && y < 1990 ? 'North Yemen' : 'Yemen',
    'Vietnam (Annam/Cochin China/Tonkin)': () => 'French Indochina',
    'New Guinea (German New Guinea) (Kaiser Wilhelmsland)': () => y < 1914 ? 'German New Guinea' : 'New Guinea',
    'West Irian (Dutch New Guinea)': () => y < 1962 ? 'Dutch New Guinea' : 'West Irian',
    'Kashmir (North, Azad)': () => 'Azad Kashmir',
    'Sabah (North Borneo)': () => y < 1963 ? 'North Borneo' : 'Sabah',
    'British Somaliland (Somaliland Republic)': () => 'British Somaliland'
  };
  // the 1815 snapshot is shown for decades, so colonies that became independent are renamed
  Object.assign(by, {
    'Viceroyalty of New Spain': () => y < 1821 ? 'New Spain' : 'Mexico',
    'Viceroyalty of New Granada': () => y < 1819 ? 'New Granada' : y < 1831 ? 'Gran Colombia' : 'New Granada',
    'Viceroyalty of Peru': () => y < 1821 ? 'Viceroyalty of Peru' : 'Peru',
    'Viceroyalty of Brazil': () => y < 1822 ? 'Brazil (Portugal)' : 'Empire of Brazil',
    'United Provinces of the Río de la Plata': () => y < 1831 ? 'United Provinces of the Río de la Plata' : 'Argentina',
    'Florida (Spain)': () => y < 1821 ? 'Spanish Florida' : 'Florida (US)'
  });
  return by[n] ? by[n]() : n.replace(/ \((GB|UK|FR)\)$/, '');
}
/* which drawn country holds a point: inside its outline, else the nearest coast within about a degree */
function shapeAt(shapes, lon, lat, reach = 1.5) {
  const inside = r => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > lat) !== (r[j + 1] > lat) && lon < (r[j] - r[i]) * (lat - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
  const hit = shapes.find(f => f.r.some(inside));
  if (hit) return hit;
  let best = null, d = reach;
  for (const f of shapes) for (const r of f.r) for (let i = 0; i < r.length; i += 2) { const k = Math.hypot(r[i] - lon, r[i + 1] - lat); if (k < d) { d = k; best = f; } }
  return best;
}
function paintBorders(canvas, y, X, Y, { z, lat, lon }, lived = []) {
  const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight, dpr = devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const c = canvas.getContext('2d'), ox = X(lon, z) - w / 2, oy = Y(lat, z) - h / 2, world = 256 * 2 ** z;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#c6dbdd'; c.fillRect(0, 0, w, h);
  const clamp = v => Math.max(-84, Math.min(84, v)), labels = [];
  c.fillStyle = '#e3d9bc';
  for (const shift of [-world, 0, world]) {
    for (const r of window.LAND || []) {
      c.beginPath();
      for (let i = 0; i < r.length; i += 2) c[i ? 'lineTo' : 'moveTo'](X(r[i], z) - ox + shift, Y(clamp(r[i + 1]), z) - oy);
      c.fill();
    }
  }
  const shapes = bordersFor(y), gold = new Map(), hits = [];
  lived.filter(p => p.c !== 'Confederate States').forEach(p => { const f = shapeAt(shapes, p.lon, p.lat); if (f) gold.set(f, (gold.get(f) || new Set()).add(p.c)); });
  for (const f of shapes) {
    for (const shift of [-world, 0, world]) {
      const path = new Path2D();
      let best = null;
      for (const r of f.r) {
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        const pts = [];
        for (let i = 0; i < r.length; i += 2) {
          const x = X(r[i], z) - ox + shift, yy = Y(clamp(r[i + 1]), z) - oy;
          pts.push(x, yy);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy);
        }
        if (x1 < 0 || x0 > w || y1 < 0 || y0 > h) continue;
        path.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) path.lineTo(pts[i], pts[i + 1]);
        path.closePath();
        if (!best || (x1 - x0) * (y1 - y0) > best.a) best = { a: (x1 - x0) * (y1 - y0), w: x1 - x0, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
      }
      if (!best) continue;
      const mine = gold.get(f);
      c.fillStyle = mine ? '#f2d488' : '#fbf8ee'; c.fill(path);
      c.strokeStyle = mine ? '#8a6414' : '#a89c7c'; c.lineWidth = mine ? 2 : 1; c.stroke(path);
      if (mine) hits.push({ path, nations: [...mine] });
      labels.push({ ...best, n: formal(countryName(f.n, y), y), short: countryName(f.n, y) });
    }
  }
  if (isCSA(y)) {
    const us = shapes.find(f => /^United States/.test(f.n)), ring = csaRing(y);
    if (us) {
      const land = new Path2D(), path = new Path2D(), mine = lived.some(p => p.c === 'Confederate States');
      for (const r of us.r) { for (let i = 0; i < r.length; i += 2) land[i ? 'lineTo' : 'moveTo'](X(r[i], z) - ox, Y(clamp(r[i + 1]), z) - oy); land.closePath(); }
      for (let i = 0; i < ring.length; i += 2) path[i ? 'lineTo' : 'moveTo'](X(ring[i], z) - ox, Y(ring[i + 1], z) - oy);
      path.closePath();
      c.save(); c.clip(land);
      c.fillStyle = mine ? '#e9bd8c' : '#e6d3c4'; c.fill(path);
      c.strokeStyle = '#8a4a2a'; c.lineWidth = 2; c.stroke(path);
      c.restore();
      hits.unshift({ path, clip: land, nations: ['Confederate States'] });
      labels.push({ a: Infinity, w: Math.abs(X(-75, z) - X(-106, z)), x: X(-88, z) - ox, y: Y(33, z) - oy, n: 'Confederate States of America', short: 'CSA' });
    }
  }
  c.fillStyle = '#6d654f'; c.font = '12px Georgia, serif'; c.textAlign = 'center';
  const used = [];
  for (const l of labels.sort((a, b) => b.a - a.a)) {
    if (c.measureText(l.n).width > l.w * 1.3) l.n = l.short;
    const tw = c.measureText(l.n).width;
    if (tw > l.w * 1.3 || used.some(u => Math.abs(u.x - l.x) < (u.tw + tw) / 2 + 4 && Math.abs(u.y - l.y) < 15)) continue;
    used.push({ ...l, tw }); c.fillText(l.n, l.x, l.y);
  }
  return hits;
}
function nationCard(names, y) {
  let card = $('#ncard');
  if (!card) { card = document.createElement('div'); card.id = 'ncard'; view.appendChild(card); }
  card.innerHTML = '<button class="close" aria-label="Close">✕</button>' + names.map(n => {
    const f = (PICS.flags[n] || []).filter(x => x[0] <= y).at(-1);
    const flag = f && !(n === 'Germany' && y >= 1933 && y < 1949) ? `<img class="flag" src="../${f[1]}" alt="Flag of ${esc(n)}" title="${esc(f[2])}">` : '<p class="muted">No flag picture.</p>';
    const face = PICS.rulers[wikiRuler(n, headOf(n, y))];
    return `<h3>${wikiA(WIKI.country[formal(n, y)], esc(formal(n, y)))}, ${y}</h3>${flag}<p><span class="muted">Head of state</span><br>${face ? `<img class="face" src="../${face[0]}" alt="${esc(headOf(n, y))}" title="${esc(face[1])}">` : ''}${wikiA(wikiRuler(n, headOf(n, y)), esc(headOf(n, y)))}</p>${n === 'Confederate States' ? '<p class="muted">The outline is approximate.</p>' : ''}`;
  }).join('') + '<p class="muted">Pictures: Wikimedia Commons (hover for credit).</p>';
  card.querySelector('.close').onclick = () => card.remove();
}
/* which of the four grandparent lines an ancestor belongs to */
const inLine = (id, line) => line === 'All' || Object.entries(slots).some(([n, v]) => {
  if (v !== id) return false;
  n = +n;
  const i = LINES.indexOf(line);
  return n === 1 || (n < 4 ? (n - 2) === (i >> 1) : (n >> (gen(n) - 2)) - 4 === i);
});

/* family lines a person belongs to; siblings take their parents' lines */
function linesOf(id, depth = 0) {
  if (id === A.root || !P[id] || depth > 3) return [];
  const own = LINES.filter(l => inLine(id, l));
  return own.length ? own : [...new Set([P[id].father, P[id].mother].flatMap(x => linesOf(x, depth + 1)))];
}
const lineColor = id => color((linesOf(id)[0] || '').toLowerCase());
const lineTags = ids => LINES.filter(l => ids.some(id => linesOf(id).includes(l))).map(l => `<span class="tag" style="background:${color(l.toLowerCase())}">${l}</span>`).join('');

/* subtitles and animations, taken only from what the dated records show */
const town = x => x.name.split(',')[0];
const overseas = x => x.lon > -30;
function story(all) {
  const by = {}, seen = new Set();
  const add = (y, item) => (by[y] ||= []).push(item);
  for (const t of all) t.pts.forEach((x, i) => {
    const prev = t.pts[i - 1], name = t.p.name, trip = VOYAGES[t.id];
    if (trip && (x.what === 'immigration' || (prev && overseas(prev) && !overseas(x)))) {
      // one voyage each, told from the table in voyages.js
      if (!seen.has('sail' + t.id)) {
        seen.add('sail' + t.id);
        const [from, to] = [trip.from, trip.to].map(([n, lat, lon]) => ({ name: n, lat, lon }));
        add(trip.year, { rank: 0, fx: 'boat', from, to, id: t.id, who: name,
          text: trip.known ? `${name} sails from ${from.name} to ${to.name}` : `${name} crosses the Atlantic from ${from.name} to ${to.name} (about ${trip.year}: an estimate, no record of the voyage found)` });
      }
    } else if (x.what === 'immigration') {
      const text = (t.p.events || []).find(e => e.type === 'immigration')?.text || '';
      const port = (text.match(/From (\w+)/) || [])[1], ship = (text.match(/on the ([A-Z][\w ]+?)(?= as|[,.(]|$)/) || [])[1];
      add(x.y, { rank: 0, fx: 'boat', from: (port && locate(port)) || prev, to: x, id: t.id,
        text: port ? `${name} leaves ${port}${ship ? ` on the ${ship}` : ''}, bound for ${town(x)}` : `${name} arrives in ${town(x)}${prev && overseas(prev) ? ` from ${town(prev)}` : ''}` });
    } else if (prev && overseas(prev) && !overseas(x)) {
      add(x.y, { rank: 1, text: `By ${x.y}, ${name} has crossed to ${town(x)} (the voyage itself is not in the records found)` });
    } else if (x.what === 'marriage') {
      const n = +Object.keys(slots).find(k => slots[k] === t.id), other = all.find(o => o.id === slots[n ^ 1]);
      const both = other?.pts.some(o => o.what === 'marriage' && o.y === x.y);
      const key = x.y + (both ? [t.id, other.id].sort().join() : t.id);
      if (!seen.has(key)) add(x.y, { rank: 2, fx: 'ring', to: x, who: both ? `${name} & ${other.p.name}` : name, text: both ? `${name} and ${other.p.name} marry in ${town(x)}` : `${name} marries in ${town(x)}` });
      seen.add(key);
    } else if (prev && !prev.rough && !x.rough && !['born', 'birth', 'burial'].includes(x.what) && town(prev) !== town(x) && Math.hypot(prev.lat - x.lat, prev.lon - x.lon) > 2) {
      add(x.y, { rank: 3, text: ['died', 'death'].includes(x.what) ? `${name} dies in ${town(x)}` : `By ${x.y}, ${name} is in ${town(x)}` });
    }
    if (x.what === 'born') add(x.y, { rank: 4, fx: 'born', to: x, who: name, born: `${name} (${town(x)})` });
  });
  Object.entries(by).forEach(([y, l]) => by[y] = l.filter((e, i) => !e.text || l.findIndex(o => o.text === e.text) === i).sort((a, b) => a.rank - b.rank));
  Object.entries(by).forEach(([y, l]) => {
    const born = l.filter(e => e.born);
    if (born.length) l.push({ rank: 4, text: `Born: ${born.map(e => e.born).join(', ')}` });
  });
  return by;
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function timemap() {
  stop();
  if (!mapState.framed) { mapState.framed = true; frame(); }
  const all = tracks().filter(t => inLine(t.id, mapState.line) || linesOf(t.id).includes(mapState.line));
  const tales = story(all);
  const first = Math.min(...all.map(t => t.from)), last = Math.max(...all.map(t => t.to));
  mapState.year = Math.max(first, Math.min(last, mapState.year ?? first));
  view.className = 'fixed';
  view.innerHTML = `<div id="map"><canvas id="borders"></canvas><div id="marks"></div><div id="war"></div><div id="fx"></div><div class="attr"></div></div><div class="timebar"><button id="play">▶ Play timelapse</button><button id="mute" aria-pressed="${!SFX.on}">${SFX.on ? '🔊' : '🔇'} Sound</button><input id="volume" type="range" min="0" max="1" step="0.05" value="${SFX.volume}" aria-label="Sound volume"><b id="yr"></b><input id="slider" type="range" min="0" max="0" value="0" aria-label="Year"><div id="who" class="muted"></div><label class="speed">Speed <input id="speed" type="range" min="-2" max="2" step="0.5" value="${Math.log2(mapState.speed)}" aria-label="Timelapse speed"><b id="spd">${mapState.speed.toFixed(2).replace(/\.?0+$/, '')}×</b></label><div class="lines">${['All', ...LINES].map(l => `<button data-line="${l}" class="${l === mapState.line ? 'on' : ''}" style="--c:${color(l.toLowerCase())}">${l}</button>`).join('')}</div></div><div id="sub" aria-live="polite"></div><div id="board"></div>`;
  const map = $('#map'), marks = $('#marks'), dots = new Map();
  const X = (lon, z) => (lon + 180) / 360 * 256 * 2 ** z;
  const Y = (lat, z) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 256 * 2 ** z;
  let hits = [];
  function paint(y) {
    hits = paintBorders($('#borders'), y, X, Y, mapState, all.map(t => whereAt(t, y)).filter(Boolean).map(at => ({ lon: at.lon, lat: at.lat, c: nation(at, y) })));
  }
  let downAt = null;
  map.addEventListener('pointerdown', e => downAt = [e.clientX, e.clientY]);
  map.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5 || document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-who],[data-places]')) return;
    const box = map.getBoundingClientRect(), ctx = $('#borders').getContext('2d'), dpr = devicePixelRatio || 1;
    const px = (e.clientX - box.left) * dpr, py = (e.clientY - box.top) * dpr;
    const hit = hits.find(h => ctx.isPointInPath(h.path, px, py) && (!h.clip || ctx.isPointInPath(h.clip, px, py)));
    if (hit) nationCard(hit.nations, mapState.year); else $('#ncard')?.remove();
  });
  function draw() {
    paint(mapState.year);
    war(mapState.year, false);
    map.querySelector('.attr').textContent = borderNote(mapState.year);
    $('#fx').innerHTML = '';
    people(false);
  }
  /* one dot per ancestor; dots persist between years so that a move glides */
  function people(glide) {
    const { z, lat, lon, year: y } = mapState, ox = X(lon, z) - map.clientWidth / 2, oy = Y(lat, z) - map.clientHeight / 2;
    marks.classList.toggle('glide', glide);
    const here = [];
    for (const t of all) {
      const at = whereAt(t, y);
      if (!at) { if (dots.has(t.id)) dots.get(t.id).hidden = true; continue; }
      const x = X(at.lon, z) - ox, yy = Y(at.lat, z) - oy;
      let g = here.find(g => Math.hypot(g.x - x, g.y - yy) < 48);
      if (!g) here.push(g = { x, y: yy, list: [] });
      g.list.push({ t, at });
    }
    marks.querySelectorAll('.lbl').forEach(e => e.remove());
    const tally = {};
    here.forEach(g => g.list.forEach(({ at }) => { const c = nation(at, y); tally[c] = (tally[c] || 0) + 1; }));
    const ranked = Object.entries(tally).sort((a, b) => b[1] - a[1]);
    $('#board').innerHTML = `<h3>Ancestors by nation, ${y}</h3>` + ranked.map(([c, n], i) => `<div class="row" data-nation="${esc(c)}" tabindex="0" title="Show flag and head of state"><span>${i + 1}. ${esc(formal(c, y))}</span><b>${n}</b><i style="width:${n / ranked[0][1] * 100}%"></i></div>`).join('');
    for (const { x: x0, y: y0, list: group } of here) {
      const names = {};
      group.forEach(g => names[g.at.name] = (names[g.at.name] || 0) + 1);
      const [name, ...others] = Object.keys(names).sort((a, b) => names[b] - names[a]);
      group.forEach(({ t, at }, i) => {
        let d = dots.get(t.id);
        const r = 13 * Math.sqrt(i), a = i * 2.39996, fresh = !d || d.hidden;
        if (!d) { d = document.createElement('div'); d.className = 'dot'; d.dataset.who = t.id; d.textContent = initials(t.p.name); d.style.background = lineColor(t.id); dots.set(t.id, d); marks.appendChild(d); }
        d.style.transitionProperty = fresh ? 'none' : '';
        d.hidden = false;
        d.style.visibility = marching(t.id, y) ? 'hidden' : '';
        d.style.left = x0 + r * Math.cos(a) + 'px'; d.style.top = y0 + r * Math.sin(a) + 'px';
        d.classList.toggle('old', at.y !== y);
        d.classList.toggle('rough', !!at.rough);
        d.title = `${t.p.name} (${relation(t.id)})\n${at.what}, ${at.y}, ${at.name}${at.rough ? ' (exact place not known)' : ''}`;
      });
      const l = document.createElement('div');
      l.className = 'lbl'; l.dataset.places = Object.keys(names).join('|'); l.title = 'Show the records for this place'; l.textContent = `${name.split(',')[0]}${others.length ? ' area' : ''} · ${group.length}`;
      l.style.left = x0 + 'px'; l.style.top = y0 + 13 * Math.sqrt(group.length) + 8 + 'px';
      marks.appendChild(l);
    }
  }
  /* the regiments: during the war years each man's unit marches from stop to stop */
  let warTimers = [], homeView = null;
  const units = () => WAR.filter(u => all.some(t => t.id === u.id));
  const tick = s => s[0] * 12 + (s[1] || 1) - 1;
  const when = s => s[1] ? `${MONTHS[s[1] - 1]} ${s[0]}` : `${s[0]}`;
  // a unit is drawn from its first stop, and for the rest of the year the man goes home
  const visible = (u, y) => tick(u.stops[0]) <= y * 12 + mapState.month - 1 && y <= u.stops.at(-1)[0];
  const marching = (id, y) => units().some(u => u.id === id && visible(u, y));
  const serving = y => units().filter(u => y >= u.stops[0][0] && y <= u.stops.at(-1)[0]);
  const atWar = y => serving(y).length > 0;
  const VIEWS = { 1812: [7, 30.4, -88.9], civil: [5, 35.2, -83.5], ww1: [8, 30.5, -88.1], ww2: [6, 32.3, -85.5] };   // zoom, lat, lon
  const STOP = 10400;   // ms per troop movement at 1x (a quarter of the first speed)
  const warYears = () => [...new Set(units().flatMap(u => Array.from({ length: u.stops.at(-1)[0] - u.stops[0][0] + 1 }, (_, i) => u.stops[0][0] + i)))].filter(y => y >= first && y <= last);
  const toPos = y => y - first + 11 * warYears().filter(w => w < y).length + (atWar(y) ? mapState.month - 1 : 0);
  const fromPos = v => {
    for (let y = first; y <= last; y++) {
      const n = atWar(y) ? 12 : 1;
      if (v < n) return [y, n === 12 ? v + 1 : 12];
      v -= n;
    }
    return [last, 12];
  };
  const sizeSlider = () => { $('#slider').max = last - first + 11 * warYears().length; };
  const warTime = y => {
    const busy = Math.max(0, ...units().map(u => u.stops.filter(s => tick(s) === y * 12 + mapState.month - 1).length));
    const fight = units().some(u => u.stops.some(s => tick(s) === y * 12 + mapState.month - 1 && (s[6] === 'battle' || s[6] === 'wound')));
    // the last march, then its clash, must be over before the next month
    return busy ? 100 + busy * STOP / mapState.speed + (fight ? 1500 : 300) : 450 / mapState.speed;
  };
  function war(y, animate) {
    warTimers.forEach(clearTimeout); warTimers = [];
    const layer = $('#war'); layer.innerHTML = '';
    if (!atWar(y)) return;
    const now = y * 12 + mapState.month - 1;
    $('#yr').textContent = `${MONTHS[mapState.month - 1].slice(0, 3)} ${y}`; $('#slider').value = toPos(y);
    const pos = s => screen({ lat: s[3], lon: s[4] });
    const el = (cls, html, [x, yy], tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; d.style.left = x + 'px'; d.style.top = yy + 'px'; layer.appendChild(d); return d; };
    const url = s => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(s[7].replace(/ /g, '_'));
    const link = s => s[7] ? ` <a href="${url(s)}" target="_blank" rel="noopener">Wikipedia ↗</a>` : '';
    const clash = (s, n) => {
      const [x, yy] = pos(s);
      const b = el('clash', s[6] === 'wound' ? '✚' : '💥', [x, yy + n * 3], s[7] ? 'a' : 'div');
      if (s[7]) { b.href = url(s); b.target = '_blank'; b.rel = 'noopener'; b.title = `${cast[n].name}: ${s[2]}, ${when(s)}: ${s[7]} (Wikipedia)`; b.onpointerdown = e => e.stopPropagation(); b.onclick = () => { if (playTimer) $('#play').click(); }; }
      return b;
    };
    const say = (s, n) => {
      const box = $('#sub');
      box.querySelector(`[data-unit="${n}"][data-live]`)?.remove();
      box.insertAdjacentHTML('beforeend', `<p data-unit="${n}" ${animate ? 'data-live' : ''}><b>${when(s)}</b> <em>${esc(cast[n].name)}:</em> ${esc(s[5])} <small>(${esc(s[2])})</small>${link(s)}</p>`);
    };
    const flagFor = u => u.war === 'civil' ? (PICS.flags['Confederate States'] || [])[0] : (PICS.flags['United States'] || []).filter(f => f[0] <= y).at(-1);
    if (!animate) $('#sub').innerHTML = '';
    const cast = units().filter(u => u.war === serving(y)[0].war);   // one war's men and battle marks at a time
    cast.forEach((u, n) => {
      const year = u.stops.filter(s => tick(s) === now), past = u.stops.filter(s => tick(s) < now);
      const dot = dots.get(u.id); if (dot) dot.style.visibility = visible(u, y) ? 'hidden' : '';
      // earlier battles stay on the map so they can still be opened
      past.filter(s => s[6] === 'battle' || s[6] === 'wound').forEach(s => clash(s, n).classList.add('done'));
      if (!visible(u, y)) return;
      const before = past.at(-1), path = before ? [before, ...year] : year;
      layer.insertAdjacentHTML('afterbegin', `<svg class="trail ${u.sure ? '' : 'unsure'}"><polyline points="${[...past, ...year].map(s => pos(s).join(',')).join(' ')}"/></svg>`);
      const flag = flagFor(u);
      const army = el('army' + (u.sure ? '' : ' unsure'), `<span class="march">${flag ? `<img src="../${flag[1]}" alt="">` : ''}<i>⚔️</i><u>🚶</u></span><b data-who="${u.id}">${esc(u.name)}<small>${esc(u.unit)}</small></b>`, pos(animate ? path[0] : path.at(-1)));
      army.dataset.who = u.id; army.style.marginTop = n * 4 + 'px';
      const leave = () => { army.classList.add('home'); army.querySelector('small').textContent = 'going home'; };
      if (past.some(s => s[6] === 'wound')) army.classList.add('hurt');
      if (past.some(s => s[6] === 'home')) { leave(); army.querySelector('small').textContent = 'home'; }
      // the latest thing that happened stays on screen until something newer does
      if (before && !(animate && year.length)) say(before, n);
      const arrive = s => {
        if (s[6] === 'wound') army.classList.add('hurt');
        if (s[6] === 'battle' || s[6] === 'wound') { const b = clash(s, n); warTimers.push(setTimeout(() => b.classList.add('done'), 1400)); }
        if (s[6] === 'home') army.querySelector('small').textContent = 'home';
      };
      if (!animate) {
        year.forEach(s => { if (s[6] === 'home') leave(); arrive(s); say(s, n); });
        layer.querySelectorAll('.clash').forEach(b => b.classList.add('done'));
        return;
      }
      let at = 100;
      year.forEach(s => {
        const home = s[6] === 'home', ms = STOP * .55 / mapState.speed;
        warTimers.push(setTimeout(() => {
          if (home) { leave(); say(s, n); }
          if (!home) SFX.play('march', ms / 1000);
          army.style.transitionDuration = ms + 'ms';
          const [x, yy] = pos(s); army.style.left = x + 'px'; army.style.top = yy + 'px';
          warTimers.push(setTimeout(() => { arrive(s); if (s[6] === 'battle' || s[6] === 'wound') SFX.play('battle'); if (!home) say(s, n); }, ms));
        }, at));
        at += STOP / mapState.speed;
      });
    });
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const screen = x => { const { z, lat, lon } = mapState; return [X(x.lon, z) - X(lon, z) + map.clientWidth / 2, Y(x.lat, z) - Y(lat, z) + map.clientHeight / 2]; };
  let fxTime = 0;   // ms the longest animation of this step needs
  function effect(e) {
    const fx = $('#fx'), [x1, y1] = screen(e.to);
    const ms = { born: 1200, ring: 2400, boat: e.from && STOP * .55 }[e.fx] / mapState.speed;
    if (!ms) return;
    fxTime = Math.max(fxTime, ms);
    const make = (cls, html, x, y) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.left = x + 'px'; d.style.top = y + 'px'; fx.appendChild(d); setTimeout(() => d.remove(), ms); return d; };
    const play = d => { d.style.animationDuration = ms + 'ms'; return d; };
    const tag = (x, y) => { if (e.who) make('fxname', esc(e.who), x, y); };
    if (e.fx === 'born') { play(make('pulse', '', x1, y1)); tag(x1, y1 + 14); }
    if (e.fx === 'ring') { play(make('ring', '💍', x1, y1 - 22)); tag(x1, y1 - 50); }
    if (e.fx !== 'boat') return;
    if (playTimer) SFX.play('boat', ms / 1000);
    const [x0, y0] = screen(e.from), lift = Math.min(90, Math.abs(x1 - x0) / 5), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - lift;
    const at = k => [(1 - k) ** 2 * x0 + 2 * (1 - k) * k * mx + k * k * x1, (1 - k) ** 2 * y0 + 2 * (1 - k) * k * my + k * k * y1];
    const wake = make('wake', `<svg><path d="M${x0},${y0}Q${mx},${my} ${x1},${y1}"/></svg>`, 0, 0);
    const boat = make('boat', `<span>🚢</span><b>${esc(e.who || '')}</b>`, x0, y0);
    boat.dataset.from = e.from.name;
    boat.querySelector('b').style.marginTop = (fx.querySelectorAll(`.boat[data-from="${e.from.name}"]`).length - 1) * 17 + 'px';
    const frames = Array.from({ length: 21 }, (_, i) => { const [x, y] = at(i / 20); return { left: x + 'px', top: y + 'px' }; });
    boat.animate(frames, { duration: ms * .9, easing: 'ease-in-out', fill: 'forwards' });
    dots.get(e.id)?.animate([{ opacity: 0 }, { opacity: 0, offset: .9 }, { opacity: 1 }], { duration: ms * .96 });
  }
  function show(y) {
    mapState.year = y; $('#yr').textContent = y; $('#slider').value = toPos(y);
    paint(y); $('#ncard')?.remove(); map.querySelector('.attr').textContent = borderNote(y);
    const n = all.filter(t => whereAt(t, y)).length, news = all.flatMap(t => t.pts.filter(x => x.y === y).map(x => `${t.p.name}: ${x.what}, ${x.name.split(',')[0]}`));
    $('#who').textContent = `${n} ancestor${n === 1 ? '' : 's'} on the map` + (news.length ? ' · ' + [...new Set(news)].slice(0, 3).join(' · ') + (news.length > 3 ? ' …' : '') : '');
    people(true);
    const list = tales[y] || [];
    $('#fx').innerHTML = '';
    fxTime = 0;
    if (!calm) list.filter(e => e.fx).forEach(effect);
    const lines = list.filter(e => e.text);
    const sub = $('#sub');
    sub.innerHTML = lines.map(e => `<p${lines.length > 2 ? ' class="small"' : ''}><b>${y}</b> ${esc(e.text)}</p>`).join('');
    sub.classList.remove('in'); void sub.offsetWidth; sub.classList.add('in');
    const playing = !!playTimer && !calm;
    if (playing && atWar(y) && !homeView) {
      homeView = { z: mapState.z, lat: mapState.lat, lon: mapState.lon };
      const [z, lat, lon] = VIEWS[serving(y)[0].war];
      Object.assign(mapState, { z: innerWidth < 760 ? z - 1 : z, lat, lon }); paint(y); people(false);
    } else if (!atWar(y) && homeView) { Object.assign(mapState, homeView); homeView = null; paint(y); people(false); }
    if (playing && atWar(y)) sub.innerHTML = '';
    war(y, playing);
  }
  const zoom = (d, x = map.clientWidth / 2, y = map.clientHeight / 2) => {
    const z = Math.max(2, Math.min(15, mapState.z + d));
    if (z === mapState.z) return;
    const k = 2 ** (z - mapState.z), cx = X(mapState.lon, mapState.z) + (x - map.clientWidth / 2) * (1 - 1 / k), cy = Y(mapState.lat, mapState.z) + (y - map.clientHeight / 2) * (1 - 1 / k);
    move(cx, cy, mapState.z); mapState.z = z; draw();
  };
  function move(px, py, z) {
    mapState.lon = px / (256 * 2 ** z) * 360 - 180;
    mapState.lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * py / (256 * 2 ** z)))) * 180 / Math.PI;
  }
  let wheelAt = 0;
  map.onwheel = e => { e.preventDefault(); if (Date.now() - wheelAt > 180) { wheelAt = Date.now(); zoom(e.deltaY < 0 ? 1 : -1, e.clientX, e.clientY); } };
  drag(map, (dx, dy) => { move(X(mapState.lon, mapState.z) - dx, Y(mapState.lat, mapState.z) - dy, mapState.z); draw(); }, el => {
    const who = el.closest('[data-who]');
    if (who) return person(who.dataset.who);
    const label = el.closest('[data-places]');
    if (label) placePanel(label.dataset.places.split('|'));
  });
  $('#board').onclick = $('#board').onkeydown = e => { const row = e.target.closest('[data-nation]'); if (row && (!e.key || e.key === 'Enter')) nationCard([row.dataset.nation], mapState.year); };
  draw();
  tools.innerHTML = '<button id="zo" aria-label="Zoom out">−</button><button id="zi" aria-label="Zoom in">+</button>';
  $('#zi').onclick = () => zoom(1); $('#zo').onclick = () => zoom(-1);
  const btn = $('#play');
  const pause = () => { stop(); warTimers.forEach(clearTimeout); btn.textContent = '▶ Play timelapse'; };
  btn.onclick = () => {
    if (playTimer) return pause();
    if (mapState.year >= last) mapState.month = 1;
    if (mapState.year >= last) show(first);
    SFX.unlock();
    btn.textContent = '❚❚ Pause';
    const step = () => {
      if (atWar(mapState.year) && !calm && mapState.month < 12) { mapState.month++; if (homeView) war(mapState.year, true); else show(mapState.year); }
      else { mapState.month = 1; fxTime = 0; show(mapState.year + 1); }
      if (mapState.year >= last) return pause();
      const rank = tales[mapState.year]?.find(e => e.text)?.rank;
      playTimer = setTimeout(step, atWar(mapState.year) && !calm ? warTime(mapState.year) : Math.max((rank === undefined ? 250 : rank < 3 ? 3000 : 1600) / mapState.speed, fxTime + 100));
    };
    playTimer = setTimeout(step, 300);
  };
  $('#slider').oninput = e => {
    pause();
    const [y, m] = fromPos(+e.target.value), same = y === mapState.year;
    mapState.month = m;
    if (same && atWar(y)) war(y, false); else show(y);
  };
  $('#mute').onclick = e => { const on = SFX.toggle(); e.currentTarget.textContent = (on ? '🔊' : '🔇') + ' Sound'; e.currentTarget.setAttribute('aria-pressed', !on); };
  $('#volume').oninput = e => { SFX.volume = +e.target.value; };
  $('#speed').oninput = e => { mapState.speed = 2 ** +e.target.value; $('#spd').textContent = mapState.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
  view.querySelectorAll('[data-line]').forEach(b => b.onclick = () => { mapState.line = b.dataset.line; frame(); timemap(); });
  sizeSlider();
  show(mapState.year);
}
function frame() {
  const pts = tracks().filter(t => inLine(t.id, mapState.line)).flatMap(t => t.pts);
  if (!pts.length) return;
  const mx = x => (x.lon + 180) / 360, my = x => (1 - Math.asinh(Math.tan(x.lat * Math.PI / 180)) / Math.PI) / 2;
  const xs = pts.map(mx), ys = pts.map(my), dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
  const z = Math.max(2, Math.min(6, Math.floor(Math.log2(Math.min(Math.max(100, innerWidth - 100) / (256 * dx || 1), Math.max(100, innerHeight - 340) / (256 * dy || 1))))));
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2 - 20 / (256 * 2 ** z);
  Object.assign(mapState, { z, lon: (Math.max(...xs) + Math.min(...xs)) / 2 * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * cy))) * 180 / Math.PI });
}
function placePanel(names) {
  const towns = names.map(n => n.split(',')[0]);
  const p = { name: names.length > 1 ? `${towns[0]} area` : names[0], ev: events().filter(e => e.place && towns.some(t => e.place.includes(t))).sort((a, b) => String(a.date).localeCompare(String(b.date))) };
  const ys = p.ev.map(e => +year(e.date)).filter(Boolean), who = new Set(p.ev.map(e => e.person)), imgs = new Set(p.ev.flatMap(e => e.sources || []).filter(s => S[s]?.image));
  const panel = $('#panel');
  panel.hidden = false;
  panel.innerHTML = `<button class="close">✕</button><h2>${esc(p.name)}</h2>${names.map(n => wikiTown(n) ? `<p>${wikiA(wikiTown(n), 'Wikipedia: ' + esc(wikiTown(n)))}</p>` : '').join('')}<div class="muted">${ys.length ? Math.min(...ys) + ' – ' + Math.max(...ys) : 'No dated events'} · ${who.size} people · ${p.ev.length} events · ${imgs.size} images</div><p><input id="pq" placeholder="Filter by name or event" style="width:100%;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--paper)"></p><div id="pl"></div>`;
  const fill = q => $('#pl').innerHTML = p.ev.filter(e => (P[e.person].name + ' ' + e.type).toLowerCase().includes(q)).map(e => `<div class="row"><span class="link" data-p="${e.person}">${esc(P[e.person].name)}</span> ${FLAG.html(e.person)}<div class="muted">${esc(e.type)} · ${esc(e.date)} · ${esc(e.text)}</div></div>`).join('') || '<p class="muted">No recorded events here yet.</p>';
  fill('');
  $('#pq').oninput = e => fill(e.target.value.toLowerCase());
  panel.querySelector('.close').onclick = () => panel.hidden = true;
}

/* ---------- summary ---------- */
function summary() {
  const notes = [];
  const para = t => esc(t).replace(/\[\^([\w-]+)\]/g, (m, id) => {
    if (!S[id]) return '';
    if (!notes.includes(id)) notes.push(id);
    return `<sup data-s="${id}">${notes.indexOf(id) + 1}</sup>`;
  });
  const body = A.summary.map((s, i) => `<h2 id="sec${i}">${esc(s.title)}</h2>${(s.paragraphs || []).map(p => `<p>${para(p).replace(/<\/sup><sup([^>]*)>/g, '</sup><sup$1>,')}</p>`).join('')}${S[s.figure]?.image ? `<figure><img src="${img(S[s.figure])}" data-s="${s.figure}" alt=""><figcaption>${esc(S[s.figure].title)}</figcaption></figure>` : ''}`).join('');
  view.innerHTML = `<div class="rail">${A.summary.map((s, i) => `<a href="#" data-sec="${i}" title="${esc(s.title)}"></a>`).join('')}</div><div class="page essay"><h1>The Mastrone and Langan Families</h1>${body || '<p class="empty">The narrative is written after records are read.</p>'}<ol>${notes.map(n => `<li class="link" data-s="${n}">${esc([S[n].title, S[n].repository, S[n].reference].filter(Boolean).join('. '))}</li>`).join('')}</ol></div>`;
  view.querySelectorAll('[data-sec]').forEach(a => a.onclick = e => { e.preventDefault(); $('#sec' + a.dataset.sec).scrollIntoView({ behavior: 'smooth' }); });
  tools.innerHTML = `<a href="summary.html" download="family-summary.html" style="padding:5px 12px;text-decoration:none">⤓ Download</a>`;
}

/* ---------- person panel ---------- */
function person(id, tab = 'Story') {
  const p = P[id];
  if (!p) return;
  panelAt = [id, tab];
  const panel = $('#panel'), ev = (p.events || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const srcs = (p.sources || []).map(s => S[s]).filter(Boolean);
  const cite = ids => (ids || []).filter(s => S[s]).map(s => `<div class="link muted" data-s="${s}">${esc(S[s].title)}</div>`).join('');
  const nm = i => `<span class="link" data-p="${i}">${esc(P[i].name)}</span>${FLAG.html(i)}`;
  const parent = rel => p[rel] && P[p[rel]] ? `<div class="row">${rel}: ${nm(p[rel])} <span class="grade ${p[rel + 'Grade']}">${p[rel + 'Grade']}</span><div class="muted">${esc(p[rel + 'Why'])}</div></div>` : `<div class="row">${rel}: <span class="muted">unknown</span></div>`;
  const leads = A.leads.filter(l => l.personId === id);
  const sibs = Object.values(P).filter(o => o.id !== id && ((p.father && o.father === p.father) || (p.mother && o.mother === p.mother)));
  const body = {
    Story: `<p class="serif" style="font-size:16px">${esc(p.story || (p.living ? 'A living person.' : 'No sourced narrative yet.'))}</p><div class="strip">${srcs.filter(s => s.image).map(s => `<img src="${img(s)}" data-s="${s.id}" alt="${esc(s.title)}">`).join('')}</div>${townLinks(p)}${lived(p)}${ev.length ? '<h3>Life events</h3>' : ''}${ev.map(e => `<div class="row"><b>${esc(e.date)}</b> ${esc(e.type)}<div>${esc([e.text, e.place].filter(Boolean).join(' · '))}</div>${cite(e.sources)}</div>`).join('')}`,
    Family: parent('father') + parent('mother') + (sibs.length ? `<div class="row">Siblings: ${sibs.map(s => nm(s.id)).join(', ')}</div>` : '') + (kids(id).length ? `<div class="row">Children: ${kids(id).map(s => nm(s.id)).join(', ')}</div>` : ''),
    Sources: srcs.map(s => `<div class="row"><span class="link" data-s="${s.id}">${esc(s.title)}</span><div class="muted">${esc([s.repository, s.reference].filter(Boolean).join(' · '))}</div></div>`).join('') || '<p class="muted">None yet.</p>',
    Notes: leads.map(l => `<div class="row"><span class="grade ${l.grade}">${esc(l.grade)}</span> ${esc(l.claim)}<div class="muted">Caution: ${esc(l.caution)}<br>Would settle it: ${esc(l.settle)}</div></div>`).join('') || '<p class="muted">No open leads.</p>'
  }[tab];
  panel.hidden = false;
  panel.innerHTML = `<button class="close" aria-label="Close">✕</button><div class="who"><div class="ava" style="background:${lineColor(id)}">${esc(initials(p.name))}</div><div><h2>${esc(p.name)} ${FLAG.html(id)}</h2><div class="muted">${esc(relation(id))}${dates(p) ? ' · ' + dates(p) : ''}</div></div></div>
    <p><button class="on" id="intree">Show in tree</button> <button id="ownfan">Open own fan</button></p><div class="tabs">${['Story', 'Family', 'Sources', 'Notes'].map(t => `<button data-tab="${t}" class="${t === tab ? 'on' : ''}">${t}</button>`).join('')}</div>${body}`;
  panel.querySelector('.close').onclick = () => panel.hidden = true;
  panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => person(id, b.dataset.tab));
  $('#ownfan').onclick = () => {
    if (focus.at(-1) !== id) focus.push(id);
    fanBox = null; panel.hidden = true; go('Tree');
  };
  $('#intree').onclick = () => {
    const n = +Object.keys(slots).find(k => slots[k] === id) || 1, g = gen(n);
    gens = 0; focus = []; fanBox = null; go('Tree');
    if (g) {
      const r = 62 + (g - .5) * 118, a = Math.PI - (n - 2 ** g + .5) * Math.PI / 2 ** g, w = Math.max(420, 900 / g);
      fanBox = { x: r * Math.cos(a) - w / 2, y: -r * Math.sin(a) - w / 3, w, h: w * .66 };
      tree();
    }
  };
}

/* ---------- shell ---------- */
const VIEWS = { Tree: tree, Artifacts: artifacts, Timeline: timeline, Map: timemap, Summary: summary };
function go(name) {
  if (name === 'Places') name = 'Map';
  stop();
  view.className = ''; tools.innerHTML = ''; view.scrollTop = 0;
  $('#nav').innerHTML = Object.keys(VIEWS).map(v => `<button data-view="${v}" class="${v === name ? 'on' : ''}">${v}</button>`).join('');
  history.replaceState(null, '', '#' + name);
  VIEWS[name]();
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-view]'), p = e.target.closest('[data-p]:not(#fan *)'), s = e.target.closest('[data-s]');
  if (v) { $('#panel').hidden = true; go(v.dataset.view); }
  else if (s) viewer(s.dataset.s);
  else if (p) { $('#viewer').hidden = true; person(p.dataset.p); }
});
function search(open) {
  $('#search').hidden = !open;
  if (open) { $('#q').value = ''; $('#results').innerHTML = ''; $('#q').focus(); }
}
$('#searchbtn').onclick = () => search(true);
let panelAt = null;
const flagLabel = () => { $('#flagera').textContent = FLAG.era === 'then' ? 'Flags: of their time' : 'Flags: modern'; };
$('#flagera').onclick = () => {
  FLAG.toggle(); flagLabel();
  if (location.hash === '#Tree') tree();
  if (!$('#panel').hidden && panelAt) person(...panelAt);
};
flagLabel();
$('#search').onclick = e => { if (e.target.id === 'search' || e.target.closest('#results div')) search(false); };
$('#q').oninput = e => {
  const q = e.target.value.toLowerCase().trim();
  $('#results').innerHTML = !q ? '' : [
    ...Object.values(P).filter(p => p.name.toLowerCase().includes(q)).map(p => `<div data-p="${p.id}">${esc(p.name)} ${FLAG.html(p.id)} <span class="muted">${esc(relation(p.id))}</span></div>`),
    ...srcList.filter(s => (s.title + ' ' + s.transcription).toLowerCase().includes(q)).map(s => `<div data-s="${s.id}">${esc(s.title)} <span class="muted">record</span></div>`)
  ].slice(0, 12).join('') || '<div class="muted">No matches</div>';
};
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search(true); }
  if (e.key === 'Escape') { search(false); $('#viewer').hidden = true; $('#panel').hidden = true; }
  if (!$('#viewer').hidden && /^Arrow(Left|Right)$/.test(e.key)) viewer(srcList[(cur + (e.key === 'ArrowLeft' ? -1 : 1) + srcList.length) % srcList.length].id);
});
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS[h] || h === 'Places') go(h); });
go(VIEWS[location.hash.slice(1)] || location.hash === '#Places' ? location.hash.slice(1) : 'Tree');
