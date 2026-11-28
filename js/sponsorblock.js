window.HV_SPONSORBLOCK = (() => {
  const PIPED = ["https://api.piped.private.coffee", "https://pipedapi.kavin.rocks", "https://pipedapi.adminforge.de"];
  const CATS = '["sponsor","selfpromo","intro","outro","interaction"]';
  const cache = new Map();
  let enabled = true;
  let lastSkippedEnd = -1;

  async function loadSegments(videoId) {
    lastSkippedEnd = -1;
    if (!videoId || cache.has(videoId)) return cache.get(videoId) || [];
    try {
      const res = await fetch(`https://sponsor.ajay.app/api/skipSegments?videoID=${encodeURIComponent(videoId)}&categories=${encodeURIComponent(CATS)}`, { signal: AbortSignal.timeout(3500) });
      if (!res.ok) { cache.set(videoId, []); return []; }
      const data = await res.json();
      const segs = Array.isArray(data) ? data.map((s) => ({ start: s.segment[0], end: s.segment[1], cat: s.category })) : [];
      cache.set(videoId, segs);
      return segs;
    } catch {
      cache.set(videoId, []);
      return [];
    }
  }

  function checkSkip(videoId, curSec, seekFn, labelEl) {
    if (!enabled || !videoId) return;
    const segs = cache.get(videoId);
    if (!segs || segs.length === 0) return;
    const hit = segs.find((s) => curSec >= s.start && curSec < s.end - 0.8);
    if (hit && Math.abs(hit.end - lastSkippedEnd) > 1) {
      lastSkippedEnd = hit.end;
      seekFn(hit.end);
      if (labelEl) labelEl.textContent = `⚡ Skipped ${hit.cat}`;
    }
  }

  function toggleEnabled(btn) {
    enabled = !enabled;
    if (btn) { btn.classList.toggle("is-active", enabled); btn.textContent = enabled ? "Skip Ads" : "Ads On"; }
    return enabled;
  }

  async function fetchStreamUrl(host, videoId) {
    const res = await fetch(`${host}/streams/${encodeURIComponent(videoId)}`, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    const muxed = (json.videoStreams || []).filter((v) => !v.videoOnly && v.url);
    const pick = muxed.find((v) => /720|1080/.test(v.quality || "")) || muxed[0];
    if (!pick?.url) throw new Error("No muxed stream");
    return pick.url;
  }

  async function getAdFreeStream(videoId) {
    try {
      return await Promise.any(PIPED.map((h) => fetchStreamUrl(h, videoId)));
    } catch {
      return null;
    }
  }

  return { loadSegments, checkSkip, toggleEnabled, getAdFreeStream };
})();
