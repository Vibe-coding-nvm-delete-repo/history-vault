window.HV_STORE = (() => {
  const docs = Array.isArray(window.HISTORY_DOCS) ? window.HISTORY_DOCS : [];
  const eras = Array.isArray(window.HISTORY_ERAS) ? window.HISTORY_ERAS : [];
  const enriched = window.HISTORY_ENRICHED || {};
  const STORAGE_KEY = "history_vault_library_v2";

  const docsById = new Map();
  const docsBySlug = new Map();
  const eraCounts = new Map();
  const catCounts = new Map();

  function assignSlug(d) {
    const base = window.HV_ROUTER ? window.HV_ROUTER.slugify(d.title) : d.id;
    let slug = base;
    if (docsBySlug.has(slug) && docsBySlug.get(slug).id !== d.id) slug = `${base}-${d.id.slice(0, 4)}`;
    d._slug = slug;
    docsBySlug.set(slug, d);
  }

  for (const d of docs) {
    d._searchBlob = `${d.title} ${d.series} ${d.channel || ""} ${d.era} ${d.category} ${d.description}`.toLowerCase();
    docsById.set(d.id, d);
    assignSlug(d);
    eraCounts.set(d.era, (eraCounts.get(d.era) || 0) + 1);
    catCounts.set(d.category, (catCounts.get(d.category) || 0) + 1);
  }

  const isObj = (v) => Boolean(v && typeof v === "object" && !Array.isArray(v));
  const safeArr = (v) => (Array.isArray(v) ? v : []);
  const emptyLib = () => ({ watchLater: {}, saved: new Set(), history: [], progress: {}, bookmarks: {} });

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyLib();
      const parsed = JSON.parse(raw);
      return {
        watchLater: isObj(parsed.watchLater) ? parsed.watchLater : {},
        saved: new Set(safeArr(parsed.saved)),
        history: safeArr(parsed.history),
        progress: isObj(parsed.progress) ? parsed.progress : {},
        bookmarks: isObj(parsed.bookmarks) ? parsed.bookmarks : {},
      };
    } catch {
      return emptyLib();
    }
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

  function saveLibrary() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        watchLater: state.lib.watchLater,
        saved: [...state.lib.saved],
        history: state.lib.history.slice(0, 60),
        progress: state.lib.progress,
        bookmarks: state.lib.bookmarks,
        customDocs: state.lib.customDocs || [],
      }));
    } catch {}
  }

  function saveProgress(id, sec, durSec) {
    if (!id || sec < 10) return;
    state.lib.progress[id] = { sec: Math.floor(sec), dur: Math.max(1, Math.floor(durSec)) };
    saveLibrary();
  }

  function addBookmark(id, sec, label) {
    if (!id) return null;
    const list = Array.isArray(state.lib.bookmarks[id]) ? state.lib.bookmarks[id] : [];
    const t = Math.floor(sec);
    if (!list.some((b) => Math.abs(b.sec - t) < 3)) {
      list.push({ sec: t, label: label || "Saved moment", createdAt: Date.now() });
      list.sort((a, b) => a.sec - b.sec);
      state.lib.bookmarks[id] = list;
      saveLibrary();
    }
    return t;
  }

  function updateBookmarkNote(id, sec, note) {
    const list = state.lib.bookmarks[id];
    if (!Array.isArray(list)) return;
    const item = list.find((b) => Math.abs(b.sec - sec) < 3);
    if (item && note.trim()) { item.label = note.trim(); saveLibrary(); }
  }

  function removeBookmark(id, sec) {
    const list = state.lib.bookmarks[id];
    if (!Array.isArray(list)) return;
    state.lib.bookmarks[id] = list.filter((b) => b.sec !== sec);
    saveLibrary();
  }

  function getBaseList() {
    if (state.view === "history") {
      return state.lib.history.map((h) => {
        const d = docsById.get(h.id);
        return d ? { ...d, _watchedAt: h.watchedAt } : null;
      }).filter(Boolean);
    }
    if (state.view === "watchLater") {
      return Object.entries(state.lib.watchLater)
        .filter(([, meta]) => state.schedFilter === "all" || meta.plan === state.schedFilter)
        .map(([id]) => docsById.get(id)).filter(Boolean);
    }
    if (state.view === "saved") {
      return [...state.lib.saved].map((id) => docsById.get(id)).filter(Boolean);
    }
    return [...docs];
  }

  function compareDocs(a, b) {
    if (state.sort === "chrono") return a.eraOrder - b.eraOrder || b.rating - a.rating;
    if (state.sort === "views") return b.views - a.views;
    if (state.sort === "duration") return b.durationMin - a.durationMin;
    if (state.sort === "year") return b.year - a.year || b.rating - a.rating;
    return b.rating - a.rating || b.views - a.views;
  }

  function getFilteredDocs() {
    const q = state.search.trim().toLowerCase();
    const list = getBaseList().filter((d) => {
      if (d.rating < state.minRating) return false;
      if (state.gemsOnly && !d.hiddenGem) return false;
      if (state.era !== "All" && d.era !== state.era) return false;
      if (state.category !== "All" && d.category !== state.category) return false;
      return !q || d._searchBlob.includes(q);
    });
    if (state.view !== "history") list.sort(compareDocs);
    return list;
  }

  function toggleWatchLater(id) {
    if (state.lib.watchLater[id]) delete state.lib.watchLater[id];
    else state.lib.watchLater[id] = { plan: "tonight", addedAt: Date.now() };
    saveLibrary();
  }

  function toggleSaved(id) {
    if (state.lib.saved.has(id)) state.lib.saved.delete(id);
    else state.lib.saved.add(id);
    saveLibrary();
  }

  function getAllClips() {
    const out = [];
    for (const [docId, list] of Object.entries(state.lib.bookmarks || {})) {
      const doc = docsById.get(docId);
      if (!doc || !Array.isArray(list)) continue;
      list.forEach((b) => out.push({ doc, sec: b.sec, label: b.label, createdAt: b.createdAt || 0 }));
    }
    return out.sort((a, b) => b.createdAt - a.createdAt || a.sec - b.sec);
  }

  function addCustomDoc(doc) {
    if (!doc?.id || docsById.has(doc.id)) return docsById.get(doc?.id) || null;
    doc._searchBlob = `${doc.title} ${doc.series} ${doc.channel} ${doc.era} ${doc.category} ${doc.description}`.toLowerCase();
    docs.unshift(doc);
    docsById.set(doc.id, doc);
    assignSlug(doc);
    eraCounts.set(doc.era, (eraCounts.get(doc.era) || 0) + 1);
    catCounts.set(doc.category, (catCounts.get(doc.category) || 0) + 1);
    state.lib.customDocs = [doc, ...(state.lib.customDocs || []).filter((c) => c.id !== doc.id)];
    saveLibrary();
    return doc;
  }

  function removeCustomDoc(id) {
    const idx = docs.findIndex((d) => d.id === id && d._isCustom);
    if (idx === -1) return;
    const [removed] = docs.splice(idx, 1);
    docsById.delete(id);
    docsBySlug.delete(removed._slug);
    state.lib.customDocs = (state.lib.customDocs || []).filter((c) => c.id !== id);
    saveLibrary();
  }

  // Hydrate saved custom YouTube videos on boot
  function hydrateCustomDocs() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.customDocs)) {
        state.lib.customDocs = parsed.customDocs;
        parsed.customDocs.forEach((d) => {
          if (d?.id && !docsById.has(d.id)) {
            d._isCustom = true;
            d._searchBlob = `${d.title} ${d.series} ${d.channel} ${d.era} ${d.category} ${d.description}`.toLowerCase();
            docs.unshift(d);
            docsById.set(d.id, d);
            assignSlug(d);
            eraCounts.set(d.era, (eraCounts.get(d.era) || 0) + 1);
            catCounts.set(d.category, (catCounts.get(d.category) || 0) + 1);
          }
        });
      }
    } catch {}
  }
  hydrateCustomDocs();
  function recordHistory(id) {
    state.lib.history = [{ id, watchedAt: Date.now() }, ...state.lib.history.filter((h) => h.id !== id)];
    saveLibrary();
  }

  return { docs, eras, enriched, docsById, docsBySlug, eraCounts, catCounts, state, saveLibrary, saveProgress, addBookmark, updateBookmarkNote, removeBookmark, getAllClips, addCustomDoc, removeCustomDoc, getFilteredDocs, toggleWatchLater, toggleSaved, recordHistory };
})();
