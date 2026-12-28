/* General reference history (not from the archive's records): heads of state, and events
   matched to a person by where and when the records place them. */

/* ---------- heads of state: [from year, name]; the holder at the end of the year shown ---------- */
const list = s => s.split(';').map(x => { const [y, ...n] = x.trim().split(' '); return [+y, n.join(' ')]; });
const HEADS = {
  'Confederate States': list('1861 President Jefferson Davis'),
  'Naples': list('1759 King Ferdinand IV; 1806 King Joseph Bonaparte; 1808 King Joachim Murat; 1815 King Ferdinand IV (restored)'),
  'Two Sicilies': list('1816 King Ferdinand I; 1825 King Francis I; 1830 King Ferdinand II; 1859 King Francis II'),
  'Italy': list('1861 King Victor Emmanuel II; 1878 King Umberto I; 1900 King Victor Emmanuel III; 1946 President Enrico De Nicola; 1948 President Luigi Einaudi; 1955 President Giovanni Gronchi; 1962 President Antonio Segni; 1964 President Giuseppe Saragat; 1971 President Giovanni Leone; 1978 President Sandro Pertini; 1985 President Francesco Cossiga; 1992 President Oscar Luigi Scalfaro; 1999 President Carlo Azeglio Ciampi; 2006 President Giorgio Napolitano; 2015 President Sergio Mattarella'),
  'United States': list('1789 President George Washington; 1797 President John Adams; 1801 President Thomas Jefferson; 1809 President James Madison; 1817 President James Monroe; 1825 President John Quincy Adams; 1829 President Andrew Jackson; 1837 President Martin Van Buren; 1841 President John Tyler; 1845 President James K. Polk; 1849 President Zachary Taylor; 1850 President Millard Fillmore; 1853 President Franklin Pierce; 1857 President James Buchanan; 1861 President Abraham Lincoln; 1865 President Andrew Johnson; 1869 President Ulysses S. Grant; 1877 President Rutherford B. Hayes; 1881 President Chester A. Arthur; 1885 President Grover Cleveland; 1889 President Benjamin Harrison; 1893 President Grover Cleveland; 1897 President William McKinley; 1901 President Theodore Roosevelt; 1909 President William H. Taft; 1913 President Woodrow Wilson; 1921 President Warren G. Harding; 1923 President Calvin Coolidge; 1929 President Herbert Hoover; 1933 President Franklin D. Roosevelt; 1945 President Harry S. Truman; 1953 President Dwight D. Eisenhower; 1961 President John F. Kennedy; 1963 President Lyndon B. Johnson; 1969 President Richard Nixon; 1974 President Gerald Ford; 1977 President Jimmy Carter; 1981 President Ronald Reagan; 1989 President George H. W. Bush; 1993 President Bill Clinton; 2001 President George W. Bush; 2009 President Barack Obama; 2017 President Donald Trump; 2021 President Joe Biden; 2025 President Donald Trump'),
  'Spain': list('1788 King Charles IV; 1808 King Ferdinand VII; 1833 Queen Isabella II'),
  'Austrian Empire': list('1792 Emperor Francis I (Francis II until 1804); 1835 Emperor Ferdinand I; 1848 Emperor Franz Joseph I'),
  'Austria-Hungary': list('1848 Emperor and King Franz Joseph I; 1916 Emperor and King Charles I'),
  'Hungary': list('1920 Regent Miklós Horthy'),
  'Romania': list('1914 King Ferdinand I; 1927 King Michael I; 1930 King Carol II; 1940 King Michael I'),
  'Bavaria': list('1799 Maximilian I Joseph; 1825 King Ludwig I; 1848 King Maximilian II; 1864 King Ludwig II'),
  'Baden': list('1811 Grand Duke Charles; 1818 Grand Duke Louis I; 1830 Grand Duke Leopold; 1852 Grand Duke Frederick I'),
  'German states': list('1800 No single head of state: separate kingdoms, duchies and free cities'),
  'Germany': list('1871 Emperor Wilhelm I; 1888 Emperor Wilhelm II; 1919 President Friedrich Ebert; 1925 President Paul von Hindenburg'),
  'United Kingdom': list('1760 King George III; 1820 King George IV; 1830 King William IV; 1837 Queen Victoria; 1901 King Edward VII; 1910 King George V'),
  'Switzerland': list('1700 No single head of state: a confederation of cantons; 1848 No single head of state: a seven-member Federal Council'),
  'France': list('1799 First Consul Napoleon Bonaparte; 1804 Emperor Napoleon I; 1815 King Louis XVIII; 1824 King Charles X; 1830 King Louis-Philippe; 1848 President Louis-Napoléon Bonaparte; 1852 Emperor Napoleon III; 1871 President Adolphe Thiers; 1873 President Patrice de MacMahon; 1879 President Jules Grévy; 1887 President Sadi Carnot; 1895 President Félix Faure; 1899 President Émile Loubet'),
  'Belgium': list('1831 King Leopold I; 1865 King Leopold II; 1909 King Albert I')
};
const headOf = (n, y) => (HEADS[n] || []).filter(h => h[0] <= y).at(-1)?.[1] || 'Not recorded here';

