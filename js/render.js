window.HV_RENDER = (() => {
  const { ERA_COLORS, ERA_ICONS, ERA_SUMMARIES, DOC_PERIODS, ICONS, formatViews, formatLikes, formatTimeAgo, formatTimestamp } = window.HV_CONSTANTS;
  const { docs, eras, enriched, docsById, state, toggleWatchLater, toggleSaved, recordHistory } = window.HV_STORE;
  const player = window.HV_PLAYER;

  // Separate card pools for Browse vs Timeline so switching tabs never moves 135 DOM nodes
  const browsePool = new Map();
  const timelinePool = new Map();
  let lastTimelineKey = null;

  function createRatingRing(rating) {
    const pill = document.createElement("div");
    pill.className = `rating-ring-pill${rating >= 9.3 ? " is-masterpiece" : ""}`;
    const r = 8;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.min(10, Math.max(1, rating)) / 10);
    pill.innerHTML = `<svg class="rating-ring-svg" viewBox="0 0 22 22" aria-hidden="true"><circle class="rating-ring-bg" cx="11" cy="11" r="${r}"></circle><circle class="rating-ring-fg" cx="11" cy="11" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle></svg><span class="rating-ring-num">${rating.toFixed(1)}</span>`;
    return pill;
  }

  function syncCardButtons(card, docId) {
    const isLater = Boolean(state.lib.watchLater[docId]);
    const laterBtn = card.querySelector('[data-action="later"]');
    if (laterBtn) {
      laterBtn.classList.toggle("is-active", isLater);
      laterBtn.innerHTML = isLater ? ICONS.check : ICONS.clock;
      laterBtn.title = isLater ? "Remove from Watch Later" : "Add to Watch Later";
    }
    const isSaved = state.lib.saved.has(docId);
    const saveBtn = card.querySelector('[data-action="save"]');
    if (saveBtn) {
      saveBtn.classList.toggle("is-active", isSaved);
      saveBtn.innerHTML = isSaved ? ICONS.bookmarkFill : ICONS.bookmark;
      saveBtn.title = isSaved ? "Remove from Saved" : "Save favorite";
    }
  }

  function buildCardDOM(doc) {
    const eraColor = ERA_COLORS[doc.era] || "#E5A93C";
    const card = document.createElement("article");
    card.className = "doc-card";
    card.dataset.id = doc.id;

    const thumb = document.createElement("div");
    thumb.className = "doc-thumb";
    thumb.dataset.action = "open";

    const img = document.createElement("img");
    img.src = doc.thumbnail;
    img.alt = doc.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => { if (img.src !== doc.fallbackThumbnail) img.src = doc.fallbackThumbnail; });

    const scrim = document.createElement("div");
    scrim.className = "doc-thumb-scrim";
    const durBadge = document.createElement("span");
    durBadge.className = "doc-thumb-duration";
    durBadge.textContent = `${doc.durationMin}m`;

    const actions = document.createElement("div");
    actions.className = "doc-thumb-actions";
    actions.innerHTML = `<button type="button" class="thumb-action-btn" data-action="later"></button><button type="button" class="thumb-action-btn" data-action="save"></button>`;
    thumb.append(img, scrim, createRatingRing(doc.rating), durBadge, actions);

    const body = document.createElement("div");
    body.className = "doc-body";
    const titleBtn = document.createElement("button");
    titleBtn.type = "button";
    titleBtn.className = "doc-title-btn";
    titleBtn.dataset.action = "open";
    titleBtn.textContent = doc.title;

    const meta = document.createElement("div");
    meta.className = "doc-meta";
    const eraBadge = document.createElement("span");
    eraBadge.className = "doc-era-badge";
    eraBadge.style.setProperty("--era-color", eraColor);
    eraBadge.innerHTML = `<span class="era-dot" style="background:${eraColor}"></span>`;
    eraBadge.append(doc.era);
    meta.append(eraBadge, ` • ${doc.channel || doc.series} • ${formatViews(doc.views)}`);
    if (doc.hiddenGem) {
      const gem = document.createElement("span");
      gem.className = "gem-badge";
      gem.textContent = "Hidden Gem";
      meta.appendChild(gem);
    }

    const takeaway = document.createElement("p");
    takeaway.className = "doc-takeaway";
    takeaway.textContent = doc.ratingReason;
    body.append(titleBtn, meta, takeaway);
    card.append(thumb, body);
    return card;
  }

  function syncScheduleRow(card, docId, showSchedule) {
    const existing = card.querySelector(".doc-schedule-row");
    const entry = state.lib.watchLater[docId];
    if (!showSchedule || !entry) { existing?.remove(); return; }
    if (existing) return;
    const row = document.createElement("div");
    row.className = "doc-schedule-row";
    const sel = document.createElement("select");
    sel.className = "doc-schedule-select";
    sel.dataset.action = "plan";
    for (const [val, label] of [["tonight", "Watch Tonight"], ["weekend", "This Weekend"], ["anytime", "Anytime"]]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = label;
      o.selected = entry.plan === val;
      sel.appendChild(o);
    }
    row.appendChild(sel);
    card.querySelector(".doc-body").appendChild(row);
  }

  function syncWatchedAt(card, watchedAt) {
    const existing = card.querySelector(".watched-at-span");
    if (!watchedAt) { existing?.remove(); return; }
    if (existing) { existing.textContent = ` • ${formatTimeAgo(watchedAt)}`; return; }
    const s = document.createElement("span");
    s.className = "watched-at-span";
    s.textContent = ` • ${formatTimeAgo(watchedAt)}`;
    card.querySelector(".doc-meta").appendChild(s);
  }

  function syncCardResume(card, docId) {
    const p = state.lib.progress[docId];
    const thumb = card.querySelector(".doc-thumb");
    if (!thumb) return;
    let track = thumb.querySelector(".card-resume-track");
    let pill = thumb.querySelector(".card-status-pill");
    const finished = p && p.sec >= p.dur - 20;
    const inProgress = p && p.sec >= 12 && !finished;
    if (!inProgress && !finished) { track?.remove(); pill?.remove(); return; }
    if (!pill) { pill = document.createElement("span"); pill.className = "card-status-pill"; thumb.appendChild(pill); }
    pill.textContent = finished ? "✓ Watched" : `Resume ${formatTimestamp(p.sec)}`;
    const ratio = Math.min(1, p.sec / Math.max(1, p.dur));
    if (!track) {
      track = document.createElement("div");
      track.className = "card-resume-track";
      track.innerHTML = '<div class="card-resume-fill"></div>';
      thumb.appendChild(track);
    }
    track.firstElementChild.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function getOrCreateCard(doc, opts = {}) {
    const pool = opts.showPeriod ? timelinePool : browsePool;
    let card = pool.get(doc.id);
    if (!card) {
      card = buildCardDOM(doc);
      if (opts.showPeriod) {
        const pInfo = DOC_PERIODS[doc.id];
        if (pInfo) {
          const pTag = document.createElement("span");
          pTag.className = "branch-period-tag";
          pTag.innerHTML = `${ICONS.clock}<span>${pInfo.label}</span>`;
          card.insertBefore(pTag, card.firstChild);
        }
        card.classList.add("branch-card");
      }
      pool.set(doc.id, card);
    }
    syncCardButtons(card, doc.id);
    syncScheduleRow(card, doc.id, Boolean(opts.showSchedule));
    syncWatchedAt(card, opts.watchedAt || null);
    syncCardResume(card, doc.id);
    return card;
  }

  function filterEraDocs(eraId, q) {
    return docs.filter((d) => {
      if (d.era !== eraId || d.rating < state.minRating) return false;
      if (state.gemsOnly && !d.hiddenGem) return false;
      if (state.category !== "All" && d.category !== state.category) return false;
      return !q || d._searchBlob.includes(q);
    }).sort((a, b) => (DOC_PERIODS[a.id]?.sort ?? 0) - (DOC_PERIODS[b.id]?.sort ?? 0) || b.rating - a.rating);
  }

  function buildJumpBar(erasList) {
    const jumpBar = document.createElement("div");
    jumpBar.className = "timeline-jump-bar";
    erasList.forEach((era) => {
      if (state.era !== "All" && era.id !== state.era) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jump-node";
      btn.style.setProperty("--era-color", ERA_COLORS[era.id] || "#E5A93C");
      btn.innerHTML = `<span class="jump-icon">${ERA_ICONS[era.id] || ""}</span><span>${era.id}</span><span class="jump-span">${era.span}</span>`;
      btn.addEventListener("click", () => document.getElementById(`era-branch-${era.order}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
      jumpBar.appendChild(btn);
    });
    return jumpBar;
  }

  function buildEraBranch(era, eraDocs) {
    const branch = document.createElement("section");
    branch.className = "era-branch";
    branch.id = `era-branch-${era.order}`;
    branch.style.setProperty("--era-color", ERA_COLORS[era.id] || "#E5A93C");
    const hrs = (eraDocs.reduce((acc, d) => acc + d.durationMin, 0) / 60).toFixed(1);
    branch.innerHTML = `<div class="era-node-marker">${ERA_ICONS[era.id] || ""}</div><div class="era-branch-header"><div><div class="era-badge-row"><span class="era-num-badge">ERA 0${era.order}</span><span class="era-branch-span">${era.span}</span></div><h3 class="era-branch-title">${era.id}</h3><p class="era-branch-desc">${ERA_SUMMARIES[era.id] || ""}</p></div><span class="era-branch-count">${eraDocs.length} ${eraDocs.length === 1 ? "film" : "films"} · ${hrs} hrs</span></div>`;
    const grid = document.createElement("div");
    grid.className = "branch-cards-grid";
    eraDocs.forEach((doc) => grid.appendChild(getOrCreateCard(doc, { showPeriod: true })));
    branch.appendChild(grid);
    return branch;
  }

  let cachedTimelineStats = { totalShown: 0, shownEras: 0 };
  function renderWorldTimeline(els) {
    const q = state.search.trim().toLowerCase();
    const key = `${state.era}|${state.category}|${state.gemsOnly}|${state.minRating}|${q}`;
    if (key === lastTimelineKey) return cachedTimelineStats;
    lastTimelineKey = key;

    const wrapFrag = document.createDocumentFragment();
    wrapFrag.appendChild(buildJumpBar(eras));
    const spine = document.createElement("div");
    spine.className = "timeline-spine";
    let totalShown = 0;
    let shownEras = 0;

    eras.forEach((era) => {
      if (state.era !== "All" && era.id !== state.era) return;
      const eraDocs = filterEraDocs(era.id, q);
      if (eraDocs.length === 0) return;
      totalShown += eraDocs.length;
      shownEras += 1;
      spine.appendChild(buildEraBranch(era, eraDocs));
    });

    wrapFrag.appendChild(spine);
    els.worldTimelineView.innerHTML = "";
    els.worldTimelineView.appendChild(wrapFrag);
    cachedTimelineStats = { totalShown, shownEras };
    return cachedTimelineStats;
  }

  function updateTheaterButtons(els, id) {
    const isLater = Boolean(state.lib.watchLater[id]);
    els.theaterLaterBtn.innerHTML = `${isLater ? ICONS.check : ICONS.clock}<span>Watch Later</span>`;
    els.theaterLaterBtn.classList.toggle("is-active", isLater);
    const isSaved = state.lib.saved.has(id);
    els.theaterSaveBtn.innerHTML = `${isSaved ? ICONS.bookmarkFill : ICONS.bookmark}<span>${isSaved ? "Saved" : "Save"}</span>`;
    els.theaterSaveBtn.classList.toggle("is-active", isSaved);
  }

  function renderBookmarks(els, docId, onRemove) {
    const list = state.lib.bookmarks[docId] || [];
    els.bookmarkList.hidden = list.length === 0;
    if (list.length === 0) { els.bookmarkList.innerHTML = ""; return; }
    const frag = document.createDocumentFragment();
    list.forEach((b) => {
      const row = document.createElement("div");
      row.className = "bookmark-chip";
      const jump = document.createElement("button");
      jump.type = "button";
      jump.className = "bookmark-jump-btn";
      jump.innerHTML = `<span>★ ${formatTimestamp(b.sec)}</span><span></span>`;
      jump.lastElementChild.textContent = b.label;
      jump.addEventListener("click", () => player.seek(b.sec));
      const del = document.createElement("button");
      del.type = "button";
      del.className = "bookmark-del-btn";
      del.setAttribute("aria-label", "Delete bookmark");
      del.textContent = "×";
      del.addEventListener("click", () => { window.HV_STORE.removeBookmark(docId, b.sec); renderBookmarks(els, docId, onRemove); });
      row.append(jump, del);
      frag.appendChild(row);
    });
    els.bookmarkList.innerHTML = "";
    els.bookmarkList.appendChild(frag);
  }

  function renderChapters(els, chapters) {
    const chFrag = document.createDocumentFragment();
    chapters.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chapter-btn${idx === 0 ? " is-playing" : ""}`;
      btn.addEventListener("click", () => player.seek(ch.start));
      btn.innerHTML = `<span class="chapter-time">${formatTimestamp(ch.start)}</span><span class="chapter-title"></span>`;
      btn.querySelector(".chapter-title").textContent = ch.title;
      chFrag.appendChild(btn);
    });
    els.chapterList.innerHTML = "";
    els.chapterList.appendChild(chFrag);
  }

  function renderComments(els, cmts) {
    els.cmtBadge.textContent = String(cmts.length);
    const cFrag = document.createDocumentFragment();
    if (cmts.length === 0) {
      cFrag.innerHTML = "";
      const p = document.createElement("p");
      p.className = "theater-summary";
      p.textContent = "Top viewer comments are unavailable for this upload.";
      cFrag.appendChild(p);
    } else {
      cmts.forEach((c) => {
        const card = document.createElement("div");
        card.className = "comment-card";
        card.innerHTML = `<div class="comment-head"><span class="comment-author"></span><span class="comment-likes">${ICONS.thumbsUp}<span>${formatLikes(c.likes)}</span></span></div><p class="comment-text"></p>`;
        card.querySelector(".comment-author").textContent = c.author;
        card.querySelector(".comment-text").textContent = c.text;
        cFrag.appendChild(card);
      });
    }
    els.commentsList.innerHTML = "";
    els.commentsList.appendChild(cFrag);
  }

  function renderUpNext(els, doc, openFn) {
    const upNext = docs.filter((d) => d.id !== doc.id)
      .sort((a, b) => (b.era === doc.era ? 1 : 0) - (a.era === doc.era ? 1 : 0) || b.rating - a.rating).slice(0, 6);
    const qFrag = document.createDocumentFragment();
    upNext.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "queue-item";
      btn.addEventListener("click", () => openFn(item.id));
      btn.innerHTML = `<div class="queue-item-thumb"><img src="${item.fallbackThumbnail}" alt=""></div><div><div class="queue-item-title"></div><div class="queue-item-meta">★ ${item.rating.toFixed(1)} • ${item.durationMin}m</div></div>`;
      btn.querySelector("img").alt = item.title;
      btn.querySelector(".queue-item-title").textContent = item.title;
      qFrag.appendChild(btn);
    });
    els.upNextList.innerHTML = "";
    els.upNextList.appendChild(qFrag);
  }

  function openTheater(els, id, updateCountsFn, opts = {}) {
    const doc = docsById.get(id);
    if (!doc) return;
    if (state.activeDocId !== id) player.persistCurrentProgress?.();
    state.activeDocId = id;
    recordHistory(id);
    updateCountsFn();
    els.fileProtocolWarn.hidden = window.location.protocol !== "file:";
    player.mountOrLoad(id, opts.startSec || 0);
    if (!opts.skipPush) window.HV_ROUTER?.pushVideoUrl(doc, opts.startSec || 0);

    els.theaterRating.textContent = `★ ${doc.rating.toFixed(1)} / 10`;
    els.theaterEraChip.textContent = doc.era;
    els.theaterEraChip.style.setProperty("--era-color", ERA_COLORS[doc.era] || "#E5A93C");
    els.theaterSeries.textContent = doc.series;
    els.theaterTitle.textContent = doc.title;
    els.theaterMeta.textContent = `${doc.category} • ${doc.durationMin} min • ${formatViews(doc.views)} • ${doc.year}`;
    els.theaterYtLink.href = doc.url;
    els.theaterScoreBig.innerHTML = `${doc.rating.toFixed(1)}<span>/10</span>`;
    els.theaterReason.textContent = doc.ratingReason;
    els.theaterSummary.textContent = doc.description;

    updateTheaterButtons(els, id);
    els.theaterLaterBtn.onclick = () => { toggleWatchLater(id); updateTheaterButtons(els, id); updateCountsFn(); };
    els.theaterSaveBtn.onclick = () => { toggleSaved(id); updateTheaterButtons(els, id); updateCountsFn(); };
    if (els.theaterShareBtn && window.HV_ROUTER && window.HV_CLIPS) {
      els.theaterShareBtn.onclick = () => window.HV_CLIPS.copyText(window.HV_ROUTER.buildVideoUrl(doc), els.theaterShareBtn);
    }

    const barFrag = document.createDocumentFragment();
    [["Historical Depth", doc.scores.depth], ["Storytelling", doc.scores.storytelling], ["Production", doc.scores.production], ["Rewatchability", doc.scores.rewatch]].forEach(([lbl, val]) => {
      const wrap = document.createElement("div");
      wrap.innerHTML = `<div class="score-item-head"><span>${lbl}</span><strong>${val.toFixed(1)}</strong></div><div class="score-track"><div class="score-fill" style="width:${Math.min(100, val * 10)}%"></div></div>`;
      barFrag.appendChild(wrap);
    });
    els.scoreBars.innerHTML = "";
    els.scoreBars.appendChild(barFrag);

    const extra = enriched[doc.id] || { chapters: [], comments: [] };
    renderBookmarks(els, doc.id);
    renderChapters(els, extra.chapters || []);
    renderComments(els, extra.comments || []);
    renderUpNext(els, doc, (nextId) => openTheater(els, nextId, updateCountsFn));
    player.updateTimelineUI(0);
    player.startTimer();

    els.theaterModal.hidden = false;
    document.body.classList.add("theater-open");
    document.body.style.overflow = "hidden";
    els.closeTheaterBtn.focus();
  }

  let gridObserver = null;
  function renderChunkedGrid(gridEl, list, buildCardFn) {
    if (gridObserver) { gridObserver.disconnect(); gridObserver = null; }
    gridEl.innerHTML = "";
    let idx = 0;
    const appendBatch = (size) => {
      const end = Math.min(list.length, idx + size);
      const frag = document.createDocumentFragment();
      for (; idx < end; idx++) frag.appendChild(buildCardFn(list[idx]));
      gridEl.appendChild(frag);
    };
    appendBatch(48);
    if (idx >= list.length || typeof IntersectionObserver === "undefined") return appendBatch(list.length - idx);
    const sentinel = document.createElement("div");
    sentinel.className = "grid-sentinel";
    sentinel.style.cssText = "grid-column:1/-1;height:1px;";
    gridEl.appendChild(sentinel);
    gridObserver = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      sentinel.remove();
      appendBatch(48);
      if (idx < list.length) gridEl.appendChild(sentinel);
      else { gridObserver.disconnect(); gridObserver = null; }
    }, { rootMargin: "600px" });
    gridObserver.observe(sentinel);
  }

  return { getOrCreateCard, syncCardButtons, syncCardResume, renderBookmarks, renderWorldTimeline, renderChunkedGrid, openTheater };
})();
