window.HV_CATEGORIES = (() => {
  const { docs, state } = window.HV_STORE;

  let sortKey = "count";
  let sortDir = "desc";
  let tableBuilt = false;
  let tbodyEl = null;
  let headBtns = [];
  let cachedRows = null;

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
    cachedRows = [...map.values()].map((e) => ({
      ...e,
      avgRating: e.count ? e.ratingSum / e.count : 0,
      tr: null,
    }));
    return cachedRows;
  }

  function formatHours(min) {
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  function createRowEl(row, onSelect) {
    const tr = document.createElement("tr");
    tr.className = "cat-row";
    tr.tabIndex = 0;
    tr.innerHTML =
      `<td class="cat-name-cell"></td>` +
      `<td><span class="cat-count-pill"></span></td>` +
      `<td><span class="cat-rating-pill">★ <span class="cat-avg-val"></span></span></td>` +
      `<td class="cat-runtime-cell cat-hide-sm"></td>` +
      `<td class="cat-top-cell cat-hide-sm"></td>` +
      `<td class="cat-browse-link">Browse →</td>`;
    tr.querySelector(".cat-name-cell").textContent = row.category;
    tr.querySelector(".cat-count-pill").textContent = String(row.count);
    tr.querySelector(".cat-avg-val").textContent = row.avgRating.toFixed(2);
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
      { key: "totalMin", label: "Runtime", cls: "cat-hide-sm" },
      { key: "topTitle", label: "Top Rated", cls: "cat-hide-sm" },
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
