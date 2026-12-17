const { sin, cos, abs, min, max, PI, sqrt } = Math;
const tau = 2 * PI;

function smooth(t) {
  t = max(0, min(1, t));
  return t * t * (3 - 2 * t);
}

// A filament runs through each moving mark. Sample both arms in the
// same direction, so grains cross the stroke instead of bouncing off it.
export function ocean(width, height, art, portrait, copy, count, center) {
  const { left, top, width: w, height: h } = art;
  const { header, introY, introWidth, introHeight, chapterTop, chapterBottom, arrow } = copy;
  const samples = portrait ? 14 : 26;
  const span = min(width * 1.12, height * 1.83);
  const size = min(1.46, width / 1024 + .42);
  let seed = 592;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const fibers = Float32Array.from({ length: count * samples * 2 }, random);
  let time, gather, fork, wake, roll, intensity, scan, offset;

  function surface(t, focus, bank, pulse, turn, fade, progress) {
    time = t;
    gather = focus;
    fork = bank;
    wake = pulse;
    roll = turn;
    intensity = fade;
    scan = progress;
    offset = 0;
  }

  function clearance(x, y) {
    const cx = abs(x - width * .5);
    const intro = smooth((abs(y - introY) - introHeight * .72) / (height * .085)
      + max(0, cx - introWidth * .5) / 132);
    const cursor = smooth((abs(y - arrow) + cx - 16) / 44);
    const margin = smooth(max(chapterTop - y, y - chapterBottom) / 61);
    const bank = portrait ? smooth((chapterTop - y) / 48)
      : max(smooth((x - left + 64) / 92), margin);
    const dy = abs((y - top) / h - .5);
    const dx = abs((x - left) / w - .5);
    const labels = smooth((abs(dy - .49) * h - 12) / 38 + max(0, dx - .39) * 7);
    const gap = 1 - fork * smooth((.14 - dy) * 30) * smooth((.55 - dx) * 9);
    return smooth((y - header + 9) / 44) * ((1 - gather) * intro * cursor + gather * bank * labels * gap);
  }

  function exchange(m, x, y, bright, grain) {
    const { u, v, phase, selected, page } = m;
    const group = Math.floor(9.99 * u);
    const spread = u * 10 - group - .5;
    const angle = group * 1.71 + time * .42;
    const yaw = sin(angle) + .17 * sin(.76 * angle + v * 4);
    const flight = time * (.072 + .006 * cos(group * 1.65) + .002 * phase);
    const edge = .5 - v;
    const crest = tau * (.072 * time + .675 * u - .055 * v);
    const fill = .5 + .5 * cos(crest * 2 + .11 * phase);
    const catchment = .09 + .91 * fill ** 4;
    const channel = selected ? .51 + .96 * smooth((scan - .96 * u) * 25) : .28;
    const ripple = page * sin(PI * wake) / (1 + 164 * (abs(u - .46) - .95 * wake) ** 2);
    const strength = (1 - gather + gather * (channel + fork * (.64 - channel))) * intensity;
    const cross = sin(PI * v);
    const tilt = group * 1.21 + time * .42 + .16 * v + .26 * spread;
    const head = .5 + .5 * sin(6 * PI * v + angle);
    const glitter = .35 + 1.82 * head ** 5;
    for (let side = -1; side <= 1; side += 2) {
      const direction = side * (1 - fork) + (page ? 1 : -1) * fork;
      const twist = .74 * cos(tilt) + .2 * sin(2 * tilt + time * .34);
      const turn = side * (twist + .7 * roll);
      const tx = width * .5 + span * (side * (.66 + .15 * yaw + .035 * edge) + .23 * (u - .5));
      const ty = height * (center + side * (.23 + .19 * yaw + .026 * edge + .021 * spread));
      const ax = width * (.46 + .77 * (u - .5)) + span * (.34 * turn + .05 * edge + .14 * roll * side);
      const ay = height * (center + side * (.43 + .13 * yaw + .05 * spread)) - (y - center * height) * .55;
      const bx = width * .5 + span * (.47 * (u - .5) - side * (.61 * twist + .17 * yaw));
      const by = height * (center + side * (.31 + .27 * twist + .012 * edge));
      const gate = left + w * (.5 + .86 * (u - .5));
      const door = top + h * (.52 + direction * (.43 + .143 * yaw - .13 * edge));
      const border = portrait ? gate + side * width * .86 : width * (.51 + .81 * side);
      const boundary = portrait ? door : height * (.5 + direction * (.39 + .059 * yaw + .03 * edge));
      const c1x = ax + gather * (gate - ax + (x - gate) * fork + w * .28 * fork * side);
      const c1y = ay + gather * (door - ay);
      const c2x = bx + gather * (gate - bx + w * (.58 * twist + .21 * side));
      const c2y = by + gather * (top + h * (.5 + direction * (.55 - .17 * twist + .022 * spread)) - by);
      const ex = tx + gather * (border - tx);
      const ey = ty + gather * (boundary - ty);
      const dx = c1x - x, dy = c1y - y;
      const jx = c2x - c1x, jy = c2y - c1y;
      const kx = ex - c2x, ky = ey - c2y;
      for (let i = 0; i < samples; i++) {
        const q = fibers[offset + i * 2];
        const a = fibers[offset + i * 2 + 1] - .5;
        const path = side * (2 * ((flight + (i + a + .5) / samples) % 1) - 1);
        if (path < 0) continue;
        const s = path * (.13 + .87 * path);
        const r = 1 - s;
        const bend = s * r;
        const px = x * r ** 3 + (c1x * r + c2x * s) * 3 * bend + ex * s ** 3;
        const py = y * r ** 3 + (c1y * r + c2y * s) * 3 * bend + ey * s ** 3;
        const vx = r * r * dx + 2 * bend * jx + s * s * kx;
        const vy = r * r * dy + 2 * bend * jy + s * s * ky;
        const pulse = .5 + .5 * cos(crest * 2 - side * path * tau + .42 * edge);
        const dash = size * (.63 + q * 1.21) / sqrt(vx * vx + vy * vy + 1);
        const contour = smooth(s * 4) * smooth((1 - s) * 8);
        const flare = .37 + 3.3 * pulse ** 4 + 2.8 * ripple;
        const core = (1 - smooth(s * 19)) * (.41 + 2.16 * catchment) * bright;
        const streak = (.011 + contour) * flare * (.43 + .68 * cross) * glitter;
        const drift = (1 + 2 * contour) * a;
        grain(px + drift, py - drift, vx * dash, vy * dash,
          strength * (.18 + 1.23 * q * q) * (core + streak) * clearance(px, py) * (portrait ? .57 : 1));
      }
    }
    offset += 2 * samples;
  }
  return { surface, exchange };
}
