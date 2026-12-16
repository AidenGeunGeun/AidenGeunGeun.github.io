const { PI, sin, cos, min, max, abs } = Math;
const side = 48;
const active = new Set([3, 11, 12, 20, 28, 32, 42]);

export function ease(start, end, value) {
  const t = max(0, min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

const mix = (a, b, t) => a + (b - a) * t;
const wave = u => -.077 * sin(2 * PI * u + .5);

// Each outline sits on the same 20-row type grid. The small offsets soften
// the stepped outline without filling the spaces between individual marks.
const letters = [
  [0, "M0 20L7 0H11L18 20H14.5L12.6 14.4H5.3L3.4 20Z M6.1 11.8H11.8L9 3Z"],
  [20, "M0 0H3V3H0Z M0 5.6H3V20H0Z"],
  [26, "M11 0H14V20H11V18Q10 20.4 6 20.4C-2 20.4 -2 5.3 6 5.3Q9 5.3 11 7.5Z M11 13C11 6 3 6 3 13S11 19.5 11 13Z"],
  [43, "M14 13.6H3Q3.4 18 7.3 18Q10 18 11 15.7H14Q13 20.4 7 20.4C-2.6 20.4 -2.6 5.3 7 5.3Q14 5.3 14 13.6Z M3 11.4H11C11 6.6 3.8 6.6 3 11.4Z"],
  [60, "M0 5.6H3V7.5Q5 5.3 8 5.3Q13 5.3 13 11V20H10V11C10 6 3 7 3 12V20H0Z"],
  [82, "M0 0H3.4V9.6L12.5 0H17L8.7 8.5L17.5 20H13.3L6.4 10.7L3.4 13.8V20H0Z"],
  [102, "M0 0H3V3H0Z M0 5.6H3V20H0Z"],
  [108, "M0 5.6H3V7.5Q7 3 11 7.5C14 4 21 4 21 11V20H18V11C18 6.5 12 7 12 11V20H9V11C9 6.5 3 7 3 11V20H0Z"],
];

export function sampleName(inside) {
  const marks = [];
  for (const [offset, path] of letters) {
    const contains = inside(path);
    for (let x = 0; x < 21; x++) {
      for (let y = 0; y < 20; y++) {
        let coverage = 0;
        for (const dx of [.16, .5, .84]) {
          for (const dy of [.16, .5, .84]) coverage += contains(x + dx, y + dy);
        }
        if (coverage) marks.push({ x: x + offset, y, coverage: coverage / 9 });
      }
    }
  }
  return marks;
}

export function field(name, width, height, art) {
  const portrait = art.left < width / 2;
  const unit = portrait ? min(width / 83, height / 109) : min(width / 161, height / 74);
  const center = portrait ? .46 : .48;
  const type = name.map(({ x, y, coverage }) => {
    const second = x >= 82;
    return {
      x: width / 2 + unit * (x - (portrait ? second ? 105 : 36 : 64)),
      y: height * center + unit * (y - 9.5 + (portrait ? second ? 13 : -13 : 0)),
      coverage,
    };
  }).sort((a, b) => a.x - b.x || a.y - b.y);

  // Slice the name into equal-mass vertical strips, then unwrap each strip
  // top to bottom. Several destinations can share one stroke at rest.
  const marks = [];
  for (let col = 0; col < side; col++) {
    const from = Math.floor(col * type.length / side);
    const strip = type.slice(from, Math.floor((col + 1) * type.length / side)).sort((a, b) => a.y - b.y);
    for (let row = 0; row < side; row++) {
      const index = Math.floor(row * strip.length / side);
      const letter = strip[index];
      const copies = Math.ceil((index + 1) * side / strip.length) - Math.ceil(index * side / strip.length);
      const u = col / (side - 1);
      const v = row / (side - 1);
      const line = row % 24;
      const page = row < 24 ? 0 : 1;
      const passage = line - (page ? 13 : 7);
      const match = passage >= 0 && passage < 3;
      const heading = line === 0 || line === 1;
      const end = [34, 23, 0, 45, 43, 39, 0, 46, 45, 31, 0, 44, 37, 46, 45, 31, 0, 43, 45, 42, 36, 0, 44, 28][line];
      const ink = col < end && (col + line * 3) % 9 !== 7;
      marks.push({
        letter, copies, u, v, line, page, heading, match, ink, selected: active.has(col),
        phase: sin(col * 7 + row * 13),
        channelY: .19 + wave(u) + .72 * v,
        glyph: letter.coverage < .34 ? 2 : letter.coverage < .8 || (letter.x + 3 * letter.y) % 7 === 0 ? 1 : 0,
      });
    }
  }

  const { left, top, width: w, height: h } = art;
  const size = min(w / 55, h / 63);
  function draw(p, time, stamp) {
    const open = ease(.3, .88, p);
    const close = ease(5.25, 5.92, p);
    const bend = ease(.04, .48, p) * (1 - ease(.5, .91, p)) + sin(PI * close);
    const shift = ease(.78, 1.34, p) * (1 - ease(5.1, 5.68, p));
    const split = ease(2.36, 2.98, p);
    const paper = ease(3.94, 4.49, p);
    const gather = ease(5.05, 5.6, p);
    const turn = sin(PI * split) + sin(PI * paper) + sin(PI * gather);
    const fold = open * (1 - shift) * (1 - close);
    const scan = ease(1.59, 1.99, p);
    const arc = min(width * .07, height * .115);

    for (const m of marks) {
      const { u, v, letter, page, line, phase } = m;
      const shade = sin(9 * u - 4 * v - time);
      let x = .13 + .74 * u;
      let y = m.channelY;
      let angle = 0;
      let scale = size;
      const lit = ease(0, .11, scan - .88 * u - .09 * v);
      let light = mix(.52 + .23 * shade + .08 * phase, m.selected ? .99 : .12 + .03 * shade, lit);

      if (split > 0) {
        const prefill = ease(2.89, 3.1, p - v * .18);
        const decode = ease(3.5, 3.58, p - .23 * u);
        const packet = !page && line >= 19;
        const transfer = packet ? ease(3.18, 3.46, p - .025 * u) : 0;
        const slope = .09 * (u - .5);
        const spread = 1 - .75 * sin(PI * transfer);
        const localY = line / 24;
        const sx = .5 + (.68 * (u - .5) + .19 * (.5 - localY)) * spread;
        const sy = .15 + .29 * localY + slope * spread + .41 * page + .16 * transfer;
        const machineLight = page
          ? .14 + decode * (.56 + .22 * cos(45 * u))
          : .36 + prefill * (packet ? .64 : .38 - .44 * ease(3.16, 3.4, p));
        x = mix(x, sx, split);
        y = mix(y, sy, split);
        angle = -.87 * split;
        light = mix(light, machineLight + phase * .08, split);
        scale *= 1 - .21 * split;
      }

      if (paper > 0) {
        const reveal = ease(4.45, 4.7, p - .14 * u);
        const match = m.match ? reveal : 0;
        const dx = .035 + page * .5 + .41 * u + .045 * (line / 23 - .5);
        const dy = .13 + .63 * line / 23 + .078 * (.5 - u) - .028 * match;
        x = mix(x, dx, paper);
        y = mix(y, dy, paper);
        angle = mix(angle, 1.36, paper);
        light = mix(light, m.ink ? mix((m.heading ? .68 : .37) + .14 * phase, 1, match) : .02, paper);
        scale = mix(scale, w / 112 * (m.heading ? 1.24 : 1 + .14 * match), paper);
      }

      const twist = (v - .5) * 4 + u * 9;
      x = mix(x, .13 + .74 * u, gather);
      y = mix(y, m.channelY, gather);
      x += turn * .055 * sin(twist);
      y += turn * .1 * cos(twist);
      angle += turn * .42 * cos(twist);
      const ripple = 2 * PI * (u * 1.45 + .19 * v + .16 * open);
      const pleatX = width * (.13 + .74 * u + .052 * sin(6 * v + 4 * u));
      const pleatY = height * (.51 + (v - .5) * .5 + .105 * sin(ripple));
      x = mix(pleatX, left + w * x, shift);
      y = mix(pleatY, top + h * y, shift);
      angle = mix(-.58 * cos(6 * v + 4 * u), angle, shift);
      light = mix(light, .58 + .28 * cos(ripple) + .1 * phase, fold);

      const a = 3.6 * PI * letter.x / width + .8 * letter.y / height;
      const b = 7 * letter.y / height + 5 * letter.x / width;
      const tx = letter.x + bend * arc * .55 * sin(b);
      const ty = letter.y + bend * (arc * sin(a) + .3 * (letter.y - height * center));
      const amount = ease(.13 * u, .87 + .13 * u, open * (1 - close));
      const alpha = 1 - (1 - (.35 + .57 * letter.coverage)) ** (1 / m.copies);
      const brightness = mix(alpha, light, amount) * (.93 + .07 * shade);
      stamp(mix(tx, x, amount), mix(ty, y, amount), mix(.65 * bend * cos(a), angle, amount),
        mix(unit, scale, amount), brightness, m.glyph);
    }
    return { x: .13 + .74 * scan, y: .19 + wave(scan) };
  }
  return draw;
}
