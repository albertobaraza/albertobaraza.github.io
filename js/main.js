// Shared by every page: footer year, scroll reveal, theme toggle, the page-to-page slide opt-out,
// the touch swipe between the pages (the hanging nav is in nav.js).
// Page-specific behavior lives in nav.js, home.js, duck.js and experience.js, which load after
// this file and rely on `reducedMotion` and the small helpers below (top-level consts are shared
// across classic scripts, so don't redeclare them there).
document.getElementById("year").textContent = new Date().getFullYear();

// The profile pictures above the name (both pages' heroes). One that is missing (or fails to load)
// is simply left out, so the other still shows on its own, never a broken-image icon.
document.querySelectorAll(".hero__avatar").forEach((img) => {
  const leaveOut = () => { img.hidden = true; };
  if (img.complete && img.naturalWidth === 0) leaveOut();
  else img.addEventListener("error", leaveOut, { once: true });
});

// Visit counter in the footer. GoatCounter, which these pages already report to, can hand its own
// total back, but only once "allow using the visitor counter" is switched on in its dashboard.
// Until then (it answers 403), and whenever the request is blocked or fails, nothing is shown at
// all, never an empty label. The address comes from the tracker's own script tag.
const visitCountEl = document.getElementById("visit-count");
const goatCounterScript = document.querySelector("script[data-goatcounter]");

if (visitCountEl && goatCounterScript) {
  let visits = null;
  const showVisits = () => {
    if (visits === null) return;
    const text = window.i18n.t(visits === 1 ? "footer-visit" : "footer-visits");
    visitCountEl.textContent = text.replace("{n}", visits.toLocaleString(window.i18n.getLang()));
    visitCountEl.hidden = false;
  };

  fetch(goatCounterScript.dataset.goatcounter.replace(/\/count$/, "/counter/TOTAL.json"), { credentials: "omit" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      // Unique visitors if it says so, else the plain count. It arrives formatted ("1 234"), so keep the digits.
      const n = data ? parseInt(String(data.count_unique ?? data.count).replace(/\D/g, ""), 10) : NaN;
      if (Number.isFinite(n) && n >= 1) {
        visits = n;
        showVisits();
      }
    })
    .catch(() => { /* blocked or offline: no counter */ });

  document.addEventListener("langchange", showVisits);
}

// The system asks for less motion. What actually decides whether things move is motionOff(): this,
// or the switch by the hanging nav (nav.js), which fires "motionchange" on document when it flips.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motionOff = () => document.documentElement.classList.contains("motion-off");

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// fn, wrapped so that however often it is called, it runs once, on the next frame
const perFrame = (fn) => {
  let frame = 0;
  return () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      fn();
    });
  };
};

// Calls fn when the window's width changes. Phones fire `resize` whenever the address bar slides
// in or out, which happens while scrolling, and only the height changes then.
const onWidthChange = (fn) => {
  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    fn();
  });
};

// A JSON file, rejected on a failed status. With `ifMissing` in the options, a 404 gives that
// instead: the file simply isn't there.
const fetchJson = (url, options = {}) =>
  fetch(url).then((res) => {
    if (res.status === 404 && "ifMissing" in options) return options.ifMissing;
    return res.ok ? res.json() : Promise.reject(res.status);
  });

