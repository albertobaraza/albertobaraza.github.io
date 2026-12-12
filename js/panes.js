// Moving between the two halves of the site. Projects (left) and Experience (right) are both in this
// one document (_layouts/site.html, "Two halves" in style.css), so going from one to the other never
// loads a page: the canvas slides sideways under the hanging nav, whose tags catch the wind of it.
// Three ways to move: the page tags, a swipe on a touch screen (the canvas follows the finger, and
// the other half comes in with it), and the browser's back and forward (each half has its own
// address, index.html or experience.html, which is also where a visit can start). From the top of
// the page the hero stays still while the rest slides: only its note and lede change, and the two
// profile pictures trade places. With the motion off, the halves just swap.
// Uses `motionOff` and `clamp` from main.js and `navPush` / `navJumped` from nav.js.
(() => {
  const root = document.documentElement;
  const canvas = document.querySelector(".panes");
  if (!canvas) return;

  const panes = {
    projects: canvas.querySelector(".pane--projects"),
    experience: canvas.querySelector(".pane--experience"),
  };
  const POS = { projects: 0, experience: 1 }; // where the canvas is (--pos) with each half on screen
  const otherOf = (name) => (name === "projects" ? "experience" : "projects");
  const paneOfUrl = (url) => (/\/experience(\.html)?$/.test(new URL(url, location.href).pathname) ? "experience" : "projects");
  const tagFor = (name) => document.querySelector(`.nav__links a[href="${name === "projects" ? "index.html" : "experience.html"}"]`);

  const SLIDE_MS = 800; // a whole slide, from a tag or the browser's back and forward
  const SETTLE_MS = 550; // the most a let-go swipe takes to finish (or go back)
  const AVATAR_APART = 0.12; // of the big picture's size: how far the pictures ease apart as they trade places
  const AVATAR_SWELL = 0.06; // and how much the one coming forward swells (the other shrinks as much)

  let current = root.dataset.pane === "experience" ? "experience" : "projects";

  // A CSS cubic-bezier as a function of time (0..1), solved by halving
  const cubicBezier = (x1, y1, x2, y2) => {
    const at = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (at(mid, x1, x2) < x) lo = mid;
        else hi = mid;
      }
      return at((lo + hi) / 2, y1, y2);
    };
  };
  const slideEase = cubicBezier(0.7, 0, 0.2, 1); // slow start, long glide: a whole slide
  const settleEase = (k) => 1 - (1 - k) ** 3; // already moving: it only slows down

  // The half that is not on screen keeps its hero finished: it never fades or rises in as it arrives
  const finishHero = (pane) => pane.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("is-visible"));
  finishHero(panes[otherOf(current)]);

  // ------------------------------------------------------------------ the move

  // The slide under way: { from, to, pos, heroStill, avatars }. `from` is the half that was on
  // screen when it started; `to` the one it is heading for (it can turn back to `from`).
  let move = null;
  let frame = 0;

  // The pictures in the half that is leaving go to where the other half has them: measured from
  // each half's own stage, which both halves draw in the same place.
  const measureAvatars = (fromPane, toPane) => {
    const fromStage = fromPane.querySelector(".hero__stage");
    const toStage = toPane.querySelector(".hero__stage");
    if (!fromStage || !toStage) return [];
    const a = fromStage.getBoundingClientRect();
    const b = toStage.getBoundingClientRect();
    const size = Math.max(...[...fromStage.querySelectorAll(".hero__avatar")].map((el) => el.getBoundingClientRect().width));
    return ["github", "linkedin"].flatMap((name, i) => {
      const el = fromStage.querySelector(`.hero__avatar--${name}`);
      const there = toStage.querySelector(`.hero__avatar--${name}`);
      if (!el || !there || el.hidden || there.hidden) return [];
      const r = el.getBoundingClientRect();
      const q = there.getBoundingClientRect();
      if (!r.width || !q.width) return [];
      return [{
        el,
        dx: q.left + q.width / 2 - b.left - (r.left + r.width / 2 - a.left),
        dy: q.top + q.height / 2 - b.top - (r.top + r.height / 2 - a.top),
        scale: q.width / r.width,
        side: i ? 1 : -1, // GitHub keeps the left, LinkedIn the right
        forward: there.classList.contains("is-lead"),
        apart: AVATAR_APART * size,
      }];
    });
  };

  const begin = (to) => {
    const from = current;
    const lift = window.scrollY;
    // From the top of the page the hero stays still (scrolled down it is not on screen)
    const heroStill = lift <= 2 && !motionOff();
    move = { from, to, pos: POS[from], heroStill, avatars: [] };
    canvas.style.setProperty("--pane-w", `${canvas.clientWidth}px`);
    canvas.style.setProperty("--t", "0");
    // The half coming in shows its top, wherever this one is scrolled to
    panes[otherOf(from)].style.setProperty("--lift", `${lift}px`);
    canvas.classList.add("is-moving");
    canvas.classList.toggle("hero-still", heroStill);
    if (heroStill) move.avatars = measureAvatars(panes[from], panes[otherOf(from)]);
  };

  const render = (pos) => {
    const t = Math.abs(pos - POS[move.from]); // how far the canvas is from where it started, 0..1
    window.navPush?.(move.pos - pos); // the canvas moves left as --pos grows
    move.pos = pos;
    root.style.setProperty("--pos", String(pos));
    canvas.style.setProperty("--t", String(t));
    const bulge = Math.sin(Math.PI * t);
    for (const a of move.avatars) {
      const scale = (1 + (a.scale - 1) * t) * (1 + (a.forward ? 1 : -1) * AVATAR_SWELL * bulge);
      a.el.style.translate = `${a.dx * t + a.side * a.apart * bulge}px ${a.dy * t}px`;
      a.el.style.scale = String(scale);
      // Halfway, while they are furthest apart, the one coming forward goes in front
      a.el.style.zIndex = t >= 0.5 ? (a.forward ? "2" : "1") : "";
    }
  };

  const describe = (name) => {
    const pane = panes[name];
    const title = document.querySelector("title");
    const description = document.querySelector('meta[name="description"]');
    if (title) {
      title.dataset.i18n = pane.dataset.titleKey;
      title.textContent = window.i18n.t(pane.dataset.titleKey);
    }
    if (description) {
      description.dataset.i18nContent = pane.dataset.descriptionKey;
      description.setAttribute("content", window.i18n.t(pane.dataset.descriptionKey));
    }
    ["projects", "experience"].forEach((n) => {
      const tag = tagFor(n);
      if (!tag) return;
      if (n === name) tag.setAttribute("aria-current", "page");
      else tag.removeAttribute("aria-current");
    });
  };

  const finish = () => {
    const { from, to, avatars } = move;
    for (const a of avatars) {
      a.el.style.translate = "";
      a.el.style.scale = "";
      a.el.style.zIndex = "";
    }
    // All in one go, before the next paint: the half that came in takes the page's flow, and the
    // page goes back to its top, which is where that half was showing from
    if (to !== from) {
      panes[from].classList.remove("is-current");
      panes[from].inert = true;
      panes[to].classList.add("is-current");
      panes[to].inert = false;
      root.dataset.pane = to;
      current = to;
      window.scrollTo({ top: 0, behavior: "instant" });
      window.navJumped?.(); // a jump, not a scroll: no gust through the tags
      describe(to);
      finishHero(panes[from]);
      // Visit statistics count each half as its own page
      try {
        window.goatcounter?.count?.();
      } catch {
        // not loaded (blocked, offline): nothing to count with
      }
    }
    panes.projects.style.removeProperty("--lift");
    panes.experience.style.removeProperty("--lift");
    root.style.removeProperty("--pos");
    canvas.classList.remove("is-moving", "hero-still");
    canvas.style.removeProperty("--t");
    canvas.style.removeProperty("--pane-w");
    move = null;
  };

  // From where the canvas is now to `to`, over `ms`, along `ease`
  const glide = (to, ms, ease) => {
    cancelAnimationFrame(frame);
    move.to = to;
    const start = move.pos;
    const end = POS[to];
    if (motionOff() || ms <= 0 || start === end) {
      if (!motionOff()) render(end);
      finish();
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      render(start + (end - start) * ease(k));
      if (k < 1) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        finish();
      }
    };
    frame = requestAnimationFrame(step);
  };

  // Go to a half: from a tag, or from the browser's back and forward (record: false, the browser
  // already moved its address)
  const go = (to, { record = true } = {}) => {
    if (!move && to === current) return;
    if (record) history.pushState({ pane: to }, "", panes[to].dataset.href);
    describe(to); // the tag lights up as the slide starts, not when it ends
    if (!move) begin(to);
    glide(to, SLIDE_MS * Math.abs(POS[to] - move.pos), slideEase);
  };

  // This visit's first address knows its half too, so going back to it comes back here
  history.replaceState({ ...(history.state || {}), pane: current }, "");
  // Each half starts at its top when it comes in; the browser putting back an old scroll position
  // in the middle of a slide would fight it
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  window.addEventListener("popstate", (e) => {
    const to = e.state?.pane || paneOfUrl(location.href);
    if (to !== (move ? move.to : current)) go(to, { record: false });
  });

  // The page tags. A new tab, a new window or a download (a modifier key, the middle button) is the
  // browser's business; the tag of the half on screen takes the page back to its top.
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const tag = e.target instanceof Element ? e.target.closest(".nav__links a.hang--page") : null;
    if (!tag) return;
    e.preventDefault();
    const to = paneOfUrl(tag.href);
    if (!move && to === current) {
      window.scrollTo({ top: 0, behavior: motionOff() ? "instant" : "smooth" });
      return;
    }
    go(to);
  });

  // ------------------------------------------------------------------ swipe

  // On Projects a swipe to the left brings Experience in, on Experience a swipe to the right brings
  // Projects back, with the canvas under the finger all the way. Only clearly sideways swipes count;
  // anything more upright is the page scrolling, as always, and a swipe toward the side with no
  // half is left to the browser (which may have its own use for it: back). A swipe does not start
  // on what a finger drags by itself: the hanging tags and the motion switch, the duck's corner,
  // the career pipeline (it scrolls sideways on a phone), anything else that scrolls sideways, nor
  // within reach of the screen's edges, where the system's own back gesture lives. Let go far
  // enough (or flicked), the slide finishes; otherwise it goes back. With the motion off the canvas
  // does not follow the finger, and a long enough swipe swaps the halves. Touch only: a mouse drag
  // selects text, as it should.
  const SLOP = 10; // px the finger moves before the gesture is read as sideways or not
  const SIDEWAYS = 2; // at least this many times wider than tall to count as a swipe (under ~27°)
  const EDGE = 28; // px at each side of the screen left to the system's back gesture
  const COMMIT = 0.25; // of the screen's width: a slow swipe this long changes half
  const FLICK = 0.45; // px/ms: a quick flick this fast changes half sooner...
  const FLICK_MIN = 40; // ...once it has gone this far
  const NOT_HERE = ".hang, .motion-toggle, .peel__zone, .pipeline, input, textarea, select, [contenteditable]";

  // Something between the finger and the page that scrolls sideways itself
  const scrollsSideways = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  };

  let swipe = null; // the finger being watched: { id, x0, y0, toward, sideways, dx, trail }

  document.addEventListener(
    "touchstart",
    (e) => {
      if (swipe?.sideways && move) glide(move.from, SETTLE_MS / 2, settleEase); // a second finger: not a swipe any more
      swipe = null;
      if (e.touches.length !== 1 || move) return;
      if ((window.visualViewport?.scale ?? 1) > 1.01) return; // zoomed in: a sideways drag pans the zoom
      const t = e.touches[0];
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) return;
      const target = e.target instanceof Element ? e.target : e.target.parentElement;
      if (!target || target.closest(NOT_HERE) || scrollsSideways(target)) return;
      const toward = current === "projects" ? -1 : 1; // the way the finger moves to reach the other half
      swipe = { id: t.identifier, x0: t.clientX, y0: t.clientY, toward, sideways: false, dx: 0, trail: [] };
    },
    { passive: true }
  );

  // Not passive: once a swipe is sideways, the page must not scroll up or down with it
  document.addEventListener(
    "touchmove",
    (e) => {
      if (!swipe) return;
      const t = [...e.touches].find((touch) => touch.identifier === swipe.id);
      if (!t || e.touches.length !== 1) {
        if (swipe.sideways && move) glide(move.from, SETTLE_MS / 2, settleEase);
        swipe = null;
        return;
      }
      const dx = t.clientX - swipe.x0;
      const dy = t.clientY - swipe.y0;
      if (!swipe.sideways) {
        if (Math.hypot(dx, dy) < SLOP) return;
        // Upright enough to be a scroll, the page is scrolling already, or heading for the side
        // with no half: leave it alone
        if (Math.abs(dx) < Math.abs(dy) * SIDEWAYS || Math.sign(dx) !== swipe.toward || !e.cancelable || move) {
          swipe = null;
          return;
        }
        swipe.sideways = true;
        swipe.x0 = t.clientX - Math.sign(dx) * 0.01; // from here on the canvas moves with the finger, without a jump
        begin(otherOf(current));
      }
      if (e.cancelable) e.preventDefault();
      swipe.dx = t.clientX - swipe.x0;
      const now = e.timeStamp;
      swipe.trail.push({ x: t.clientX, time: now });
      while (swipe.trail.length > 2 && now - swipe.trail[0].time > 100) swipe.trail.shift();
      if (!motionOff()) {
        const width = canvas.clientWidth || window.innerWidth;
        const along = clamp((swipe.dx * swipe.toward) / width, 0, 1); // 0 where it started, 1 the other half
        render(POS[move.from] + (POS[move.to] - POS[move.from]) * along);
      }
    },
    { passive: false }
  );

  const end = (e) => {
    if (!swipe || ![...e.changedTouches].some((touch) => touch.identifier === swipe.id)) return;
    const { sideways, dx, trail, toward } = swipe;
    swipe = null;
    if (!sideways || !move) return;
    // Speed over the last tenth of a second, in px/ms, toward the other half
    const first = trail[0];
    const last = trail[trail.length - 1];
    const speed = last && last.time > first.time ? ((last.x - first.x) / (last.time - first.time)) * toward : 0;
    const far = dx * toward;
    const width = canvas.clientWidth || window.innerWidth;
    const commit = e.type === "touchend" && (far > width * COMMIT || (speed > FLICK && far > FLICK_MIN)) && speed > -FLICK;
    const to = commit ? move.to : move.from;
    if (commit) {
      history.pushState({ pane: to }, "", panes[to].dataset.href);
      describe(to);
    }
    // The rest of the way: as quick as the finger was going, or a little quicker; never long
    const left = Math.abs(POS[to] - move.pos) * width;
    const ms = clamp(left / Math.max(Math.abs(speed), 1.2), 120, SETTLE_MS);
    glide(to, ms, settleEase);
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
})();
