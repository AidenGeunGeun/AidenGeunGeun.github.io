const { sin, cos, abs, min, max, PI } = Math;
const tau = 2 * PI;

function smooth(t) {
  t = max(0, min(1, t));
  return t * t * (3 - 2 * t);
}

// Keep depth ordered within each sheet; the projection can fold back
// on itself. Interpolate the current between knots, not between frames.
export function ocean(width, height, art, portrait, copy, unit, center) {
  const { left, top, width: w, height: h } = art;
  const columns = 88;
  const rows = portrait ? 114 : 156;
  const count = portrait ? 178 : 300;
  let seed = 41;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const grains = Float32Array.from({ length: rows * count * 3 }, random);
  const X = new Float32Array(rows * (columns + 1));
  const Y = new Float32Array(X.length);
  const L = new Float32Array(X.length);
  const F = new Float32Array(X.length);
  const scale = min(1.4, width / 1160 + .37);
  const nameHalf = unit * (portrait ? 23 : 10);
  const { header, introY, introWidth, introHeight, chapterTop, chapterBottom, arrow } = copy;

  let time, gather, fork, intensity, scan;

  function clearance(x, y) {
    const centerX = abs(x - width * .5);
    const line = smooth((abs(y - introY) - introHeight * .72) / (height * .085)
      + max(0, centerX - introWidth * .5) / 132);
    const cursor = smooth((abs(y - arrow) + centerX - 16) / 44);
    return line * cursor;
  }

  function clear(x, y) {
    const title = smooth((abs(y - center * height) - nameHalf * .78) / (height * .14))
      + smooth((abs(x / width - .5) - .36) * 8);
    const outside = abs(y - (top + .5 * h)) / h;
    const margin = smooth(max(chapterTop - y, y - chapterBottom) / 68);
    const bank = portrait ? smooth((chapterTop - y) / 52)
      : max(smooth((x - left + 58) / 107), margin);
    const gap = smooth((outside - .115) * 13);
    const px = abs((x - left) / w - .5);
    const quiet = smooth((px - .29) * 4 + (outside - .31) * 6);
    const labels = smooth((abs(outside - .49) * h - 13) / 37 + max(0, px - .35) * 6);
    const foreground = (.035 + .965 * min(1, title)) * clearance(x, y);
    const diagram = (.044 + .956 * quiet) * labels * bank * (1 - fork + fork * gap);
    return smooth((y - header + 13) / 47) * (foreground + gather * (diagram - foreground));
  }

  function surface(t, focus, bank, wake, turn, fade, progress, grain) {
    time = t;
    gather = focus;
    fork = bank;
    intensity = fade;
    scan = progress;
    let offset = 0;
    for (let row = 0; row < rows; row++) {
      const sheet = row % 3;
      const v = ((row - sheet) / rows - .5) * 2;
      const dir = sheet === 0 ? -1 : 1;
      const z = sheet * 2.7 + .86 * v;
      const start = row * (columns + 1);
      const speed = time * (.024 + .008 * sin(z) + sheet * .012);
      for (let i = 0; i <= columns; i++) {
        const u = i / columns * 1.5 - .25;
        const a = u * 5.1 - time * .53 + z;
        const b = u * 8.4 + time * .29 - .7 * z;
        const curl = .84 * sin(a) + .42 * cos(b) + .18 * sin(b * 1.7 + .8 * a);
        const crest = v + .42 * sin(.75 * b - time * .55) + .2 * cos(a);
        const fall = 1 / (1 + crest * crest * 18);
        const glint = .5 + .5 * cos(tau * u - time * 1.07 + .7 * z);
        const froth = sin(31 * u - time * .62 + 7 * z) + .57 * cos(43 * u + 3 * b - z);
        let x = width * (u + .059 * curl + .067 * fall * cos(a) + .02 * v);
        let y = height * (.198 + .317 * sheet + .18 * v + .142 * curl
          - dir * (.087 * fall + .005 * froth * fall));
        const fold = PI * (u * 1.1 - .22);
        x += turn * width * (.11 * v * sin(fold) + .075 * cos(2 * fold));
        y += turn * height * (.18 * sin(2 * fold) + .09 * v * cos(fold));
        const side = sheet === 1 ? (v > 0 ? 1 : -1) : dir;
        const reach = smooth((x - left + .3 * w) / (.64 * w));
        const lip = top + h * (.545 + side * (.38 + .15 * v + .07 * curl - .065 * fall));
        const gap = (.5 - (x - left) / w) * .1;
        const wing = top + h * (.5 + gap + side * (.38 + .1 * v + .105 * curl - .06 * fall));
        const yy = lip + fork * (wing - lip);
        const bankY = top + h * (.5 + side * (.54 + .085 * v + .087 * curl + .057 * fall));
        y += gather * (yy + (portrait ? 0 : (bankY - yy) * (1 - reach)) - y);
        const ring = (x - left) / w - .46;
        const ripple = 1 / (1 + 180 * (abs(ring) - .95 * wake) ** 2);
        const breakaway = sheet === 2 ? sin(PI * wake) * ripple : 0;
        y += h * .11 * breakaway;
        const j = start + i;
        X[j] = x;
        Y[j] = y;
        L[j] = (.046 + .21 * glint + fall * (.53 + 1.8 * glint) + breakaway) * (1 - v ** 4)
          * (1 + .7 * gather) * (portrait ? .66 : 1);
        F[j] = height * (.001 + .005 * fall * glint + .007 * v ** 2);
      }
      for (let n = 0; n < count; n++) {
        const scatter = grains[offset++];
        const d = grains[offset++] - .5;
        const q = grains[offset++];
        const s = (((n + scatter) / count + speed) % 1) * columns;
        const i = s | 0;
        const k = start + i;
        const f = s - i;
        const dx = X[k + 1] - X[k];
        const dy = Y[k + 1] - Y[k];
        const x = X[k] + dx * f + d * F[k] * .4;
        const y = Y[k] + dy * f + d * (F[k] + f * (F[k + 1] - F[k])) * (1 + 7 * d * d);
        const light = (L[k] + f * (L[k + 1] - L[k])) * (.21 + 1.21 * q * q);
        const length = scale * (.55 + q * q) / Math.sqrt(1 + dx * dx + dy * dy);
        grain(x, y, dx * length, dy * length, light * clear(x, y) * intensity);
      }
    }
  }

  function exchange(m, x, y, bright, grain) {
    const { u, v, phase, selected, page } = m;
    const side = page ? 1 : -1;
    const channel = selected ? .28 + .72 * smooth((scan - .96 * u) * 25) : .21;
    const strength = 1 - gather * (1 - channel) * (1 - fork);
    const edge = abs(2 * v - 1);
    const start = x / width + .16 * (y / height - center);
    const end = .38 * u + .73 * v + fork * (.55 * u - .56 * v);
    const front = tau * (start + gather * (end - start)) - 1.07 * time;
    for (let i = 0; i < 4; i++) {
      const spread = .6 * sin(i * 4.2 + phase * 2.9);
      const t = front + .29 * spread + .13 * phase + side * (.22 + .21 * i) + .88 * (v - .5);
      const catchment = smooth((cos(t) + .5) / 1.38);
      const loose = 1 - catchment;
      const row = Math.floor((.41 + .35 * edge + .2 * spread) * rows / 3) * 3 + page * 2;
      const column = min(columns - 1, max(0,
        (.25 + x / width + .14 * sin(t) + .022 * spread) / 1.5 * columns));
      const k = row * (columns + 1) + Math.floor(column);
      const f = column - Math.floor(column);
      const sx = X[k] + (X[k + 1] - X[k]) * f;
      const sy = Y[k] + (Y[k + 1] - Y[k]) * f;
      const dx = sx - x;
      const dy = sy - y;
      const arc = sin(PI * loose);
      const px = x + dx * loose + arc * (width * .081 * sin(t) * (1 - gather) - gather * dx * .35);
      const py = y + dy * loose - arc * height * .053 * cos(t);
      const attachment = (.67 + .49 * spread) * catchment * bright
        + arc * (.38 + .23 * phase) * (1 - .8 * fork);
      const light = .7 * loose * clear(px, py)
        + attachment * (gather + (1 - gather) * clearance(px, py) * (portrait ? .57 : .91));
      grain(px + unit * spread * .58, py + unit * .38 * sin(i * 2 + phase),
        scale * (loose + .2), -scale * side, strength * light * intensity);
    }
  }

  return { surface, exchange };
}
