// Experience page: timeline, its time rail and the Stack's bubble pool. Uses `motionOff` from main.js.

// Collapsible timeline entries
document.querySelectorAll(".timeline__toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".timeline__item");
    const expanded = item.classList.toggle("is-expanded");
    btn.setAttribute("aria-expanded", String(expanded));
    // The key, not just the text, so a language switch keeps what the button says
    const label = btn.querySelector("span");
    label.dataset.i18n = expanded ? "tl-hide-details" : "tl-show-details";
    label.textContent = window.i18n.t(label.dataset.i18n);
  });
});

// Jump to (and expand) an experience entry, pulsing it once the scroll gets there (a Stack insight's
// click).
let cancelPendingHighlight = null;

const jumpTo = (target) => {
  if (cancelPendingHighlight) cancelPendingHighlight();

  target.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "center" });

  const toggle = target.querySelector('.timeline__toggle[aria-expanded="false"]');
  if (toggle) toggle.click();

  const highlight = () => {
    target.classList.remove("is-jumped");
    void target.offsetWidth;
    target.classList.add("is-jumped");
  };

  if (motionOff()) {
    highlight();
    return;
  }

  // Wait for the smooth scroll to actually arrive before pulsing, so distant
  // entries don't finish the highlight animation before the scroll gets there.
  // Falls back to a timer if scrollend isn't supported or nothing needed scrolling.
  const onScrollEnd = () => {
    clearTimeout(fallback);
    highlight();
  };
  const fallback = setTimeout(() => {
    document.removeEventListener("scrollend", onScrollEnd);
    highlight();
  }, 1200);

  document.addEventListener("scrollend", onScrollEnd, { once: true });
  cancelPendingHighlight = () => {
    clearTimeout(fallback);
    document.removeEventListener("scrollend", onScrollEnd);
  };
};

// ---------------------------------------------------------------------------
// The time rail: one line down the timeline's left column, through every company's logo, measured
// in time. A role runs along it from its logo (when it ended) to the bottom of its entry (when it
// began), and the space between two entries is the time between the roles: dashed where there was
// some, so every January lands where it falls and gets its year. It draws itself as you scroll, like
// the Projects flow, and a tag at its tip reads the date there. Durations next to
// each role's dates come from the same data-start / data-end. Without JS there is no rail at all.
//
// The timeline has chapters, each a list of its own: the roles, then the studies. The rail chains
// them into one line. A chapter is a run of time of its own (the studies start over from their
// latest), and between two chapters the rail goes on as a row of dots that measures no time, past a
// pin at the next chapter's heading; over that link the tag reads the heading instead of a date.
//
// The tip is where a line 62% of the way down the window crosses the rail, so it stays put on the
// screen while the page moves under it. No script holds it there: a phone scrolls the page without
// waiting for scripts, so whatever a script keeps in place arrives a frame late and shakes. The tag
// and the solid line are `position: sticky` (style.css), which the browser moves itself, in step
// with the scroll. update() only reads where the tip is, for what can be a frame late unseen: the
// dashes, the ruler's notches, what is lit and the date in the tag.
// ---------------------------------------------------------------------------
const railWrap = document.querySelector(".timeline-wrap");

// Months counted from year 0, so dates are plain numbers: "2024-02" is the start of Feb 2024
const monthOf = (yyyymm) => {
  const [y, m] = yyyymm.split("-").map(Number);
  return y * 12 + m - 1;
};
const today = new Date();
const thisMonth = today.getFullYear() * 12 + today.getMonth();
const nowAt = thisMonth + (today.getDate() - 1) / 31; // today, as a point in time

const roles = [...document.querySelectorAll(".timeline__item[data-start]")].map((item) => ({
  item,
  logo: item.querySelector(".timeline__logo"),
  start: monthOf(item.dataset.start),
  // The last month counted in full (this month for a current role)
  last: item.dataset.end ? monthOf(item.dataset.end) : thisMonth,
  current: !item.dataset.end,
  y: 0, // of its logo on the rail (build)
}));

// "2 yrs 11 mos", counting both the first and the last month, as LinkedIn does
const showDurations = () => {
  const t = window.i18n.t;
  roles.forEach(({ item, start, last }) => {
    const el = item.querySelector(".timeline__duration");
    if (!el) return;
    const months = last - start + 1;
    const y = Math.floor(months / 12);
    const m = months % 12;
    const part = (n, one, many) => (n ? t(n === 1 ? one : many).replace("{n}", n) : "");
    el.textContent = [part(y, "dur-yr", "dur-yrs"), part(m, "dur-mo", "dur-mos")].filter(Boolean).join(" ");
  });
};
showDurations();
document.addEventListener("langchange", showDurations);

// The rail's chapters, in the order they are on the page: each list of the timeline with what it holds
// and, from the second on, the heading before it
const chapters = railWrap
  ? [...railWrap.querySelectorAll(".timeline")]
      .map((list) => ({
        title: list.previousElementSibling,
        roles: roles.filter(({ item }) => list.contains(item)),
        pin: null, // the ring on the rail at its heading (build), none for the first
        lead: null, // from the ring to the heading
        y: 0,
      }))
      .filter((chapter) => chapter.roles.length)
  : [];

