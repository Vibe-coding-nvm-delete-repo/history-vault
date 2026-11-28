(() => {
  const docs = Array.isArray(window.HISTORY_DOCS) ? window.HISTORY_DOCS : [];
  const eras = Array.isArray(window.HISTORY_ERAS) ? window.HISTORY_ERAS : [];
  const enriched = window.HISTORY_ENRICHED || {};
  const STORAGE_KEY = "history_vault_library_v2";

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
    vXJc_Y3Mf5w: { sort: -10000, label: "c. 10,000 BCE · Neolithic" },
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
    w07LG_WjKJ4: { sort: 1947, label: "1947 · Breaking Mach 1" },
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
  };

  // Pre-index for O(1) lookups & <0.1ms search
  const docsById = new Map();
  const eraCounts = new Map();
  const catCounts = new Map();
  for (const d of docs) {
    d._searchBlob = `${d.title} ${d.series} ${d.channel || ""} ${d.era} ${d.category} ${d.description}`.toLowerCase();
    docsById.set(d.id, d);
    eraCounts.set(d.era, (eraCounts.get(d.era) || 0) + 1);
    catCounts.set(d.category, (catCounts.get(d.category) || 0) + 1);
  }

  const state = {
    view: "browse",
    era: "All",
    category: "All",
    sort: "rating",
    search: "",
    gemsOnly: false,
    minRating: 8.0,
    schedFilter: "all",
    activeDocId: null,
    activeSidebarTab: "timeline",
    openDropdown: null,
    lib: loadLibrary(),
  };

  // Fast YouTube IFrame API + Custom 0ms Control Deck
  const PREFS_KEY = "history_vault_player_prefs_v1";
  let playerPrefs = { volume: 85, muted: false, speed: 1 };
  try {
    const rawP = localStorage.getItem(PREFS_KEY);
    if (rawP) playerPrefs = { ...playerPrefs, ...JSON.parse(rawP) };
  } catch {}
  function savePlayerPrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(playerPrefs));
    } catch {}
  }

  let ytApiReady = false;
  let ytPlayer = null;
  let pendingVideoId = null;
  let timelineTimer = null;
  let isPlayingState = true;

  const PLAY_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const PAUSE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  const VOL_ON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const VOL_MUTE_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function applyPlayerPrefs() {
    if (!ytPlayer) return;
    try {
      if (typeof ytPlayer.setVolume === "function") ytPlayer.setVolume(playerPrefs.volume);
      if (playerPrefs.muted && typeof ytPlayer.mute === "function") ytPlayer.mute();
      else if (!playerPrefs.muted && typeof ytPlayer.unMute === "function") ytPlayer.unMute();
      if (typeof ytPlayer.setPlaybackRate === "function") ytPlayer.setPlaybackRate(playerPrefs.speed);
    } catch {}
  }

  function syncControlsUI() {
    els.ctrlPlayBtn.innerHTML = isPlayingState ? PAUSE_SVG : PLAY_SVG;
    els.ctrlMuteBtn.innerHTML = playerPrefs.muted || playerPrefs.volume === 0 ? VOL_MUTE_SVG : VOL_ON_SVG;
    els.ctrlVolumeSlider.value = String(playerPrefs.muted ? 0 : playerPrefs.volume);
    els.ctrlVolPct.textContent = `${playerPrefs.muted ? 0 : playerPrefs.volume}%`;
    els.speedPills.querySelectorAll(".speed-pill").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.speed) === playerPrefs.speed);
    });
  }

  function togglePlayPause() {
    isPlayingState = !isPlayingState;
    syncControlsUI();
    if (ytPlayer) {
      try {
        if (isPlayingState) ytPlayer.playVideo();
        else ytPlayer.pauseVideo();
      } catch {}
    }
  }

  function setVolumeFast(val) {
    const v = Math.max(0, Math.min(100, Number(val)));
    playerPrefs.volume = v;
    playerPrefs.muted = v === 0;
    syncControlsUI();
    savePlayerPrefs();
    if (ytPlayer) {
      try {
        ytPlayer.setVolume(v);
        if (v === 0) ytPlayer.mute();
        else ytPlayer.unMute();
      } catch {}
    }
  }

  function toggleMuteFast() {
    playerPrefs.muted = !playerPrefs.muted;
    syncControlsUI();
    savePlayerPrefs();
    if (ytPlayer) {
      try {
        if (playerPrefs.muted) ytPlayer.mute();
        else {
          ytPlayer.unMute();
          ytPlayer.setVolume(playerPrefs.volume || 85);
        }
      } catch {}
    }
  }

  function setSpeedFast(rate) {
    const r = Number(rate);
    playerPrefs.speed = r;
    syncControlsUI();
    savePlayerPrefs();
    if (ytPlayer && typeof ytPlayer.setPlaybackRate === "function") {
      try {
        ytPlayer.setPlaybackRate(r);
      } catch {}
    }
  }

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      ytApiReady = true;
      return;
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      ytApiReady = true;
      if (typeof prev === "function") prev();
      if (pendingVideoId) mountOrLoadPlayer(pendingVideoId);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }

  function mountOrLoadPlayer(videoId) {
    pendingVideoId = videoId;
    isPlayingState = true;
    syncControlsUI();
    const mount = document.getElementById("ytPlayerMount");
    if (!mount) return;

    if (ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.loadVideoById(videoId);
      applyPlayerPrefs();
      return;
    }

    if (ytApiReady && window.YT && window.YT.Player) {
      const origin = window.location.protocol.startsWith("http") ? window.location.origin : undefined;
      ytPlayer = new window.YT.Player("ytPlayerMount", {
        videoId,
        playerVars: { autoplay: 1, controls: 1, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, ...(origin ? { origin } : {}) },
        events: {
          onReady: (e) => {
            applyPlayerPrefs();
            try {
              e.target.playVideo();
            } catch {}
          },
          onStateChange: (e) => {
            if (window.YT && window.YT.PlayerState) {
              if (e.data === window.YT.PlayerState.PLAYING) {
                isPlayingState = true;
                applyPlayerPrefs();
                syncControlsUI();
              } else if (e.data === window.YT.PlayerState.PAUSED) {
                isPlayingState = false;
                syncControlsUI();
              }
            }
          },
        },
      });
      return;
    }

    mount.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.id = "ytFallbackFrame";
    iframe.title = "Documentary Player";
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    mount.appendChild(iframe);
  }

  function seekPlayer(seconds) {
    if (ytPlayer && typeof ytPlayer.seekTo === "function") {
      ytPlayer.seekTo(seconds, true);
      ytPlayer.playVideo();
    } else {
      const frame = document.getElementById("ytFallbackFrame");
      if (frame && state.activeDocId) {
        frame.src = `https://www.youtube.com/embed/${state.activeDocId}?autoplay=1&rel=0&playsinline=1&start=${seconds}`;
      }
    }
    updateLiveTimelineUI(seconds);
  }

  function formatTimestamp(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
    return `${m}:${String(rem).padStart(2, "0")}`;
  }

  function updateLiveTimelineUI(overrideSec) {
    const doc = docsById.get(state.activeDocId);
    if (!doc) return;
    let curSec = typeof overrideSec === "number" ? overrideSec : 0;
    let totalSec = doc.durationMin * 60;

    if (typeof overrideSec !== "number" && ytPlayer && typeof ytPlayer.getCurrentTime === "function") {
      try {
        curSec = ytPlayer.getCurrentTime() || 0;
        const d = ytPlayer.getDuration();
        if (d > 0) totalSec = d;
      } catch {}
    }

    const pct = Math.min(100, Math.max(0, (curSec / Math.max(1, totalSec)) * 100));
    els.liveProgressFill.style.width = `${pct.toFixed(1)}%`;
    if (els.scrubThumb) els.scrubThumb.style.left = `${pct.toFixed(1)}%`;
    els.liveClock.textContent = `${formatTimestamp(curSec)} / ${formatTimestamp(totalSec)}`;

    const chapters = enriched[doc.id]?.chapters || [];
    let activeIdx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (curSec >= chapters[i].start) activeIdx = i;
    }
    if (chapters[activeIdx]) {
      els.liveChapterLabel.textContent = chapters[activeIdx].title;
    }
    const btns = els.chapterList.querySelectorAll(".chapter-btn");
    btns.forEach((b, idx) => b.classList.toggle("is-playing", idx === activeIdx));
  }

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const wl = parsed.watchLater && typeof parsed.watchLater === "object" && !Array.isArray(parsed.watchLater) ? parsed.watchLater : {};
        return {
          watchLater: wl,
          saved: new Set(Array.isArray(parsed.saved) ? parsed.saved : []),
          history: Array.isArray(parsed.history) ? parsed.history : [],
        };
      }
    } catch {}
    return { watchLater: {}, saved: new Set(), history: [] };
  }

  function saveLibrary() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          watchLater: state.lib.watchLater,
          saved: [...state.lib.saved],
          history: state.lib.history.slice(0, 60),
        })
      );
    } catch {}
  }

  const els = {
    brandHome: document.getElementById("brandHome"),
    libTabs: [...document.querySelectorAll(".lib-tab")],
    watchLaterCount: document.getElementById("watchLaterCount"),
    savedCount: document.getElementById("savedCount"),
    historyCount: document.getElementById("historyCount"),
    searchInput: document.getElementById("searchInput"),
    heroSection: document.getElementById("heroSection"),
    heroImg: document.getElementById("heroImg"),
    heroRating: document.getElementById("heroRating"),
    heroEraChip: document.getElementById("heroEraChip"),
    heroDuration: document.getElementById("heroDuration"),
    heroTitle: document.getElementById("heroTitle"),
    heroDesc: document.getElementById("heroDesc"),
    heroWatchBtn: document.getElementById("heroWatchBtn"),
    heroLaterBtn: document.getElementById("heroLaterBtn"),
    heroSaveBtn: document.getElementById("heroSaveBtn"),
    eraDropdown: document.getElementById("eraDropdown"),
    eraSelectedText: document.getElementById("eraSelectedText"),
    categoryDropdown: document.getElementById("categoryDropdown"),
    categorySelectedText: document.getElementById("categorySelectedText"),
    sortDropdown: document.getElementById("sortDropdown"),
    sortSelectedText: document.getElementById("sortSelectedText"),
    hiddenGemsBtn: document.getElementById("hiddenGemsBtn"),
    ratingSlider: document.getElementById("ratingSlider"),
    ratingSliderVal: document.getElementById("ratingSliderVal"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    scheduleBar: document.getElementById("scheduleBar"),
    schedPills: [...document.querySelectorAll(".sched-pill")],
    topRatedSection: document.getElementById("topRatedSection"),
    topRatedRail: document.getElementById("topRatedRail"),
    catalogHeading: document.getElementById("catalogHeading"),
    catalogCount: document.getElementById("catalogCount"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    catalogGrid: document.getElementById("catalogGrid"),
    worldTimelineView: document.getElementById("worldTimelineView"),
    emptyState: document.getElementById("emptyState"),
    emptyTitle: document.getElementById("emptyTitle"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    theaterModal: document.getElementById("theaterModal"),
    closeTheaterBtn: document.getElementById("closeTheaterBtn"),
    fileProtocolWarn: document.getElementById("fileProtocolWarn"),
    theaterRating: document.getElementById("theaterRating"),
    theaterEraChip: document.getElementById("theaterEraChip"),
    theaterSeries: document.getElementById("theaterSeries"),
    theaterTitle: document.getElementById("theaterTitle"),
    theaterMeta: document.getElementById("theaterMeta"),
    theaterLaterBtn: document.getElementById("theaterLaterBtn"),
    theaterSaveBtn: document.getElementById("theaterSaveBtn"),
    theaterYtLink: document.getElementById("theaterYtLink"),
    theaterScoreBig: document.getElementById("theaterScoreBig"),
    theaterReason: document.getElementById("theaterReason"),
    scoreBars: document.getElementById("scoreBars"),
    liveChapterLabel: document.getElementById("liveChapterLabel"),
    liveClock: document.getElementById("liveClock"),
    liveProgressFill: document.getElementById("liveProgressFill"),
    scrubWrap: document.getElementById("scrubWrap"),
    scrubThumb: document.getElementById("scrubThumb"),
    playerContainer: document.getElementById("playerContainer"),
    ctrlPlayBtn: document.getElementById("ctrlPlayBtn"),
    ctrlBackBtn: document.getElementById("ctrlBackBtn"),
    ctrlFwdBtn: document.getElementById("ctrlFwdBtn"),
    ctrlMuteBtn: document.getElementById("ctrlMuteBtn"),
    ctrlVolumeSlider: document.getElementById("ctrlVolumeSlider"),
    ctrlVolPct: document.getElementById("ctrlVolPct"),
    speedPills: document.getElementById("speedPills"),
    ctrlFsBtn: document.getElementById("ctrlFsBtn"),
    sidebarTabs: [...document.querySelectorAll(".s-tab")],
    cmtBadge: document.getElementById("cmtBadge"),
    panelTimeline: document.getElementById("panelTimeline"),
    panelComments: document.getElementById("panelComments"),
    panelUpNext: document.getElementById("panelUpNext"),
    theaterSummary: document.getElementById("theaterSummary"),
    chapterList: document.getElementById("chapterList"),
    commentsList: document.getElementById("commentsList"),
    upNextList: document.getElementById("upNextList"),
  };

  function formatViews(n) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}K views`;
    return `${n} views`;
  }

  function formatLikes(n) {
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return String(n);
  }

  function formatTimeAgo(ts) {
    const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "Watched just now";
    if (diffSec < 3600) return `Watched ${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `Watched ${Math.floor(diffSec / 3600)}h ago`;
    return `Watched ${Math.floor(diffSec / 86400)}d ago`;
  }

  function toggleWatchLater(id, btnEl) {
    if (state.lib.watchLater[id]) delete state.lib.watchLater[id];
    else state.lib.watchLater[id] = { plan: "tonight", addedAt: Date.now() };
    saveLibrary();
    updateCounts();
    if (btnEl && state.view !== "watchLater") {
      const isLater = Boolean(state.lib.watchLater[id]);
      btnEl.classList.toggle("is-active", isLater);
      btnEl.innerHTML = isLater ? ICONS.check : ICONS.clock;
      btnEl.title = isLater ? "Remove from Watch Later" : "Add to Watch Later";
    } else {
      render();
    }
    if (state.activeDocId === id) updateTheaterButtons(id);
  }

  function setWatchPlan(id, plan) {
    if (!state.lib.watchLater[id]) return;
    state.lib.watchLater[id].plan = plan;
    saveLibrary();
    render();
  }

  function toggleSaved(id, btnEl) {
    if (state.lib.saved.has(id)) state.lib.saved.delete(id);
    else state.lib.saved.add(id);
    saveLibrary();
    updateCounts();
    if (btnEl && state.view !== "saved") {
      const isSaved = state.lib.saved.has(id);
      btnEl.classList.toggle("is-active", isSaved);
      btnEl.innerHTML = isSaved ? ICONS.bookmarkFill : ICONS.bookmark;
      btnEl.title = isSaved ? "Remove from Saved" : "Save favorite";
    } else {
      render();
    }
    if (state.activeDocId === id) updateTheaterButtons(id);
  }

  function recordHistory(id) {
    state.lib.history = [{ id, watchedAt: Date.now() }, ...state.lib.history.filter((h) => h.id !== id)];
    saveLibrary();
    updateCounts();
  }

  function clearHistory() {
    state.lib.history = [];
    saveLibrary();
    render();
  }

  function updateCounts() {
    els.watchLaterCount.textContent = String(Object.keys(state.lib.watchLater).filter((id) => docsById.has(id)).length);
    els.savedCount.textContent = String([...state.lib.saved].filter((id) => docsById.has(id)).length);
    els.historyCount.textContent = String(state.lib.history.filter((h) => docsById.has(h.id)).length);
  }

  const SORT_OPTIONS = [
    { value: "rating", label: "Highest Rated (1–10)" },
    { value: "chrono", label: "Chronological (Oldest → Modern)" },
    { value: "views", label: "Most Viewed" },
    { value: "duration", label: "Longest Runtime" },
    { value: "year", label: "Newest Upload" },
  ];

  // Build dropdown options ONCE at startup for <0.5ms open/select
  const dropdownBuilt = new Set();
  function populateDropdown(container, options, currentVal, onSelect) {
    const menu = container.querySelector(".c-select-menu");
    if (!dropdownBuilt.has(container.id)) {
      dropdownBuilt.add(container.id);
      const frag = document.createDocumentFragment();
      for (const opt of options) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "option";
        btn.dataset.value = opt.value;
        btn.className = "c-option";

        const left = document.createElement("span");
        left.className = "c-option-left";
        if (opt.color) {
          const dot = document.createElement("span");
          dot.className = "era-dot";
          dot.style.background = opt.color;
          left.appendChild(dot);
        }
        const lbl = document.createElement("span");
        lbl.textContent = opt.label;
        left.appendChild(lbl);
        btn.appendChild(left);

        if (opt.sub) {
          const right = document.createElement("span");
          right.className = "c-option-sub";
          right.textContent = opt.sub;
          btn.appendChild(right);
        }

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          closeAllDropdowns();
          onSelect(opt.value);
        });
        frag.appendChild(btn);
      }
      menu.innerHTML = "";
      menu.appendChild(frag);
    }

    // O(1) active state toggle without DOM rebuild
    menu.querySelectorAll(".c-option").forEach((btn) => {
      const sel = btn.dataset.value === currentVal;
      btn.classList.toggle("is-selected", sel);
      btn.setAttribute("aria-selected", String(sel));
    });
  }

  function closeAllDropdowns() {
    for (const dd of [els.eraDropdown, els.categoryDropdown, els.sortDropdown]) {
      dd.classList.remove("is-open");
      dd.querySelector(".c-select-trigger").setAttribute("aria-expanded", "false");
      dd.querySelector(".c-select-menu").hidden = true;
    }
    state.openDropdown = null;
  }

  function setupDropdown(container) {
    const trigger = container.querySelector(".c-select-trigger");
    const menu = container.querySelector(".c-select-menu");

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = container.classList.contains("is-open");
      closeAllDropdowns();
      if (!wasOpen) {
        container.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        menu.hidden = false;
        state.openDropdown = container;
        const active = menu.querySelector(".is-selected") || menu.querySelector(".c-option");
        if (active) active.focus();
      }
    });

    menu.addEventListener("keydown", (e) => {
      const opts = [...menu.querySelectorAll(".c-option")];
      const idx = opts.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        opts[(idx + 1) % opts.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        opts[(idx - 1 + opts.length) % opts.length]?.focus();
      } else if (e.key === "Escape") {
        closeAllDropdowns();
        trigger.focus();
      }
    });
  }

  function renderDropdowns() {
    const eraOpts = [
      { value: "All", label: "All Eras", sub: String(docs.length) },
      ...eras.map((e) => ({
        value: e.id,
        label: e.id,
        color: ERA_COLORS[e.id] || "#E5A93C",
        sub: `${eraCounts.get(e.id) || 0}`,
      })),
    ];
    populateDropdown(els.eraDropdown, eraOpts, state.era, (v) => {
      state.era = v;
      render();
    });
    els.eraSelectedText.textContent =
      state.era === "All" ? `All Eras (${docs.length})` : `${state.era} (${eraCounts.get(state.era) || 0})`;

    const cats = [...catCounts.keys()].sort();
    const catOpts = [
      { value: "All", label: "All Topics", sub: String(docs.length) },
      ...cats.map((c) => ({ value: c, label: c, sub: String(catCounts.get(c) || 0) })),
    ];
    populateDropdown(els.categoryDropdown, catOpts, state.category, (v) => {
      state.category = v;
      render();
    });
    els.categorySelectedText.textContent =
      state.category === "All" ? `All Topics (${docs.length})` : `${state.category} (${catCounts.get(state.category) || 0})`;

    populateDropdown(els.sortDropdown, SORT_OPTIONS, state.sort, (v) => {
      state.sort = v;
      render();
    });
    els.sortSelectedText.textContent = SORT_OPTIONS.find((s) => s.value === state.sort)?.label || "Highest Rated";

    const hasFilters = state.era !== "All" || state.category !== "All" || state.gemsOnly || state.minRating > 8.0 || state.search.trim() !== "";
    els.clearFiltersBtn.hidden = !hasFilters;
    els.hiddenGemsBtn.classList.toggle("is-active", state.gemsOnly);
    els.hiddenGemsBtn.setAttribute("aria-pressed", String(state.gemsOnly));
    els.ratingSlider.value = String(state.minRating);
    els.ratingSliderVal.textContent = `★ ${state.minRating.toFixed(1)}+`;
  }

  function getFilteredDocs() {
    const q = state.search.trim().toLowerCase();
    let list;

    if (state.view === "history") {
      list = state.lib.history
        .map((h) => {
          const d = docsById.get(h.id);
          return d ? { ...d, _watchedAt: h.watchedAt } : null;
        })
        .filter(Boolean);
    } else if (state.view === "watchLater") {
      list = Object.entries(state.lib.watchLater)
        .filter(([, meta]) => state.schedFilter === "all" || meta.plan === state.schedFilter)
        .map(([id]) => docsById.get(id))
        .filter(Boolean);
    } else if (state.view === "saved") {
      list = [...state.lib.saved].map((id) => docsById.get(id)).filter(Boolean);
    } else {
      list = [...docs];
    }

    list = list.filter((d) => {
      if (d.rating < state.minRating) return false;
      if (state.gemsOnly && !d.hiddenGem) return false;
      if (state.era !== "All" && d.era !== state.era) return false;
      if (state.category !== "All" && d.category !== state.category) return false;
      if (!q) return true;
      return d._searchBlob.includes(q);
    });

    if (state.view !== "history") {
      list.sort((a, b) => {
        if (state.sort === "chrono") return a.eraOrder - b.eraOrder || b.rating - a.rating;
        if (state.sort === "views") return b.views - a.views;
        if (state.sort === "duration") return b.durationMin - a.durationMin;
        if (state.sort === "year") return b.year - a.year || b.rating - a.rating;
        return b.rating - a.rating || b.views - a.views;
      });
    }
    return list;
  }

  function createRatingRing(rating) {
    const pill = document.createElement("div");
    pill.className = `rating-ring-pill${rating >= 9.3 ? " is-masterpiece" : ""}`;
    const r = 8;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.min(10, Math.max(1, rating)) / 10);

    pill.innerHTML = `<svg class="rating-ring-svg" viewBox="0 0 22 22" aria-hidden="true">
      <circle class="rating-ring-bg" cx="11" cy="11" r="${r}"></circle>
      <circle class="rating-ring-fg" cx="11" cy="11" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
    </svg>`;
    const num = document.createElement("span");
    num.className = "rating-ring-num";
    num.textContent = rating.toFixed(1);
    pill.appendChild(num);
    return pill;
  }

  function createCard(doc) {
    const eraColor = ERA_COLORS[doc.era] || "#E5A93C";
    const card = document.createElement("article");
    card.className = "doc-card";

    const thumb = document.createElement("div");
    thumb.className = "doc-thumb";
    thumb.addEventListener("click", () => openTheater(doc.id));

    const img = document.createElement("img");
    img.src = doc.thumbnail;
    img.alt = doc.title;
    img.loading = "eager";
    img.addEventListener("error", () => {
      if (img.src !== doc.fallbackThumbnail) img.src = doc.fallbackThumbnail;
    });

    const scrim = document.createElement("div");
    scrim.className = "doc-thumb-scrim";

    const ratingRing = createRatingRing(doc.rating);

    const durBadge = document.createElement("span");
    durBadge.className = "doc-thumb-duration";
    durBadge.textContent = `${doc.durationMin}m`;

    const actions = document.createElement("div");
    actions.className = "doc-thumb-actions";

    const isLater = Boolean(state.lib.watchLater[doc.id]);
    const laterBtn = document.createElement("button");
    laterBtn.type = "button";
    laterBtn.className = `thumb-action-btn${isLater ? " is-active" : ""}`;
    laterBtn.title = isLater ? "Remove from Watch Later" : "Add to Watch Later";
    laterBtn.setAttribute("aria-label", laterBtn.title);
    laterBtn.innerHTML = isLater ? ICONS.check : ICONS.clock;
    laterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWatchLater(doc.id, laterBtn);
    });

    const isSaved = state.lib.saved.has(doc.id);
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = `thumb-action-btn${isSaved ? " is-active" : ""}`;
    saveBtn.title = isSaved ? "Remove from Saved" : "Save favorite";
    saveBtn.setAttribute("aria-label", saveBtn.title);
    saveBtn.innerHTML = isSaved ? ICONS.bookmarkFill : ICONS.bookmark;
    saveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSaved(doc.id, saveBtn);
    });

    actions.append(laterBtn, saveBtn);
    thumb.append(img, scrim, ratingRing, durBadge, actions);

    const body = document.createElement("div");
    body.className = "doc-body";

    const titleBtn = document.createElement("button");
    titleBtn.type = "button";
    titleBtn.className = "doc-title-btn";
    titleBtn.textContent = doc.title;
    titleBtn.addEventListener("click", () => openTheater(doc.id));

    const meta = document.createElement("div");
    meta.className = "doc-meta";
    const eraBadge = document.createElement("span");
    eraBadge.className = "doc-era-badge";
    eraBadge.style.setProperty("--era-color", eraColor);
    const dot = document.createElement("span");
    dot.className = "era-dot";
    dot.style.background = eraColor;
    eraBadge.append(dot, doc.era);
    meta.append(eraBadge, ` • ${doc.channel || doc.series} • ${formatViews(doc.views)}`);
    if (doc.hiddenGem) {
      const gem = document.createElement("span");
      gem.className = "gem-badge";
      gem.textContent = "Hidden Gem";
      meta.appendChild(gem);
    }
    if (doc._watchedAt) meta.append(` • ${formatTimeAgo(doc._watchedAt)}`);

    const takeaway = document.createElement("p");
    takeaway.className = "doc-takeaway";
    takeaway.textContent = doc.ratingReason;

    body.append(titleBtn, meta, takeaway);

    if (state.view === "watchLater" && state.lib.watchLater[doc.id]) {
      const row = document.createElement("div");
      row.className = "doc-schedule-row";
      const sel = document.createElement("select");
      sel.className = "doc-schedule-select";
      sel.setAttribute("aria-label", `When to watch ${doc.title}`);
      for (const [val, label] of [
        ["tonight", "Watch Tonight"],
        ["weekend", "This Weekend"],
        ["anytime", "Anytime"],
      ]) {
        const o = document.createElement("option");
        o.value = val;
        o.textContent = label;
        if (state.lib.watchLater[doc.id].plan === val) o.selected = true;
        sel.appendChild(o);
      }
      sel.addEventListener("change", (e) => setWatchPlan(doc.id, e.target.value));
      row.appendChild(sel);
      body.appendChild(row);
    }

    card.append(thumb, body);
    return card;
  }

  function renderHero() {
    const featured = docs[0];
    if (!featured) return;
    els.heroSection.hidden =
      state.view !== "browse" ||
      state.era !== "All" ||
      state.category !== "All" ||
      state.gemsOnly ||
      state.minRating > 8.0 ||
      state.search.trim() !== "";
    if (els.heroSection.hidden) return;

    const eraColor = ERA_COLORS[featured.era] || "#E5A93C";
    els.heroImg.src = featured.thumbnail;
    els.heroImg.alt = featured.title;
    els.heroImg.onerror = () => {
      if (els.heroImg.src !== featured.fallbackThumbnail) els.heroImg.src = featured.fallbackThumbnail;
    };
    els.heroRating.textContent = `★ ${featured.rating.toFixed(1)} / 10`;
    els.heroEraChip.textContent = `${featured.era} · ${featured.series}`;
    els.heroEraChip.style.setProperty("--era-color", eraColor);
    els.heroDuration.textContent = `${featured.durationMin} min`;
    els.heroTitle.textContent = featured.title;
    els.heroDesc.textContent = featured.description;

    els.heroWatchBtn.onclick = () => openTheater(featured.id);

    const isLater = Boolean(state.lib.watchLater[featured.id]);
    els.heroLaterBtn.innerHTML = `${isLater ? ICONS.check : ICONS.clock}<span>${isLater ? "In Watch Later" : "Watch Later"}</span>`;
    els.heroLaterBtn.classList.toggle("is-active", isLater);
    els.heroLaterBtn.onclick = () => toggleWatchLater(featured.id);

    const isSaved = state.lib.saved.has(featured.id);
    els.heroSaveBtn.innerHTML = `${isSaved ? ICONS.bookmarkFill : ICONS.bookmark}<span>${isSaved ? "Saved" : "Save"}</span>`;
    els.heroSaveBtn.classList.toggle("is-active", isSaved);
    els.heroSaveBtn.onclick = () => toggleSaved(featured.id);
  }

  function renderWorldTimeline() {
    const q = state.search.trim().toLowerCase();
    const wrapFrag = document.createDocumentFragment();

    // Quick Epoch Jump Bar
    const jumpBar = document.createElement("div");
    jumpBar.className = "timeline-jump-bar";
    eras.forEach((era) => {
      if (state.era !== "All" && era.id !== state.era) return;
      const color = ERA_COLORS[era.id] || "#E5A93C";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jump-node";
      btn.style.setProperty("--era-color", color);
      const ico = document.createElement("span");
      ico.className = "jump-icon";
      ico.innerHTML = ERA_ICONS[era.id] || "";
      const lbl = document.createElement("span");
      lbl.textContent = era.id;
      const sp = document.createElement("span");
      sp.className = "jump-span";
      sp.textContent = era.span;
      btn.append(ico, lbl, sp);
      btn.addEventListener("click", () => {
        const target = document.getElementById(`era-branch-${era.order}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      jumpBar.appendChild(btn);
    });
    wrapFrag.appendChild(jumpBar);

    // Branched Spine
    const spine = document.createElement("div");
    spine.className = "timeline-spine";
    let totalShown = 0;
    let shownEras = 0;

    eras.forEach((era) => {
      if (state.era !== "All" && era.id !== state.era) return;
      const eraDocs = docs
        .filter((d) => {
          if (d.rating < state.minRating) return false;
          if (state.gemsOnly && !d.hiddenGem) return false;
          if (d.era !== era.id) return false;
          if (state.category !== "All" && d.category !== state.category) return false;
          if (!q) return true;
          return (
            d.title.toLowerCase().includes(q) ||
            d.series.toLowerCase().includes(q) ||
            (d.channel || "").toLowerCase().includes(q) ||
            d.era.toLowerCase().includes(q) ||
            d.description.toLowerCase().includes(q)
          );
        })
        .sort((a, b) => {
          const pa = DOC_PERIODS[a.id]?.sort ?? 0;
          const pb = DOC_PERIODS[b.id]?.sort ?? 0;
          return pa - pb || b.rating - a.rating;
        });

      if (eraDocs.length === 0) return;
      totalShown += eraDocs.length;
      shownEras += 1;
      const color = ERA_COLORS[era.id] || "#E5A93C";

      const branch = document.createElement("section");
      branch.className = "era-branch";
      branch.id = `era-branch-${era.order}`;
      branch.style.setProperty("--era-color", color);

      const marker = document.createElement("div");
      marker.className = "era-node-marker";
      marker.innerHTML = ERA_ICONS[era.id] || '<div class="era-node-core"></div>';

      const totalMin = eraDocs.reduce((acc, d) => acc + d.durationMin, 0);
      const hrs = (totalMin / 60).toFixed(1);

      const header = document.createElement("div");
      header.className = "era-branch-header";
      const left = document.createElement("div");
      const badgeRow = document.createElement("div");
      badgeRow.className = "era-badge-row";
      const numBadge = document.createElement("span");
      numBadge.className = "era-num-badge";
      numBadge.textContent = `ERA 0${era.order}`;
      const span = document.createElement("span");
      span.className = "era-branch-span";
      span.textContent = era.span;
      badgeRow.append(numBadge, span);

      const title = document.createElement("h3");
      title.className = "era-branch-title";
      title.textContent = era.id;
      const desc = document.createElement("p");
      desc.className = "era-branch-desc";
      desc.textContent = ERA_SUMMARIES[era.id] || "";
      left.append(badgeRow, title, desc);

      const count = document.createElement("span");
      count.className = "era-branch-count";
      count.textContent = `${eraDocs.length} ${eraDocs.length === 1 ? "film" : "films"} · ${hrs} hrs`;
      header.append(left, count);

      const cardsGrid = document.createElement("div");
      cardsGrid.className = "branch-cards-grid";
      eraDocs.forEach((doc) => {
        const card = createCard(doc);
        card.classList.add("branch-card");
        const pInfo = DOC_PERIODS[doc.id];
        if (pInfo) {
          const pTag = document.createElement("span");
          pTag.className = "branch-period-tag";
          pTag.innerHTML = `${ICONS.clock}<span>${pInfo.label}</span>`;
          card.insertBefore(pTag, card.firstChild);
        }
        cardsGrid.appendChild(card);
      });

      branch.append(marker, header, cardsGrid);
      spine.appendChild(branch);
    });

    wrapFrag.appendChild(spine);
    els.worldTimelineView.innerHTML = "";
    els.worldTimelineView.appendChild(wrapFrag);
    return { totalShown, shownEras };
  }

  function render() {
    updateCounts();
    renderDropdowns();
    renderHero();

    els.libTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.view === state.view));
    els.scheduleBar.hidden = state.view !== "watchLater";
    els.schedPills.forEach((p) => p.classList.toggle("is-active", p.dataset.sched === state.schedFilter));
    els.clearHistoryBtn.hidden = state.view !== "history" || state.lib.history.length === 0;

    const showTopRail =
      state.view === "browse" &&
      state.era === "All" &&
      state.category === "All" &&
      !state.gemsOnly &&
      state.minRating <= 8.0 &&
      state.sort === "rating" &&
      state.search.trim() === "";

    const topIds = new Set();
    els.topRatedSection.hidden = !showTopRail;
    if (showTopRail) {
      const topFrag = document.createDocumentFragment();
      docs
        .filter((d) => d.rating >= 9.3)
        .slice(0, 4)
        .forEach((doc) => {
          topIds.add(doc.id);
          topFrag.appendChild(createCard(doc));
        });
      els.topRatedRail.innerHTML = "";
      els.topRatedRail.appendChild(topFrag);
    }

    const filtered = getFilteredDocs().filter((d) => !showTopRail || !topIds.has(d.id));
    const viewTitles = {
      browse: showTopRail
        ? "Explore All Eras"
        : state.gemsOnly
          ? "Hidden Gems"
          : state.era !== "All"
            ? state.era
            : "All Time Periods",
      timeline: "World History Branched Timeline (10,000 BCE – Present)",
      watchLater: "Watch Later Queue",
      saved: "Saved Favorites",
      history: "Watch History",
    };
    els.catalogHeading.textContent = viewTitles[state.view];

    els.sortDropdown.hidden = state.view === "timeline";

    if (state.view === "timeline") {
      els.catalogGrid.hidden = true;
      els.worldTimelineView.hidden = false;
      const { totalShown, shownEras } = renderWorldTimeline();
      els.catalogCount.textContent = `${totalShown} ${totalShown === 1 ? "film" : "films"} across ${shownEras} ${shownEras === 1 ? "era" : "eras"}`;
      els.emptyState.hidden = totalShown > 0;
      if (totalShown === 0) {
        els.emptyTitle.textContent = "No timeline documentaries match your current filters.";
      }
      return;
    }

    els.worldTimelineView.hidden = true;
    els.catalogGrid.hidden = false;
    els.catalogCount.textContent = `${filtered.length} ${filtered.length === 1 ? "film" : "films"}`;

    const gridFrag = document.createDocumentFragment();
    filtered.forEach((doc) => gridFrag.appendChild(createCard(doc)));
    els.catalogGrid.innerHTML = "";
    els.catalogGrid.appendChild(gridFrag);

    els.emptyState.hidden = filtered.length > 0;
    if (filtered.length === 0) {
      els.emptyTitle.textContent =
        state.view === "watchLater"
          ? "No queued documentaries in this schedule slot yet."
          : state.view === "saved"
            ? "No saved favorites yet. Click the bookmark icon on any documentary."
            : state.view === "history"
              ? "No watch history yet. Click any documentary to start watching."
              : "No documentaries match your current filters.";
    }
  }

  function updateTheaterButtons(id) {
    const isLater = Boolean(state.lib.watchLater[id]);
    els.theaterLaterBtn.innerHTML = `${isLater ? ICONS.check : ICONS.clock}<span>${isLater ? "Watch Later" : "Watch Later"}</span>`;
    els.theaterLaterBtn.classList.toggle("is-active", isLater);

    const isSaved = state.lib.saved.has(id);
    els.theaterSaveBtn.innerHTML = `${isSaved ? ICONS.bookmarkFill : ICONS.bookmark}<span>${isSaved ? "Saved" : "Save"}</span>`;
    els.theaterSaveBtn.classList.toggle("is-active", isSaved);
  }

  function switchSidebarTab(tabName) {
    state.activeSidebarTab = tabName;
    els.sidebarTabs.forEach((t) => {
      const active = t.dataset.stab === tabName;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    els.panelTimeline.hidden = tabName !== "timeline";
    els.panelComments.hidden = tabName !== "comments";
    els.panelUpNext.hidden = tabName !== "upnext";
  }

  function openTheater(id) {
    const doc = docsById.get(id);
    if (!doc) return;
    state.activeDocId = id;
    recordHistory(id);

    els.fileProtocolWarn.hidden = window.location.protocol !== "file:";
    mountOrLoadPlayer(id);

    const eraColor = ERA_COLORS[doc.era] || "#E5A93C";
    els.theaterRating.textContent = `★ ${doc.rating.toFixed(1)} / 10`;
    els.theaterEraChip.textContent = doc.era;
    els.theaterEraChip.style.setProperty("--era-color", eraColor);
    els.theaterSeries.textContent = doc.series;
    els.theaterTitle.textContent = doc.title;
    els.theaterMeta.textContent = `${doc.category} • ${doc.durationMin} min • ${formatViews(doc.views)} • ${doc.year}`;
    els.theaterYtLink.href = doc.url;
    els.theaterScoreBig.innerHTML = `${doc.rating.toFixed(1)}<span>/10</span>`;
    els.theaterReason.textContent = doc.ratingReason;
    els.theaterSummary.textContent = doc.description;

    updateTheaterButtons(id);
    els.theaterLaterBtn.onclick = () => toggleWatchLater(id);
    els.theaterSaveBtn.onclick = () => toggleSaved(id);

    // 4-vector score bars
    const scoreLabels = [
      ["Historical Depth", doc.scores.depth],
      ["Storytelling", doc.scores.storytelling],
      ["Production", doc.scores.production],
      ["Rewatchability", doc.scores.rewatch],
    ];
    const barFrag = document.createDocumentFragment();
    scoreLabels.forEach(([label, val]) => {
      const wrap = document.createElement("div");
      const head = document.createElement("div");
      head.className = "score-item-head";
      const lbl = document.createElement("span");
      lbl.textContent = label;
      const num = document.createElement("strong");
      num.textContent = val.toFixed(1);
      head.append(lbl, num);

      const track = document.createElement("div");
      track.className = "score-track";
      const fill = document.createElement("div");
      fill.className = "score-fill";
      fill.style.width = `${Math.min(100, val * 10)}%`;
      track.appendChild(fill);
      wrap.append(head, track);
      barFrag.appendChild(wrap);
    });
    els.scoreBars.innerHTML = "";
    els.scoreBars.appendChild(barFrag);

    // Interactive Chapters Timeline
    const extra = enriched[id] || { chapters: [], comments: [] };
    const chFrag = document.createDocumentFragment();
    (extra.chapters || []).forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chapter-btn${idx === 0 ? " is-playing" : ""}`;
      btn.addEventListener("click", () => seekPlayer(ch.start));

      const t = document.createElement("span");
      t.className = "chapter-time";
      t.textContent = formatTimestamp(ch.start);

      const ttl = document.createElement("span");
      ttl.className = "chapter-title";
      ttl.textContent = ch.title;

      btn.append(t, ttl);
      chFrag.appendChild(btn);
    });
    els.chapterList.innerHTML = "";
    els.chapterList.appendChild(chFrag);

    // Top YouTube Comments
    const cmts = extra.comments || [];
    els.cmtBadge.textContent = String(cmts.length);
    const cFrag = document.createDocumentFragment();
    if (cmts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "theater-summary";
      empty.textContent = "Top viewer comments are unavailable for this upload.";
      cFrag.appendChild(empty);
    } else {
      cmts.forEach((c) => {
        const card = document.createElement("div");
        card.className = "comment-card";
        const head = document.createElement("div");
        head.className = "comment-head";
        const author = document.createElement("span");
        author.className = "comment-author";
        author.textContent = c.author;
        const likes = document.createElement("span");
        likes.className = "comment-likes";
        likes.innerHTML = `${ICONS.thumbsUp}<span>${formatLikes(c.likes)}</span>`;
        head.append(author, likes);

        const body = document.createElement("p");
        body.className = "comment-text";
        body.textContent = c.text;
        card.append(head, body);
        cFrag.appendChild(card);
      });
    }
    els.commentsList.innerHTML = "";
    els.commentsList.appendChild(cFrag);

    // Up Next Queue
    const upNext = docs
      .filter((d) => d.id !== id)
      .sort((a, b) => {
        const aSame = a.era === doc.era ? 1 : 0;
        const bSame = b.era === doc.era ? 1 : 0;
        return bSame - aSame || b.rating - a.rating;
      })
      .slice(0, 6);

    const qFrag = document.createDocumentFragment();
    upNext.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "queue-item";
      btn.addEventListener("click", () => openTheater(item.id));

      const thumb = document.createElement("div");
      thumb.className = "queue-item-thumb";
      const img = document.createElement("img");
      img.src = item.fallbackThumbnail;
      img.alt = item.title;
      thumb.appendChild(img);

      const info = document.createElement("div");
      const t = document.createElement("div");
      t.className = "queue-item-title";
      t.textContent = item.title;
      const m = document.createElement("div");
      m.className = "queue-item-meta";
      m.textContent = `★ ${item.rating.toFixed(1)} • ${item.durationMin}m`;
      info.append(t, m);

      btn.append(thumb, info);
      qFrag.appendChild(btn);
    });
    els.upNextList.innerHTML = "";
    els.upNextList.appendChild(qFrag);

    updateLiveTimelineUI(0);
    if (timelineTimer) clearInterval(timelineTimer);
    timelineTimer = setInterval(() => updateLiveTimelineUI(), 1000);

    els.theaterModal.hidden = false;
    document.body.classList.add("theater-open");
    document.body.style.overflow = "hidden";
    els.closeTheaterBtn.focus();
  }

  function closeTheater() {
    state.activeDocId = null;
    pendingVideoId = null;
    if (timelineTimer) {
      clearInterval(timelineTimer);
      timelineTimer = null;
    }
    if (ytPlayer && typeof ytPlayer.pauseVideo === "function") {
      try {
        ytPlayer.pauseVideo();
      } catch {}
    } else {
      const frame = document.getElementById("ytFallbackFrame");
      if (frame) frame.src = "";
    }
    els.theaterModal.hidden = true;
    document.body.classList.remove("theater-open");
    document.body.style.overflow = "";
    if (state.view === "history") render();
  }

  // Custom Video, Volume & Speed Control Deck Wiring (0ms response)
  els.ctrlPlayBtn.addEventListener("click", togglePlayPause);
  els.ctrlBackBtn.addEventListener("click", () => {
    const cur = ytPlayer && typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
    seekPlayer(Math.max(0, cur - 10));
  });
  els.ctrlFwdBtn.addEventListener("click", () => {
    const cur = ytPlayer && typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
    seekPlayer(cur + 10);
  });
  els.ctrlMuteBtn.addEventListener("click", toggleMuteFast);
  els.ctrlVolumeSlider.addEventListener("input", (e) => setVolumeFast(e.target.value));
  els.speedPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".speed-pill");
    if (btn) setSpeedFast(btn.dataset.speed);
  });
  els.ctrlFsBtn.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else els.playerContainer.requestFullscreen?.().catch(() => {});
  });
  els.scrubWrap.addEventListener("click", (e) => {
    const doc = docsById.get(state.activeDocId);
    if (!doc) return;
    const rect = els.scrubWrap.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const total = ytPlayer && typeof ytPlayer.getDuration === "function" && ytPlayer.getDuration() > 0 ? ytPlayer.getDuration() : doc.durationMin * 60;
    seekPlayer(Math.floor(ratio * total));
  });

  // Event Wiring
  loadYouTubeApi();
  setupDropdown(els.eraDropdown);
  setupDropdown(els.categoryDropdown);
  setupDropdown(els.sortDropdown);
  document.addEventListener("click", closeAllDropdowns);

  els.brandHome.addEventListener("click", (e) => {
    e.preventDefault();
    state.view = "browse";
    state.era = "All";
    state.category = "All";
    state.search = "";
    els.searchInput.value = "";
    render();
  });

  els.libTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.view = tab.dataset.view;
      render();
    });
  });

  els.sidebarTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchSidebarTab(tab.dataset.stab));
  });

  els.schedPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.schedFilter = pill.dataset.sched;
      render();
    });
  });

  els.hiddenGemsBtn.addEventListener("click", () => {
    state.gemsOnly = !state.gemsOnly;
    render();
  });

  els.ratingSlider.addEventListener("input", (e) => {
    state.minRating = Number(e.target.value);
    render();
  });

  els.clearFiltersBtn.addEventListener("click", () => {
    state.era = "All";
    state.category = "All";
    state.gemsOnly = false;
    state.minRating = 8.0;
    state.search = "";
    els.searchInput.value = "";
    render();
  });

  els.resetFiltersBtn.addEventListener("click", () => {
    state.view = "browse";
    state.era = "All";
    state.category = "All";
    state.gemsOnly = false;
    state.minRating = 8.0;
    state.search = "";
    els.searchInput.value = "";
    render();
  });

  els.clearHistoryBtn.addEventListener("click", clearHistory);

  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });

  els.closeTheaterBtn.addEventListener("click", closeTheater);
  els.theaterModal.addEventListener("click", (e) => {
    if (e.target === els.theaterModal) closeTheater();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.openDropdown) closeAllDropdowns();
      else if (!els.theaterModal.hidden) closeTheater();
    } else if (!els.theaterModal.hidden && document.activeElement !== els.searchInput) {
      if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key.toLowerCase() === "m") {
        toggleMuteFast();
      } else if (e.key.toLowerCase() === "j" || e.key === "ArrowLeft") {
        const cur = ytPlayer && typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
        seekPlayer(Math.max(0, cur - 10));
      } else if (e.key.toLowerCase() === "l" || e.key === "ArrowRight") {
        const cur = ytPlayer && typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
        seekPlayer(cur + 10);
      } else if (e.key.toLowerCase() === "f") {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else els.playerContainer.requestFullscreen?.().catch(() => {});
      }
    } else if (e.key === "/" && document.activeElement !== els.searchInput && els.theaterModal.hidden) {
      e.preventDefault();
      els.searchInput.focus();
    }
  });

  render();
})();
