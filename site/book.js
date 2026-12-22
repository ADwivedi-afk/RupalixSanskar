import * as c from "./content.js";
import { h, svg } from "./dom.js";
import { slambook, savedEntry } from "./rsvp.js";
import { archPage, coverStamp, footOf, stamp } from "./stamp.js";
import { armSound, isMuted, setMuted, pageSound } from "./sound.js";

/* ---------- pages ---------- */

const drawing = (cls, markup) => { const el = h(`div.${cls}`); el.innerHTML = markup; return el; };
const text = (kind, ...children) => h(`div.text.${kind}`, {}, ...children);
const paras = (list) => list.map((p) => h("p", {}, p));
const title = (words) => h("h2.display", {}, words);
/** Paintings standing on the woven border at the bottom of a page: [picture, left, width, alt] */
const foot = (items) => h("div.foot", {}, ...items.map(([name, left, width, alt]) =>
  h("img", { src: `img/${name}.webp`, alt, draggable: "false", style: `left:${left}px;width:${width}px` })), h("div.paithani"));
const mapLink = () => h("a.link", { href: c.venue.link, target: "_blank", rel: "noreferrer" }, c.venue.name);

const inArch = (page, ground, line) => () => drawing("full", archPage({ photo: page.photo, from: page.photoFrom, ground, line }));

const opening = () => text("opening", h("p.deva", {}, c.opening.deva), title(c.opening.title), h("p", {}, c.opening.lead),
  h("p.when", {}, c.couple.dates, h("br"), mapLink()), foot([["marigold-basket", 124, 100, "A basket of marigolds"]]));
const story = () => text("story", title(c.story.title), ...paras(c.story.paragraphs));
const philosophy = () => text("philosophy", title(c.philosophy.title), ...paras(c.philosophy.paragraphs),
  foot([["lotus", 14, 320, "Lotuses in a row"]]));

const eventSpread = (i) => SPREAD.itinerary + 1 + i;
const planStamps = () => h("div.set", {}, ...c.events.map((e, i) => {
  const b = h("button", { type: "button", "aria-label": `Open ${e.name}`, onclick: () => go(eventSpread(i)) });
  b.innerHTML = stamp(e);
  return b;
}));
const plan = () => text("plan", title(c.plan.title), h("p", {}, c.plan.note),
  h("ol", {}, ...c.events.map((e, i) => h("li", {}, h("button", { type: "button", onclick: () => go(eventSpread(i)) }, h("b", {}, e.name), h("span", {}, e.when))))),
  h("p", {}, mapLink()));

const eventStamp = (e) => () => {
  const page = drawing("ground", stamp(e));
  page.setAttribute("role", "img");
  page.setAttribute("aria-label", `${e.name} stamp, ${e.date}`);
  return page;
};
const eventPaper = (e) => () => text("event", h("p.deva", {}, e.deva), title(e.name),
  h("p.when", {}, e.when, h("br"), mapLink()), h("p", {}, e.body), h("p", {}, h("i", {}, `What to wear: ${e.wear}`)), foot(footOf(e.id)));

const pointers = () => text("notes", title(c.pointers.title),
  h("ol", {}, ...c.pointers.items.map((t, i) => h("li", {}, h("span", {}, String(i + 1)), h("p", {}, t)))));

const frontCover = () => drawing("cover-stamp", coverStamp(c.couple.monogram, c.couple.dates));
const backCover = () => h("div.cover-end", {}, h("img", { src: "img/lotus-one.webp", alt: "", draggable: "false" }), h("p.display", {}, c.couple.backCover));

/* ---------- guest wall ---------- */

const PER_PAGE = 6;
const TILT = [-2, 1.5, -1, 2, -1.5, 1];
const BANDS = ["marigold", "maroon", "peacock", "rani"];

function wallPages() {
  const mine = savedEntry();
  const people = mine ? [mine, ...c.guests] : c.guests;
  const count = 2 * Math.max(1, Math.ceil(people.length / (PER_PAGE * 2)));
  return Array.from({ length: count }, (_, page) => () => {
    const cards = people.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((g, n) =>
      h("div.card", { style: `--tilt:${TILT[(n + page) % 6]}deg;--band:var(--${BANDS[(n + page) % 4]})` },
        h("div.perf", {}, h("img", { src: g.photo, alt: "", draggable: "false" }), h("p", {}, g.name), h("small", {}, g.relation))));
    const head = page < 2 && h(page ? "div.wall-head.hidden" : "div.wall-head", {},
      h("h2.display", {}, "Who else is coming"),
      h("button.link.wall-link", { type: "button", tabindex: page ? "-1" : null, onclick: () => go(SPREAD.rsvp) }, "Sign the slambook too"));
    return h("div.wall-page", {}, h(head ? "div.wall.headed" : "div.wall", {}, head, ...cards));
  });
}

