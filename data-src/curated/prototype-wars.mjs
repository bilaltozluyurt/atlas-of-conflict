// Prototipten (wars-in-the-world/data/wars.js) aynen alınan 133 savaş — özet, kayıp ve önemli olaylar buradan gelir.
// Comprehensive Historical Wars Dataset (1500 - 2026)
// Coordinates use standard WGS84 decimal degrees (lat: -90..90, lon: -180..180)
// for direct linear Equirectangular (Plate Carrée) projection.

export const MIN_YEAR = 1500;
export const MAX_YEAR = 2026;

export const WAR_TYPES = {
  global: {
    label: 'Global / Coalition',
    color: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.45)',
    short: 'Global'
  },
  interstate: {
    label: 'Interstate War',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.42)',
    short: 'Interstate'
  },
  civil: {
    label: 'Civil / Internal',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.40)',
    short: 'Civil'
  },
  colonial: {
    label: 'Colonial / Independence',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.40)',
    short: 'Colonial'
  }
};

export const HISTORICAL_ERAS = [
  { start: 1500, end: 1617, name: 'Early Modern Empires & Gunpowder Age', note: 'Ottoman, Habsburg, Mughal, Ming, and early Iberian colonial expansion reshaped global power.' },
  { start: 1618, end: 1699, name: 'Wars of Religion & Dynastic Consolidation', note: 'The Thirty Years\' War, Ming-Qing transition, and maritime rivalries transformed Europe and Asia.' },
  { start: 1700, end: 1788, name: 'Imperial Competition & Enlightenment Conflicts', note: 'Globalized colonial wars spanned Europe, the Americas, and India simultaneously.' },
  { start: 1789, end: 1815, name: 'Age of Revolution & Napoleonic Wars', note: 'Mass conscription and ideological warfare engulfed Europe, Haiti, and the Americas.' },
  { start: 1816, end: 1870, name: 'Nationalism, Unification & Industrial Warfare', note: 'Latin American independence, the Taiping Rebellion, and the U.S. Civil War marked industrial-scale conflict.' },
  { start: 1871, end: 1913, name: 'High Imperialism & Scramble for Africa', note: 'Colonial campaigns across Africa and Asia preceded the alliance tensions of Europe.' },
  { start: 1914, end: 1918, name: 'World War I (The Great War)', note: 'Industrialized trench warfare and collapsing empires mobilized every major world power.' },
  { start: 1919, end: 1938, name: 'Interwar Upheaval & Rising Extremism', note: 'Revolutions, civil wars in Russia, China, and Spain, and imperial expansion set the stage for global war.' },
  { start: 1939, end: 1945, name: 'World War II', note: 'The deadliest conflict in human history raged across Europe, the Pacific, North Africa, and Asia.' },
  { start: 1946, end: 1991, name: 'Cold War & Decolonization', note: 'Superpower rivalry fueled proxy conflicts and wars of independence across Asia, Africa, and Latin America.' },
  { start: 1992, end: 2000, name: 'Post-Cold War Transitions', note: 'The breakup of Yugoslavia and regional crises in Africa and the Caucasus reshaped the post-Soviet order.' },
  { start: 2001, end: 2026, name: '21st Century Asymmetric & Great-Power Conflicts', note: 'Counterinsurgency wars, Arab Spring civil conflicts, and renewed high-intensity interstate warfare.' }
];

export const ERA_BOOKMARKS = [
  { year: 1521, label: '1521' },
  { year: 1618, label: '1618' },
  { year: 1756, label: '1756' },
  { year: 1776, label: '1776' },
  { year: 1812, label: '1812' },
  { year: 1861, label: '1861' },
  { year: 1914, label: '1914' },
  { year: 1942, label: '1942' },
  { year: 1968, label: '1968' },
  { year: 1991, label: '1991' },
  { year: 2022, label: '2022' },
  { year: 2026, label: '2026' }
];

