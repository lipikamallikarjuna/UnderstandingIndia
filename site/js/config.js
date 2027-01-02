// Settings for the site.
window.CONFIG = {
  REPO: "lipikamallikarjuna/UnderstandingIndia",
  BRANCH: "main",
  STATUS: {
    "checked":   { label: "Checked",   note: "Checked against an official or primary source." },
    "secondary": { label: "Secondary", note: "From reputable secondary sources (encyclopaedias, news, books); not yet checked against a primary source." },
    "to-verify": { label: "To verify", note: "A draft or lead. Don't rely on it yet." }
  },

  // Regions follow the Ministry of Home Affairs zonal councils; the islands sit outside them.
  REGIONS: {
    North:     { colour: "#d6a46e", about: "Northern Zonal Council" },
    Central:   { colour: "#c9b47e", about: "Central Zonal Council" },
    East:      { colour: "#93b79c", about: "Eastern Zonal Council" },
    Northeast: { colour: "#79a9ad", about: "North Eastern Council" },
    West:      { colour: "#d6957f", about: "Western Zonal Council" },
    South:     { colour: "#97a8cf", about: "Southern Zonal Council" },
    Islands:   { colour: "#b3c0c9", about: "Island union territories" }
  },
  RAMP: ["#efe4cf", "#e2cfa6", "#d2b47c", "#bf9557", "#a4773a", "#7f5a26"],

  // Tile map: [short code, column, row]. Each tile is one state or UT, placed roughly where it lies.
  TILES: {
    "jammu-and-kashmir": ["JK", 3, 0], "ladakh": ["LA", 4, 0],
    "punjab": ["PB", 3, 1], "himachal-pradesh": ["HP", 4, 1],
    "chandigarh": ["CH", 2, 2], "haryana": ["HR", 3, 2], "uttarakhand": ["UK", 4, 2],
    "rajasthan": ["RJ", 2, 3], "delhi": ["DL", 3, 3], "uttar-pradesh": ["UP", 4, 3], "bihar": ["BR", 5, 3],
    "sikkim": ["SK", 6, 3], "arunachal-pradesh": ["AR", 8, 3],
    "gujarat": ["GJ", 1, 4], "madhya-pradesh": ["MP", 2, 4], "chhattisgarh": ["CG", 3, 4], "jharkhand": ["JH", 4, 4],
    "west-bengal": ["WB", 5, 4], "assam": ["AS", 7, 4], "nagaland": ["NL", 8, 4],
    "dadra-and-nagar-haveli-and-daman-and-diu": ["DD", 1, 5], "maharashtra": ["MH", 2, 5], "telangana": ["TS", 3, 5],
    "odisha": ["OD", 4, 5], "meghalaya": ["ML", 6, 5], "tripura": ["TR", 7, 5], "manipur": ["MN", 8, 5],
    "goa": ["GA", 1, 6], "karnataka": ["KA", 2, 6], "andhra-pradesh": ["AP", 3, 6], "mizoram": ["MZ", 7, 6],
    "lakshadweep": ["LD", 1, 7], "kerala": ["KL", 2, 7], "tamil-nadu": ["TN", 3, 7], "puducherry": ["PY", 4, 7],
    "andaman-and-nicobar-islands": ["AN", 6, 7]
  },

  // Eras for the timeline. Each gets equal width in the overview.
  ERAS: [
    { id: "ancient",   title: "Ancient",        span: "to 600 BCE",  from: -3300, to: -600, about: "Indus cities and the Vedic age" },
    { id: "classical", title: "Classical",      span: "600 BCE–600", from: -600,  to: 600,  about: "Buddha and Mahavira, Mauryas, Guptas" },
    { id: "early-med", title: "Early medieval", span: "600–1200",    from: 600,   to: 1200, about: "Regional kingdoms: Cholas, Chalukyas, Rashtrakutas" },
    { id: "late-med",  title: "Late medieval",  span: "1200–1700",   from: 1200,  to: 1700, about: "Sultanates, Vijayanagara, Mughals, Marathas" },
    { id: "colonial",  title: "Colonial",       span: "1700–1947",   from: 1700,  to: 1947, about: "Company rule, the Raj, the freedom struggle" },
    { id: "republic",  title: "Republic",       span: "1947–today",  from: 1947,  to: 2027, about: "Partition, the Constitution, wars, reforms" }
  ],
  // The timeline chart shows these themes. State histories are hidden until asked for,
  // except these southern kingdoms, which shaped the whole country.
  TIMELINE_THEMES: ["history", "defence"],
  TIMELINE_ALSO: ["satavahana-dynasty", "nizams-of-hyderabad", "operation-polo", "yadavas-of-devagiri", "maratha-mughal-war", "peshwas", "rise-of-bombay", "naval-mutiny-1946", "mumbai-attacks-2008", "pandya-dynasty", "pallava-dynasty", "badami-chalukyas", "rashtrakuta-empire",
    "hoysala-kingdom", "kakatiya-dynasty", "anglo-mysore-wars"],
  // Shortcuts on the opening page.
  BEGIN_WITH: [["why-we-celebrate", "Why we celebrate"], ["kumbh-mela", "Kumbh Mela"], ["hindu-calendar", "The calendar"],
    ["nakshatras-and-stars", "The stars"], ["puja", "What rituals mean"], ["samskaras", "Rites of a life"], ["yoga", "Yoga"], ["meditation", "Meditation"],
    ["proverbs-and-sayings", "Proverbs"], ["panchatantra", "Animal stories"], ["thinkers-and-poets", "Thinkers and poets"], ["nalanda", "Nalanda"]],
  // The list under the chart, grouped.
  TIMELINE_GROUPS: [
    { title: "History", themes: ["history", "defence"], states: false, open: true },
    { title: "History in the states", themes: ["history", "defence"], states: true },
    { title: "People", themes: ["people"] },
    { title: "Culture, land and ideas", themes: ["traditions", "philosophy", "land-and-people"] },
    { title: "Politics and society", themes: ["polity", "current-affairs", "society"] },
    { title: "Economy and science", themes: ["economy-development"] }
  ]
};
