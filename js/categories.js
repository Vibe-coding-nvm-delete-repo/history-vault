window.HV_CATEGORIES = (() => {
  const { docs, state } = window.HV_STORE;

  let sortKey = "count";
  let sortDir = "desc";
  let tableBuilt = false;
  let tbodyEl = null;
  let headBtns = [];
  let cachedRows = null;
  let maxCount = 1;

  const CAT_THEME = {
    "True Crime & Forensics": { color: "#FB7185", icon: "search" },
    "Prisons & Maximum Security": { color: "#F97316", icon: "lock" },
    "Organized Crime & Cartels": { color: "#EF4444", icon: "shield" },
    "Warfare & Strategy": { color: "#EF4444", icon: "sword" },
    "Empires & Civilization": { color: "#E5A93C", icon: "columns" },
    "Disasters & Survival": { color: "#F59E0B", icon: "alert" },
    "Geopolitics & Revolutions": { color: "#38BDF8", icon: "globe" },
    "Cults & Extreme Psychology": { color: "#A855F7", icon: "eye" },
    "Corporate Fraud & Finance": { color: "#34D399", icon: "chart" },
    "Cybercrime & Tech Dark Side": { color: "#22D3EE", icon: "cpu" },
    "Espionage & Intelligence": { color: "#818CF8", icon: "eye" },
    "Mysteries & Rabbit Holes": { color: "#C084FC", icon: "compass" },
    "Exploration & Space": { color: "#38BDF8", icon: "rocket" },
    "Science & Engineering": { color: "#34D399", icon: "cpu" },
    "Medicine & Disasters": { color: "#FB7185", icon: "heart" },
    "Art, Architecture & Culture": { color: "#F472B6", icon: "layers" },
    "Abandoned Places & Lost Cities": { color: "#94A3B8", icon: "compass" },
    "Deep Earth & Prehistory": { color: "#F59E0B", icon: "globe" },
    "Extreme Expeditions & Survival": { color: "#2DD4BF", icon: "compass" },
    "Hoaxes & Con Artists": { color: "#FBBF24", icon: "alert" },
    "Sports Scandals & Underdogs": { color: "#4ADE80", icon: "award" },
  };

  const SVGS = {
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    shield: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    sword: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
    columns: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="12" y1="18" x2="12" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
    alert: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    globe: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    chart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    cpu: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>',
    compass: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
    rocket: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2 0-2.8-.8-.7-2-.7-3-.2Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.9A13 13 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2Z"/></svg>',
    heart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    layers: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    award: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/></svg>',
  };

  function accumulateDoc(map, d) {
    const cat = d.category || "Uncategorized";
    const entry = map.get(cat) || { category: cat, count: 0, ratingSum: 0, totalMin: 0, topDoc: d };
    entry.count += 1;
    entry.ratingSum += Number(d.rating) || 0;
    entry.totalMin += Number(d.durationMin) || 0;
    if (d.rating > entry.topDoc.rating) entry.topDoc = d;
    map.set(cat, entry);
  }

  function buildStats() {
    if (cachedRows) return cachedRows;
    const map = new Map();
    for (const d of docs) accumulateDoc(map, d);
    cachedRows = [...map.values()].map((e) => {
      if (e.count > maxCount) maxCount = e.count;
      return {
        ...e,
        avgRating: e.count ? e.ratingSum / e.count : 0,
        avgMin: e.count ? e.totalMin / e.count : 0,
        tr: null,
      };
    });
    return cachedRows;
  }

  function formatHours(min) {
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  function tierClasses(r) {
    const countCls = r.count >= 300 ? "tier-high" : r.count >= 150 ? "tier-mid" : "";
    const rateCls = r.avgRating >= 9.15 ? "rate-elite" : r.avgRating >= 9.05 ? "rate-strong" : "rate-solid";
    const lenCls = r.avgMin >= 60 ? "len-feature" : r.avgMin >= 40 ? "len-mid" : "len-short";
    return { countCls, rateCls, lenCls };
  }

  function createRowEl(row, onSelect) {
    const theme = CAT_THEME[row.category] || { color: "#E5A93C", icon: "layers" };
    const { countCls, rateCls, lenCls } = tierClasses(row);
    const pct = Math.max(4, Math.round((row.count / maxCount) * 100));
    const tr = document.createElement("tr");
    tr.className = "cat-row";
    tr.tabIndex = 0;
    tr.style.setProperty("--cat-color", theme.color);
    tr.innerHTML =
      `<td><div class="cat-name-cell"><span class="cat-icon-badge" style="--cat-bg:${theme.color}22;--cat-color:${theme.color}">${SVGS[theme.icon] || SVGS.layers}</span><span class="cat-name-txt"></span></div></td>` +
      `<td><div class="cat-count-wrap"><span class="cat-count-pill ${countCls}"></span><span class="cat-bar-track"><span class="cat-bar-fill" style="width:${pct}%"></span></span></div></td>` +
      `<td><span class="cat-rating-pill ${rateCls}">★ <span class="cat-avg-val"></span></span></td>` +
      `<td><span class="cat-avg-len-pill ${lenCls}"></span></td>` +
      `<td class="cat-runtime-cell cat-hide-sm"></td>` +
      `<td class="cat-top-cell cat-hide-md"></td>` +
      `<td class="cat-browse-link">Browse →</td>`;
    tr.querySelector(".cat-name-txt").textContent = row.category;
    tr.querySelector(".cat-count-pill").textContent = String(row.count);
    tr.querySelector(".cat-avg-val").textContent = row.avgRating.toFixed(2);
    tr.querySelector(".cat-avg-len-pill").textContent = formatHours(row.avgMin);
    tr.querySelector(".cat-runtime-cell").textContent = formatHours(row.totalMin);
    tr.querySelector(".cat-top-cell").textContent = row.topDoc?.title || "";
    const trigger = () => onSelect(row.category);
    tr.addEventListener("click", trigger);
    tr.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); trigger(); }
    });
    return tr;
  }

  function compareRows(a, b) {
    const mul = sortDir === "asc" ? 1 : -1;
    if (sortKey === "category") return a.category.localeCompare(b.category) * mul;
    if (sortKey === "topTitle") return (a.topDoc?.title || "").localeCompare(b.topDoc?.title || "") * mul;
    return ((a[sortKey] || 0) - (b[sortKey] || 0)) * mul;
  }

  function syncHeaders() {
    for (const btn of headBtns) {
      const active = btn.dataset.sort === sortKey;
      btn.classList.toggle("is-sorted", active);
      btn.closest("th")?.setAttribute("aria-sort", active ? (sortDir === "asc" ? "ascending" : "descending") : "none");
      const arrow = btn.querySelector(".cat-sort-arrow");
      if (arrow) arrow.textContent = active ? (sortDir === "asc" ? "▲" : "▼") : "⇅";
    }
  }

  function sortAndAttach(onSelect) {
    const rows = buildStats().slice().sort(compareRows);
    const frag = document.createDocumentFragment();
    for (const r of rows) {
      if (!r.tr) r.tr = createRowEl(r, onSelect);
      frag.appendChild(r.tr);
    }
    tbodyEl.appendChild(frag);
    syncHeaders();
  }

  function initTable(container, onSelect) {
    const cols = [
      { key: "category", label: "Category", cls: "" },
      { key: "count", label: "Videos", cls: "" },
      { key: "avgRating", label: "Avg Rating", cls: "" },
      { key: "avgMin", label: "Avg Length", cls: "" },
      { key: "totalMin", label: "Total Time", cls: "cat-hide-sm" },
      { key: "topTitle", label: "Top Rated", cls: "cat-hide-md" },
    ];
    const ths = cols.map((c) =>
      `<th class="${c.cls}" aria-sort="none"><button type="button" class="cat-sort-btn" data-sort="${c.key}"><span>${c.label}</span><span class="cat-sort-arrow" aria-hidden="true">⇅</span></button></th>`
    ).join("");
    container.innerHTML = `<div class="cat-table-wrap"><table class="cat-table"><thead><tr>${ths}<th></th></tr></thead><tbody></tbody></table></div>`;
    tbodyEl = container.querySelector("tbody");
    headBtns = [...container.querySelectorAll(".cat-sort-btn")];
    headBtns.forEach((btn) => btn.addEventListener("click", () => {
      const key = btn.dataset.sort;
      sortDir = sortKey === key ? (sortDir === "asc" ? "desc" : "asc") : (key === "category" || key === "topTitle" ? "asc" : "desc");
      sortKey = key;
      sortAndAttach(onSelect);
    }));
    tableBuilt = true;
    sortAndAttach(onSelect);
  }

  function renderCategoriesView(container, emptyEl, onSelect) {
    const rows = buildStats();
    emptyEl.hidden = rows.length > 0;
    if (!tableBuilt) initTable(container, onSelect);
    return { count: rows.length, totalDocs: docs.length };
  }

  function openCategory(category, renderApp) {
    state.view = "browse";
    state.category = category;
    renderApp();
  }

  function renderTab(els, renderApp) {
    els.catalogGrid.hidden = true;
    els.worldTimelineView.hidden = true;
    els.clipsView.hidden = true;
    els.categoriesView.hidden = false;
    const { count, totalDocs } = renderCategoriesView(els.categoriesView, els.emptyState, (cat) => openCategory(cat, renderApp));
    els.catalogHeading.textContent = "Browse by Category";
    els.catalogCount.textContent = `${count} categories · ${totalDocs} films`;
  }

  return { renderCategoriesView, openCategory, renderTab };
})();