/* ---------- the book ---------- */

const slam = slambook({ onWall: () => go(SPREAD.rsvp + 1), onChange: () => build() });

const insidePages = [
  inArch({}, "#EBC0B4", "#74382E"), opening,
  inArch(c.story, "#74382E", "#EDAE27"), story,
  inArch(c.philosophy, "#4F6B2F", "#FEF3E4"), philosophy,
  planStamps, plan,
  ...c.events.flatMap((e) => [eventStamp(e), eventPaper(e)]),
  inArch(c.pointers, "#14487B", "#EDAE27"), pointers,
  () => slam.left, () => slam.right,
];
const SPREAD = { invite: 1, itinerary: 4, rsvp: insidePages.length / 2 };
const MENU = [["invite", 0], ["itinerary", SPREAD.itinerary], ["rsvp", SPREAD.rsvp]];

const phone = matchMedia("(max-width: 760px)");
const LOGO_SHAPE = 781 / 900;
let pages = [], leaves = [], drawn = 0;
let spread = 0, side = "l", riffle = 0;

const chevron = () => svg("0 0 18 18", "M7 4l5 5-5 5");
const prev = h("button.arrow.prev", { type: "button", "aria-label": "previous page", onclick: () => step(-1) }, chevron());
const next = h("button.arrow.next", { type: "button", "aria-label": "next page", onclick: () => step(1) }, chevron());
const book = h("div.book");
const frame = h("div.frame", {}, book, h("div.caption", {}, h("p", {}, c.couple.dates)), prev, next);
const stage = h("main.stage", {}, frame);

const menu = MENU.map(([name]) => h("button", { type: "button", onclick: () => go(SPREAD[name]) }, name));
const muteWords = ["mute", "unmute"].map((w) => h("span", {}, w));
const mute = h("button", { type: "button", onclick: () => { setMuted(!isMuted()); paintMute(); } }, ...muteWords);
function paintMute() { muteWords.forEach((w, i) => w.classList.toggle("show", (i === 1) === isMuted())); }

function build() {
  pages = [
    frontCover, ...insidePages, ...wallPages(), backCover,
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
    leaf.children[1].classList.toggle("now", i === spread - 1); // the postmark lands on the open stamp
  });
  const front = spread === 0, back = spread === n;
  frame.classList.toggle("at-front", front);
  frame.classList.toggle("at-back", back);
  frame.classList.toggle("closed", front || back);
  document.body.classList.toggle("open", !front);
  fit();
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

/** The logo is large on the cover and small once the book opens. The book takes the room that is left. */
function fit() {
  const small = phone.matches, open = spread > 0;
  const widest = small ? (open ? 150 : 200) : (open ? 150 : 250);
  const logo = Math.min(widest, innerHeight * (open ? 0.17 : 0.27));
  const top = logo * LOGO_SHAPE + (small ? 62 : 74);
  const root = document.documentElement.style;
  root.setProperty("--logo", `${logo}px`);
  root.setProperty("--top", `${top}px`);
  const wide = small ? (innerWidth - 24) / 348 : (innerWidth - 150) / 696;
  root.setProperty("--s", Math.max(0.5, Math.min(small ? 1 : 1.25, wide, (innerHeight - top - 62) / 470)));
}

/* ---------- start ---------- */

document.getElementById("app").append(
  h("header.top", {}, h("h1", {}, h("img.logo", { src: "img/logo.webp", width: 900, height: 781, alt: c.couple.names, draggable: "false" })),
    h("nav.nav", { "aria-label": "sections" }, ...menu)), h("div.side", {}, mute), stage);
paintMute();
build();
addEventListener("resize", fit);
armSound();

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
Promise.race([
  Promise.all([document.fonts.load("500 30px 'Playfair Display'"), document.fonts.load("16px 'EB Garamond'")]),
  wait(1000),
]).finally(() => stage.classList.add("ready"));
