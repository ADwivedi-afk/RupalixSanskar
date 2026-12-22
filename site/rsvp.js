import { rsvp as copy } from "./content.js";
import { h, svg, store } from "./dom.js";
import { penSound } from "./sound.js";

const KEY = "invite-slam";

/**
 * DEMO: the answer stays in this browser and nobody else receives it.
 * When the real site has a server, send `entry` from here and throw on failure.
 */
async function submit(entry) {
  if (!store.set(KEY, JSON.stringify(entry))) throw new Error("not saved");
}

export function savedEntry() {
  try { return JSON.parse(store.get(KEY)); } catch { return null; }
}

const box = () => {
  const s = svg("0 0 16 16", [
    { class: "edge", d: "M2.5 3 C 6 2.4, 10 2.6, 13.6 2.8 C 13.4 6.5, 13.6 10, 13.3 13.4 C 9.5 13.6, 6 13.3, 2.6 13.5 C 2.8 10, 2.4 6.5, 2.5 3" },
    { class: "tick", d: "M4.2 8.6 L 7 11.4 L 15 2" },
  ]);
  s.setAttribute("class", "box");
  return s;
};

/** Text input whose letters are drawn on top, each one inked in as it is typed. */
function written(state, key, placeholder, max, label) {
  const ink = h("div", { "aria-hidden": "true" });
  let shown = "";
  const paint = (animate) => {
    const text = input.value;
    let same = 0;
    while (same < shown.length && same < text.length && shown[same] === text[same]) same++;
    ink.replaceChildren(...[...text].map((c, i) => h(animate && i >= same && text.length > shown.length ? "span" : "span.still", {}, c)));
    ink.scrollLeft = input.scrollLeft;
    shown = text;
  };
  const input = h("input", {
    type: "text", placeholder, maxlength: max, autocomplete: "off", spellcheck: "false", "aria-label": label,
    oninput: () => { state[key] = input.value; penSound(); paint(true); },
    onscroll: () => { ink.scrollLeft = input.scrollLeft; },
    onblur: () => { ink.scrollLeft = input.scrollLeft; },
  });
  input.value = state[key];
  paint(false);
  return h("div.write", {}, input, ink);
}

function choices(state, key, options, stacked) {
  const wrap = h(stacked ? "div.options.stack" : "div.options", { role: "radiogroup", "aria-label": key });
  wrap.append(...options.map((text) => {
    const b = h("button.option", {
      type: "button", role: "radio", "aria-checked": String(state[key] === text),
      onclick: () => {
        state[key] = text;
        for (const o of wrap.children) {
          o.classList.toggle("on", o === b);
          o.setAttribute("aria-checked", String(o === b));
        }
        penSound();
      },
    }, box(), text);
    if (state[key] === text) b.classList.add("on");
    return b;
  }));
  return wrap;
}

const blank = () => ({ photo: null, name: "", relation: "", staying: "", diet: "", drinking: "", fun: "", agreed: false, signature: null });

