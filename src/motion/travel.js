import { cue } from "./field.js";

// Seconds along the route → field position. Give the question time to read,
// but cross the still margins of each resting composition in a few frames.
const beats = [
  [0, 0, "home"],
  [.98, cue.channels],
  [1.14, cue.channels + .16],
  [1.74, cue.scan],
  [2.12, cue.lock - .29],
  [2.34, cue.lock],
  [2.58, cue.lock + .2],
  [2.6, cue.lock + .26, "research"],
  [2.63, cue.split - .11],
  [3.2, cue.prefill],
  [3.49, cue.collect],
  [3.94, cue.land],
  [4.33, cue.decode],
  [4.35, cue.decode + .06, "systems"],
  [4.38, cue.hinge - .11],
  [5.1, cue.pages],
  [5.42, cue.compare],
  [5.87, cue.match],
  [5.9, cue.match + .08, "pathtent"],
  [5.93, cue.fan - .105],
  [6.64, cue.awards],
  [6.83, cue.awards + .19],
  [6.85, (cue.awards + cue.sweep) / 2, "awards"],
  [6.87, cue.sweep - .095],
  [8.24, cue.name],
  [8.53, cue.end - .1],
  [8.55, cue.end, "contact"],
];
const rests = beats.filter(([, , id]) => id);
export const chapters = rests.map(([, , id]) => id);

function progress(time) {
  for (let i = 1; i < beats.length; i++) {
    const [end, to] = beats[i];
    if (time <= end) {
      const [start, from] = beats[i - 1];
      return from + (to - from) * (time - start) / (end - start);
    }
  }
}

export function travel(initial) {
  let stop = initial;
  let time = rests[stop][0];
  let velocity = 0;
  let speed = 1;
  let direction = 0;
  let extreme = stop;
  let preview = 0;

  function aim(next) {
    if (stop === next) return;
    stop = next;
    const distance = Math.abs(rests[stop][0] - time);
    speed = distance > 2.6 ? distance / 1.4 : 1;
  }

  // A gesture commits early. Continuing it uses the actual scrollbar scale;
  // a reversal needs fresh displacement from the furthest point reached.
  function scroll(position, threshold) {
    const delta = position - extreme;
    if (Math.abs(delta) >= threshold && Math.sign(delta) !== direction) {
      direction = Math.sign(delta);
      aim(Math.max(0, Math.min(rests.length - 1, stop + direction)));
    }
    if (!direction) {
      preview = .09 * delta / threshold;
      return;
    }
    preview = 0;
    if (delta * direction > 0) extreme = position;
    const nearest = Math.round(position);
    if ((nearest - stop) * direction > 0) aim(nearest);
  }

  function settle(next = stop) {
    aim(next);
    extreme = stop;
    preview = direction = 0;
    return stop;
  }

  function advance(dt) {
    const target = rests[stop][0] + preview;
    const gap = target - time;
    const acceleration = 14 * Math.max(speed, Math.abs(velocity));
    const brake = Math.sqrt(2 * acceleration * Math.abs(gap));
    const desired = Math.sign(gap) * Math.min(speed, brake);
    const change = acceleration * dt;
    velocity += Math.max(-change, Math.min(change, desired - velocity));
    const step = velocity * dt;
    if (gap * (gap - step) <= 0) {
      time = target;
      velocity = 0;
    } else {
      time = Math.max(0, Math.min(beats.at(-1)[0], time + step));
    }
    return progress(time);
  }

  return { scroll, settle, advance };
}
