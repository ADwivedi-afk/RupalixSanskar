import * as c from "./content.js";
import { h, svg } from "./dom.js";
import { slambook, savedEntry } from "./rsvp.js";
import { armSound, isMuted, setMuted, pageSound } from "./sound.js";

/* ---------- pages ---------- */

const RING = "M168 14 C 90 4, 12 22, 10 62 C 8 100, 110 114, 190 108 C 262 102, 296 78, 290 50 C 284 22, 220 8, 128 12 C 96 14, 70 20, 52 28";
const DARK = new Set(["green"]);

const photo = (src, position) => () =>
  h("div.photo", {}, h("img", { src, alt: "", draggable: "false", style: position && `object-position:${position}` }));

const text = (kind, ...children) => h(`div.text.${kind}`, {}, ...children);

const opening = () => text("opening",
  h("p.lead", {}, c.opening.lead),
  h("p.script.lg", {}, c.opening.scriptTop, h("br"),
    h("span.ringed", {}, c.opening.scriptRinged, svg("0 0 300 120", RING, { preserveAspectRatio: "none" })), " ", c.opening.scriptAfter),
  h("div.when", {}, h("p", {}, c.opening.dates),
    h("a.link", { href: c.opening.venueLink, target: "_blank", rel: "noreferrer" }, c.opening.venue,
      svg("0 0 12 12", "M3.5 8.5 L8.5 3.5 M4.5 3.5 H8.5 V7.5", { style: "display:inline" }))));

const story = () => text("prose.story", h("p.lead", {}, c.story.title), ...c.story.paragraphs.map((p) => h("p", {}, p)));
const philosophy = () => text("prose", ...c.philosophy.paragraphs.map((p) => h("p", {}, p)));
const plan = () => text("plan", h("p.script.lg", {}, c.plan.title),
  svg("0 0 120 40", "M4 24 C 30 14, 62 30, 112 18 M 98 9 L 113 18 L 100 29"));
const pointers = () => text("notes", h("p.muted", {}, c.pointers.title),
  h("ol", {}, ...c.pointers.items.map((t, i) => h("li", {}, h("span", {}, String(i + 1)), h("p", {}, t)))));

const eventFabric = (e) => () => {
  const page = h("div.fabric", { style: `background-image:url(img/fabric-${e.fabric}.jpg)` });
  if (DARK.has(e.fabric)) page.classList.add("dark");
  const open = (src) => {
    const close = () => { big.remove(); removeEventListener("keydown", key, true); };
    const key = (ev) => { if (ev.key === "Escape") close(); };
    const big = h("button.big", { type: "button", "aria-label": "close picture", onclick: close }, h("img", { src, alt: "" }));
    addEventListener("keydown", key, true);
    page.append(big);
  };
  const row = (list) => h("div.row", {}, ...list.map((src) =>
    h("button.print", { type: "button", "aria-label": "open picture", onclick: () => open(src) }, h("img", { src, alt: "", draggable: "false" }))));
  page.append(h("div.grid", {}, h("p", {}, "the vibe"), row(e.vibe), h("p", {}, "outfit inspos"), row(e.outfits)),
    h("span.hint", {}, "tap picture to open"));
  return page;
};
const eventPaper = (e) => () => text("event",
  h("p.muted", {}, e.when[0], h("br"), e.when[1]),
  h("h2.script", {}, e.title), h("p", {}, e.body), h("p.muted", {}, `outfit vibes: ${e.outfit}`));

const cover = (cls, words) => () => h(`p.${cls}`, {}, words);

/* ---------- guest wall ---------- */

const PER_PAGE = 6;
const TILT = [-2.5, 1.8, -1, 2.6, -1.8, 1];

