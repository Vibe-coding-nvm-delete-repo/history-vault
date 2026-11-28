window.HV_EXTRAS = (() => {
  const { docsById, state, saveLibrary } = window.HV_STORE;

  function renderContinueWatching(sectionEl, railEl, showRail, getCardFn) {
    if (!sectionEl || !railEl) return;
    const histOrder = new Map(state.lib.history.map((h, i) => [h.id, i]));
    const active = Object.entries(state.lib.progress || {})
      .filter(([id, p]) => docsById.has(id) && p && p.sec >= 12 && p.sec < p.dur - 20)
      .sort((a, b) => (histOrder.get(a[0]) ?? 999) - (histOrder.get(b[0]) ?? 999))
      .slice(0, 4)
      .map(([id]) => docsById.get(id));
    sectionEl.hidden = !showRail || active.length === 0;
    if (sectionEl.hidden) return;
    const frag = document.createDocumentFragment();
    active.forEach((d) => frag.appendChild(getCardFn(d).cloneNode(true)));
    railEl.innerHTML = "";
    railEl.appendChild(frag);
  }

  function exportBackup() {
    const raw = localStorage.getItem("history_vault_library_v2") || "{}";
    const blob = new Blob([raw], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `history-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importBackup(e, onReload) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const txt = await f.text();
      JSON.parse(txt);
      localStorage.setItem("history_vault_library_v2", txt);
      saveLibrary();
      onReload?.();
    } catch {}
  }

  function bindExtras(onOpenDoc, onReload) {
    const modal = document.getElementById("shortcutsModal");
    if (!modal) return;
    const toggle = (show) => { modal.hidden = typeof show === "boolean" ? !show : !modal.hidden; };
    document.getElementById("openShortcutsBtn")?.addEventListener("click", () => toggle(true));
    document.getElementById("closeShortcutsBtn")?.addEventListener("click", () => toggle(false));
    modal.addEventListener("click", (e) => { if (e.target === modal) toggle(false); });
    document.getElementById("exportBackupBtn")?.addEventListener("click", exportBackup);
    document.getElementById("importBackupInput")?.addEventListener("change", (e) => importBackup(e, onReload));
    document.addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
      if (e.key === "?" && !typing) { e.preventDefault(); toggle(); }
    });
  }

  return { renderContinueWatching, bindExtras };
})();
