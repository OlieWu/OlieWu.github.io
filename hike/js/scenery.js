/* Everything drawn in the pixel world: sky, mountain, places, flowers, cows, hiker. */
window.Scenery = (() => {
  const { floor, round, sin, cos, min, max, abs, PI } = Math;
  const GAP = 640, FLAT = 135, RISE = 150, LAST = HIKE.stages.length - 1;
  const stageX = i => i * GAP;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); };
  const height = x => {
    if (x > stageX(LAST) + 120) return LAST * RISE - (x - stageX(LAST) - 120) * 1.3; // far side of the peak
    const i = clamp(floor(x / GAP), 0, LAST - 1);
    return (i + smooth(FLAT, GAP - FLAT, x - i * GAP)) * RISE + sin(x * .05) * 1.5 * smooth(FLAT, FLAT + 40, abs(((x + GAP / 2) % GAP + GAP) % GAP - GAP / 2));
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const cache = {};
  // Colour along the journey: keys has one colour per stage.
  function ramp(keys, p) {
    p = round(clamp(p, 0, keys.length - 1) * 24) / 24;
    const id = keys[0] + keys[2] + keys[5] + p;
    if (cache[id]) return cache[id];
    const i = min(keys.length - 2, floor(p)), a = rgb(keys[i]), b = rgb(keys[i + 1]);
    return cache[id] = `rgb(${a.map((v, k) => round(v + (b[k] - v) * (p - i)))})`;
  }
  const mixHex = (a, b, t) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, k) => round(v + (b[k] - v) * t))})`; };
  // The journey has 6 colour keys, however many stops the config has.
  const prog = x => clamp(x / stageX(LAST)) * 5;
  const SKY_T = ["#62aee4", "#4fa8e2", "#5b78bd", "#130e30", "#2c2a60", "#7c9be0"];
  const SKY_B = ["#ffe9c4", "#ffdce0", "#ffbe78", "#4b2a68", "#ee9a8c", "#ffc3a4"];
  const SNOW = ["#f4f6fc", "#f7f6fc", "#f3d9d4", "#5b4e86", "#c9a3b8", "#fff4f0"];
  const FAR = ["#9cc3dc", "#a9c4de", "#a9839f", "#241a48", "#6b4f7f", "#a5a3cf"];
  const MID = ["#7fae9f", "#86b69c", "#7c7cab", "#1d163d", "#4f416f", "#8390c4"];
  const GRASS = ["#7cb54e", "#8cc262", "#7db356", "#6da35c", "#93a26c", "#f4f8ff"];
  const GRASS_D = ["#5d9640", "#6aa34b", "#5f9643", "#4f8148", "#717f55", "#cddcf2"];
  const DIRT = ["#8a5f3f", "#8d6245", "#865a42", "#76586a", "#75697a", "#8e96b4"];
  const PATH = ["#d9b27c", "#e0bb88", "#dcae78", "#b99a86", "#c4b19c", "#dfe6f5"];

  let g, W, H, GY, camX, camH, T;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(round(x), round(y), round(w), round(h)); };
  const sx = x => round(x - camX + W / 2), sy = h => round(GY + camH - h);

  const FONT = {};
  Object.assign(FONT, { A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
    F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", L: "100100100100111", N: "110101101101101",
    O: "010101101101010", P: "110101110100100", Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
    U: "101101101101111", V: "101101101101010", Y: "101101010010010", K: "101101110101101", M: "101111111101101", W: "101101111111101" });
  function text(s, x, y, c, k = 1) {
    [...s].forEach((ch, i) => { const f = FONT[ch]; if (f) for (let q = 0; q < 15; q++) if (f[q] === "1") R(x + (i * 4 + q % 3) * k, y + floor(q / 3) * k, k, k, c); });
  }
  function map(rows, pal, x, y) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) R(x + i, y + j, 1, 1, pal[ch]); })); }

  /* ---------- sky and distance ---------- */
  function sky(p) {
    const t = ramp(SKY_T, p).match(/\d+/g).map(Number), b = ramp(SKY_B, p).match(/\d+/g).map(Number), n = 14, hz = GY + 10;
    for (let i = 0; i < n; i++) R(0, floor(hz * i / n), W, floor(hz / n) + 2, `rgb(${t.map((v, k) => round(v + (b[k] - v) * (i / (n - 1)) ** 1.2))})`);
    R(0, hz, W, H, ramp(SKY_B, p));
    const night = smooth(2.3, 2.8, p) * (1 - smooth(3.9, 4.8, p));
    if (night > 0) for (let i = 0; i < 90; i++) {
      g.globalAlpha = night * (.4 + .6 * abs(sin(T * .001 + i * 7)));
      R(hash(i) * W, hash(i + 200) * GY * .8, i % 9 ? 1 : 2, i % 9 ? 1 : 2, "#fff3dc");
    }
    g.globalAlpha = 1;
    if (p < 2.6) disc(W * .92, GY * .3 + p * p * 12, 11, "#fff4c0", "#ffe08a");
    if (night > 0) { g.globalAlpha = night; disc(W * .2, GY * .3, 10, "#fff6dc", "#e9dcc4"); R(W * .2 - 4, GY * .3 - 3, 3, 2, "#dccbb4"); R(W * .2 + 2, GY * .3 + 2, 2, 2, "#dccbb4"); g.globalAlpha = 1; }
    if (p > 4.2) disc(W * .66, GY - 4 - (p - 4.2) * 60, 24, "#fff8d8", "#ffdf8c");
    for (let i = 0; i < 6; i++) { // clouds
      const x = ((hash(i + 5) * (W + 120) + T * .003 * (1 + i % 3) - camX * .08) % (W + 120) + W + 120) % (W + 120) - 60, y = 26 + hash(i + 9) * GY * .4;
      g.globalAlpha = .75 - night * .55; const c = "#fff8f0";
      R(x, y, 34, 4, c); R(x + 5, y - 3, 20, 3, c); R(x + 11, y - 6, 9, 3, c); g.globalAlpha = 1;
    }
    if (p < 4.4) { // the mountain we're climbing
      const px = round(W * .7 - camX * .02), top = GY - 112 + p * 20, c = ramp(["#86aecb", "#93b0cf", "#94708f", "#2f2458", "#5d4676", "#8f8fc0"], p), snow = ramp(SNOW, p);
      for (let y = 0; top + y < GY; y++) {
        const l = y * .8 + hash(floor(y / 3)) * 5, r = y * .95 + hash(floor(y / 4) + 40) * 6;
        R(px - l, top + y, l + r + 2, 1, y < 24 ? snow : c);
        if (y >= 24 && y < 38) for (let d = -floor(l); d < r; d++) if (24 + hash(floor(d / 3) + 60) * 14 > y) R(px + d, top + y, 1, 1, snow);
        if (y > 5) R(px + y * .18, top + y, r - y * .18, 1, "rgba(40,30,90,.13)");
      }
      R(px, top - 9, 1, 9, "#5a3a4a"); R(px + 1, top - 9, 6, 4, "#e8487f");
    }
    ridge(.06, 62 - p * 5, 40, 71, ramp(FAR, p), p); ridge(.16, 34 - p * 3, 26, 43, ramp(MID, p), p);
    if (p > 3.6) for (let k = 0; k < 3; k++) { // sea of clouds below the peak
      g.globalAlpha = smooth(3.8, 4.9, p) * .8;
      for (let x = 0; x < W; x += 2) R(x, GY - 26 + k * 12 - abs(sin((x + k * 40 + T * .002 * (k + 1)) * .07)) * 9 + sin(x * .02 + k) * 4, 2, 70, ["#ffe3d6", "#fff0e6", "#ffffff"][k]);
      g.globalAlpha = 1;
    }
  }
  function disc(x, y, r, c, rim) { for (let j = -r; j <= r; j++) { const w = floor(Math.sqrt(r * r - j * j + r * .6)); R(x - w, y + j, w * 2, 1, rim); if (abs(j) < r - 1) R(x - w + 2, y + j, max(0, w * 2 - 4), 1, c); } }
  function ridge(par, base, amp, freq, c, p) {
    for (let x = 0; x < W; x += 2) {
      const u = (x + camX * par) / freq, i = floor(u), f = u - i, a = hash(i), b = hash(i + 1);
      const h = base + (a + (b - a) * f) * amp + sin((x + camX * par) * .21) * 2;
      R(x, GY - h, 2, H, c);
      if (amp > 30 && h > base + amp * .78) R(x, GY - h, 2, (h - base - amp * .78) * .8 + 1, ramp(SNOW, p));
    }
  }

  /* ---------- city backdrops (drawn with slower parallax) ---------- */
  function skyline(x, y, seed, c, lights, n) {
    for (let i = 0; i < n; i++) {
      const w = 12 + floor(hash(seed + i) * 10), h = 26 + floor(hash(seed + i * 3) * 44), bx = x + (i - n / 2) * 17;
      R(bx, y - h, w, h + 90, c[i % c.length]);
      for (let a = 2; a < w - 2; a += 3) for (let b = 4; b < h; b += 5) if (hash(seed + i * 31 + a * 7 + b) > .5) R(bx + a, y - h + b, 1, 2, lights);
    }
  }
  const BACK = {
    newyork(x, y) {
      skyline(x, y, 3, ["#8a5f7a", "#74506f", "#9a6d80"], "#ffdf9a", 19);
      const e = x - 34; // Empire State
      R(e - 11, y - 62, 22, 150, "#b98a86"); R(e - 8, y - 86, 16, 24, "#c79a90"); R(e - 5, y - 96, 10, 10, "#b98a86"); R(e - 2, y - 104, 4, 8, "#d9b0a0"); R(e, y - 116, 1, 12, "#f4d8c0");
      for (let b = 0; b < 16; b++) for (let a = -7; a < 8; a += 3) R(e + a, y - 83 + b * 5, 1, 3, hash(a + b * 9) > .4 ? "#ffe9a8" : "#85606c");
      const k = x + 66; // Chrysler
      R(k - 8, y - 66, 16, 150, "#a08a9c"); R(k - 6, y - 74, 12, 8, "#d8d0dc"); R(k - 4, y - 81, 8, 7, "#e8e2ea"); R(k - 2, y - 88, 4, 7, "#d8d0dc"); R(k, y - 100, 1, 12, "#fff");
      for (let i = 0; i < 3; i++) R(k - 4 + i, y - 71 - i * 6, 8 - i * 2, 1, "#8e7a8c");
      for (let b = 0; b < 12; b++) for (let a = -6; a < 7; a += 3) R(k + a, y - 62 + b * 5, 1, 2, "#ffe9a8");
    },
    philly(x, y) {
      skyline(x, y, 40, ["#4a3a72", "#584583", "#403264"], "#ffd98a", 19);
      const c = x + 40; // City Hall
      R(c - 12, y - 58, 24, 140, "#9a86a8"); R(c - 9, y - 78, 18, 20, "#ab98b6"); disc(c, y - 69, 5, "#fff1b8", "#e0c890"); R(c - 6, y - 88, 12, 10, "#7d8fa4"); R(c - 3, y - 96, 6, 8, "#7d8fa4"); R(c - 1, y - 103, 3, 7, "#5f7086");
      for (let b = 0; b < 8; b++) for (let a = -9; a < 10; a += 4) R(c + a, y - 54 + b * 7, 2, 4, "#ffd98a");
    },
    sf(x, y) {
      R(x - 400, y - 26, 800, 120, "#5a6ea6"); // bay
      for (let i = 0; i < 60; i++) R(x - 300 + hash(i) * 600 + sin(T * .001 + i) * 3, y - 24 + hash(i + 80) * 40, 8, 1, i % 3 ? "#7f8fc4" : "#f0b0a4");
      for (let i = -300; i < 300; i += 2) { const h = 8 + 26 * max(0, sin(i * .012 + 2)) + 5 * sin(i * .05); R(x + i, y - 26 - h, 2, h, "#6e5a86"); }
      const O = "#d8492f", OD = "#a63324", A = x - 78, B = x + 78, top = y - 100;
      R(x - 330, y - 42, 660, 4, O); R(x - 330, y - 38, 660, 2, OD);
      for (const t of [A, B]) {
        for (const s of [-7, 4]) { R(t + s, top, 3, 100, O); R(t + s + 2, top, 1, 100, OD); }
        for (const b of [0, 17, 34]) R(t - 7, top + b, 14, 4, O);
        R(t - 10, y - 24, 20, 8, "#6d6070");
      }
      for (let i = -330; i <= 330; i++) {
        const u = abs(i) < 78 ? 54 * (1 - (i / 78) ** 2) : min(56, (abs(i) - 78) * .36);
        R(x + i, top + u, 1, 2, O); if (i % 6 === 0) R(x + i, top + u, 1, max(0, 58 - u), "#c0573f");
      }
      g.globalAlpha = .6; for (let i = 0; i < 9; i++) R(x - 260 + i * 60 + sin(T * .0003 + i) * 14, y - 34 + (i % 3) * 5, 70, 5, "#ffe0d8"); g.globalAlpha = 1;
    },
  };

  /* ---------- places ---------- */
  function sign(x, y, s, c = "#fff0cf") { const w = s.length * 4 + 5; R(x - 1, y - 18, 2, 18, "#5a3a2a"); R(x - w / 2 - 1, y - 23, w + 2, 11, "#5a3a2a"); R(x - w / 2, y - 22, w, 9, "#8d5c3a"); text(s, round(x - w / 2) + 3, y - 20, c); }
  // Pan-fried dumpling, drawn at half-size pixels for the pleats.
  const DUMPLING = ["...........................", "..........ooooooo..........", "........oowippwiioo........", "......oopwwippwiipwoo......", ".....owippwippwipwwiio.....", "....owwiipwiipwipwwippo....", "...oppwwisssssssssippwwo...", "..oiiipssiiiwwwwwwsswwiio..", "..owwsswiiiiwwwwwwwwssipo..", ".opwswwwiwwwwwwwwwwwwwspwo.", ".oiswwwwwwwwwwwwwwwwwwwswo.", "oiiggwwwwwwwwwwwwwwwwwggiio", "oosgggggggggggggggggggggsoo", "..oooogggggggggggggggoooo..", "......ooooooooooooooo......"];
  const DUMPLING_C = {"o": "#a9713c", "w": "#fff3d6", "i": "#fffdf2", "s": "#ecd0a0", "p": "#c99a60", "g": "#d99a48", "b": "#b8742c"};
  const dumpling = (x, y) => DUMPLING.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ".") { g.fillStyle = DUMPLING_C[ch]; g.fillRect(x + i / 2, y + j / 2, .5, .5); } }));
  const NEON = ["#ff2fd0", "#22f0ff", "#4dff5e", "#8a5cff", "#ff4a5a"];
  const PLACE = {
    annarbor(x, y) {
      const L = x - 88, w = 118; // apartments
      R(L, y - 66, w, 66, "#83bda8"); // Statue of Liberty green
      for (let j = 0; j < 66; j += 4) for (let i = (j / 4 % 2) * 4; i < w - 4; i += 8) R(L + i, y - 66 + j, 4, 1, "#6ea893");
      R(L - 3, y - 70, w + 6, 5, "#3f7668"); R(L - 3, y - 71, w + 6, 1, "#a9d6c4");
      for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) {
        const a = L + 7 + i * 19, b = y - 58 + f * 21; if (f === 2 && (i === 2 || i === 3)) continue;
        R(a - 1, b - 1, 11, 13, "#f1e2c8"); R(a, b, 9, 11, !(f === 1 && i > 3) && hash(f * 7 + i) > .45 ? "#ffe39a" : "#6f8fae"); R(a + 4, b, 1, 11, "#f1e2c8"); R(a, b + 5, 9, 1, "#f1e2c8");
      }
      R(L + 40, y - 24, 38, 24, "#efe0c6"); R(L + 44, y - 18, 30, 18, "#5d3a30"); R(L + 47, y - 16, 11, 16, "#9cc3d6"); R(L + 60, y - 16, 11, 16, "#9cc3d6"); R(L + 38, y - 26, 42, 3, "#3f7668");
      const B = L + 80; // second-floor balcony, with a plate of dumplings on the rail
      R(B, y - 26, 38, 3, "#3f7668"); R(B, y - 23, 38, 1, "#2c574c"); R(B, y - 35, 38, 2, "#2c574c"); for (let i = 0; i < 38; i += 4) R(B + i, y - 33, 2, 7, "#2c574c");
      R(B + 1, y - 37, 37, 1, "#ffffff"); R(B + 5, y - 36, 29, 1, "#c9d6e4");
      for (const [a, b] of [[8, -49], [18, -49], [3, -44.5], [13, -44.5], [23, -44.5]]) dumpling(B + a, y + b);
      for (let i = 0; i < 3; i++) { const k = (T * .008 + i * 5) % 14; g.globalAlpha = .7 * (1 - k / 14); R(B + 12 + i * 7 + sin(k * .5 + i), y - 51 - k, 1, 3, "#fff"); g.globalAlpha = 1; }
      R(L + 38, y - 38, 42, 10, "#2f4a3c"); text("ALGONQUIN", L + 41, y - 36, "#ffe39a");
      R(x + 84, y - 46, 1, 46, "#d8d8d8"); const f = round(sin(T * .004)); R(x + 85, y - 46 + f, 18, 12, "#1f3a6e"); map(["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#"], { "#": "#ffcb05" }, x + 92, y - 43 + f);
      sign(x + 62, y + 3, "ANN ARBOR"); tree(x - 104, y, 1, 2);
    },
    temple(x, y, st) {
      const c = x - 24; // three stone steps, pillars, two curved roofs
      R(c - 56, y - 4, 112, 5, "#b9ada6"); R(c - 51, y - 8, 102, 4, "#cfc4bb"); R(c - 46, y - 12, 92, 4, "#ddd3c8");
      R(c - 40, y - 42, 80, 30, "#8e2323"); R(c - 14, y - 38, 28, 26, "#3a1416");
      R(c - 5, y - 26, 10, 14, "#e0a83e"); R(c - 3, y - 31, 6, 6, "#f3cfa8"); R(c - 3, y - 27, 6, 5, "#fff"); R(c - 4, y - 33, 8, 2, "#b8232f"); // Yue Lao
      for (const p of [-42, -22, 16, 36]) { R(c + p, y - 44, 6, 32, "#cf3530"); R(c + p + 4, y - 44, 2, 32, "#a02424"); R(c + p - 1, y - 14, 8, 2, "#e0a83e"); }
      const roof = (cx, by, half, h) => { for (let j = 0; j < h; j++) { const w = half * (.42 + .58 * (j / h) ** 1.8); R(cx - w, by - h + j, w * 2, 1, j % 3 ? "#2f7a68" : "#25604f"); } for (let i = -half; i < half; i += 4) R(cx + i, by, 3, 2, "#e0a83e"); for (const s of [-1, 1]) { R(cx + s * half - 2, by - 3, 4, 3, "#2f7a68"); R(cx + s * (half + 2) - 1, by - 6, 3, 4, "#e0a83e"); } };
      roof(c, y - 44, 60, 15); R(c - 24, y - 68, 48, 12, "#a92b2b"); roof(c, y - 67, 38, 16);
      R(c - 12, y - 84, 24, 2, "#e0a83e"); R(c - 2, y - 89, 4, 5, "#e0a83e");
      R(c - 12, y - 58, 24, 14, "#e0a83e"); R(c - 11, y - 57, 22, 12, "#2a1238"); // plaque: 月老
      map([".#####.", ".#...#.", ".#####.", ".#...#.", ".#####.", ".#...#.", "#...##."], { "#": "#ffd76a" }, c - 9, y - 55);
      map(["...#..#..", ".#####...", "...#.#...", "#########", "...##..#.", "..#.###..", ".#..#....", "#...#####"], { "#": "#ffd76a" }, c + 1, y - 55);
      for (const p of [-50, 50]) { const s = round(sin(T * .0015 + p)); R(c + p, y - 42, 1, 5, "#5a2020"); R(c + p - 4 + s, y - 37, 9, 9, "#e8402f"); R(c + p - 2 + s, y - 37, 1, 9, "#ff8a5c"); R(c + p - 3 + s, y - 38, 7, 1, "#e0a83e"); R(c + p - 3 + s, y - 28, 7, 1, "#e0a83e"); R(c + p + s, y - 27, 1, 5, "#e8402f"); }
      R(c + 58, y - 9, 12, 7, "#7a6a50"); R(c + 60, y - 2, 2, 3, "#5d503c"); R(c + 66, y - 2, 2, 3, "#5d503c"); // incense
      for (let i = 0; i < 3; i++) { R(c + 61 + i * 3, y - 15, 1, 6, "#c0392b"); const k = (T * .012 + i * 9) % 26; g.globalAlpha = .5 * (1 - k / 26); R(c + 61 + i * 3 + sin(k * .4 + i) * 2, y - 17 - k, 2, 2, "#fff"); g.globalAlpha = 1; }
      const t = x + 84; // wishing tree with red cards
      R(t - 3, y - 34, 6, 35, "#6a4634"); for (const [a, b, w] of [[-20, -54, 40], [-26, -46, 52], [-14, -61, 28], [-20, -38, 40]]) R(t + a, y + b, w, 9, b < -50 ? "#ffc2d4" : "#f59cb8");
      for (let i = 0; i < 9; i++) { const a = -22 + i * 5.5, b = -33 + (i % 3) * 3; R(t + a, y + b, 1, 4, "#b8232f"); R(t + a - 1, y + b + 4, 3, 5, "#e23b3b"); }
      if (st.wish) { R(t - 9, y - 32, 1, 8, "#b8232f"); R(t - 12, y - 24, 7, 10, "#ffd76a"); R(t - 11, y - 23, 5, 8, "#fff0c0"); R(t - 10, y - 21, 3, 1, "#b8232f"); R(t - 10, y - 19, 3, 1, "#b8232f"); }
    },
    newyork(x, y) {
      sign(x - 74, y + 3, "NEW YORK");
      const a = x - 34; // taxi
      R(a - 18, y - 9, 36, 7, "#ffc21f"); R(a - 10, y - 16, 20, 7, "#ffc21f"); R(a - 8, y - 14, 7, 5, "#9fd0e4"); R(a + 1, y - 14, 7, 5, "#9fd0e4"); R(a - 3, y - 18, 6, 2, "#fff4c0");
      for (let i = -16; i < 16; i += 4) R(a + i, y - 6, 2, 2, "#2a2230"); for (const w of [-12, 8]) { R(a + w, y - 4, 6, 6, "#2a2230"); R(a + w + 2, y - 2, 2, 2, "#c9c9c9"); } R(a + 17, y - 8, 2, 2, "#fff8d0");
      R(x + 82, y - 34, 2, 35, "#3c4a44"); R(x + 79, y - 40, 8, 7, "#ffe9a8"); R(x + 78, y - 42, 10, 2, "#3c4a44");
    },
    philly(x, y) {
      const c = x - 50; // Independence Hall
      R(c - 46, y - 32, 92, 33, "#a9523f"); R(c - 48, y - 36, 96, 4, "#f0e6d6"); R(c - 40, y - 42, 80, 6, "#6b6a7c");
      for (let i = 0; i < 9; i++) { const a = c - 42 + i * 10; if (i === 4) { R(a - 1, y - 18, 7, 19, "#f0e6d6"); R(a, y - 16, 5, 17, "#4a3030"); } else for (const b of [-28, -14]) { R(a, y + b, 5, 9, "#f0e6d6"); R(a + 1, y + b + 1, 3, 7, "#ffdf8c"); } }
      R(c - 11, y - 64, 22, 28, "#b65c47"); R(c - 12, y - 66, 24, 3, "#f0e6d6"); disc(c, y - 53, 5, "#fff7da", "#f0e6d6"); R(c, y - 56, 1, 4, "#3a2238"); R(c, y - 53, 3, 1, "#3a2238");
      R(c - 8, y - 78, 16, 12, "#f0e6d6"); R(c - 4, y - 76, 8, 10, "#7a6a80"); R(c - 5, y - 87, 10, 9, "#e2d8ca"); R(c - 2, y - 95, 4, 8, "#cfc4b6"); R(c, y - 104, 1, 9, "#e0a83e");
      const l = x + 72; // LOVE
      R(l - 2, y - 5, 34, 6, "#8d8796"); const s = "#8f1620", f = "#ec2f3c";
      for (const [o, col] of [[1, s], [0, f]]) { text("L", l + o, y - 38 + o, col, 3); for (let j = 0; j < 15; j++) { const d = j * .28; R(l + d + o, y - 21 + j + o, 3, 1, col); R(l + 8 - d + o, y - 21 + j + o, 3, 1, col); } text("E", l + 15 + o, y - 21 + o, col, 3); [[4, 0, 8, 3], [3, 3, 3, 3], [10, 2, 3, 6], [2, 6, 3, 6], [9, 7, 3, 5], [3, 12, 8, 3]].forEach(([a, b, w, h]) => R(l + 13 + a + o, y - 38 + b + o, w, h, col)); }
    },
    sf(x, y) {
      sign(x + 98, y + 3, "SF");
      R(x + 72, y - 14, 2, 15, "#6d7488"); R(x + 66, y - 20, 13, 6, "#8b93a8"); R(x + 78, y - 21, 3, 8, "#6d7488");
      for (let i = 0; i < 9; i++) { const a = x - 130 + i * 30; R(a, y - 4, 2, 6, "#80594a"); }
      R(x - 130, y - 3, 245, 1, "#80594a");
      const L = x - 80, hue = NEON[floor(T / 480) % NEON.length]; // the club
      R(L, y - 56, 62, 57, "#3a3350"); for (let j = 3; j < 56; j += 6) R(L, y - 56 + j, 62, 1, "#322b46"); R(L - 2, y - 59, 66, 4, "#241e36");
      for (const a of [6, 46]) { R(L + a, y - 26, 10, 8, "#1b1629"); R(L + a + 1, y - 25, 8, 6, hue); R(L + a + 5, y - 26, 1, 8, "#1b1629"); }
      R(L + 21, y - 28, 22, 29, "#1b1629"); R(L + 23, y - 26, 18, 27, "#0d0916"); // open door, light spilling out
      for (let i = 0; i < 4; i++) R(L + 24 + i * 4 + sin(T * .002 + i) * 1.5, y - 26, 2, 27, NEON[(floor(T / 480) + i) % NEON.length]);
      R(L + 9, y - 50, 44, 16, "#1b1629"); text("RAVE", L + 16, y - 47, "#ff4fd8", 2);
    },
    summit(x, y) {
      const p = x - 56; R(p, y - 62, 2, 64, "#7a5a4a"); for (let i = 0; i < 30; i++) { const w = round(sin(T * .005 - i * .25) * 2 * i / 30); R(p + 2 + i, y - 61 + w, 1, 19, i % 10 < 5 ? "#e8487f" : "#f0588c"); }
      map([".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], { "#": "#fff" }, p + 12, y - 55 + round(sin(T * .005 - 4)));
      [[0, 34, 8], [4, 26, 7], [8, 18, 6], [12, 10, 5]].forEach(([b, w, h], i) => R(p - w / 2 + 1, y - b - 4, w, h, ["#77809c", "#8a93ae", "#77809c", "#9aa3bc"][i]));
      sign(x + 82, y + 3, "THE TOP");
    },
  };
  // Jumping up and down at the top, next to where the hiker stops.
  const pal = HIKE.cheerer && HIKE.cheerer.src ? Object.assign(new Image(), { src: HIKE.cheerer.src }) : null;
  const hugging = HIKE.cheerer && HIKE.cheerer.hug ? Object.assign(new Image(), { src: HIKE.cheerer.hug }) : null;
  const PAL = -27; // where he stands, measured from the stop
  function pose(img, f, x, y) {
    const C = HIKE.cheerer, h = C.displayHeight || C.frameHeight / 2, w = h * C.frameWidth / C.frameHeight;
    g.drawImage(img, f * C.frameWidth, 0, C.frameWidth, C.frameHeight, round((x - w / 2) * 2) / 2, y - h, w, h);
  }
  const HEART = [".#.#.", "#####", "#####", ".###.", "..#.."];
  function heartAt(x, y, c) { map(HEART, { "#": "#fff6fa" }, x + 1, y + 1); map(HEART, { "#": c }, x, y); }
  // o.cheerFrom: when he started jumping. o.hugAsked: when he was clicked (he lands and waits). o.hugFrom: when the hug began.
  function cheerer(x, y, o) {
    if (!pal || !pal.naturalWidth) return;
    const C = HIKE.cheerer, every = (C.jumpEvery || .8) * 1000, from = o.cheerFrom || 0;
    if (o.hugFrom && hugging && hugging.naturalWidth) {
      const t = T - o.hugFrom, n = C.hugFrames || 1, f = floor(t / 380) % n;
      g.globalAlpha = .22; R(x - 9, y - 1, 30, 2, "#1d1430"); g.globalAlpha = 1;
      pose(hugging, f, x + 4.5, y);
      for (let i = 0; i < 7; i++) { // hearts floating up
        const p = (t / 2400 + 1 - i / 7) % 1; if (t < i / 7 * 2400) continue;
        g.globalAlpha = min(1, (1 - p) * 2); heartAt(x + 3 + (hash(i + 3) - .5) * 34 + sin(t * .003 + i * 2) * 3, y - 40 - p * 34, ["#ff4f86", "#e8487f", "#ff8fb6"][i % 3]);
      }
      g.globalAlpha = 1; return;
    }
    let k = (T - from) / every; k -= floor(k);
    if (o.hugAsked) { const n = floor((o.hugAsked - from) / every), k0 = (o.hugAsked - from) / every - n; k = k0 < .3 ? 0 : min(1, (T - from) / every - n) % 1; } // finish this jump, then stand still
    const air = clamp((k - .3) / .7), up = round(4 * air * (1 - air) * (C.jumpHeight ?? 9) * 2) / 2; // first 30%: on the ground, bending the knees
    g.globalAlpha = .22 - up * .01; R(x - 8 + up / 3, y - 1, 16 - up / 1.5, 2, "#1d1430"); g.globalAlpha = 1;
    pose(pal, floor(k * (C.frames || 1)), x, y - up);
    if (hugging && !o.hugAsked) heartAt(x + 11, y - 43 + round(sin(T * .005)), "#ff4f86"); // hint: he can be clicked
  }
  function tree(x, y, kind, s = 1, n = 0) { // n picks the maple colour
    if (kind === 1) { // maple
      R(x - 2, y - 12 * s, 3 + s, 12 * s + 2, "#6a4634"); const c = ["#e0702f", "#d2532c", "#eda13a"][n % 3];
      for (const [a, b, w, h] of [[-9, -24, 18, 9], [-12, -18, 24, 8], [-6, -28, 12, 5]]) R(x + a * s, y + b * s, w * s, h * s, c); R(x - 6 * s, y - 23 * s, 5 * s, 2 * s, "#ffc46a");
    } else { // pine
      const c = kind === 3 ? "#5c7f86" : "#2f6b4c"; R(x - 1, y - 5, 3, 7, "#5a3f34");
      for (let i = 0; i < 4; i++) { const w = 20 - i * 5; R(x - w / 2, y - 12 - i * 7, w, 8, c); R(x - w / 2, y - 6 - i * 7, w, 2, "#24543f"); if (kind === 3) R(x - w / 2 + 1, y - 13 - i * 7, w - 2, 2, "#f4f8ff"); }
    }
  }
  const props = [];
  for (let s = 0; s < LAST; s++) { if (HIKE.stages[s].id === "temple") continue;
    for (let i = 0; i < 9; i++) { const p = prog(stageX(s) + 320), x = stageX(s) + 158 + i * 38 + hash(s * 20 + i) * 18;
      props.push({ x, n: i, kind: p < 1 ? 1 : p > 4 ? 3 : 2, dy: hash(x) * 6 }); } }

  /* ---------- the talking trail: flowers and Niu Lai ---------- */
  const flowers = [], herd = [], ti = HIKE.stages.findIndex(s => s.id === "temple");
  if (ti >= 0 && ti < LAST) {
    for (let i = 0; i < 124; i++) { const front = i % 5 > 2;
      flowers.push({ x: stageX(ti) + 128 + i * 3.4 + hash(i) * 3, front, dy: front ? 9 + hash(i + 50) * 9 : -13 + hash(i + 50) * 9, type: i % 3, at: 0 }); }
    flowers.sort((a, b) => a.dy - b.dy);
    for (const f of [.33, .5, .68]) herd.push({ x: stageX(ti) + GAP * f, flip: f === .5 });
  }
  function flower(f) {
    if (!f.at) return;
    const k = clamp((T - f.at) / 550), x = sx(f.x), y = sy(height(f.x)) + f.dy; if (x < -12 || x > W + 12) return;
    const tall = [11, 15, 9][f.type] * k, h = round(tall), top = y - h, b = k > .55, big = k > .85, sway = round(sin(T * .002 + f.x) * .6);
    R(x, top, 1, h + 1, "#3f7f3a"); if (h > 5) R(x + 1, y - 4, 2, 1, "#58a04c");
    const c = x + sway; if (!b) return;
    if (f.type === 0) { // lily
      const P = "#ff8fbf", D = "#e0558f"; R(c - 1, top - 1, 3, 3, P);
      if (big) { R(c - 3, top - 3, 2, 2, P); R(c + 2, top - 3, 2, 2, P); R(c, top - 4, 1, 3, "#ffd0e2"); R(c - 4, top, 3, 1, P); R(c + 2, top, 3, 1, P); R(c - 2, top + 2, 2, 1, D); R(c + 1, top + 2, 2, 1, D); R(c, top, 1, 1, "#ffb03a"); }
    } else if (f.type === 1) { // sunflower
      const Y = "#ffc928"; R(c - 1, top - 1, 3, 3, Y);
      if (big) { R(c - 2, top - 3, 5, 7, Y); R(c - 3, top - 2, 7, 5, Y); R(c, top - 4, 1, 9, "#f0a01c"); R(c - 4, top, 9, 1, "#f0a01c"); R(c - 1, top - 1, 3, 3, "#6d3a1c"); }
    } else { // baby's breath
      R(c - 3, y - 6 * k, 1, 3, "#5f9a58"); R(c + 3, y - 6 * k, 1, 3, "#5f9a58");
      [[0, 0], [-3, 1], [3, 1], [-2, -3], [2, -2], [0, -5], [-5, 3], [5, 3], [-1, 3]].slice(0, big ? 9 : 4).forEach(([a, d], i) => R(c + a, top + d, i % 3 ? 1 : 2, i % 3 ? 1 : 2, "#fffafc"));
    }
  }
  const NIU = ["..K..........K..", "..KK........KK..", "...KK.YYYY.KK...", "...KYYYYYYYYK...", ".OYYYYYYYYYYYYO.", ".PYYKKYYYYKKYYP.", "..YYYYYYYYYYYY..",
    "..YYWKYYYYWKYY..", "..YYYYYYYYYYYY..", "..YYYPPPPPPYYY..", "..YYPPDPPDPPYY..", "..YYPPPPPPPPYY..", "..YYPPDDDDPPYY..", "...YYPPPPPPYY...", "....YYYYYYYY....",
    "...YYYYYYYYYY...", "..YYYYYYYYYYYY..", "..YYOYYYYYYOYY..", "..YYOYYYYYYOYY..", "..PPOYYYYYYOPP..", "....YYYYYYYY....", "....YYYOOYYY....", "....YYY..YYY....", "....YYY..YYY....", "....KKK..KKK...."];
  const NIU_C = { K: "#241a22", Y: "#f2b32c", O: "#c9821c", P: "#f0cdb8", D: "#a8705f", W: "#fff" };
  function niu(c) {
    const x = sx(c.x), y = sy(height(c.x)) - 13; if (x < -20 || x > W + 20) return;
    const bob = sin(T * .003 + c.x) > 0 ? 1 : 0, blink = (T + c.x * 37) % 3400 < 140;
    const rows = NIU.map((r, i) => i === 7 && blink ? NIU[8] : r).map(r => c.flip ? [...r].reverse().join("") : r);
    map(rows.slice(0, 15), NIU_C, x - 8, y - 25 + bob); map(rows.slice(15), NIU_C, x - 8, y - 10);
  }

  /* ---------- gift + hiker ---------- */
  function gift(x, y, open) {
    R(x - 10, y - 13, 20, 14, "#f7a6c1"); R(x + 6, y - 13, 4, 14, "#e0819f"); R(x - 2, y - 13, 4, 14, "#d63f78");
    if (open) { R(x - 9, y - 14, 18, 2, "#7d2a4c"); R(x + 9, y - 7, 5, 8, "#ffbfd3"); return; }
    const h = sin(T * .004) > .6 ? 1 : 0;
    R(x - 12, y - 18 - h, 24, 6, "#ffbfd3"); R(x - 2, y - 18 - h, 4, 6, "#d63f78"); R(x - 7, y - 23 - h, 6, 5, "#d63f78"); R(x + 1, y - 23 - h, 6, 5, "#d63f78"); R(x - 5, y - 21 - h, 2, 2, "#8f2150"); R(x + 3, y - 21 - h, 2, 2, "#8f2150");
    for (let i = 0; i < 4; i++) { const k = (T * .001 + i / 4) % 1; if (k < .5) R(x - 16 + i * 10, y - 16 - k * 24, 1, 1, "#fff6c8"); }
  }
  function paper(x, y, done) { // temple offering table
    R(x - 12, y - 10, 24, 3, "#b8232f"); R(x - 10, y - 7, 3, 8, "#8e2323"); R(x + 7, y - 7, 3, 8, "#8e2323");
    if (!done) { const h = round(sin(T * .004)); R(x - 5, y - 23 + h, 10, 12, "#fff3dc"); R(x - 3, y - 20 + h, 6, 1, "#c98f6a"); R(x - 3, y - 17 + h, 6, 1, "#c98f6a"); R(x - 5, y - 23 + h, 10, 1, "#b8232f"); }
  }
  const BODY = ["......RRRRR.....", ".....RRRRRRR....", ".....RrrrrrR....", ".....HHHHHHH....", ".....HHSSSSS....", ".....HHSSKSS....", ".....HHSSSSS....", "......SSSS......",
    "...BBJJJJJJ.....", "..BBBJJJJJJ.....", "..BbBJJjJJJ.....", "..BBBJJjJJJ.....", "..BbBJJjJJJ.....", "..BBBJJjSJJ.....", "...BBJJJJJJ.....", "......PPPPP.....", "......PPPPP....."];
  const BODY_C = { R: "#d63f78", r: "#ff8fb6", H: "#3a2430", S: "#f3c6a0", K: "#2a1a24", B: "#7a5230", b: "#c9995a", J: "#3f7fb0", j: "#2d6390", P: "#4a3f5c" };
  const sheet = src => src ? Object.assign(new Image(), { src }) : null;
  const everyday = sheet(HIKE.character.src), winter = sheet(HIKE.character.summitSrc);
  function hiker(x, y, dir, walking, atTop) {
    const custom = atTop && winter && winter.naturalWidth ? winter : everyday;
    const C = HIKE.character, f = floor(T / 1000 * C.framesPerSecond);
    g.save(); g.translate(x, y); if (dir < 0) g.scale(-1, 1);
    if (custom && custom.naturalWidth) {
      const h = C.displayHeight || C.frameHeight, w = round(h * C.frameWidth / C.frameHeight), n = C.walkFrames || 0;
      g.imageSmoothingEnabled = false;
      g.drawImage(custom, (walking && n ? 1 + f % n : 0) * C.frameWidth, 0, C.frameWidth, C.frameHeight, -round(w / 2), -h - (walking && !n ? f % 2 : 0), w, h);
    }
    else {
      const k = f % 4, up = walking && k % 2 ? 1 : 0;
      const leg = (a, d, lift, c) => { R(a - 8, -7, 2, 3, c); R(a - 8 + d, -4 - lift, 2, 3, c); R(a - 8 + d, -2 - lift, 3, 2, "#5d3a26"); };
      const [d1, d2, l1, l2] = walking ? [[2, -2, 0, 0], [0, 0, 0, 2], [-2, 2, 0, 0], [0, 0, 2, 0]][k] : [0, 0, 0, 0];
      leg(6, d1, l1, "#3b324b"); leg(9, d2, l2, "#4a3f5c"); map(BODY, BODY_C, -8, -24 + up);
    }
    g.restore();
  }

  /* ---------- one frame ---------- */
  const layer = document.createElement("canvas"), lctx = layer.getContext("2d");
  function draw(ctx, o) {
    ({ W, H, GY, camX, camH, T } = o); const p = prog(camX), S = HIKE.stages;
    ctx.imageSmoothingEnabled = false; g = ctx; sky(p);
    if (layer.width !== W * 2 || layer.height !== H * 2) { layer.width = W * 2; layer.height = H * 2; }
    lctx.setTransform(2, 0, 0, 2, 0, 0); lctx.imageSmoothingEnabled = false; // 2x, so the characters can have finer pixels than the scenery
    g = lctx; g.clearRect(0, 0, W, H);
    const near = i => abs(stageX(i) - camX) < W / 2 + 180;
    S.forEach((s, i) => { if (BACK[s.id] && abs(stageX(i) - camX) < 420) BACK[s.id](round((stageX(i) - camX) * .6 + W / 2), sy(i * RISE + (camH - i * RISE) * .4) - 8); });
    for (let x = 0; x < W; x++) { // field behind the trail
      const wx = x + round(camX) - round(W / 2), q = prog(wx), y = sy(height(wx)); R(x, y - 14, 1, H, ramp(GRASS, q)); if (hash(wx) > .7) R(x, y - 14 + hash(wx + 9) * 10, 1, 2, ramp(GRASS_D, q));
    }
    for (const t of props) { const x = sx(t.x); if (x > -30 && x < W + 30) tree(x, sy(height(t.x)) - 12 + t.dy, t.kind, 1, t.n); }
    herd.forEach(niu);
    S.forEach((s, i) => { if (PLACE[s.id] && near(i)) PLACE[s.id](sx(stageX(i)), sy(i * RISE) - 6, o); });
    for (let x = 0; x < W; x++) { // trail, front grass, earth
      const wx = x + round(camX) - round(W / 2), q = prog(wx), y = sy(height(wx)), n = hash(wx + 3);
      R(x, y - 4, 1, 9, ramp(PATH, q)); if (n > .8) R(x, y - 3 + n * 6, 1, 1, ramp(DIRT, q));
      R(x, y + 5, 1, 15, ramp(GRASS, q)); if (n < .3) R(x, y + 5 + n * 40, 1, 2, ramp(GRASS_D, q));
      R(x, y + 18 + floor(n * 4), 1, 3, ramp(GRASS_D, q)); R(x, y + 21 + floor(n * 3), 1, H, ramp(DIRT, q));
      if (hash(floor(wx / 5) * 7) > .8) R(x, y + 32 + hash(floor(wx / 5)) * 26, 1, 3, mixHex("#5d4038", "#6d7596", q / 5));
    }
    flowers.forEach(f => { if (!f.front) flower(f); });
    const night = smooth(2.2, 2.9, p) * (1 - smooth(3.6, 4.7, p));
    if (night) { g.globalCompositeOperation = "source-atop"; g.globalAlpha = .4 * night; R(0, 0, W, H, "#1a1450"); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    S.forEach((s, i) => { if (s.button && near(i)) { const x = sx(stageX(i) + 38), y = sy(i * RISE) + 1; s.id === "temple" ? paper(x, y, o.wish) : gift(x, y, o.opened.has(s.id)); } });
    if (near(LAST)) cheerer(sx(stageX(LAST) + PAL), sy(LAST * RISE) + 2, o);
    if (!o.hugFrom) hiker(sx(o.x), sy(height(o.x)) + 2, o.dir, o.walking, o.x > stageX(LAST) - 100);
    flowers.forEach(f => { if (f.front) flower(f); });
    ctx.drawImage(layer, 0, 0, W, H);
  }
  /* ---------- inside the club ---------- */
  const dancer = sheet(HIKE.rave && HIKE.rave.dancer), DOOR = -48;
  function beam(x0, y0, x1, y1, c) {
    g.strokeStyle = c; g.globalAlpha = .16; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); // haze
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0))); g.fillStyle = c; g.globalAlpha = .85;
    for (let i = 0; i <= n; i++) g.fillRect(round((x0 + (x1 - x0) * i / n) * 2) / 2, round((y0 + (y1 - y0) * i / n) * 2) / 2, 1, 1);
  }
  function rave(ctx, o) {
    ({ W, H, GY, T } = o); g = ctx; g.imageSmoothingEnabled = false;
    const beat = T / 60000 * ((HIKE.rave && HIKE.rave.beatsPerMinute) || 124), hit = 1 - beat % 1, top = max(26, GY - 150), back = GY - 16, bar = floor(beat / 4);
    R(0, 0, W, H, "#0b0714");
    for (let y = top; y < back; y += 8) for (let x = (y / 8 | 0) % 2 * 8 - 8; x < W; x += 16) R(x, y, 15, 7, "#110b1e"); // brick wall
    R(0, back, W, H, "#150d26"); // floor
    for (let i = -14; i <= 14; i++) { g.strokeStyle = "#251742"; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + i * 16, back); g.lineTo(W / 2 + i * 62, H); g.stroke(); }
    for (let k = 0, y = back; y < H; y += 4 + k * 3, k++) R(0, y, W, 1, "#251742");
    R(0, top - 8, W, 2, "#3b3354"); R(0, top - 2, W, 2, "#3b3354"); for (let x = 0; x < W; x += 8) R(x, top - 6, 1, 4, "#3b3354"); // lighting rig
    for (const s of [0, 1]) { const x = s ? W - 26 : 2; for (let k = 0; k < 2; k++) { R(x, back - 26 - k * 27, 24, 26, "#1f1833"); R(x + 1, back - 25 - k * 27, 22, 24, "#292040"); disc(x + 12, back - 13 - k * 27, hit > .7 ? 9 : 8, "#0d0916", "#4a3d6b"); } } // speakers
    g.globalCompositeOperation = "lighter";
    const rigs = max(3, round(W / 75));
    for (let r = 0; r < rigs; r++) { // ceiling lasers: fans that sweep, spread and change colour each bar
      const x = W * (r + .5) / rigs, c = NEON[(bar + r) % NEON.length], sweep = sin(T * .0009 + r * 1.7) * .55, open = .12 + .1 * (1 + sin(T * .0013 + r));
      for (let i = -3; i <= 3; i++) {
        const a = sweep + i * open, end = GY - 8 + (hash(r * 9 + i) - .5) * 26, len = end - top, ex = x + Math.tan(clamp(a, -1.25, 1.25)) * len;
        beam(x, top, ex, end, c); g.globalAlpha = .35; R(ex - 4, end, 9, 1, c); R(ex - 2, end - 1, 5, 3, c);
      }
    }
    for (const s of [0, 1]) for (let i = 0; i < 5; i++) { // side lasers crossing the room
      const x = s ? W : 0, a = -.15 - i * .17 + sin(T * .0011 + s * 2 + i * .3) * .14;
      beam(x, back - 58, x + (s ? -W : W), back - 58 + Math.tan(a) * W * .8, NEON[(bar + 2 + s) % NEON.length]);
    }
    for (let i = 0; i < 4; i++) { g.globalAlpha = .05 + .03 * hit; R(0, back - 40 + i * 14 + sin(T * .0006 + i) * 5, W, 12, NEON[(bar + i) % NEON.length]); } // haze
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    for (let r = 0; r < rigs; r++) { const x = W * (r + .5) / rigs; R(x - 4, top - 2, 8, 5, "#5a4d7e"); R(x - 1, top + 2, 3, 2, "#fff"); }
    const y = GY + 4; g.globalAlpha = .5; R(W / 2 - 11, y - 1, 22, 3, "#000"); g.globalAlpha = 1;
    if (dancer && dancer.naturalWidth) {
      const C = HIKE.character, h = C.displayHeight || C.frameHeight, w = round(h * C.frameWidth / C.frameHeight);
      g.drawImage(dancer, floor(beat) % 4 * C.frameWidth, 0, C.frameWidth, C.frameHeight, round(W / 2 - w / 2), y - h, w, h);
    } else hiker(round(W / 2), y, floor(beat / 2) % 2 ? 1 : -1, true);
  }
  return { draw, rave, height, stageX, flowers, LAST, DOOR, PAL };
})();