// Scroll-reveal animations. `observeReveal` is also used by home.js for elements it
// creates after load (e.g. the GitHub repo stations). The ones that come into view together
// appear one after another, in page order (the hero's name, then its intro); one that scrolls
// into view on its own appears at once. The delay goes once it has appeared, so it never holds
// back anything else the element animates later.
const REVEAL_STAGGER_MS = 80;
const revealObserver =
  motionOff() || !("IntersectionObserver" in window)
    ? null
    : new IntersectionObserver(
        (entries) => {
          const shown = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target)
            .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
          shown.forEach((el, i) => {
            revealObserver.unobserve(el);
            if (i) {
              el.style.transitionDelay = `${i * REVEAL_STAGGER_MS}ms`;
              const done = () => (el.style.transitionDelay = "");
              el.addEventListener("transitionend", done, { once: true });
              el.addEventListener("transitioncancel", done, { once: true }); // e.g. moved mid-way by a re-sort
            }
            el.classList.add("is-visible");
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
      );

const observeReveal = (el) => {
  if (revealObserver) revealObserver.observe(el);
  else el.classList.add("is-visible");
};

document.querySelectorAll(".reveal").forEach(observeReveal);

// Manual dark/light/system theme toggle. "system" means no explicit
// override: no data-theme attribute, no localStorage entry, and the
// prefers-color-scheme media queries in the CSS take over.
const themeButtons = document.querySelectorAll(".theme-toggle__btn");

const getThemeSetting = () => {
  const stored = document.documentElement.getAttribute("data-theme");
  return stored === "light" || stored === "dark" ? stored : "system";
};

const updateThemeButtons = () => {
  const current = getThemeSetting();
  themeButtons.forEach((btn) => {
    const active = btn.dataset.themeValue === current;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
};

updateThemeButtons();

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.dataset.themeValue;
    if (next === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", next);

    // Applied first, so the toggle still works when storage is blocked (it just isn't remembered)
    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      // storage blocked
    }
    updateThemeButtons();
  });
});

// The sideways slide between Projects and Experience is plain CSS (see "Page-to-page slide" in
// style.css). Two cases should not play it: a link to the page you are already on (it would slide
// the same page past itself), and when motion is off (motionOff). Otherwise this also says
// whether the name stays still (see the end of "Page-to-page slide" in style.css).
window.addEventListener("pageswap", (event) => {
  if (!event.viewTransition) return;
  try {
    const pageOf = (url) => (/\/experience(\.html)?$/.test(new URL(url).pathname) ? "experience" : "projects");
    const samePage = event.activation && pageOf(event.activation.entry.url) === pageOf(location.href);
    if (samePage || motionOff()) {
      event.viewTransition.skipTransition();
      return;
    }
    // The name stays still while the rest slides, but only from the top of the page: scrolled down it
    // is not on screen, and a name that flies in from above would be worse than one that slides.
    // Both pages need to agree: this one gets the class now, before its picture is taken, and the
    // next one finds the note in its head script (a transition's types are not passed on). The note
    // also tells it a slide is coming, so it can finish its scripts before its first paint.
    const atTop = window.scrollY <= 2;
    let noted = false;
    try {
      sessionStorage.setItem("slide-note", `${Date.now()}:${atTop ? "hero" : "plain"}`);
      noted = true;
    } catch {
      // storage blocked: the next page can't be told, so the hero just slides with the page
    }
    document.documentElement.classList.toggle("slide-hero", atTop && noted);
  } catch {
    // an odd URL or a missing API: let the browser do what it would have done
  }
});

