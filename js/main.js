/* SOUTHERN FRUIT — transitions + zine viewer (plain JavaScript) */

(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = (id) => VOLUMES.find((v) => v.id === Number(id));
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

  /* ---------- the full-screen color flash ---------- */
  const flash = document.createElement("div");
  flash.className = "flash";
  document.body.appendChild(flash);

  /* Click a fruit: tint it, zoom it, flood the screen, then go. */
  async function goToVolume(link) {
    const vol = byId(link.dataset.volume);
    if (!vol || document.body.classList.contains("leaving")) return;

    const rect = link.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    document.body.classList.add("leaving");
    link.classList.add("chosen");
    document.documentElement.style.setProperty("--flash", vol.color);

    // 1. fruit turns the volume's hue
    await wait(280);
    // 2. fruit zooms in
    link.classList.add("zoom");
    await wait(320);
    // 3. color floods out from the fruit
    flash.style.setProperty("--x", x + "px");
    flash.style.setProperty("--y", y + "px");
    void flash.offsetWidth; // start the circle from the fruit's position
    flash.classList.add("grow");
    await wait(560);

    try { sessionStorage.setItem("sf-arrive", vol.color); } catch (e) {}
    window.location.href = link.getAttribute("href");
  }

  // On a volume page, mark that volume's fruit in the menu as current.
  const current = document.body.dataset.volume;
  if (current) {
    const here = document.querySelector(`.menu a.fruit[data-volume="${current}"]`);
    if (here) here.setAttribute("aria-current", "page");
  }

  document.querySelectorAll("a.fruit").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let new-tab clicks work
      if (link.getAttribute("aria-current") === "page") { e.preventDefault(); return; }
      e.preventDefault();
      goToVolume(link);
    });
  });

  // Coming back with the browser's back button: undo the leaving state.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      document.body.classList.remove("leaving");
      flash.classList.remove("grow", "full");
      document.querySelectorAll(".fruit.chosen").forEach((l) => l.classList.remove("chosen", "zoom"));
    }
  });


  /* ---------- landing intro: fruit spill in, fill the page, shrink into the four ----------
     Drawn on one canvas (one layer, one paint per frame) so it stays smooth on any machine. */
  if (document.documentElement.classList.contains("intro") && document.querySelector(".landing")) {
    const root = document.documentElement;
    const spots = [...document.querySelectorAll(".fruit-row a.fruit")];
    const pics = spots.map((sp) => sp.querySelector("img.gray"));
    const canvas = document.createElement("canvas");
    canvas.className = "spill";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const W = innerWidth, H = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = "high";

    const rand = (a, b) => a + Math.random() * (b - a);
    const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    const COUNT = Math.round(Math.min(46, Math.max(24, (W * H) / 30000)));
    const cols = Math.ceil(Math.sqrt(COUNT * W / H)), rows = Math.ceil(COUNT / cols);
    const cells = shuffle([...Array(cols * rows).keys()]).slice(0, COUNT);
    const kinds = shuffle([...Array(COUNT).keys()].map((k) => k % spots.length));
    const heroIdx = spots.map((_, i) => kinds.indexOf(i));
    const DUR = 2400, LAND = 0.46;
    const outCubic = (t) => 1 - Math.pow(1 - t, 3);
    const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;

    const fruit = [];
    for (let k = 0; k < COUNT; k++) {
      const kind = kinds[k], tr = spots[kind].getBoundingClientRect(), pic = pics[kind];
      const hero = heroIdx.includes(k);
      const w = rand(0.09, 0.22) * Math.max(W, H * 1.2);
      const ratio = (pic.naturalHeight || 1) / (pic.naturalWidth || 1);
      const from = [
        [rand(-0.1, 1.1) * W, -w - rand(30, 250)],
        [W + w + rand(30, 250), rand(-0.1, 1.1) * H],
        [rand(-0.1, 1.1) * W, H + w + rand(30, 250)],
        [-w - rand(30, 250), rand(-0.1, 1.1) * H],
      ][Math.floor(Math.random() * 4)];
      const cell = cells[k], c = cell % cols, r = Math.floor(cell / cols);
      fruit.push({
        pic, hero, w, h: w * ratio,
        from, land: [((c + rand(-0.3, 1.3)) / cols) * W, ((r + rand(-0.3, 1.3)) / rows) * H],
        to: [tr.left + tr.width / 2, tr.top + tr.height / 2],
        endScale: hero ? tr.width / w : 0.02,
        spin: rand(-9, 9), rest: rand(-0.6, 0.6),
        delay: hero ? 200 : rand(0, 220),
      });
    }
    fruit.sort((a, b) => a.hero - b.hero);           // the four leaders draw on top

    let t0 = null, raf = 0, finished = false, textShown = false;
    function frame(now) {
      if (finished) return;
      if (t0 === null) t0 = now;
      const el = now - t0;
      ctx.clearRect(0, 0, W, H);
      let allDone = true;
      for (const f of fruit) {
        const t = Math.min(1, Math.max(0, (el - f.delay) / DUR));
        if (t < 1) allDone = false;
        let x, y, rot, sc;
        if (t <= LAND) {
          const u = outCubic(t / LAND);
          x = lerp(f.from[0], f.land[0], u); y = lerp(f.from[1], f.land[1], u);
          rot = lerp(f.spin, f.rest, u); sc = 1;
        } else {
          const u = inOut((t - LAND) / (1 - LAND));
          x = lerp(f.land[0], f.to[0], u); y = lerp(f.land[1], f.to[1], u);
          rot = lerp(f.rest, 0, u); sc = lerp(1, f.endScale, u);
        }
        if (sc < 0.03) continue;
        ctx.save();
        ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.drawImage(f.pic, -f.w / 2, -f.h / 2, f.w, f.h);
        ctx.restore();
      }
      if (!textShown && el > DUR * 0.82) { textShown = true; root.classList.add("intro-text"); }
      if (allDone) return done();
      raf = requestAnimationFrame(frame);
    }
    function done() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      root.classList.remove("intro");
      root.classList.add("intro-done", "intro-text");
      canvas.remove();
    }
    // start right away (the four small pictures are already on the page)
    const ready = pics.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; })));
    Promise.race([Promise.all(ready), new Promise((r) => setTimeout(r, 300))]).then(() => { raf = requestAnimationFrame(frame); });
    setTimeout(done, 4500);                                // safety net
    addEventListener("pointerdown", done, { once: true }); // click or key skips it
    addEventListener("keydown", done, { once: true });
  }

  /* ---------- shared: one zine page, on its paper color ---------- */
  function pageEl(vol, i, loading) {
    const img = document.createElement("img");
    img.src = vol.pages[i];
    img.alt = `${vol.name}, page ${i + 1}`;
    img.decoding = "async";
    if (loading) img.loading = loading;
    if ((vol.untinted || []).includes(i + 1)) return img;
    const tint = document.createElement("span");      // pages sit on the volume's paper color
    tint.className = "tint";
    tint.appendChild(img);
    return tint;
  }
  const wideMQ = window.matchMedia("(min-width: 900px)");
  function spreads(vol) {                               // cover alone, then 2–3, 4–5 ... like the printed zine
    const n = vol.pages.length, out = [[0]];
    if (!wideMQ.matches) { for (let i = 1; i < n; i++) out.push([i]); return out; }
    for (let i = 1; i < n; i += 2) out.push(i + 1 < n ? [i, i + 1] : [i]);
    return out;
  }

  /* ---------- volume page: arrival + scrolling editorial read ---------- */
  const here = document.body.dataset.volume ? byId(document.body.dataset.volume) : null;
  if (here) {
    document.documentElement.style.setProperty("--vol", here.color);

    // Arrival: the screen starts in the volume color, then fades away.
    let arriveColor = null;
    try { arriveColor = sessionStorage.getItem("sf-arrive"); sessionStorage.removeItem("sf-arrive"); } catch (e) {}
    if (arriveColor && !reduceMotion) {
      document.documentElement.style.setProperty("--flash", arriveColor);
      flash.classList.add("full");
      document.body.classList.add("arriving");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        flash.classList.add("fade");
        setTimeout(() => { flash.classList.remove("full", "fade"); document.body.classList.remove("arriving"); }, 700);
      }));
    }

    const read = document.querySelector(".read");
    if (read) buildRead(read, here);
  }

  function buildRead(root, vol) {
    const next = VOLUMES[(VOLUMES.indexOf(vol) + 1) % VOLUMES.length];
    root.innerHTML = `
      <div class="read-pages"></div>
      <footer class="read-end">
        <p class="read-kicker">The end of ${vol.name}</p>
        <a class="buy read-buy" href="shop-zines.html#vol-${vol.id}">Get it in print · <span data-price="zine">$12</span></a>
        <a class="read-next" href="volume-${next.id}.html" data-volume="${next.id}">Next: ${next.name} →</a>
      </footer>`;

    const bar = document.createElement("div");
    bar.className = "read-progress";
    document.body.appendChild(bar);

    const list = root.querySelector(".read-pages");
    let io = null;
    function render() {
      list.innerHTML = "";
      if (io) io.disconnect();
      io = "IntersectionObserver" in window && !reduceMotion
        ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" })
        : null;
      spreads(vol).forEach((view, k) => {
        const fig = document.createElement("figure");
        fig.className = "read-spread" + (view.length === 2 ? " spread" : "") + (k === 0 ? " is-cover" : "");
        const row = document.createElement("div");
        row.className = "read-row";
        view.forEach((i) => row.appendChild(pageEl(vol, i, k < 2 ? "eager" : "lazy")));
        const cap = document.createElement("figcaption");
        cap.textContent = view[0] === 0 ? "Cover" : view.map((i) => i + 1).join("–");
        fig.append(row, cap);
        list.appendChild(fig);
        if (io) io.observe(fig); else fig.classList.add("in");
      });
    }
    render();
    wideMQ.addEventListener("change", render);

    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // "Next volume" plays the same fruit transition as the menu
    const nx = root.querySelector(".read-next");
    nx.addEventListener("click", (e) => {
      const fruit = document.querySelector(`.menu a.fruit[data-volume="${next.id}"]`);
      if (fruit && !e.metaKey && !e.ctrlKey) { e.preventDefault(); window.scrollTo({ top: 0 }); fruit.click(); }
    });
  }

  /* ---------- flipbook: click-through viewer, used in the shop ---------- */
  window.SFFlipbook = function (viewer, startVol) {
    let vol = startVol;
    const stage = viewer.querySelector(".stage");
    const prevBtn = viewer.querySelector(".prev");
    const nextBtn = viewer.querySelector(".next");
    const counter = viewer.querySelector(".counter");
    let pages = vol.pages;
    const wide = wideMQ;

    // A "view" is what's on screen at once: one page, or a two-page spread.
    // Wide screens: cover alone, then 2–3, 4–5 ... like the printed zine.
    let views = [];
    let at = 0;

    function buildViews() {
      views = [];
      if (!wide.matches) {
        pages.forEach((_, i) => views.push([i]));
      } else {
        views.push([0]);
        for (let i = 1; i < pages.length; i += 2) {
          views.push(i + 1 < pages.length ? [i, i + 1] : [i]);
        }
      }
    }

    function makeView(view) {
      const el = document.createElement("div");
      el.className = "page" + (view.length === 2 ? " spread" : "");
      view.forEach((i) => {
        const img = document.createElement("img");
        img.src = pages[i];
        img.alt = `${vol.name}, page ${i + 1}`;
        img.decoding = "async";
        if (!(vol.untinted || []).includes(i + 1)) {
          // pages sit on the volume's paper color, like the printed zine
          const tint = document.createElement("span");
          tint.className = "tint";
          tint.appendChild(img);
          el.appendChild(tint);
        } else {
          el.appendChild(img);
        }
      });
      return el;
    }

    function show(newAt, dir) {
      if (newAt < 0 || newAt >= views.length) return;
      at = newAt;
      const view = views[at];

      stage.style.setProperty("--n", view.length);
      const old = stage.querySelector(".page:not(.out)");
      const el = makeView(view);
      if (dir) el.classList.add(dir > 0 ? "in-next" : "in-prev");
      stage.appendChild(el);

      if (old) {
        old.classList.add("out", dir > 0 ? "out-next" : "out-prev");
        setTimeout(() => old.remove(), reduceMotion || !dir ? 0 : 450);
      }

      prevBtn.disabled = at === 0;
      nextBtn.disabled = at === views.length - 1;
      const label = view[0] === 0 ? "Cover" : view.map((i) => i + 1).join("–");
      counter.textContent = `${label}  ·  ${pages.length} pages`;

      // preload the next and previous views so flipping feels instant
      [views[at - 1], views[at + 1]].forEach((v) => v && v.forEach((i) => { new Image().src = pages[i]; }));
    }

    prevBtn.addEventListener("click", () => show(at - 1, -1));
    nextBtn.addEventListener("click", () => show(at + 1, 1));

    document.addEventListener("keydown", (e) => {
      if (document.body.classList.contains("bag-open")) return;
      if (e.key === "ArrowRight") show(at + 1, 1);
      if (e.key === "ArrowLeft") show(at - 1, -1);
    });

    // swipe on phones
    let startX = null;
    stage.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) dx < 0 ? show(at + 1, 1) : show(at - 1, -1);
      startX = null;
    });

    // switching between spreads and single pages keeps your place
    wide.addEventListener("change", () => {
      const page = views[at][0];
      buildViews();
      show(Math.max(0, views.findIndex((v) => v.includes(page))), 0);
    });

    buildViews();
    show(0, 0);
    return {
      setVolume(v) { vol = v; pages = v.pages; buildViews(); show(0, 0); },
    };
  };
})();
