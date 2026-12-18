import { ocean } from "./ocean.js";

const { PI, sin, cos, min, max, abs } = Math;
const side = 48;
const active = new Set([3, 10, 14, 21, 28, 34, 43]);

// Choreography shared by the field and caption reveals, independent of scroll distance.
export const cue = {
  scan: 1.82, lock: 2.36,
  split: 2.82, prefill: 3.48, collect: 3.8, land: 4.26, decode: 4.73,
  index: 4.96, find: 5.54, current: 6.48, awards: 7.52,
  sweep: 8.06, name: 9.15, end: 9.46,
};

export function sweep(p, u, v) {
  return (p - cue.current) / (cue.awards - cue.current) - .35 * v - .18 * u;
}

export function ease(start, end, value) {
  const t = max(0, min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

const mix = (a, b, t) => a + (b - a) * t;
const wave = u => -.05 * sin(2 * PI * u + .5);
const arch = t => 16 * t * t * (1 - t) ** 2;

// Bend below the two ends in landscape and beside them in portrait.
function filament(grain, source, tx, ty, bend, skew, head, tail, depth) {
  const steps = Math.ceil((head - tail) * (abs(tx - source.x) + abs(ty - source.y) + abs(bend) * 2 + abs(skew)) / 2);
  const light = min(1, (head - tail) * 5) * (.05 + .42 * depth ** 4);
  for (let j = 0; j < steps; j++) {
    const t = tail + (head - tail) * j / steps;
    const s = ease(0, 1, t);
    const x = mix(source.x, tx, s) + arch(t) * skew;
    const y = mix(source.y, ty, s) + arch(t) * bend;
    const along = 3 * t * (1 - t);
    const across = 16 * t * (1 - t) * (1 - 2 * t);
    const dx = (along * (tx - source.x) + across * skew) * (head - tail) / steps;
    const dy = (along * (ty - source.y) + across * bend) * (head - tail) / steps;
    grain(x, y, dx, dy, light * (.35 + .65 * t + .94 * (j / steps) ** 12));
  }
}

// Custom outlines on a 20-row type grid. Supersample the curves so the
// strokes have soft edges without filling the spaces between marks.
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

export function field(name, width, height, art, awards, copy) {
  const portrait = art.left < width / 2;
  const unit = portrait ? min(width / 83, height / 109) : min(width / 161, height / 74);
  const center = portrait ? min(.46, .62 - 22.5 * unit / height) : .48;
  const type = name.map(({ x, y, coverage }) => {
    const second = x >= 82;
    return {
      x: width / 2 + unit * (x - (portrait ? second ? 105 : 36 : 64)),
      y: height * center + unit * (y - 9.5 + (portrait ? second ? 13 : -13 : 0)),
      release: (.64 + .044 * sin(.13 * x) - .023 * cos(.22 * x)) *
        ease(19, 10 + 2.1 * sin(.16 * x + .4) + .87 * cos(.35 * x), y),
      front: portrait ? (x + .38 * (y - 9.5)) / 131 : .5 + unit * ((x - 64) / width + .18 * (y - 9.5) / height),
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
      const phase = sin(col * 7 + row * 13);
      const band = Math.floor(row * copy.margins.length / side);
      const rule = row === Math.round((band + .2) * side / copy.margins.length);
      marks.push({
        letter, u, v, line, page, phase, selected: active.has(col),
        depth: .5 + .5 * sin(23 * u + .72 * row),
        margin: copy.margins[band],
        rule,
        rail: rule && v > .25 && v < .75,
        record: sin(row * 7.1),
        ink: (col + 3 * line) % 11 !== 0 && cos(col * .59 + line * 3) > -.77,
        top: .26 + wave(u),
        decodeDelay: .282 * Math.hypot(u - .35, .9 * line / 23),
        glyph: letter.coverage < .34 || phase < -.94 ? 2 : letter.coverage < .8 || phase < -.37 ? 1 : 0,
        alpha: 1 - (1 - (.35 + .61 * letter.coverage)) ** (1 / copies),
      });
    }
  }

  const { left, top, width: w, height: h } = art;
  const size = min(w / 49, h / 58);
  const span = min(width * .85, height * (portrait ? 1 : 1.7));
  const pitch = min(w / 49, h / 46);
  const cy = top + h * .5;
  const tooth = gap => pitch * (.28 + 2 * gap) + h * .078 * (1 - 1 / (1 + 11 * gap * gap));

  const water = ocean(width, height, art, portrait, copy, awards, unit, center);

  return function draw(p, time, stamp, plate) {
    const thread = p / cue.scan;
    const scan = ease(cue.scan, cue.lock, p);
    const bank = ease(cue.split - .1, cue.prefill, p);
    const orbit = sin(PI * bank);
    const yaw = 1.12 * orbit;
    const flatten = ease(cue.split - .05, cue.split + .31, p);
    const index = ease(cue.index, cue.find + .14, p);
    const at = .09 + .54 * ease(cue.find, cue.current - .11, p);
    const arrive = (u, v) => ease(0, .225 + .215 * ease(.21, .36, v), sweep(p, u, v));
    const work = arrive(.5, .5);
    const arc = (p - cue.sweep) / (cue.name - cue.sweep);
    const bow = ease(0, .43, arc);
    const lines = index * (1 - bow);
    const join = ease(.41, .69, arc);
    const settle = ease(.51, .83, arc);
    const unroll = 1 - ease(.63, 1, arc);
    const release = ease(cue.collect - .06, cue.collect + .1, p);
    const fly = ease(cue.collect, cue.land, p);
    const write = ease(cue.collect - .15, cue.collect, p);
    const absorb = ease(cue.land + .07, cue.decode - .06, p);
    const gather = ease(.16, .97, thread);
    const extend = portrait ? ease(.52, .98, thread) : 1;
    const wake = ease(cue.land, cue.decode, p);
    const receipt = sin(PI * wake);
    const transit = write * (1 - ease(cue.land, cue.land + .18, p));
    const channels = gather * (1 - bank);
    const machines = bank * (1 - index);
    const records = index * (1 - work);
    const part = work * (1 - bow);
    const crest = time * 1.14 - .54;
    const fold = bow * (1 - settle);
    const clearing = ease(.13, .27, p - cue.current) * (1 - ease(.27, .39, p - cue.current));
    const exchange = water({ time, crest, channels, machines, records, part, bow, wake, fold,
      scan, receipt, transit, passage: clearing + sin(PI * bow), sweep: arrive }, plate.grain);
    let x, y, angle, scale, light;

    function move(t, tx, ty, turn, radius, brightness) {
      x = mix(x, tx, t);
      y = mix(y, ty, t);
      angle = mix(angle, turn, t);
      scale = mix(scale, radius, t);
      light = mix(light, brightness, t);
    }

    for (const m of marks) {
      const { u, v, letter, page, line, phase } = m;
      const r = line / 23;
      const d = u - .5;
      const sign = page ? 1 : -1;
      const shade = sin(9 * u - 4 * v - time);
      const path = mix(letter.front, u + .17 * (v - .5), gather * (1 - settle));
      const current = 5.15 * path + channels * (2.72 * v - 1.04) - crest;
      const raised = ease(.33, 1, cos(current));
      const letterLight = m.alpha * 1.15;
      const letterSize = unit * (portrait ? 1.24 : 1.12);
      x = letter.x;
      y = letter.y;
      angle = 0;
      scale = letterSize;
      light = letterLight;

      if (bank < 1) {
        const hit = ease(0, .04, scan - .96 * u);
        const focus = hit * (m.selected ? 1 : -.32) * (1 - flatten);
        const front = sin(PI * hit);
        const cx = .5 + d * .86;
        const cy = mix(m.top, .2, flatten) + .59 * v + focus * (.14 * v - .05) - .018 * front;
        const contrast = mix(.57 + .19 * shade + .09 * phase, m.selected ? .94 : .38 + .09 * shade, hit);
        const tx = left + w * cx;
        const ty = top + h * mix(.107 + .185 * v + wave(u), cy + .024 * raised * focus, extend);
        const start = letter.release + .035 * m.depth;
        const end = .429 + .52 * start + .18 * ease(0, .72, start);
        const t = max(0, min(1, (thread - start) / (end - start)));
        const pull = ease(0, 1, t);
        move(pull, tx, ty, -.38 * front,
          size * (1 + (.41 + .64 * raised) * focus + .32 * front), contrast + .44 * front + .18 * raised);
        if (thread > 0 && thread < 1) {
          const bend = portrait ? 0 : height * (.27 - .125 * v + .035 * m.depth - .051 * u);
          const skew = portrait ? width * (.062 - .12 * u + .011 * m.depth) : 0;
          const tension = arch(t);
          x += tension * skew;
          y += tension * bend;
          scale *= 1 - .78 * tension;
          light *= 1 - .68 * tension;
          if (line % 5 === 3) {
            const head = ease(.19 * (1 - v), .51 + .095 * (1 - v), thread);
            const tail = ease(.41 + .24 * (1 - v), .87 + .13 * (1 - v), thread);
            filament(plate.grain, letter, tx, ty, bend, skew, head, tail, m.depth * (portrait ? .81 : .89));
          }
        }
      }

      if (bank > 0 && index < 1) {
        const edge = page ? r : 1 - r;
        const depth = d * sin(yaw);
        const zoom = 1 / (1 + .58 * depth);
        const seam = .5 - .1 * d;
        const sx = .5 + .78 * d + sign * (.5 - edge) * .145;
        const ripple = page * receipt * ease(.19, 0, abs(Math.hypot(sx - .457, .16 * edge) - wake * .72));
        const sy = seam + sign * (.192 + .16 * edge) + .038 * ripple + .009 * raised * (1 - transit);
        const fill = ease(cue.prefill, cue.collect - .15, p - .09 * r - .06 * u);
        const decode = page * ease(cue.land + .045, cue.decode - .315, p - m.decodeDelay);
        const pulse = sin(PI * (page ? decode : fill));
        const idle = .24 + .32 * (1 - edge) ** 7 + .07 * phase;
        const output = .72 - .28 * edge + .08 * phase;
        const intensity = page ? mix(idle, output, decode) : idle + .49 * fill - .42 * release;
        const weave = line % 2 ? .34 : 1;
        move(bank, left + w * sx, top + h * (sy + sign * .012 * pulse * edge),
          1.45, size * (.84 + .19 * pulse + .62 * ripple), weave * (intensity + .45 * pulse));
        const dx = (x - left) / w - .5;
        const dy = (y - top) / h - .5;
        x = left + w * (.5 + .075 * orbit + zoom * (dx * cos(yaw) - .62 * orbit * dy + sign * .052 * orbit));
        y = top + h * (.5 + zoom * (.34 * depth + dy * (1 - .47 * orbit) + .04 * sign * orbit));
        angle += .49 * orbit;
        scale *= zoom * (1 - .12 * orbit);
        light += orbit * ((m.selected ? .38 : .02) - .18 * depth + .34 * (1 - edge) ** 5);
        light += bank * weave * (.19 * raised + .7 * ripple - .12 * transit);
      }

      if (lines > 0) {
        const find = ease(cue.find, cue.find + .49, p - page * .16 - .06 * u);
        const hit = line === 11;
        const edge = page * .5 + (line < 11 ? 0 : .5) + .005 * (line % 12 - 5) - d * .016;
        const plane = .5 + d * (.96 + .13 * m.record) + .048 * m.record;
        const dx = mix(plane, .5 + (hit ? .55 : .96) * d, find);
        const dy = mix(.04 + .92 * v - d * (.14 - .27 * v), hit ? .25 + .5 * page : edge, find);
        const ink = hit ? 1.6 * (1 - ease(.62, .95, find)) : (m.ink ? .57 + .22 * m.record + .16 * raised : .04) * (1 - .85 * find);
        move(index, left + w * dx, top + h * dy, PI / 2 + (.14 - .27 * v) * (1 - find),
          w / 39 * (1 + (hit ? find : -.16 * find)), ink);

        if (m.rail) {
          const along = .055 + .89 * u;
          const rail = cy + sign * (tooth(max(0, along - at)) + pitch * .83);
          move(ease(cue.find, cue.find + .3, p), left + w * along, rail, PI / 2, pitch, .96);
        }
        if (p > cue.current) {
          const flow = arrive(u, v);
          const trail = 4 * flow * (1 - flow);
          const land = awards.left + awards.width * u;
          move(flow, land, m.margin, PI / 2, awards.width / 112, m.rule ? .17 : 0);
          if (!hit) light += trail * (m.rule ? 1.2 : .32 + .26 * m.record);
        }
      }

      if (arc > 0) {
        const radius = .226 + sign * .175 * (r - .5);
        const a = PI * (.15 + .7 * u + .13 * (arc - .5));
        const ax = width * .5 - span * (.46 + .08 * sign * (r - .5)) * cos(a);
        const ay = height * (.518 + sign * radius * sin(a) - .073 * cos(a));
        move(bow, ax, ay, sign * (a - PI / 2) + 1.57,
          min(span / 69, height / 53) * (1 + .15 * r), .43 + .39 * r + .08 * phase);
        move(join, width * .5 + span * .92 * d, height * (.48 + .39 * (v - .5) + .073 * sin(2 * PI * d)),
          .52 * cos(2 * PI * d), min(span / 72, height / 58), .35 + .14 * phase);
        const bend = (letter.x / width - .5) * PI;
        move(settle, letter.x, letter.y + unroll * height * (.11 * sin(2 * bend) - .08 * bend),
          unroll * .52 * cos(2 * bend), letterSize, letterLight);
      }
      m.x = x;
      m.y = y;
      m.angle = angle;
      m.scale = scale;
      m.light = light;
      m.current = current;
    }

    // Each column shares the projected tangents at its two lips.
    for (let col = 0; col < side; col++) {
      const start = col * side;
      for (let row = 0; row < side; row++) {
        const m = marks[start + row];
        if (lines && col && m.light > .01 && (!bow || m.rule)) {
          const prev = marks[start + row - side];
          const dx = prev.x - m.x;
          const dy = prev.y - m.y;
          const n = Math.ceil((abs(dx) + abs(dy)) / 2);
          const length = m.rule ? n : n * (.42 + .51 * m.depth);
          for (let i = 0; i < length; i++) {
            plate.grain(m.x + dx * i / n, m.y + dy * i / n, dx / (2 * n), dy / (2 * n), lines * m.light);
          }
        }
        const lip = start + m.page * (side - 1);
        const before = marks[col ? lip - side : lip];
        const after = marks[col === side - 1 ? lip : lip + side];
        exchange(m, marks[lip], after.x - before.x, after.y - before.y);
      }
    }
    const cursor = { x: .07 + .86 * min(1, scan / .96), y: .112 + .25 * wave(scan) };
    if (thread > .48 && scan < .09) {
      filament(plate.grain, marks[portrait ? 0 : side * side / 2].letter, left + w * cursor.x, top + h * cursor.y - 7,
        portrait ? 0 : height * .21, portrait ? width * .12 : 0, ease(.48, 1, thread), ease(.7, 1.06, thread), 1.4);
    }
    plate.paint();
    if (lines < 1) {
      for (const m of marks) stamp(m.x, m.y, m.angle, m.scale, m.light * (1 - lines), m.glyph);
    }

    const slider = ease(cue.find, cue.find + .3, p) * (1 - ease(cue.current + .04, cue.current + .25, p));
    if (slider > 0) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 45; i++) {
          const u = .06 + .02 * i + .005 * side;
          const gap = max(0, u - at);
          const x = left + w * u;
          const angle = side * min(.3, gap * 1.1);
          stamp(x, cy + side * tooth(gap), angle, pitch * 1.64, slider, 0);
        }
        for (let i = 0; i < 20; i++) {
          const t = i / 19;
          const x = left + w * at + pitch * (t * 5 - 2);
          stamp(x, cy + side * pitch * (1.52 + .85 * t * t), PI / 2, pitch, slider, 1);
          stamp(x - pitch * 3, cy + side * pitch * .67, PI / 2, pitch, slider, 1);
        }
      }
      for (const offset of [-5, -2, 0, 3]) {
        stamp(left + w * at + pitch * offset, cy, 0, pitch * (offset === 3 ? 5 : 2), slider, 1);
      }
    }

    if (write > 0 && absorb < 1) {
      const stretch = sin(PI * fly);
      for (let strand = -1; strand <= 1; strand++) {
        for (let i = 0; i < 43; i++) {
          const t = i / 42;
          const a = (1.22 * (t - .5) - .44 * (fly - .5) + strand * 2 / 3) * PI;
          const dx = mix((.34 - .044 * abs(strand)) * (t - .5),
            .082 * sin(a) * (.22 + .78 * sin(PI * t)) + .12 * (t - .5), stretch);
          const cx = .312 + .145 * fly + dx;
          const gap = .012 * strand;
          const cy = .346 + .335 * fly - .1 * dx / .78 + mix(gap, .187 * (t - .5), stretch);
          const light = write * (1 - absorb) * (.85 + .15 * cos(a));
          stamp(left + w * cx, top + h * cy, mix(1.44, -.44 - .88 * cos(a), stretch),
            size * (.94 + .09 * cos(a)), light, i % 7 === 0 ? 0 : 1);
        }
      }
    }
    return cursor;
  };
}
