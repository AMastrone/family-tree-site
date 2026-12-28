/* Troop movements for the map timelapse: direct ancestors whose service is Probable or better (dashed when only Probable).
   Stops are UNIT movements where the man is dated with the unit, from research/findings/agent_war_*.json, which holds the sources and reasons.
   A man's stops end at the last date a record supports.
   stop: [year, month (null if unknown), place, lat, lon, what, kind, Wikipedia article]  kind: battle | wound | home | (move) */
const WAR = [
  { war: "1812", id: "r115-caron-francois-ladner", name: "Francois Ladner", unit: "Vellio’s company, 18th Mississippi Militia", sure: false, stops: [
    [1814, 12, "Bay St. Louis, Mississippi", 30.3088, -89.33, "Enrolled on 13 December as a private for three months in Capt. Joseph Vellio's militia company, while the British fleet was off the Gulf Coast.", "", "War of 1812"],
    [1815, 3, "Bay St. Louis, Mississippi", 30.3088, -89.33, "His three months ended on 13 March; pay $8 a month, $24 in all. The cards record him present and name no battle.", "home", "Bay St. Louis, Mississippi"]
  ] },
  { war: "civil", id: "r4-thomas-lan", name: "Thomas Langan", unit: "8th Alabama, Co. I", sure: true, stops: [
    [1861, 5, "Mobile", 30.69, -88.04, "Thomas enlists in Company I, 8th Alabama", "", "8th Alabama Infantry Regiment"],
    [1861, 6, "Richmond", 37.54, -77.43, "The 8th Alabama is mustered in at Richmond", "", "8th Alabama Infantry Regiment"],
    [1862, 5, "Williamsburg", 37.27, -76.71, "Thomas fights at Williamsburg", "battle", "Battle of Williamsburg"],
    [1862, 5, "Seven Pines", 37.52, -77.3, "Thomas fights at Seven Pines", "battle", "Battle of Seven Pines"],
    [1862, 6, "Gaines’ Mill", 37.57, -77.29, "Thomas is severely wounded at Gaines’ Mill", "wound", "Battle of Gaines' Mill"]
  ] },
  { war: "civil", id: "r36-napoleon", name: "Napoleon Caron", unit: "3rd Mississippi, Co. F", sure: false, stops: [
    [1861, 8, "Bay St. Louis", 30.31, -89.33, "The 3rd Mississippi forms at Bay St. Louis; Napoleon joins Company F", "", "3rd Mississippi Infantry Regiment"],
    [1861, 11, "Columbus", 36.76, -89.1, "The regiment is sent briefly to Columbus, Kentucky (regiment history)", "", "3rd Mississippi Infantry Regiment"],
    [1862, 4, "Pass Christian", 30.32, -89.25, "A Union raid takes the regiment’s colours from its camp (regiment history)", "battle", "3rd Mississippi Infantry Regiment"]
  ] },
  { war: "civil", id: "r89-archibald-carter", name: "Archibald Carter", unit: "31st Alabama, Co. E", sure: true, stops: [
    [1862, 4, "Talladega", 33.44, -86.11, "The 31st Alabama is organized; Archibald is captain of Company E", "", "Talladega, Alabama"],
    [1862, 6, "Cumberland Gap", 36.6, -83.67, "The regiment is in the fight at Cumberland Gap", "battle", "Cumberland Gap"],
    [1862, 8, "Tazewell", 36.45, -83.57, "The regiment fights at Tazewell, Tennessee", "battle", "Tazewell, Tennessee"],
    [1862, 12, "Chickasaw Bayou", 32.39, -90.87, "The regiment fights at Chickasaw Bayou", "battle", "Battle of Chickasaw Bayou"],
    [1863, 4, "Talladega", 33.44, -86.11, "His resignation for acute dysentery is accepted (no record says when he got home)", "home", "Talladega, Alabama"]
  ] },
  { war: "civil", id: "r107-john", name: "John N. Arends", unit: "State Artillery, Co. D", sure: false, stops: [
    [1863, null, "Mobile", 30.69, -88.04, "John N. Arends is on the rolls of the State Artillery, a Mobile unit (month unknown)", "", "Mobile, Alabama"]
  ] },
  { war: "civil", id: "r123-caton-levi", name: "Levi S. Caton", unit: "22nd Alabama, Co. H", sure: false, stops: [
    [1861, 10, "Mobile", 30.69, -88.04, "Levi enlists as a private in Company H, 22nd Alabama, on 25 October", "", "22nd Alabama Infantry Regiment"],
    [1861, 12, "Mobile", 30.69, -88.04, "He is on the company muster roll at Mobile", "", "Mobile, Alabama"],
    [1862, 4, "Shiloh", 35.14, -88.34, "The regiment fights at Shiloh with heavy loss (no card read says whether he was there)", "battle", "Battle of Shiloh"],
    [1862, 6, "Tupelo", 34.26, -88.7, "He is on a pay roll near Tupelo on 30 June", "", "Tupelo, Mississippi"],
    [1862, 10, "Knoxville", 35.96, -83.92, "A pay roll near Knoxville marks him detached by order of Colonel Deas", "", "Knoxville, Tennessee"],
    [1862, 12, "Murfreesboro", 35.88, -86.43, "The regiment fights at Stones River (no card read says whether he was there)", "battle", "Battle of Stones River"],
    [1862, 12, "Shelbyville", 35.48, -86.46, "He is on a pay roll near Shelbyville dated 31 December, the last record found", "", "Shelbyville, Tennessee"]
  ] },
  { war: "ww1", id: "r2-louis-i", name: "Louis J. Imsand Jr.", unit: "Anti-aircraft, Fort Morgan", sure: true, stops: [
    [1918, 10, "Mobile, Alabama", 30.695, -88.04, "Inducted at Mobile on 24 October.", "", "Mobile, Alabama"],
    [1918, 10, "Fort Morgan, Alabama", 30.228, -88.023, "Joined Battery B, 10th Anti-Aircraft Battalion, on the 29th.", "", "Fort Morgan (Alabama)"],
    [1918, 12, "Fort Morgan, Alabama", 30.228, -88.023, "Discharged on 7 December as a private of the 74th Battery. He never went overseas and was in no engagement.", "home", "Fort Morgan (Alabama)"]
  ] },
  { war: "ww2", id: "frank", name: "Frank J. Caron", unit: "US Army (unit not found)", sure: true, stops: [
    [1944, 3, "Fort McPherson, Atlanta, Georgia", 33.706, -84.433, "Enlisted in the Army as a private.", "", "Fort McPherson"]
  ] }
];
