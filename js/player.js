window.HV_PLAYER = (() => {
  const { ICONS, formatTimestamp } = window.HV_CONSTANTS;
  const { docs, docsById, enriched, state, saveProgress } = window.HV_STORE;
  const PREFS_KEY = "history_vault_player_prefs_v1";

  let prefs = { volume: 85, muted: false, speed: 1 };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) prefs = { ...prefs, ...JSON.parse(raw) };
  } catch {}

  let ytApiReady = false;
  let ytPlayer = null;
  let pendingVideoId = null;
  let pendingStartSec = 0;
  let lastKnownSec = { id: null, sec: 0 };
  let timelineTimer = null;
  let saveTimer = null;
  let sleepTimerId = null;
  let sleepMins = 0;
  let isPlaying = true;
  let autoPlayNext = true;
  let onEndedCallback = null;
  let tickCount = 0;
  let els = null;

  function scheduleSavePrefs() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
    }, 120);
  }

  function applyPrefs() {
    if (!ytPlayer) return;
    try {
      ytPlayer.setVolume?.(prefs.volume);
      if (prefs.muted) ytPlayer.mute?.();
      else ytPlayer.unMute?.();
      ytPlayer.setPlaybackRate?.(prefs.speed);
      ytPlayer.setPlaybackQuality?.("hd1080");
    } catch {}
  }

  function syncUI() {
    if (!els) return;
    const muted = prefs.muted || prefs.volume === 0;
    const vol = muted ? 0 : prefs.volume;
    els.ctrlPlayBtn.innerHTML = isPlaying ? ICONS.pause : ICONS.play;
    els.ctrlMuteBtn.innerHTML = muted ? ICONS.volMute : ICONS.volOn;
    els.ctrlVolumeSlider.value = String(vol);
    els.ctrlVolPct.textContent = `${vol}%`;
    els.speedPills.querySelectorAll(".speed-pill").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.speed) === prefs.speed);
    });
  }

  function togglePlayPause() {
    isPlaying = !isPlaying;
    syncUI();
    try { isPlaying ? ytPlayer?.playVideo?.() : ytPlayer?.pauseVideo?.(); } catch {}
  }

  function setVolumeFast(val) {
    const v = Math.max(0, Math.min(100, Number(val)));
    prefs.volume = v;
    prefs.muted = v === 0;
    syncUI();
    scheduleSavePrefs();
    try {
      ytPlayer?.setVolume?.(v);
      v === 0 ? ytPlayer?.mute?.() : ytPlayer?.unMute?.();
    } catch {}
  }

  function toggleMuteFast() {
    prefs.muted = !prefs.muted;
    if (!prefs.muted && prefs.volume === 0) prefs.volume = 85;
    syncUI();
    scheduleSavePrefs();
    try {
      if (prefs.muted) ytPlayer?.mute?.();
      else { ytPlayer?.unMute?.(); ytPlayer?.setVolume?.(prefs.volume); }
    } catch {}
  }

  function setSpeedFast(rate) {
    prefs.speed = Number(rate);
    syncUI();
    scheduleSavePrefs();
    try { ytPlayer?.setPlaybackRate?.(prefs.speed); } catch {}
  }

  function stepSpeed(delta) {
    const speeds = [0.75, 1, 1.25, 1.5, 1.75, 2];
    const idx = speeds.indexOf(prefs.speed);
    const next = speeds[Math.max(0, Math.min(speeds.length - 1, (idx === -1 ? 1 : idx) + delta))];
    setSpeedFast(next);
  }

  function handleStateChange(e) {
    if (!window.YT?.PlayerState) return;
    if (e.data === window.YT.PlayerState.PLAYING) {
      isPlaying = true;
      applyPrefs();
      syncUI();
    } else if (e.data === window.YT.PlayerState.PAUSED) {
      isPlaying = false;
      persistCurrentProgress();
      syncUI();
    } else if (e.data === window.YT.PlayerState.ENDED && autoPlayNext && onEndedCallback) {
      onEndedCallback();
    }
  }

  function handlePlayerError(e) {
    if (!e || ![100, 101, 150].includes(e.data)) return;
    if (els?.liveChapterLabel) els.liveChapterLabel.textContent = "Embed blocked — trying No-Ad stream…";
    const adBtn = document.getElementById("ctrlAdFreeBtn");
    if (adBtn) switchAdFree(adBtn);
  }

  function prewarmPlayer() {
    if (ytPlayer || !ytApiReady || !window.YT?.Player || !docs[0]) return;
    const origin = window.location.protocol.startsWith("http") ? window.location.origin : undefined;
    ytPlayer = new window.YT.Player("ytPlayerMount", {
      host: "https://www.youtube-nocookie.com",
      videoId: docs[0].id,
      playerVars: { autoplay: 0, controls: 1, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, ...(origin ? { origin } : {}) },
      events: {
        onReady: () => {
          applyPrefs();
          if (pendingVideoId) { const s = pendingStartSec; pendingStartSec = 0; mountOrLoad(pendingVideoId, s); pendingVideoId = null; }
        },
        onStateChange: handleStateChange,
        onError: handlePlayerError,
      },
    });
  }

  function loadYouTubeApi() {
    if (window.YT?.Player) { ytApiReady = true; prewarmPlayer(); return; }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { ytApiReady = true; prev?.(); prewarmPlayer(); };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }

  function cueOnHover(videoId) {
    if (state.activeDocId || !ytPlayer?.cueVideoById) return;
    try { ytPlayer.cueVideoById({ videoId, suggestedQuality: "hd1080" }); } catch {}
  }

  function getResumeSeconds(videoId) {
    const p = state.lib.progress[videoId];
    if (!p || p.sec < 12 || p.sec >= p.dur - 20) return 0;
    return p.sec;
  }

  function mountOrLoad(videoId, forcedStartSec = 0) {
    document.getElementById("adFreeVideo")?.remove();
    document.getElementById("adFreeAudio")?.remove();
    const ytEl = document.getElementById("ytPlayerMount");
    if (ytEl) ytEl.hidden = false;
    window.HV_SPONSORBLOCK?.loadSegments(videoId);
    pendingVideoId = videoId;
    pendingStartSec = forcedStartSec;
    isPlaying = true;
    syncUI();
    const startSeconds = forcedStartSec > 0 ? Math.floor(forcedStartSec) : getResumeSeconds(videoId);
    lastKnownSec = { id: videoId, sec: startSeconds };
    if (ytPlayer?.loadVideoById) {
      ytPlayer.loadVideoById({ videoId, startSeconds, suggestedQuality: "hd1080" });
      applyPrefs();
      pendingVideoId = null;
      pendingStartSec = 0;
      return;
    }
    if (ytApiReady) { prewarmPlayer(); return; }
    const mount = document.getElementById("ytPlayerMount");
    if (!mount) return;
    const startParam = startSeconds > 0 ? `&start=${startSeconds}` : "";
    mount.innerHTML = `<iframe id="ytFallbackFrame" title="Documentary Player" src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1&enablejsapi=1${startParam}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  }

  function persistCurrentProgress() {
    const doc = docsById.get(state.activeDocId);
    if (!doc) return;
    const t = getCurrentTimeSafe();
    const sec = t >= 10 ? t : (lastKnownSec.id === doc.id ? lastKnownSec.sec : 0);
    if (sec >= 10) saveProgress(doc.id, sec, getTotalDuration(doc));
  }

  function seek(seconds) {
    if (state.activeDocId && seconds >= 10) lastKnownSec = { id: state.activeDocId, sec: seconds };
    const vid = document.getElementById("adFreeVideo");
    if (vid) { vid.currentTime = seconds; vid.play().catch(() => {}); updateTimelineUI(seconds); persistCurrentProgress(); return; }
    if (ytPlayer?.seekTo) {
      ytPlayer.seekTo(seconds, true);
      ytPlayer.playVideo();
    } else {
      const frame = document.getElementById("ytFallbackFrame");
      if (frame && state.activeDocId) frame.src = `https://www.youtube-nocookie.com/embed/${state.activeDocId}?autoplay=1&rel=0&playsinline=1&start=${seconds}`;
    }
    updateTimelineUI(seconds);
    persistCurrentProgress();
  }

  function getCurrentTimeSafe() {
    const vid = document.getElementById("adFreeVideo");
    if (vid) return vid.currentTime || 0;
    try { return ytPlayer?.getCurrentTime?.() || 0; } catch { return 0; }
  }

  function getTotalDuration(doc) {
    try { const d = ytPlayer?.getDuration?.(); if (d > 0) return d; } catch {}
    return doc.durationMin * 60;
  }

  function updateActiveChapter(chapters, curSec) {
    let activeIdx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (curSec >= chapters[i].start) activeIdx = i;
    }
    if (chapters[activeIdx]) els.liveChapterLabel.textContent = chapters[activeIdx].title;
    els.chapterList.querySelectorAll(".chapter-btn").forEach((b, idx) => b.classList.toggle("is-playing", idx === activeIdx));
  }

  function updateTimelineUI(overrideSec) {
    const doc = docsById.get(state.activeDocId);
    if (!doc || !els) return;
    const curSec = typeof overrideSec === "number" ? overrideSec : getCurrentTimeSafe();
    const totalSec = getTotalDuration(doc);
    const ratio = Math.min(1, Math.max(0, curSec / Math.max(1, totalSec)));
    els.liveProgressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (els.scrubThumb) els.scrubThumb.style.left = `${(ratio * 100).toFixed(2)}%`;
    els.liveClock.textContent = `${formatTimestamp(curSec)} / ${formatTimestamp(totalSec)}`;
    updateActiveChapter(enriched[doc.id]?.chapters || [], curSec);
    window.HV_SPONSORBLOCK?.checkSkip(doc.id, curSec, seek, els.liveChapterLabel);
    if (curSec >= 10) lastKnownSec = { id: doc.id, sec: curSec };
    if (++tickCount % 4 === 0 && curSec > 10) saveProgress(doc.id, curSec, totalSec);
  }

  function cycleSleepTimer() {
    if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; }
    sleepMins = sleepMins === 0 ? 30 : sleepMins === 30 ? 60 : 0;
    els.ctrlSleepBtn.textContent = sleepMins ? `⏱ ${sleepMins}m` : "⏱ Off";
    els.ctrlSleepBtn.classList.toggle("is-active", sleepMins > 0);
    if (sleepMins > 0) {
      sleepTimerId = setTimeout(() => { isPlaying = false; syncUI(); ytPlayer?.pauseVideo?.(); sleepMins = 0; els.ctrlSleepBtn.textContent = "⏱ Off"; els.ctrlSleepBtn.classList.remove("is-active"); }, sleepMins * 60000);
    }
  }

  function startTimer() {
    if (timelineTimer) clearInterval(timelineTimer);
    timelineTimer = setInterval(() => updateTimelineUI(), 1000);
  }

  function stopPlayback() {
    pendingVideoId = null;
    if (timelineTimer) { clearInterval(timelineTimer); timelineTimer = null; }
    persistCurrentProgress();
    document.getElementById("adFreeVideo")?.remove();
    document.getElementById("adFreeAudio")?.remove();
    const ytEl = document.getElementById("ytPlayerMount");
    if (ytEl) ytEl.hidden = false;
    try { ytPlayer?.pauseVideo?.(); } catch {}
    const frame = document.getElementById("ytFallbackFrame");
    if (frame) frame.src = "";
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else els.playerContainer.requestFullscreen?.().catch(() => {});
  }

  function toggleAutoPlay() {
    autoPlayNext = !autoPlayNext;
    els.ctrlAutoBtn.classList.toggle("is-active", autoPlayNext);
    els.ctrlAutoBtn.textContent = autoPlayNext ? "Auto" : "Manual";
  }

  function mountSyncedAudio(v, audioUrl) {
    if (!audioUrl) return;
    const a = document.createElement("audio");
    a.id = "adFreeAudio";
    a.src = audioUrl;
    v.addEventListener("play", () => { a.currentTime = v.currentTime; a.play().catch(() => {}); });
    v.addEventListener("pause", () => a.pause());
    v.addEventListener("seeking", () => { a.currentTime = v.currentTime; });
    v.addEventListener("ratechange", () => { a.playbackRate = v.playbackRate; });
    v.addEventListener("volumechange", () => { a.muted = v.muted; a.volume = v.volume; });
    els.playerContainer.appendChild(a);
  }

  async function switchAdFree(btn) {
    const id = state.activeDocId;
    if (!id || !window.HV_SPONSORBLOCK) return;
    const prev = btn.textContent;
    btn.textContent = "Loading…";
    const stream = await window.HV_SPONSORBLOCK.getAdFreeStream(id);
    if (!stream?.url) { btn.textContent = "Busy"; setTimeout(() => { btn.textContent = prev; }, 1600); return; }
    const cur = getCurrentTimeSafe();
    try { ytPlayer?.pauseVideo?.(); } catch {}
    const ytEl = document.getElementById("ytPlayerMount");
    if (ytEl) ytEl.hidden = true;
    document.getElementById("adFreeVideo")?.remove();
    document.getElementById("adFreeAudio")?.remove();
    const v = document.createElement("video");
    v.id = "adFreeVideo";
    v.src = stream.url;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    v.style.cssText = "width:100%;height:100%;background:#000;";
    mountSyncedAudio(v, stream.audioUrl);
    if (cur > 2) v.currentTime = cur;
    els.playerContainer.appendChild(v);
    btn.classList.add("is-active");
    btn.textContent = "No-Ad ✓";
  }

  function bindControls(domRefs, endedCb) {
    els = domRefs;
    onEndedCallback = endedCb || null;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 60));
    idle(loadYouTubeApi);
    els.ctrlPlayBtn.addEventListener("click", togglePlayPause);
    els.ctrlBackBtn.addEventListener("click", () => seek(Math.max(0, getCurrentTimeSafe() - 10)));
    els.ctrlFwdBtn.addEventListener("click", () => seek(getCurrentTimeSafe() + 10));
    els.ctrlMuteBtn.addEventListener("click", toggleMuteFast);
    els.ctrlVolumeSlider.addEventListener("input", (e) => setVolumeFast(e.target.value));
    els.ctrlVolumeSlider.parentElement.addEventListener("wheel", (e) => { e.preventDefault(); setVolumeFast(prefs.volume + (e.deltaY < 0 ? 5 : -5)); }, { passive: false });
    els.ctrlSleepBtn.addEventListener("click", cycleSleepTimer);
    els.ctrlAutoBtn.addEventListener("click", toggleAutoPlay);
    document.getElementById("ctrlSponsorBtn")?.addEventListener("click", (e) => window.HV_SPONSORBLOCK?.toggleEnabled(e.currentTarget));
    document.getElementById("ctrlAdFreeBtn")?.addEventListener("click", (e) => switchAdFree(e.currentTarget));
    els.ctrlFsBtn.addEventListener("click", toggleFullscreen);
    document.addEventListener("visibilitychange", () => { if (document.hidden) persistCurrentProgress(); });
    window.addEventListener("pagehide", persistCurrentProgress);
    window.addEventListener("beforeunload", persistCurrentProgress);
    els.speedPills.addEventListener("click", (e) => { const btn = e.target.closest(".speed-pill"); if (btn) setSpeedFast(btn.dataset.speed); });
    els.scrubWrap.addEventListener("click", (e) => {
      const doc = docsById.get(state.activeDocId);
      if (!doc) return;
      const rect = els.scrubWrap.getBoundingClientRect();
      seek(Math.floor(Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))) * getTotalDuration(doc)));
    });
  }

  return { mountOrLoad, cueOnHover, seek, startTimer, stopPlayback, persistCurrentProgress, updateTimelineUI, togglePlayPause, toggleMuteFast, stepSpeed, getCurrentTimeSafe, getTotalDuration, toggleFullscreen, bindControls };
})();
