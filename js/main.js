(() => {
  const { ERA_COLORS, ICONS, SORT_OPTIONS } = window.HV_CONSTANTS;
  const { docs, eras, docsById, docsBySlug, eraCounts, catCounts, state, saveLibrary, addBookmark, updateBookmarkNote, getAllClips, addCustomDoc, getFilteredDocs, toggleWatchLater, toggleSaved } = window.HV_STORE;
  const player = window.HV_PLAYER;
  const ui = window.HV_RENDER;
  const customYt = window.HV_CUSTOM_YT;
  const router = window.HV_ROUTER;
  const clipsUi = window.HV_CLIPS;

  const els = {
    brandHome: document.getElementById("brandHome"),
    libTabs: [...document.querySelectorAll(".lib-tab")],
    watchLaterCount: document.getElementById("watchLaterCount"),
    savedCount: document.getElementById("savedCount"),
    historyCount: document.getElementById("historyCount"),
    clipsCount: document.getElementById("clipsCount"),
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
    categoriesView: document.getElementById("categoriesView"),
    clipsView: document.getElementById("clipsView"),
    emptyState: document.getElementById("emptyState"),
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
    theaterShareBtn: document.getElementById("theaterShareBtn"),
    theaterPrevBtn: document.getElementById("theaterPrevBtn"),
    theaterNextBtn: document.getElementById("theaterNextBtn"),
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
    ctrlBookmarkBtn: document.getElementById("ctrlBookmarkBtn"),
    ctrlCinemaBtn: document.getElementById("ctrlCinemaBtn"),
    ctrlSleepBtn: document.getElementById("ctrlSleepBtn"),
    ctrlAutoBtn: document.getElementById("ctrlAutoBtn"),
    ctrlFsBtn: document.getElementById("ctrlFsBtn"),
    openCustomYtBtn: document.getElementById("openCustomYtBtn"),
    customYtModal: document.getElementById("customYtModal"),
    closeCustomYtBtn: document.getElementById("closeCustomYtBtn"),
    ytLinkForm: document.getElementById("ytLinkForm"),
    ytLinkInput: document.getElementById("ytLinkInput"),
    ytSearchForm: document.getElementById("ytSearchForm"),
    ytSearchInput: document.getElementById("ytSearchInput"),
    ytStatusMsg: document.getElementById("ytStatusMsg"),
    ytSearchResults: document.getElementById("ytSearchResults"),
    sidebarTabs: [...document.querySelectorAll(".s-tab")],
    cmtBadge: document.getElementById("cmtBadge"),
    panelTimeline: document.getElementById("panelTimeline"),
    panelComments: document.getElementById("panelComments"),
    panelUpNext: document.getElementById("panelUpNext"),
    theaterSummary: document.getElementById("theaterSummary"),
    bookmarkList: document.getElementById("bookmarkList"),
    chapterList: document.getElementById("chapterList"),
    commentsList: document.getElementById("commentsList"),
    upNextList: document.getElementById("upNextList"),
  };

  let lastGridKey = null;

  function updateCounts() {
    els.watchLaterCount.textContent = String(Object.keys(state.lib.watchLater).filter((id) => docsById.has(id)).length);
    els.savedCount.textContent = String([...state.lib.saved].filter((id) => docsById.has(id)).length);
    els.historyCount.textContent = String(state.lib.history.filter((h) => docsById.has(h.id)).length);
    els.clipsCount.textContent = String(getAllClips().length);
  }

  const dropdownBuilt = new Set();
  function populateDropdown(container, options, currentVal, onSelect) {
    const menu = container.querySelector(".c-select-menu");
    if (!dropdownBuilt.has(container.id)) {
      dropdownBuilt.add(container.id);
      const frag = document.createDocumentFragment();
      options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "option";
        btn.dataset.value = opt.value;
        btn.className = "c-option";
        btn.innerHTML = `<span class="c-option-left">${opt.color ? `<span class="era-dot" style="background:${opt.color}"></span>` : ""}<span>${opt.label}</span></span>${opt.sub ? `<span class="c-option-sub">${opt.sub}</span>` : ""}`;
        btn.addEventListener("click", (e) => { e.stopPropagation(); closeAllDropdowns(); onSelect(opt.value); });
        frag.appendChild(btn);
      });
      menu.innerHTML = "";
      menu.appendChild(frag);
    }
    menu.querySelectorAll(".c-option").forEach((b) => {
      const sel = b.dataset.value === currentVal;
      b.classList.toggle("is-selected", sel);
      b.setAttribute("aria-selected", String(sel));
    });
  }

  function closeAllDropdowns() {
    [els.eraDropdown, els.categoryDropdown, els.sortDropdown].forEach((dd) => {
      dd.classList.remove("is-open");
      dd.querySelector(".c-select-trigger").setAttribute("aria-expanded", "false");
      dd.querySelector(".c-select-menu").hidden = true;
    });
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
        (menu.querySelector(".is-selected") || menu.querySelector(".c-option"))?.focus();
      }
    });
    menu.addEventListener("keydown", (e) => {
      const opts = [...menu.querySelectorAll(".c-option")];
      const idx = opts.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); opts[(idx + 1) % opts.length]?.focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); opts[(idx - 1 + opts.length) % opts.length]?.focus(); }
      else if (e.key === "Escape") { closeAllDropdowns(); trigger.focus(); }
    });
  }

  function hasActiveFilter() {
    return state.era !== "All" || state.category !== "All" || state.gemsOnly || state.minRating > 8.0 || state.search.trim() !== "";
  }

  function renderDropdowns() {
    const eraOpts = [{ value: "All", label: "All Eras", sub: String(docs.length) }, ...eras.map((e) => ({ value: e.id, label: e.id, color: ERA_COLORS[e.id], sub: String(eraCounts.get(e.id) || 0) }))];
    populateDropdown(els.eraDropdown, eraOpts, state.era, (v) => { state.era = v; render(); });
    els.eraSelectedText.textContent = state.era === "All" ? `All Eras (${docs.length})` : `${state.era} (${eraCounts.get(state.era) || 0})`;

    const catOpts = [{ value: "All", label: "All Topics", sub: String(docs.length) }, ...[...catCounts.keys()].sort().map((c) => ({ value: c, label: c, sub: String(catCounts.get(c) || 0) }))];
    populateDropdown(els.categoryDropdown, catOpts, state.category, (v) => { state.category = v; render(); });
    els.categorySelectedText.textContent = state.category === "All" ? `All Topics (${docs.length})` : `${state.category} (${catCounts.get(state.category) || 0})`;

    populateDropdown(els.sortDropdown, SORT_OPTIONS, state.sort, (v) => { state.sort = v; render(); });
    els.sortSelectedText.textContent = SORT_OPTIONS.find((s) => s.value === state.sort)?.label || "Highest Rated";

    els.clearFiltersBtn.hidden = !hasActiveFilter();
    els.hiddenGemsBtn.classList.toggle("is-active", state.gemsOnly);
    els.hiddenGemsBtn.setAttribute("aria-pressed", String(state.gemsOnly));
    els.ratingSlider.value = String(state.minRating);
    els.ratingSliderVal.textContent = `★ ${state.minRating.toFixed(1)}+`;
  }

  function syncHeroButtons(id) {
    const isLater = Boolean(state.lib.watchLater[id]);
    els.heroLaterBtn.innerHTML = `${isLater ? ICONS.check : ICONS.clock}<span>${isLater ? "In Watch Later" : "Watch Later"}</span>`;
    els.heroLaterBtn.classList.toggle("is-active", isLater);
    const isSaved = state.lib.saved.has(id);
    els.heroSaveBtn.innerHTML = `${isSaved ? ICONS.bookmarkFill : ICONS.bookmark}<span>${isSaved ? "Saved" : "Save"}</span>`;
    els.heroSaveBtn.classList.toggle("is-active", isSaved);
  }

  function renderHero() {
    const featured = docs.find((d) => !d._isCustom) || docs[0];
    if (!featured) return;
    els.heroSection.hidden = state.view !== "browse" || hasActiveFilter();
    if (els.heroSection.hidden) return;
    if (els.heroTitle.textContent !== featured.title) {
      els.heroImg.src = featured.thumbnail;
      els.heroImg.alt = featured.title;
      els.heroImg.onerror = () => { if (els.heroImg.src !== featured.fallbackThumbnail) els.heroImg.src = featured.fallbackThumbnail; };
      els.heroRating.textContent = `★ ${featured.rating.toFixed(1)} / 10`;
      els.heroEraChip.textContent = `${featured.era} · ${featured.series}`;
      els.heroEraChip.style.setProperty("--era-color", ERA_COLORS[featured.era] || "#E5A93C");
      els.heroDuration.textContent = `${featured.durationMin} min`;
      els.heroTitle.textContent = featured.title;
      els.heroDesc.textContent = featured.description;
      els.heroWatchBtn.onclick = () => ui.openTheater(els, featured.id, updateCounts);
      els.heroLaterBtn.onclick = () => { toggleWatchLater(featured.id); updateCounts(); syncHeroButtons(featured.id); };
      els.heroSaveBtn.onclick = () => { toggleSaved(featured.id); updateCounts(); syncHeroButtons(featured.id); };
    }
    syncHeroButtons(featured.id);
  }

  function getBrowseHeading(showTopRail) {
    if (state.view !== "browse") return { watchLater: "Watch Later Queue", saved: "Saved Favorites", history: "Watch History" }[state.view];
    if (showTopRail) return "Explore All Eras";
    if (state.gemsOnly) return "Hidden Gems";
    return state.era !== "All" ? state.era : "All Time Periods";
  }

  function renderTopRail(showTopRail) {
    els.topRatedSection.hidden = !showTopRail;
    const topIds = new Set();
    if (!showTopRail) return topIds;
    const topDocs = docs.filter((d) => d.rating >= 9.3).slice(0, 4);
    topDocs.forEach((d) => topIds.add(d.id));
    if (els.topRatedRail.childElementCount === 0) {
      const frag = document.createDocumentFragment();
      topDocs.forEach((d) => frag.appendChild(ui.getOrCreateCard(d)));
      els.topRatedRail.appendChild(frag);
    }
    return topIds;
  }

  function renderBrowseGrid(showTopRail, topIds) {
    els.worldTimelineView.hidden = true;
    els.clipsView.hidden = true;
    els.catalogGrid.hidden = false;
    const filtered = getFilteredDocs().filter((d) => !showTopRail || !topIds.has(d.id));
    els.catalogHeading.textContent = getBrowseHeading(showTopRail);
    els.catalogCount.textContent = `${filtered.length} ${filtered.length === 1 ? "film" : "films"}`;

    const gridKey = `${state.view}|${state.era}|${state.category}|${state.sort}|${state.gemsOnly}|${state.minRating}|${state.schedFilter}|${state.search}|${filtered.length}`;
    if (gridKey !== lastGridKey || state.view !== "browse") {
      lastGridKey = gridKey;
      ui.renderChunkedGrid(els.catalogGrid, filtered, (doc) => ui.getOrCreateCard(doc, { showSchedule: state.view === "watchLater", watchedAt: doc._watchedAt }));
    }
    els.emptyState.hidden = filtered.length > 0;
  }

  function render() {
    updateCounts();
    renderDropdowns();
    renderHero();

    els.libTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.view === state.view));
    els.scheduleBar.hidden = state.view !== "watchLater";
    els.schedPills.forEach((p) => p.classList.toggle("is-active", p.dataset.sched === state.schedFilter));
    els.clearHistoryBtn.hidden = state.view !== "history" || state.lib.history.length === 0;
    els.sortDropdown.hidden = state.view === "timeline" || state.view === "categories";
    els.categoriesView.hidden = state.view !== "categories";

    const showTopRail = state.view === "browse" && !hasActiveFilter() && state.sort === "rating";
    window.HV_EXTRAS?.renderContinueWatching(document.getElementById("continueSection"), document.getElementById("continueRail"), showTopRail, (d) => ui.getOrCreateCard(d));
    const topIds = renderTopRail(showTopRail);

    if (state.view === "categories") return window.HV_CATEGORIES.renderTab(els, render);

    if (state.view === "clips") {
      els.catalogGrid.hidden = true;
      els.worldTimelineView.hidden = true;
      els.clipsView.hidden = false;
      const n = clipsUi.renderClipsView(els.clipsView, els.emptyState, (id, sec) => ui.openTheater(els, id, updateCounts, { startSec: sec }), render);
      els.catalogHeading.textContent = "Saved Clips & Moments";
      els.catalogCount.textContent = `${n} ${n === 1 ? "clip" : "clips"}`;
      return;
    }
    if (state.view === "timeline") {
      els.catalogGrid.hidden = true;
      els.clipsView.hidden = true;
      els.worldTimelineView.hidden = false;
      const { totalShown, shownEras } = ui.renderWorldTimeline(els);
      els.catalogHeading.textContent = "World History Branched Timeline (10,000 BCE – Present)";
      els.catalogCount.textContent = `${totalShown} ${totalShown === 1 ? "film" : "films"} across ${shownEras} ${shownEras === 1 ? "era" : "eras"}`;
      els.emptyState.hidden = totalShown > 0;
      return;
    }
    renderBrowseGrid(showTopRail, topIds);
  }

  function handleContainerClick(e) {
    const card = e.target.closest(".doc-card");
    if (!card) return;
    const id = card.dataset.id;
    const action = e.target.closest("[data-action]")?.dataset.action || "open";
    if (action === "later") {
      e.stopPropagation();
      toggleWatchLater(id);
      updateCounts();
      state.view === "watchLater" ? render() : ui.syncCardButtons(card, id);
    } else if (action === "save") {
      e.stopPropagation();
      toggleSaved(id);
      updateCounts();
      state.view === "saved" ? render() : ui.syncCardButtons(card, id);
    } else if (action === "open") {
      ui.openTheater(els, id, updateCounts);
    }
  }

  let lastBookmarkSec = null;
  function closeTheater() {
    player.stopPlayback();
    state.activeDocId = null;
    els.theaterModal.hidden = true;
    if (els.bookmarkNoteBar) els.bookmarkNoteBar.hidden = true;
    router.clearVideoUrl();
    document.body.classList.remove("theater-open");
    document.body.style.overflow = "";
    document.querySelectorAll(".doc-card").forEach((c) => ui.syncCardResume(c, c.dataset.id));
    window.HV_EXTRAS?.renderContinueWatching(document.getElementById("continueSection"), document.getElementById("continueRail"), state.view === "browse" && !hasActiveFilter() && state.sort === "rating", (d) => ui.getOrCreateCard(d));
    updateCounts();
    if (state.view === "history" || state.view === "clips") render();
  }

  function bookmarkCurrentMoment() {
    if (!state.activeDocId) return;
    lastBookmarkSec = addBookmark(state.activeDocId, player.getCurrentTimeSafe(), els.liveChapterLabel.textContent);
    ui.renderBookmarks(els, state.activeDocId);
    updateCounts();
    if (!els.bookmarkNoteBar || lastBookmarkSec === null) return;
    els.bookmarkNoteBar.hidden = false;
    els.bookmarkNoteInput.value = "";
    els.bookmarkNoteInput.focus();
  }

  function toggleCinemaMode() {
    const active = els.theaterModal.classList.toggle("is-cinema");
    els.ctrlCinemaBtn.classList.toggle("is-active", active);
  }

  const KEY_ACTIONS = {
    " ": (e) => { e.preventDefault(); player.togglePlayPause(); },
    k: () => player.togglePlayPause(),
    m: () => player.toggleMuteFast(),
    j: () => player.seek(Math.max(0, player.getCurrentTimeSafe() - 10)),
    arrowleft: () => player.seek(Math.max(0, player.getCurrentTimeSafe() - 10)),
    l: () => player.seek(player.getCurrentTimeSafe() + 10),
    arrowright: () => player.seek(player.getCurrentTimeSafe() + 10),
    f: () => player.toggleFullscreen(),
    b: () => bookmarkCurrentMoment(),
    c: () => toggleCinemaMode(),
    "[": () => player.stepSpeed(-1),
    "]": () => player.stepSpeed(1),
  };

  function handleTheaterKey(e) {
    const k = e.key.toLowerCase();
    const fn = KEY_ACTIONS[k];
    if (fn) { fn(e); return; }
    if (e.key >= "0" && e.key <= "9") {
      const doc = docsById.get(state.activeDocId);
      if (doc) player.seek(Math.floor((Number(e.key) / 10) * player.getTotalDuration(doc)));
    }
  }

  function handleEscape() {
    const sm = document.getElementById("shortcutsModal");
    if (sm && !sm.hidden) { sm.hidden = true; return; }
    if (els.bookmarkNoteBar && !els.bookmarkNoteBar.hidden) { els.bookmarkNoteBar.hidden = true; return; }
    if (!els.customYtModal.hidden) { els.customYtModal.hidden = true; return; }
    state.openDropdown ? closeAllDropdowns() : (!els.theaterModal.hidden && closeTheater());
  }

  function handleKeydown(e) {
    const isTyping = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if (e.key === "Escape") { handleEscape(); return; }
    if (!els.theaterModal.hidden && !isTyping) { handleTheaterKey(e); return; }
    if (e.key === "/" && !isTyping && els.theaterModal.hidden && els.customYtModal.hidden) {
      e.preventDefault();
      els.searchInput.focus();
    }
  }

  function resetAllFilters() {
    state.era = "All";
    state.category = "All";
    state.gemsOnly = false;
    state.minRating = 8.0;
    state.search = "";
    els.searchInput.value = "";
    window.HV_EXTRAS?.bindExtras(null, () => location.reload());
  render();
  }

  function playNextInQueue() {
    const queueIds = Object.keys(state.lib.watchLater).filter((id) => id !== state.activeDocId && docsById.has(id));
    const nextId = queueIds[0] || docs.find((d) => d.id !== state.activeDocId)?.id;
    if (nextId) ui.openTheater(els, nextId, updateCounts);
  }

  // Event Wiring
  player.bindControls(els, playNextInQueue);
  customYt.bindModal(els, (doc) => { render(); if (doc) ui.openTheater(els, doc.id, updateCounts); });
  setupDropdown(els.eraDropdown);
  setupDropdown(els.categoryDropdown);
  setupDropdown(els.sortDropdown);
  document.addEventListener("click", closeAllDropdowns);
  document.addEventListener("keydown", handleKeydown);
  let hoverCueTimer = null;
  [els.topRatedRail, els.catalogGrid, els.worldTimelineView, document.getElementById("continueRail")].filter(Boolean).forEach((c) => {
    c.addEventListener("click", handleContainerClick);
    c.addEventListener("pointerdown", (e) => { const card = e.target.closest?.(".doc-card"); if (card) player.cueOnHover(card.dataset.id); }, { passive: true });
    c.addEventListener("pointerenter", (e) => {
      const card = e.target.closest?.(".doc-card");
      if (!card) return;
      if (hoverCueTimer) clearTimeout(hoverCueTimer);
      hoverCueTimer = setTimeout(() => player.cueOnHover(card.dataset.id), 120);
    }, true);
  });
  els.ctrlBookmarkBtn.addEventListener("click", bookmarkCurrentMoment);
  els.ctrlCinemaBtn.addEventListener("click", toggleCinemaMode);
  els.bookmarkNoteBar = document.getElementById("bookmarkNoteBar");
  els.bookmarkNoteInput = document.getElementById("bookmarkNoteInput");
  els.bookmarkNoteBar?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.activeDocId && lastBookmarkSec !== null) { updateBookmarkNote(state.activeDocId, lastBookmarkSec, els.bookmarkNoteInput.value); ui.renderBookmarks(els, state.activeDocId); }
    els.bookmarkNoteBar.hidden = true;
  });
  els.catalogGrid.addEventListener("change", (e) => {
    const sel = e.target.closest(".doc-schedule-select");
    const card = e.target.closest(".doc-card");
    if (sel && card && state.lib.watchLater[card.dataset.id]) {
      state.lib.watchLater[card.dataset.id].plan = sel.value;
      saveLibrary();
      window.HV_EXTRAS?.bindExtras(null, () => location.reload());
  render();
    }
  });
  els.brandHome.addEventListener("click", (e) => { e.preventDefault(); state.view = "browse"; resetAllFilters(); });
  els.libTabs.forEach((t) => t.addEventListener("click", () => { state.view = t.dataset.view; render(); }));
  els.sidebarTabs.forEach((t) => t.addEventListener("click", () => {
    state.activeSidebarTab = t.dataset.stab;
    els.sidebarTabs.forEach((b) => { b.classList.toggle("is-active", b === t); b.setAttribute("aria-selected", String(b === t)); });
    els.panelTimeline.hidden = state.activeSidebarTab !== "timeline";
    els.panelComments.hidden = state.activeSidebarTab !== "comments";
    els.panelUpNext.hidden = state.activeSidebarTab !== "upnext";
  }));
  els.schedPills.forEach((p) => p.addEventListener("click", () => { state.schedFilter = p.dataset.sched; render(); }));
  els.hiddenGemsBtn.addEventListener("click", () => { state.gemsOnly = !state.gemsOnly; render(); });
  els.ratingSlider.addEventListener("input", (e) => { state.minRating = Number(e.target.value); render(); });
  els.clearFiltersBtn.addEventListener("click", resetAllFilters);
  els.resetFiltersBtn.addEventListener("click", () => { state.view = "browse"; resetAllFilters(); });
  els.clearHistoryBtn.addEventListener("click", () => { state.lib.history = []; saveLibrary(); render(); });
  els.searchInput.addEventListener("input", (e) => { state.search = e.target.value; render(); });
  els.closeTheaterBtn.addEventListener("click", closeTheater);
  els.theaterModal.addEventListener("click", (e) => { if (e.target === els.theaterModal) closeTheater(); });

  function stepTheater(dir) {
    const list = getFilteredDocs();
    const idx = list.findIndex((d) => d.id === state.activeDocId);
    const next = list[(idx + dir + list.length) % list.length];
    if (next) ui.openTheater(els, next.id, updateCounts);
  }
  els.theaterPrevBtn?.addEventListener("click", () => stepTheater(-1));
  els.theaterNextBtn?.addEventListener("click", () => stepTheater(1));
  window.addEventListener("popstate", () => {
    const r = router.parseRoute();
    const d = r.slug ? docsBySlug.get(r.slug) : null;
    d ? ui.openTheater(els, d.id, updateCounts, { startSec: r.startSec, skipPush: true }) : (!els.theaterModal.hidden && closeTheater());
  });

  window.HV_EXTRAS?.bindExtras(null, () => location.reload());
  render();
  const initRoute = router.parseRoute();
  const initDoc = initRoute.slug ? docsBySlug.get(initRoute.slug) : null;
  if (initDoc) ui.openTheater(els, initDoc.id, updateCounts, { startSec: initRoute.startSec, skipPush: true });
  // Pre-build World Timeline during idle time so switching to it is instant (<5ms)
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
  idle(() => ui.renderWorldTimeline(els));
})();