function wallPages() {
  const mine = savedEntry();
  const people = mine ? [mine, ...c.guests] : c.guests;
  const count = 2 * Math.max(1, Math.ceil(people.length / (PER_PAGE * 2)));
  return Array.from({ length: count }, (_, page) => () => {
    const cards = people.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((g, n) =>
      h("div.card", { style: `--tilt:${TILT[(n + page) % 6]}deg` },
        h("img", { src: g.photo, alt: "", draggable: "false" }), h("p.script", {}, g.name), h("small", {}, g.relation)));
    const head = page < 2 && h(page ? "div.wall-head.hidden" : "div.wall-head", {},
      h("h2", {}, "who else is coming"),
      h("button.link.wall-link", { type: "button", tabindex: page ? "-1" : null, onclick: () => go(SPREAD.rsvp) }, "← sign the slambook too"));
    return h("div.wall-page", {}, h(head ? "div.wall.headed" : "div.wall", {}, head, ...cards));
  });
}

/* ---------- the book ---------- */

const slam = slambook({ onWall: () => go(SPREAD.rsvp + 1), onChange: () => build() });

const insidePages = [
  photo(c.opening.photo, c.opening.photoPosition), opening,
  photo(c.story.photo), story,
  photo(c.philosophy.photo), philosophy,
  photo(c.plan.photo), plan,
  ...c.events.flatMap((e) => [eventFabric(e), eventPaper(e)]),
  photo(c.pointers.photo, c.pointers.photoPosition), pointers,
  () => slam.left, () => slam.right,
];
const SPREAD = { invite: 1, itinerary: 4, rsvp: insidePages.length / 2 };
const MENU = [["invite", 0], ["itinerary", SPREAD.itinerary], ["rsvp", SPREAD.rsvp]];

const phone = matchMedia("(max-width: 760px)");
let pages = [], leaves = [], drawn = 0;
let spread = 0, side = "l", riffle = 0;

const chevron = () => svg("0 0 18 18", "M7 4l5 5-5 5");
const prev = h("button.arrow.prev", { type: "button", "aria-label": "previous page", onclick: () => step(-1) }, chevron());
const next = h("button.arrow.next", { type: "button", "aria-label": "next page", onclick: () => step(1) }, chevron());
const book = h("div.book");
const frame = h("div.frame", {}, book, h("div.caption", {}, h("p", {}, c.couple.names), h("p", {}, c.couple.dates)), prev, next);
const stage = h("main.stage", {}, frame);

const menu = MENU.map(([name]) => h("button", { type: "button", onclick: () => go(SPREAD[name]) }, name,
  svg("0 0 120 40", "M70 4 C 34 2, 4 10, 4 21 C 4 33, 40 37, 70 36 C 98 35, 117 28, 116 19 C 115 9, 92 4, 60 5 C 46 5.5, 34 8, 26 11", { preserveAspectRatio: "none" })));
const muteWords = ["mute", "unmute"].map((w) => h("span", {}, w));
const mute = h("button", { type: "button", onclick: () => { setMuted(!isMuted()); paintMute(); } }, ...muteWords);
function paintMute() { muteWords.forEach((w, i) => w.classList.toggle("show", (i === 1) === isMuted())); }

function build() {
  pages = [
    cover("script", c.couple.cover), ...insidePages, ...wallPages(), cover("sign-off", c.couple.backCover),
  ];
  drawn = 0;
  leaves = Array.from({ length: pages.length / 2 }, (_, i) => {
    const front = h("section.face.front"), back = h("section.face.back");
    if (i === 0) front.classList.add("cover");
    if (i === pages.length / 2 - 1) back.classList.add("cover");
    return h("div.leaf", {}, front, back);
  });
  book.replaceChildren(h("div.board.l"), h("div.board.r"), ...leaves);
  spread = Math.min(spread, leaves.length);
  paint();
}

/** Page contents are made two spreads ahead, so photos load as they are needed. */
function draw(until) {
  for (; drawn < Math.min(until, pages.length); drawn++) leaves[drawn >> 1].children[drawn & 1].append(pages[drawn]());
}

