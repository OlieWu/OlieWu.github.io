/* Rotating bouquet: pink lilies, sunflowers and baby's breath drawn with glowing characters.
   The lily (petal curves, colours, character ramps) is a JavaScript port of the geometry in
   https://halilcolak.com/kaynak-kodlar/isiyan-lilyum */
(() => {
  const TAU = Math.PI * 2, { sin, cos, exp, abs, max, min, PI } = Math;
  const smooth = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const PETAL = 0, GREEN = 1, FILAMENT = 2, ANTHER = 3, SPARK = 4, GOLD = 5, SEED = 6, PAPER = 7;
  const RAMPS = [".,:;+*#", ".,:;+*", ".:+*", ".:;+*", ".+*", ".:;+*#", ".:oO@", ".:-=+"];
  const pts = [];
  const add = (p, c, kind, n) => pts.push({ p, c, kind, n });

  // Add a grid of points, computing surface normals from its neighbours.
  function sheet(nu, nv, at, color, kind) {
    const g = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) g.push(at(i / (nu - 1), j / (nv - 1) * 2 - 1));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = (a, b) => g[min(nu - 1, max(0, a)) * nv + min(nv - 1, max(0, b))];
      const du = q(i + 1, j).map((v, k) => v - q(i - 1, j)[k]), dv = q(i, j + 1).map((v, k) => v - q(i, j - 1)[k]);
      add(g[i * nv + j], color(i / (nu - 1), j / (nv - 1) * 2 - 1), kind, norm(cross(du, dv)));
    }
  }
  function frame(axis, spin) {
    axis = norm(axis);
    const side = norm(cross(axis, abs(axis[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), front = cross(side, axis);
    const c = cos(spin), s = sin(spin);
    const a = side.map((v, i) => c * v + s * front[i]), b = front.map((v, i) => c * v - s * side[i]);
    return (o, size, p) => o.map((v, i) => v + size * (a[i] * p[0] + axis[i] * p[1] + b[i] * p[2]));
  }

  // Petal curl profiles from the reference: angle from the flower axis, base to tip.
  const PROFILE = [[24, 42.87, 61.74, 80.69, 101.64, 126.47], [27.85, 48.65, 67.52, 88.39, 111.26, 136.1]].map(deg => {
    const out = []; let r = .05, h = 0;
    for (let i = 0; i <= 240; i++) {
      const x = i / 48, k = min(4, x | 0), t = (deg[k] + (deg[k + 1] - deg[k]) * (x - k)) * PI / 180;
      r += sin(t) / 240; h += cos(t) / 240; out.push([sin(t), cos(t), r, h]);
    }
    return out;
  });
  function petalColor(s, v) {
    const a = abs(v);
    const deep = exp(-(((a - .45) / .26) ** 2)) * smooth(.12, .45, s) * smooth(1, .65, s);
    const mid = exp(-((v / .07) ** 2)) * smooth(.95, .3, s), throat = smooth(.3, .04, s);
    const rim = max(smooth(.93, 1, a), smooth(.96, 1, s));
    const vein = (.5 + .5 * cos(PI * 7 * v + 2.5 * s * Math.sign(v))) ** 12 * smooth(.08, .3, s) * smooth(.98, .7, s);
    let c = mix([242, 98, 162], [208, 46, 124], .75 * deep);
    c = mix(c, [255, 196, 218], max(.6 * mid, .7 * vein));
    c = mix(mix(c, [255, 232, 224], throat * .8), [255, 205, 228], rim * .7);
    const l = .95 * (.8 + .4 * smooth(.2, .9, a)) + .1 * rim + .15 * mid + .1 * throat + .15 * vein;
    return c.map(x => x * l);
  }
  function lily(o, axis, size, spin) {
    const put = frame(axis, spin);
    for (let k = 0; k < 6; k++) {
      const kind = k % 2, w = kind ? .23 : .31, phi = TAU * k / 6 + (rnd() - .5) * .12, ph = rnd() * TAU;
      sheet(58, 25, (s, v) => {
        const shape = max(0, sin(PI * (.07 + .93 * s) ** .95)) ** .8;
        const lift = (.17 * v * v - .055 * exp(-((v / .16) ** 2))) * shape * w / .29
          + .05 * sin(17 * s + ph + 1.2 * Math.sign(v)) * abs(v) ** 2.5 * shape;
        const [sn, cs, r, h] = PROFILE[kind][Math.round(s * 240)];
        const rad = r - lift * cs, y = h + lift * sn, x = v * shape * w;
        return put(o, size, [rad * cos(phi) - x * sin(phi), y, rad * sin(phi) + x * cos(phi)]);
      }, petalColor, PETAL);
    }
    for (let k = 0; k < 7; k++) {
      const pistil = k === 6, a = TAU * (k + .5) / 6, len = pistil ? .84 : .7, sp = pistil ? .1 : .24;
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, out = sp * t ** 1.6;
        add(put(o, size, [cos(a) * out, .05 + t * len, sin(a) * out]), [255, 232, 215], FILAMENT);
      }
      for (let i = -4; i <= 4; i++) add(put(o, size, [cos(a) * sp + i * .016 * sin(a), .05 + len, sin(a) * sp - i * .016 * cos(a)]),
        pistil ? [246, 214, 206] : [232, 130, 62], ANTHER);
    }
  }
  function sunflower(o, axis, size, spin) {
    const put = frame(axis, spin);
    for (let row = 0; row < 2; row++) for (let k = 0; k < 16; k++) {
      const phi = TAU * (k + row / 2) / 16 + (rnd() - .5) * .08, L = (row ? .52 : .62) * (.92 + rnd() * .16);
      sheet(17, 7, (s, v) => {
        const r = .4 + L * s, x = v * .125 * max(0, sin(PI * (.12 + .88 * s) ** .85)) ** .75;
        const y = (row ? .1 : .02) + .16 * s - .2 * s * s + .05 * v * v;
        return put(o, size, [r * cos(phi) - x * sin(phi), y, r * sin(phi) + x * cos(phi)]);
      }, (s, v) => mix(mix([232, 120, 14], [255, 200, 30], smooth(0, .5, s)), [255, 236, 130], smooth(.7, 1, abs(v)) * .7), GOLD);
    }
    for (let i = 0; i < 520; i++) {
      const r = .46 * Math.sqrt(i / 520), a = i * 2.39996, ring = r > .34;
      add(put(o, size, [r * cos(a), .16 - .35 * r * r, r * sin(a)]), i % 3 ? (ring ? [190, 104, 36] : [116, 58, 26]) : (ring ? [240, 160, 50] : [168, 92, 40]), SEED,
        put([0, 0, 0], 1, norm([r * cos(a) * .7, 1, r * sin(a) * .7])));
    }
  }
  function stem(from, to, color, n = 60) {
    for (let i = 0; i <= n; i++) {
      const t = i / n, b = t * t;
      add([from[0] + (to[0] - from[0]) * b, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * b], color, GREEN);
    }
  }
  function build() {
    const TIE = [0, -.36, 0];
    const dome = (az, el, r) => [cos(el) * cos(az) * r, sin(el) * r, cos(el) * sin(az) * r];
    const place = (az, el, r, fn, size) => {
      const d = dome(az, el, 1), o = d.map((v, i) => v * r + (i === 1 ? -.06 : 0));
      stem(TIE, o, [120, 190, 100]); fn(o, d, size, rnd() * TAU);
    };
    for (let k = 0; k < 3; k++) {
      place(TAU * k / 3, .42, .2, lily, .3);
      place(TAU * (k + .5) / 3, .3, .29, sunflower, .185);
    }
    place(.6, 1.45, .24, lily, .3);
    place(.6 + PI, .98, .36, sunflower, .15);
    // baby's breath: sprays of tiny white blossoms filling the gaps
    for (let k = 0; k < 20; k++) {
      const c = dome(TAU * k * .618, .12 + (k % 5) * .26, .4 + rnd() * .1);
      stem(TIE, c, [96, 150, 92], 34);
      for (let i = 0; i < 15; i++) {
        const b = c.map(v => v + (rnd() - .5) * .17);
        for (let j = 0; j < 5; j++) add(b.map(v => v + (rnd() - .5) * .014), [250, 246, 255], SPARK);
      }
    }
    for (let k = 0; k < 7; k++) { // leaves
      const a = TAU * k / 7 + .2;
      sheet(28, 7, (s, v) => {
        const r = .06 + .4 * s, w = v * .045 * sin(PI * s ** .8);
        return [r * cos(a) - w * sin(a), -.24 + .3 * s - .24 * s * s + abs(w) * .4, r * sin(a) + w * cos(a)];
      }, (s, v) => mix([110, 180, 96], [225, 250, 205], max(exp(-((v / .15) ** 2)), smooth(.8, 1, abs(v))) * .6), GREEN);
    }
    sheet(46, 150, (s, v) => { // wrapping paper
      const a = PI * v, r = .055 + .2 * abs(s - .42) ** 1.15 * (s > .42 ? 1.5 : .9) + .012 * cos(9 * a) * s;
      return [r * cos(a), -.62 + .46 * s, r * sin(a)];
    }, s => abs(s - .42) < .06 ? [255, 110, 160] : [255, 214, 226].map(v => v * (.7 + .3 * s)), PAPER);
  }

  window.makeBouquet = canvas => {
    if (!pts.length) build();
    const CW = 6, CH = 7, cols = 92, rows = 84, W = canvas.width = cols * CW, H = canvas.height = rows * CH;
    const ctx = canvas.getContext("2d"), n = cols * rows;
    const zb = new Float32Array(n), id = new Int32Array(n), lit = new Float32Array(n);
    const small = document.createElement("canvas"); small.width = cols; small.height = rows;
    const sctx = small.getContext("2d"), img = sctx.createImageData(cols, rows);
    const LX = -.3, LY = .6, LZ = .74;
    return time => {
      const yaw = time * .00045, c = cos(yaw), s = sin(yaw);
      zb.fill(-9); id.fill(-1);
      for (let i = 0; i < pts.length; i++) {
        const { p, n: nn } = pts[i], x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
        const y = p[1] * .96 - z * .26, zz = z * .96 + p[1] * .26, k = 2.6 / (2.6 - zz);
        const cx = (cols / 2 + x * k * 88) | 0, cy = (rows * .53 - y * k * 88 * CW / CH) | 0;
        if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue;
        const q = cy * cols + cx;
        if (zz <= zb[q]) continue;
        zb[q] = zz; id[q] = i;
        lit[q] = (nn ? .55 + .6 * abs((nn[0] * c + nn[2] * s) * LX + nn[1] * LY + (-nn[0] * s + nn[2] * c) * LZ) : 1) * (.8 + zz * .55);
      }
      ctx.fillStyle = "#120912"; ctx.fillRect(0, 0, W, H);
      const d = img.data; d.fill(0);
      for (let q = 0; q < n; q++) if (id[q] >= 0) {
        const { c: col } = pts[id[q]], l = lit[q];
        d[q * 4] = col[0] * l; d[q * 4 + 1] = col[1] * l; d[q * 4 + 2] = col[2] * l; d[q * 4 + 3] = 255;
      }
      sctx.putImageData(img, 0, 0);
      ctx.globalAlpha = .68; ctx.imageSmoothingEnabled = false; ctx.drawImage(small, 0, 0, W, H);
      ctx.globalAlpha = 1; ctx.font = "bold 9px Consolas,Menlo,monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let q = 0; q < n; q++) if (id[q] >= 0) {
        const o = q * 4, ramp = RAMPS[pts[id[q]].kind], luma = (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 215;
        ctx.fillStyle = `rgb(${min(255, d[o] * 1.2) | 0},${min(255, d[o + 1] * 1.2) | 0},${min(255, d[o + 2] * 1.2) | 0})`;
        ctx.fillText(ramp[min(ramp.length - 1, luma * ramp.length | 0)], (q % cols + .5) * CW, ((q / cols | 0) + .5) * CH);
      }
      ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true; // cheap neon glow
      ctx.globalAlpha = .22; ctx.drawImage(small, -5, -5, W + 10, H + 10);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    };
  };
})();
