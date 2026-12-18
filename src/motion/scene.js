import { cue, ease, field, sampleName, sweep } from "./field.js";
import { chapters, travel } from "./travel.js";

function glyphs() {
  const atlas = document.createElement("canvas");
  atlas.width = 96;
  atlas.height = 32;
  const ctx = atlas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(14, 5, 4, 22);
  ctx.fillRect(8, 5, 16, 4);
  ctx.fillRect(8, 23, 16, 4);
  ctx.fillRect(46, 3, 4, 26);
  ctx.fillRect(77, 7, 6, 6);
  ctx.fillRect(77, 19, 6, 6);
  return atlas;
}

// Blend subpixel grains into one white alpha plate instead of issuing a
// separate canvas operation for each. A short trail follows the local slope.
function grains(ctx, ratio) {
  const { width, height } = ctx.canvas;
  const plate = ctx.createImageData(width, height);
  const pixels = new Uint32Array(plate.data.buffer);
  const bytes = plate.data;
  const stride = width * 4;

  function dot(x, y, light) {
    if (x < 0 || x >= width - 1 || y < 0 || y >= height - 1) return;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const i = iy * stride + 4 * ix + 3;
    const dx = x - ix;
    const dy = y - iy;
    bytes[i] += light * (1 - dx) * (1 - dy);
    bytes[i + 4] += light * dx * (1 - dy);
    bytes[i + stride] += light * (1 - dx) * dy;
    bytes[i + stride + 4] += light * dx * dy;
  }

  function grain(x, y, dx, dy, light) {
    x *= ratio;
    y *= ratio;
    if (light < .012) return;
    const ink = light * 178 * ratio;
    dot(x, y, ink);
    dx *= ratio;
    dy *= ratio;
    dot(x + dx, y + dy, ink * .75);
    if (ratio > 1) dot(x + dx * .5, y + dy * .5, ink * (ratio - 1));
  }

  return {
    grain,
    begin() { pixels.fill(0x00ffffff); },
    paint() { ctx.putImageData(plate, 0, 0); },
  };
}

