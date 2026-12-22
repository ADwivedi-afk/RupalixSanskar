// The drawn parts of the look: the stamp, the arch and the cover.
// One stamp template. An event only changes colour, picture, flowers, words and one small detail.
const N = (n) => n.toFixed(1);

function perforated(w, h, cols, rows, r) {
  const px = w / cols, py = h / rows;
  let d = `M${r} 0`;
  for (let i = 1; i <= cols; i++) d += `H${N(i * px - r)}` + (i < cols ? `a${r} ${r} 0 0 0 ${2 * r} 0` : `a${r} ${r} 0 0 0 ${r} ${r}`);
  for (let i = 1; i <= rows; i++) d += `V${N(i * py - r)}` + (i < rows ? `a${r} ${r} 0 0 0 0 ${2 * r}` : `a${r} ${r} 0 0 0 ${-r} ${r}`);
  for (let i = cols - 1; i >= 0; i--) d += `H${N(i * px + r)}` + (i ? `a${r} ${r} 0 0 0 ${-2 * r} 0` : `a${r} ${r} 0 0 0 ${-r} ${-r}`);
  for (let i = rows - 1; i >= 0; i--) d += `V${N(i * py + r)}` + (i ? `a${r} ${r} 0 0 0 0 ${-2 * r}` : `a${r} ${r} 0 0 0 ${r} ${-r}`);
  return d + "Z";
}

// jharokha arch: scallops on each side, an ogee tip
function arch(x0, x1, base, spring, tip) {
  const w = (x1 - x0) / 2, rise = spring - tip, mid = (x0 + x1) / 2;
  const left = [[0, 1], [.09, .7], [.3, .45], [.56, .3], [.8, .22]].map(([a, b]) => [x0 + a * w, tip + b * rise]);
  const right = left.map(([x, y]) => [2 * mid - x, y]).reverse();
  const hop = (a, b) => { const r = Math.hypot(b[0] - a[0], b[1] - a[1]) * .58; return `A${N(r)} ${N(r)} 0 0 1 ${N(b[0])} ${N(b[1])}`; };
  let d = `M${x0} ${base}V${N(spring)}`;
  for (let i = 1; i < left.length; i++) d += hop(left[i - 1], left[i]);
  const e = left.at(-1), f = right[0];
  d += `Q${N(mid - .06 * w)} ${N(e[1] - .02 * rise)} ${mid} ${tip}Q${N(mid + .06 * w)} ${N(f[1] - .02 * rise)} ${N(f[0])} ${N(f[1])}`;
  for (let i = 1; i < right.length; i++) d += hop(right[i - 1], right[i]);
  return d + `V${base}Z`;
}

const EDGE = perforated(600, 800, 21, 28, 8.5);
const ARCH = arch(84, 516, 566, 268, 78);

// the cancellation lines are leheriya waves
function postmark(e) {
  const wave = (y) => { let d = `M66 ${y}`; for (let i = 0; i < 5; i++) d += `q7 -8 14 0t14 0`; return `<path d="${d}"/>`; };
  return `<g class="postmark" transform="translate(${e.mark ?? "470 700"}) rotate(-12)" fill="none" stroke="${e.markInk}" stroke-width="2">
    <circle r="60"/><circle r="41" stroke-width="1.4"/>${[-24, -8, 8, 24].map(wave).join("")}
    <path id="pm-${e.id}" d="M-46.5 0a46.5 46.5 0 1 1 93 0a46.5 46.5 0 1 1 -93 0" stroke="none"/>
    <g fill="${e.markInk}" stroke="none" text-anchor="middle">
      <text class="body" font-size="14" letter-spacing="1.6"><textPath href="#pm-${e.id}" startOffset="25%">${e.markTop}</textPath></text>
      <text class="body" font-size="24" font-weight="500" y="2">${e.day}</text><text class="body" font-size="15" letter-spacing="1.5" y="20">FEB 27</text></g></g>`;
}

