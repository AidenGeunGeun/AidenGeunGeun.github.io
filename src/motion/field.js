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

export function field(name, width, height, art, awards) {
  const portrait = art.left < width / 2;
  const unit = portrait ? min(width / 83, height / 109) : min(width / 161, height / 74);
  const center = portrait ? min(.46, .62 - 22.5 * unit / height) : .48;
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
      const heading = line === 0 || line === 1;
      const end = [34, 23, 0, 45, 43, 39, 0, 46, 45, 31, 0, 44, 37, 46, 45, 31, 0, 43, 45, 42, 36, 0, 44, 28][line];
      const ink = col < end && (col + line * 3) % 9 !== 7;
      const phase = sin(col * 7 + row * 13);
      marks.push({
        letter, u, v, line, page, heading, passage, ink, phase, selected: active.has(col),
        top: .26 + wave(u),
        group: col % 6 - 2.5,
        decodeDelay: .32 * Math.floor(col / 6) / 7,
        glyph: letter.coverage < .34 || phase < -.94 ? 2 : letter.coverage < .8 || phase < -.37 ? 1 : 0,
        alpha: 1 - (1 - (.35 + .61 * letter.coverage)) ** (1 / copies),
      });
    }
  }

  const { left, top, width: w, height: h } = art;
  const size = min(w / 49, h / 58);
  const lip = min(height * .066, (awards.top - .14 * height) * .65);
  const span = min(width * .85, height * (portrait ? 1 : 1.7));

  return function draw(p, time, stamp) {
    const lift = ease(.05, .44, p) * (1 - ease(.46, cue.roll, p));
    const roll = ease(.24, cue.channels, p);
    const scan = ease(cue.scan, cue.lock, p);
    const split = (p - cue.split + .1) / (cue.prefill - cue.split + .1);
    const hinge = ease(cue.hinge, cue.pages, p);
    const fan = ease(cue.fan, cue.awards, p);
    const arc = (p - cue.sweep) / (cue.name - cue.sweep);
    const bow = ease(0, .44, arc);
    const release = ease(cue.collect - .06, cue.collect + .1, p);
    const fly = (p - cue.collect) / (cue.land - cue.collect);
    const turn = sin(PI * hinge);
    const spread = sin(PI * fan);
    const beam = (time * .2) % 1 * 1.65 - .3;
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
      const relief = ease(.17, 0, abs(letter.x / width + .21 * (letter.y / height - center) - beam));
      const raised = relief * (p < cue.roll ? 1 : .35);
      const letterLight = m.alpha * (.93 + .07 * shade + .38 * raised);
      const letterY = letter.y - unit * .52 * raised;
      const letterAngle = .11 * raised;
      const letterSize = unit * (1 + .25 * raised);
      if (p <= .05 || p >= cue.name) {
        stamp(letter.x, letterY, letterAngle, letterSize, letterLight, m.glyph);
        continue;
      }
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
        const theta = (u * 1.42 - .86 * roll + .06) * PI;
        const edge = v - .5;
        const depth = edge * sin(theta);
        const perspective = 1 / (1 - .5 * depth);
        const bend = (u * 1.13 + .48 * roll) * 2 * PI;
        const rx = .5 * width + span * (.94 * d + .17 * depth + .055 * sin(bend));
        const ry = height * (.52 + .143 * sin(bend) + .46 * edge * cos(theta) * perspective);
        const rim = ease(.39, .5, abs(edge));
        move(open, rx, ry, -.7 * sin(theta) + .55 * cos(bend),
          min(span / 68, height / 44) * perspective, .46 + .66 * depth + .34 * rim + .08 * phase);
      }

      if (p >= cue.roll && split < 1) {
        const taut = ease(cue.roll, cue.channels - .18, p - .18 * (1 - u));
        const hit = ease(0, .13, scan - .8 * u - .07 * v);
        const focus = hit * (m.selected ? 1 : -.32);
        const front = sin(PI * hit);
        const cx = .5 + d * (.75 + .15 * hit);
        const cy = m.top + .61 * v + focus * (.15 * v - .068) - .018 * front;
        const contrast = mix(.57 + .19 * shade + .09 * phase, m.selected ? 1 : .13, hit);
        move(taut, left + w * cx, top + h * cy, -.38 * front,
          size * (1 + .53 * focus + .32 * front), contrast + .44 * front);
      }

      if (split > 0 && hinge < 1) {
        const edge = page ? r : 1 - r;
        const bank = ease(0, 1, split);
        const orbit = sin(PI * bank);
        const yaw = 1.12 * orbit;
        const depth = d * sin(yaw);
        const zoom = 1 / (1 + .58 * depth);
        const seam = .5 - .1 * d;
        const sx = .5 + .78 * d + sign * (.5 - edge) * .145;
        const sy = seam + sign * (.192 + .16 * edge);
        const fill = ease(cue.prefill, cue.collect - .15, p - .09 * r - .06 * u);
        const decode = page * ease(cue.land + .025, cue.decode - .34, p - m.decodeDelay - .02 * r);
        const pulse = sin(PI * (page ? decode : fill));
        const idle = .24 + .32 * (1 - edge) ** 7 + .07 * phase;
        const output = .76 - .08 * abs(m.group) + .12 * phase;
        const intensity = page ? mix(idle, output, decode) : idle + .49 * fill - .42 * release;
        move(bank, left + w * (sx - .005 * m.group * decode), top + h * (sy + sign * .032 * pulse * edge),
          .92, size * (.85 + .3 * pulse), intensity + .36 * pulse);
        const dx = (x - left) / w - .5;
        const dy = (y - top) / h - .5;
        x = left + w * (.5 + .075 * orbit + zoom * (dx * cos(yaw) - .62 * orbit * dy + sign * .052 * orbit));
        y = top + h * (.5 + zoom * (.34 * depth + dy * (1 - .47 * orbit) + .04 * sign * orbit));
        angle -= .92 * orbit;
        scale *= zoom * (1 + .12 * orbit);
        light += orbit * (.19 - .33 * depth + .26 * (1 - edge) ** 3);
      }

      if (hinge > 0 && fan < 1) {
        const outer = page ? u : 1 - u;
        const set = ease(cue.pages - .17, cue.pages + .02, p - .22 * r - .04 * u);
        const liftLine = ease(cue.compare, cue.match - .15, p - .12 * page - .03 * u);
        const pull = m.passage >= 0 && m.passage < 3 ? liftLine : 0;
        const lineY = .11 + .69 * r;
        const dx = .5 + sign * (.08 + .39 * outer + .025 * (r - .5) - .063 * pull);
        // The paragraphs make room as the two excerpts move to one baseline.
        const above = .11 + .22 * line / (page ? 12 : 6);
        const below = .57 + .23 * (line - (page ? 16 : 10)) / (page ? 7 : 13);
        const aligned = m.passage < 0 ? above : m.passage > 2 ? below : .425 + .037 * m.passage;
        const dy = mix(lineY, aligned, liftLine) + .065 * outer * (1 - pull);
        const ink = m.ink ? mix((m.heading ? .87 : .48) + .14 * phase, 1, pull) : .015;
        const thickness = min(w / 75, h / 37) * (m.heading ? 1.2 : 1 + .46 * pull);
        move(hinge, left + w * dx, top + h * (dy + .04 * (1 - set)), 1.57 + sign * .16 * (1 - pull),
          thickness, mix(.35 + .1 * phase, ink, set));
        const spine = .025 + .4 * outer + .035 * sin(PI * r);
        x = mix(x, width * .5 + span * sign * spine, turn);
        y = mix(y, height * (.36 + .52 * r - .155 * sin(PI * outer) + .06 * sign * outer), turn);
        angle -= turn * sign * 1.1;
        scale *= 1 + turn * (.45 + outer);
        light += turn * (.19 + .29 * sin(PI * outer));
      }

      if (fan > 0) {
        const fold = (u + .22 * r) * PI;
        const rule = page ? awards.bottom + lip : awards.top - lip;
        const rx = awards.left + awards.width * u;
        const ry = rule + sign * lip * (.33 * r * r + .11 * sin(fold));
        move(fan, rx, ry, 1.57, awards.width / 112, .055 + .52 * (1 - r) ** 9);
        x += spread * span * (.14 * sin(fold) - .06);
        y += spread * height * sign * ((page ? .13 : .055) * sin(fold) - .23 * r);
        scale *= 1 + .54 * spread;
        light += spread * (.24 + .25 * r);
      }

      if (arc > 0) {
        const settle = ease(.34, .69, arc - .31 * u);
        const radius = .285 + .17 * (r - .5);
        const a = PI * (.13 + .74 * u + .21 * (arc - .5));
        const ax = width * .5 - span * (.45 + .1 * (r - .5)) * cos(a);
        const ay = height * (.5 + sign * radius * sin(a) - .095 * cos(a));
        move(bow, ax, ay, sign * (a - PI / 2) + 1.57,
          min(span / 72, height / 51) * (1 + .38 * r), .35 + .43 * r + .14 * phase);
        move(settle, letter.x, letterY, letterAngle, letterSize, letterLight);
        light += .4 * sin(PI * settle);
      }
      stamp(x, y, angle, scale, light, m.glyph);
    }

    // The state is written by prefill, independently of the channel field.
    if (p > cue.collect - .13 && hinge < 1) {
      for (let col = 0; col < side; col++) {
        const u = col / (side - 1);
        const d = u - .5;
        const write = ease(cue.collect - .13, cue.collect + .025, p - .085 * u);
        const t = ease(0, .825, fly - .175 * u);
        const bow = sin(PI * t);
        const cx = .4275 + .145 * t + .65 * d;
        const cy = .326 + .348 * t - .1 * .65 / .78 * d;
        for (let row = -2; row <= 2; row++) {
          const rim = abs(row) === 2;
          if (!rim && col % 4 > 1) continue;
          const offset = row * (.009 + .006 * bow * (1 + cos(4 * PI * d)));
          stamp(left + w * (cx - .85 * offset), top + h * (cy + offset),
            .78, size * (rim ? 1.14 : .93), write * (rim ? 1 : .77) * (1 - hinge),
            rim ? 0 : 1);
        }
      }
    }
    return { x: .125 + .75 * scan, y: .132 + .25 * wave(scan) };
  };
}