if (railWrap && chapters.length) {
  railWrap.classList.add("has-rail");
  const NS = "http://www.w3.org/2000/svg";
  const svg = railWrap.querySelector(".rail");
  const make = (tag, cls, parent = svg) => {
    const el = document.createElementNS(NS, tag);
    if (cls) el.setAttribute("class", cls);
    parent.appendChild(el);
    return el;
  };
  svg.innerHTML = '<defs><clipPath id="rail-drawn"><rect x="-1000" y="-1000" width="3000" height="0"/></clipPath></defs>';
  const reveal = svg.querySelector("#rail-drawn rect");
  const track = make("path", "rail__track");
  const ticks = make("path", "rail__ticks");
  const yearTicks = make("path", "rail__ticks rail__ticks--year");
  const years = make("g", "rail__years");
  const drawnPart = make("g");
  drawnPart.setAttribute("clip-path", "url(#rail-drawn)");
  const gaps = make("path", "rail__gap", drawnPart);
  const links = make("path", "rail__link", drawnPart);
  const litTicks = make("path", "rail__ticks rail__ticks--lit", drawnPart);
  const litYearTicks = make("path", "rail__ticks rail__ticks--lit rail__ticks--year", drawnPart);
  const html = (cls, parent) => {
    const el = document.createElement("div");
    el.className = cls;
    if (parent) parent.appendChild(el);
    return el;
  };
  // The drawn line's solid stretches, one window each (build), over the ruler and under what
  // sits on the line: the pin at its far end and "now" at its top
  const solid = html("rail__solid");
  const front = document.createElementNS(NS, "svg");
  front.setAttribute("class", "rail");
  front.setAttribute("focusable", "false");
  const endPin = make("circle", "rail__pin", front);
  chapters.slice(1).forEach((chapter) => {
    chapter.lead = make("path", "rail__lead", front);
    chapter.pin = make("circle", "rail__pin", front);
  });
  const ping = make("circle", "rail__ping", front);
  const nowDot = make("circle", "rail__now", front);
  // The tip: it sticks to the 62% line, anywhere along its lane (the rail from end to end)
  const lane = html("rail__lane");
  const tip = html("rail__tip", lane);
  const tag = document.createElement("span");
  tag.className = "rail__tag";
  tip.appendChild(tag);
  [solid, front, lane].forEach((el) => el.setAttribute("aria-hidden", "true"));
  svg.after(solid, front, lane);

  const END_EASE = 400; // px of scroll over which the tip's reference line slides to the window's bottom
  // The rail from top to bottom, a stretch after another: [{ y1, y2, at1, at2, kind, title }]. A
  // "role" or a "gap" runs back in time from at1 to at2 (never forward); a "link" between two
  // chapters measures none and carries the heading it leads to.
  let segments = [];
  let top = 0;
  let bottom = 0;
  let railX = 0;
  let upright = false;
  let yearLabels = []; // [{ el, y }]
  let drawnY = -1;
  let nearEndSet = "";

  const segmentAt = (y) => segments.find((seg) => y <= seg.y2) || segments[segments.length - 1];

  const dateFormat = () => new Intl.DateTimeFormat(window.i18n.getLang(), { month: "short", year: "numeric" });
  let format = dateFormat();
  const dateLabel = (at) => {
    if (at >= thisMonth) return window.i18n.t("tl-now");
    const m = Math.floor(at);
    const text = format.format(new Date(Math.floor(m / 12), m % 12, 15)).replace(".", "");
    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  const build = () => {
    const wrapRect = railWrap.getBoundingClientRect();
    upright = getComputedStyle(railWrap).getPropertyValue("--rail-upright").trim() === "1";
    const centre = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - wrapRect.left + r.width / 2, y: r.top - wrapRect.top + r.height / 2 };
    };
    railX = Math.round(centre(roles[0].logo).x) + 0.5;
    top = Math.max(8, centre(roles[0].logo).y - 46);

    // Down a chapter, time only goes back: a role that overlaps the next one is cut where that
    // begins. The next chapter starts over, from when its first entry ended.
    segments = [];
    let at = nowAt;
    let prevY = top;
    chapters.forEach((chapter, c) => {
      chapter.roles.forEach((role, i) => {
        const { item, logo, start, last, current } = role;
        const y1 = centre(logo).y;
        const y2 = item.getBoundingClientRect().bottom - wrapRect.top;
        const ended = current ? nowAt : last + 1;
        if (c && !i) {
          segments.push({ y1: prevY, y2: y1, kind: "link", title: chapter.title });
          at = ended;
        } else {
          const from = at;
          at = Math.min(at, ended);
          segments.push({ y1: prevY, y2: y1, at1: from, at2: at, kind: from - at > 0.5 ? "gap" : "role" });
        }
        role.y = y1;
        const from = at;
        at = Math.min(at, start);
        segments.push({ y1, y2, at1: from, at2: at, kind: "role" });
        prevY = y2;
      });
      segments[segments.length - 1].last = true; // where the chapter's time runs out
    });
    bottom = prevY;

    const f = (n) => n.toFixed(1);
    const vertical = (parts) => parts.map(([a, b]) => `M${f(railX)} ${f(a)}V${f(b)}`).join("");
    track.setAttribute("d", vertical([[top, bottom]]));
    const of = (kind) => segments.filter((seg) => seg.kind === kind).map((seg) => [seg.y1, seg.y2]);
    gaps.setAttribute("d", vertical(of("gap")) || "M0 0");
    links.setAttribute("d", vertical(of("link")) || "M0 0");

    // The solid line. Each stretch (roles back to back make one) is a window onto a line as long
    // as itself, which hangs from the tip's line and so slides down into the window as the page
    // scrolls: a straight line looks the same wherever it is anchored.
    const stretches = [];
    of("role").forEach(([a, b]) => {
      const last = stretches[stretches.length - 1];
      if (last && last[1] === a) last[1] = b;
      else stretches.push([a, b]);
    });
    // One window per stretch, kept from one build to the next
    while (solid.children.length > stretches.length) solid.lastChild.remove();
    stretches.forEach(([a, b], i) => {
      let stretch = solid.children[i];
      if (!stretch) {
        stretch = html("rail__run", solid);
        stretch.innerHTML =
          '<div class="rail__runway"><div class="rail__fill"><svg width="9" focusable="false">' +
          '<path class="rail__glow"/><path class="rail__line"/></svg></div></div>';
      }
      const h = f(b - a);
      stretch.style.cssText = `top:${f(a)}px;--h:${h}px`;
      stretch.querySelector("svg").setAttribute("height", h);
      stretch.querySelectorAll("path").forEach((path) => path.setAttribute("d", `M4.5 0V${h}`));
    });
    lane.style.top = `${f(top)}px`;
    lane.style.height = `${f(bottom - top)}px`;

    // The ruler: a notch per month on the rail's left, longer each January, with the year beside it
    // (only where months are far enough apart to read, so a cramped stretch keeps just its years;
    // and where the years themselves are cramped, a long time between two entries, only those
    // with room to be read, and none that a logo would half cover)
    const monthNotches = [];
    const yearNotches = [];
    years.replaceChildren();
    yearLabels = [];
    const room = upright ? 36 : 15; // px a year's label needs along the rail
    const logoReach = upright ? 0 : roles[0].logo.getBoundingClientRect().height / 2 + 8; // upright, it stands clear of the logos
    const behindLogo = (y) => roles.some((role) => Math.abs(y - role.y) < logoReach);
    let lastLabel = -Infinity;
    let latest = nowAt; // when the chapter starts
    let notched = Infinity; // the last month notched in it: one that two stretches meet at gets one notch
    segments.forEach((seg) => {
      if (seg.kind === "link") {
        notched = Infinity;
        latest = null;
        return;
      }
      latest ??= seg.at1;
      if (seg.at1 <= seg.at2) return;
      const spacing = (seg.y2 - seg.y1) / (seg.at1 - seg.at2); // px a month
      for (let m = Math.min(Math.floor(seg.at1), notched - 1); m >= Math.ceil(seg.at2); m--) {
        const y = seg.y1 + (seg.at1 - m) * spacing;
        notched = m;
        if (m % 12 === 0) {
          yearNotches.push(`M${f(railX - 11)} ${f(y)}H${f(railX)}`);
          if (y - lastLabel < room || behindLogo(y)) continue;
          lastLabel = y;
          const label = make("text", "rail__year", years);
          label.textContent = String(m / 12);
          if (upright) {
            label.setAttribute("transform", `translate(7 ${f(y)}) rotate(-90)`);
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("dominant-baseline", "central");
          } else {
            label.setAttribute("x", f(railX - 16));
            label.setAttribute("y", f(y));
            label.setAttribute("text-anchor", "end");
            label.setAttribute("dominant-baseline", "central");
          }
          yearLabels.push({ el: label, y });
        } else if (spacing >= 5 && m + 1 <= latest) {
          monthNotches.push(`M${f(railX - 5)} ${f(y)}H${f(railX)}`);
        }
      }
    });
    ticks.setAttribute("d", monthNotches.join("") || "M0 0");
    litTicks.setAttribute("d", monthNotches.join("") || "M0 0");
    yearTicks.setAttribute("d", yearNotches.join("") || "M0 0");
    litYearTicks.setAttribute("d", yearNotches.join("") || "M0 0");

    [nowDot, ping].forEach((c) => {
      c.setAttribute("cx", f(railX));
      c.setAttribute("cy", f(top));
      c.setAttribute("r", "4");
    });
    endPin.setAttribute("cx", f(railX));
    endPin.setAttribute("cy", f(bottom));
    endPin.setAttribute("r", "6");
    // A chapter's heading hangs off the rail: a ring on the link that leads to it, level with the
    // heading, and a short lead from the ring to its first letter
    chapters.forEach((chapter, c) => {
      if (!chapter.pin) return;
      const box = chapter.title.getBoundingClientRect();
      const link = segments.find((seg) => seg.title === chapter.title);
      chapter.y = clamp(box.top - wrapRect.top + box.height / 2, link.y1 + 8, link.y2 - 8);
      chapter.pin.setAttribute("cx", f(railX));
      chapter.pin.setAttribute("cy", f(chapter.y));
      chapter.pin.setAttribute("r", "6");
      const leadEnd = box.left - wrapRect.left - 10;
      chapter.lead.setAttribute("d", leadEnd > railX + 8 ? `M${f(railX + 6)} ${f(chapter.y)}H${f(leadEnd)}` : "M0 0");
    });
    railWrap.style.setProperty("--rail-x", `${railX}px`);

    update();
  };

  const update = () => {
    if (!segments.length) return;
    let y = bottom;
    if (!motionOff()) {
      // As on Projects: drawn down to a line 62% of the way down the window, which slides to the
      // window's bottom over the last stretch of the page so the end is always reached. The line
      // itself is CSS (--tip-line); only that last slide is fed from here.
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const nearEnd = maxScroll > 0 ? clamp((window.scrollY - (maxScroll - END_EASE)) / END_EASE, 0, 1) : 1;
      const slide = nearEnd.toFixed(3);
      if (slide !== nearEndSet) {
        nearEndSet = slide;
        solid.style.setProperty("--near-end", slide);
        lane.style.setProperty("--near-end", slide);
      }
      y = clamp(tip.getBoundingClientRect().top - railWrap.getBoundingClientRect().top, top, bottom);
    }
    if (y !== drawnY) reveal.setAttribute("height", String(y + 1000));
    drawnY = y;
    roles.forEach((role) => role.item.classList.toggle("is-lit", y >= role.y - 1));
    endPin.classList.toggle("is-lit", y >= bottom - 1);
    chapters.forEach((chapter) => {
      if (!chapter.pin) return;
      const reached = y >= chapter.y - 1;
      chapter.pin.classList.toggle("is-lit", reached);
      chapter.lead.classList.toggle("is-lit", reached);
    });
    // The tag: over a link the heading it leads to, else the date. A role ends where the next month
    // starts, which is still its last month; but where a chapter's time runs out, the month it does.
    const seg = segmentAt(y);
    const at = seg.kind === "link" ? 0 : seg.at1 + ((y - seg.y1) / (seg.y2 - seg.y1 || 1)) * (seg.at2 - seg.at1) - 0.001;
    const label = seg.kind === "link" ? seg.title.textContent.trim() : dateLabel(seg.last ? Math.max(at, seg.at2) : at);
    if (tag.textContent !== label) tag.textContent = label;
    const reach = upright ? 34 : 13; // how close the tag may come to a year before covering it
    yearLabels.forEach(({ el, y: at }) => {
      el.classList.toggle("is-lit", at <= y);
      el.classList.toggle("is-covered", !motionOff() && Math.abs(at - y) < reach);
    });
  };

  const rebuild = perFrame(build);
  const follow = perFrame(update);
  window.addEventListener("scroll", follow, { passive: true });
  // Anything that can move a role re-measures the rail. The window's height only moves the tip's
  // line, which needs no measuring (and a phone resizes the window in the middle of a scroll,
  // every time its address bar slides in or out).
  if ("ResizeObserver" in window) new ResizeObserver(rebuild).observe(railWrap);
  window.addEventListener("resize", "ResizeObserver" in window ? follow : rebuild);
  document.addEventListener("langchange", () => {
    format = dateFormat();
    rebuild();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
  rebuild();

  document.addEventListener("motionchange", update);
}

// A link from a study to the role it was part of, or back (a.timeline__chain, in the entries' text):
// goes there as a Stack insight does, opening the entry and pulsing it. On the wrap, because a
// language switch writes the entries' text again.
if (railWrap) {
  railWrap.addEventListener("click", (e) => {
    const link = e.target.closest("a.timeline__chain");
    const target = link && document.getElementById(link.getAttribute("href").slice(1));
    if (!target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    trackEvent("chain", { from: link.closest(".timeline__item").id, to: target.id });
    jumpTo(target);
  });
}

// The Stack pool (below): its bubbles, and the tools in them
const stackChips = document.querySelectorAll(".stack .chip");
const stackContainer = document.querySelector(".stack");

// ---------------------------------------------------------------------------
// The Stack pool. Every group is a bubble drifting slowly across the section, bouncing off the
// others and the edges, and its tools are smaller bubbles floating inside it, sloshing about when
// it is shaken. A bubble can be grabbed, dragged around and flung (on a phone, by starting the drag
// sideways, so a vertical swipe still scrolls the page). A bubble under the pointer (or holding the
// keyboard focus, or just touched) that is only drifting slows to a stop, so a tool is easy to hit. It is a tiny soft-body simulation: wander forces from slow sine waves, springs where two
// circles overlap or one pokes out of its container, and damping. Seeded, so the starting layout
// is the same on every visit. Motion off: laid out once, then still. Without JS: a plain wrap.
// ---------------------------------------------------------------------------
if (stackContainer) {
  const groupEls = [...stackContainer.querySelectorAll(".stack__group")];
  const FIT = { 1: 1, 2: 2, 3: 2.155, 4: 2.414, 5: 2.701, 6: 3, 7: 3, 8: 3.305, 9: 3.613, 10: 3.813, 11: 3.924, 12: 4.03, 13: 4.236, 14: 4.328 }; // circles of radius 1 packed in the smallest circle
  const GROUP_GAP = 22; // px kept between two group bubbles
  const RIM = 18; // px kept between a tool and its bubble's edge
  const LABEL = 16; // px the name tag sticks out above a bubble
  const INSET = 8; // px between the pool's frame and the nearest a bubble gets to it

  // Where a bubble's centre may go: inside the frame, its name tag included
  const bounds = (g) => [
    g.R + INSET,
    Math.max(g.R + INSET, width - g.R - INSET),
    g.R + LABEL + INSET,
    Math.max(g.R + LABEL + INSET, height - g.R - INSET),
  ];

  // A small seeded random, so the pool starts the same way every time
  let seed = 7;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  let width = 0;
  let height = 0;
  let groups = [];

  const layout = () => {
    seed = 7;
    stackContainer.classList.add("is-live");
    width = stackContainer.clientWidth;
    const toolSize = stackChips[0].offsetWidth;
    const t = toolSize / 2;
    const narrow = width < 600;
    groups = groupEls.map((el, i) => {
      const toolEls = [...el.querySelectorAll(".chip")];
      const R = Math.round(t * (FIT[toolEls.length] || 3.4) + RIM + 16); // with room to rattle about
      el.style.width = el.style.height = `${2 * R}px`;
      return {
        el, R, x: 0, y: 0, vx: 0, vy: 0, held: false, dragged: false,
        phase: random() * Math.PI * 2, fx: 0.7 + random() * 0.6, fy: 0.7 + random() * 0.6,
        tools: toolEls.map((tool, k) => {
          const a = (k / toolEls.length) * Math.PI * 2 + random();
          const r = toolEls.length > 1 ? (R - t - RIM) * 0.55 : 0;
          return { el: tool, t, x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, held: false, dragged: false,
            phase: random() * Math.PI * 2, fx: 0.8 + random() * 0.6, fy: 0.8 + random() * 0.6 };
        }),
      };
    });
    // Tall enough for the bubbles to roam: their area, spread thinner on wide screens; made taller
    // until they settle without overlapping
    const area = groups.reduce((sum, g) => sum + Math.PI * (g.R + GROUP_GAP / 2) ** 2, 0);
    height = Math.max(area / (width * (narrow ? 0.64 : 0.4)), 2 * Math.max(...groups.map((g) => g.R)) + LABEL + 2 * INSET + 20);
    for (let attempt = 0; attempt < 12; attempt++) {
      // Spread across the width in a shuffled order, at random heights
      const order = groups.map((g, i) => i).sort(() => random() - 0.5);
      groups.forEach((g, i) => {
        const [left, right, top, bottom] = bounds(g);
        g.x = clamp(((order[i] + 0.5) / groups.length) * width, left, right);
        g.y = top + random() * Math.max(1, bottom - top);
        g.vx = g.vy = 0;
      });
      for (let i = 0; i < 400; i++) step(1 / 30, 0, true);
      if (!overlapping()) break;
      height *= 1.08;
    }
    // The height set is the frame's outer one (border-box), the pool is inside its border
    stackContainer.style.height = `${Math.ceil(height + 2 * stackContainer.clientTop)}px`;
    render();
  };

  const overlapping = () => groups.some((a, i) => groups.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) < a.R + b.R + GROUP_GAP * 0.5));

  // One tick of the simulation. `settle` lays things out: stronger springs, no wandering.
  const step = (dt, time, settle = false) => {
    const k = settle ? 30 : 5; // spring stiffness, 1/s², for keeping things where they belong
    const bump = settle ? 30 : 90; // stiffer where two bubbles collide, so they bounce off each other
    const wander = settle ? 0 : 9; // px/s² of drift force
    // Groups
    groups.forEach((g) => {
      let ax = wander * Math.cos(time * 0.17 * g.fx + g.phase);
      let ay = wander * Math.sin(time * 0.13 * g.fy + g.phase * 1.7);
      // Kept inside the pool
      const [left, right, top, bottom] = bounds(g);
      if (g.x < left) ax += (left - g.x) * k;
      if (g.x > right) ax += (right - g.x) * k;
      if (g.y < top) ay += (top - g.y) * k;
      if (g.y > bottom) ay += (bottom - g.y) * k;
      g.ax = ax;
      g.ay = ay;
    });
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const a = groups[i];
        const b = groups[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const overlap = a.R + b.R + GROUP_GAP - d;
        // Besides not touching, they keep a little apart from afar, so the pool stays evenly filled
        const reach = (a.R + b.R) * 1.2 - d;
        if (overlap > 0 || reach > 0) {
          let f = (Math.max(0, overlap) * bump + Math.max(0, reach) * 0.4) / d;
          // One in the hand doesn't give way: the other takes the whole push
          if (a.dragged || b.dragged) f *= 2;
          a.ax -= dx * f;
          a.ay -= dy * f;
          b.ax += dx * f;
          b.ay += dy * f;
        }
      }
    }
    groups.forEach((g) => {
      if (g.dragged) {
        // Where the pointer has it (the drag sets x, y and the velocity it is moving at)
        const [left, right, top, bottom] = bounds(g);
        g.x = clamp(g.x, left, right);
        g.y = clamp(g.y, top, bottom);
      } else {
        const speed = Math.hypot(g.vx, g.vy);
        // Flung, it glides and slows; drifting, it barely slows; held under the pointer, it stops
        const damping = settle ? 4 : (g.held || g.pinned) && speed < 60 ? 6 : speed > 40 ? 0.9 : 0.5;
        g.vx = (g.vx + g.ax * dt) * Math.exp(-damping * dt);
        g.vy = (g.vy + g.ay * dt) * Math.exp(-damping * dt);
        const max = settle ? 400 : 1600;
        const now = Math.hypot(g.vx, g.vy);
        if (now > max) {
          g.vx *= max / now;
          g.vy *= max / now;
        }
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        // The pool's edges are hard, and a bubble bounces off them
        const [left, right, top, bottom] = bounds(g);
        const hx = clamp(g.x, left, right);
        const hy = clamp(g.y, top, bottom);
        if (hx !== g.x) g.vx *= settle ? 0 : -0.65;
        if (hy !== g.y) g.vy *= settle ? 0 : -0.65;
        g.x = hx;
        g.y = hy;
      }
      // How hard it was shaken this tick, from how it actually moved (dragged, flung or bumped): its
      // tools feel the opposite push, slosh about and rattle against the rim and each other
      let shakeX = 0;
      let shakeY = 0;
      if (!settle && dt) {
        const tickVx = (g.x - (g.lastX ?? g.x)) / dt;
        const tickVy = (g.y - (g.lastY ?? g.y)) / dt;
        shakeX = clamp((tickVx - (g.lastVx ?? tickVx)) / dt, -6000, 6000);
        shakeY = clamp((tickVy - (g.lastVy ?? tickVy)) / dt, -6000, 6000);
        g.lastVx = tickVx;
        g.lastVy = tickVy;
      }
      g.lastX = g.x;
      g.lastY = g.y;

      // Its tools
      const tools = g.tools;
      tools.forEach((tool) => {
        tool.ax = (settle ? 0 : 5) * Math.cos(time * 0.31 * tool.fx + tool.phase) - shakeX * 0.8;
        tool.ay = (settle ? 0 : 5) * Math.sin(time * 0.27 * tool.fy + tool.phase * 1.3) - shakeY * 0.8;
        const room = g.R - tool.t - RIM;
        const d = Math.hypot(tool.x, tool.y);
        if (d > room) {
          tool.ax -= (tool.x / d) * (d - room) * k * 2;
          tool.ay -= (tool.y / d) * (d - room) * k * 2;
        }
      });
      for (let i = 0; i < tools.length; i++) {
        for (let j = i + 1; j < tools.length; j++) {
          const a = tools[i];
          const b = tools[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.01;
          const overlap = a.t + b.t + 10 - d;
          if (overlap > 0) {
            let f = (overlap * (settle ? k * 2 : 70)) / d; // stiff, so shaken tools bounce off each other
            if (a.dragged || b.dragged) f *= 2; // the one in the hand doesn't give way
            a.ax -= dx * f;
            a.ay -= dy * f;
            b.ax += dx * f;
            b.ay += dy * f;
          }
        }
      }
      tools.forEach((tool) => {
        if (tool.dragged) return; // the pointer places it (and keeps its velocity for the fling)
        if ((tool.held || tool.pinned) && !settle) {
          tool.vx = tool.vy = 0;
          return;
        }
        const damping = settle ? 4 : 1.6;
        tool.vx = (tool.vx + tool.ax * dt) * Math.exp(-damping * dt);
        tool.vy = (tool.vy + tool.ay * dt) * Math.exp(-damping * dt);
        tool.x += tool.vx * dt;
        tool.y += tool.vy * dt;
        // Never out of its bubble, even after a hard shake: it bounces off the inside of the rim
        const room = g.R - tool.t - 4;
        const d = Math.hypot(tool.x, tool.y);
        if (d > room) {
          const nx = tool.x / d;
          const ny = tool.y / d;
          tool.x = nx * room;
          tool.y = ny * room;
          const out = tool.vx * nx + tool.vy * ny;
          if (out > 0) {
            tool.vx -= 1.6 * out * nx;
            tool.vy -= 1.6 * out * ny;
          }
        }
      });
    });
  };

  const render = () => {
    placeInsights();
    groups.forEach((g) => {
      g.el.style.transform = `translate(${(g.x - g.R).toFixed(1)}px, ${(g.y - g.R).toFixed(1)}px)`;
      g.tools.forEach((tool) => {
        // `translate`, not `transform`: the hover's `scale` then grows it around its own centre. Under
        // `transform` the scale would apply to the offset too and shift it (5% of it, up to ~10px)
        tool.el.style.translate = `${(g.R + tool.x - tool.t).toFixed(1)}px ${(g.R + tool.y - tool.t).toFixed(1)}px`;
      });
    });
  };

  // Holding still under the pointer, the keyboard focus, or a touch (for a few seconds)
  groupEls.forEach((el, i) => {
    const hold = (on) => {
      if (groups[i]) groups[i].held = on;
    };
    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && hold(true));
    el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && hold(false));
    el.addEventListener("focusin", () => hold(true));
    el.addEventListener("focusout", () => hold(false));
    let release = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      hold(true);
      clearTimeout(release);
      release = setTimeout(() => hold(false), 4000);
    });
  });
  // Grab, drag, fling. A press only turns into a drag once it moves a few px, so a tap on a tool is
  // still a click; after a real drag, the click that follows is swallowed. Grabbed by its rim, a
  // group moves; grabbed by a tool, the tool moves about inside its group, and pulled past the rim it
  // tows the whole group along. Let go, either is flung.
  const DRAG_START = 6; // px
  let justDragged = false;
  groupEls.forEach((el, i) => {
    let press = null; // { id, x, y, offsetX, offsetY, tool, trail: [{ x, y, tx, ty, t }] }
    const at = (e) => {
      const r = stackContainer.getBoundingClientRect();
      return { x: e.clientX - r.left - stackContainer.clientLeft, y: e.clientY - r.top - stackContainer.clientTop };
    };
    el.addEventListener("pointerdown", (e) => {
      const g = groups[i];
      if (!g || motionOff() || (e.pointerType === "mouse" && e.button !== 0)) return;
      const p = at(e);
      const chip = e.target.closest(".chip");
      const tool = chip && g.tools.find((tl) => tl.el === chip);
      press = {
        id: e.pointerId, x: p.x, y: p.y, tool, trail: [], dragging: false,
        offsetX: p.x - g.x - (tool ? tool.x : 0), offsetY: p.y - g.y - (tool ? tool.y : 0),
      };
    });
    el.addEventListener("pointermove", (e) => {
      const g = groups[i];
      if (!press || e.pointerId !== press.id || !g) return;
      const p = at(e);
      if (!press.dragging) {
        if (Math.hypot(p.x - press.x, p.y - press.y) < DRAG_START) return;
        press.dragging = true;
        g.dragged = true;
        el.classList.add("is-dragged");
        if (press.tool) {
          press.tool.dragged = true;
          press.tool.el.classList.add("is-dragged");
        }
        el.setPointerCapture(e.pointerId);
        run();
      }
      const tool = press.tool;
      if (tool) {
        // Where the pointer wants the tool, kept inside the group; past its rim, the group follows
        let tx = p.x - press.offsetX - g.x;
        let ty = p.y - press.offsetY - g.y;
        const room = g.R - tool.t - 4;
        const d = Math.hypot(tx, ty);
        if (d > room) {
          g.x += (tx / d) * (d - room);
          g.y += (ty / d) * (d - room);
          tx = (tx / d) * room;
          ty = (ty / d) * room;
        }
        tool.x = tx;
        tool.y = ty;
      } else {
        g.x = p.x - press.offsetX;
        g.y = p.y - press.offsetY;
      }
      const now = performance.now();
      press.trail.push({ x: g.x, y: g.y, tx: tool ? tool.x : 0, ty: tool ? tool.y : 0, t: now });
      while (press.trail.length > 2 && now - press.trail[0].t > 90) press.trail.shift();
      const first = press.trail[0];
      const span = (now - first.t) / 1000;
      if (span > 0.005) {
        g.vx = (g.x - first.x) / span;
        g.vy = (g.y - first.y) / span;
        if (tool) {
          tool.vx = (tool.x - first.tx) / span;
          tool.vy = (tool.y - first.ty) / span;
        }
      }
      if (!running) render();
    });
    const release = (e) => {
      const g = groups[i];
      if (!press || e.pointerId !== press.id) return;
      if (press.dragging && g) {
        g.dragged = false;
        el.classList.remove("is-dragged");
        const tool = press.tool;
        if (tool) {
          tool.dragged = false;
          tool.held = false; // still under the pointer, but let go: free to fly
          tool.el.classList.remove("is-dragged");
        }
        // A pointer that stopped before letting go doesn't fling
        const last = press.trail[press.trail.length - 1];
        if (!last || performance.now() - last.t > 80) {
          g.vx = g.vy = 0;
          if (tool) tool.vx = tool.vy = 0;
        }
        justDragged = true;
        setTimeout(() => (justDragged = false), 0);
      }
      press = null;
    };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  });
  // A logo is an image: without this, a mouse drag on one picks the image up instead (and the
  // browser cancels the pointer)
  stackContainer.addEventListener("dragstart", (e) => e.preventDefault());
  // Swallow the click a drag ends with (capture: before the tool's own listener sees it)
  stackContainer.addEventListener("click", (e) => {
    if (!justDragged) return;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  stackChips.forEach((chip) => {
    const find = () => groups.flatMap((g) => g.tools).find((tool) => tool.el === chip);
    chip.addEventListener("pointerenter", () => { const tool = find(); if (tool) tool.held = true; });
    chip.addEventListener("pointerleave", () => { const tool = find(); if (tool) tool.held = false; });
  });

  // Insights. A click on a tool opens, around its bubble, a small node for each role it was used in
  // (the company's logo, the role, where and when), each joined to the bubble by a line. They go to
  // spots around it, different each time: each line paints itself out from the bubble, its node
  // fades in where it lands, one after another, and then they bob gently; the bubble and its group
  // hold still while they are open, and the nodes follow if it is dragged. A click on a node scrolls
  // to that role. Another click on the tool, a click anywhere else, or Escape closes them.
  const layer = document.createElement("div");
  layer.className = "insights";
  layer.setAttribute("aria-live", "polite");
  const lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  lines.setAttribute("class", "insights__lines");
  lines.setAttribute("aria-hidden", "true");
  layer.appendChild(lines);
  stackContainer.appendChild(layer);
  let open = null; // { chip, tool, group, sides, nodes: [node] }, see openFor
  const rand = (a, b) => a + Math.random() * (b - a);
  const LINE_TIME = 0.6; // s a line takes to paint itself out (style.css)
  const NODE_AT = 0.4; // s into its line's painting that a node starts to fade in
  // The nodes hold still, so they need not stay in the pool: they may spill over its frame and the
  // bubbles, only not past the window's sides. Those sides, in the pool's own coordinates:
  const PAD = 8;
  const sides = () => {
    const box = stackContainer.getBoundingClientRect();
    const left = box.left + stackContainer.clientLeft;
    return { min: PAD - left, max: document.documentElement.clientWidth - PAD - left };
  };

  const yearsOf = (item) => {
    const from = item.dataset.start.slice(0, 4);
    const to = item.dataset.end ? item.dataset.end.slice(0, 4) : window.i18n.t("tl-present");
    return from === to ? from : `${from} – ${to}`;
  };
  const rolesUsing = (name) =>
    [...document.querySelectorAll(".timeline__item")].filter((item) =>
      [...item.querySelectorAll(".timeline__stack .tool")].some((el) => el.dataset.tool === name));

  const close = () => {
    if (!open) return;
    open.chip.setAttribute("aria-expanded", "false");
    open.chip.classList.remove("is-open");
    open.tool.pinned = false;
    open.group.pinned = false;
    layer.querySelectorAll(".insight").forEach((el) => el.remove());
    lines.replaceChildren();
    open = null;
  };

  const placeInsights = () => {
    if (!open) return;
    const { group: g, tool } = open;
    const cx = g.x + tool.x;
    const cy = g.y + tool.y;
    const { min, max } = open.sides;
    const still = motionOff();
    const now = performance.now();
    const rim = tool.t * (tool.dragged ? 1.1 : tool.el.matches(":hover") ? 1.05 : 1); // its edge, as drawn (style.css)
    open.nodes.forEach((node) => {
      // In its spot, and once it has shown, a slow bob that eases in
      const bob = still ? 0 : clamp((now - node.shown) / 800, 0, 1);
      const x = clamp(cx + node.dx + bob * 2.5 * Math.sin((now / 1000) * node.wx + node.phase), min + node.w / 2, max - node.w / 2);
      const y = cy + node.dy + bob * 2.5 * Math.cos((now / 1000) * node.wy + node.phase);
      // `translate`, not `transform`, so its fade-in's `scale` (style.css) grows it in place
      node.el.style.translate = `${(x - node.w / 2).toFixed(1)}px ${(y - node.h / 2).toFixed(1)}px`;
      // The line: from the bubble's rim to a point on the node's nearest side (not always its middle),
      // bent to one side or the other by its own amount
      const side = Math.abs(x - cx) > node.w / 2;
      const ex = side ? x + (cx < x ? -node.w / 2 : node.w / 2) : x + node.along * node.w * 0.6;
      const ey = side ? y + node.along * node.h : y + (cy < y ? -node.h / 2 : node.h / 2);
      const len = Math.hypot(ex - cx, ey - cy) || 1;
      if (len < rim + 6) {
        node.line.setAttribute("d", "");
        return;
      }
      // The bend is set on the chord from the centre; then the line starts on the rim where it points
      // at that bend, so it leaves the bubble square to its edge, like a spoke, whatever the curve
      const bend = node.bend * Math.min(1, len / 160);
      const mx = (cx + ex) / 2 - ((ey - cy) / len) * bend;
      const my = (cy + ey) / 2 + ((ex - cx) / len) * bend;
      const toM = Math.hypot(mx - cx, my - cy) || 1;
      const sx = cx + ((mx - cx) / toM) * rim;
      const sy = cy + ((my - cy) / toM) * rim;
      node.line.setAttribute("d", `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    });
  };

  const openFor = (chip) => {
    const group = groups.find((g) => g.tools.some((tool) => tool.el === chip));
    if (!group) return;
    const tool = group.tools.find((tl) => tl.el === chip);
    const items = rolesUsing(chip.dataset.tool);
    open = { chip, tool, group, nodes: [], sides: sides() };
    trackEvent("tool", { tool: chip.dataset.tool, roles: items.length });
    chip.setAttribute("aria-expanded", "true");
    chip.classList.add("is-open");
    tool.pinned = true;
    group.pinned = true;
    tool.vx = tool.vy = 0;

    items.forEach((item, i) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "insight";
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        trackEvent("role", { tool: chip.dataset.tool, role: role.textContent, id: item.id });
        close();
        jumpTo(item);
      });
      const logo = item.querySelector(".timeline__logo");
      const h3 = item.querySelector("h3").cloneNode(true);
      h3.querySelectorAll(".timeline__badge").forEach((badge) => badge.remove());
      const img = document.createElement("img");
      img.className = "insight__logo";
      img.src = logo.getAttribute("src");
      img.alt = "";
      const text = document.createElement("span");
      text.className = "insight__text";
      const role = document.createElement("span");
      role.className = "insight__role";
      role.textContent = h3.textContent.trim();
      const meta = document.createElement("span");
      meta.className = "insight__meta";
      meta.textContent = `${item.querySelector(".timeline__org").textContent.trim()} · ${yearsOf(item)}`;
      text.append(role, meta);
      el.append(img, text);
      layer.appendChild(el);
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("class", "insights__line");
      line.setAttribute("pathLength", "1"); // so the painting (a dash offset) is the same for any length
      lines.appendChild(line);
      // One after another, each a little off the beat
      const delay = i * rand(0.12, 0.2);
      line.style.setProperty("--delay", `${delay.toFixed(2)}s`);
      el.style.setProperty("--delay", `${(delay + NODE_AT).toFixed(2)}s`);
      open.nodes.push({
        el, line, w: el.offsetWidth, h: el.offsetHeight,
        shown: performance.now() + (delay + LINE_TIME) * 1000,
        bend: (Math.random() < 0.5 ? -1 : 1) * rand(10, 46), // its line's curve, either way
        along: rand(-0.25, 0.25), // where on its side the line lands
        wx: rand(0.6, 1.1), wy: rand(0.5, 1), phase: rand(0, 6.3), // its bob
      });
    });

    // Where the nodes go: fanned out around the bubble, each at its own angle and distance, on a
    // random slice of the side of the window with more room (wide screens), or below it, above it
    // near the pool's bottom (narrow ones). Never twice the same.
    const cx = group.x + tool.x;
    const cy = group.y + tool.y;
    const { min, max } = open.sides;
    const n = open.nodes.length;
    let base;
    let spread;
    if (width >= 600) {
      base = max - cx >= cx - min ? 0 : Math.PI;
      spread = Math.min(Math.PI * 1.2, 0.6 + n * 0.38);
    } else {
      base = cy < height / 2 ? Math.PI / 2 : -Math.PI / 2;
      spread = Math.min(Math.PI * 0.9, 0.4 + n * 0.28);
    }
    base += rand(-0.3, 0.3);
    const dir = Math.random() < 0.5 ? -1 : 1; // which way round the newest one starts
    open.nodes.forEach((node, i) => {
      const slot = n === 1 ? 0 : i / (n - 1) - 0.5;
      const angle = base + dir * slot * spread + rand(-0.45, 0.45) * (spread / Math.max(n, 2));
      const c = Math.cos(angle);
      const sn = Math.sin(angle);
      const d = tool.t + rand(26, 90);
      node.x = cx + c * (d + Math.abs(c) * node.w / 2);
      node.y = cy + sn * (d + Math.abs(sn) * node.h / 2);
    });
    // Then nudged apart until no two overlap, clear of the bubble and its name, and inside the window
    const keepOut = { x: cx, y: cy + 12, w: 2 * tool.t + 16, h: 2 * tool.t + 40 };
    const GAP = 10; // px kept between two nodes
    const inside = (node) => {
      node.x = clamp(node.x, min + node.w / 2, max - node.w / 2);
    };
    const apart = (a, b, bFixed) => {
      const ox = (a.w + b.w) / 2 + GAP - Math.abs(a.x - b.x);
      const oy = (a.h + b.h) / 2 + GAP - Math.abs(a.y - b.y);
      if (ox <= 0 || oy <= 0) return false;
      const share = bFixed ? 1 : 0.5;
      // Along whichever way is the shorter way out, unless sideways would leave the window (the
      // window's side would only push it straight back)
      const sideways = a.x + (a.x < b.x ? -1 : 1) * ox * share;
      const fits = sideways - a.w / 2 >= min && sideways + a.w / 2 <= max;
      if (ox < oy && fits) {
        const dir = a.x < b.x ? -1 : 1;
        a.x += dir * ox * share;
        if (!bFixed) b.x -= dir * ox * share;
      } else {
        const dir = a.y < b.y ? -1 : 1;
        a.y += dir * oy * share;
        if (!bFixed) b.y -= dir * oy * share;
      }
      return true;
    };
    for (let round = 0; round < 200; round++) {
      let moved = false;
      open.nodes.forEach((a, i) => {
        moved = apart(a, keepOut, true) || moved;
        open.nodes.forEach((b, j) => {
          if (j > i) moved = apart(a, b, false) || moved;
        });
      });
      open.nodes.forEach(inside);
      if (!moved) break;
    }
    // Kept as offsets from the bubble, so they follow it
    open.nodes.forEach((node) => {
      node.dx = node.x - cx;
      node.dy = node.y - cy;
    });
    placeInsights();
  };

  stackChips.forEach((chip) => {
    chip.setAttribute("aria-expanded", "false");
    chip.addEventListener("click", (e) => {
      e.stopPropagation(); // not a click "elsewhere"
      const same = open && open.chip === chip;
      close();
      if (!same) openFor(chip);
    });
  });
  document.addEventListener("click", (e) => {
    if (open && !justDragged && !e.target.closest(".insight")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) {
      const chip = open.chip;
      close();
      chip.focus();
    }
  });
  document.addEventListener("langchange", close);

  let onScreen = false;
  let running = false;
  let last = 0;
  let clock = 0; // seconds of drifting so far
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    step(dt, clock);
    render();
    if (onScreen && !motionOff()) requestAnimationFrame(tick);
    else running = false;
  };
  const run = () => {
    if (running || !onScreen || motionOff() || !groups.length) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };

  layout();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      run();
    }).observe(stackContainer);
  }
  document.addEventListener("motionchange", run);
  // A new width lays the pool out again (a height change alone, like a phone's address bar, doesn't)
  let laidOutFor = width;
  window.addEventListener("resize", perFrame(() => {
    const w = stackContainer.clientWidth;
    if (Math.abs(w - laidOutFor) < 1) return;
    laidOutFor = w;
    close(); // its nodes were placed for the old layout
    layout();
  }));
}