export function mountStory(root) {
  const find = selector => root.querySelector(selector);
  const canvas = find("canvas");
  const header = document.querySelector("header");
  const pause = header.querySelector(".ambient");
  const ctx = canvas.getContext("2d");
  ctx.resetTransform();
  const name = sampleName(path => {
    const outline = new Path2D(path);
    return (x, y) => ctx.isPointInPath(outline, x, y, "evenodd");
  });
  const atlas = glyphs();
  const art = find(".art");
  const token = find(".token");
  const state = find(".state");
  const awards = find(".awards");
  const rows = [...awards.querySelectorAll("h2, li")];
  const count = chapters.length - 1;
  const hasScrollEnd = "onscrollend" in document;
  const releaseDelay = 240;
  root.style.setProperty("--range", `${count * 100}svh`);
  root.querySelectorAll(":scope > [id]").forEach(node => {
    node.style.setProperty("--stop", `${chapters.indexOf(node.id) * 100}svh`);
  });

  const layers = [];
  function reveal(selector, enter, exit) {
    root.querySelectorAll(selector).forEach((node, i) => {
      const delay = .025 * i;
      layers.push({ node, enter: enter + delay, exit: exit + delay, label: node.closest(".art, .searches") });
    });
  }
  reveal(".intro", -1, .015);
  reveal("#research .heading", cue.scan - .49, cue.split + .05);
  reveal("#research .question", cue.scan - .35, cue.lock - .115);
  reveal("#research .answer > *", cue.lock + .045, cue.split - .11);
  reveal(".token", cue.scan - .15, cue.lock - .07);
  reveal(".channels", cue.lock, cue.split - .11);
  reveal("#systems .heading", cue.split + .24, cue.index + .045);
  reveal("#systems .question", cue.prefill - .19, cue.land - .16);
  reveal("#systems .answer > *", cue.land + .03, cue.index - .11);
  reveal(".machines span", cue.prefill - .19, cue.index - .16);
  reveal(".state", cue.collect - .14, cue.index - .16);
  reveal("#pathtent .heading", cue.index + .235, cue.current);
  reveal("#pathtent .answer > :not(.searches)", cue.index + .55, cue.current);
  reveal(".searches div:first-child", cue.find + .42, cue.current);
  reveal(".searches div:last-child", cue.find + .58, cue.current + .085);
  reveal(".contact > *", cue.name - .1, cue.end + 1);
  const motion = matchMedia(`(prefers-reduced-motion: no-preference) and (min-width: 320px)
    and ((min-height: 520px) or ((min-height: 310px) and (min-width: 540px) and (orientation: landscape)))`);
  let frame, draw, ratio, lastProgress, lastFrame, plate;
  let time = 0;
  let route, step, y, correction;
  let alignAt = Infinity;
  let scrolling = false;

  function spacing() {
    return (root.offsetHeight - canvas.offsetHeight) / count;
  }

  function position() {
    return Math.max(0, Math.min(count, y / step));
  }

  function align() {
    const target = route.destination * step;
    // Older browsers let a held thumb undo scrollTo on the next frame.
    // Keep that gesture's origin until the correction sticks.
    if (!hasScrollEnd && y !== target) correction = { from: y, until: performance.now() + 100 };
    else route.settle();
    window.scrollTo(0, target);
    y = window.scrollY;
    alignAt = Infinity;
  }

  function onScroll() {
    scrolling = true;
  }

  function onScrollEnd() {
    scrolling = false;
  }

  function navigate() {
    if (!route) return;
    y = window.scrollY;
    route.settle(Math.round(position()));
    alignAt = Infinity;
  }

  function restore() {
    // History can override the fragment just after pageshow, before the next frame.
    route = undefined;
  }

  function toggleAmbient() {
    const paused = pause.classList.toggle("paused");
    pause.setAttribute("aria-label", `${paused ? "Resume" : "Pause"} ambient motion`);
  }

  function stamp(x, y, angle, size, alpha, glyph) {
    const c = Math.cos(angle) * ratio;
    const s = Math.sin(angle) * ratio;
    ctx.setTransform(c, s, -s, c, x * ratio, y * ratio);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(atlas, glyph * 32, 0, 32, 32, -size / 2, -size / 2, size, size);
  }

  function render(now) {
    frame = requestAnimationFrame(render);
    if (!route) {
      y = window.scrollY;
      route = travel(Math.round(position()));
      correction = undefined;
      alignAt = position() % 1 ? now + releaseDelay : Infinity;
    }
    const offset = window.scrollY;
    if (correction && (now >= correction.until || offset !== y)) {
      if (now >= correction.until || Math.abs(offset - correction.from) > 4) route.settle();
      correction = undefined;
    }
    // The browser can clamp scrollY on resize before ResizeObserver runs.
    if (offset !== y && spacing() === step) {
      y = offset;
      alignAt = now + releaseDelay;
      route.scroll(position(), Math.min(.065, 36 / step));
    }
    // Wait for both the native gesture (including momentum or a held thumb)
    // and a gap between notches. Correction is not a new gesture.
    if (!scrolling && now >= alignAt) align();
    const dt = Math.max(0, Math.min(.05, (now - lastFrame) / 1000));
    const p = route.advance(dt);
    lastFrame = now;
    if (!pause.classList.contains("paused")) time += dt;
    else if (p === lastProgress) return;
    plate.begin();
    const cursor = draw(p, time, stamp, plate);
    if (p === lastProgress) return;
    lastProgress = p;
    token.style.left = `${cursor.x * 100}%`;
    token.style.top = `calc(${cursor.y * 100}% - 4px)`;
    const dock = ease(cue.land - .27, cue.land, p);
    state.style.left = `${56 + 11 * dock}%`;
    state.style.top = `${50 + 10 * dock}%`;
    state.style.transform = `translateY(${-50 - 50 * dock}%)`;
    rows.forEach((node, i) => {
      const current = sweep(p, 0, (i + .5) / rows.length);
      const enter = i ? .5 : .32;
      const opacity = ease(enter, enter + .17, current) - ease(cue.sweep - .095 + i * .025, cue.sweep + .065 + i * .025, p);
      node.style.opacity = opacity;
      node.inert = opacity < .5;
    });
    for (const { node, enter, exit, label } of layers) {
      const incoming = ease(enter, enter + .2, p);
      const outgoing = ease(exit, exit + .16, p);
      const opacity = incoming - outgoing;
      const offset = 1 - incoming - outgoing;
      node.style.opacity = opacity;
      if (!label) node.style.translate = `0 ${offset * 15}px`;
      node.inert = opacity < .5;
    }
  }

  function resume() {
    cancelAnimationFrame(frame);
    if (!motion.matches || document.hidden) return;
    if (!draw) resize();
    lastFrame = performance.now();
    render(lastFrame);
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    ratio = Math.min(2, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    plate = grains(ctx, ratio);
    const previous = step;
    step = spacing();
    if (route && previous !== step) align();
    const range = document.createRange();
    range.selectNodeContents(find(".intro p"));
    const intro = range.getBoundingClientRect();
    const text = [...root.querySelectorAll(".chapter")];
    const contact = find(".contact .links");
    draw = field(name, width, height, art.getBoundingClientRect(), awards.getBoundingClientRect(), {
      margins: rows.map(node => node.getBoundingClientRect().bottom + 3),
      header: header.offsetHeight,
      introY: find(".intro").offsetTop + find(".intro p").offsetHeight / 2,
      introHeight: intro.height, introWidth: intro.width,
      chapterTop: text[0].offsetTop,
      bottoms: text.map(chapter => chapter.offsetTop + chapter.offsetHeight),
      contactBottom: find(".contact").offsetTop + contact.offsetTop + contact.offsetHeight,
      arrow: find(".intro .scroll").offsetTop + find(".intro").offsetTop + 22,
      contactX: find(".contact .scroll").getBoundingClientRect().left + 22,
    });
    lastProgress = undefined;
  }

  function layout() {
    root.classList.toggle("motion", motion.matches);
    for (const node of [...layers.map(layer => layer.node), ...rows]) {
      node.removeAttribute("style");
      node.inert = false;
    }
    route = undefined;
    cancelAnimationFrame(frame);
  }

  layout();
  const observer = new ResizeObserver(() => {
    draw = undefined;
    resume();
  });
  observer.observe(canvas);
  observer.observe(awards);
  motion.addEventListener("change", layout);
  pause.addEventListener("click", toggleAmbient);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("pageshow", restore);
  window.addEventListener("hashchange", navigate);
  if (hasScrollEnd) {
    document.addEventListener("scroll", onScroll);
    document.addEventListener("scrollend", onScrollEnd);
  }
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    motion.removeEventListener("change", layout);
    pause.removeEventListener("click", toggleAmbient);
    document.removeEventListener("visibilitychange", resume);
    window.removeEventListener("pageshow", restore);
    window.removeEventListener("hashchange", navigate);
    document.removeEventListener("scroll", onScroll);
    document.removeEventListener("scrollend", onScrollEnd);
  };
}
