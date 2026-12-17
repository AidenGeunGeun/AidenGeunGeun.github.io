import { ocean } from "./ocean.js";

const { PI, sin, cos, min, max, abs } = Math;
const side = 48;
const active = new Set([3, 10, 14, 21, 28, 34, 43]);

// Choreography shared by the field and caption reveals, independent of scroll distance.
export const cue = {
  roll: .9, channels: 1.52, scan: 1.82, lock: 2.36,
  split: 2.82, prefill: 3.48, collect: 3.8, land: 4.26, decode: 4.73,
  hinge: 4.96, pages: 5.63, compare: 5.91, match: 6.31,
  fan: 6.58, awards: 7.32, sweep: 8.06, name: 9.15, end: 9.46,
};

export function ease(start, end, value) {
  const t = max(0, min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

const mix = (a, b, t) => a + (b - a) * t;
const wave = u => -.05 * sin(2 * PI * u + .5);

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
      const passage = line - (page ? 13 : 7);
      const heading = line === 0 || line === 1;
      const end = [34, 23, 0, 45, 43, 39, 0, 46, 45, 31, 0, 44, 37, 46, 45, 31, 0, 43, 45, 42, 36, 0, 44, 28][line];
      const ink = col < end && (col + line * 3) % 9 !== 7;
      const phase = sin(col * 7 + row * 13);
      marks.push({
        letter, u, v, line, page, heading, passage, ink, phase, selected: active.has(col),
        top: .26 + wave(u),
        decodeDelay: .282 * Math.hypot(u - .35, .9 * line / 23),
        glyph: letter.coverage < .34 || phase < -.94 ? 2 : letter.coverage < .8 || phase < -.37 ? 1 : 0,
        alpha: 1 - (1 - (.35 + .61 * letter.coverage)) ** (1 / copies),
      });
    }
  }

  const { left, top, width: w, height: h } = art;
  const size = min(w / 49, h / 58);
  const lip = min(height * .066, (awards.top - .14 * height) * .65);
  const span = min(width * .85, height * (portrait ? 1 : 1.7));

  const water = ocean(width, height, art, portrait, copy, awards, unit, center);

  return function draw(p, time, stamp, plate) {
    const lift = ease(.05, .44, p) * (1 - ease(.46, cue.roll, p));
    const roll = ease(.24, cue.channels, p);
    const scan = ease(cue.scan, cue.lock, p);
    const bank = ease(cue.split - .1, cue.prefill, p);
    const orbit = sin(PI * bank);
    const yaw = 1.12 * orbit;
    const flatten = ease(cue.split - .05, cue.split + .31, p);
    const hinge = ease(cue.hinge, cue.pages, p);
    const fan = ease(cue.fan, cue.awards, p);
    const arc = (p - cue.sweep) / (cue.name - cue.sweep);
    const bow = ease(0, .43, arc);
    const join = ease(.41, .69, arc);
    const settle = ease(.51, .83, arc);
    const unroll = 1 - ease(.63, 1, arc);
    const release = ease(cue.collect - .06, cue.collect + .1, p);
    const fly = ease(cue.collect, cue.land, p);
    const write = ease(cue.collect - .15, cue.collect, p);
    const absorb = ease(cue.land + .07, cue.decode - .06, p);
    const turn = sin(PI * hinge);
    const spread = sin(PI * fan);
    const gather = ease(cue.roll, cue.channels, p);
    const wake = ease(cue.land, cue.decode, p);
    const receipt = sin(PI * wake);
    const transit = write * (1 - ease(cue.land, cue.land + .18, p));
    const channels = gather * (1 - bank);
    const machines = bank * (1 - hinge);
    const documents = hinge * (1 - fan);
    const part = fan * (1 - bow);
    const crest = time * 1.14 - .54;
    const fold = ease(.44, .81, p) * (1 - gather) + bow * (1 - settle);
    const exchange = water({ time, crest, channels, machines, documents, part, bow, wake,
      twist: sin(PI * roll), fold, scan, match: ease(cue.compare, cue.match, p), receipt, transit,
      passage: spread + sin(PI * bow) + sin(PI * gather) }, plate.grain);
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
      const path = mix(letter.front, u + .17 * (v - .5), roll * (1 - settle));
      const current = 5.15 * path + channels * (2.72 * v - 1.04) - crest;
      const raised = ease(.33, 1, cos(current));
      const letterLight = m.alpha * (1.09 + .08 * shade + .39 * raised);
      const letterY = letter.y - unit * (3.6 * raised - .74);
      const letterAngle = .28 * sin(current);
      const letterSize = unit * (portrait ? 1.19 + .17 * raised : 1.05 + .29 * raised);
      const tilt = 2 * PI * letter.x / width + .8 * letter.y / height;
      x = letter.x + lift * min(width * .045, height * .08) * cos(tilt);
      y = letterY + lift * height * .105 * sin(tilt);
      angle = letterAngle + .55 * lift * cos(tilt);
      scale = letterSize;
      light = letterLight;

      // A half twist exposes the reverse face. Depth controls the projected
      // width, the brightness of the lip and the spacing of adjacent marks.
      if (p < cue.channels) {
        const open = ease(.27, cue.roll - .12, p - .12 * u);
        const theta = (u * 1.15 - .69 * roll + .06) * PI;
        const edge = v - .5;
        const depth = edge * sin(theta);
        const perspective = 1 / (1 - .5 * depth);
        const bend = (u + .48 * roll) * 2 * PI;
        const rx = .5 * width + span * (.94 * d + .14 * depth + .044 * sin(bend));
        const ry = height * (.54 + .13 * sin(bend) + .41 * edge * cos(theta) * perspective - .041 * raised);
        const rim = ease(.39, .5, abs(edge));
        move(open, rx, ry, -.7 * sin(theta) + .55 * cos(bend),
          min(span / 77, height / 52) * perspective, .38 + .61 * depth + .37 * rim + .04 * phase + .3 * raised);
      }

      if (p >= cue.roll && bank < 1) {
        const taut = ease(cue.roll, cue.channels - .18, p - .18 * (1 - u));
        const hit = ease(-.025, .04, scan - .96 * u);
        const focus = hit * (m.selected ? 1 : -.32) * (1 - flatten);
        const front = sin(PI * hit);
        const cx = .5 + d * .86;
        const cy = mix(m.top, .2, flatten) + .59 * v + focus * (.14 * v - .05) - .018 * front;
        const contrast = mix(.57 + .19 * shade + .09 * phase, m.selected ? .94 : .38 + .09 * shade, hit);
        move(taut, left + w * cx, top + h * (cy + .024 * raised * focus), -.38 * front,
          size * (1 + (.41 + .64 * raised) * focus + .32 * front), contrast + .44 * front + .18 * raised);
      }

      if (bank > 0 && hinge < 1) {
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

      if (hinge > 0 && fan < 1) {
        const outer = page ? u : 1 - u;
        const set = ease(cue.pages - .17, cue.pages + .02, p - .22 * r - .04 * u);
        const liftLine = ease(cue.compare, cue.match - .15, p - .12 * page - .03 * u);
        const pull = m.passage >= 0 && m.passage < 3 ? liftLine : 0;
        const lineY = .11 + .69 * r;
        const dx = .5 + sign * (.08 + .39 * outer + .025 * (r - .5) - .063 * pull);
        // The paragraphs make room as the two excerpts move to one baseline.
        const above = .13 + .12 * line / (page ? 12 : 6);
        const below = .63 + .17 * (line - (page ? 16 : 10)) / (page ? 7 : 13);
        const aligned = m.passage < 0 ? above : m.passage > 2 ? below : .58 + .01 * m.passage;
        const dy = mix(lineY, aligned, liftLine) + .065 * outer * (1 - pull) - .013 * raised * pull;
        const ink = m.ink ? mix((m.heading ? .87 : .48) + .14 * phase, 1, pull) : .015;
        const thickness = min(w / 75, h / 37) * (m.heading ? 1.2 : 1 + .46 * pull);
        move(hinge, left + w * dx, top + h * (dy + .04 * (1 - set)), 1.57 + sign * .16 * (1 - pull),
          thickness, mix(.35 + .1 * phase, ink, set));
        const spine = .034 + .411 * outer + .03 * sin(PI * r);
        x = mix(x, left + w * (.5 + sign * spine), turn);
        y = mix(y, top + h * (.265 + .58 * r - .13 * sin(PI * outer) + .055 * sign * outer), turn);
        angle -= turn * sign * .69;
        scale *= 1 + turn * .42 * outer;
        light += turn * (.07 + .2 * sin(PI * outer)) + documents * (m.ink ? .27 * raised : 0);
      }

      if (fan > 0) {
        const angleU = PI * u;
        const rule = page ? awards.bottom + lip : awards.top - lip;
        const rx = awards.left + awards.width * u;
        const ry = rule + sign * lip * (.34 * r + .13 * sin(5.15 * u - crest) + .1 * raised);
        move(fan, rx, ry, 1.57, awards.width / 112, .047 + .52 * (1 - r) ** 9);
        const fx = width / 2 + span * (.79 * d - sign * .085 * (r - .5));
        const fy = height * (.54 + sign * (.14 + .093 * sin(angleU)) + .206 * (r - .5) - d * .16);
        move(spread, fx, fy, 1.57 + sign * .48 * cos(angleU), min(span / 78, height / 54),
          .33 + .52 * (1 - r) + .08 * phase);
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
        move(settle, letter.x, letterY + unroll * height * (.11 * sin(2 * bend) - .08 * bend),
          letterAngle + unroll * .52 * cos(2 * bend), letterSize, letterLight);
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
        const lip = start + m.page * (side - 1);
        const before = marks[col ? lip - side : lip];
        const after = marks[col === side - 1 ? lip : lip + side];
        exchange(m, marks[lip], after.x - before.x, after.y - before.y);
      }
    }
    plate.paint();
    for (const m of marks) stamp(m.x, m.y, m.angle, m.scale, m.light, m.glyph);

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
    return { x: .07 + .86 * min(1, scan / .96), y: .112 + .25 * wave(scan) };
  };
}