// Swipe between the two pages on a touch screen. Projects is the left half of the canvas and
// Experience the right one, so on Projects a swipe to the left brings Experience in, and on
// Experience a swipe to the right brings Projects back: the same as tapping the other page's tag,
// slide included. Only clearly sideways swipes count; anything more upright is the page scrolling,
// as always, and a swipe toward the side with no page is left to the browser. A swipe does not
// start on what a finger drags by itself: the hanging tags and the motion switch, the duck's corner,
// the career pipeline (it scrolls sideways on a phone), anything else that scrolls sideways, nor
// within reach of the screen's edges, where the system's own back gesture lives. A link is fine (most
// of Projects is links): a finger that moves never follows it.
// While the finger moves the page follows it a little, with growing resistance, and it springs back
// if the swipe is let go short. With motion off nothing follows; a swipe still changes page. Touch
// only: a mouse drag selects text, as it should.
(() => {
  const onProjects = document.body.classList.contains("home");
  const other = document.querySelector(`.nav__links a[href="${onProjects ? "experience.html" : "index.html"}"]`);
  if (!other) return;

  const TOWARD = onProjects ? -1 : 1; // the way the finger moves to reach the other page
  const SLOP = 10; // px the finger moves before the gesture is read as sideways or not
  const SIDEWAYS = 2; // at least this many times wider than tall to count as a swipe (under ~27°)
  const EDGE = 28; // px at each side of the screen left to the system's back gesture
  const COMMIT = 0.25; // of the screen's width: a slow swipe this long changes page
  const FLICK = 0.45; // px/ms: a quick flick this fast changes page sooner...
  const FLICK_MIN = 40; // ...once it has gone this far
  const SETTLE_MS = 450; // the spring back (the CSS transition), with a little to spare

  const root = document.documentElement;
  const NOT_HERE = ".hang, .motion-toggle, .peel__zone, .pipeline, input, textarea, select, [contenteditable]";

  // Something between the finger and the page that scrolls sideways itself
  const scrollsSideways = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  };

  const sliding = () => {
    try {
      return root.matches(":active-view-transition");
    } catch {
      return false; // a browser that doesn't know it has no slide running either
    }
  };

  // How far the page follows a finger dx px away: about as far at first, then less and less, never
  // past `limit`. A finger that turns back past where it started finds a third of the room there.
  const follow = (dx) => {
    const limit = Math.min(window.innerWidth * 0.3, 120) * (Math.sign(dx) === TOWARD ? 1 : 0.35);
    const x = Math.abs(dx);
    return Math.sign(dx) * limit * (1 - 1 / (x / limit + 1));
  };

  let swipe = null; // the finger being watched: { id, x0, y0, sideways, dx, trail }
  let settle = 0;

  const place = (px) => root.style.setProperty("--swipe-x", `${px.toFixed(1)}px`);

  const reset = () => {
    clearTimeout(settle);
    root.classList.remove("is-swiping", "swipe-settle");
    root.style.removeProperty("--swipe-x");
  };

  const springBack = () => {
    root.classList.add("swipe-settle");
    place(0);
    clearTimeout(settle);
    settle = setTimeout(reset, motionOff() ? 0 : SETTLE_MS);
  };

  document.addEventListener(
    "touchstart",
    (e) => {
      if (swipe?.sideways) springBack(); // a second finger joined in: not a swipe any more
      swipe = null;
      if (e.touches.length !== 1 || sliding()) return;
      if ((window.visualViewport?.scale ?? 1) > 1.01) return; // zoomed in: a sideways drag pans the zoom
      const t = e.touches[0];
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) return;
      const target = e.target instanceof Element ? e.target : e.target.parentElement;
      if (!target || target.closest(NOT_HERE) || scrollsSideways(target)) return;
      swipe = { id: t.identifier, x0: t.clientX, y0: t.clientY, sideways: false, dx: 0, trail: [] };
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
        if (swipe.sideways) springBack();
        swipe = null;
        return;
      }
      const dx = t.clientX - swipe.x0;
      const dy = t.clientY - swipe.y0;
      if (!swipe.sideways) {
        if (Math.hypot(dx, dy) < SLOP) return;
        // Upright enough to be a scroll, the page is scrolling already, or it heads away from the
        // other page, where there is none (and the browser may have its own use for it: back): leave
        // it alone
        if (Math.abs(dx) < Math.abs(dy) * SIDEWAYS || Math.sign(dx) !== TOWARD || !e.cancelable) {
          swipe = null;
          return;
        }
        swipe.sideways = true;
        clearTimeout(settle);
        root.classList.remove("swipe-settle");
        root.classList.add("is-swiping");
      }
      if (e.cancelable) e.preventDefault();
      swipe.dx = dx;
      const now = e.timeStamp;
      swipe.trail.push({ x: t.clientX, time: now });
      while (swipe.trail.length > 2 && now - swipe.trail[0].time > 100) swipe.trail.shift();
      if (!motionOff()) place(follow(dx));
    },
    { passive: false }
  );

  const end = (e) => {
    if (!swipe || ![...e.changedTouches].some((touch) => touch.identifier === swipe.id)) return;
    const { sideways, dx, trail } = swipe;
    swipe = null;
    if (!sideways) return;
    // Speed over the last tenth of a second, in px/ms, toward the other page
    const first = trail[0];
    const last = trail[trail.length - 1];
    const speed = last && last.time > first.time ? ((last.x - first.x) / (last.time - first.time)) * TOWARD : 0;
    const far = dx * TOWARD;
    if (e.type === "touchend" && (far > window.innerWidth * COMMIT || (speed > FLICK && far > FLICK_MIN))) {
      // The page stays where the finger left it: the slide carries on from there
      location.href = other.href;
    } else {
      springBack();
    }
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });

  // Back on this page from the browser's history (kept whole, as it was left): put it straight
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) reset();
  });
})();
