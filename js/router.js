window.HV_ROUTER = (() => {
  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "video";
  }

  function getBasePath() {
    return window.location.pathname.startsWith("/history-vault") ? "/history-vault/" : "/";
  }

  function buildVideoUrl(doc, sec = 0) {
    const base = getBasePath();
    const slug = doc?._slug || slugify(doc?.title);
    const t = Math.floor(sec);
    return `${window.location.origin}${base}${slug}${t > 0 ? `?t=${t}` : ""}`;
  }

  function pushVideoUrl(doc, sec = 0) {
    if (!doc?._slug) return;
    const target = `${getBasePath()}${doc._slug}${sec > 0 ? `?t=${Math.floor(sec)}` : ""}`;
    if (`${window.location.pathname}${window.location.search}` !== target) {
      window.history.pushState({ docId: doc.id }, "", target);
    }
  }

  function clearVideoUrl() {
    const base = getBasePath();
    if (window.location.pathname !== base || window.location.search) {
      window.history.replaceState(null, "", base);
    }
  }

  function parseRoute() {
    const qs = new URLSearchParams(window.location.search);
    const base = getBasePath();
    const pathSlug = window.location.pathname.startsWith(base)
      ? window.location.pathname.slice(base.length).replace(/^\/+|\/+$/g, "")
      : "";
    const slug = qs.get("p") || pathSlug || "";
    const rawT = Number(qs.get("t") || 0);
    return { slug, startSec: Number.isFinite(rawT) && rawT > 0 ? Math.floor(rawT) : 0 };
  }

  return { slugify, getBasePath, buildVideoUrl, pushVideoUrl, clearVideoUrl, parseRoute };
})();