function paint() {
  const n = leaves.length;
  draw((spread + 2) * 2 + 1);
  leaves.forEach((leaf, i) => {
    const flipped = i < spread;
    leaf.classList.toggle("flipped", flipped);
    leaf.classList.remove("peek");
    leaf.style.setProperty("--z", `${(flipped ? i + 1 : n - i) * 0.5}px`);
    leaf.style.zIndex = flipped ? n + 1 + i : n - i;
    leaf.children[0].inert = i !== spread;
    leaf.children[1].inert = i !== spread - 1;
  });
  const front = spread === 0, back = spread === n;
  frame.classList.toggle("at-front", front);
  frame.classList.toggle("at-back", back);
  frame.classList.toggle("closed", front || back);
  frame.classList.toggle("side-l", !front && !back && side === "l");
  frame.classList.toggle("side-r", !front && !back && side === "r");
  prev.disabled = front;
  next.disabled = back;
  menu.forEach((b, i) => {
    const on = spread >= MENU[i][1] && spread < (MENU[i + 1]?.[1] ?? Infinity);
    b.classList.toggle("on", on);
    on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
  });
}

function turnTo(target) {
  if (target < 0 || target > leaves.length || target === spread) return;
  if (spread === SPREAD.rsvp) slam.stopCamera();
  spread = target;
  pageSound();
  paint();
}

/** One step forward or back: a spread on desktop, a single page on a phone. */
function step(dir) {
  clearInterval(riffle);
  if (phone.matches && spread > 0 && spread < leaves.length) {
    if (dir > 0 && side === "l") { side = "r"; return paint(); }
    if (dir < 0 && side === "r") { side = "l"; return paint(); }
  }
  side = dir > 0 ? "l" : "r";
  turnTo(spread + dir);
}

/** Menu jumps flick through the pages on the way. */
function go(target) {
  clearInterval(riffle);
  side = "l";
  if (target === spread) return paint();
  const one = () => {
    turnTo(spread + Math.sign(target - spread));
    if (spread === target) clearInterval(riffle);
  };
  riffle = setInterval(one, 110);
  one();
}

/* ---------- hands ---------- */

const BUSY = "a, button, input, label, canvas, video, .pg-still";
const halfAt = (x) => { const r = book.getBoundingClientRect(); return x > r.left + r.width / 2 ? 1 : -1; };

let swiped = false;
frame.addEventListener("click", (e) => {
  if (swiped || e.target.closest(BUSY) || !e.target.closest(".face")) return;
  if (spread === 0) return step(1);
  if (spread === leaves.length) return step(-1);
  if (!phone.matches) return step(halfAt(e.clientX));
  step(e.clientX > innerWidth / 2 ? 1 : -1);
});

frame.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || phone.matches) return;
  const face = !e.target.closest(BUSY) && e.target.closest(".face");
  const over = face && face.parentNode;
  leaves.forEach((leaf, i) => leaf.classList.toggle("peek", leaf === over && (i === spread || i === spread - 1)));
});
frame.addEventListener("pointerleave", () => leaves.forEach((l) => l.classList.remove("peek")));

let lastWheel = -Infinity;
addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) < 6 || e.timeStamp - lastWheel < 800) return;
  lastWheel = e.timeStamp;
  step(Math.sign(e.deltaY));
}, { passive: true });

let touch = null;
stage.addEventListener("touchstart", (e) => {
  swiped = false;
  touch = e.touches.length === 1 && !e.target.closest("canvas, input") ? [e.touches[0].clientX, e.touches[0].clientY] : null;
}, { passive: true });
stage.addEventListener("touchend", (e) => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
  touch = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) { swiped = true; step(dx < 0 ? 1 : -1); }
}, { passive: true });

addEventListener("keydown", (e) => {
  if (e.target.closest?.("input")) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});

function fit() {
  frame.style.setProperty("--s", Math.min(1, (innerWidth - 24) / 348, (innerHeight - 200) / 470));
}

/* ---------- start ---------- */

document.getElementById("app").append(
  h("nav.nav", { "aria-label": "sections" }, ...menu), h("div.side", {}, mute), stage);
paintMute();
fit();
build();
addEventListener("resize", fit);
armSound();

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
Promise.race([
  Promise.all([document.fonts.load("500 14px 'Open Runde'"), document.fonts.load("28px 'Homemade Apple'")]),
  wait(1000),
]).finally(() => stage.classList.add("ready"));
