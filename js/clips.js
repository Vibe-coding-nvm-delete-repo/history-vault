window.HV_CLIPS = (() => {
  const { getAllClips, removeBookmark } = window.HV_STORE;
  const router = window.HV_ROUTER;

  function fmtTs(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}` : `${m}:${String(rem).padStart(2, "0")}`;
  }

  function copyText(text, btn) {
    navigator.clipboard?.writeText(text).catch(() => {});
    const prev = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = prev; }, 1400);
  }

  function buildClipCard(clip, onPlay, onChanged) {
    const { doc, sec, label } = clip;
    const card = document.createElement("article");
    card.className = "clip-card";
    card.innerHTML = `<img class="clip-thumb" src="${doc.thumbnail}" alt="" loading="lazy"><div class="clip-body"><div class="clip-head"><span class="clip-ts">★ ${fmtTs(sec)}</span><span class="clip-doc-title"></span></div><p class="clip-note"></p><div class="clip-actions"><button class="btn btn-primary btn-sm clip-play-btn" type="button">Play Clip</button><button class="btn btn-secondary btn-sm clip-copy-btn" type="button">Copy Clip Link</button><button class="btn btn-secondary btn-sm clip-del-btn" type="button">Delete</button></div></div>`;
    card.querySelector(".clip-doc-title").textContent = doc.title;
    card.querySelector(".clip-note").textContent = label || "Saved moment";
    card.querySelector(".clip-play-btn").addEventListener("click", () => onPlay(doc.id, sec));
    const copyBtn = card.querySelector(".clip-copy-btn");
    copyBtn.addEventListener("click", () => copyText(router.buildVideoUrl(doc, sec), copyBtn));
    card.querySelector(".clip-del-btn").addEventListener("click", () => { removeBookmark(doc.id, sec); onChanged(); });
    return card;
  }

  function renderClipsView(container, emptyEl, onPlay, onChanged) {
    const clips = getAllClips();
    container.innerHTML = "";
    emptyEl.hidden = true;
    if (clips.length === 0) {
      container.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p class="empty-title">No saved clips yet. Press B while watching any documentary to save a timestamped clip.</p></div>';
      return 0;
    }
    const frag = document.createDocumentFragment();
    clips.forEach((c) => frag.appendChild(buildClipCard(c, onPlay, onChanged)));
    container.appendChild(frag);
    return clips.length;
  }

  return { renderClipsView, copyText };
})();
