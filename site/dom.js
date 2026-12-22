const SVG = "http://www.w3.org/2000/svg";

/** h("button.link", { onclick }, "text", child…) */
export function h(spec, props = {}, ...children) {
  const [tag, ...classes] = spec.split(".");
  const el = document.createElement(tag || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "style") el.style.cssText = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

export function svg(viewBox, paths, attrs = {}) {
  const el = document.createElementNS(SVG, "svg");
  for (const [k, v] of Object.entries({ viewBox, "aria-hidden": "true", ...attrs })) el.setAttribute(k, v);
  for (const p of [paths].flat()) {
    const path = document.createElementNS(SVG, "path");
    for (const [k, v] of Object.entries(typeof p === "string" ? { d: p } : p)) path.setAttribute(k, v);
    el.append(path);
  }
  return el;
}

/** localStorage that never throws (private windows, embedded previews). */
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