// mundavalya: strands of pearls and flowers, tied across the brow at a Marathi wedding
function strands(x, dir) {
  let s = "";
  [[0, 11], [15, 8]].forEach(([dx, n]) => {
    for (let i = 0; i < n; i++) s += `<circle cx="${x + dir * dx}" cy="${286 + i * 11}" r="4.2" fill="#FBF3E2" stroke="#8A6528" stroke-width=".9"/>`;
    s += `<circle cx="${x + dir * dx}" cy="${290 + n * 11}" r="7.5" fill="#E08A2C" stroke="#7A3F1D" stroke-width="1"/>`;
  });
  return s;
}

// what each event changes on the stamp, and what stands at the foot of its page: [picture, left, width, alt]
const STYLE = {
  sangeet: { band: "#EDAE27", ink: "#8E2349", markInk: "#14487B", picture: "img/sangeet.webp", spray: "img/spray-bougainvillea.webp",
    foot: [["safa", 48, 118, "A pink safa on a stool"], ["haldi-kumkum", 188, 118, "Haldi and kumkum on a brass tray"]] },
  lagn: { band: "#74382E", ink: "#74382E", markInk: "#3B211C", picture: "img/lagn.webp", spray: "img/spray-marigold.webp", ornate: true,
    foot: [["cow", 22, 66, "A small white cow and her calf"], ["marigold-basket", 190, 92, "A basket of marigolds"], ["kalash", 98, 112, "A copper kalash with mango leaves and a coconut"], ["bangles", 276, 52, "Green glass bangles"]] },
  reception: { band: "#14487B", ink: "#14487B", markInk: "#B4315F", picture: "img/reception.webp", spray: "img/spray-lotus.webp", y: 64,
    foot: [["urli", 84, 180, "A brass urli with lotuses and lamps"]] },
};
export const footOf = (id) => STYLE[id].foot;

let made = 0; // each drawing gets its own ids, because one stamp can be on two pages

export function stamp(event) {
  const id = `${event.id}-${++made}`, e = { ...event, ...STYLE[event.id], id, markTop: event.name.toUpperCase() };
  const comb = e.ornate ? Array.from({ length: 36 }, (_, i) => `<path d="M${57 + i * 13.5} 57l6.750 9 6.750-9z"/>`).join("") : "";
  return `<svg class="stamp" viewBox="-6 -6 612 812" aria-hidden="true">
  <defs><clipPath id="a-${id}"><path d="${ARCH}"/></clipPath>
  <clipPath id="s-${id}" clip-rule="evenodd"><path clip-rule="evenodd" d="M50 50H550V566H50Z ${ARCH}"/></clipPath></defs>
  <path d="${EDGE}" fill="${e.band}"/><rect x="30" y="30" width="540" height="740" fill="#FEF6E9"/>
  <g clip-path="url(#s-${id})" style="mix-blend-mode:multiply"><image href="${e.spray}" x="50" y="50" width="272" height="272"/>
    <image href="${e.spray}" x="50" y="50" width="272" height="272" transform="matrix(-1 0 0 1 600 0)"/></g>
  <g fill="none" stroke="#A9813F"><rect x="38" y="38" width="524" height="724" stroke-width="2.2"/><rect x="46" y="46" width="508" height="708" stroke-width="1"/></g>
  <g clip-path="url(#a-${id})"><image href="${e.picture}" x="84" y="${e.y ?? 40}" width="432" height="576" preserveAspectRatio="xMidYMid slice" ${e.zoom ? `transform="${e.zoom}"` : ""}/></g>
  <path d="${ARCH}" fill="none" stroke="#A9813F" stroke-width="9"/><path d="${ARCH}" fill="none" stroke="#FEF6E9" stroke-width="5.5"/><path d="${ARCH}" fill="none" stroke="${e.band}" stroke-width="2"/>
  ${e.ornate ? `<g fill="#A9813F">${comb}</g>${strands(100, 1)}${strands(500, -1)}` : ""}
  <g fill="${e.ink}"><text class="display" x="${e.nameX ?? 70}" y="640" font-size="${e.size ?? 54}">${e.name}</text>
  <text class="body" x="72" y="694" font-size="27" font-style="italic">${e.line}</text>
  <text class="body" x="72" y="738" font-size="25" font-weight="500">${e.date}</text>
  <text class="deva" x="530" y="622" font-size="28" text-anchor="end">${e.deva}</text></g>
  <g class="mark">${postmark(e)}</g></svg>`;
}

