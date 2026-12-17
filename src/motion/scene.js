import { cue, ease, field, sampleName } from "./field.js";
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

export function mountStory(root) {
  const find = selector => root.querySelector(selector);
  const canvas = find("canvas");
  const ctx = canvas.getContext("2d");
  ctx.resetTransform();
  const name = sampleName(path => {
    const outline = new Path2D(path);
    return (x, y) => ctx.isPointInPath(outline, x, y, "evenodd");
  });
  const atlas = glyphs();
  const art = find(".art");
  const token = find(".token");
  const awards = find(".awards");
  const count = chapters.length - 1;
  const hasScrollEnd = "onscrollend" in document;
  const releaseDelay = 240;
  root.style.setProperty("--range", `${count * 100}svh`);
  root.querySelectorAll(":scope > [id]").forEach(node => {
    node.style.setProperty("--stop", `${chapters.indexOf(node.id) * 100}svh`);
  });

  const layers = [];
  function reveal(selector, enter, exit, slide = false) {
    root.querySelectorAll(selector).forEach((node, i) => {
      layers.push({ node, enter: enter + .035 * i, exit: exit + .035 * i, slide });
    });
  }
  reveal(".intro", -1, .015);
  reveal("#research small span, #research h2 span", cue.channels - .14, cue.split + .09, true);
  reveal("#research .question", cue.channels - .04, cue.lock - .16);
  reveal("#research .answer > *", cue.lock, cue.split - .11);
  reveal(".token", cue.channels - .03, cue.lock - .07);
  reveal("#systems small span, #systems h2 span", cue.split + .09, cue.hinge + .11, true);
  reveal("#systems .question", cue.prefill - .3, cue.land - .16);
  reveal("#systems .answer > *", cue.land + .03, cue.hinge - .11);
  reveal(".machines span", cue.prefill - .26, cue.hinge - .16);
  reveal(".state", cue.land, cue.hinge - .16);
  reveal("#pathtent small span, #pathtent h2 span", cue.hinge + .11, cue.fan - .105, true);
  reveal("#pathtent .answer > *", cue.pages - .22, cue.fan - .105);
  reveal(".documents span", cue.pages - .04, cue.fan - .16);
  reveal(".awards h2, .awards li", cue.awards - .12, cue.sweep - .095);
  reveal(".contact > *", cue.name - .1, cue.end + 1);
  const motion = matchMedia(`(prefers-reduced-motion: no-preference) and (min-width: 320px)
    and ((min-height: 520px) or ((min-height: 310px) and (min-width: 540px) and (orientation: landscape)))`);
  let frame, draw, ratio, lastProgress, lastFrame;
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
    const p = route.advance(Math.min(.05, (now - lastFrame) / 1000));
    lastFrame = now;
    if (p === lastProgress && p >= cue.lock && p <= cue.sweep) return;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cursor = draw(p, now * .00085, stamp);
    if (p === lastProgress) return;
    lastProgress = p;
    token.style.left = `${cursor.x * 100}%`;
    token.style.top = `calc(${cursor.y * 100}% - 4px)`;
    for (const { node, enter, exit, slide } of layers) {
      const incoming = ease(enter, enter + .2, p);
      const outgoing = ease(exit, exit + (slide ? .2 : .16), p);
      const opacity = incoming - outgoing;
      node.style.opacity = slide ? Math.min(1, opacity * 2.5) : opacity;
      node.style.translate = `0 ${(1 - incoming - outgoing) * (slide ? 128 : 15)}${slide ? "%" : "px"}`;
      node.inert = opacity < .5;
    }
  }

  function resize() {
    cancelAnimationFrame(frame);
    if (!motion.matches || document.hidden) return;
    const { width, height } = canvas.getBoundingClientRect();
    ratio = Math.min(2, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const previous = step;
    step = spacing();
    if (route && previous !== step) align();
    draw = field(name, width, height, art.getBoundingClientRect(), awards.getBoundingClientRect());
    lastProgress = undefined;
    lastFrame = performance.now();
    render(lastFrame);
  }

  function layout() {
    root.classList.toggle("motion", motion.matches);
    for (const { node } of layers) {
      node.removeAttribute("style");
      node.inert = false;
    }
    route = undefined;
    cancelAnimationFrame(frame);
  }

  layout();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(awards);
  motion.addEventListener("change", layout);
  document.addEventListener("visibilitychange", resize);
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
    document.removeEventListener("visibilitychange", resize);
    window.removeEventListener("pageshow", restore);
    window.removeEventListener("hashchange", navigate);
    document.removeEventListener("scroll", onScroll);
    document.removeEventListener("scrollend", onScrollEnd);
  };
}