export const WARS = [
  // ======================== 1500s ========================
  {
    id: 'italian-wars',
    name: 'Italian Wars',
    startYear: 1494,
    endYear: 1559,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 43.8,
    lon: 11.2,
    radiusKm: 650,
    belligerents: ['Kingdom of France & Allies', 'Habsburg Spain, Holy Roman Empire & Papal States'],
    casualties: '300,000–400,000',
    summary: 'A prolonged series of dynastic wars fought primarily on the Italian peninsula that established Habsburg dominance in Europe and revolutionized gunpowder tactics.',
    keyEvents: [
      { year: 1525, text: 'Battle of Pavia: Spanish-Imperial forces capture King Francis I of France.' },
      { year: 1527, text: 'Sack of Rome by mutinous Imperial troops shocks Renaissance Europe.' },
      { year: 1559, text: 'Peace of Cateau-Cambrésis concludes six decades of conflict.' }
    ]
  },
  {
    id: 'sengoku-period',
    name: 'Sengoku Period (Warring States of Japan)',
    startYear: 1467,
    endYear: 1615,
    type: 'civil',
    scale: 3,
    region: 'East Asia',
    lat: 35.4,
    lon: 136.7,
    radiusKm: 700,
    belligerents: ['Rival Daimyo Clans (Oda, Toyotomi, Tokugawa, Takeda, Uesugi)', 'Shogunate & Regional Factions'],
    casualties: '1,000,000+',
    summary: 'Over a century of near-constant feudal civil war in Japan culminating in national unification under the Tokugawa Shogunate.',
    keyEvents: [
      { year: 1560, text: 'Battle of Okehazama launches Oda Nobunaga\'s rise.' },
      { year: 1575, text: 'Battle of Nagashino showcases volley fire with matchlock arquebuses.' },
      { year: 1600, text: 'Battle of Sekigahara secures Tokugawa Ieyasu\'s supremacy.' },
      { year: 1615, text: 'Siege of Osaka ends the Toyotomi line and concludes the Sengoku era.' }
    ]
  },
  {
    id: 'ottoman-safavid-1514',
    name: 'Ottoman–Safavid War (1514–1555)',
    startYear: 1514,
    endYear: 1555,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 38.5,
    lon: 44.3,
    radiusKm: 900,
    belligerents: ['Ottoman Empire', 'Safavid Persia'],
    casualties: '200,000+',
    summary: 'Imperial and sectarian struggle for eastern Anatolia, Mesopotamia, and the Caucasus between the Sunni Ottoman and Shia Safavid empires.',
    keyEvents: [
      { year: 1514, text: 'Battle of Chaldiran: Ottoman artillery decisively defeats Safavid cavalry.' },
      { year: 1534, text: 'Suleiman the Magnificent captures Baghdad.' },
      { year: 1555, text: 'Peace of Amasya establishes formal borders for two decades.' }
    ]
  },
  {
    id: 'spanish-conquest-aztec',
    name: 'Spanish Conquest of the Aztec Empire',
    startYear: 1519,
    endYear: 1521,
    type: 'colonial',
    scale: 3,
    region: 'Americas',
    lat: 19.43,
    lon: -99.13,
    radiusKm: 550,
    belligerents: ['Spanish Empire & Indigenous Allies (Tlaxcala)', 'Aztec Triple Alliance (Mexica)'],
    casualties: '240,000+ (plus epidemic toll)',
    summary: 'Hernán Cortés and tens of thousands of indigenous allies besieged and toppled Tenochtitlan, establishing New Spain.',
    keyEvents: [
      { year: 1519, text: 'Cortés marches inland and enters Tenochtitlan.' },
      { year: 1520, text: 'La Noche Triste: Mexica forces drive the Spanish out of the capital.' },
      { year: 1521, text: 'Fall of Tenochtitlan after an 80-day siege.' }
    ]
  },
  {
    id: 'ottoman-habsburg-wars',
    name: 'Ottoman–Habsburg Wars (Early Phase)',
    startYear: 1526,
    endYear: 1568,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 47.5,
    lon: 19.0,
    radiusKm: 850,
    theaters: [
      { name: 'Hungary & Vienna', lat: 47.5, lon: 19.0 },
      { name: 'Mediterranean Sea', lat: 36.0, lon: 14.5 }
    ],
    belligerents: ['Ottoman Empire', 'Habsburg Monarchy, Hungary & Holy Roman Empire'],
    casualties: '350,000+',
    summary: 'Expansion of Ottoman rule deep into Central Europe following the collapse of medieval Hungary and the first Siege of Vienna.',
    keyEvents: [
      { year: 1526, text: 'Battle of Mohács shatters the Kingdom of Hungary.' },
      { year: 1529, text: 'First Ottoman Siege of Vienna repulsed.' },
      { year: 1566, text: 'Siege of Szigetvár; death of Suleiman the Magnificent.' }
    ]
  },
  {
    id: 'mughal-conquest-india',
    name: 'Mughal Conquest of Northern India',
    startYear: 1526,
    endYear: 1556,
    type: 'interstate',
    scale: 3,
    region: 'South Asia',
    lat: 29.4,
    lon: 77.0,
    radiusKm: 900,
    belligerents: ['Mughal Empire (Babur, Humayun, Akbar)', 'Delhi Sultanate, Rajput Confederacy & Sur Empire'],
    casualties: '150,000+',
    summary: 'Babur\'s victory at Panipat founded the Mughal Empire, later consolidated by Akbar after decades of warfare across the Indo-Gangetic plain.',
    keyEvents: [
      { year: 1526, text: 'First Battle of Panipat introduces field artillery to northern India.' },
      { year: 1540, text: 'Sher Shah Suri briefly expels Humayun from Delhi.' },
      { year: 1556, text: 'Second Battle of Panipat restores Mughal supremacy under Akbar.' }
    ]
  },
  {
    id: 'ethiopian-adal-war',
    name: 'Ethiopian–Adal War',
    startYear: 1529,
    endYear: 1543,
    type: 'interstate',
    scale: 2,
    region: 'Africa',
    lat: 9.3,
    lon: 41.2,
    radiusKm: 700,
    belligerents: ['Ethiopian Empire & Portugal', 'Adal Sultanate & Ottoman Empire'],
    casualties: '100,000+',
    summary: 'Devastating Horn of Africa conflict led by Imam Ahmad ibn Ibrahim al-Ghazi that drew both Portuguese and Ottoman expeditions.',
    keyEvents: [
      { year: 1529, text: 'Battle of Shimbra Kure opens Adal\'s conquest of the Ethiopian highlands.' },
      { year: 1543, text: 'Battle of Wayna Daga ends Adal dominance with Portuguese musketeer support.' }
    ]
  },
  {
    id: 'spanish-conquest-inca',
    name: 'Spanish Conquest of the Inca Empire',
    startYear: 1532,
    endYear: 1572,
    type: 'colonial',
    scale: 3,
    region: 'Americas',
    lat: -13.53,
    lon: -71.97,
    radiusKm: 1100,
    belligerents: ['Spanish Empire & Andean Allies', 'Inca Empire & Neo-Inca State'],
    casualties: '200,000+ (plus epidemics)',
    summary: 'Following an Inca civil war, Francisco Pizarro captured Emperor Atahualpa at Cajamarca and subdued the Andean empire over forty years of resistance.',
    keyEvents: [
      { year: 1532, text: 'Capture of Atahualpa at Cajamarca.' },
      { year: 1536, text: 'Manco Inca leads massive siege of Cusco.' },
      { year: 1572, text: 'Capture of Vilcabamba ends the Neo-Inca resistance.' }
    ]
  },
  {
    id: 'livonian-war',
    name: 'Livonian War',
    startYear: 1558,
    endYear: 1583,
    type: 'interstate',
    scale: 2,
    region: 'Europe',
    lat: 57.5,
    lon: 25.5,
    radiusKm: 750,
    belligerents: ['Tsardom of Russia (Ivan the Terrible)', 'Poland–Lithuania, Sweden & Denmark–Norway'],
    casualties: '150,000+',
    summary: 'Ivan IV\'s bid for Baltic sea access triggered a multi-power coalition that broke Livonia and checked Russian westward expansion.',
    keyEvents: [
      { year: 1558, text: 'Russian armies invade Livonia and take Narva.' },
      { year: 1569, text: 'Union of Lublin creates the Polish–Lithuanian Commonwealth.' },
      { year: 1582, text: 'Truce of Jam Zapolski ends Russian-Polish hostilities.' }
    ]
  },
  {
    id: 'french-wars-of-religion',
    name: 'French Wars of Religion',
    startYear: 1562,
    endYear: 1598,
    type: 'civil',
    scale: 3,
    region: 'Europe',
    lat: 47.2,
    lon: 2.2,
    radiusKm: 700,
    belligerents: ['French Catholics (Catholic League & Spain)', 'French Protestants (Huguenots & England)'],
    casualties: '2,000,000–4,000,000',
    summary: 'Eight successive civil wars between French Catholics and Huguenots that devastated France until Henry IV issued the Edict of Nantes.',
    keyEvents: [
      { year: 1572, text: 'St. Bartholomew\'s Day Massacre kills thousands of Huguenots across France.' },
      { year: 1589, text: 'Henry of Navarre ascends as Henry IV.' },
      { year: 1598, text: 'Edict of Nantes grants religious toleration to Protestants.' }
    ]
  },
  {
    id: 'eighty-years-war',
    name: 'Eighty Years\' War (Dutch War of Independence)',
    startYear: 1568,
    endYear: 1648,
    type: 'colonial',
    scale: 3,
    region: 'Europe',
    lat: 52.1,
    lon: 5.1,
    radiusKm: 500,
    theaters: [
      { name: 'Low Countries', lat: 52.1, lon: 5.1 },
      { name: 'Dutch East Indies / Brazil', lat: -6.2, lon: 106.8 }
    ],
    belligerents: ['Dutch Republic', 'Spanish Empire'],
    casualties: '400,000+',
    summary: 'The Dutch revolt against Habsburg Spain forged the independent Dutch Republic and spilled into global maritime warfare.',
    keyEvents: [
      { year: 1579, text: 'Union of Utrecht unites the northern Dutch provinces.' },
      { year: 1609, text: 'Twelve Years\' Truce pauses European fighting.' },
      { year: 1648, text: 'Peace of Münster formally recognizes Dutch independence.' }
    ]
  },
  {
    id: 'anglo-spanish-war-1585',
    name: 'Anglo–Spanish War (1585–1604)',
    startYear: 1585,
    endYear: 1604,
    type: 'interstate',
    scale: 2,
    region: 'Europe',
    lat: 49.8,
    lon: -4.2,
    radiusKm: 900,
    theaters: [
      { name: 'English Channel', lat: 50.2, lon: -2.0 },
      { name: 'Caribbean', lat: 18.0, lon: -72.0 }
    ],
    belligerents: ['Kingdom of England & Dutch Republic', 'Spanish Empire'],
    casualties: '100,000+',
    summary: 'Naval and colonial war highlighted by the defeat of the Spanish Armada in 1588 and privateering across the Atlantic.',
    keyEvents: [
      { year: 1588, text: 'Defeat of the Spanish Armada in the English Channel.' },
      { year: 1604, text: 'Treaty of London restores peace on favorable terms.' }
    ]
  },
  {
    id: 'imjin-war',
    name: 'Imjin War (Japanese Invasions of Korea)',
    startYear: 1592,
    endYear: 1598,
    type: 'interstate',
    scale: 3,
    region: 'East Asia',
    lat: 36.5,
    lon: 127.8,
    radiusKm: 750,
    belligerents: ['Joseon Korea & Ming China', 'Toyotomi Japan'],
    casualties: '1,000,000+',
    summary: 'Toyotomi Hideyoshi launched massive invasions of Korea aiming to conquer Ming China, famously checked at sea by Admiral Yi Sun-sin.',
    keyEvents: [
      { year: 1592, text: 'Japanese troops seize Seoul; Admiral Yi wins Battle of Hansan Island.' },
      { year: 1593, text: 'Ming-Joseon counteroffensive recaptures Pyongyang.' },
      { year: 1598, text: 'Battle of Noryang seals Japanese withdrawal after Hideyoshi\'s death.' }
    ]
  },
  {
    id: 'long-turkish-war',
    name: 'Long Turkish War',
    startYear: 1593,
    endYear: 1606,
    type: 'interstate',
    scale: 2,
    region: 'Europe',
    lat: 46.8,
    lon: 20.5,
    radiusKm: 700,
    belligerents: ['Habsburg Monarchy, Transylvania & Wallachia', 'Ottoman Empire'],
    casualties: '150,000+',
    summary: 'Thirteen-year Danubian frontier war between the Habsburgs and Ottomans ending in strategic stalemate at the Peace of Zsitvatorok.',
    keyEvents: [
      { year: 1596, text: 'Battle of Keresztes ends in a costly Ottoman tactical victory.' },
      { year: 1606, text: 'Peace of Zsitvatorok recognizes Habsburg Emperor as Ottoman equal.' }
    ]
  },
  {
    id: 'time-of-troubles',
    name: 'Russian Time of Troubles & Polish–Muscovite War',
    startYear: 1604,
    endYear: 1618,
    type: 'civil',
    scale: 3,
    region: 'Europe',
    lat: 55.75,
    lon: 37.6,
    radiusKm: 1000,
    belligerents: ['Tsardom of Russia', 'Polish–Lithuanian Commonwealth, Sweden & Rebel Pretenders'],
    casualties: '1,000,000+ (including famine)',
    summary: 'Dynastic collapse, peasant uprisings, and foreign invasions ended with the election of Mikhail Romanov as Tsar.',
    keyEvents: [
      { year: 1610, text: 'Polish troops occupy Moscow.' },
      { year: 1612, text: 'Minin and Pozharsky\'s militia liberates Moscow.' },
      { year: 1613, text: 'Romanov dynasty established.' }
    ]
  },

  // ======================== 1600s ========================
  {
    id: 'thirty-years-war',
    name: 'Thirty Years\' War',
    startYear: 1618,
    endYear: 1648,
    type: 'global',
    scale: 4,
    region: 'Europe',
    lat: 50.5,
    lon: 11.5,
    radiusKm: 1100,
    theaters: [
      { name: 'Bohemia & Germany', lat: 50.1, lon: 14.4 },
      { name: 'Rhineland & Low Countries', lat: 50.9, lon: 6.9 },
      { name: 'Northern Italy', lat: 45.4, lon: 10.8 }
    ],
    belligerents: ['Protestant Union, Sweden, France & Dutch Republic', 'Holy Roman Empire, Catholic League & Spain'],
    casualties: '4,500,000–8,000,000',
    summary: 'Begun as a religious conflict in Bohemia, it expanded into a continental war that devastated Central Europe and birthed the Westphalian state system.',
    keyEvents: [
      { year: 1618, text: 'Defenestration of Prague sparks the Bohemian Revolt.' },
      { year: 1631, text: 'Sack of Magdeburg; Swedish victory at Breitenfeld.' },
      { year: 1632, text: 'Battle of Lützen; King Gustavus Adolphus killed in action.' },
      { year: 1635, text: 'Catholic France enters openly against Habsburg Spain and Austria.' },
      { year: 1648, text: 'Peace of Westphalia reshapes European sovereignty.' }
    ]
  },
  {
    id: 'ming-qing-transition',
    name: 'Transition from Ming to Qing',
    startYear: 1618,
    endYear: 1683,
    type: 'civil',
    scale: 4,
    region: 'East Asia',
    lat: 35.8,
    lon: 115.0,
    radiusKm: 1500,
    theaters: [
      { name: 'Manchuria & Beijing', lat: 40.5, lon: 118.0 },
      { name: 'Yangtze & Southern Ming', lat: 31.2, lon: 118.8 },
      { name: 'Taiwan', lat: 23.5, lon: 120.5 }
    ],
    belligerents: ['Manchu Qing Dynasty', 'Ming Dynasty, Shun Rebels & Southern Ming'],
    casualties: '25,000,000 (war, famine & plague)',
    summary: 'One of the deadliest dynastic transitions in history as Manchu forces conquered China after peasant rebellions toppled the Ming capital.',
    keyEvents: [
      { year: 1618, text: 'Nurhaci proclaims the Seven Grievances against Ming China.' },
      { year: 1644, text: 'Rebels seize Beijing; Qing armies cross Shanhai Pass and take the capital.' },
      { year: 1662, text: 'Koxinga expels Dutch from Taiwan as Southern Ming bastion.' },
      { year: 1683, text: 'Qing forces capture Taiwan, completing the conquest.' }
    ]
  },
  {
    id: 'wars-of-three-kingdoms',
    name: 'English Civil War & Wars of the Three Kingdoms',
    startYear: 1639,
    endYear: 1653,
    type: 'civil',
    scale: 3,
    region: 'Europe',
    lat: 52.8,
    lon: -1.8,
    radiusKm: 550,
    belligerents: ['Parliamentarians (New Model Army)', 'Royalists (Charles I), Scottish & Irish Confederates'],
    casualties: '600,000–850,000',
    summary: 'Constitutional and religious wars across England, Scotland, and Ireland resulting in the execution of King Charles I and Cromwell\'s Commonwealth.',
    keyEvents: [
      { year: 1642, text: 'English Civil War erupts at Edgehill.' },
      { year: 1645, text: 'Battle of Naseby breaks the Royalist field army.' },
      { year: 1649, text: 'Execution of Charles I; Cromwell invades Ireland.' }
    ]
  },
  {
    id: 'deluge-northern-war',
    name: 'Second Northern War (The Deluge)',
    startYear: 1655,
    endYear: 1660,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 52.2,
    lon: 20.5,
    radiusKm: 900,
    belligerents: ['Swedish Empire & Brandenburg', 'Polish–Lithuanian Commonwealth, Russia, Denmark & Austria'],
    casualties: '2,000,000–3,000,000',
    summary: 'Swedish and Russian invasions devastated the Polish–Lithuanian Commonwealth, permanently ending its golden age.',
    keyEvents: [
      { year: 1655, text: 'Swedish armies overrun Warsaw and Kraków.' },
      { year: 1660, text: 'Treaty of Oliva restores peace across the Baltic.' }
    ]
  },
  {
    id: 'mughal-maratha-wars',
    name: 'Mughal–Maratha Wars (Deccan Wars)',
    startYear: 1680,
    endYear: 1707,
    type: 'interstate',
    scale: 3,
    region: 'South Asia',
    lat: 18.5,
    lon: 75.5,
    radiusKm: 950,
    belligerents: ['Mughal Empire (Aurangzeb)', 'Maratha Empire'],
    casualties: '4,600,000+ (including famine)',
    summary: 'Emperor Aurangzeb\'s 27-year campaign to crush the Marathas exhausted Mughal finances and accelerated the empire\'s fragmentation.',
    keyEvents: [
      { year: 1680, text: 'Aurangzeb launches massive southern offensive into the Deccan.' },
      { year: 1689, text: 'Execution of Sambhaji galvanizes Maratha guerrilla resistance.' },
      { year: 1707, text: 'Death of Aurangzeb leaves Marathas dominant in central India.' }
    ]
  },
  {
    id: 'great-turkish-war',
    name: 'Great Turkish War (War of the Holy League)',
    startYear: 1683,
    endYear: 1699,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 45.8,
    lon: 19.5,
    radiusKm: 950,
    belligerents: ['Holy League (Habsburgs, Poland, Venice, Russia)', 'Ottoman Empire'],
    casualties: '400,000+',
    summary: 'After the decisive 1683 relief of Vienna, the Holy League pushed Ottoman rule out of Hungary and Transylvania.',
    keyEvents: [
      { year: 1683, text: 'Battle of Vienna: Jan III Sobieski\'s cavalry charge lifts the Ottoman siege.' },
      { year: 1697, text: 'Prince Eugene of Savoy wins the Battle of Zenta.' },
      { year: 1699, text: 'Treaty of Karlowitz marks the turning point of Ottoman territorial retreat in Europe.' }
    ]
  },
  {
    id: 'nine-years-war',
    name: 'Nine Years\' War (War of the Grand Alliance)',
    startYear: 1688,
    endYear: 1697,
    type: 'global',
    scale: 3,
    region: 'Europe',
    lat: 49.5,
    lon: 5.5,
    radiusKm: 800,
    theaters: [
      { name: 'Western Europe', lat: 49.5, lon: 5.5 },
      { name: 'North America (King William\'s War)', lat: 45.5, lon: -73.5 }
    ],
    belligerents: ['Grand Alliance (England, Dutch Republic, Austria, Spain)', 'Kingdom of France (Louis XIV)'],
    casualties: '680,000+',
    summary: 'Coalition war to check Louis XIV\'s expansion across the Rhine, accompanied by colonial fighting in North America and India.',
    keyEvents: [
      { year: 1690, text: 'Battle of the Boyne secures William III\'s control of Ireland.' },
      { year: 1697, text: 'Treaty of Ryswick curbs French expansion.' }
    ]
  },

  // ======================== 1700s ========================
  {
    id: 'great-northern-war',
    name: 'Great Northern War',
    startYear: 1700,
    endYear: 1721,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 58.0,
    lon: 29.0,
    radiusKm: 1100,
    belligerents: ['Tsardom of Russia (Peter the Great), Denmark & Poland', 'Swedish Empire (Charles XII)'],
    casualties: '350,000+',
    summary: 'Russia displaced Sweden as the preeminent Baltic power and emerged as a major European empire.',
    keyEvents: [
      { year: 1700, text: 'Charles XII stuns Russia at the Battle of Narva.' },
      { year: 1709, text: 'Battle of Poltava destroys the Swedish field army in Ukraine.' },
      { year: 1721, text: 'Treaty of Nystad makes Peter the Great Emperor of Russia.' }
    ]
  },
  {
    id: 'spanish-succession',
    name: 'War of the Spanish Succession',
    startYear: 1701,
    endYear: 1714,
    type: 'global',
    scale: 4,
    region: 'Europe',
    lat: 48.0,
    lon: 7.0,
    radiusKm: 1200,
    theaters: [
      { name: 'Low Countries & Germany', lat: 50.6, lon: 5.0 },
      { name: 'Spain', lat: 40.4, lon: -3.7 },
      { name: 'North America (Queen Anne\'s War)', lat: 44.6, lon: -63.6 }
    ],
    belligerents: ['Grand Alliance (Britain, Austria, Dutch Republic)', 'France & Bourbon Spain'],
    casualties: '700,000–1,200,000',
    summary: 'A proto-world war sparked by the death of the childless Spanish Habsburg king, balancing European dynasties and expanding British maritime power.',
    keyEvents: [
      { year: 1704, text: 'Battle of Blenheim saves Vienna; Britain captures Gibraltar.' },
      { year: 1713, text: 'Peace of Utrecht reshapes European balance of power.' }
    ]
  },
  {
    id: 'dzungar-qing-wars',
    name: 'Dzungar–Qing Wars',
    startYear: 1687,
    endYear: 1758,
    type: 'interstate',
    scale: 3,
    region: 'Asia',
    lat: 44.5,
    lon: 87.5,
    radiusKm: 1300,
    belligerents: ['Qing Dynasty', 'Dzungar Khanate'],
    casualties: '500,000+ (incl. Dzungar population collapse)',
    summary: 'Seven-decade struggle for Inner Asia that brought Xinjiang, Mongolia, and Tibet firmly under Qing imperial control.',
    keyEvents: [
      { year: 1696, text: 'Kangxi Emperor defeats Galdan at the Battle of Jao Modo.' },
      { year: 1720, text: 'Qing expedition expels Dzungar forces from Lhasa, Tibet.' },
      { year: 1757, text: 'Qianlong Emperor conquers Dzungaria.' }
    ]
  },
  {
    id: 'nadir-shah-campaigns',
    name: 'Campaigns of Nader Shah',
    startYear: 1730,
    endYear: 1747,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 33.0,
    lon: 58.0,
    radiusKm: 1300,
    theaters: [
      { name: 'Persia & Mesopotamia', lat: 33.3, lon: 48.0 },
      { name: 'Northern India (Delhi)', lat: 28.6, lon: 77.2 }
    ],
    belligerents: ['Afsharid Persia', 'Ottoman Empire, Mughal Empire & Hotak Dynasty'],
    casualties: '300,000+',
    summary: 'Persian conqueror Nader Shah rebuilt Iranian military power, defeated the Ottomans, and sacked Mughal Delhi in 1739.',
    keyEvents: [
      { year: 1736, text: 'Nader Shah crowned ruler of Persia.' },
      { year: 1739, text: 'Battle of Karnal and sack of Delhi shatter Mughal prestige.' }
    ]
  },
  {
    id: 'austrian-succession',
    name: 'War of the Austrian Succession',
    startYear: 1740,
    endYear: 1748,
    type: 'global',
    scale: 3,
    region: 'Europe',
    lat: 50.0,
    lon: 14.5,
    radiusKm: 1000,
    theaters: [
      { name: 'Silesia & Central Europe', lat: 51.1, lon: 17.0 },
      { name: 'India (First Carnatic War)', lat: 13.0, lon: 80.2 }
    ],
    belligerents: ['Prussia, France, Spain & Bavaria', 'Habsburg Austria, Great Britain & Dutch Republic'],
    casualties: '450,000+',
    summary: 'Frederick the Great seized Silesia from Maria Theresa, elevating Prussia to great-power rank while Anglo-French rivalries intensified overseas.',
    keyEvents: [
      { year: 1740, text: 'Prussia invades Silesia.' },
      { year: 1745, text: 'Battle of Fontenoy; Jacobite rising in Scotland.' },
      { year: 1748, text: 'Treaty of Aix-la-Chapelle leaves Prussia holding Silesia.' }
    ]
  },
  {
    id: 'seven-years-war',
    name: 'Seven Years\' War',
    startYear: 1756,
    endYear: 1763,
    type: 'global',
    scale: 4,
    region: 'Global',
    lat: 51.2,
    lon: 13.5,
    radiusKm: 1200,
    theaters: [
      { name: 'Central Europe', lat: 51.2, lon: 13.5 },
      { name: 'North America (French & Indian War)', lat: 44.5, lon: -74.0 },
      { name: 'Bengal & Carnatic (India)', lat: 23.8, lon: 88.3 },
      { name: 'Caribbean & West Africa', lat: 15.0, lon: -61.0 }
    ],
    belligerents: ['Great Britain, Prussia & Hanover', 'France, Austria, Russia, Spain & Sweden'],
    casualties: '868,000–1,400,000',
    summary: 'Widely considered the first true global war, fought across five continents and establishing British colonial supremacy in North America and India.',
    keyEvents: [
      { year: 1757, text: 'Battle of Plassey establishes British dominance in Bengal; Battle of Rossbach.' },
      { year: 1759, text: 'Battle of the Plains of Abraham secures Quebec for Britain.' },
      { year: 1763, text: 'Treaty of Paris ends French colonial rule in mainland North America.' }
    ]
  },
  {
    id: 'anglo-mysore-wars',
    name: 'Anglo–Mysore Wars',
    startYear: 1767,
    endYear: 1799,
    type: 'colonial',
    scale: 2,
    region: 'South Asia',
    lat: 12.3,
    lon: 76.6,
    radiusKm: 600,
    belligerents: ['Kingdom of Mysore (Hyder Ali & Tipu Sultan)', 'British East India Company, Marathas & Hyderabad'],
    casualties: '150,000+',
    summary: 'Four wars in southern India famed for Mysore\'s pioneering iron-cased Congreve-precursor rockets, ending with the fall of Tipu Sultan at Seringapatam.',
    keyEvents: [
      { year: 1780, text: 'Battle of Pollilur: Mysorean rockets rout a British column.' },
      { year: 1799, text: 'Siege of Seringapatam; death of Tipu Sultan cements British supremacy in southern India.' }
    ]
  },
  {
    id: 'russo-turkish-1787',
    name: 'Russo–Turkish & Austro–Turkish War (1787–1792)',
    startYear: 1787,
    endYear: 1792,
    type: 'interstate',
    scale: 2,
    region: 'Europe',
    lat: 45.3,
    lon: 28.8,
    radiusKm: 700,
    belligerents: ['Russian Empire & Habsburg Austria', 'Ottoman Empire'],
    casualties: '200,000+',
    summary: 'Ottoman bid to reclaim Crimea defeated by General Alexander Suvorov, confirming Russian rule over the northern Black Sea.',
    keyEvents: [
      { year: 1790, text: 'Suvorov storms the Danube fortress of Izmail.' },
      { year: 1792, text: 'Treaty of Jassy solidifies Russian control of Crimea and Odesa coast.' }
    ]
  },
  {
    id: 'russo-turkish-1768',
    name: 'Russo–Turkish War (1768–1774)',
    startYear: 1768,
    endYear: 1774,
    type: 'interstate',
    scale: 2,
    region: 'Europe',
    lat: 45.2,
    lon: 30.5,
    radiusKm: 900,
    belligerents: ['Russian Empire (Catherine the Great)', 'Ottoman Empire & Crimean Khanate'],
    casualties: '200,000+',
    summary: 'Russia gained Black Sea coastline and ended Ottoman suzerainty over Crimea via the Treaty of Küçük Kaynarca.',
    keyEvents: [
      { year: 1770, text: 'Russian fleet destroys Ottoman navy at the Battle of Chesma.' },
      { year: 1774, text: 'Treaty of Küçük Kaynarca grants Russia Black Sea naval access.' }
    ]
  },
  {
    id: 'american-revolutionary-war',
    name: 'American Revolutionary War',
    startYear: 1775,
    endYear: 1783,
    type: 'colonial',
    scale: 3,
    region: 'Americas',
    lat: 39.95,
    lon: -75.16,
    radiusKm: 1000,
    theaters: [
      { name: 'Thirteen Colonies', lat: 39.95, lon: -75.16 },
      { name: 'Caribbean & Gibraltar', lat: 16.0, lon: -61.5 }
    ],
    belligerents: ['United States, France, Spain & Dutch Republic', 'Kingdom of Great Britain & Loyalists'],
    casualties: '70,000–100,000',
    summary: 'Thirteen British colonies fought for and won independence with decisive French military and naval intervention, founding the United States.',
    keyEvents: [
      { year: 1775, text: 'Battles of Lexington and Concord open hostilities.' },
      { year: 1776, text: 'Declaration of Independence adopted in Philadelphia.' },
      { year: 1777, text: 'Victory at Saratoga brings France into the war.' },
      { year: 1781, text: 'Siege of Yorktown forces British surrender.' },
      { year: 1783, text: 'Treaty of Paris recognizes U.S. independence.' }
    ]
  },
  {
    id: 'tupac-amaru-rebellion',
    name: 'Rebellion of Túpac Amaru II',
    startYear: 1780,
    endYear: 1783,
    type: 'colonial',
    scale: 2,
    region: 'Americas',
    lat: -14.5,
    lon: -71.2,
    radiusKm: 750,
    belligerents: ['Indigenous Andean Rebels', 'Spanish Viceroyalty of Peru'],
    casualties: '100,000+',
    summary: 'Massive indigenous uprising across the Peruvian and Bolivian Andes against Spanish colonial taxation and forced labor.',
    keyEvents: [
      { year: 1780, text: 'Túpac Amaru II launches revolt near Cusco.' },
      { year: 1781, text: 'Siege of La Paz led by Túpac Katari.' }
    ]
  },
  {
    id: 'haitian-revolution',
    name: 'Haitian Revolution',
    startYear: 1791,
    endYear: 1804,
    type: 'colonial',
    scale: 3,
    region: 'Americas',
    lat: 19.0,
    lon: -72.3,
    radiusKm: 400,
    belligerents: ['Haitian Revolutionaries (Toussaint Louverture, Dessalines)', 'France, Britain & Spain'],
    casualties: '250,000–350,000',
    summary: 'The only successful large-scale slave revolution in history abolished slavery in Saint-Domingue and established the independent republic of Haiti.',
    keyEvents: [
      { year: 1791, text: 'Enslaved Africans rise up in northern Saint-Domingue.' },
      { year: 1802, text: 'Napoleon sends expedition to reimpose slavery.' },
      { year: 1804, text: 'Haiti declares independence as the first Black republic.' }
    ]
  },
  {
    id: 'french-revolutionary-wars',
    name: 'French Revolutionary Wars',
    startYear: 1792,
    endYear: 1802,
    type: 'global',
    scale: 4,
    region: 'Europe',
    lat: 48.8,
    lon: 5.5,
    radiusKm: 1200,
    theaters: [
      { name: 'Western Europe & Italy', lat: 47.0, lon: 7.5 },
      { name: 'Egypt & Levant', lat: 30.0, lon: 31.2 }
    ],
    belligerents: ['French First Republic', 'First & Second Coalitions (Austria, Prussia, Britain, Russia)'],
    casualties: '1,000,000+',
    summary: 'Ideological wars triggered by the French Revolution introduced mass conscription and carried Napoleon Bonaparte to power.',
    keyEvents: [
      { year: 1792, text: 'Battle of Valmy saves the French Republic.' },
      { year: 1796, text: 'Napoleon\'s brilliant Italian campaign.' },
      { year: 1798, text: 'French expedition to Egypt; Battle of the Nile.' },
      { year: 1800, text: 'Battle of Marengo consolidates Napoleon\'s rule.' }
    ]
  },
  {
    id: 'white-lotus-rebellion',
    name: 'White Lotus Rebellion',
    startYear: 1794,
    endYear: 1804,
    type: 'civil',
    scale: 3,
    region: 'East Asia',
    lat: 32.0,
    lon: 109.5,
    radiusKm: 900,
    belligerents: ['Qing Dynasty', 'White Lotus Millenarian Rebels'],
    casualties: '100,000+',
    summary: 'A decade-long anti-tax and religious insurgency in central China that drained Qing treasuries and exposed imperial military decay.',
    keyEvents: [
      { year: 1796, text: 'Rebellion spreads across Hubei, Sichuan, and Shaanxi.' },
      { year: 1804, text: 'Qing militias finally suppress rebel remnants.' }
    ]
  },

  // ======================== 1800s ========================
  {
    id: 'napoleonic-wars',
    name: 'Napoleonic Wars',
    startYear: 1803,
    endYear: 1815,
    type: 'global',
    scale: 4,
    region: 'Europe',
    lat: 50.0,
    lon: 12.0,
    radiusKm: 1600,
    theaters: [
      { name: 'Central Europe', lat: 51.3, lon: 12.4 },
      { name: 'Iberian Peninsula', lat: 40.4, lon: -4.0 },
      { name: 'Russia (1812)', lat: 55.5, lon: 36.0 },
      { name: 'Atlantic & Waterloo', lat: 50.68, lon: 4.4 }
    ],
    belligerents: ['First French Empire & Client States', 'Coalitions (Britain, Russia, Austria, Prussia, Spain)'],
    casualties: '3,500,000–6,000,000',
    summary: 'Napoleon Bonaparte\'s campaigns remade European law, borders, and nationalism before catastrophic defeat in Russia and Waterloo.',
    keyEvents: [
      { year: 1805, text: 'Battle of Trafalgar confirms British naval mastery; Napoleon triumphs at Austerlitz.' },
      { year: 1808, text: 'Peninsular War begins in Spain and Portugal.' },
      { year: 1812, text: 'French invasion of Russia ends in disastrous winter retreat.' },
      { year: 1813, text: 'Battle of Leipzig (Battle of Nations) breaks French rule in Germany.' },
      { year: 1815, text: 'Battle of Waterloo ends Napoleon\'s Hundred Days.' }
    ]
  },
  {
    id: 'fulani-jihad',
    name: 'Fulani War (Sokoto Caliphate Founding)',
    startYear: 1804,
    endYear: 1808,
    type: 'civil',
    scale: 2,
    region: 'Africa',
    lat: 12.8,
    lon: 6.2,
    radiusKm: 750,
    belligerents: ['Fulani Reformists (Usman dan Fodio)', 'Hausa City-States'],
    casualties: '50,000+',
    summary: 'Islamic reformist revolution in northern Nigeria that united the Hausa kingdoms into the powerful Sokoto Caliphate.',
    keyEvents: [
      { year: 1804, text: 'Usman dan Fodio declares jihad against Gobir.' },
      { year: 1808, text: 'Fall of Alkalawa cements the Sokoto Caliphate.' }
    ]
  },
  {
    id: 'spanish-american-independence',
    name: 'Spanish American Wars of Independence',
    startYear: 1808,
    endYear: 1826,
    type: 'colonial',
    scale: 4,
    region: 'Americas',
    lat: 4.5,
    lon: -74.0,
    radiusKm: 2200,
    theaters: [
      { name: 'Mexico & New Spain', lat: 20.5, lon: -100.5 },
      { name: 'Gran Colombia & Venezuela', lat: 7.0, lon: -71.0 },
      { name: 'Andes, Chile & Río de la Plata', lat: -15.0, lon: -72.0 }
    ],
    belligerents: ['Latin American Patriots (Bolívar, San Martín, Hidalgo)', 'Spanish Empire & Royalists'],
    casualties: '600,000–1,000,000',
    summary: 'Continental liberation campaigns across Mexico, Central, and South America ended three centuries of Spanish colonial rule.',
    keyEvents: [
      { year: 1810, text: 'Grito de Dolores in Mexico; juntas formed in Buenos Aires, Caracas, and Bogotá.' },
      { year: 1817, text: 'San Martín crosses the Andes to liberate Chile.' },
      { year: 1819, text: 'Simón Bolívar wins Battle of Boyacá.' },
      { year: 1821, text: 'Mexican independence achieved; Battle of Carabobo.' },
      { year: 1824, text: 'Battle of Ayacucho ends Spanish military power in South America.' }
    ]
  },
  {
    id: 'war-of-1812',
    name: 'War of 1812',
    startYear: 1812,
    endYear: 1815,
    type: 'interstate',
    scale: 2,
    region: 'Americas',
    lat: 42.9,
    lon: -79.0,
    radiusKm: 1000,
    theaters: [
      { name: 'Great Lakes & Canada', lat: 43.2, lon: -79.5 },
      { name: 'Chesapeake & New Orleans', lat: 30.0, lon: -90.0 }
    ],
    belligerents: ['United States', 'British Empire, Canada & Tecumseh\'s Confederacy'],
    casualties: '35,000+',
    summary: 'Fought over maritime impressment, trade restrictions, and frontier expansion; cemented U.S.–Canadian borders and ended major indigenous alliances east of the Mississippi.',
    keyEvents: [
      { year: 1813, text: 'Battle of Lake Erie and death of Tecumseh.' },
      { year: 1814, text: 'British burn Washington, D.C.; Treaty of Ghent signed.' },
      { year: 1815, text: 'Andrew Jackson wins Battle of New Orleans.' }
    ]
  },
  {
    id: 'mfecane-zulu-wars',
    name: 'Mfecane & Rise of the Zulu Kingdom',
    startYear: 1815,
    endYear: 1840,
    type: 'interstate',
    scale: 3,
    region: 'Africa',
    lat: -28.5,
    lon: 31.2,
    radiusKm: 1100,
    belligerents: ['Zulu Kingdom (Shaka Zulu)', 'Ndwandwe, Neighboring Nguni/Sotho States & Voortrekkers'],
    casualties: '1,000,000–2,000,000 (war & displacement)',
    summary: 'Military revolution under Shaka Zulu triggered widespread state-building, warfare, and migration across southern Africa.',
    keyEvents: [
      { year: 1818, text: 'Battle of Gqokli Hill establishes Zulu tactical dominance.' },
      { year: 1838, text: 'Battle of Blood River between Zulu and Voortrekker forces.' }
    ]
  },
  {
    id: 'caucasian-war',
    name: 'Caucasian War',
    startYear: 1817,
    endYear: 1864,
    type: 'colonial',
    scale: 3,
    region: 'Europe',
    lat: 43.3,
    lon: 44.5,
    radiusKm: 650,
    belligerents: ['Russian Empire', 'Caucasian Imamate (Imam Shamil) & Circassia'],
    casualties: '600,000–1,000,000 (incl. Circassian expulsion)',
    summary: 'Half-century Russian imperial conquest of the North Caucasus against fierce Chechen, Dagestani, and Circassian resistance.',
    keyEvents: [
      { year: 1834, text: 'Imam Shamil becomes leader of the Caucasian Imamate.' },
      { year: 1859, text: 'Capture of Shamil ends eastern Caucasus resistance.' },
      { year: 1864, text: 'Conquest of Circassia concludes the war.' }
    ]
  },
  {
    id: 'greek-war-of-independence',
    name: 'Greek War of Independence',
    startYear: 1821,
    endYear: 1829,
    type: 'colonial',
    scale: 2,
    region: 'Europe',
    lat: 37.9,
    lon: 23.7,
    radiusKm: 550,
    belligerents: ['Greek Revolutionaries (backed by Britain, France, Russia)', 'Ottoman Empire & Egypt'],
    casualties: '150,000+',
    summary: 'Successful Greek revolution against Ottoman rule, aided decisively by European intervention at the naval Battle of Navarino.',
    keyEvents: [
      { year: 1821, text: 'Uprising begins across the Peloponnese.' },
      { year: 1827, text: 'Allied fleet destroys Ottoman-Egyptian navy at Navarino.' },
      { year: 1829, text: 'Treaty of Adrianople secures Greek independence.' }
    ]
  },
  {
    id: 'french-conquest-algeria',
    name: 'French Conquest of Algeria',
    startYear: 1830,
    endYear: 1857,
    type: 'colonial',
    scale: 3,
    region: 'Africa',
    lat: 35.8,
    lon: 2.5,
    radiusKm: 850,
    belligerents: ['Kingdom / Empire of France', 'Regency of Algiers & Emir Abdelkader'],
    casualties: '500,000–1,000,000',
    summary: 'Protracted French colonial invasion of Algeria met by stiff resistance under Emir Abdelkader before full pacification of Kabylia.',
    keyEvents: [
      { year: 1830, text: 'French forces land at Sidi Ferruch and capture Algiers.' },
      { year: 1847, text: 'Surrender of Emir Abdelkader.' }
    ]
  },
  {
    id: 'first-opium-war',
    name: 'First Opium War',
    startYear: 1839,
    endYear: 1842,
    type: 'colonial',
    scale: 2,
    region: 'East Asia',
    lat: 23.1,
    lon: 113.3,
    radiusKm: 850,
    belligerents: ['British Empire', 'Qing China'],
    casualties: '20,000+',
    summary: 'Triggered by Qing efforts to halt British opium trafficking, steam-powered Royal Navy gunboats forced the Treaty of Nanking and the cession of Hong Kong.',
    keyEvents: [
      { year: 1839, text: 'Lin Zexu destroys confiscated opium at Humen.' },
      { year: 1842, text: 'Treaty of Nanking opens treaty ports and cedes Hong Kong.' }
    ]
  },
  {
    id: 'mexican-american-war',
    name: 'Mexican–American War',
    startYear: 1846,
    endYear: 1848,
    type: 'interstate',
    scale: 2,
    region: 'Americas',
    lat: 25.6,
    lon: -100.3,
    radiusKm: 1300,
    theaters: [
      { name: 'Northern Mexico & Veracruz', lat: 22.0, lon: -99.5 },
      { name: 'California & Southwest', lat: 34.0, lon: -117.5 }
    ],
    belligerents: ['United States', 'Mexico'],
    casualties: '38,000+',
    summary: 'Following the annexation of Texas, U.S. armies occupied Mexico City and acquired California and the American Southwest under the Treaty of Guadalupe Hidalgo.',
    keyEvents: [
      { year: 1846, text: 'U.S. declares war after Rio Grande clashes.' },
      { year: 1847, text: 'Winfield Scott captures Veracruz and Mexico City.' },
      { year: 1848, text: 'Treaty of Guadalupe Hidalgo redraws North America.' }
    ]
  },
  {
    id: 'revolutions-1848',
    name: 'Revolutions of 1848 & First Italian War of Independence',
    startYear: 1848,
    endYear: 1849,
    type: 'civil',
    scale: 3,
    region: 'Europe',
    lat: 47.5,
    lon: 16.5,
    radiusKm: 1000,
    theaters: [
      { name: 'Hungary & Austria', lat: 47.5, lon: 19.0 },
      { name: 'Northern Italy', lat: 45.4, lon: 9.2 },
      { name: 'France & Germany', lat: 49.0, lon: 6.0 }
    ],
    belligerents: ['Liberal & Nationalist Revolutionaries', 'Austrian Empire, Russia & Conservative Monarchies'],
    casualties: '150,000+',
    summary: 'The "Springtime of Nations" sparked simultaneous democratic and nationalist uprisings across Europe, culminating in the Hungarian War of Independence.',
    keyEvents: [
      { year: 1848, text: 'Barricades rise in Paris, Vienna, Berlin, Milan, and Budapest.' },
      { year: 1849, text: 'Austro-Russian intervention crushes the Hungarian Republic.' }
    ]
  },
  {
    id: 'taiping-rebellion',
    name: 'Taiping Rebellion',
    startYear: 1850,
    endYear: 1864,
    type: 'civil',
    scale: 4,
    region: 'East Asia',
    lat: 30.5,
    lon: 117.5,
    radiusKm: 1300,
    belligerents: ['Qing Dynasty (with Western support)', 'Taiping Heavenly Kingdom (Hong Xiuquan)'],
    casualties: '20,000,000–30,000,000',
    summary: 'The bloodiest civil war in human history raged across southern and central China as a millenarian movement nearly toppled the Qing Empire.',
    keyEvents: [
      { year: 1851, text: 'Jintian Uprising proclaims the Taiping Heavenly Kingdom.' },
      { year: 1853, text: 'Taiping rebels capture Nanjing as their Heavenly Capital.' },
      { year: 1864, text: 'Qing Xiang Army storms Nanjing, ending the rebellion.' }
    ]
  },
  {
    id: 'crimean-war',
    name: 'Crimean War',
    startYear: 1853,
    endYear: 1856,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 44.6,
    lon: 33.5,
    radiusKm: 750,
    belligerents: ['Ottoman Empire, Britain, France & Sardinia', 'Russian Empire'],
    casualties: '500,000–750,000',
    summary: 'Western powers intervened to halt Russian expansion into Ottoman lands, introducing modern trench warfare, railways, telegraphy, and war photography.',
    keyEvents: [
      { year: 1854, text: 'Siege of Sevastopol begins; Charge of the Light Brigade at Balaclava.' },
      { year: 1855, text: 'Fall of Sevastopol.' },
      { year: 1856, text: 'Treaty of Paris neutralizes the Black Sea.' }
    ]
  },
  {
    id: 'indian-rebellion-1857',
    name: 'Indian Rebellion of 1857',
    startYear: 1857,
    endYear: 1858,
    type: 'colonial',
    scale: 3,
    region: 'South Asia',
    lat: 26.8,
    lon: 80.9,
    radiusKm: 850,
    belligerents: ['Indian Sepoys, Regional Rulers & Rebels', 'British East India Company'],
    casualties: '800,000+ (including reprisals & famine)',
    summary: 'Widespread uprising across northern India ended East India Company rule and placed India directly under the British Crown (the British Raj).',
    keyEvents: [
      { year: 1857, text: 'Mutiny erupts at Meerut; Delhi and Lucknow besieged.' },
      { year: 1858, text: 'British Crown assumes direct governance of India.' }
    ]
  },
  {
    id: 'american-civil-war',
    name: 'American Civil War',
    startYear: 1861,
    endYear: 1865,
    type: 'civil',
    scale: 4,
    region: 'Americas',
    lat: 37.5,
    lon: -79.0,
    radiusKm: 1300,
    theaters: [
      { name: 'Eastern Theater (Virginia/PA)', lat: 38.5, lon: -77.5 },
      { name: 'Western Theater (Mississippi/GA)', lat: 33.5, lon: -87.0 }
    ],
    belligerents: ['United States of America (Union)', 'Confederate States of America'],
    casualties: '620,000–750,000',
    summary: 'Industrial civil war fought over the preservation of the Union and the abolition of slavery, pioneering ironclads, repeating rifles, and total war.',
    keyEvents: [
      { year: 1861, text: 'Confederate attack on Fort Sumter starts the war.' },
      { year: 1862, text: 'Battle of Antietam precedes the Emancipation Proclamation.' },
      { year: 1863, text: 'Turning-point Union victories at Gettysburg and Vicksburg.' },
      { year: 1865, text: 'Lee surrenders at Appomattox; 13th Amendment abolishes slavery.' }
    ]
  },
  {
    id: 'paraguayan-war',
    name: 'Paraguayan War (War of the Triple Alliance)',
    startYear: 1864,
    endYear: 1870,
    type: 'interstate',
    scale: 3,
    region: 'Americas',
    lat: -25.3,
    lon: -57.6,
    radiusKm: 750,
    belligerents: ['Brazil, Argentina & Uruguay', 'Paraguay'],
    casualties: '400,000+ (devastating Paraguayan population)',
    summary: 'South America\'s deadliest interstate war pitted Paraguay against Brazil, Argentina, and Uruguay, catastrophic for Paraguay\'s demographics.',
    keyEvents: [
      { year: 1865, text: 'Triple Alliance formed; Battle of Riachuelo.' },
      { year: 1869, text: 'Allied forces occupy Asunción.' },
      { year: 1870, text: 'Death of President Solano López ends the war.' }
    ]
  },
  {
    id: 'boshin-war',
    name: 'Boshin War (Meiji Restoration)',
    startYear: 1868,
    endYear: 1869,
    type: 'civil',
    scale: 2,
    region: 'East Asia',
    lat: 37.5,
    lon: 139.9,
    radiusKm: 600,
    belligerents: ['Imperial Court (Satsuma–Chōshū Alliance)', 'Tokugawa Shogunate Loyalists'],
    casualties: '12,000+',
    summary: 'Brief civil war that toppled the Tokugawa Shogunate and launched Japan\'s rapid Meiji modernization.',
    keyEvents: [
      { year: 1868, text: 'Battle of Toba–Fushimi and surrender of Edo (Tokyo).' },
      { year: 1869, text: 'Battle of Hakodate ends Republic of Ezo resistance.' }
    ]
  },
  {
    id: 'franco-prussian-war',
    name: 'Franco–Prussian War',
    startYear: 1870,
    endYear: 1871,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 49.1,
    lon: 5.5,
    radiusKm: 600,
    belligerents: ['North German Confederation & South German States', 'Second French Empire / Third Republic'],
    casualties: '185,000+',
    summary: 'Prussia\'s swift victory over France unified the German Empire at Versailles and sowed the revanchist tensions that fueled World War I.',
    keyEvents: [
      { year: 1870, text: 'Battle of Sedan captures Emperor Napoleon III.' },
      { year: 1871, text: 'Proclamation of the German Empire; Treaty of Frankfurt cedes Alsace-Lorraine.' }
    ]
  },
  {
    id: 'aceh-war',
    name: 'Aceh War',
    startYear: 1873,
    endYear: 1904,
    type: 'colonial',
    scale: 2,
    region: 'Southeast Asia',
    lat: 5.5,
    lon: 95.3,
    radiusKm: 450,
    belligerents: ['Dutch East Indies', 'Sultanate of Aceh'],
    casualties: '100,000+',
    summary: 'Protracted guerrilla war in northern Sumatra as the Sultanate of Aceh fiercely resisted Dutch colonial annexation.',
    keyEvents: [
      { year: 1873, text: 'Dutch expeditions invade Aceh.' },
      { year: 1903, text: 'Sultan Muhammad Daud Syah surrenders, though guerrilla warfare lingers.' }
    ]
  },
  {
    id: 'russo-turkish-1877',
    name: 'Russo–Turkish War (1877–1878)',
    startYear: 1877,
    endYear: 1878,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 43.4,
    lon: 24.6,
    radiusKm: 750,
    belligerents: ['Russian Empire, Romania, Serbia & Montenegro', 'Ottoman Empire'],
    casualties: '250,000+',
    summary: 'Russian victory in the Balkans secured formal independence for Romania, Serbia, and Montenegro and created an autonomous Bulgaria.',
    keyEvents: [
      { year: 1877, text: 'Siege of Plevna and defense of Shipka Pass.' },
      { year: 1878, text: 'Congress of Berlin redraws the Balkan map.' }
    ]
  },
  {
    id: 'anglo-zulu-war',
    name: 'Anglo–Zulu War',
    startYear: 1879,
    endYear: 1879,
    type: 'colonial',
    scale: 2,
    region: 'Africa',
    lat: -28.35,
    lon: 30.65,
    radiusKm: 400,
    belligerents: ['British Empire', 'Zulu Kingdom'],
    casualties: '10,000+',
    summary: 'British invasion of Zululand remembered for the stunning Zulu triumph at Isandlwana and the British defense at Rorke\'s Drift before Ulundi.',
    keyEvents: [
      { year: 1879, text: 'Battles of Isandlwana, Rorke\'s Drift, and Ulundi.' }
    ]
  },
  {
    id: 'war-of-the-pacific',
    name: 'War of the Pacific',
    startYear: 1879,
    endYear: 1884,
    type: 'interstate',
    scale: 2,
    region: 'Americas',
    lat: -20.2,
    lon: -70.1,
    radiusKm: 900,
    belligerents: ['Chile', 'Peru & Bolivia'],
    casualties: '35,000+',
    summary: 'Resource war over nitrate-rich Atacama deserts that expanded Chile northward and left Bolivia landlocked.',
    keyEvents: [
      { year: 1879, text: 'Naval Battles of Iquique and Angamos.' },
      { year: 1881, text: 'Chilean troops occupy Lima.' }
    ]
  },
  {
    id: 'mahdist-war',
    name: 'Mahdist War',
    startYear: 1881,
    endYear: 1899,
    type: 'colonial',
    scale: 3,
    region: 'Africa',
    lat: 15.6,
    lon: 32.5,
    radiusKm: 900,
    belligerents: ['Mahdist Sudan', 'Egypt, British Empire & Allies'],
    casualties: '300,000+ (war & famine)',
    summary: 'Islamic nationalist movement led by Muhammad Ahmad (the Mahdi) drove Anglo-Egyptian forces from Khartoum before Kitchener\'s 1898 reconquest.',
    keyEvents: [
      { year: 1885, text: 'Fall of Khartoum and death of General Charles Gordon.' },
      { year: 1898, text: 'Battle of Omdurman sees Maxim guns shatter the Mahdist army.' }
    ]
  },
  {
    id: 'first-sino-japanese-war',
    name: 'First Sino–Japanese War',
    startYear: 1894,
    endYear: 1895,
    type: 'interstate',
    scale: 3,
    region: 'East Asia',
    lat: 39.0,
    lon: 124.5,
    radiusKm: 850,
    belligerents: ['Empire of Japan', 'Qing China'],
    casualties: '50,000+',
    summary: 'Modernized Meiji Japan swiftly defeated Qing China for dominance over Korea and acquired Taiwan, signaling a tectonic shift in East Asian power.',
    keyEvents: [
      { year: 1894, text: 'Battle of the Yalu River establishes Japanese naval superiority.' },
      { year: 1895, text: 'Treaty of Shimonoseki cedes Taiwan and ends Chinese suzerainty over Korea.' }
    ]
  },
  {
    id: 'first-italo-ethiopian-war',
    name: 'First Italo–Ethiopian War',
    startYear: 1895,
    endYear: 1896,
    type: 'colonial',
    scale: 2,
    region: 'Africa',
    lat: 14.17,
    lon: 38.9,
    radiusKm: 500,
    belligerents: ['Ethiopian Empire (Menelik II)', 'Kingdom of Italy'],
    casualties: '20,000+',
    summary: 'Emperor Menelik II decisively defeated Italy at Adwa, preserving Ethiopian sovereignty during the Scramble for Africa.',
    keyEvents: [
      { year: 1896, text: 'Battle of Adwa becomes a landmark victory against European colonialism.' }
    ]
  },
  {
    id: 'spanish-american-war',
    name: 'Spanish–American & Philippine–American Wars',
    startYear: 1898,
    endYear: 1902,
    type: 'colonial',
    scale: 3,
    region: 'Global',
    lat: 14.6,
    lon: 121.0,
    radiusKm: 900,
    theaters: [
      { name: 'Cuba & Puerto Rico', lat: 20.0, lon: -75.8 },
      { name: 'Philippines', lat: 14.6, lon: 121.0 }
    ],
    belligerents: ['United States', 'Spanish Empire (1898); First Philippine Republic (1899–1902)'],
    casualties: '250,000+ (incl. Philippine civilian toll)',
    summary: 'Ended Spain\'s overseas empire and established the United States as a Pacific and Caribbean imperial power.',
    keyEvents: [
      { year: 1898, text: 'Battle of Manila Bay and San Juan Hill; Spain cedes Philippines, Puerto Rico, and Guam.' },
      { year: 1899, text: 'Philippine–American War erupts against U.S. annexation.' }
    ]
  },
  {
    id: 'second-boer-war',
    name: 'Second Boer War',
    startYear: 1899,
    endYear: 1902,
    type: 'colonial',
    scale: 2,
    region: 'Africa',
    lat: -28.0,
    lon: 26.5,
    radiusKm: 800,
    belligerents: ['British Empire', 'South African Republic (Transvaal) & Orange Free State'],
    casualties: '75,000+',
    summary: 'Bitter colonial war over South African goldfields and sovereignty, marked by Boer commando tactics and British scorched-earth camps.',
    keyEvents: [
      { year: 1900, text: 'Relief of Mafeking; British occupy Pretoria; guerrilla phase begins.' },
      { year: 1902, text: 'Treaty of Vereeniging brings Boer republics under British rule.' }
    ]
  },
  {
    id: 'boxer-rebellion',
    name: 'Boxer Rebellion',
    startYear: 1899,
    endYear: 1901,
    type: 'colonial',
    scale: 2,
    region: 'East Asia',
    lat: 39.9,
    lon: 116.4,
    radiusKm: 650,
    belligerents: ['Eight-Nation Alliance', 'Boxer Movement & Qing China'],
    casualties: '100,000+',
    summary: 'Anti-foreign, anti-colonial uprising in northern China crushed by an eight-nation international expeditionary force.',
    keyEvents: [
      { year: 1900, text: '55-day Siege of the International Legations in Beijing.' },
      { year: 1901, text: 'Boxer Protocol imposes heavy indemnities on Qing China.' }
    ]
  },

  // ======================== 1900 - 1945 ========================
  {
    id: 'russo-japanese-war',
    name: 'Russo–Japanese War',
    startYear: 1904,
    endYear: 1905,
    type: 'interstate',
    scale: 3,
    region: 'East Asia',
    lat: 41.8,
    lon: 123.4,
    radiusKm: 950,
    theaters: [
      { name: 'Manchuria & Port Arthur', lat: 39.0, lon: 121.3 },
      { name: 'Tsushima Strait', lat: 34.4, lon: 129.8 }
    ],
    belligerents: ['Empire of Japan', 'Russian Empire'],
    casualties: '150,000+',
    summary: 'Japan defeated Imperial Russia on land and sea, the first modern defeat of a major European power by an Asian nation, sparking Russia\'s 1905 Revolution.',
    keyEvents: [
      { year: 1904, text: 'Surprise attack on Port Arthur opens hostilities.' },
      { year: 1905, text: 'Battle of Mukden and annihilation of Russia\'s Baltic Fleet at Tsushima.' }
    ]
  },
  {
    id: 'mexican-revolution',
    name: 'Mexican Revolution',
    startYear: 1910,
    endYear: 1920,
    type: 'civil',
    scale: 3,
    region: 'Americas',
    lat: 22.0,
    lon: -102.0,
    radiusKm: 1100,
    belligerents: ['Constitutionalists, Zapatistas & Villistas', 'Porfirian & Huerta Regimes / Rival Factions'],
    casualties: '1,000,000–2,000,000',
    summary: 'Decade-long armed revolution that toppled the Porfirio Díaz dictatorship and produced the socially progressive 1917 Constitution.',
    keyEvents: [
      { year: 1911, text: 'Porfirio Díaz resigns; Madero takes power.' },
      { year: 1914, text: 'Pancho Villa and Emiliano Zapata enter Mexico City.' },
      { year: 1917, text: 'Constitution of 1917 enacted.' }
    ]
  },
  {
    id: 'balkan-wars',
    name: 'First & Second Balkan Wars',
    startYear: 1912,
    endYear: 1913,
    type: 'interstate',
    scale: 3,
    region: 'Europe',
    lat: 41.8,
    lon: 23.0,
    radiusKm: 600,
    belligerents: ['Balkan League (Serbia, Bulgaria, Greece, Montenegro)', 'Ottoman Empire (1912); Bulgaria vs Former Allies (1913)'],
    casualties: '250,000+',
    summary: 'Drove the Ottoman Empire out of almost all of Europe and inflamed Serbian–Austro-Hungarian rivalry right before World War I.',
    keyEvents: [
      { year: 1912, text: 'Balkan League rapidly captures Macedonia and Thrace.' },
      { year: 1913, text: 'Second Balkan War strips Bulgaria of recent gains.' }
    ]
  },
  {
    id: 'world-war-1',
    name: 'World War I',
    startYear: 1914,
    endYear: 1918,
    type: 'global',
    scale: 4,
    region: 'Global',
    lat: 49.5,
    lon: 4.5,
    radiusKm: 1600,
    theaters: [
      { name: 'Western Front', lat: 49.8, lon: 3.5 },
      { name: 'Eastern Front', lat: 51.5, lon: 23.5 },
      { name: 'Gallipoli & Middle East', lat: 35.0, lon: 36.0 },
      { name: 'East Africa', lat: -6.0, lon: 36.0 },
      { name: 'Italian Front', lat: 46.0, lon: 13.0 }
    ],
    belligerents: ['Allied Powers (Britain, France, Russia, Italy, U.S., Japan)', 'Central Powers (Germany, Austria-Hungary, Ottoman Empire, Bulgaria)'],
    casualties: '15,000,000–22,000,000',
    summary: 'Industrialized total war fought in trenches, skies, and oceans worldwide that collapsed four empires (German, Austro-Hungarian, Russian, Ottoman).',
    keyEvents: [
      { year: 1914, text: 'Assassination in Sarajevo triggers global war; Battle of the Marne halts Germany.' },
      { year: 1915, text: 'Gallipoli Campaign; poison gas introduced at Ypres.' },
      { year: 1916, text: 'Brutal attrition at Verdun, the Somme, and Jutland.' },
      { year: 1917, text: 'U.S. enters the war; Russian Revolution pulls Russia out.' },
      { year: 1918, text: 'Hundred Days Offensive leads to the November 11 Armistice.' }
    ]
  },
  {
    id: 'russian-civil-war',
    name: 'Russian Civil War',
    startYear: 1917,
    endYear: 1922,
    type: 'civil',
    scale: 4,
    region: 'Europe',
    lat: 53.0,
    lon: 45.0,
    radiusKm: 2000,
    theaters: [
      { name: 'European Russia & Ukraine', lat: 51.0, lon: 36.0 },
      { name: 'Siberia & Far East', lat: 55.0, lon: 83.0 }
    ],
    belligerents: ['Bolshevik Red Army', 'White Movement, National Independence Armies & Foreign Interventions'],
    casualties: '7,000,000–12,000,000 (war, terror & famine)',
    summary: 'Multi-sided conflict following the 1917 Russian Revolutions that forged the Soviet Union.',
    keyEvents: [
      { year: 1918, text: 'Red Army organized; Allied intervention begins.' },
      { year: 1919, text: 'Denikin and Kolchak offensives peak and collapse.' },
      { year: 1922, text: 'Capture of Vladivostok; USSR formally established.' }
    ]
  },
  {
    id: 'turkish-war-of-independence',
    name: 'Turkish War of Independence',
    startYear: 1919,
    endYear: 1923,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 39.2,
    lon: 32.8,
    radiusKm: 800,
    belligerents: ['Turkish National Movement (Mustafa Kemal Atatürk)', 'Greece, Allied Occupying Powers & Armenia'],
    casualties: '300,000+',
    summary: 'Anatolian resistance overturned the post-WWI partition of Turkey and founded the secular Republic of Turkey under Atatürk.',
    keyEvents: [
      { year: 1919, text: 'Mustafa Kemal lands at Samsun to organize national resistance.' },
      { year: 1921, text: 'Battle of Sakarya turns the tide.' },
      { year: 1922, text: 'Great Offensive retakes Smyrna (İzmir).' },
      { year: 1923, text: 'Treaty of Lausanne and proclamation of the Republic of Turkey.' }
    ]
  },
  {
    id: 'irish-war-of-independence',
    name: 'Irish War of Independence & Civil War',
    startYear: 1919,
    endYear: 1923,
    type: 'colonial',
    scale: 2,
    region: 'Europe',
    lat: 53.35,
    lon: -6.26,
    radiusKm: 350,
    belligerents: ['Irish Republican Army', 'British Forces (1919–21); Pro-Treaty vs Anti-Treaty (1922–23)'],
    casualties: '4,500+',
    summary: 'Guerrilla independence struggle leading to the Anglo-Irish Treaty, partition, and the establishment of the Irish Free State.',
    keyEvents: [
      { year: 1921, text: 'Anglo-Irish Treaty establishes the Irish Free State.' },
      { year: 1922, text: 'Irish Civil War breaks out over the treaty.' }
    ]
  },
  {
    id: 'rif-war',
    name: 'Rif War',
    startYear: 1920,
    endYear: 1926,
    type: 'colonial',
    scale: 2,
    region: 'Africa',
    lat: 35.1,
    lon: -4.2,
    radiusKm: 450,
    belligerents: ['Republic of the Rif (Abd el-Krim)', 'Spain & France'],
    casualties: '70,000+',
    summary: 'Berber tribes in northern Morocco routed Spain at Annual before a combined Franco-Spanish campaign suppressed the Rif Republic.',
    keyEvents: [
      { year: 1921, text: 'Disaster of Annual shocks Spain.' },
      { year: 1926, text: 'Abd el-Krim surrenders to French forces.' }
    ]
  },
  {
    id: 'chinese-civil-war',
    name: 'Chinese Civil War',
    startYear: 1927,
    endYear: 1949,
    type: 'civil',
    scale: 4,
    region: 'East Asia',
    lat: 32.0,
    lon: 114.0,
    radiusKm: 1600,
    belligerents: ['Chinese Communist Party (PLA)', 'Kuomintang Nationalist Government (ROC)'],
    casualties: '8,000,000+ (total civil war)',
    summary: 'Two-decade struggle for China interrupted by the Japanese invasion, ending with the founding of the People\'s Republic of China and ROC retreat to Taiwan.',
    keyEvents: [
      { year: 1927, text: 'Shanghai Massacre and Nanchang Uprising begin armed conflict.' },
      { year: 1934, text: 'The Long March carries Mao Zedong\'s forces to Yan\'an.' },
      { year: 1948, text: 'Liaoshen and Huaihai campaigns shatter Nationalist armies.' },
      { year: 1949, text: 'People\'s Republic of China proclaimed in Beijing.' }
    ]
  },
  {
    id: 'chaco-war',
    name: 'Chaco War',
    startYear: 1932,
    endYear: 1935,
    type: 'interstate',
    scale: 2,
    region: 'Americas',
    lat: -21.5,
    lon: -60.5,
    radiusKm: 600,
    belligerents: ['Paraguay', 'Bolivia'],
    casualties: '90,000–100,000',
    summary: 'South America\'s bloodiest 20th-century interstate war fought over the arid Gran Chaco region.',
    keyEvents: [
      { year: 1932, text: 'Battle of Boquerón opens full-scale conflict.' },
      { year: 1935, text: 'Ceasefire leaves Paraguay holding most of the disputed Chaco.' }
    ]
  },
  {
    id: 'second-italo-ethiopian-war',
    name: 'Second Italo–Ethiopian War',
    startYear: 1935,
    endYear: 1937,
    type: 'colonial',
    scale: 2,
    region: 'Africa',
    lat: 9.0,
    lon: 38.7,
    radiusKm: 750,
    belligerents: ['Fascist Italy', 'Ethiopian Empire (Haile Selassie)'],
    casualties: '300,000+',
    summary: 'Mussolini\'s invasion exposed the impotence of the League of Nations and accelerated the drift toward World War II.',
    keyEvents: [
      { year: 1935, text: 'Italian forces invade Ethiopia from Eritrea and Somalia.' },
      { year: 1936, text: 'Addis Ababa falls; Haile Selassie addresses the League of Nations.' }
    ]
  },
  {
    id: 'spanish-civil-war',
    name: 'Spanish Civil War',
    startYear: 1936,
    endYear: 1939,
    type: 'civil',
    scale: 3,
    region: 'Europe',
    lat: 40.4,
    lon: -3.7,
    radiusKm: 650,
    belligerents: ['Nationalists (Franco, backed by Germany & Italy)', 'Spanish Republic (backed by USSR & International Brigades)'],
    casualties: '500,000+',
    summary: 'Ideological battleground between fascism, communism, and democracy that served as a testing ground for WWII air and armored warfare.',
    keyEvents: [
      { year: 1936, text: 'Military coup triggers nationwide civil war.' },
      { year: 1937, text: 'Bombing of Guernica by the German Condor Legion.' },
      { year: 1939, text: 'Fall of Madrid inaugurates Franco\'s dictatorship.' }
    ]
  },
  {
    id: 'second-sino-japanese-war',
    name: 'Second Sino–Japanese War',
    startYear: 1937,
    endYear: 1945,
    type: 'interstate',
    scale: 4,
    region: 'East Asia',
    lat: 31.2,
    lon: 117.0,
    radiusKm: 1600,
    belligerents: ['Republic of China (United Front)', 'Empire of Japan'],
    casualties: '18,000,000–22,000,000',
    summary: 'Full-scale Japanese invasion of China that merged into the Asian theater of World War II, pinning down over a million Japanese troops.',
    keyEvents: [
      { year: 1937, text: 'Marco Polo Bridge Incident; Battles of Shanghai and Nanjing.' },
      { year: 1938, text: 'Battle of Wuhan; Chinese capital moves to Chongqing.' },
      { year: 1944, text: 'Operation Ichi-Go reaches peak Japanese territorial extent.' },
      { year: 1945, text: 'Japan surrenders unconditionally.' }
    ]
  },
  {
    id: 'world-war-2',
    name: 'World War II',
    startYear: 1939,
    endYear: 1945,
    type: 'global',
    scale: 4,
    region: 'Global',
    lat: 51.0,
    lon: 20.0,
    radiusKm: 2000,
    theaters: [
      { name: 'Eastern Front (Europe)', lat: 51.5, lon: 36.0 },
      { name: 'Western Europe', lat: 49.3, lon: 1.5 },
      { name: 'North Africa & Mediterranean', lat: 31.0, lon: 25.0 },
      { name: 'Pacific Theater', lat: 18.0, lon: 145.0 },
      { name: 'Southeast Asia & Burma', lat: 18.5, lon: 96.5 }
    ],
    belligerents: ['Allies (USSR, USA, UK, China, France & Coalition)', 'Axis Powers (Nazi Germany, Imperial Japan, Fascist Italy)'],
    casualties: '70,000,000–85,000,000',
    summary: 'The largest and deadliest conflict in human history, spanning every ocean and continent, culminating in the defeat of the Axis and the dawn of the nuclear age.',
    keyEvents: [
      { year: 1939, text: 'Germany invades Poland (Sept 1); Britain and France declare war.' },
      { year: 1940, text: 'Fall of France; Battle of Britain.' },
      { year: 1941, text: 'Operation Barbarossa invades USSR; Pearl Harbor brings the U.S. into war.' },
      { year: 1942, text: 'Turning points at Midway, El Alamein, Guadalcanal, and Stalingrad.' },
      { year: 1943, text: 'Battle of Kursk; Allied invasion of Italy.' },
      { year: 1944, text: 'D-Day Normandy landings; Operation Bagration.' },
      { year: 1945, text: 'Fall of Berlin; atomic bombings of Hiroshima & Nagasaki end the war.' }
    ]
  },

  // ======================== 1946 - 1991 (COLD WAR & DECOLONIZATION) ========================
  {
    id: 'indonesian-independence',
    name: 'Indonesian National Revolution',
    startYear: 1945,
    endYear: 1949,
    type: 'colonial',
    scale: 2,
    region: 'Southeast Asia',
    lat: -6.9,
    lon: 109.0,
    radiusKm: 1100,
    belligerents: ['Republic of Indonesia', 'Netherlands & Allied Forces'],
    casualties: '100,000–200,000',
    summary: 'Armed and diplomatic independence struggle that ended Dutch colonial rule over the Indonesian archipelago.',
    keyEvents: [
      { year: 1945, text: 'Sukarno proclaims independence; Battle of Surabaya.' },
      { year: 1949, text: 'Netherlands formally transfers sovereignty to Indonesia.' }
    ]
  },
  {
    id: 'first-indochina-war',
    name: 'First Indochina War',
    startYear: 1946,
    endYear: 1954,
    type: 'colonial',
    scale: 3,
    region: 'Southeast Asia',
    lat: 21.0,
    lon: 105.8,
    radiusKm: 750,
    belligerents: ['Việt Minh (Ho Chi Minh)', 'French Union'],
    casualties: '500,000–800,000',
    summary: 'Anti-colonial war that ended French rule in Indochina after the decisive siege of Điện Biên Phủ and partitioned Vietnam.',
    keyEvents: [
      { year: 1946, text: 'Fighting erupts in Haiphong and Hanoi.' },
      { year: 1954, text: 'Battle of Điện Biên Phủ forces French withdrawal; Geneva Accords.' }
    ]
  },
  {
    id: 'greek-civil-war',
    name: 'Greek Civil War',
    startYear: 1946,
    endYear: 1949,
    type: 'civil',
    scale: 2,
    region: 'Europe',
    lat: 39.8,
    lon: 21.8,
    radiusKm: 450,
    belligerents: ['Kingdom of Greece (U.S./UK backed)', 'Democratic Army of Greece (Communist)'],
    casualties: '150,000+',
    summary: 'First major Cold War proxy confrontation in Europe, prompting the Truman Doctrine.',
    keyEvents: [
      { year: 1947, text: 'U.S. announces Truman Doctrine aid to Greece and Turkey.' },
      { year: 1949, text: 'Government forces prevail in Mount Grammos.' }
    ]
  },
  {
    id: 'indo-pakistani-1947',
    name: 'First Kashmir War (Indo–Pakistani War of 1947)',
    startYear: 1947,
    endYear: 1948,
    type: 'interstate',
    scale: 2,
    region: 'South Asia',
    lat: 34.1,
    lon: 74.8,
    radiusKm: 450,
    belligerents: ['India', 'Pakistan & Tribal Militias'],
    casualties: '10,000+',
    summary: 'First war between newly partitioned India and Pakistan over the princely state of Jammu and Kashmir, establishing the Line of Control.',
    keyEvents: [
      { year: 1947, text: 'Kashmir accedes to India; Indian troops airlifted to Srinagar.' },
      { year: 1948, text: 'UN-brokered ceasefire takes effect.' }
    ]
  },
  {
    id: 'arab-israeli-1948',
    name: '1948 Arab–Israeli War',
    startYear: 1948,
    endYear: 1949,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 31.8,
    lon: 35.2,
    radiusKm: 400,
    belligerents: ['State of Israel', 'Egypt, Jordan, Syria, Iraq, Lebanon & Palestinian Forces'],
    casualties: '20,000+',
    summary: 'Following the end of the British Mandate and Israel\'s declaration of independence, neighboring Arab states intervened, reshaping the modern Middle East.',
    keyEvents: [
      { year: 1948, text: 'Israel declares independence (May 14); regional armies invade.' },
      { year: 1949, text: 'Armistice Agreements establish the Green Line borders.' }
    ]
  },
  {
    id: 'korean-war',
    name: 'Korean War',
    startYear: 1950,
    endYear: 1953,
    type: 'global',
    scale: 4,
    region: 'East Asia',
    lat: 38.0,
    lon: 127.0,
    radiusKm: 700,
    belligerents: ['South Korea & UN Command (U.S.-led)', 'North Korea, China & Soviet Air Support'],
    casualties: '2,500,000–3,000,000',
    summary: 'North Korea\'s invasion of the South triggered massive UN and Chinese military intervention, ending in an armistice along the 38th Parallel.',
    keyEvents: [
      { year: 1950, text: 'Invasion of South Korea; Incheon Landing; Chinese intervention at Chosin.' },
      { year: 1951, text: 'Front stabilizes in bitter stalemate along the 38th parallel.' },
      { year: 1953, text: 'Korean Armistice Agreement creates the DMZ.' }
    ]
  },
  {
    id: 'algerian-war',
    name: 'Algerian War of Independence',
    startYear: 1954,
    endYear: 1962,
    type: 'colonial',
    scale: 3,
    region: 'Africa',
    lat: 36.2,
    lon: 3.1,
    radiusKm: 800,
    belligerents: ['National Liberation Front (FLN)', 'France'],
    casualties: '400,000–1,000,000',
    summary: 'Fierce decolonization war that toppled France\'s Fourth Republic and ended 132 years of French rule in Algeria.',
    keyEvents: [
      { year: 1954, text: 'Toussaint Rouge attacks launch FLN revolution.' },
      { year: 1957, text: 'Battle of Algiers.' },
      { year: 1962, text: 'Évian Accords secure Algerian independence.' }
    ]
  },
  {
    id: 'vietnam-war',
    name: 'Vietnam War (Second Indochina War)',
    startYear: 1955,
    endYear: 1975,
    type: 'global',
    scale: 4,
    region: 'Southeast Asia',
    lat: 16.0,
    lon: 107.0,
    radiusKm: 900,
    theaters: [
      { name: 'South & North Vietnam', lat: 16.5, lon: 107.5 },
      { name: 'Laos & Cambodia', lat: 13.5, lon: 104.5 }
    ],
    belligerents: ['North Vietnam & Việt Cộng (Soviet/Chinese backed)', 'South Vietnam, United States & Allies'],
    casualties: '2,000,000–3,500,000',
    summary: 'Defining Cold War proxy conflict across Vietnam, Laos, and Cambodia ending in communist reunification of Vietnam.',
    keyEvents: [
      { year: 1964, text: 'Gulf of Tonkin incident escalates U.S. involvement.' },
      { year: 1968, text: 'Tet Offensive shifts U.S. public opinion.' },
      { year: 1973, text: 'Paris Peace Accords end direct U.S. military combat.' },
      { year: 1975, text: 'Fall of Saigon reunifies Vietnam.' }
    ]
  },
  {
    id: 'first-sudanese-civil-war',
    name: 'First Sudanese Civil War',
    startYear: 1955,
    endYear: 1972,
    type: 'civil',
    scale: 2,
    region: 'Africa',
    lat: 6.8,
    lon: 31.2,
    radiusKm: 800,
    belligerents: ['Sudanese Government', 'Southern Anya-Nya Rebels'],
    casualties: '500,000+',
    summary: 'Seventeen-year north–south conflict in Sudan ending temporarily with the 1972 Addis Ababa autonomy agreement.',
    keyEvents: [
      { year: 1955, text: 'Torit mutiny begins hostilities ahead of Sudanese independence.' },
      { year: 1972, text: 'Addis Ababa Agreement grants southern autonomy.' }
    ]
  },
  {
    id: 'suez-crisis',
    name: 'Suez Crisis',
    startYear: 1956,
    endYear: 1956,
    type: 'interstate',
    scale: 2,
    region: 'Middle East',
    lat: 30.6,
    lon: 32.3,
    radiusKm: 400,
    belligerents: ['Israel, United Kingdom & France', 'Egypt (Gamal Abdel Nasser)'],
    casualties: '3,000+',
    summary: 'Following Nasser\'s nationalization of the Suez Canal, a tripartite invasion was halted by U.S. and Soviet diplomatic pressure, marking the end of British-French imperial primacy.',
    keyEvents: [
      { year: 1956, text: 'Israeli, British, and French forces seize Sinai and Port Said before withdrawing.' }
    ]
  },
  {
    id: 'cuban-revolution',
    name: 'Cuban Revolution',
    startYear: 1956,
    endYear: 1959,
    type: 'civil',
    scale: 2,
    region: 'Americas',
    lat: 20.5,
    lon: -76.5,
    radiusKm: 450,
    belligerents: ['26th of July Movement (Fidel Castro, Che Guevara)', 'Batista Regime'],
    casualties: '5,000+',
    summary: 'Guerrilla campaign from the Sierra Maestra mountains overthrew Fulgencio Batista and aligned Cuba with the Soviet bloc.',
    keyEvents: [
      { year: 1956, text: 'Granma landing launches Sierra Maestra insurgency.' },
      { year: 1959, text: 'Revolutionaries enter Havana on January 1.' }
    ]
  },
  {
    id: 'congo-crisis',
    name: 'Congo Crisis',
    startYear: 1960,
    endYear: 1965,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: -4.0,
    lon: 23.5,
    radiusKm: 1100,
    belligerents: ['Congolese Government & UN Peacekeepers', 'Katanga & South Kasai Secessionists, Simba Rebels'],
    casualties: '100,000+',
    summary: 'Post-independence turmoil, secession, Cold War intrigue, and the assassination of Patrice Lumumba culminated in Mobutu\'s dictatorship.',
    keyEvents: [
      { year: 1960, text: 'Katanga secedes days after independence; UN deploys ONUC.' },
      { year: 1961, text: 'Assassination of Patrice Lumumba.' },
      { year: 1965, text: 'Mobutu Sese Seko seizes power.' }
    ]
  },
  {
    id: 'portuguese-colonial-war',
    name: 'Portuguese Colonial Wars (Angola, Mozambique, Guinea-Bissau)',
    startYear: 1961,
    endYear: 1974,
    type: 'colonial',
    scale: 3,
    region: 'Africa',
    lat: -12.0,
    lon: 18.0,
    radiusKm: 1300,
    theaters: [
      { name: 'Angola', lat: -11.2, lon: 17.8 },
      { name: 'Mozambique', lat: -15.5, lon: 36.5 },
      { name: 'Guinea-Bissau', lat: 11.8, lon: -15.2 }
    ],
    belligerents: ['Liberation Movements (MPLA, FNLA, UNITA, FRELIMO, PAIGC)', 'Portugal'],
    casualties: '120,000+',
    summary: 'Three simultaneous African liberation wars exhausted Portugal\'s authoritarian Estado Novo, triggering Lisbon\'s 1974 Carnation Revolution.',
    keyEvents: [
      { year: 1961, text: 'Armed revolt erupts in northern Angola.' },
      { year: 1974, text: 'Carnation Revolution in Portugal brings rapid decolonization.' }
    ]
  },
  {
    id: 'sino-indian-war',
    name: 'Sino–Indian War',
    startYear: 1962,
    endYear: 1962,
    type: 'interstate',
    scale: 2,
    region: 'Asia',
    lat: 33.5,
    lon: 79.0,
    radiusKm: 650,
    belligerents: ['China', 'India'],
    casualties: '8,000+',
    summary: 'High-altitude Himalayan border war in Aksai Chin and Arunachal Pradesh ending in a unilateral Chinese ceasefire.',
    keyEvents: [
      { year: 1962, text: 'Brief, intense high-altitude fighting across Ladakh and NEFA.' }
    ]
  },
  {
    id: 'colombian-conflict',
    name: 'Colombian Armed Conflict',
    startYear: 1964,
    endYear: 2016,
    type: 'civil',
    scale: 3,
    region: 'Americas',
    lat: 4.0,
    lon: -73.5,
    radiusKm: 800,
    belligerents: ['Colombian Government', 'FARC, ELN Guerrillas & Paramilitaries'],
    casualties: '260,000–450,000',
    summary: 'Over five decades of asymmetric insurgency, counterinsurgency, and narco-trafficking violence concluding largely with the 2016 FARC peace accord.',
    keyEvents: [
      { year: 1964, text: 'FARC founded after Operation Marquetalia.' },
      { year: 2016, text: 'Historic peace agreement signed between Colombia and FARC.' }
    ]
  },
  {
    id: 'six-day-war',
    name: 'Six-Day War',
    startYear: 1967,
    endYear: 1967,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 31.5,
    lon: 34.8,
    radiusKm: 550,
    belligerents: ['Israel', 'Egypt, Syria & Jordan'],
    casualties: '20,000+',
    summary: 'Swift Israeli preemptive war that captured the Sinai Peninsula, Gaza Strip, West Bank, East Jerusalem, and Golan Heights in six days.',
    keyEvents: [
      { year: 1967, text: 'Israeli air strikes destroy Arab air forces; map of the Levant redrawn.' }
    ]
  },
  {
    id: 'nigerian-civil-war',
    name: 'Nigerian Civil War (Biafran War)',
    startYear: 1967,
    endYear: 1970,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: 5.8,
    lon: 7.4,
    radiusKm: 500,
    belligerents: ['Federal Republic of Nigeria', 'Republic of Biafra'],
    casualties: '1,000,000–2,000,000 (largely famine)',
    summary: 'Secession of southeastern Biafra resulted in a devastating blockade and humanitarian crisis that sparked modern international relief movements.',
    keyEvents: [
      { year: 1967, text: 'Biafra declares independence.' },
      { year: 1970, text: 'Biafran forces surrender; Nigeria reunified.' }
    ]
  },
  {
    id: 'bangladesh-liberation-war',
    name: 'Bangladesh Liberation War & Indo–Pakistani War',
    startYear: 1971,
    endYear: 1971,
    type: 'interstate',
    scale: 3,
    region: 'South Asia',
    lat: 23.8,
    lon: 90.4,
    radiusKm: 600,
    belligerents: ['Mukti Bahini & India', 'Pakistan'],
    casualties: '500,000–3,000,000',
    summary: 'East Pakistan\'s independence struggle, backed decisively by India in December 1971, resulted in the creation of Bangladesh.',
    keyEvents: [
      { year: 1971, text: 'Operation Searchlight triggers liberation war; Pakistani forces surrender in Dhaka (Dec 16).' }
    ]
  },
  {
    id: 'yom-kippur-war',
    name: 'Yom Kippur War (October War)',
    startYear: 1973,
    endYear: 1973,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 30.8,
    lon: 33.2,
    radiusKm: 500,
    belligerents: ['Egypt & Syria', 'Israel'],
    casualties: '15,000–20,000',
    summary: 'Surprise Egyptian-Syrian offensive across Suez and the Golan Heights triggered the 1973 oil shock and paved the way for Camp David peace talks.',
    keyEvents: [
      { year: 1973, text: 'Egypt crosses Suez Canal; fierce tank battles in Sinai and Golan.' }
    ]
  },
  {
    id: 'angolan-civil-war',
    name: 'Angolan Civil War',
    startYear: 1975,
    endYear: 2002,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: -12.5,
    lon: 17.5,
    radiusKm: 950,
    belligerents: ['MPLA (Cuba & USSR backed)', 'UNITA & FNLA (South Africa & U.S. backed)'],
    casualties: '500,000–800,000',
    summary: 'One of Africa\'s longest Cold War proxy wars, involving Cuban troops and South African interventions until Jonas Savimbi\'s death in 2002.',
    keyEvents: [
      { year: 1975, text: 'Civil war erupts on independence.' },
      { year: 1988, text: 'Battle of Cuito Cuanavale leads to Namibian independence.' },
      { year: 2002, text: 'Death of Savimbi ends the 27-year war.' }
    ]
  },
  {
    id: 'lebanese-civil-war',
    name: 'Lebanese Civil War',
    startYear: 1975,
    endYear: 1990,
    type: 'civil',
    scale: 3,
    region: 'Middle East',
    lat: 33.89,
    lon: 35.5,
    radiusKm: 300,
    belligerents: ['Christian Phalangist/Lebanese Front, Israel', 'Lebanese National Movement, PLO, Syria & Hezbollah'],
    casualties: '120,000–150,000',
    summary: 'Multifaceted sectarian and regional proxy conflict that devastated Beirut and drew Syrian and Israeli military interventions.',
    keyEvents: [
      { year: 1975, text: 'Beirut clashes ignite sectarian war.' },
      { year: 1982, text: 'Israeli invasion reaches Beirut.' },
      { year: 1989, text: 'Taif Agreement lays framework for peace.' }
    ]
  },
  {
    id: 'cambodian-vietnamese-war',
    name: 'Cambodian–Vietnamese War',
    startYear: 1978,
    endYear: 1989,
    type: 'interstate',
    scale: 3,
    region: 'Southeast Asia',
    lat: 12.6,
    lon: 104.9,
    radiusKm: 550,
    belligerents: ['Vietnam & Cambodian Salvation Front', 'Khmer Rouge (Democratic Kampuchea)'],
    casualties: '250,000+',
    summary: 'Vietnam invaded Cambodia in late 1978, toppling Pol Pot\'s genocidal Khmer Rouge regime and prompting a brief 1979 Sino-Vietnamese border war.',
    keyEvents: [
      { year: 1979, text: 'Vietnamese forces capture Phnom Penh; China launches brief punitive border war.' },
      { year: 1989, text: 'Vietnam completes military withdrawal from Cambodia.' }
    ]
  },
  {
    id: 'soviet-afghan-war',
    name: 'Soviet–Afghan War',
    startYear: 1979,
    endYear: 1989,
    type: 'global',
    scale: 3,
    region: 'Asia',
    lat: 34.5,
    lon: 67.5,
    radiusKm: 850,
    belligerents: ['Soviet Union & Democratic Republic of Afghanistan', 'Afghan Mujahideen (backed by U.S., Pakistan, Saudi Arabia)'],
    casualties: '1,000,000–2,000,000',
    summary: 'Nine-year Soviet counterinsurgency against foreign-supplied Mujahideen guerrillas that drained Moscow and contributed to the USSR\'s collapse.',
    keyEvents: [
      { year: 1979, text: 'Soviet 40th Army enters Afghanistan (December).' },
      { year: 1986, text: 'U.S. Stinger missiles neutralize Soviet air dominance.' },
      { year: 1989, text: 'Last Soviet troops cross back over the Amu Darya.' }
    ]
  },
  {
    id: 'iran-iraq-war',
    name: 'Iran–Iraq War',
    startYear: 1980,
    endYear: 1988,
    type: 'interstate',
    scale: 4,
    region: 'Middle East',
    lat: 32.2,
    lon: 47.5,
    radiusKm: 800,
    belligerents: ['Iraq (Saddam Hussein)', 'Islamic Republic of Iran'],
    casualties: '500,000–1,000,000',
    summary: 'Brutal eight-year conventional war of attrition featuring trench lines, human-wave assaults, chemical weapons, and the "Tanker War" in the Persian Gulf.',
    keyEvents: [
      { year: 1980, text: 'Iraq invades Khuzestan province in post-revolutionary Iran.' },
      { year: 1982, text: 'Iran liberates Khorramshahr and pushes into Iraq.' },
      { year: 1988, text: 'UN Resolution 598 ends the stalemate along prewar borders.' }
    ]
  },
  {
    id: 'salvadoran-civil-war',
    name: 'Salvadoran & Central American Civil Wars',
    startYear: 1979,
    endYear: 1992,
    type: 'civil',
    scale: 2,
    region: 'Americas',
    lat: 13.7,
    lon: -88.9,
    radiusKm: 500,
    belligerents: ['U.S.-backed Government Forces', 'FMLN Leftist Guerrillas'],
    casualties: '75,000+',
    summary: 'Intense Cold War counterinsurgency in El Salvador alongside Nicaragua\'s Contra War and Guatemala\'s internal conflict.',
    keyEvents: [
      { year: 1980, text: 'Assassination of Archbishop Óscar Romero.' },
      { year: 1992, text: 'Chapultepec Peace Accords end the Salvadoran Civil War.' }
    ]
  },
  {
    id: 'falklands-war',
    name: 'Falklands War',
    startYear: 1982,
    endYear: 1982,
    type: 'interstate',
    scale: 2,
    region: 'Americas',
    lat: -51.7,
    lon: -59.0,
    radiusKm: 450,
    belligerents: ['United Kingdom', 'Argentina'],
    casualties: '907',
    summary: 'Ten-week South Atlantic air, naval, and amphibious war after Argentina occupied the Falkland Islands; hastened the fall of Argentina\'s military junta.',
    keyEvents: [
      { year: 1982, text: 'British expeditionary task force recaptures Port Stanley in June.' }
    ]
  },
  {
    id: 'sri-lankan-civil-war',
    name: 'Sri Lankan Civil War',
    startYear: 1983,
    endYear: 2009,
    type: 'civil',
    scale: 2,
    region: 'South Asia',
    lat: 8.5,
    lon: 80.7,
    radiusKm: 350,
    belligerents: ['Government of Sri Lanka', 'Liberation Tigers of Tamil Eelam (LTTE)'],
    casualties: '80,000–100,000',
    summary: 'Quarter-century separatist conflict in northern and eastern Sri Lanka ending with the military defeat of the LTTE in 2009.',
    keyEvents: [
      { year: 1983, text: 'Black July riots ignite full-scale civil war.' },
      { year: 2009, text: 'Sri Lankan Army defeats LTTE leadership in the north.' }
    ]
  },
  {
    id: 'second-sudanese-civil-war',
    name: 'Second Sudanese Civil War',
    startYear: 1983,
    endYear: 2005,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: 7.5,
    lon: 30.5,
    radiusKm: 950,
    belligerents: ['Sudanese Government', 'Sudan People\'s Liberation Army (SPLA)'],
    casualties: '1,500,000–2,000,000',
    summary: 'Devastating 22-year war in Sudan that ultimately led to the 2005 Comprehensive Peace Agreement and South Sudan\'s independence in 2011.',
    keyEvents: [
      { year: 1983, text: 'SPLA formed under John Garang.' },
      { year: 2005, text: 'Comprehensive Peace Agreement signed in Nairobi.' }
    ]
  },
  {
    id: 'first-nagorno-karabakh-war',
    name: 'First Nagorno–Karabakh War',
    startYear: 1988,
    endYear: 1994,
    type: 'interstate',
    scale: 2,
    region: 'Asia',
    lat: 40.0,
    lon: 46.8,
    radiusKm: 350,
    belligerents: ['Armenia & Nagorno-Karabakh Forces', 'Azerbaijan'],
    casualties: '30,000+',
    summary: 'Post-Soviet territorial war in the South Caucasus resulting in Armenian control of Nagorno-Karabakh and surrounding districts until 2020.',
    keyEvents: [
      { year: 1992, text: 'Full-scale warfare escalates after USSR dissolution.' },
      { year: 1994, text: 'Bishkek Protocol establishes a fragile ceasefire.' }
    ]
  },
  {
    id: 'gulf-war',
    name: 'Persian Gulf War',
    startYear: 1990,
    endYear: 1991,
    type: 'global',
    scale: 3,
    region: 'Middle East',
    lat: 29.3,
    lon: 47.6,
    radiusKm: 750,
    belligerents: ['U.S.-led 35-Nation UN Coalition', 'Iraq'],
    casualties: '35,000–50,000',
    summary: 'Following Saddam Hussein\'s invasion of Kuwait, a massive international coalition liberated Kuwait via Operation Desert Storm, showcasing precision-guided warfare.',
    keyEvents: [
      { year: 1990, text: 'Iraq invades and annexes Kuwait (August 2).' },
      { year: 1991, text: 'Operation Desert Storm liberates Kuwait in a 100-hour ground war.' }
    ]
  },

  // ======================== 1991 - 2026 ========================
  {
    id: 'yugoslav-wars',
    name: 'Yugoslav Wars (Bosnia, Croatia & Kosovo)',
    startYear: 1991,
    endYear: 1999,
    type: 'civil',
    scale: 3,
    region: 'Europe',
    lat: 43.9,
    lon: 18.0,
    radiusKm: 550,
    belligerents: ['Croatia, Bosnia, Kosovo (KLA) & NATO', 'FR Yugoslavia, Bosnian Serb & Croatian Serb Forces'],
    casualties: '130,000–140,000',
    summary: 'Violent breakup of Yugoslavia marked by the Siege of Sarajevo, Srebrenica genocide, the Dayton Accords, and the 1999 NATO air campaign over Kosovo.',
    keyEvents: [
      { year: 1991, text: 'Slovenia and Croatia declare independence.' },
      { year: 1992, text: 'Bosnian War and Siege of Sarajevo begin.' },
      { year: 1995, text: 'Srebrenica massacre; Dayton Agreement ends the Bosnian War.' },
      { year: 1999, text: 'Kosovo War and NATO bombing campaign.' }
    ]
  },
  {
    id: 'somali-civil-war',
    name: 'Somali Civil War',
    startYear: 1991,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 2,
    region: 'Africa',
    lat: 3.5,
    lon: 45.3,
    radiusKm: 700,
    belligerents: ['Somali Federal Government, AU Forces & Allies', 'Clan Militias (1990s); Al-Shabaab Insurgents (2006–present)'],
    casualties: '500,000+',
    summary: 'Following the fall of Siad Barre in 1991, Somalia experienced decades of clan warfare, international intervention, and ongoing counterinsurgency against Al-Shabaab.',
    keyEvents: [
      { year: 1993, text: 'Battle of Mogadishu.' },
      { year: 2006, text: 'Ethiopian intervention ousts Islamic Courts Union; Al-Shabaab rises.' },
      { year: 2022, text: 'Somali government launches renewed offensive against Al-Shabaab.' }
    ]
  },
  {
    id: 'algerian-civil-war',
    name: 'Algerian Civil War',
    startYear: 1991,
    endYear: 2002,
    type: 'civil',
    scale: 2,
    region: 'Africa',
    lat: 35.8,
    lon: 2.8,
    radiusKm: 650,
    belligerents: ['Algerian Government', 'Armed Islamist Groups (FIS, GIA)'],
    casualties: '150,000–200,000',
    summary: 'Triggered by canceled elections in 1991, Algeria\'s "Black Decade" saw severe insurgent and state violence before amnesty restored stability.',
    keyEvents: [
      { year: 1992, text: 'Military cancels elections; armed insurgency begins.' },
      { year: 1999, text: 'Civil Harmony Law accelerates demobilization.' }
    ]
  },
  {
    id: 'rwandan-civil-war',
    name: 'Rwandan Civil War & Genocide',
    startYear: 1990,
    endYear: 1994,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: -1.94,
    lon: 29.87,
    radiusKm: 320,
    belligerents: ['Rwandan Patriotic Front (RPF)', 'Rwandan Government & Interahamwe Militias'],
    casualties: '800,000–1,000,000',
    summary: 'Civil war culminating in the horrific 100-day 1994 genocide against the Tutsi before the RPF took Kigali.',
    keyEvents: [
      { year: 1994, text: 'Genocide claims ~800,000 lives in 100 days; RPF captures Kigali.' }
    ]
  },
  {
    id: 'chechen-wars',
    name: 'First & Second Chechen Wars',
    startYear: 1994,
    endYear: 2009,
    type: 'civil',
    scale: 2,
    region: 'Europe',
    lat: 43.3,
    lon: 45.7,
    radiusKm: 350,
    belligerents: ['Russian Federation', 'Chechen Republic of Ichkeria & Insurgents'],
    casualties: '150,000–200,000',
    summary: 'Two devastating wars in the North Caucasus that destroyed Grozny before Russia reasserted federal control.',
    keyEvents: [
      { year: 1994, text: 'Russian forces enter Grozny in the First Chechen War.' },
      { year: 1999, text: 'Second Chechen War begins; Grozny captured in 2000.' },
      { year: 2009, text: 'Russia formally ends counter-terrorist operation.' }
    ]
  },
  {
    id: 'congo-wars',
    name: 'First & Second Congo Wars ("Africa\'s World War")',
    startYear: 1996,
    endYear: 2003,
    type: 'global',
    scale: 4,
    region: 'Africa',
    lat: -2.0,
    lon: 24.5,
    radiusKm: 1300,
    theaters: [
      { name: 'Eastern DRC (Kivu)', lat: -1.6, lon: 29.0 },
      { name: 'Central & Western DRC', lat: -4.0, lon: 18.0 }
    ],
    belligerents: ['DR Congo, Angola, Zimbabwe & Namibia', 'Rwanda, Uganda, Burundi & Rebel Factions'],
    casualties: '3,000,000–5,400,000 (war, disease & hunger)',
    summary: 'Involving nine African nations and dozens of militias, the Congo Wars toppled Mobutu and became the deadliest conflict worldwide since WWII.',
    keyEvents: [
      { year: 1997, text: 'Laurent-Désiré Kabila topples Mobutu Sese Seko.' },
      { year: 1998, text: 'Second Congo War draws in nine African armies.' },
      { year: 2003, text: 'Transitional government formally ends the interstate phase.' }
    ]
  },
  {
    id: 'eritrean-ethiopian-war',
    name: 'Eritrean–Ethiopian War',
    startYear: 1998,
    endYear: 2000,
    type: 'interstate',
    scale: 2,
    region: 'Africa',
    lat: 14.7,
    lon: 38.2,
    radiusKm: 400,
    belligerents: ['Ethiopia', 'Eritrea'],
    casualties: '70,000–100,000',
    summary: 'Conventional border war with WWI-style trenches over the town of Badme.',
    keyEvents: [
      { year: 1998, text: 'Border clashes escalate into full-scale war.' },
      { year: 2000, text: 'Algiers Agreement ends active hostilities.' }
    ]
  },
  {
    id: 'war-in-afghanistan',
    name: 'War in Afghanistan (2001–2021)',
    startYear: 2001,
    endYear: 2021,
    type: 'global',
    scale: 3,
    region: 'Asia',
    lat: 33.9,
    lon: 66.0,
    radiusKm: 800,
    belligerents: ['United States, NATO/ISAF & Islamic Republic of Afghanistan', 'Taliban & Al-Qaeda'],
    casualties: '175,000–240,000',
    summary: 'Launched after the September 11 attacks to dismantle Al-Qaeda and oust the Taliban, becoming America\'s longest war before the 2021 Taliban return to Kabul.',
    keyEvents: [
      { year: 2001, text: 'U.S. and Northern Alliance topple the Taliban regime.' },
      { year: 2011, text: 'Osama bin Laden killed in Abbottabad; NATO surge peaks.' },
      { year: 2021, text: 'U.S. withdrawal and Taliban recapture of Kabul (August).' }
    ]
  },
  {
    id: 'iraq-war',
    name: 'Iraq War & Anti-ISIS Campaign',
    startYear: 2003,
    endYear: 2017,
    type: 'global',
    scale: 3,
    region: 'Middle East',
    lat: 33.3,
    lon: 44.4,
    radiusKm: 700,
    belligerents: ['U.S.-led Coalition & Iraqi Government', 'Ba\'athist Iraq (2003); Insurgents & ISIS (2004–2017)'],
    casualties: '300,000–600,000',
    summary: 'The 2003 invasion overthrew Saddam Hussein, followed by insurgency, sectarian strife, and the 2014–2017 coalition campaign to defeat ISIS in Mosul.',
    keyEvents: [
      { year: 2003, text: 'Coalition forces invade Iraq and topple Saddam Hussein.' },
      { year: 2007, text: 'U.S. troop surge reduces sectarian violence.' },
      { year: 2014, text: 'ISIS seizes Mosul; international coalition intervenes.' },
      { year: 2017, text: 'Iraqi forces liberate Mosul and declare territorial defeat of ISIS.' }
    ]
  },
  {
    id: 'war-in-darfur',
    name: 'War in Darfur',
    startYear: 2003,
    endYear: 2020,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: 13.5,
    lon: 24.5,
    radiusKm: 650,
    belligerents: ['Sudanese Government & Janjaweed Militias', 'Darfur Rebel Movements (SLM/A, JEM)'],
    casualties: '300,000+',
    summary: 'Brutal counterinsurgency in western Sudan causing mass displacement and widespread atrocities.',
    keyEvents: [
      { year: 2003, text: 'Darfur rebels attack government garrisons; Janjaweed unleashed.' },
      { year: 2020, text: 'Juba Peace Agreement signed (though violence resumed in 2023).' }
    ]
  },
  {
    id: 'kivu-conflict',
    name: 'Eastern DRC / Kivu Conflict',
    startYear: 2004,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: -1.5,
    lon: 28.8,
    radiusKm: 500,
    belligerents: ['DR Congo & Regional Allies', 'M23, FDLR, ADF & Armed Militias'],
    casualties: '150,000+ (millions displaced)',
    summary: 'Persistent armed conflict in eastern Democratic Republic of the Congo driven by regional tensions and mineral-rich borderlands, intensifying again with M23 offensives.',
    keyEvents: [
      { year: 2012, text: 'M23 briefly captures Goma.' },
      { year: 2022, text: 'Resurgent M23 offensive displaces millions in North Kivu.' },
      { year: 2025, text: 'Heavy fighting around Goma and Bukavu escalates regional crisis.' }
    ]
  },
  {
    id: 'mexican-drug-war',
    name: 'Mexican Drug War',
    startYear: 2006,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 3,
    region: 'Americas',
    lat: 23.6,
    lon: -102.5,
    radiusKm: 1100,
    belligerents: ['Mexican Government Security Forces', 'Rival Transnational Cartels (Sinaloa, CJNG & others)'],
    casualties: '400,000+',
    summary: 'Ongoing asymmetric conflict between Mexican security forces and heavily armed rival cartels fighting over trafficking corridors.',
    keyEvents: [
      { year: 2006, text: 'President Calderón deploys the military against drug cartels.' },
      { year: 2019, text: 'Violence reaches record annual homicide highs.' }
    ]
  },
  {
    id: 'russo-georgian-war',
    name: 'Russo–Georgian War',
    startYear: 2008,
    endYear: 2008,
    type: 'interstate',
    scale: 2,
    region: 'Europe',
    lat: 42.2,
    lon: 43.9,
    radiusKm: 300,
    belligerents: ['Russian Federation, South Ossetia & Abkhazia', 'Georgia'],
    casualties: '850+',
    summary: 'Five-day war in August 2008 marking the first European interstate war of the 21st century.',
    keyEvents: [
      { year: 2008, text: 'Russia intervenes in South Ossetia and Abkhazia, recognizing their breakaway status.' }
    ]
  },
  {
    id: 'boko-haram-insurgency',
    name: 'Boko Haram & Lake Chad Insurgency',
    startYear: 2009,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 2,
    region: 'Africa',
    lat: 12.2,
    lon: 13.5,
    radiusKm: 550,
    belligerents: ['Nigeria, Chad, Cameroon & Niger (MNJTF)', 'Boko Haram & ISWAP'],
    casualties: '350,000+ (war & humanitarian toll)',
    summary: 'Jihadist insurgency centered on northeastern Nigeria and the Lake Chad basin causing massive regional displacement.',
    keyEvents: [
      { year: 2009, text: 'Boko Haram launches armed uprising in Borno State.' },
      { year: 2015, text: 'Multinational Joint Task Force recaptures most held territory.' }
    ]
  },
  {
    id: 'syrian-civil-war',
    name: 'Syrian Civil War',
    startYear: 2011,
    endYear: 2024,
    type: 'civil',
    scale: 4,
    region: 'Middle East',
    lat: 35.2,
    lon: 38.5,
    radiusKm: 550,
    belligerents: ['Syrian Opposition / HTS, SDF & Regional Actors', 'Assad Government (backed by Russia & Iran); ISIS'],
    casualties: '500,000–620,000',
    summary: 'Sparked by 2011 Arab Spring protests, Syria\'s civil war drew in global and regional powers, displaced over 12 million people, and ended with the fall of Bashar al-Assad in December 2024.',
    keyEvents: [
      { year: 2011, text: 'Pro-democracy protests met with crackdown, igniting armed rebellion.' },
      { year: 2015, text: 'Russian military intervention bolsters Damascus.' },
      { year: 2019, text: 'SDF and coalition eliminate ISIS\'s last Syrian enclave at Baghouz.' },
      { year: 2024, text: 'Rapid rebel offensive captures Aleppo and Damascus, toppling Assad (December).' }
    ]
  },
  {
    id: 'libyan-civil-war',
    name: 'Libyan Civil Wars',
    startYear: 2011,
    endYear: 2020,
    type: 'civil',
    scale: 2,
    region: 'Africa',
    lat: 31.2,
    lon: 16.5,
    radiusKm: 850,
    belligerents: ['Anti-Gaddafi Rebels & NATO (2011); GNA vs LNA (2014–2020)', 'Gaddafi Regime (2011); Rival Factions'],
    casualties: '40,000+',
    summary: 'NATO-backed 2011 uprising overthrew Muammar Gaddafi, followed by a second civil war between rival eastern and western governments until a 2020 ceasefire.',
    keyEvents: [
      { year: 2011, text: 'Fall and death of Muammar Gaddafi.' },
      { year: 2020, text: 'UN-brokered permanent ceasefire halts Battle of Tripoli.' }
    ]
  },
  {
    id: 'sahel-insurgency',
    name: 'Insurgency in the Sahel (Mali, Burkina Faso, Niger)',
    startYear: 2012,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: 15.0,
    lon: -1.5,
    radiusKm: 1000,
    belligerents: ['Alliance of Sahel States (Mali, Burkina Faso, Niger) & Foreign Partners', 'JNIM, ISGS & Tuareg Separatists'],
    casualties: '80,000+',
    summary: 'Spreading insurgency across the central Sahel triggered by the 2012 Mali crisis, accompanied by military coups and shifting geopolitical alliances.',
    keyEvents: [
      { year: 2012, text: 'Northern Mali conflict erupts; French Operation Serval follows in 2013.' },
      { year: 2023, text: 'Mali, Burkina Faso, and Niger form Alliance of Sahel States after Western troop exits.' }
    ]
  },
  {
    id: 'south-sudanese-civil-war',
    name: 'South Sudanese Civil War',
    startYear: 2013,
    endYear: 2020,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: 7.5,
    lon: 30.2,
    radiusKm: 600,
    belligerents: ['Government of South Sudan (Salva Kiir)', 'SPLM-IO (Riek Machar)'],
    casualties: '380,000–400,000',
    summary: 'Civil war in the world\'s youngest nation triggered severe famine and displacement before a 2020 unity government formed.',
    keyEvents: [
      { year: 2013, text: 'Fighting erupts in Juba and spreads across Upper Nile.' },
      { year: 2020, text: 'Coalition unity government inaugurated.' }
    ]
  },
  {
    id: 'russo-ukrainian-war',
    name: 'Russo–Ukrainian War',
    startYear: 2014,
    endYear: 2026,
    ongoing: true,
    type: 'interstate',
    scale: 4,
    region: 'Europe',
    lat: 48.5,
    lon: 35.5,
    radiusKm: 900,
    theaters: [
      { name: 'Donbas & Southern Front', lat: 48.0, lon: 37.5 },
      { name: 'Crimea & Black Sea', lat: 45.0, lon: 34.0 },
      { name: 'Northern Border & Kursk', lat: 51.0, lon: 34.5 }
    ],
    belligerents: ['Ukraine (backed by Western Coalition)', 'Russian Federation'],
    casualties: '1,000,000+ (killed & wounded combined est.)',
    summary: 'Europe\'s largest interstate war since World War II; began with Russia\'s 2014 annexation of Crimea and Donbas fighting, escalating to full-scale invasion in February 2022.',
    keyEvents: [
      { year: 2014, text: 'Russia annexes Crimea; war erupts in eastern Donbas.' },
      { year: 2022, text: 'Full-scale Russian invasion (Feb 24); Battle of Kyiv; Kharkiv & Kherson counteroffensives.' },
      { year: 2023, text: 'Intense drone, artillery, and positional attrition along the eastern front.' },
      { year: 2024, text: 'Ukrainian cross-border incursion into Kursk; grinding Donbas battles.' },
      { year: 2025, text: 'Continued high-intensity drone warfare and diplomatic ceasefire talks.' }
    ]
  },
  {
    id: 'yemeni-civil-war',
    name: 'Yemeni Civil War & Red Sea Crisis',
    startYear: 2014,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 3,
    region: 'Middle East',
    lat: 15.35,
    lon: 44.2,
    radiusKm: 650,
    belligerents: ['Houthi Movement (Ansar Allah)', 'Yemeni Government, STC & Saudi-led Coalition'],
    casualties: '377,000+ (war & humanitarian toll)',
    summary: 'Multi-sided war following the Houthi takeover of Sana\'a, creating a severe humanitarian crisis and later expanding into Red Sea maritime attacks.',
    keyEvents: [
      { year: 2015, text: 'Saudi-led coalition intervenes militarily.' },
      { year: 2022, text: 'UN-brokered truce sharply reduces domestic fighting.' },
      { year: 2024, text: 'Houthi attacks on Red Sea shipping trigger U.S.–UK strikes.' }
    ]
  },
  {
    id: 'second-nagorno-karabakh-war',
    name: '2020 Nagorno–Karabakh War & 2023 Offensive',
    startYear: 2020,
    endYear: 2023,
    type: 'interstate',
    scale: 2,
    region: 'Asia',
    lat: 39.8,
    lon: 46.8,
    radiusKm: 300,
    belligerents: ['Azerbaijan', 'Armenia & Artsakh'],
    casualties: '7,000+',
    summary: 'Azerbaijan decisively deployed drones and precision artillery in 2020 and regained full control of Nagorno-Karabakh in September 2023.',
    keyEvents: [
      { year: 2020, text: '44-day war restores Azerbaijani control over surrounding districts and Shusha.' },
      { year: 2023, text: '24-hour offensive dissolves the breakaway Artsakh republic.' }
    ]
  },
  {
    id: 'tigray-war',
    name: 'Tigray War (Ethiopia)',
    startYear: 2020,
    endYear: 2022,
    type: 'civil',
    scale: 3,
    region: 'Africa',
    lat: 13.5,
    lon: 39.5,
    radiusKm: 500,
    belligerents: ['Ethiopian Federal Government & Eritrea', 'Tigray People\'s Liberation Front (TPLF)'],
    casualties: '300,000–600,000 (war & famine)',
    summary: 'Intense northern Ethiopian war resulting in immense civilian suffering before the November 2022 Pretoria Peace Agreement.',
    keyEvents: [
      { year: 2020, text: 'Federal offensive into Tigray begins in November.' },
      { year: 2022, text: 'Pretoria Agreement halts fighting in Tigray.' }
    ]
  },
  {
    id: 'myanmar-civil-war',
    name: 'Myanmar Civil War',
    startYear: 2021,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 3,
    region: 'Southeast Asia',
    lat: 21.0,
    lon: 96.2,
    radiusKm: 700,
    belligerents: ['People\'s Defense Forces (NUG) & Ethnic Resistance Organizations', 'Myanmar Military Junta (Tatmadaw)'],
    casualties: '70,000+ (over 3 million displaced)',
    summary: 'Nationwide armed resistance erupted after the February 2021 military coup, with ethnic coalitions seizing large swaths of border territory.',
    keyEvents: [
      { year: 2021, text: 'Military coup sparks nationwide protests and armed resistance.' },
      { year: 2023, text: 'Operation 1027 captures major junta bases in Shan State.' },
      { year: 2024, text: 'Resistance groups make sweeping gains across Rakhine and border regions.' }
    ]
  },
  {
    id: 'sudanese-civil-war-2023',
    name: 'Sudanese Civil War (2023–present)',
    startYear: 2023,
    endYear: 2026,
    ongoing: true,
    type: 'civil',
    scale: 4,
    region: 'Africa',
    lat: 15.6,
    lon: 32.5,
    radiusKm: 1000,
    theaters: [
      { name: 'Khartoum & Central Sudan', lat: 15.6, lon: 32.5 },
      { name: 'Darfur & Kordofan', lat: 13.6, lon: 25.3 }
    ],
    belligerents: ['Sudanese Armed Forces (SAF)', 'Rapid Support Forces (RSF)'],
    casualties: '150,000+ (over 11 million displaced)',
    summary: 'Power struggle between Sudan\'s military and the paramilitary RSF devastated Khartoum and Darfur, creating the world\'s largest displacement crisis.',
    keyEvents: [
      { year: 2023, text: 'Heavy urban warfare erupts in Khartoum (April 15) and spreads across Darfur.' },
      { year: 2024, text: 'Famine declared in parts of Darfur; siege of El Fasher.' },
      { year: 2025, text: 'SAF regains key positions in Khartoum as fighting persists nationwide.' }
    ]
  },
  {
    id: 'israel-hamas-regional-war',
    name: 'Gaza War & Middle East Regional Conflict',
    startYear: 2023,
    endYear: 2026,
    ongoing: true,
    type: 'interstate',
    scale: 3,
    region: 'Middle East',
    lat: 31.4,
    lon: 34.4,
    radiusKm: 550,
    theaters: [
      { name: 'Gaza Strip', lat: 31.4, lon: 34.35 },
      { name: 'Southern Lebanon & Israel', lat: 33.2, lon: 35.4 },
      { name: 'Iran–Israel Direct Exchanges', lat: 32.5, lon: 51.0 }
    ],
    belligerents: ['Israel', 'Hamas, Hezbollah, Houthis & Iran-aligned Axis'],
    casualties: '60,000+',
    summary: 'Triggered by the October 7, 2023 Hamas-led attacks on southern Israel, the war devastated Gaza and expanded into hostilities across Lebanon, Yemen, and direct Iran–Israel strikes.',
    keyEvents: [
      { year: 2023, text: 'October 7 attacks ignite full-scale war in Gaza and northern border clashes.' },
      { year: 2024, text: 'Escalation into Lebanon and unprecedented direct missile exchanges with Iran.' },
      { year: 2025, text: 'Fragile ceasefire agreements and continuing regional instability.' }
    ]
  }
];
