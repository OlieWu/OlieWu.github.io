(() => {
  const C = HIKE, S = C.stages, { LAST, stageX, height } = Scenery;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const canvas = $("scene"), ctx = canvas.getContext("2d");
  const state = { x: 0, dir: 1, walking: false, target: 0, from: 0, opened: new Set(), wish: "", saidYes: false };
  let giftSize = 84, playing = false, scale = 4, W, H, GY, painter = null, painterStart = 0, painterLast = 0, lastT = 0;
  const sparks = []; let showUntil = 0, nextRocket = 0;

  /* ---------- password and start screens ---------- */
  document.title = C.title; document.querySelector("#start h1").textContent = C.title; $("gate-hint").textContent = C.passwordHint;
  const store = { get: () => { try { return sessionStorage.getItem("hike-ok"); } catch { return null; } }, set: () => { try { sessionStorage.setItem("hike-ok", "1"); } catch {} } };
  const unlock = () => { $("gate").hidden = true; $("start").hidden = false; $("start-btn").focus(); };
  $("gate").onsubmit = e => {
    e.preventDefault();
    if ($("pw").value.trim().toLowerCase() === C.password.toLowerCase()) { store.set(); unlock(); }
    else { $("gate-msg").textContent = "Not quite. Try again?"; $("pw").select(); }
  };
  C.photos.forEach((p, i) => {
    const pic = el("img", { alt: p.caption || "A photo of us" });
    pic.onerror = () => {
      const c = el("canvas", { width: 16, height: 16 }), g = c.getContext("2d");
      g.fillStyle = ["#ffd3df", "#d5e6f5", "#ffe7b8"][i % 3]; g.fillRect(0, 0, 16, 16); g.fillStyle = "#d63f78";
      [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."].forEach((r, y) => [...r].forEach((ch, x) => ch === "#" && g.fillRect(x + 4, y + 5, 1, 1)));
      pic.replaceWith(c);
    };
    pic.src = p.src;
    $("photos").append(el("figure", { className: "polaroid" }, pic, el("figcaption", { textContent: p.caption || "" })));
  });
  $("start-btn").onclick = () => {
    $("start").hidden = true; $("game").hidden = false; playing = true;
    const jump = Number((location.hash.match(/stage=(\d+)/) || [])[1]); // testing shortcut: play.html#stage=4
    if (jump >= 1 && jump <= S.length) { state.target = state.from = jump - 1; state.x = stageX(jump - 1); }
    arrive();
  };
  if (store.get()) unlock(); else $("pw").focus();

  /* ---------- walking ---------- */
  S.forEach(() => $("progress").append(el("li")));
  const finished = s => s.id === "philly" ? state.saidYes : s.id === "temple" ? !!state.wish : state.opened.has(s.id);
  function hud() {
    const i = state.target, s = S[i], w = state.walking, leg = Math.min(state.from, i);
    $("place").textContent = s.place;
    $("text").textContent = w ? S[leg].trail || "" : s.text;
    [...$("progress").children].forEach((li, k) => li.className = k === i ? "here" : k < i ? "seen" : "");
    $("back").hidden = i === 0 && !w; $("fwd").hidden = i === LAST && !w;
    $("fwd").disabled = !w && !!s.mustFinish && !finished(s);
    $("gift").hidden = w || !s.button || !$("panel").hidden;
    $("gift").firstElementChild.textContent = s.button || "";
    $("door").hidden = w || s.id !== "sf" || !!trip || !$("panel").hidden; $("door").firstElementChild.textContent = RAVE.button;
    $("exit").hidden = !inside; $("exit").textContent = RAVE.exit;
    $("mute").hidden = !inside || !RAVE.youtube; $("mute").textContent = muted ? "Unmute" : "Mute";
    if (trip) { $("gift").hidden = $("back").hidden = $("fwd").hidden = true; }
    if (inside) { $("place").textContent = RAVE.place; $("text").textContent = RAVE.text; }
  }
  /* ---------- the club ---------- */
  // trip.step: "in" (walking to the door), "inside", "out" (walking back). Null when outside.
  const RAVE = { button: "Go inside", place: "The Rave", text: "Lasers. Just lasers.", exit: "Exit", ...C.rave };
  let trip = null, inside = false, fade = null;
  const swap = (to, then) => { fade = { at: performance.now(), done: false, run: () => { inside = to; then(); hud(); } }; };
  $("door").onclick = () => { closePanel(false); trip = { step: "in" }; state.dir = -1; hud(); };
  function leave() {
    if (!inside || fade) return;
    swap(false, () => { music(false); trip = { step: "out" }; state.dir = 1; });
  }
  $("exit").onclick = leave;

  // Music: YouTube's own player, shown as the club's screen. It only exists while she's inside.
  let muted = false;
  function music(on) {
    const id = RAVE.youtube, box = $("screen");
    box.replaceChildren(); box.hidden = !on || !id;
    if (box.hidden) return;
    const opts = new URLSearchParams({ autoplay: 1, loop: 1, playlist: id, playsinline: 1, enablejsapi: 1, rel: 0, mute: muted ? 1 : 0, start: RAVE.startAt || 0 });
    box.append(el("iframe", { src: `https://www.youtube-nocookie.com/embed/${id}?${opts}`, title: "Music", allow: "autoplay; encrypted-media", referrerPolicy: "strict-origin-when-cross-origin" }));
  }
  function toggleMute() {
    muted = !muted; hud();
    const f = $("screen").firstChild;
    if (f) f.contentWindow.postMessage(JSON.stringify({ event: "command", func: muted ? "mute" : "unMute", args: [] }), "https://www.youtube-nocookie.com");
  }
  $("mute").onclick = toggleMute;
  function walkTrip(step) {
    if (!trip || trip.step === "inside" || fade) return;
    const home = stageX(state.target), goal = trip.step === "in" ? home + Scenery.DOOR : home;
    if (Math.abs(goal - state.x) > step) { state.x += Math.sign(goal - state.x) * step; return; }
    state.x = goal;
    if (trip.step === "in") swap(true, () => { trip = { step: "inside" }; music(true); $("exit").hidden = false; $("exit").focus({ preventScroll: true }); });
    else { trip = null; hud(); $("door").focus({ preventScroll: true }); }
  }

  function arrive() { state.walking = false; state.x = stageX(state.target); state.from = state.target; hud(); }
  function go(d) {
    if (!playing || trip) return;
    let to;
    if (state.walking) { // turn around, or carry on
      if (d === state.dir) return;
      to = state.from; state.from = state.target;
    } else {
      to = state.target + d;
      if (to < 0 || to > LAST || (d > 0 && $("fwd").disabled)) return;
      state.from = state.target;
    }
    closePanel(false); state.target = to; state.dir = d; state.walking = true; hud();
  }
  $("back").onclick = () => go(-1); $("fwd").onclick = () => go(1);
  addEventListener("keydown", e => {
    if (!playing || /INPUT|TEXTAREA/.test(e.target.tagName) && e.key !== "Escape") return;
    if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "Escape") inside ? leave() : closePanel();
  });

  /* ---------- gifts: opened inside the scene ---------- */
  const panel = $("panel");
  function showPanel(cls, ...kids) {
    painter = null; panel.className = cls; panel.replaceChildren(...kids);
    if (cls !== "bare") panel.prepend(el("button", { className: "close", textContent: "×", ariaLabel: "Close", onclick: () => closePanel() }));
    panel.hidden = false; panel.scrollTop = 0; hud(); panel.focus({ preventScroll: true });
  }
  function closePanel(focus = true) {
    if (panel.hidden) return;
    painter = null; panel.hidden = true; panel.replaceChildren(); hud();
    if (focus && !$("gift").hidden) $("gift").focus();
  }
  const title = t => el("p", { className: "title", textContent: t });
  function paint(make) { const c = el("canvas"); painter = make(c); painterStart = 0; painterLast = -99; return c; }

  function charm() {
    const c = el("canvas", { className: "charm", width: 16, height: 24 }), g = c.getContext("2d");
    const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    r(6, 0, 1, 5, "#e0a83e"); r(9, 0, 1, 5, "#e0a83e"); r(6, 0, 4, 1, "#e0a83e"); r(3, 5, 10, 2, "#e0a83e"); r(2, 7, 12, 14, "#d3283a"); r(3, 21, 10, 1, "#a01a2c");
    r(5, 9, 6, 10, "#ffe7a8"); [[6, 11, 1, 2], [9, 11, 1, 2], [6, 12, 4, 2], [7, 14, 2, 2]].forEach(a => r(...a, "#d3283a")); r(7, 22, 2, 2, "#e0a83e");
    return c;
  }
  const GIFTS = {
    temple() {
      const t = C.temple;
      if (state.wish) return showPanel("card", title("“" + state.wish + "”"), el("p", { textContent: t.done }));
      const box = el("textarea", { placeholder: t.placeholder, maxLength: 200, ariaLabel: t.question });
      const form = el("form", { className: "slip" }, charm(), title(t.question), box, el("button", { className: "btn main", textContent: t.submit }));
      box.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
      let sent = false;
      form.onsubmit = e => {
        e.preventDefault(); const v = box.value.trim();
        if (!v) { box.placeholder = "You have to write something first!"; return box.focus(); }
        if (sent) return; sent = true; panel.style.overflow = "visible"; form.classList.add("offer");
        setTimeout(() => { state.wish = v; panel.style.overflow = ""; if (form.isConnected) GIFTS.temple(); else hud(); }, 1600);
      };
      showPanel("card", form); box.focus({ preventScroll: true });
    },
    newyork() { const c = paint(makeBouquet), p = painter; showPanel("card dark", c, el("p", { textContent: C.bouquet.caption })); painter = p; },
    philly() {
      const q = C.question;
      if (state.saidYes) return celebrate();
      const yes = el("button", { className: "btn main big", textContent: q.yes, onclick: () => { state.saidYes = true; showUntil = performance.now() + 14000; celebrate(); } });
      const no = el("button", { className: "btn big", id: "no", textContent: q.no, tabIndex: -1 });
      const arena = el("div", { id: "arena" }, yes, no);
      showPanel("card", title(q.ask), arena);
      const place = (b, x, y) => { b.style.left = x + "px"; b.style.top = y + "px"; b.pos = [x, y]; };
      const mid = (arena.clientHeight - yes.offsetHeight) / 2, yx = Math.max(6, arena.clientWidth * .28 - yes.offsetWidth / 2);
      place(yes, yx, mid); place(no, arena.clientWidth * .72 - no.offsetWidth / 2, mid);
      const flee = (px, py) => { // jump to the open spot furthest from the pointer
        const w = no.offsetWidth, h = no.offsetHeight; let best = null, score = -1;
        for (let i = 0; i < 40; i++) {
          const x = 6 + Math.random() * (arena.clientWidth - w - 12), y = 6 + Math.random() * (arena.clientHeight - h - 12);
          if (x < yx + yes.offsetWidth + 12 && x + w > yx - 12 && y < mid + yes.offsetHeight + 12 && y + h > mid - 12) continue;
          const d = Math.hypot(x + w / 2 - px, y + h / 2 - py) * (.7 + Math.random() * .3);
          if (d > score) { score = d; best = [x, y]; }
        }
        if (best) place(no, ...best);
      };
      const chase = e => {
        if (e.target === yes) return;
        const r = arena.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, [x, y] = no.pos;
        const dx = Math.max(x - px, 0, px - x - no.offsetWidth), dy = Math.max(y - py, 0, py - y - no.offsetHeight);
        if (Math.hypot(dx, dy) < 36) flee(px, py);
      };
      arena.onpointermove = chase; arena.onpointerdown = chase;
      no.onclick = e => { e.preventDefault(); flee(no.pos[0], no.pos[1]); };
    },
    sf() { showPanel("card", title(C.sf.title), el("p", { textContent: C.sf.text })); },
    summit() {
      const L = C.letter;
      const open = () => showPanel("card", el("div", { className: "letter" }, el("p", { textContent: L.greeting }), ...L.body.map(t => el("p", { textContent: t })), el("p", { textContent: L.signoff })));
      showPanel("card", el("button", { className: "envelope", ariaLabel: "Open the letter", onclick: open }, el("i"), el("b", { textContent: L.front })), el("p", { textContent: "Tap to open the letter" }));
    },
  };
  function celebrate() { const c = paint(makeHeart), p = painter; showPanel("bare", title(C.question.after), c); painter = p; showUntil = Math.max(showUntil, performance.now() + 6000); }
  $("gift").onclick = () => { const s = S[state.target]; if (GIFTS[s.id]) { GIFTS[s.id](); state.opened.add(s.id); hud(); } };

  /* ---------- fireworks ---------- */
  function fireworks(t, dt) {
    if (t < showUntil && t > nextRocket && !state.walking) {
      nextRocket = t + 260 + Math.random() * 380;
      const x = W * (.08 + Math.random() * .84), y = GY * (.1 + Math.random() * .45), heart = Math.random() < .35;
      const c = ["#ff5f94", "#ffd45c", "#8fe0ff", "#ffffff", "#c79bff", "#ff9a5c"][Math.random() * 6 | 0];
      for (let i = 0; i < 54; i++) {
        const a = i / 54 * Math.PI * 2, r = heart ? 1 : .35 + Math.random() * .75;
        const vx = heart ? Math.sin(a) ** 3 : Math.cos(a) * r, vy = heart ? -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 : Math.sin(a) * r;
        sparks.push({ x, y, vx: vx * 38, vy: vy * 38, life: 1.5, c });
      }
    }
    for (let i = sparks.length; i--;) {
      const s = sparks[i]; s.life -= dt; if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - 1.5 * dt; s.vy = s.vy * (1 - 1.5 * dt) + 10 * dt;
      ctx.globalAlpha = Math.min(1, s.life); ctx.fillStyle = s.c; const z = s.life > .7 ? 2 : 1; ctx.fillRect(Math.round(s.x), Math.round(s.y), z, z);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- main loop ---------- */
  function resize() {
    scale = Math.max(1, Math.min(innerWidth / 200, innerHeight / 180));
    W = Math.ceil(innerWidth / scale); H = Math.ceil(innerHeight / scale);
    canvas.width = W * 2; canvas.height = H * 2; ctx.setTransform(2, 0, 0, 2, 0, 0);
    GY = H - Math.round(Math.max(48, Math.min(170, innerHeight * .3) / scale));
    giftSize = Math.max(48, 25 * scale); $("gift").style.setProperty("--g", giftSize + "px");
    $("door").style.setProperty("--g", giftSize + "px"); $("door").style.setProperty("--lift", 34 * scale + "px"); // label sits above the roof, clear of the sign
    $("gift").style.setProperty("--lift", (scale < 4 ? Math.max(0, (C.character.displayHeight || 24) - 22) * scale : 0) + "px"); // keep the label off her face on phones
  }
  addEventListener("resize", resize); resize();
  function frame(t) {
    const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t;
    if (state.walking) {
      const goal = stageX(state.target), step = C.walkSpeed * dt;
      if (Math.abs(goal - state.x) <= step) arrive(); else state.x += Math.sign(goal - state.x) * step;
    }
    for (const f of Scenery.flowers) if (!f.at && playing && f.x < state.x + 22) f.at = t + (f.x < state.x - 60 ? -999 : 0);
    walkTrip(C.walkSpeed * dt);
    const camX = state.x + 16;
    if (inside) Scenery.rave(ctx, { W, H, GY, T: t });
    else { Scenery.draw(ctx, { ...state, walking: state.walking || !!trip && !fade, W, H, GY, camX, camH: height(state.x), T: t }); fireworks(t, dt); }
    if (fade) { // to black and back, swapping rooms in the middle
      const k = (performance.now() - fade.at) / 280;
      if (k >= 1 && !fade.done) { fade.done = true; fade.run(); }
      ctx.globalAlpha = Math.max(0, k < 1 ? k : 2 - k); ctx.fillStyle = "#07040d"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      if (k >= 2) fade = null;
    }
    const g = $("gift");
    if (!g.hidden) g.style.transform = `translate(${(stageX(state.target) + 38 - camX + W / 2) * innerWidth / W - giftSize / 2}px,${(GY - 11) * innerHeight / H - giftSize / 2}px)`;
    const dr = $("door");
    if (!dr.hidden) dr.style.transform = `translate(${(stageX(state.target) + Scenery.DOOR - camX + W / 2) * innerWidth / W - giftSize / 2}px,${(GY - 20) * innerHeight / H - giftSize / 2}px)`;
    if (painter && t - painterLast > 30) { painterStart ||= t; painterLast = t; painter(t - painterStart); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
