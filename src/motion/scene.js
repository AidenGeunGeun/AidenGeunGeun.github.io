import { ease, field, sampleName } from "./field.js";

const name = sampleName(path => {
  const ctx = document.createElement("canvas").getContext("2d");
  const outline = new Path2D(path);
  return (x, y) => ctx.isPointInPath(outline, x, y, "evenodd");
});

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
  const atlas = glyphs();
  const art = find(".art");
  const token = find(".token");
  const layers = [
    [find(".intro"), -1, .03, .24],
    [find("#research section"), 1.2, 2.29, 2.53],
    [find(".question"), 1.2, 1.65, 1.78],
    [find("#research .answer"), 1.78, 2.29, 2.53],
    [token, 1.34, 2, 2.15],
    [find("#systems section"), 2.71, 3.89, 4.11],
    [find(".machines"), 2.81, 3.89, 4.07],
    [find("#pathtent section"), 4.23, 5, 5.19],
    [find(".documents"), 4.32, 5, 5.19],
    [find(".contact"), 5.75, 7, 8],
  ];
  const motion = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 310px) and (min-width: 320px)");
  let frame, draw, ratio, range;

  function stamp(x, y, angle, size, alpha, glyph) {
    const c = Math.cos(angle) * ratio;
    const s = Math.sin(angle) * ratio;
    ctx.setTransform(c, s, -s, c, x * ratio, y * ratio);
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(atlas, glyph * 32, 0, 32, 32, -size / 2, -size / 2, size, size);
  }

  function render(now) {
    const p = 6 * window.scrollY / range;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cursor = draw(p, now * .00085, stamp);
    token.style.left = `${cursor.x * 100}%`;
    token.style.top = `calc(${cursor.y * 100}% - 8px)`;
    for (const [node, enter, exit, end] of layers) {
      const incoming = ease(enter, enter + .21, p);
      const outgoing = ease(exit, end, p);
      const opacity = incoming - outgoing;
      node.style.opacity = opacity;
      node.style.transform = `translateY(${(1 - incoming - outgoing) * 15}px)`;
      node.inert = opacity < .5;
    }
    frame = requestAnimationFrame(render);
  }

  function resize() {
    cancelAnimationFrame(frame);
    if (!motion.matches || document.hidden) return;
    const { width, height } = canvas.getBoundingClientRect();
    ratio = Math.min(2, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    range = root.offsetHeight - height;
    draw = field(name, width, height, art.getBoundingClientRect());
    render(performance.now());
  }

  function layout() {
    root.classList.toggle("motion", motion.matches);
    for (const [node] of layers) {
      node.removeAttribute("style");
      node.inert = false;
    }
    resize();
  }

  layout();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  motion.addEventListener("change", layout);
  document.addEventListener("visibilitychange", resize);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    motion.removeEventListener("change", layout);
    document.removeEventListener("visibilitychange", resize);
  };
}
