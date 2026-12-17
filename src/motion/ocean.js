const { sin, cos, abs, min, max, PI } = Math;

function smooth(t) {
  t = max(0, min(1, t));
  return t * t * (3 - 2 * t);
}

// Sample three folds in depth. Interpolate the current between knots,
// not between frames, so a reversal needs no stored particle history.
export function ocean(width, height, art, portrait, copy, awards, unit, center) {
  const { left, top, width: w, height: h } = art;
  const { header, introY, introWidth, introHeight, chapterTop, bottoms, arrow, contactBottom } = copy;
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
  const north = (awards.top + header) * .5;
  const south = (awards.bottom + height) * .5;

  return function surface({ time, crest, channels, machines, documents, part, bow, wake, twist,
    scan, match, receipt, transit, passage, fold: peel }, grain) {
    const diagram = channels + machines + documents;
    const open = 1 - diagram - part;
    const bottom = channels * bottoms[0] + machines * bottoms[1] + documents * bottoms[2] + (1 - diagram) * height;
    const quietEnd = bow ? contactBottom : introY + introHeight * .6;
    const quietWidth = bow ? min(width * .5, 262) : introWidth * .5;

    function clear(x, y) {
      if (x < -4 || x > width + 4 || y < header - 13 || y > height + 4) return 0;
      const cx = abs(x - width * .5);
      let room = 0;
      if (open) {
        const line = smooth(max(introY - introHeight * .73 - y, y - quietEnd) / (height * .069)
          + max(0, cx - quietWidth) / 118);
        const dy = abs(y - arrow);
        const distance = bow && abs(copy.contactX - width / 2) > 1
          ? max(abs(x - copy.contactX), dy) - 26
          : cx + dy - 16;
        room += open * line * smooth(distance / 44);
      }
      if (part) room += part * smooth(max(awards.top - y, y - awards.bottom) / 44
        + max(0, cx - awards.width * .51) / 62);
      if (diagram) {
        const margin = smooth(max(chapterTop - y, y - bottom) / 68);
        const bank = portrait ? smooth((chapterTop - y) / 44)
          : max(smooth((x - left + 58) / 107), margin);
        const outside = abs((y - top) / h - .5);
        const px = abs((x - left) / w - .5);
        const labels = smooth((abs(outside - .49) * h - 13) / 37 + max(0, px - .35) * 6);
        const gap = smooth((outside - .123) * 18 + max(0, px - .45) * 5);
        const excerpts = smooth((abs((y - top) / h - .44) - .079) * 14 + max(0, px - .47) * 6);
        room += labels * bank * (channels + machines * gap + documents * excerpts);
      }
      return smooth((y - header + 13) / 47) * (room + .79 * passage * (1 - room));
    }

    let offset = 0;
    for (let row = 0; row < rows; row++) {
      const sheet = row % 3;
      const v = ((row - sheet) / rows - .5) * 2;
      const side = sheet === 1 ? (v > 0 ? 1 : -1) : sheet - 1;
      const z = sheet * 2.7 + .86 * v;
      const start = row * (columns + 1);
      const speed = time * (.024 + .008 * sin(z) + sheet * .012);
      for (let i = 0; i <= columns; i++) {
        const u = i / columns * 1.5 - .25;
        const a = u * 5.1 - time * .53 + z;
        const b = u * 8.4 + time * .29 - .7 * z;
        const curl = .84 * sin(a) + .42 * cos(b) + .18 * sin(b * 1.7 + .8 * a);
        const ridge = v + .42 * sin(.75 * b - time * .55) + .2 * cos(a);
        const fall = 1 / (1 + ridge * ridge * 18);
        const froth = sin(31 * u - time * .62 + 7 * z) + .57 * cos(43 * u + 3 * b - z);
        const fold = PI * (u * 1.1 - .22);
        const x = width * (u + .059 * curl + .067 * fall * cos(a) + .02 * v
          + twist * (.11 * v * sin(fold) + .075 * cos(2 * fold)));
        const path = (x - left) / w;
        const reach = smooth((path + .3) / .64);
        const stagger = portrait ? open * (1 - peel) * (side * .243 + (.5 - x / width) * .44) : 0;
        const front = 5.15 * (x / width + diagram * reach * (path - x / width) + stagger) - crest;
        const run = smooth((cos(front + .26 * side - .31 * v) - .37) * 1.59);
        const glint = .5 + .5 * cos(front + .7 * z);
        const swell = .198 + .317 * sheet + .18 * v + .142 * curl
          - (sheet ? 1 : -1) * (.087 * fall + .005 * froth * fall);
        const crestY = center + .09 * v + .056 * curl - .043 * fall
          + (portrait ? side * 13 * unit / height * (1 - peel) : 0);
        const waveY = height * (swell + .63 * run * (crestY - swell)
          + twist * (.18 * sin(2 * fold) + .09 * v * cos(fold)));
        const lip = .53 + side * (.37 + .15 * v + .07 * curl - .065 * fall);
        const current = .53 + .32 * v + .123 * curl - .17 * sin(front);
        const channel = lip + (current - lip) * (sheet === 1 ? .94 : .61 * run);
        const ring = path - .457;
        const ripple = receipt / (1 + 175 * (abs(ring) - .72 * wake) ** 2);
        const kick = side > 0 ? ripple : 0;
        const wing = .5 + (.5 - path) * .128 + side * (.27 + .083 * v + .072 * curl
          + .073 * (1 - run) - .06 * fall) + .098 * kick;
        const lines = lip + match * (.58 + .16 * v - lip) * run;
        const bankY = .5 + side * (.54 + .085 * v + .087 * curl + .057 * fall);
        const focus = portrait ? 1 : reach;
        const artY = diagram * top + h * ((channel * channels + wing * machines + lines * documents) * focus
          + bankY * (1 - focus) * diagram);
        const rim = side < 0 ? north : south;
        const awardY = rim + (side < 0 ? north - header : height - south) * (.72 * v + .65 * curl - side * .4 * fall);
        const y = waveY * open + artY + awardY * part;
        const title = smooth((abs(y - center * height) - nameHalf * .78) / (height * .14)
          + max(0, abs(x / width - .5) - .36) * 8);
        const quiet = smooth((abs(path - .5) - .34) * 4 + (abs((y - top) / h - .5) - .29) * 6);
        const depth = open * (.114 + .91 * title + .083 * run) * (portrait ? .32 + .64 * title : 1.16)
          + diagram * (.134 + quiet + machines * .113 + channels * .29 * run) * (1 - .64 * transit)
            * (portrait ? 1 - .35 * channels * (1 - quiet) : 1)
          + .77 * part + .27 * passage;
        const j = start + i;
        X[j] = x;
        Y[j] = y;
        L[j] = (.056 + .21 * glint + fall * (.51 + 1.75 * glint + .83 * run) + 3.1 * kick * machines)
          * (1 - v ** 4) * depth * (portrait ? .67 : 1);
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
        grain(x, y, dx * length, dy * length, light * clear(x, y));
      }
    }

    // The traveling front captures a ribbon from a sheet, runs it through
    // a stroke, then lets it go downstream on the other side.
    return function exchange(m, lip, dx, dy) {
      const { u, v, phase, selected, page, x, y, light: bright, current } = m;
      const side = page ? 1 : -1;
      const hit = smooth((scan - .96 * u) * 25);
      const exact = hit * (selected ? 1 : 0);
      const focus = channels * (.45 + exact - .25 * hit) + .64 * machines * (1 - .67 * transit)
        + open + .41 * documents + .49 * part + .21 * passage;
      const edge = abs(2 * v - 1);
      const along = 1 - channels;
      const rim = peel * smooth((edge - .51) * 3.4);
      const tangent = rim ? 1 / Math.sqrt(dx * dx + dy * dy + 1) : 0;
      const tx = dx * tangent;
      const ty = dy * tangent;
      for (let i = 0; i < 7; i++) {
        const spread = .6 * sin(i * 4.2 + phase * 2.9);
        const t = current + .14 * spread + .09 * phase + .18 * (i - 3);
        const capture = smooth((cos(t) + .18) / 1.11);
        const loose = 1 - capture;
        const drift = -sin(t);
        const row = Math.floor((.41 + .35 * edge + .2 * spread) * rows / 3) * 3 + page * 2;
        const column = min(columns - 1, max(0,
          (.25 + x / width + .14 * drift * along + .022 * spread) / 1.5 * columns));
        const k = row * (columns + 1) + Math.floor(column);
        const f = column - Math.floor(column);
        const sx = X[k] + (X[k + 1] - X[k]) * f;
        const sy = Y[k] + (Y[k + 1] - Y[k]) * f;
        const arc = capture * loose * 4;
        let px = x + (sx - x) * loose * (1 - channels * capture)
          + width * .056 * arc * drift * along + unit * spread * .67;
        let py = y + (sy - y) * loose + arc * (channels * h * .16 * drift - open * height * .043)
          + unit * .43 * sin(i * 2 + phase);
        const attachment = (.83 + .5 * spread) * capture * bright
          + arc * (.41 + .18 * phase + exact * channels * .47) * (portrait ? 1 - .51 * open : 1);
        let light = .37 * loose + attachment * (portrait ? .62 : .88);
        if (portrait) light *= 1 - open * (1 - peel) * (.55 + .29 * arc);
        if (rim) {
          const lane = (i + .43 + .63 * spread) / 7;
          const flow = 6.2 * u - crest + .64 * side + 1.2 * lane - 2.7 * peel;
          const release = .5 + .5 * sin(flow);
          const run = unit * side * (2 + 17 * lane) * (.21 + .79 * release);
          const lift = unit * side * (.59 * spread + (2 + 9 * release) * lane * lane);
          px += rim * (lip.x + tx * run - ty * lift - px);
          py += rim * (lip.y + ty * run + tx * lift - py);
          light += rim * (.32 + 1.16 * release) * (.66 + .34 * cos(9 * lane)) * (portrait ? .62 : 1);
        }
        grain(px, py, scale * (along + rim * (tx - along)),
          scale * (channels * 1.31 - .37 * side + rim * (ty + .37 * side)), focus * light * clear(px, py));
      }
    };
  };
}
