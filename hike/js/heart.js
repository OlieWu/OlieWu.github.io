/* Heart of love: "I love you" in 28 languages wrapped around a spinning 3D heart.
   JavaScript port of the idea and proportions in https://halilcolak.com/kaynak-kodlar/ask-kalbi */
(() => {
  const TAU = Math.PI * 2, { sin, cos, sqrt, max, min, abs } = Math;
  const WORDS = ["I love you", "I love you so much", "Je t'aime", "Ti amo", "Ich liebe dich", "Eu te amo", "Amo te", "Σ' αγαπώ",
    "Я тебя люблю", "愛してる", "사랑해요", "我爱你", "我爱你", "我爱你", "मैं तुमसे प्यार करता हूँ", "ฉันรักคุณ",
    "more than anything", "Jag älskar dig", "Kocham cię", "Səni sevirəm", "Nakupenda", "Rakastan sinua", "Te iubesc",
    "Szeretlek", "Ég elska þig", "Is breá liom thú", "Я тебе кохаю", "Anh yêu em"];
  const smooth = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let seed = 14;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const outline = [];
  for (let i = 0; i < 400; i++) {
    const t = i / 400 * TAU;
    outline.push([sin(t) ** 3, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16 + .13]);
  }
  const edge = (x, y) => sqrt(outline.reduce((m, p) => min(m, (p[0] - x) ** 2 + (p[1] - y) ** 2), 9));
  const depth = (x, y) => .3 * sqrt(min(1, edge(x, y) / .55));

  window.makeHeart = canvas => {
    const W = canvas.width = 640, H = canvas.height = 580, ctx = canvas.getContext("2d");
    const FONT = 23, UNIT = 268, CAM = 4.5;
    const sprites = WORDS.map(w => {
      const c = document.createElement("canvas"); let g = c.getContext("2d");
      const f = `600 ${FONT * 2}px "Segoe UI",system-ui,"Noto Sans",sans-serif`;
      g.font = f; c.width = Math.ceil(g.measureText(w).width) + 8; c.height = FONT * 3;
      g = c.getContext("2d"); g.font = f; g.textBaseline = "middle"; g.fillStyle = "#ffaae1"; g.fillText(w, 4, c.height / 2);
      return c;
    });
    const items = [];
    const put = (x, y, z, w, light) => {
      const e = .02, side = Math.sign(z) || 1;
      const n = [-side * (depth(x + e, y) - depth(x - e, y)) / (2 * e), -side * (depth(x, y + e) - depth(x, y - e)) / (2 * e), side];
      const l = Math.hypot(...n); items.push({ x, y, z, w, light, n: n.map(v => v / l) });
    };
    const line = FONT * .8 / UNIT;
    for (let layer = 0; layer < 2; layer++) for (let y = 1.1 - layer * line / 2; y > -1; y -= line) {
      const xs = [];
      for (let i = 0; i < 400; i++) {
        const a = outline[i], b = outline[(i + 1) % 400];
        if ((a[1] - y) * (b[1] - y) < 0) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (const side of [1, -1]) {
        const row = []; let room = xs[k + 1] - xs[k] - .02, last = -1;
        for (;;) {
          const fits = sprites.map((s, i) => i).filter(i => i !== last && sprites[i].width / 2 / UNIT < room);
          if (!fits.length) break;
          last = fits[rnd() * fits.length | 0]; row.push(last); room -= sprites[last].width / 2 / UNIT;
        }
        let x = xs[k] + .01 + room / (row.length + 1);
        for (const w of row) {
          const ww = sprites[w].width / 2 / UNIT, cx = x + ww / 2;
          put(cx, y, side * depth(cx, y) * (.98 - .05 * layer), w, layer ? .4 : 1);
          x += ww + room / (row.length + 1);
        }
      }
    }
    let walked = 0; // rim: words around the edge so the heart stays closed side-on
    for (let i = 1; i < 400; i++) {
      const [x, y] = outline[i], [px, py] = outline[i - 1], [nx, ny] = outline[(i + 1) % 400];
      walked += Math.hypot(x - px, y - py); if (walked < .075) continue; walked = 0;
      const l = Math.hypot(nx - px, ny - py), n = [-(ny - py) / l, (nx - px) / l, 0];
      items.push({ x: x - n[0] * .02, y: y - n[1] * .02, z: 0, w: rnd() * sprites.length | 0, light: .9, n });
    }
    const stars = Array.from({ length: 110 }, (_, i) => {
      const p = outline[rnd() * 400 | 0], k = i < 45 ? 1.06 + rnd() * .2 : sqrt(rnd()), x = p[0] * k, y = p[1] * k;
      return { x, y, z: i < 45 ? (rnd() - .5) * 1.2 : (rnd() < .5 ? -1 : 1) * (depth(x, y) + .03), ph: rnd() * TAU, sp: 1 + rnd() * 2 };
    });
    const small = document.createElement("canvas"); small.width = W / 10; small.height = H / 10;
    const sctx = small.getContext("2d");

    return time => {
      const yaw = time * .0009, c = cos(yaw), s = sin(yaw), grow = smooth(0, 900, time);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      const view = p => { const z = -p.x * s + p.z * c, k = CAM / (CAM - z); return [W / 2 + (p.x * c + p.z * s) * k * UNIT * grow, H * .52 - p.y * k * UNIT * grow, z, k]; };
      const seen = [];
      for (const it of items) {
        const face = -it.n[0] * s + it.n[2] * c, back = .06 + .94 * smooth(-.35, .2, face);
        const nx = it.n[0] * c + it.n[2] * s, [x, y, z, k] = view(it);
        const a = min(1, (.8 + .2 * max(0, (z + 1) / 2)) * (.72 + .28 * max(0, -.45 * nx + .55 * it.n[1] + .7 * face)) * back * it.light * 1.25);
        if (a > .03) seen.push([z, a, x, y, k * grow / 2, .55 + .45 * abs(face), it.w]);
      }
      seen.sort((a, b) => a[0] - b[0]);
      for (const [, a, x, y, k, fold, w] of seen) {
        ctx.globalAlpha = a; const sp = sprites[w];
        ctx.drawImage(sp, x - sp.width * k * fold / 2, y - sp.height * k / 2, sp.width * k * fold, sp.height * k);
      }
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "#ffecf8";
      for (const st of stars) {
        const l = max(0, sin(time * .001 * st.sp + st.ph)) ** 8, [x, y, z] = view(st);
        if (l < .05 || z < -.4) continue;
        ctx.globalAlpha = l; const r = 13 * l;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .14 : r, a = i * TAU / 8; ctx.lineTo(x + cos(a) * q, y + sin(a) * q); }
        ctx.fill();
      }
      ctx.globalAlpha = 1; sctx.clearRect(0, 0, small.width, small.height); sctx.drawImage(canvas, 0, 0, small.width, small.height);
      ctx.globalAlpha = .55; ctx.drawImage(small, 0, 0, W, H);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    };
  };
})();
