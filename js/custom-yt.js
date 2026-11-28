window.HV_CUSTOM_YT = (() => {
  const { addCustomDoc, docsById } = window.HV_STORE;
  const PIPED_INSTANCES = [
    "https://api.piped.private.coffee",
    "https://pipedapi.kavin.rocks",
    "https://pipedapi.adminforge.de",
  ];

  function extractVideoId(input) {
    const s = (input || "").trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function makeCustomDoc(id, title, channel, durationMin) {
    return {
      id,
      title: title || `YouTube Video (${id})`,
      episodeTag: durationMin ? `${durationMin}m` : "Custom",
      series: channel || "YouTube",
      channel: channel || "YouTube",
      era: "Cold War & Modern",
      eraOrder: 7,
      category: "Society & Turning Points",
      rating: 9.0,
      hiddenGem: false,
      scores: { depth: 9.0, storytelling: 9.0, production: 9.0, rewatch: 9.0 },
      ratingReason: `Added directly from YouTube (${channel || "YouTube"}).`,
      durationMin: durationMin || 30,
      views: 0,
      year: new Date().getFullYear(),
      description: `Custom YouTube video added to your History Vault library.`,
      url: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      fallbackThumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      _isCustom: true,
    };
  }

  async function addByInput(rawInput) {
    const id = extractVideoId(rawInput);
    if (!id) throw new Error("Please enter a valid YouTube URL or 11-character video ID.");
    let title = `YouTube Video (${id})`;
    let channel = "YouTube";
    try {
      const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
      if (res.ok) {
        const data = await res.json();
        title = data.title || title;
        channel = data.author_name || channel;
      }
    } catch {}
    return addCustomDoc(makeCustomDoc(id, title, channel, 30));
  }

  function mapPipedItems(items) {
    return (items || [])
      .filter((it) => it.url && it.title)
      .slice(0, 10)
      .map((it) => {
        const id = extractVideoId(it.url);
        return {
          id,
          title: it.title,
          channel: it.uploaderName || "YouTube",
          durationMin: Math.max(1, Math.round((it.duration || 600) / 60)),
          thumbnail: it.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        };
      })
      .filter((x) => x.id);
  }

  async function fetchPiped(host, q) {
    const res = await fetch(`${host}/search?q=${q}&filter=videos`, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    const mapped = mapPipedItems(json.items);
    if (mapped.length === 0) throw new Error("Empty");
    return mapped;
  }

  async function searchYouTube(query) {
    const q = encodeURIComponent(query.trim());
    try {
      return await Promise.any(PIPED_INSTANCES.map((host) => fetchPiped(host, q)));
    } catch {
      return [];
    }
  }

  function renderResults(els, items, onAdded) {
    const frag = document.createDocumentFragment();
    items.forEach((it) => {
      const inLib = docsById.has(it.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "yt-result-card";
      btn.innerHTML = `<img src="${it.thumbnail}" alt=""><div><div class="yt-result-title"></div><div class="yt-result-meta">${it.channel} • ${it.durationMin}m${inLib ? " • In Library" : ""}</div></div>`;
      btn.querySelector(".yt-result-title").textContent = it.title;
      btn.addEventListener("click", () => {
        const doc = addCustomDoc(makeCustomDoc(it.id, it.title, it.channel, it.durationMin));
        els.customYtModal.hidden = true;
        onAdded(doc);
      });
      frag.appendChild(btn);
    });
    els.ytSearchResults.innerHTML = "";
    els.ytSearchResults.appendChild(frag);
  }

  function bindModal(els, onAdded) {
    els.openCustomYtBtn.addEventListener("click", () => { els.customYtModal.hidden = false; els.ytLinkInput.focus(); });
    els.closeCustomYtBtn.addEventListener("click", () => { els.customYtModal.hidden = true; });
    els.customYtModal.addEventListener("click", (e) => { if (e.target === els.customYtModal) els.customYtModal.hidden = true; });
    els.ytLinkForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const doc = await addByInput(els.ytLinkInput.value);
        els.ytLinkInput.value = "";
        els.customYtModal.hidden = true;
        onAdded(doc);
      } catch (err) { els.ytStatusMsg.hidden = false; els.ytStatusMsg.textContent = err.message; }
    });
    els.ytSearchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = els.ytSearchInput.value.trim();
      if (!q) return;
      els.ytStatusMsg.hidden = false;
      els.ytStatusMsg.textContent = "Searching YouTube...";
      const items = await searchYouTube(q);
      if (items.length === 0) {
        els.ytStatusMsg.innerHTML = `Search mirrors busy — <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">Open YouTube Search ↗</a> and paste the link above.`;
        return;
      }
      els.ytStatusMsg.hidden = true;
      renderResults(els, items, onAdded);
    });
  }

  return { extractVideoId, makeCustomDoc, addByInput, searchYouTube, bindModal };
})();
