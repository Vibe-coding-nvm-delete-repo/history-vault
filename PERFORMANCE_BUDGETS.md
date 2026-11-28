# History Vault — Performance Minimums & Architecture Rules

1. **Modularity & File Size:** Every source file (`index.html`, `css/*.css`, `js/*.js`, `verify.py`) must remain **under 500 lines**.
2. **Cyclomatic Complexity:** Every JavaScript function must have cyclomatic complexity **`<= 10`**.
3. **Zero GPU Blur Bottlenecks:** **0 `backdrop-filter` rules** in `css/*.css` to guarantee 60fps hardware video playback.
4. **GPU-Only Progress & Compositor Isolation:** Progress bars animate via `transform: scaleX()` (`will-change: transform`), and `body.theater-open` hides background layers while playing video.
5. **Action Latency Minimums:**
   - Instant controls (`play/pause`, `speed`, `seek`, `dropdown_open`, `search`, `bookmark`, `cinema`): **`< 15ms`**
   - Full-catalog operations (`tab_switch`, `clear_filters`, `open_theater`): **`< 55ms`**
   - Pre-warmed `youtube-nocookie.com` player + `120ms` hover-cueing (`cueVideoById`).
