/* Wikipedia article titles for countries, rulers, towns and events. General reference, not from the archive's records. */
const WIKI = {
  country: {
    'Confederate States of America': 'Confederate States of America',
    'United States of America': 'United States', 'Kingdom of Naples': 'Kingdom of Naples', 'Kingdom of the Two Sicilies': 'Kingdom of the Two Sicilies',
    'Kingdom of Italy': 'Kingdom of Italy', 'Italian Republic': 'Italy', 'Italy': 'Italy', 'Kingdom of Spain': 'Spain',
    'Austrian Empire': 'Austrian Empire', 'Habsburg Monarchy': 'Habsburg monarchy', 'Austro-Hungarian Monarchy': 'Austria-Hungary',
    'Kingdom of Hungary': 'Kingdom of Hungary', 'Kingdom of Romania': 'Kingdom of Romania', 'Romania': 'Romania',
    'Kingdom of Bavaria': 'Kingdom of Bavaria', 'Electorate of Bavaria': 'Electorate of Bavaria', 'Grand Duchy of Baden': 'Grand Duchy of Baden',
    'German states': 'German Confederation', 'German Empire': 'German Empire', 'German Reich (Weimar Republic)': 'Weimar Republic', 'German Reich': 'Nazi Germany', 'Germany': 'Germany', 'Federal Republic of Germany': 'Germany',
    'Kingdom of Great Britain': 'Kingdom of Great Britain', 'United Kingdom of Great Britain and Ireland': 'United Kingdom of Great Britain and Ireland', 'United Kingdom': 'United Kingdom',
    'Ireland': 'Ireland', 'Irish Free State': 'Irish Free State', 'Republic of Ireland': 'Republic of Ireland',
    'Swiss Confederation': 'Switzerland', 'Helvetic Republic': 'Helvetic Republic', 'Kingdom of France': 'Kingdom of France', 'French Empire': 'First French Empire', 'French Republic': 'France', 'Kingdom of Belgium': 'Belgium'
  },
  /* ruler name (without the title) within the nation, where the plain name is not the article */
  ruler: {
    'Naples/Ferdinand IV': 'Ferdinand I of the Two Sicilies', 'Two Sicilies/Ferdinand I': 'Ferdinand I of the Two Sicilies', 'Two Sicilies/Francis I': 'Francis I of the Two Sicilies', 'Two Sicilies/Ferdinand II': 'Ferdinand II of the Two Sicilies', 'Two Sicilies/Francis II': 'Francis II of the Two Sicilies',
    'Spain/Charles IV': 'Charles IV of Spain', 'Spain/Isabella II': 'Isabella II', 'Austrian Empire/Francis I': 'Francis II, Holy Roman Emperor', 'Austrian Empire/Ferdinand I': 'Ferdinand I of Austria',
    'Austria-Hungary/Charles I': 'Charles I of Austria', 'Romania/Ferdinand I': 'Ferdinand I of Romania', 'Romania/Michael I': 'Michael I of Romania', 'Romania/Carol II': 'Carol II of Romania',
    'Bavaria/Maximilian I Joseph': 'Maximilian I Joseph of Bavaria', 'Bavaria/Ludwig I': 'Ludwig I of Bavaria', 'Bavaria/Maximilian II': 'Maximilian II of Bavaria', 'Bavaria/Ludwig II': 'Ludwig II of Bavaria',
    'Baden/Charles': 'Charles, Grand Duke of Baden', 'Baden/Louis I': 'Louis I, Grand Duke of Baden', 'Baden/Leopold': 'Leopold, Grand Duke of Baden', 'Baden/Frederick I': 'Frederick I, Grand Duke of Baden',
    'Germany/Wilhelm I': 'William I, German Emperor', 'Germany/Wilhelm II': 'Wilhelm II', 'United Kingdom/Victoria': 'Queen Victoria',
    'France/Napoleon I': 'Napoleon', 'France/Charles X': 'Charles X of France', 'France/Sadi Carnot': 'Sadi Carnot (statesman)', 'France/Louis-Napoléon Bonaparte': 'Napoleon III',
    'Belgium/Leopold I': 'Leopold I of Belgium', 'Belgium/Leopold II': 'Leopold II of Belgium', 'Belgium/Albert I': 'Albert I of Belgium'
  },
  /* matched against the start of a place, then anywhere in it; specific places first */
  town: [
    ['Villa Santa Croce', 'Piana di Monte Verna'], ['Piana di Caiazzo', 'Piana di Monte Verna'], ['Alvignanello', 'Ruviano'], ['Caiazzo', 'Caiazzo'], ['Alvignano', 'Alvignano'], ['Cerreto', 'Cerreto Sannita'], ['Piano', 'Piano di Sorrento'], ['Naples', 'Naples'],
    ['Spanish Fort', 'Spanish Fort, Alabama'], ['Mobile County', 'Mobile County, Alabama'], ['Mobile', 'Mobile, Alabama'], ['Birmingham', 'Birmingham, Alabama'], ['Atmore', 'Atmore, Alabama'], ['Brewton', 'Brewton, Alabama'], ['St. Clair County', 'St. Clair County, Alabama'],
    ['Bridgeport', 'Bridgeport, Connecticut'], ['Southington', 'Southington, Connecticut'], ['Fairfield', 'Fairfield, Connecticut'],
    ['Detroit', 'Detroit'], ['Brownstown', 'Brownstown Charter Township, Michigan'], ['Brighton', 'Brighton, Michigan'],
    ['Springdale', 'Springdale, Pennsylvania'], ['Allegheny County', 'Allegheny County, Pennsylvania'], ['Washington, D.C.', 'Washington, D.C.'], ['Chicago', 'Chicago'], ['New York', 'New York City'], ['Springfield', 'Springfield, Massachusetts'], ['Boston', 'Boston'], ['Randolph County', 'Randolph County, Illinois'],
    ['New Orleans', 'New Orleans'], ['Bay St. Louis', 'Bay St. Louis, Mississippi'], ['Gulfport', 'Gulfport, Mississippi'], ['Hancock County', 'Hancock County, Mississippi'], ['Dallas', 'Dallas'], ['Palo Pinto', 'Palo Pinto County, Texas'],
    ['Mezőterem', 'Tiream'], ['Tét', 'Tét'], ['Árpás', 'Árpás'], ['Sobor', 'Sobor, Hungary'], ['Várkesző', 'Várkesző'], ['Münster', 'Münster-Geschinen'], ['Brig', 'Brig, Switzerland'], ['Dublin', 'Dublin'], ['Antwerp', 'Antwerp']
  ],
  event: {
    'French invasion of the Valais': 'French invasion of Switzerland', 'Irish Rebellion of 1798': 'Irish Rebellion of 1798', 'Neapolitan Republic and counter-revolution': 'Parthenopean Republic',
    'French rule in Naples': 'Kingdom of Naples (Napoleonic)', 'Napoleonic Wars': 'Napoleonic Wars', 'Valais annexed to France': 'Simplon (department)', 'United States takes Mobile from Spain': 'West Florida', 'War of 1812': 'War of 1812',
    'The year without a summer and famine': 'Year Without a Summer', 'Famine and typhus': 'Year Without a Summer', 'Revolution of 1820': 'Revolutions of 1820', 'Florida passes from Spain to the United States': 'Adams–Onís Treaty', 'Second Seminole War': 'Second Seminole War',
    'Cholera epidemic': '1826–1837 cholera pandemic', 'Panic of 1837': 'Panic of 1837', 'Great fires and yellow fever in Mobile': 'History of Mobile, Alabama', 'The Great Famine': 'Great Famine (Ireland)', 'Hungry years': 'European Potato Failure', 'Sonderbund War': 'Sonderbund War',
    'Revolutions of 1848': 'German revolutions of 1848–1849', 'Hungarian Revolution and War of Independence': 'Hungarian Revolution of 1848', 'Revolution of 1848': 'Sicilian revolution of 1848', 'Yellow fever epidemic': 'Yellow fever',
    'Garibaldi’s war on the Volturno': 'Battle of Volturno', 'Unification of Italy': 'Unification of Italy', 'Brigand war and new conscription': 'Brigandage in Southern Italy after 1861', 'American Civil War': 'American Civil War',
    'Fall of Mobile and the great explosion': 'Mobile magazine explosion', 'Reconstruction': 'Reconstruction era', 'Panic of 1873': 'Panic of 1873', 'Cholera and financial crash': 'Panic of 1873', 'Cholera in Naples': '1881–1896 cholera pandemic',
    'Farm crisis and mass emigration': 'Italian diaspora', 'Panic of 1893': 'Panic of 1893', 'Hurricane of 1906': '1906 Mississippi hurricane', 'First World War': 'World War I', 'Hurricane of 1916': '1916 Gulf Coast hurricane', 'Influenza pandemic': 'Spanish flu', 'Great Depression': 'Great Depression',
    'Second World War: Mobile boom': 'History of Mobile, Alabama', 'Second World War: Bridgeport war industry': 'United States home front during World War II', 'Second World War: the “Arsenal of Democracy”': 'Arsenal of Democracy', 'Second World War': 'World War II',
    'Detroit race riot': '1943 Detroit race riot', 'Korean War draft': 'Korean War', 'Civil rights era and desegregation': 'Civil rights movement', 'Connecticut floods of 1955': 'Flood of 1955 (Connecticut)', 'Vietnam War draft': 'Draft evasion in the Vietnam War', 'Detroit riot of 1967': '1967 Detroit riot',
    'Hurricane Camille': 'Hurricane Camille', 'Hurricane Frederic': 'Hurricane Frederic', 'Hurricane Katrina': 'Hurricane Katrina', 'Great Recession': 'Great Recession', 'COVID-19 pandemic': 'COVID-19 pandemic'
  }
};
const wikiA = (title, text) => title ? `<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}" target="_blank" rel="noopener noreferrer">${text}</a>` : text;
const wikiTown = place => (WIKI.town.find(t => String(place).startsWith(t[0])) || WIKI.town.find(t => String(place).includes(t[0])))?.[1];
function wikiRuler(nation, label) {
  if (/^No single/.test(label) || label === 'Not recorded here') return '';
  const name = label.replace(/^(Emperor and King|King|Queen|President|Emperor|Grand Duke|Regent|First Consul) /, '').replace(/ \(.*?\)$/, '');
  return WIKI.ruler[`${nation}/${name}`] || name;
}
