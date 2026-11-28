import json, os, subprocess, time
from playwright.sync_api import sync_playwright

APP_DIR = os.path.dirname(os.path.abspath(__file__))
QA_DIR = r"C:\Users\chris\.gemini\antigravity\brain\e2591c14-8f6a-4591-9f8a-3bb035ed5025\scratch\visual-qa-latest"
os.makedirs(QA_DIR, exist_ok=True)

node_check = subprocess.run(
    [
        "node",
        "-e",
        """
        const fs = require('fs'), vm = require('vm');
        const sb = { window: {} };
        vm.runInNewContext(fs.readFileSync('data.js', 'utf8'), sb);
        vm.runInNewContext(fs.readFileSync('enriched-data.js', 'utf8'), sb);
        const docs = sb.window.HISTORY_DOCS;
        const enriched = sb.window.HISTORY_ENRICHED;
        const eras = sb.window.HISTORY_ERAS;
        if (!Array.isArray(docs) || docs.length < 40) throw new Error('Expected >= 40 docs, got ' + docs?.length);
        const eraSet = new Set(docs.map(d => d.era));
        for (const e of eras) {
          if (!eraSet.has(e.id)) throw new Error('Missing era coverage: ' + e.id);
        }
        const ids = new Set();
        for (const d of docs) {
          if (!d.id || ids.has(d.id)) throw new Error('Bad id: ' + d.id);
          ids.add(d.id);
          if (typeof d.rating !== 'number' || d.rating < 1 || d.rating > 10) throw new Error('Bad rating: ' + d.id);
          if (!d.embedUrl.startsWith('https://www.youtube.com/embed/')) throw new Error('Bad embedUrl: ' + d.id);
          if (/https?:\\/\\//i.test(d.description) || /patreon|magellantv/i.test(d.description)) throw new Error('Boilerplate URL in description: ' + d.id);
          const ex = enriched[d.id];
          if (!ex || !Array.isArray(ex.chapters) || ex.chapters.length < 3) throw new Error('Missing chapters: ' + d.id);
          if (!Array.isArray(ex.comments)) throw new Error('Missing comments array: ' + d.id);
        }
        const gems = docs.filter(d => d.hiddenGem).length;
        const topics = new Set(docs.map(d => d.category)).size;
        if (docs.length < 130 || topics < 10) throw new Error('Expected >=130 docs and >=10 topics');
        console.log('DATA_OK:' + docs.length + ':ERAS_' + eraSet.size + ':TOPICS_' + topics + ':GEMS_' + gems);
        """,
    ],
    cwd=APP_DIR,
    capture_output=True,
    text=True,
    check=True,
)
print(node_check.stdout.strip())
doc_count = int(node_check.stdout.strip().split(":")[1])