/* ---------- events ---------- */
const AREAS = {
  naples: /Caiazzo|Piana|Piano|Sorrento|Alvignan|Ruviano|Santa Croce|Pozzillo|Cerreto|Napoli|Naples|Italy/,
  volturno: /Caiazzo|Piana|Santa Croce|Alvignan|Ruviano|Pozzillo/,
  mobile: /Mobile/, gulf: /Alabama|Florida|Mississippi|Louisiana|Jefferson Parish|New Orleans/,
  south: /Alabama|Florida|Mississippi|Louisiana|Jefferson Parish|New Orleans|Texas|Virginia|Georgia/,
  florida: /Florida/, coastms: /Mississippi|Hancock/, ct: /Connecticut|Bridgeport|Southington|Fairfield/, mi: /Michigan|Detroit|Brighton/,
  north: /Connecticut|Pennsylvania|Michigan|New York|Massachusetts|Illinois/,
  us: /Connecticut|Pennsylvania|Michigan|New York|Massachusetts|Illinois|Alabama|Florida|Mississippi|Louisiana|Jefferson Parish|New Orleans|Texas|Virginia|Washington|United States/,
  hu: /Hungary|Tét|Árpás|Egyed|Kisszek|Szatm|Mezőterem|Tiream|Egyház|Várkesző/, de: /Germany|Bavaria|Baden|Hamburg|Prussia/,
  ch: /Switzerland|Valais/, ie: /Ireland|Dublin/, fr: /France/
};
/* [from, to, area, weight 1-3, title, what it meant, men of these ages only] */
const EVENTS = [
  [1798, 1799, 'ch', 3, 'French invasion of the Valais', 'Fighting and occupation hit the upper Rhône valley hard.'],
  [1798, 1798, 'ie', 2, 'Irish Rebellion of 1798', 'A rising and harsh reprisals across parts of Ireland.'],
  [1799, 1799, 'naples', 2, 'Neapolitan Republic and counter-revolution', 'The kingdom was fought over and the old monarchy violently restored.'],
  [1806, 1815, 'naples', 2, 'French rule in Naples', 'Feudal rights were abolished, civil registration began (1809) and men were conscripted.'],
  [1803, 1815, 'fr', 2, 'Napoleonic Wars', 'Long wars with mass conscription.'],
  [1810, 1813, 'ch', 2, 'Valais annexed to France', 'French law and conscription applied.'],
  [1813, 1813, 'mobile', 2, 'United States takes Mobile from Spain', 'The town changed country.'],
  [1812, 1815, 'us', 1, 'War of 1812', 'War with Britain, with fighting and militia call-ups.'],
  [1816, 1817, 'ch', 3, 'The year without a summer and famine', 'Failed harvests brought severe hunger to Alpine villages.'],
  [1816, 1817, 'naples', 3, 'Famine and typhus', 'Bad harvests and disease swept southern Italy.'],
  [1820, 1821, 'naples', 1, 'Revolution of 1820', 'A constitutional rising, ended by Austrian occupation.'],
  [1821, 1821, 'florida', 2, 'Florida passes from Spain to the United States', 'New government, courts and land rules.'],
  [1835, 1842, 'florida', 2, 'Second Seminole War', 'A long war on the Florida frontier.'],
  [1836, 1837, 'naples', 3, 'Cholera epidemic', 'Cholera killed many thousands in the Kingdom of Naples.'],
  [1837, 1843, 'us', 1, 'Panic of 1837', 'Banks failed and a long depression followed.'],
  [1839, 1839, 'mobile', 2, 'Great fires and yellow fever in Mobile', 'Much of the town burned in a fever year.'],
  [1845, 1852, 'ie', 3, 'The Great Famine', 'Potato blight, starvation, disease and mass emigration.'],
  [1846, 1847, 'de', 2, 'Hungry years', 'Failed harvests and high food prices drove many to emigrate.'],
  [1847, 1847, 'ch', 1, 'Sonderbund War', 'A short civil war; the Valais was on the losing side.'],
  [1848, 1849, 'de', 2, 'Revolutions of 1848', 'Risings and repression across the German states.'],
  [1848, 1849, 'hu', 3, 'Hungarian Revolution and War of Independence', 'War across Hungary, ending in defeat and repression.'],
  [1848, 1849, 'naples', 1, 'Revolution of 1848', 'Risings in the Kingdom, put down by force.'],
  [1853, 1853, 'gulf', 3, 'Yellow fever epidemic', 'One of the worst outbreaks on the Gulf coast.'],
  [1860, 1860, 'volturno', 3, 'Garibaldi’s war on the Volturno', 'Fighting between Garibaldi’s forces and the royal army around Caiazzo and Capua.'],
  [1860, 1861, 'naples', 2, 'Unification of Italy', 'The Kingdom of the Two Sicilies ended and became part of Italy.'],
  [1861, 1865, 'naples', 2, 'Brigand war and new conscription', 'Armed bands, army repression, new taxes and the draft troubled the south.'],
  [1861, 1865, 'south', 3, 'American Civil War', 'War on the home front: blockade, shortages, and men called into Confederate service.'],
  [1861, 1865, 'north', 3, 'American Civil War', 'Men enlisted or were drafted, and war work and prices changed daily life.'],
  [1865, 1865, 'mobile', 3, 'Fall of Mobile and the great explosion', 'The city was occupied in April; in May an ammunition depot blew up.'],
  [1865, 1877, 'south', 2, 'Reconstruction', 'Emancipation, military government and upheaval in the South.'],
  [1873, 1879, 'us', 1, 'Panic of 1873', 'Years of unemployment and falling wages.'],
  [1873, 1873, 'hu', 2, 'Cholera and financial crash', 'A deadly epidemic year.'],
  [1884, 1884, 'naples', 2, 'Cholera in Naples', 'A severe outbreak in and around the city.'],
  [1887, 1900, 'naples', 2, 'Farm crisis and mass emigration', 'Falling crop prices and poverty sent many southern Italians abroad.'],
  [1893, 1897, 'us', 2, 'Panic of 1893', 'A deep depression with widespread job losses.'],
  [1906, 1906, 'mobile', 2, 'Hurricane of 1906', 'Severe flooding and damage in Mobile.'],
  [1914, 1918, 'hu', 3, 'First World War', 'Conscription, losses and shortages.'],
  [1917, 1918, 'us', 2, 'First World War', 'Draft registration, war industry and rationing drives.'],
  [1916, 1916, 'mobile', 1, 'Hurricane of 1916', 'Flooding and wind damage in the city.'],
  [1918, 1919, 'us', 3, 'Influenza pandemic', 'Schools and gatherings closed; many young adults died.'],
  [1929, 1939, 'us', 3, 'Great Depression', 'Unemployment, lost savings and tight household budgets.'],
  [1941, 1945, 'mobile', 3, 'Second World War: Mobile boom', 'Shipyards and war work drew crowds to the city; men were drafted.'],
  [1941, 1945, 'ct', 3, 'Second World War: Bridgeport war industry', 'Factories ran round the clock; men were drafted and goods rationed.'],
  [1941, 1945, 'mi', 3, 'Second World War: the “Arsenal of Democracy”', 'Detroit’s plants turned to war work; rationing and the draft.'],
  [1941, 1945, 'us', 2, 'Second World War', 'The draft, rationing and war work.'],
  [1943, 1943, 'mi', 1, 'Detroit race riot', 'Deadly unrest in the city.'],
  [1950, 1953, 'us', 2, 'Korean War draft', 'Men of this age could be called up.', [18, 30]],
  [1955, 1968, 'gulf', 2, 'Civil rights era and desegregation', 'Segregation was challenged and dismantled in schools and public life.'],
  [1955, 1955, 'ct', 1, 'Connecticut floods of 1955', 'Severe flooding across the state.'],
  [1964, 1973, 'us', 3, 'Vietnam War draft', 'Men of this age were subject to the draft.', [18, 26]],
  [1967, 1967, 'mi', 2, 'Detroit riot of 1967', 'Days of violence and fires that changed the city.'],
  [1969, 1969, 'coastms', 2, 'Hurricane Camille', 'Catastrophic damage on the Mississippi coast.'],
  [1979, 1979, 'mobile', 3, 'Hurricane Frederic', 'A direct hit on Mobile, with long power cuts.'],
  [2005, 2005, 'mobile', 2, 'Hurricane Katrina', 'Storm surge flooded downtown Mobile.'],
  [2005, 2005, 'coastms', 3, 'Hurricane Katrina', 'The Mississippi coast was devastated.'],
  [2008, 2009, 'us', 1, 'Great Recession', 'Job losses and a housing crash.'],
  [2020, 2022, 'us', 3, 'COVID-19 pandemic', 'Closures, remote school and work, and illness.']
];

