/* Dashboard framework demo. Plain script (no modules) so it also works from file://.
   Sections: themes · demo data · hero art · tiles · chart · render. */
(function () {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const root = document.documentElement;

  // ------------------------------------------------------------------ themes
  const THEMES = [
    { id: "8bit", label: "8-bit" },
    { id: "90s", label: "90s" },
    { id: "cyberpunk", label: "Cyberpunk" },
    { id: "fallout", label: "Fallout" },
    { id: "win95", label: "Windows 95" },
    { id: "winxp", label: "Windows XP" },
  ];
  const params = new URLSearchParams(location.search);
  const stored = (() => { try { return localStorage.getItem("dash-theme"); } catch (e) { return null; } })();
  let theme = [params.get("theme"), stored].find((t) => THEMES.some((x) => x.id === t)) || "8bit";
  let state = ["stale", "offline"].includes(params.get("state")) ? params.get("state") : "fresh";

  const themeBar = byId("themes");
  THEMES.forEach(({ id, label }) => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.theme = id; b.textContent = label;
    b.addEventListener("click", () => setTheme(id));
    themeBar.append(b);
  });

  function setTheme(id) {
    theme = id;
    root.dataset.theme = id;
    try { localStorage.setItem("dash-theme", id); } catch (e) { /* private mode */ }
    themeBar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.theme === id));
    byId("theme-name").textContent = THEMES.find((t) => t.id === id).label;
    document.title = "Dashboard Framework | " + THEMES.find((t) => t.id === id).label;
    paintHero();
    render();
  }

  // Read a design token from the active theme.
  const token = (name, el) => getComputedStyle(el || root).getPropertyValue(name).trim();

  // --------------------------------------------------------------- demo data
  const sensors = [
    { name: "Smoke / Gas", model: "MQ-2", base: 345 }, { name: "Alcohol", model: "MQ-3", base: 522 },
    { name: "Methane", model: "MQ-4", base: 481 }, { name: "LPG", model: "MQ-6", base: 368 },
    { name: "Air Quality", model: "MQ-135", base: 512 }, { name: "Carbon Monoxide", model: "MQ-7", base: 245 },
    { name: "Hydrogen", model: "MQ-8", base: 399 }, { name: "Ammonia", model: "MQ-137", base: 441 },
  ];
  const minute = 60000;
  const staleAfterMs = 180000;
  function sampleReadings(period) {
    const end = Math.floor(Date.now() / minute) * minute;
    const windowMinutes = parseInt(period, 10) * 60;
    const age = state === "stale" ? 12 : 0;
    const history = [];
    for (let offset = windowMinutes; offset >= age; offset--) {
      if (offset >= 36 && offset <= 42) continue; // deliberate gap in the log
      const row = { collected_at: new Date(end - offset * minute).toISOString() };
      sensors.forEach((s, i) => {
        row["s" + i] = Math.round(s.base + 16 * Math.sin(offset / 16 + i) + 5 * Math.cos(offset / 4 + i));
      });
      history.push(row);
    }
    return { now: new Date(end).toISOString(), since: new Date(end - windowMinutes * minute).toISOString(),
             latest: history.length ? history[history.length - 1] : null, history };
  }

  let selected = 0;
  let period = "6h";
  let data = sampleReadings(period);

  // --------------------------------------------------------------- hero art
  // 176x68 pixel canvas, one painter per theme.
  function paintHero() {
    const cv = byId("landscape");
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 176, 68);
    const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    const disc = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); box(cx - w, cy + y, w * 2 + 1, 1, c); } };
    ({ "8bit": art8bit, "90s": art90s, cyberpunk: artCyber, fallout: artFallout, win95: art95, winxp: artXP }[theme])(box, disc, ctx);
  }

  function art8bit(box) {
    ["#171730", "#1c193b", "#241d46", "#2b2252", "#35285d"].forEach((c, i) => box(0, 9 + i * 9, 176, 9, c));
    for (let i = 0; i < 45; i++) { const x = (i * 53 + 39) % 174, y = (i * 17 + 7) % 42 + 3; if (x > 27 || i % 5 === 0) box(x, y, 1, 1, i % 6 === 0 ? "#a19cd3" : "#55517f"); }
    [[137, 7, 10, 2], [134, 9, 16, 3], [132, 12, 20, 10], [134, 22, 16, 3], [137, 25, 10, 2]].forEach(([x, y, w, h]) => box(x, y, w, h, "#ffd7a4"));
    box(139, 11, 4, 2, "#e9a78e"); box(145, 18, 4, 3, "#e9a78e"); box(134, 18, 3, 2, "#e9a78e");
    [12, 20, 21, 27, 29, 23, 20, 17, 22, 25, 21, 19, 25, 31, 26, 24, 27, 20, 15, 15, 12, 10].forEach((h, i) => box(i * 8, 59 - h, 8, h, "#29234c"));
    [4, 5, 8, 8, 13, 10, 7, 8, 11, 14, 16, 19, 15, 12, 9, 8, 9, 13, 14, 10, 9, 7].forEach((h, i) => box(i * 8, 63 - h, 8, h + 5, "#202040"));
    box(0, 61, 176, 7, "#1b2035");
    box(112, 24, 3, 35, "#9de1e4"); box(115, 25, 1, 34, "#4b8299");              // mast
    [29, 39, 49].forEach((y) => { box(110, y, 8, 2, "#b6d1ed"); box(111, y + 3, 1, 6, "#707aad"); box(116, y + 3, 1, 6, "#707aad"); });
    box(111, 17, 5, 3, "#ff9d96"); box(113, 20, 1, 5, "#f0c9ba");
    box(120, 47, 28, 13, "#544d85"); box(123, 43, 22, 2, "#b69fdc"); box(120, 45, 28, 2, "#9383c4"); // hut
    box(124, 51, 11, 5, "#ffcc7d"); box(141, 50, 5, 9, "#3c366a");
  }

  // Amiga "Boing ball" bouncing over a perspective grid, Blockbuster blue sky.
  function art90s(box, disc) {
    for (let y = 0; y < 68; y++) box(0, y, 176, 1, y < 40 ? (y % 6 < 3 ? "#0033a0" : "#00399f") : "#2a1a6e");
    for (let y = 40; y < 68; y += 4) box(0, y, 176, 1, "#9a4dff");               // floor rows
    for (let i = -10; i <= 10; i++) for (let y = 40; y < 68; y++) box(88 + i * (4 + (y - 40) * 1.1) - 0, y, 1, 1, "#9a4dff"); // converging columns
    box(88, 56, 56, 5, "#150a3a"); box(94, 54, 44, 2, "#150a3a");                // ball shadow
    const cx = 120, cy = 30, r = 22, tilt = 0.4;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const nx = x / r, ny = y / r, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      const rx = nx * Math.cos(tilt) - ny * Math.sin(tilt), ry = nx * Math.sin(tilt) + ny * Math.cos(tilt);
      const lon = Math.atan2(rx, nz), lat = Math.asin(ry);
      const check = (Math.floor(lon / (Math.PI / 4)) + Math.floor(lat / (Math.PI / 4)) + 16) % 2;
      const shade = nx > 0.45 && d > 0.35;
      box(cx + x, cy + y, 1, 1, check ? (shade ? "#b0102f" : "#ff2a4d") : (shade ? "#b9b9d0" : "#ffffff"));
    }
    box(0, 0, 176, 2, "#ffd500");                                                 // ticket-stub yellow top edge
  }

  function artCyber(box, disc, ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 68);
    g.addColorStop(0, "#07040f"); g.addColorStop(0.55, "#2a0a4a"); g.addColorStop(1, "#7a1456");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 176, 68);
    for (let i = 0; i < 40; i++) box((i * 47 + 11) % 176, (i * 13 + 3) % 30, 1, 1, i % 4 ? "#55427f" : "#c9a8ff");
    disc(124, 36, 20, "#ff2a6d");                                               // sun
    for (let y = 30; y <= 56; y += 3) box(100, y + 6, 50, (y - 30) / 8 + 1, "#2a0a4a"); // sun slits
    const heights = [26, 38, 22, 44, 30, 52, 34, 28, 48, 36, 24, 42, 30, 50, 26, 38, 32, 22, 40, 28, 34, 24];
    heights.forEach((h, i) => {
      const x = i * 8, y = 64 - h;
      box(x, y, 7, h, "#0a0618"); box(x, y, 7, 1, "#25305a");
      for (let wy = y + 3; wy < 62; wy += 4) for (let wx = x + 1; wx < x + 6; wx += 2) {
        const k = (wx * 7 + wy * 13 + i) % 9;
        if (k < 3) box(wx, wy, 1, 2, k === 0 ? "#ff2a6d" : k === 1 ? "#00f0ff" : "#f5e642");
      }
    });
    box(0, 64, 176, 4, "#05030a"); box(0, 64, 176, 1, "#00f0ff");
    box(60, 14, 2, 2, "#fff"); box(30, 20, 40, 1, "#00f0ff22");                   // hover-car streak
  }

  // Vault-Tec-style starburst with an atom, in phosphor green.
  function artFallout(box, disc, ctx) {
    box(0, 0, 176, 68, "#041008");
    const cx = 128, cy = 40;
    for (let i = 0; i < 24; i++) {
      const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 0.5) / 24) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? "#0a2a14" : "#0e3a1c";
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * 200, cy + Math.sin(a0) * 200); ctx.lineTo(cx + Math.cos(a1) * 200, cy + Math.sin(a1) * 200); ctx.fill();
    }
    disc(cx, cy, 25, "#041008"); disc(cx, cy, 23, "#0b2f17");
    for (let o = 0; o < 3; o++) {                                                // electron orbits
      const rot = (o * Math.PI) / 3;
      for (let t = 0; t < 360; t += 3) {
        const a = (t * Math.PI) / 180, ex = 21 * Math.cos(a), ey = 8 * Math.sin(a);
        box(cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot), 1, 1, "#3dff7c");
      }
    }
    disc(cx, cy, 3, "#b6ffcf");
    [[cx + 16, cy - 12], [cx - 18, cy + 6], [cx + 3, cy + 19]].forEach(([x, y]) => disc(x, y, 2, "#3dff7c"));
    for (let y = 0; y < 68; y += 2) box(0, y, 176, 1, "#00000030");
  }

  function cloud(box, disc, x, y, s, c) { disc(x, y, 5 * s, c); disc(x + 6 * s, y - 2 * s, 6 * s, c); disc(x + 13 * s, y, 5 * s, c); box(x, y, 13 * s, 5 * s, c); }

  function art95(box, disc) {
    for (let y = 0; y < 68; y++) box(0, y, 176, 1, y % 2 ? "#2d5da8" : "#3a6ea5");
    cloud(box, disc, 84, 14, 1.2, "#e8f0ff"); cloud(box, disc, 128, 8, 1.1, "#d4e2fa"); cloud(box, disc, 120, 34, 1.5, "#e8f0ff"); cloud(box, disc, 78, 42, 1, "#c4d6f4");
    box(0, 60, 176, 8, "#008080");
  }

  function artXP(box, disc, ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 50); g.addColorStop(0, "#1c5fd6"); g.addColorStop(1, "#9cc8f7");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 176, 68);
    cloud(box, disc, 90, 12, 1.2, "#ffffffee"); cloud(box, disc, 134, 8, 1.0, "#ffffffdd"); cloud(box, disc, 124, 26, 1.4, "#ffffffee");
    for (let x = 0; x < 176; x++) {                                              // Bliss-style rolling hill
      const top = Math.round(46 - 14 * Math.exp(-Math.pow((x - 40) / 70, 2)) + 5 * Math.sin(x / 22));
      for (let y = top; y < 68; y++) box(x, y, 1, 1, y - top < 3 ? "#8fd45a" : y - top < 14 ? "#55b02c" : "#3a8f1c");
    }
  }

  // ------------------------------------------------------------------ tiles
  const buttons = sensors.map(({ name, model }, index) => {
    const button = document.createElement("button");
    button.className = "channel"; button.type = "button";
    button.style.setProperty("--accent", "var(--c" + index + ")");
    const pin = document.createElement("span"); pin.className = "pin"; pin.textContent = "A" + index + " / S" + index + " · " + model;
    const sensor = document.createElement("span"); sensor.className = "name"; sensor.textContent = name;
    const value = document.createElement("span"); value.className = "value";
    const meter = document.createElement("progress"); meter.className = "meter"; meter.max = 1023; meter.value = 0; meter.setAttribute("aria-hidden", "true");
    button.append(pin, sensor, value, meter);
    button.addEventListener("click", () => { selected = index; render(); });
    byId("channels").append(button);
    return { button, value, meter };
  });

  // ------------------------------------------------------------------ chart
  const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
  const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" });

  function drawChart(series, start, end) {
    const canvas = byId("plot");
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);

    const color = token("--accent", buttons[selected].button);
    const grid = token("--grid"), muted = token("--muted"), plotBg = token("--plot-bg");
    const step = token("--line") === "step", glow = parseFloat(token("--glow")) || 0;

    ctx.fillStyle = plotBg; ctx.fillRect(0, 0, width, height);
    ctx.font = '13px "Courier New", monospace';
    const left = 54, right = width - 14, top = 17, bottom = height - 32;
    const values = series.map((p) => p.value);
    const low = values.length ? Math.min(...values) : 0, high = values.length ? Math.max(...values) : 1023;
    const spread = high - low;
    const stepSize = spread < 16 ? 4 : spread < 40 ? 10 : spread < 100 ? 25 : spread < 400 ? 100 : 256;
    const min = Math.max(0, Math.floor((low - (spread === 0 ? stepSize : 0)) / stepSize) * stepSize);
    const max = Math.ceil((high + (spread === 0 ? stepSize : 0)) / stepSize) * stepSize;
    const y = (v) => bottom - (v - min) * (bottom - top) / (max - min);
    const x = (t) => left + (t - start) * (right - left) / Math.max(end - start, 1);

    ctx.fillStyle = muted; ctx.strokeStyle = grid; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (let v = min; v <= max; v += stepSize) {
      const ly = Math.round(y(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(left, ly); ctx.lineTo(right, ly); ctx.stroke();
      ctx.fillText(v, left - 8, ly);
    }
    const columns = width < 420 ? 2 : 4;
    ctx.textBaseline = "top";
    for (let i = 0; i <= columns; i++) {
      const t = start + (end - start) * i / columns, lx = Math.round(x(t)) + 0.5;
      ctx.beginPath(); ctx.moveTo(lx, top); ctx.lineTo(lx, bottom); ctx.stroke();
      ctx.textAlign = i === 0 ? "left" : i === columns ? "right" : "center";
      ctx.fillText(clock.format(t), lx, bottom + 9);
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(left - 1, top - 2, right - left + 3, bottom - top + 4); ctx.clip();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
    ctx.beginPath();
    let prev;
    for (const p of series) {
      const px = Math.round(x(p.time)), py = Math.round(y(p.value));
      if (!prev || p.time - prev.time >= staleAfterMs) { ctx.moveTo(px, py); ctx.fillRect(px - 1, py - 1, 3, 3); }
      else { if (step) ctx.lineTo(px, Math.round(y(prev.value))); ctx.lineTo(px, py); } // gaps break the trace
      prev = p;
    }
    ctx.stroke();
    if (prev) ctx.fillRect(Math.round(x(prev.time)) - 2, Math.round(y(prev.value)) - 2, 5, 5);
    ctx.restore();
  }

  // ----------------------------------------------------------------- render
  function render() {
    const unavailable = state === "offline";
    const latest = unavailable ? null : data.latest;
    const status = byId("connection");
    let st = "waiting", label = "NO READINGS";
    if (unavailable) { st = "offline"; label = "DATA OFFLINE"; }
    else if (latest) {
      st = Date.parse(data.now) - Date.parse(latest.collected_at) >= staleAfterMs ? "stale" : "live";
      label = st === "live" ? "CURRENT SAMPLE" : "STALE DATA";
    }
    if (status.textContent !== label) status.textContent = label;
    status.dataset.state = st;
    byId("updated").textContent = latest ? "Last sample · " + dateTime.format(Date.parse(latest.collected_at)) : "Last sample · —";

    buttons.forEach(({ button, value, meter }, i) => {
      const reading = latest ? latest["s" + i] : undefined;
      button.setAttribute("aria-pressed", selected === i);
      value.textContent = reading === undefined ? "–" : reading;   // dashes, never fabricated zeros
      meter.value = reading === undefined ? 0 : reading;
    });

    const { name, model } = sensors[selected];
    byId("history-pin").textContent = "A" + selected + " / S" + selected + " · " + model;
    byId("history-title").textContent = name.toUpperCase() + " HISTORY";
    const history = unavailable ? [] : data.history;
    const series = history.map((r) => ({ time: Date.parse(r.collected_at), value: r["s" + selected] }))
      .filter((p) => Number.isFinite(p.time) && Number.isFinite(p.value));
    const empty = byId("empty");
    empty.hidden = series.length > 0;
    empty.textContent = unavailable ? "Collector data unavailable" : "No readings in this window";
    const vals = series.map((p) => p.value), n = vals.length;
    const lo = n ? Math.min(...vals) : "–", hi = n ? Math.max(...vals) : "–";
    const avg = n ? (vals.reduce((a, b) => a + b, 0) / n).toFixed(1) : "–";
    byId("low").textContent = lo; byId("high").textContent = hi; byId("average").textContent = avg;
    byId("sample-count").textContent = n ? n + (n === 1 ? " sample" : " samples") : "";
    byId("plot").setAttribute("aria-label", n ? name + " history, " + n + " samples, low " + lo + ", high " + hi + ", average " + avg : name + " history, no readings");
    const end = Date.parse(data.now), start = Date.parse(data.since);
    drawChart(series, start, end);
  }

  byId("periods").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-window]");
    if (!b || b.dataset.window === period) return;
    period = b.dataset.window;
    byId("periods").querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    data = sampleReadings(period);
    render();
  });
  byId("states").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-state]");
    if (!b) return;
    state = b.dataset.state;
    byId("states").querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    data = sampleReadings(period);
    render();
  });
  byId("states").querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o.dataset.state === state));
  data = sampleReadings(period);

  new ResizeObserver(render).observe(byId("plot"));
  setTheme(theme);
})();