env = os.environ.copy()
env["PORT"] = "4175"
srv = subprocess.Popen(["node", "server.mjs"], cwd=APP_DIR, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
time.sleep(0.8)

errors = []
try:
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="chrome", headless=True)
        except Exception:
            browser = p.chromium.launch(channel="msedge", headless=True)

        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: errors.append(f"console.error: {m.text}") if (m.type == "error" and "pagead" not in m.text and "ERR_FAILED" not in m.text and "compute-pressure" not in m.text and "sponsor.ajay.app" not in (m.location.get("url") or "")) else None)

        page.goto("http://127.0.0.1:4175/", wait_until="networkidle")
        page.wait_for_selector("#catalogGrid .doc-card")
        page.wait_for_timeout(800)

        d_stats = page.evaluate("""() => {
            const imgs = [...document.querySelectorAll('img')];
            const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
            return {
                totalImgs: imgs.length,
                broken,
                cards: document.querySelectorAll('#catalogGrid .doc-card').length,
                topRail: document.querySelectorAll('#topRatedRail .doc-card').length,
                rings: document.querySelectorAll('#topRatedRail .rating-ring-pill, #catalogGrid .rating-ring-pill').length,
                overflow: document.documentElement.scrollWidth > window.innerWidth
            };
        }""")
        print("DESKTOP_STATS:", json.dumps(d_stats))
        assert not d_stats["overflow"], "Desktop horizontal overflow"
        assert len(d_stats["broken"]) == 0, f"Broken images: {d_stats['broken']}"
        assert d_stats["topRail"] + d_stats["cards"] == doc_count, "Card count mismatch"
        assert d_stats["rings"] == doc_count, "Missing radial rating rings"

        page.screenshot(path=os.path.join(QA_DIR, "desktop-1440.png"), full_page=True)

        # Test Custom Era Dropdown + Latency Benchmark
        t0 = time.perf_counter()
        page.click("#eraDropdown .c-select-trigger")
        page.wait_for_selector("#eraDropdown .c-select-menu:not([hidden])")
        dd_open_ms = (time.perf_counter() - t0) * 1000
        page.screenshot(path=os.path.join(QA_DIR, "desktop-dropdown.png"), full_page=False)
        page.click("#eraDropdown .c-option:has-text('Ancient Civilizations')")
        page.wait_for_timeout(100)
        ancient_count = page.locator("#catalogGrid .doc-card").count()
        assert ancient_count >= 5, f"Expected >= 5 Ancient docs, got {ancient_count}"
        page.click("#clearFiltersBtn")
        page.wait_for_timeout(100)

        # Test Rating Slider
        page.fill("#ratingSlider", "9.3")
        page.dispatch_event("#ratingSlider", "input")
        page.wait_for_timeout(80)
        high_rated = page.locator("#catalogGrid .doc-card").count()
        assert 0 < high_rated < doc_count, f"Rating slider failed: {high_rated}"
        page.click("#clearFiltersBtn")

        # Test Watch Later + Saved + Latency
        t1 = time.perf_counter()
        page.click("#catalogGrid .doc-card:first-child .thumb-action-btn[title*='Watch Later']")
        wl_ms = (time.perf_counter() - t1) * 1000
        page.click("#catalogGrid .doc-card:first-child .thumb-action-btn[title*='Save']")
        assert page.text_content("#watchLaterCount").strip() == "1"
        assert page.text_content("#savedCount").strip() == "1"
        print(f"LATENCY_MS: dropdown_open={dd_open_ms:.1f}ms, watch_later_toggle={wl_ms:.1f}ms")

        # Switch to Watch Later tab & verify schedule selector
        page.click(".lib-tab[data-view='watchLater']")
        page.wait_for_selector(".doc-schedule-select")
        page.select_option(".doc-schedule-select", "weekend")

        # Click card -> opens Theater + records Watch History
        page.click("#catalogGrid .doc-card:first-child .doc-thumb")
        page.wait_for_selector("#theaterModal:not([hidden])")
        page.wait_for_selector("#chapterList .chapter-btn")
        page.wait_for_timeout(700)
        ch_count = page.locator("#chapterList .chapter-btn").count()
        assert ch_count >= 3, f"Expected >= 3 chapters, got {ch_count}"
        # Test Custom Video, Volume & Speed Controls
        page.wait_for_selector("#customControls")
        page.click(".speed-pill[data-speed='1.5']")
        assert page.locator(".speed-pill[data-speed='1.5'].is-active").count() == 1
        page.click("#ctrlMuteBtn")
        assert page.text_content("#ctrlVolPct").strip() == "0%"
        page.click("#ctrlMuteBtn")
        page.fill("#ctrlVolumeSlider", "65")
        page.dispatch_event("#ctrlVolumeSlider", "input")
        assert page.text_content("#ctrlVolPct").strip() == "65%"
        page.click("#ctrlPlayBtn")
        fill_w = page.evaluate("() => parseFloat(getComputedStyle(document.getElementById('liveProgressFill')).width)")
        assert fill_w > 50, f"Scrub fill width collapsed: {fill_w}"
        page.click("#ctrlBookmarkBtn")
        assert page.locator("#bookmarkList .bookmark-chip").count() == 1, "Bookmark chip not added"
        assert page.locator("#bookmarkNoteBar:not([hidden])").count() == 1, "Bookmark note bar not shown"
        page.fill("#bookmarkNoteInput", "Key turning point")
        page.press("#bookmarkNoteInput", "Enter")
        assert "Key turning point" in page.text_content("#bookmarkList .bookmark-chip"), "Bookmark note not saved"
        page.click("#ctrlCinemaBtn")
        assert page.locator("#theaterModal.is-cinema").count() == 1, "Cinema mode not toggled"
        page.click("#ctrlCinemaBtn")
        page.click("#ctrlSleepBtn")
        assert "30m" in page.text_content("#ctrlSleepBtn").strip(), "Sleep timer did not cycle"
        assert page.text_content("#ctrlSponsorBtn").strip() == "Skip Ads"
        page.click("#ctrlSponsorBtn")
        assert page.text_content("#ctrlSponsorBtn").strip() == "Ads On"
        page.click("#ctrlSponsorBtn")
        assert page.locator("#ctrlAdFreeBtn").count() == 1
        page.click("#openShortcutsBtn")
        assert page.locator("#shortcutsModal:not([hidden])").count() == 1, "Shortcuts modal did not open"
        page.keyboard.press("Escape")
        assert page.locator("#shortcutsModal").is_hidden(), "Shortcuts modal did not close on Escape"
        page.screenshot(path=os.path.join(QA_DIR, "desktop-theater.png"), full_page=False)

        # Switch to Comments tab & verify top YouTube comments (or empty state)
        page.click(".s-tab[data-stab='comments']")
        page.wait_for_timeout(150)
        page.screenshot(path=os.path.join(QA_DIR, "desktop-comments.png"), full_page=False)

        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('theaterModal').hidden === true")
        assert page.text_content("#historyCount").strip() == "1"
        assert page.text_content("#clipsCount").strip() == "1", "Clips count did not update"
        assert page.evaluate("() => window.location.pathname") == "/", "URL did not reset on close"

        # Clips History view check
        page.click(".lib-tab[data-view='clips']")
        page.wait_for_selector("#clipsView:not([hidden])")
        assert page.locator("#clipsView .clip-card").count() == 1, "Clip card missing in Clips tab"

        # Direct per-video URL deep-link check + progress preservation on click-out
        origin = page.evaluate("() => window.location.origin")
        page.goto(f"{origin}/13-the-assyrians-empire-of-iron?t=45", wait_until="domcontentloaded")
        page.wait_for_selector("#theaterModal:not([hidden])")
        assert "Assyrians" in page.text_content("#theaterTitle"), "Deep-link slug did not open theater"
        page.keyboard.press("5")
        page.click("#theaterModal", position={"x": 5, "y": 5})
        page.wait_for_function("() => document.getElementById('theaterModal').hidden === true")
        assert page.locator("#continueSection:not([hidden])").count() == 1, "Continue Watching did not appear after click-out"
        page.locator("#continueRail .doc-card").first.click()
        page.wait_for_selector("#theaterModal:not([hidden])")
        page.click("#theaterNextBtn")
        assert page.evaluate("() => window.location.pathname") != "/13-the-assyrians-empire-of-iron", "Next button did not step"
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('theaterModal').hidden === true")

        # Desktop World Timeline tab check
        page.click(".lib-tab[data-view='timeline']")
        page.wait_for_selector("#worldTimelineView:not([hidden])")
        page.wait_for_timeout(300)
        tl_stats = page.evaluate("""() => ({
            branches: document.querySelectorAll('#worldTimelineView .era-branch').length,
            cards: document.querySelectorAll('#worldTimelineView .branch-card').length,
            overflow: document.documentElement.scrollWidth > window.innerWidth
        })""")
        print("TIMELINE_STATS:", json.dumps(tl_stats))
        assert tl_stats["branches"] == 7, f"Expected 7 era branches, got {tl_stats['branches']}"
        assert tl_stats["cards"] == doc_count, f"Expected {doc_count} timeline cards, got {tl_stats['cards']}"
        assert not tl_stats["overflow"], "Desktop timeline overflow"
        page.screenshot(path=os.path.join(QA_DIR, "desktop-timeline.png"), full_page=True)

        # Clicking a branched video in World Timeline opens Theater
        page.click("#worldTimelineView .branch-card:first-child .doc-thumb")
        page.wait_for_selector("#theaterModal:not([hidden])")
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('theaterModal').hidden === true")

        # Test Add Any YouTube Link modal
        page.click("#openCustomYtBtn")
        page.wait_for_selector("#customYtModal:not([hidden])")
        page.fill("#ytLinkInput", "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
        page.click("#ytLinkForm button[type='submit']")
        page.wait_for_selector("#theaterModal:not([hidden])")
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('theaterModal').hidden === true")

        # Mobile 390x844
        m_ctx = browser.new_context(viewport={"width": 390, "height": 844})
        m_page = m_ctx.new_page()
        m_page.on("pageerror", lambda e: errors.append(f"mobile pageerror: {e}"))
        m_page.goto("http://127.0.0.1:4175/", wait_until="networkidle")
        m_page.wait_for_selector("#catalogGrid .doc-card")
        m_page.wait_for_timeout(700)

        m_stats = m_page.evaluate("""() => {
            const imgs = [...document.querySelectorAll('img')];
            const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
            const searchFont = parseFloat(getComputedStyle(document.getElementById('searchInput')).fontSize);
            return {
                overflow: document.documentElement.scrollWidth > window.innerWidth,
                cards: document.querySelectorAll('#catalogGrid .doc-card').length,
                topRail: document.querySelectorAll('#topRatedRail .doc-card').length,
                searchFont,
                broken
            };
        }""")
        print("MOBILE_STATS:", json.dumps(m_stats))
        assert not m_stats["overflow"], "Mobile horizontal overflow"
        assert m_stats["searchFont"] >= 16, f"Mobile search font < 16px: {m_stats['searchFont']}"
        assert len(m_stats["broken"]) == 0, f"Mobile broken images: {m_stats['broken']}"
        m_page.screenshot(path=os.path.join(QA_DIR, "mobile-390.png"), full_page=True)

        # Mobile Topic dropdown bounds check (right-aligned, no offscreen clip)
        m_page.click("#categoryDropdown .c-select-trigger")
        m_page.wait_for_selector("#categoryDropdown .c-select-menu:not([hidden])")
        dd_box = m_page.locator("#categoryDropdown .c-select-menu").bounding_box()
        assert dd_box and dd_box["x"] >= 0 and (dd_box["x"] + dd_box["width"]) <= 390, f"Mobile dropdown clipped: {dd_box}"
        m_page.screenshot(path=os.path.join(QA_DIR, "mobile-dropdown.png"), full_page=False)
        m_page.keyboard.press("Escape")

        # Mobile Watch Theater check
        m_page.click("#catalogGrid .doc-card:first-child .doc-thumb")
        m_page.wait_for_selector("#theaterModal:not([hidden])")
        m_page.wait_for_timeout(600)
        m_theater_overflow = m_page.evaluate("""() => {
            const shell = document.querySelector('.theater-shell');
            const rect = shell.getBoundingClientRect();
            return document.documentElement.scrollWidth > window.innerWidth || rect.width > 390.5 || shell.scrollWidth > 390.5;
        }""")
        assert not m_theater_overflow, "Mobile theater horizontal overflow"
        m_page.screenshot(path=os.path.join(QA_DIR, "mobile-theater.png"), full_page=False)

        # Mobile World Timeline tab check
        m_page.keyboard.press("Escape")
        m_page.wait_for_function("() => document.getElementById('theaterModal').hidden === true")
        m_page.click(".lib-tab[data-view='timeline']")
        m_page.wait_for_selector("#worldTimelineView:not([hidden])")
        m_page.wait_for_timeout(300)
        m_tl_overflow = m_page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
        assert not m_tl_overflow, "Mobile timeline horizontal overflow"
        m_page.screenshot(path=os.path.join(QA_DIR, "mobile-timeline.png"), full_page=False)

        browser.close()
finally:
    srv.terminate()
    srv.wait(timeout=5)

assert len(errors) == 0, f"Console/Page errors: {errors}"
print("ALL_CHECKS_PASSED")