const frame = (d, inner, tint = "#FEF6E9") => `<path d="${d}" fill="none" stroke="#A9813F" stroke-width="9"/><path d="${d}" fill="none" stroke="${tint}" stroke-width="5.5"/><path d="${d}" fill="none" stroke="${inner}" stroke-width="2"/>`;
const TALL = arch(62, 538, 742, 330, 84);

/** A full page with the arch: a photo inside it, or the welcome painting. */
export function archPage({ photo, from, ground, line }) {
  const id = `arch-${++made}`;
  const inside = photo
    ? `<image href="${photo}" x="62" y="84" width="476" height="658" preserveAspectRatio="${from === "bottom" ? "xMidYMax" : "xMidYMid"} slice"/>`
    : `<rect x="62" y="84" width="476" height="658" fill="#EDAE27"/>
       <image href="img/tree.webp" x="20" y="196" width="300" height="548" preserveAspectRatio="xMidYMax meet"/>
       <image href="img/tree.webp" x="20" y="196" width="300" height="548" preserveAspectRatio="xMidYMax meet" transform="matrix(-1 0 0 1 600 0)"/>
       <image href="img/vrindavan.webp" x="205" y="440" width="190" height="296" preserveAspectRatio="xMidYMax meet"/>`;
  return `<svg class="arch" viewBox="0 0 600 810" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><clipPath id="${id}"><path d="${TALL}"/></clipPath></defs>
  <rect width="600" height="810" fill="${ground}"/>
  <rect x="22" y="22" width="556" height="766" fill="none" stroke="${line}" stroke-width="2"/><rect x="31" y="31" width="538" height="748" fill="none" stroke="${line}" stroke-width="1"/>
  <g clip-path="url(#${id})">${inside}</g>${frame(TALL, ground)}</svg>`;
}

/** The small stamp on the front cover. */
export function coverStamp(monogram, dates) {
  const id = `cover-${++made}`;
  return `<svg class="stamp" viewBox="-6 -6 612 812" aria-hidden="true">
  <defs><clipPath id="${id}" clip-rule="evenodd"><path clip-rule="evenodd" d="M50 50H550V566H50Z ${ARCH}"/></clipPath></defs>
  <path d="${EDGE}" fill="#EDAE27"/><rect x="30" y="30" width="540" height="740" fill="#FEF6E9"/>
  <g clip-path="url(#${id})" style="mix-blend-mode:multiply"><image href="img/spray-marigold.webp" x="50" y="50" width="272" height="272"/>
    <image href="img/spray-marigold.webp" x="50" y="50" width="272" height="272" transform="matrix(-1 0 0 1 600 0)"/></g>
  <g fill="none" stroke="#A9813F"><rect x="38" y="38" width="524" height="724" stroke-width="2.2"/><rect x="46" y="46" width="508" height="708" stroke-width="1"/></g>
  <path d="${ARCH}" fill="#B4315F"/>${frame(ARCH, "#B4315F")}
  <text class="display" x="300" y="352" font-size="128" text-anchor="middle" fill="#FEF3E4">${monogram.replace("&", "&amp;")}</text>
  <image href="img/lotus-one.webp" x="200" y="420" width="200" height="126"/>
  <text class="body" x="300" y="680" font-size="44" font-weight="500" text-anchor="middle" fill="#74382E">${dates}</text></svg>`;
}
