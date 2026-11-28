window.HV_CONSTANTS = (() => {
  const ERA_COLORS = {
    "Prehistory & Origins": "#F59E0B",
    "Ancient Civilizations": "#E5A93C",
    "Medieval & Renaissance": "#A855F7",
    "Early Modern & Revolutions": "#38BDF8",
    "19th Century & Industry": "#FB7185",
    "World Wars (1914–1945)": "#EF4444",
    "Cold War & Modern": "#34D399",
  };

  const ERA_ICONS = {
    "Prehistory & Origins": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    "Ancient Civilizations": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
    "Medieval & Renaissance": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>',
    "Early Modern & Revolutions": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    "19th Century & Industry": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>',
    "World Wars (1914–1945)": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    "Cold War & Modern": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>',
  };

  const ERA_SUMMARIES = {
    "Prehistory & Origins": "From deep geological forces and early human survival to the first megalithic sanctuaries at Göbekli Tepe.",
    "Ancient Civilizations": "The rise of monumental empires along the Nile, Mediterranean, Mesoamerica, and East Asia.",
    "Medieval & Renaissance": "Viking voyages, Byzantine survival, the Black Death, and the rebirth of European engineering.",
    "Early Modern & Revolutions": "Global maritime empires, revolutionary upheavals, and the birth of modern nation-states.",
    "19th Century & Industry": "The Civil War, transcontinental railroads, steel, oil, and the titans of modern industry.",
    "World Wars (1914–1945)": "Global mechanized warfare across Europe, North Africa, the Pacific, and the dawn of the atomic age.",
    "Cold War & Modern": "Supersonic flight, megastructures, space-age physics, and defining moments up to the present day.",
  };

  const DOC_PERIODS = {
    ...(window.HISTORY_PERIODS_EXTRA || {}),
    IkHXVaWBYEU: { sort: -100000, label: "Deep Earth · Volcanoes" },
    eW8jnl3vXjM: { sort: -50000, label: "c. 70,000 BCE · Paleolithic" },
    "vXJc-Y3Mf5w": { sort: -10000, label: "c. 10,000 BCE · Neolithic" },
    BEn6ZHtMECM: { sort: -9400, label: "c. 9,400 BCE · Pre-Pottery" },
    "9cdUxZuarL0": { sort: -2500, label: "c. 2500 BCE · Old Kingdom" },
    ifX4N84ui7s: { sort: -550, label: "c. 550 BCE · Achaemenid" },
    gzse_FxSmqU: { sort: -450, label: "c. 450 BCE · Classical Greece" },
    J9Md7X4WrMQ: { sort: -218, label: "218 BCE · Punic Wars" },
    svQbhZR0NyA: { sort: -210, label: "210 BCE · Qin & Ming" },
    gxqPbGqYACw: { sort: -44, label: "44 BCE – 117 CE · Pax Romana" },
    xiAY4UJfplI: { sort: 80, label: "80 – 476 CE · Imperial Rome" },
    "nE65Y8-CvQs": { sort: 600, label: "c. 600 CE · Classic Maya" },
    bK4ypIfEkjg: { sort: 1325, label: "1325 – 1521 · Aztec Empire" },
    LV801eQzUQ0: { sort: 500, label: "500 – 800 CE · Early Middle Ages" },
    CXg8tj9xaQg: { sort: 537, label: "537 – 1453 · Byzantine Empire" },
    J9DwXeAtWrs: { sort: 793, label: "793 – 1066 · Viking Age" },
    SOZadUVU2BY: { sort: 1347, label: "1347 – 1351 · Black Death" },
    Jn0WH0tPaJg: { sort: 1456, label: "c. 1456 · Wallachia" },
    uVEaDUoforU: { sort: 1490, label: "c. 1490 · Italian Renaissance" },
    "q5O--KZ-0Ws": { sort: 1607, label: "1607 – 1775 · Colonial Era" },
    jCDwCUK0Zbg: { sort: 1776, label: "1775 – 1783 · Revolution" },
    E56HCujoVME: { sort: 1804, label: "1804 – 1815 · Napoleonic Era" },
    cxvi8EQUr6A: { sort: 1815, label: "18th–19th c. · British Empire" },
    AtNbQnBWGa0: { sort: 1863, label: "July 1863 · Gettysburg" },
    IW7peTzDhIw: { sort: 1863.1, label: "July 1863 · Little Round Top" },
    "9jDQfgTZevk": { sort: 1864, label: "1862 – 1865 · Civil War" },
    DydmaedDIhE: { sort: 1865, label: "1865 – 1877 · Reconstruction" },
    g180A6k7814: { sort: 1872, label: "1870s · Age of Steel" },
    HkLqAqOvynk: { sort: 1880, label: "1880s · Rail & Trusts" },
    fvBYsGRJ7x4: { sort: 1908, label: "1908 · Model T & Reform" },
    KV8bCE8JC84: { sort: 1914, label: "1914 – 1918 · World War I" },
    GUCEsrLt9qU: { sort: 1942, label: "Nov 1942 · North Africa" },
    COC1CZlXWCc: { sort: 1943, label: "1943 · Pacific Air War" },
    "6VM46P7skNQ": { sort: 1944, label: "Dec 1944 · Battle of the Bulge" },
    "1y1jGZnzB7U": { sort: 1945, label: "1945 · Atomic Age" },
    jFxOiXroecc: { sort: 1936, label: "1930s · Megastructures" },
    "w07LG-WjKJ4": { sort: 1947, label: "1947 · Breaking Mach 1" },
    PS8XT1_EsSQ: { sort: 1950, label: "1950s · Jet Age" },
    tgkqSPHY8Gk: { sort: 1957, label: "1957 · Mackinac Bridge" },
    YQFpAEz6iHY: { sort: 2001, label: "2001 – 2016 · 9/11 & Aftermath" },
    c08Zzc0xepI: { sort: 2020, label: "Modern Physics · Multiverse" },
    t1bfmHNwLE8: { sort: 2026, label: "Future Earth · Present Day+" },
  };

  const ICONS = {
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    bookmark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
    bookmarkFill: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
    thumbsUp: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    volOn: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volMute: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  };

  const SORT_OPTIONS = [
    { value: "rating", label: "Highest Rated (1–10)" },
    { value: "chrono", label: "Chronological (Oldest → Modern)" },
    { value: "views", label: "Most Viewed" },
    { value: "duration", label: "Longest Runtime" },
    { value: "year", label: "Newest Upload" },
  ];

  function formatViews(n) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}K views`;
    return `${n} views`;
  }

  function formatLikes(n) {
    return n >= 1_000 ? `${(n / 1_000).toFixed(1)}K` : String(n);
  }

  function formatTimeAgo(ts) {
    const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return "Watched just now";
    if (s < 3600) return `Watched ${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `Watched ${Math.floor(s / 3600)}h ago`;
    return `Watched ${Math.floor(s / 86400)}d ago`;
  }

  function formatTimestamp(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
  }

  return { ERA_COLORS, ERA_ICONS, ERA_SUMMARIES, DOC_PERIODS, ICONS, SORT_OPTIONS, formatViews, formatLikes, formatTimeAgo, formatTimestamp };
})();
