/* Civil War movements for the map timelapse. These are REGIMENT movements, general history rather than the archive's records:
   3rd Mississippi from https://en.wikipedia.org/wiki/3rd_Mississippi_Infantry_Regiment (dates of individual battles added from general knowledge);
   8th Alabama: https://en.wikipedia.org/wiki/8th_Alabama_Infantry_Regiment gives only its muster at Richmond and surrender at Appomattox,
   so the battles between are from general knowledge, apart from Williamsburg, Seven Pines and Gaines' Mill, which Thomas's company list names.
   31st Alabama: Talladega, Cumberland Gap and Tazewell from the regimental sketch at https://militaryhistoryonline.com/Genealogy/Regiment/Alabama/0/2044
   (a user-contributed page); Chickasaw Bayou from a search summary of the National Park Service page. Archibald's rank and resignation are from the officer card.
   A man's stops end when he stops fighting, with a 'home' stop.
   stop: [year, month, place, lat, lon, what, kind, article]  kind: battle | wound | home | (move) */
const WAR = [
  { id: 'r4-thomas-lan', name: 'Thomas Langan', unit: '8th Alabama, Co. I', sure: true, stops: [
    [1861, 5, 'Mobile', 30.69, -88.04, 'Thomas enlists at Mobile in the 8th Alabama'],
    [1861, 6, 'Richmond', 37.54, -77.43, 'The 8th Alabama is mustered in at Richmond'],
    [1862, 4, 'Yorktown', 37.24, -76.51, 'The regiment holds the lines at Yorktown'],
    [1862, 5, 'Williamsburg', 37.27, -76.71, 'Thomas fights at Williamsburg', 'battle', "Battle of Williamsburg"],
    [1862, 5, 'Seven Pines', 37.52, -77.3, 'Thomas fights at Seven Pines', 'battle', "Battle of Seven Pines"],
    [1862, 6, 'Gaines’ Mill', 37.57, -77.29, 'Thomas is severely wounded at Gaines’ Mill', 'wound', "Battle of Gaines' Mill"],
    [1862, 7, 'Mobile', 30.69, -88.04, 'Badly wounded, Thomas leaves the fighting for home (no record says when Thomas got back to Mobile)', 'home']
  ] },
  { id: 'r36-napoleon', name: 'Napoleon Caron', unit: '3rd Mississippi (probable)', sure: false, stops: [
    [1861, 8, 'Bay St. Louis', 30.31, -89.33, 'The 3rd Mississippi forms at Bay St. Louis; a service-record index lists Napoleon, 20, in it'],
    [1861, 11, 'Columbus', 36.76, -89.1, 'Sent briefly to Columbus, Kentucky'],
    [1862, 4, 'Pass Christian', 30.32, -89.25, 'Back on the Gulf coast; Union raiders take the regiment’s colours', 'battle', "3rd Mississippi Infantry Regiment"],
    [1862, 5, 'Vicksburg', 32.35, -90.88, 'Sent to defend Vicksburg'],
    [1863, 5, 'Champion Hill', 32.33, -90.55, 'The regiment fights at Champion Hill', 'battle', "Battle of Champion Hill"],
    [1864, 2, 'Meridian', 32.36, -88.7, 'Opposing Sherman’s Meridian campaign', 'battle', "Meridian campaign"],
    [1864, 5, 'New Hope Church', 33.95, -84.79, 'Atlanta campaign: New Hope Church', 'battle', "Battle of New Hope Church"],
    [1864, 6, 'New Orleans', 29.95, -90.07, 'Napoleon leaves the army: a Nicolas Caron marries here on 6 June (the leaving is inferred from that)', 'home']
  ] },
  { id: 'r89-archibald-carter', name: 'Archibald Carter', unit: '31st Alabama, Co. E', sure: true, stops: [
    [1862, 4, 'Talladega', 33.44, -86.11, 'The 31st Alabama is organized at Talladega; Archibald is captain of Company E'],
    [1862, 6, 'Cumberland Gap', 36.6, -83.67, 'The regiment fights at Cumberland Gap', 'battle', "Cumberland Gap"],
    [1862, 8, 'Tazewell', 36.45, -83.57, 'The regiment fights at Tazewell, Tennessee', 'battle', "Tazewell, Tennessee"],
    [1862, 12, 'Chickasaw Bayou', 32.39, -90.87, 'The regiment fights at Chickasaw Bayou, near Vicksburg', 'battle', "Battle of Chickasaw Bayou"],
    [1863, 4, 'Talladega', 33.44, -86.11, 'Archibald’s resignation for acute dysentery is accepted on 27 April (no record says when Archibald got home)', 'home']
  ] }
];
