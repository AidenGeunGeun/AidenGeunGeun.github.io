import { cue } from "./field.js";

// Seconds along the route → field position. Give the question time to read,
// but cross the still margins of each resting composition in a few frames.
const beats = [
  [0, 0, "home"],
  [.98, cue.channels],
  [1.14, cue.channels + .16],
  [2.04, cue.scan],
  [2.42, cue.lock - .29],
  [2.64, cue.lock],
  [2.88, cue.lock + .2],
  [2.9, cue.lock + .26, "research"],
  [2.93, cue.split - .11],
  [3.5, cue.prefill],
  [3.79, cue.collect],
  [4.24, cue.land],
  [4.63, cue.decode],
  [4.65, cue.decode + .06, "systems"],
  [4.68, cue.hinge - .11],
  [5.4, cue.pages],
  [5.72, cue.compare],
  [6.17, cue.match],
  [6.2, cue.match + .08, "pathtent"],
  [6.23, cue.fan - .105],
  [6.94, cue.awards],
  [7.13, cue.awards + .19],
  [7.15, (cue.awards + cue.sweep) / 2, "awards"],
  [7.17, cue.sweep - .095],
  [8.54, cue.name],
  [8.83, cue.name + .17],
  [8.85, cue.end, "contact"],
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
  let origin = stop;
  let extreme = stop;
  let preview = 0;

  function aim(next) {
    if (stop === next) return;
    stop = next;
    const gap = rests[stop][0] - time;
    const adjacent = rests[stop - Math.sign(gap)][0];
    const skipping = (adjacent - time) * Math.sign(gap) > .05;
    speed = skipping ? Math.max(1, Math.abs(gap) / 1.4) : 1;
  }

  // A gesture commits early. Continuing it uses the actual scrollbar scale;
  // a reversal needs fresh displacement from the furthest point reached.
  function scroll(position, threshold) {
    const delta = position - extreme;
    if (Math.abs(delta) >= threshold && Math.sign(delta) !== direction) {
      origin = extreme;
      direction = Math.sign(delta);
      let next = stop + direction;
      // A fast jump may put the scrollbar several chapters ahead of the
      // picture. Turn back from what the visitor sees, not the pending stop.
      while (rests[next + direction] && (rests[next][0] - time) * direction <= 0) {
        next += direction;
      }
      aim(Math.max(0, Math.min(rests.length - 1, next)));
    }
    if (!direction) {
      preview = .065 * delta / threshold;
      return;
    }
    preview = 0;
    if (delta * direction > 0) extreme = position;
    // A second short turn can still be near an abandoned scrollbar target.
    if (Math.abs(position - origin) < .5) return;
    const nearest = Math.round(position);
    if ((nearest - stop) * direction > 0) aim(nearest);
  }

  function settle(next = stop) {
    aim(next);
    extreme = stop;
    preview = direction = 0;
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

  return { get destination() { return stop; }, scroll, settle, advance };
}
