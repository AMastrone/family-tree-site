'use strict';
/* Small flags beside anyone the records show was born outside the United States. */
const FLAG = (() => {
  const P = window.ARCHIVE.people, dir = '../media/history/flags/';
  let era = 'then';
  try { era = localStorage.getItem('flagEra') || 'then'; } catch (e) { /* storage blocked: keep the default */ }
  const yearOf = d => +(String(d?.date || '').match(/\d{4}/) || [0])[0];
  // no birth year: estimate one, only to pick which period flag to show
  const born = p => yearOf(p.birth) || Math.min(...Object.values(P).filter(c => c.father === p.id || c.mother === p.id).map(c => yearOf(c.birth) - 30).filter(y => y > 0), (yearOf(p.death) || 1900) - 50);
  const then = (name, file) => ({ name, file });
  const austria = y => y < 1867 ? then('Austrian Empire', 'flag-of-the-habsburg-monarchy') : y < 1918 ? then('Austria-Hungary', 'flag-of-austria-hungary-1869-1918') : null;
  // [birth place pattern, modern country, its flag (null: not saved yet), code, flag of the time]
  const LANDS = [
    [/Italy|Caiazzo/, 'Italy', 'flag-of-italy', 'IT', y => y < 1816 ? then('Kingdom of Naples', 'flag-of-the-kingdom-of-the-two-sicilies-1738') : y < 1861 ? then('Kingdom of the Two Sicilies', 'flag-of-the-kingdom-of-the-two-sicilies-1816') : y < 1946 ? then('Kingdom of Italy', 'flag-of-italy-1861-1946-crowned') : null],
    [/Romania|Mezőterem/, 'Romania', 'flag-of-romania', 'RO', austria],
    [/Hungary/, 'Hungary', 'flag-of-hungary', 'HU', austria],
    [/Antwerp|Belgium/, 'Belgium', 'flag-of-belgium', 'BE', () => null],
    [/Prussia/, 'Germany', 'flag-of-germany', 'DE', y => y < 1919 ? then('Kingdom of Prussia', 'flag-of-the-kingdom-of-prussia') : null],
    [/Bavaria/, 'Germany', 'flag-of-germany', 'DE', y => y < 1871 ? then('Kingdom of Bavaria', 'flag-of-bavaria-striped') : y < 1919 ? then('German Empire', 'flag-of-the-german-empire') : null],
    [/Germany/, 'Germany', 'flag-of-germany', 'DE', y => y < 1871 ? then('German states', 'flag-of-the-german-confederation-war') : y < 1919 ? then('German Empire', 'flag-of-the-german-empire') : null],
    [/Switzerland/, 'Switzerland', 'flag-of-switzerland', 'CH', () => null],
    [/France/, 'France', 'flag-of-france', 'FR', y => y >= 1815 && y < 1830 ? then('Kingdom of France', 'flag-of-the-kingdom-of-france-1814-1830') : null],
    [/Spain/, 'Spain', 'flag-of-spain', 'ES', y => y >= 1785 && y < 1931 ? then('Kingdom of Spain', 'flag-of-spain-1785-1873-1875-1931') : null],
    [/Ireland/, 'Ireland', 'flag-of-ireland', 'IE', y => y >= 1801 && y < 1922 ? then('United Kingdom', 'flag-of-the-united-kingdom') : null]
  ];
  const landOf = place => / or Florida/.test(place) ? null : LANDS.find(l => l[0].test(place));   // records disagree: no flag
  // No recorded birthplace: a guess from where their children were born, else from where their own life events happened.
  const guess = (id, seen = new Set()) => {
    const p = P[id];
    if (seen.has(id)) return null;
    seen.add(id);
    for (const c of Object.values(P).filter(c => c.father === id || c.mother === id)) {
      const place = c.birth?.place;
      const hit = place ? landOf(place) && { land: landOf(place), why: `their child ${c.name} was born in ${place}` } : guess(c.id, seen);
      if (hit) return hit;
    }
    const at = [...(p.events || []).map(e => e.place), p.death?.place].filter(Boolean);
    const own = at.length && at.every(landOf) ? at[0] : '';   // only if every place on record is abroad
    return own ? { land: landOf(own), why: `the places on record for them include ${own}` } : null;
  };
  const of = id => {
    const p = P[id], place = p?.birth?.place || '';
    if (!p || p.living) return null;
    const hit = place ? landOf(place) && { land: landOf(place) } : guess(id);
    if (!hit) return null;
    const [, modern, file, code, old] = hit.land, t = era === 'then' && old(born(p));
    const f = t ? t.file : file, where = t ? t.name : modern;
    return { src: f && dir + f + '.png', code, guess: !!hit.why, label: hit.why ? `Probably born in ${where} (a guess: ${hit.why})` : `Born in ${where}` };
  };
  const html = id => {
    const f = of(id);
    if (!f) return '';
    return f.src ? `<img class="nflag${f.guess ? ' guess' : ''}" src="${f.src}" alt="${f.label.replace(/"/g, '&quot;')}" title="${f.label.replace(/"/g, '&quot;')}">` : `<span class="nflag code${f.guess ? ' guess' : ''}" title="${f.label.replace(/"/g, '&quot;')}">${f.code}</span>`;
  };
  const svg = (id, x, y, w, rot) => {
    const f = of(id);
    if (!f) return '';
    const h = w * .66, at = `<g class="sflag${f.guess ? ' guess' : ''}" transform="translate(${x},${y}) rotate(${rot})">`;
    return at + (f.src
      ? `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/><image href="${f.src}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="none"/></g>`
      : `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/><text font-size="${h * .8}" dy="${h * .28}">${f.code}</text></g>`);
  };
  const toggle = () => {
    era = era === 'then' ? 'modern' : 'then';
    try { localStorage.setItem('flagEra', era); } catch (e) { /* not remembered */ }
  };
  return { of, html, svg, toggle, get era() { return era; } };
})();