/* points: [{y, text}] from dated, placed records. A person counts as there only if a record inside the
   event's years says so, or the records before and after both do. */
function eventsFor(person, points, now) {
  const yr = d => +String(d || '').match(/\d{4}/)?.[0] || null;
  const born = yr(person.birth?.date), died = yr(person.death?.date);
  const last = died || (person.living ? now : Math.max(0, ...points.map(p => p.y)));
  const found = [];
  for (const [s, e, area, w, title, text, men] of EVENTS) {
    if (!last || last < s || (born && born > e)) continue;
    const here = p => AREAS[area].test(p.text);
    let ok = points.some(p => p.y >= s && p.y <= e && here(p));
    if (!ok && !points.some(p => p.y >= s && p.y <= e)) {
      const before = points.filter(p => p.y < s).at(-1), after = points.find(p => p.y > e);
      ok = !!before && here(before) && (!after || here(after));
    }
    if (!ok) continue;
    const from = born ? Math.max(0, s - born) : null, to = born ? Math.min(e, last) - born : null;
    if (men && (person.sex !== 'M' || !born || to < men[0] || from > men[1])) continue;
    if (found.some(f => f.title === title || (f.s === s && f.title.split(':')[0] === title.split(':')[0]))) continue;
    found.push({ s, e, w, title, text, from, to });
  }
  return found.sort((a, b) => b.w - a.w || a.s - b.s).slice(0, 6).sort((a, b) => a.s - b.s);
}