/** Left and right slambook pages. They share one state, so they are made together. */
export function slambook({ onWall, onChange }) {
  let state = blank();
  let stream = null;
  const left = h("div.text.slam.pg-still");
  const right = h("div.text.form.pg-still");

  const stopCamera = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };

  function selfie() {
    const spot = h("div.selfie.empty");
    const ask = (note, label = "Take a cute selfie") => {
      spot.className = "selfie empty";
      spot.replaceChildren(h("div.ask.perf", {}, note && h("span", {}, note), h("button.link", { type: "button", onclick: open }, label)));
    };
    async function open() {
      spot.replaceChildren(h("div.ask.perf", {}, "Opening the camera…"));
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } } });
        const video = h("video", { playsinline: true, muted: true, autoplay: true });
        video.muted = true;
        video.srcObject = stream;
        await video.play();
        spot.className = "selfie";
        spot.replaceChildren(video, h("button.snap", { type: "button", "aria-label": "take the picture", onclick: () => snap(video) }));
      } catch {
        stopCamera();
        ask("Couldn’t reach your camera", "Try again");
      }
    }
    function snap(video) {
      const c = h("canvas", { width: 720, height: 900 });
      const g = c.getContext("2d");
      const s = Math.max(720 / video.videoWidth, 900 / video.videoHeight);
      const w = video.videoWidth * s, hh = video.videoHeight * s;
      g.translate(720, 0);
      g.scale(-1, 1);
      g.drawImage(video, (720 - w) / 2, (900 - hh) / 2, w, hh);
      state.photo = c.toDataURL("image/jpeg", 0.9);
      stopCamera();
      show();
    }
    function show() {
      spot.className = "selfie";
      spot.replaceChildren(
        h("div.shot.perf", {}, h("img", { src: state.photo, alt: "your selfie" })),
        h("button.link.retake", { type: "button", onclick: () => { state.photo = null; open(); } }, "Retake"),
      );
    }
    state.photo ? show() : ask();
    return spot;
  }

  function signaturePad() {
    const ratio = Math.max(2, devicePixelRatio || 1);
    const canvas = h("canvas", { width: 152 * ratio, height: 64 * ratio, "aria-label": "sign here" });
    const g = canvas.getContext("2d");
    g.scale(ratio, ratio);
    g.strokeStyle = "#74382e";
    g.lineWidth = 1.6;
    g.lineCap = g.lineJoin = "round";
    const hint = h("span.draw", {}, "draw"), label = h("span", {}, "sign here");
    const clear = h("button.link", {
      type: "button", hidden: true,
      onclick: () => { g.clearRect(0, 0, 152, 64); state.signature = null; hint.hidden = false; clear.hidden = true; label.textContent = "sign here"; },
    }, "clear");
    let last = null, lastSound = 0;
    const at = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * 152, (e.clientY - r.top) / r.height * 65];
    };
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      last = at(e);
      hint.hidden = true;
      g.beginPath(); g.moveTo(...last); g.lineTo(last[0] + 0.1, last[1]); g.stroke();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!last) return;
      const p = at(e);
      g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke();
      last = p;
      if (e.timeStamp - lastSound > 110) { penSound(); lastSound = e.timeStamp; }
    });
    const end = () => {
      if (!last) return;
      last = null;
      state.signature = canvas;
      label.textContent = "signed";
      clear.hidden = false;
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    return h("div.pad", {}, canvas, hint, h("div.foot", {}, label, clear));
  }

  /** Selfie with the signature on a paper strip underneath. */
  async function joined() {
    if (!state.signature) return state.photo;
    const img = new Image();
    img.src = state.photo;
    await img.decode();
    const strip = 720 * 64 / 152;
    const c = h("canvas", { width: 720, height: 900 + Math.round(strip) });
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0);
    g.drawImage(state.signature, 0, 900, 720, strip);
    return c.toDataURL("image/jpeg", 0.9);
  }

  function blankPages() {
    left.className = "text slam pg-still";
    left.replaceChildren(
      h("h2.display", {}, copy.title),
      h("button.link.wall-link", { type: "button", onclick: onWall }, "See who else is coming"),
      selfie(),
      h("div.who", {},
        h("label.field", {}, h("span", {}, "Name"), written(state, "name", "write here", 80, "name")),
        h("label.field", {}, h("span", {}, "You are"), written(state, "relation", copy.relationPlaceholder, 80, "you are"))),
    );

    const problem = h("p.problem", { role: "alert" });
    const send = h("button.send", { type: "button" }, "Sign and send");
    const agree = h("button.option.agree", {
      type: "button", role: "checkbox", "aria-checked": String(state.agreed),
      onclick: () => { state.agreed = agree.classList.toggle("on"); agree.setAttribute("aria-checked", String(state.agreed)); penSound(); },
    }, box(), h("span", {}, copy.agreement));
    send.addEventListener("click", async () => {
      problem.textContent = !state.photo ? "Take a selfie on the left page first"
        : !state.name.trim() ? "Add your name on the left page first"
        : !state.agreed ? "Tick the last box too" : "";
      if (problem.textContent) return;
      send.disabled = true;
      send.textContent = "Sending…";
      try {
        const { signature, ...answers } = state;
        await submit({ ...answers, name: state.name.trim(), relation: state.relation.trim(), photo: await joined() });
        state = blank();
        render();
        onChange();
      } catch {
        problem.textContent = "That didn’t go through. Try once more?";
        send.disabled = false;
        send.textContent = "Sign and send";
      }
    });
    right.className = "text form pg-still";
    right.replaceChildren(
      h("div.ask-row", {}, h("span", {}, "Staying for"), choices(state, "staying", copy.staying)),
      h("label.ask-row", {}, h("span", {}, "Anything you don’t eat?"), written(state, "diet", copy.dietPlaceholder, 300, "anything you don’t eat?")),
      h("div.ask-row", {}, h("span", {}, "Will you be drinking?"), choices(state, "drinking", copy.drinking)),
      h("div.ask-row", {}, h("span", {}, copy.funQuestion), choices(state, "fun", copy.funAnswers, true)),
      agree,
      h("div.sign", {}, signaturePad(), send),
      problem,
    );
  }

  function sentPages(entry) {
    left.className = "text slam pg-still";
    left.replaceChildren(h("div.selfie", {}, h("div.shot.perf", {}, h("img", { src: entry.photo, alt: "your selfie" }))), h("p", {}, entry.name));
    right.className = "text sent pg-still";
    const again = h("button.link.wall-link", {
      type: "button",
      onclick: () => { again.textContent = "Opening it…"; store.del(KEY); render(); onChange(); },
    }, "Fill the slambook again");
    right.replaceChildren(
      h("h2.display", {}, `${copy.thanks} ${entry.name.split(/\s+/)[0]}`),
      h("button.link.wall-link", { type: "button", onclick: onWall }, "See who else is coming"),
      again,
    );
  }

  function render() {
    const entry = savedEntry();
    entry ? sentPages(entry) : blankPages();
  }
  render();
  return { left, right, stopCamera };
}
