/* Atlantic crossings of direct ancestors, for the map timelapse.
   known: true  = a record gives the year. Otherwise the year is an ESTIMATE, picked between the last sign of the person
   in Europe and the first in America, and the map says so. Ports are only named where a record names them;
   an estimated voyage is drawn from the person's home region.
   id: [year, known, from [name, lat, lon], to [name, lat, lon]] */
const VOYAGES = (() => {
  const at = {
    naples: ['Naples', 40.84, 14.25], caiazzo: ['Caiazzo', 41.18, 14.36], antwerp: ['Antwerp', 51.22, 4.4], hungary: ['Hungary', 47.5, 19.05],
    ireland: ['Ireland', 53.35, -6.26], spain: ['Spain', 40.2, -3.7], hamburg: ['Hamburg', 53.55, 9.99], germany: ['Germany', 51, 10], bavaria: ['Bavaria', 48.9, 11.4],
    valais: ['Switzerland', 46.49, 8.26], france: ['France', 46.6, 2.4],
    ny: ['New York', 40.7, -74.0], bridgeport: ['Bridgeport', 41.18, -73.19], southington: ['Southington', 41.6, -72.88], pennsylvania: ['Pennsylvania', 40.54, -79.78],
    mobile: ['Mobile', 30.69, -88.04], birmingham: ['Birmingham', 33.52, -86.8], hancock: ['Hancock County', 30.31, -89.33]
  };
  const v = (year, known, from, to) => ({ year, known, from: at[from], to: at[to] });
  return {
    'r2-charles': v(1900, true, 'naples', 'ny'),
    'r2-assunta': v(1898, true, 'naples', 'ny'),
    'r53-lucia-russo': v(1898, true, 'naples', 'ny'),
    'r53-andrea-dangelo': v(1896, false, 'caiazzo', 'southington'),
    'r2-andrea': v(1910, false, 'caiazzo', 'bridgeport'),
    'r2-jacob': v(1910, true, 'antwerp', 'ny'),
    'r2-johanna': v(1911, false, 'hungary', 'pennsylvania'),
    'r2-peter': v(1910, false, 'hungary', 'pennsylvania'),
    'r2-rose': v(1911, false, 'hungary', 'pennsylvania'),
    'r75-helen-joseph-miller': v(1910, false, 'hungary', 'bridgeport'),
    'r30-charles': v(1882, true, 'hamburg', 'ny'),
    'r30-william': v(1885, false, 'germany', 'birmingham'),
    'r10-franz': v(1860, false, 'valais', 'mobile'),
    'r10-margaret': v(1855, false, 'bavaria', 'mobile'),
    'r4-thomas-lan': v(1855, false, 'ireland', 'mobile'),
    'r11-maryann': v(1845, false, 'ireland', 'mobile'),
    'r48-irish-patrick-lav': v(1855, false, 'ireland', 'mobile'),
    'r13-charles-w': v(1854, false, 'bavaria', 'mobile'),
    'r13-catharine-w': v(1854, false, 'germany', 'mobile'),
    'r10-joseph': v(1870, false, 'spain', 'mobile'),
    'r38-nicolas': v(1830, false, 'france', 'hancock')
  };
})();
