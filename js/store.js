window.HV_STORE = (() => {
  const docs = Array.isArray(window.HISTORY_DOCS) ? window.HISTORY_DOCS : [];
  const eras = Array.isArray(window.HISTORY_ERAS) ? window.HISTORY_ERAS : [];
  const enriched = window.HISTORY_ENRICHED || {};
  const STORAGE_KEY = "history_vault_library_v2";

  const docsById = new Map();
  const eraCounts = new Map();
  const catCounts = new Map();
  for (const d of docs) {
    d._searchBlob = `${d.title} ${d.series} ${d.channel || ""} ${d.era} ${d.category} ${d.description}`.toLowerCase();
    docsById.set(d.id, d);
    eraCounts.set(d.era, (eraCounts.get(d.era) || 0) + 1);
    catCounts.set(d.category, (catCounts.get(d.category) || 0) + 1);
  }

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { watchLater: {}, saved: new Set(), history: [] };
      const parsed = JSON.parse(raw);
      const wl = parsed.watchLater && typeof parsed.watchLater === "object" && !Array.isArray(parsed.watchLater) ? parsed.watchLater : {};
      return {
        watchLater: wl,
        saved: new Set(Array.isArray(parsed.saved) ? parsed.saved : []),
        history: Array.isArray(parsed.history) ? parsed.history : [],
      };
    } catch {
      return { watchLater: {}, saved: new Set(), history: [] };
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
      }));
    } catch {}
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

  function recordHistory(id) {
    state.lib.history = [{ id, watchedAt: Date.now() }, ...state.lib.history.filter((h) => h.id !== id)];
    saveLibrary();
  }

  return { docs, eras, enriched, docsById, eraCounts, catCounts, state, saveLibrary, getFilteredDocs, toggleWatchLater, toggleSaved, recordHistory };
})();
