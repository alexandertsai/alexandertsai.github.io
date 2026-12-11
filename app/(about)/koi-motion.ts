export type Swimmer = {
  x: number; y: number; angle: number; size: number; speed: number; velocity: number;
  targetX: number; targetY: number; turn: number;
  alarm: number; threatX: number; threatY: number;
  panic: number; rapidClicks: number; lastDisturbedAt?: number;
  excursionAt: number; excursionUntil: number; excursion: boolean; variant: number; depth: number; phase: number;
  trail: { x: number; y: number }[];
  fleeAt?: number; fleeAngle?: number; fleeSpin?: number; arriveAt?: number;
  retreatAngle?: number;
};

const ARRIVAL_SECONDS = 2.1;
const ARRIVAL_SURGE = 11;
const PANIC_HOLD_SECONDS = .42;
const RAPID_CLICK_WINDOW = .55;
const PANIC_CLICK_COUNT = 3;
const KOI_HIT_PROFILE = [
  [0, 20], [26, 32], [50, 42], [80, 60], [110, 58],
  [140, 38], [170, 26], [204, 18], [232, 32], [260, 46], [286, 34],
];

export function koiBend(x: number, phase: number, alarm: number, panic: number) {
  const tail = Math.max(0, (80 - x) / 185);
  return Math.sin(phase - tail * 4) * 15 * (1 + alarm * .18 + panic * .12) * tail * tail;
}

export function sampleSpine(fish: Swimmer, distance: number, width: number, height: number) {
  const head = { x: fish.x * width, y: fish.y * height, angle: fish.angle };
  if (distance <= 0) return { x: head.x - Math.cos(fish.angle) * distance, y: head.y - Math.sin(fish.angle) * distance, angle: fish.angle };
  let previous = head;
  for (const point of fish.trail) {
    const x = point.x * width, y = point.y * height;
    const length = Math.hypot(previous.x - x, previous.y - y);
    if (length < .01) continue;
    const angle = Math.atan2(previous.y - y, previous.x - x);
    if (distance <= length) return { x: previous.x + (x - previous.x) * distance / length, y: previous.y + (y - previous.y) * distance / length, angle };
    distance -= length;
    previous = { x, y, angle };
  }
  return { x: previous.x - Math.cos(previous.angle) * distance, y: previous.y - Math.sin(previous.angle) * distance, angle: previous.angle };
}

function swimForward(swimmer: Swimmer, distance: number, width: number, height: number) {
  swimmer.x += Math.cos(swimmer.angle) * distance / width;
  swimmer.y += Math.sin(swimmer.angle) * distance / height;
  const latest = swimmer.trail[0];
  if (!latest || Math.hypot((swimmer.x - latest.x) * width, (swimmer.y - latest.y) * height) >= 2) {
    swimmer.trail.unshift({ x: swimmer.x, y: swimmer.y });
    if (swimmer.trail.length > 320) swimmer.trail.pop();
  }
}

function retreat(swimmer: Swimmer, angle: number, dt: number, width: number, height: number) {
  const difference = Math.atan2(Math.sin(angle - swimmer.angle), Math.cos(angle - swimmer.angle));
  const desiredTurn = Math.max(-4.6, Math.min(4.6, difference * 5));
  swimmer.turn += (desiredTurn - swimmer.turn) * Math.min(1, dt * 8);
  swimmer.angle += swimmer.turn * dt;
  const speed = Math.max(210, Math.min(width, height) * .38);
  const desiredSpeed = swimmer.speed + speed * Math.max(0, Math.cos(difference));
  swimmer.velocity += (desiredSpeed - swimmer.velocity) * Math.min(1, dt * 4);
  swimmer.phase += dt * (2.4 + swimmer.speed / 18);
  swimForward(swimmer, swimmer.velocity * dt, width, height);
}

// Fleeing: a fast whirl on the spot, then a sprint straight off the nearest side of the screen.
function bolt(swimmer: Swimmer, dt: number, time: number, width: number, height: number) {
  const age = time - (swimmer.fleeAt ?? time);
  const difference = Math.atan2(Math.sin((swimmer.fleeAngle ?? 0) - swimmer.angle), Math.cos((swimmer.fleeAngle ?? 0) - swimmer.angle));
  const desiredTurn = age < .26 ? (swimmer.fleeSpin ?? 1) * 13 : Math.max(-9, Math.min(9, difference * 9));
  swimmer.turn += (desiredTurn - swimmer.turn) * Math.min(1, dt * 14);
  swimmer.angle += swimmer.turn * dt;
  const desiredSpeed = age < .22 ? swimmer.speed * 1.6 : 2200 * Math.max(.6, Math.min(1, width / 1000));
  swimmer.velocity += (desiredSpeed - swimmer.velocity) * Math.min(1, dt * 6);
  swimmer.alarm = 1;
  swimmer.phase += dt * (2.4 + Math.min(swimmer.velocity, 140) / 22) * 1.8;
  swimForward(swimmer, swimmer.velocity * dt, width, height);
}

export function createSchool(small = false) {
  const starts = [
    [.84, .55, 1.8, 1.15, 34], [.13, .78, -.8, .98, 43],
    [.82, .86, -2.5, .65, 58], [.32, .12, .9, .42, 72],
  ];
  const fish: Swimmer[] = starts.map(([x, y, angle, size, speed], index) => ({
    x, y, angle, size: size * (small ? .5 : 1), speed: speed * (small ? .78 : 1),
    velocity: speed * (small ? .78 : 1), alarm: 0, threatX: 0, threatY: 0, panic: 0, rapidClicks: 0,
    excursionAt: 9 + index * 11, excursionUntil: 0, excursion: false, variant: index, depth: .78 + index % 2 * .12, phase: index * 1.9,
    targetX: x < .5 ? .85 : .15, targetY: .15 + (index * .23) % .7, turn: 0, trail: [],
  }));
  let seed = 7301;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const closestKoi = (x: number, y: number, width: number, height: number) => {
    let closest: Swimmer | undefined;
    let nearest = 1;
    for (const swimmer of fish) {
      if (swimmer.retreatAngle !== undefined) continue;
      const size = Math.max(.7, Math.min(width / 1250, 1.15)) * swimmer.size;
      for (const [distance, radius] of KOI_HIT_PROFILE) {
        const point = sampleSpine(swimmer, distance * size, width, height);
        const bend = koiBend(Math.max(-165, 108 - distance), swimmer.phase, swimmer.alarm, swimmer.panic) * size;
        const centerX = point.x - Math.sin(point.angle) * bend;
        const centerY = point.y + Math.cos(point.angle) * bend;
        const proximity = Math.hypot(x - centerX, y - centerY) / (16 + size * radius);
        if (proximity < nearest) { closest = swimmer; nearest = proximity; }
      }
    }
    return closest ? { swimmer: closest, nearest } : undefined;
  };
  return {
    fish,
    hit(x: number, y: number, width: number, height: number) {
      return closestKoi(x, y, width, height) !== undefined;
    },
    disturb(x: number, y: number, width: number, height: number, time: number) {
      const found = closestKoi(x, y, width, height);
      if (!found) return;
      const { swimmer: closest, nearest } = found;
      closest.alarm = Math.min(1, closest.alarm + .35 + .25 * (1 - nearest));
      closest.threatX = x; closest.threatY = y;
      const continued = time - (closest.lastDisturbedAt ?? -Infinity) <= RAPID_CLICK_WINDOW;
      closest.rapidClicks = continued ? Math.min(PANIC_CLICK_COUNT, closest.rapidClicks + 1) : 1;
      if (closest.rapidClicks === PANIC_CLICK_COUNT) closest.panic = 1;
      closest.lastDisturbedAt = time;
    },
    flee(time: number, width: number, height: number) {
      for (const swimmer of fish) {
        const outward = Math.atan2((swimmer.y - .5) * height, (swimmer.x - .5) * width);
        const difference = Math.atan2(Math.sin(outward - swimmer.angle), Math.cos(outward - swimmer.angle));
        swimmer.fleeAt = time;
        swimmer.fleeAngle = outward;
        swimmer.fleeSpin = difference < 0 ? -1 : 1;
      }
    },
    scatter(width: number, height: number) {
      for (const swimmer of fish) {
        const sides = [
          [swimmer.x * width, Math.PI], [(1 - swimmer.x) * width, 0],
          [swimmer.y * height, -Math.PI / 2], [(1 - swimmer.y) * height, Math.PI / 2],
        ];
        const [, angle] = sides.reduce((a, b) => a[0] <= b[0] ? a : b);
        swimmer.retreatAngle = angle;
        swimmer.panic = 0;
      }
    },
    returnAfterShark(time: number, width: number, height: number) {
      for (const swimmer of fish) {
        const angle = swimmer.retreatAngle;
        if (angle === undefined) continue;
        const horizontal = angle === 0 || angle === Math.PI;
        const lead = 20 + swimmer.variant * 14;
        swimmer.x = horizontal ? (angle === 0 ? 1 + lead / width : -lead / width) : Math.max(.1, Math.min(.9, swimmer.x));
        swimmer.y = horizontal ? Math.max(.1, Math.min(.9, swimmer.y)) : (angle > 0 ? 1 + lead / height : -lead / height);
        swimmer.angle = angle + Math.PI;
        swimmer.turn = 0;
        swimmer.velocity = swimmer.speed * 2;
        swimmer.retreatAngle = undefined;
        swimmer.arriveAt = undefined;
        swimmer.alarm = 0;
        swimmer.rapidClicks = 0;
        swimmer.excursion = false;
        swimmer.excursionAt = time + 9 + swimmer.variant * 6;
        swimmer.targetX = .5;
        swimmer.targetY = .5;
      }
      this.resetTrails(width, height);
    },
    // Arriving: each fish starts just past the edge nearest its usual spot and dashes back in towards it.
    arrive(time: number, width: number, height: number) {
      for (const swimmer of fish) {
        const dx = (swimmer.x - .5) * width, dy = (swimmer.y - .5) * height;
        const length = Math.max(1, Math.hypot(dx, dy));
        const ux = dx / length, uy = dy / length;
        const edge = Math.min(Math.abs(ux) > 1e-3 ? width / 2 / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-3 ? height / 2 / Math.abs(uy) : Infinity);
        const reach = edge + 40 + 60 * swimmer.size;
        swimmer.targetX = swimmer.x; swimmer.targetY = swimmer.y;
        swimmer.x = .5 + ux * reach / width; swimmer.y = .5 + uy * reach / height;
        swimmer.angle = Math.atan2(-uy, -ux);
        swimmer.turn = 0;
        swimmer.arriveAt = time;
        swimmer.velocity = swimmer.speed * (1 + ARRIVAL_SURGE);
      }
    },
    resetTrails(width: number, height: number) {
      for (const swimmer of fish) swimmer.trail = Array.from({ length: 210 }, (_, index) => ({
        x: swimmer.x - Math.cos(swimmer.angle) * index * 3 / width,
        y: swimmer.y - Math.sin(swimmer.angle) * index * 3 / height,
      }));
    },
    advance(dt: number, time: number, width: number, height: number, flow?: (x: number, y: number, time: number) => { x: number; y: number }, avoid?: { left: number; right: number; top: number; bottom: number }) {
      const previous = fish.map(swimmer => ({ x: swimmer.x, y: swimmer.y, size: swimmer.size }));
      fish.forEach((swimmer, index) => {
        if (swimmer.fleeAt !== undefined) return bolt(swimmer, dt, time, width, height);
        if (swimmer.retreatAngle !== undefined) return retreat(swimmer, swimmer.retreatAngle, dt, width, height);
        if (time - (swimmer.lastDisturbedAt ?? -Infinity) > PANIC_HOLD_SECONDS) swimmer.panic *= Math.exp(-dt * 2.6);
        const panic = swimmer.panic;
        swimmer.alarm *= Math.exp(-dt * .7);
        const distance = Math.hypot((swimmer.targetX - swimmer.x) * width, (swimmer.targetY - swimmer.y) * height);
        if (!swimmer.excursion && time >= swimmer.excursionAt && fish.filter(other => other.excursion).length < 2) {
          const extension = 180 + 120 * swimmer.size;
          const edge = (index + Math.floor(time / 40)) % 4;
          swimmer.targetX = edge === 0 ? -extension / width : edge === 1 ? 1 + extension / width : .15 + random() * .7;
          swimmer.targetY = edge === 2 ? -extension / height : edge === 3 ? 1 + extension / height : .15 + random() * .7;
          swimmer.excursion = true;
          swimmer.excursionUntil = time + 12 + Math.hypot((swimmer.targetX - swimmer.x) * width, (swimmer.targetY - swimmer.y) * height) / (swimmer.speed * .65 * Math.min(1, width / 650));
        } else if (distance < 65 || (swimmer.excursion && time > swimmer.excursionUntil)) {
          swimmer.targetX = swimmer.x < .5 ? .7 + random() * .2 : .1 + random() * .2;
          swimmer.targetY = .1 + random() * .8;
          if (swimmer.excursion) { swimmer.excursion = false; swimmer.excursionAt = time + 24 + random() * 22; }
        }
        let dx = (swimmer.targetX - swimmer.x) * width;
        let dy = (swimmer.targetY - swimmer.y) * height;
        const beyond = Math.max(-swimmer.x * width, (swimmer.x - 1) * width, -swimmer.y * height, (swimmer.y - 1) * height);
        const outerLimit = Math.max(440, 380 * swimmer.size);
        if (beyond > outerLimit) {
          swimmer.targetX = .5; swimmer.targetY = .5; swimmer.excursion = false; swimmer.excursionAt = time + 30;
          dx = (.5 - swimmer.x) * width; dy = (.5 - swimmer.y) * height;
        }
        if (flow) { const current = flow(swimmer.x * width, swimmer.y * height, time); dx += current.x * 3; dy += current.y * 3; }
        for (let otherIndex = 0; otherIndex < previous.length; otherIndex++) {
          if (otherIndex === index) continue;
          const other = previous[otherIndex];
          const sx = (swimmer.x - other.x) * width, sy = (swimmer.y - other.y) * height;
          const separation = Math.hypot(sx, sy);
          const space = Math.min(width * .3, 120 + (swimmer.size + other.size) * 55);
          if (separation < space && separation > 0) {
            dx += sx / separation * (space - separation) * 3;
            dy += sy / separation * (space - separation) * 3;
          }
        }
        if (swimmer.alarm > .01 && beyond < outerLimit) {
          let awayX = swimmer.x * width - swimmer.threatX, awayY = swimmer.y * height - swimmer.threatY;
          const awayLength = Math.hypot(awayX, awayY);
          const nearHead = awayLength < 1 + panic * 12;
          if (nearHead) { awayX = Math.cos(swimmer.angle); awayY = Math.sin(swimmer.angle); }
          const blend = Math.min(.95, swimmer.alarm * 1.4 + panic * .7);
          const routeLength = Math.max(1, Math.hypot(dx, dy));
          const length = nearHead ? 1 : awayLength;
          dx = dx / routeLength * (1 - blend) + awayX / length * blend;
          dy = dy / routeLength * (1 - blend) + awayY / length * blend;
        }
        if (avoid) {
          const padding = 70 + swimmer.size * 45;
          const x = swimmer.x * width, y = swimmer.y * height;
          const aheadX = x + Math.cos(swimmer.angle) * 100;
          const aheadY = y + Math.sin(swimmer.angle) * 100;
          if (aheadX > avoid.left - padding && aheadX < avoid.right + padding && aheadY > avoid.top - padding && aheadY < avoid.bottom + padding) {
            const exits = [
              { distance: x - avoid.left + padding, x: -1, y: 0 },
              { distance: avoid.right + padding - x, x: 1, y: 0 },
              { distance: y - avoid.top + padding, x: 0, y: -1 },
              { distance: avoid.bottom + padding - y, x: 0, y: 1 },
            ];
            const exit = exits.reduce((a, b) => a.distance < b.distance ? a : b);
            const length = Math.max(1, Math.hypot(dx, dy));
            dx = dx / length * .15 + exit.x * .85;
            dy = dy / length * .15 + exit.y * .85;
            swimmer.alarm = Math.max(swimmer.alarm, .55);
          }
        }
        const desired = Math.atan2(dy, dx) + Math.sin(time * .4 + index * 3) * .08;
        const difference = Math.atan2(Math.sin(desired - swimmer.angle), Math.cos(desired - swimmer.angle));
        const radius = Math.max(68, swimmer.size * Math.max(.7, Math.min(width / 1250, 1.15)) * 115);
        const viewportSpeed = Math.min(1, width / 650);
        const cruiseTurn = Math.min(.75, swimmer.velocity * viewportSpeed / radius) * (1 + swimmer.alarm * 2);
        const agility = Math.min(1.5 + panic * 4, cruiseTurn + panic * 4.5);
        const desiredTurn = Math.max(-agility, Math.min(agility, difference * (1.2 + panic * 4.5)));
        swimmer.turn += (desiredTurn - swimmer.turn) * Math.min(1, dt * (2.5 + panic * 8));
        swimmer.angle += swimmer.turn * dt;
        const relativeSize = swimmer.size / (small ? .5 : 1);
        const descending = Math.max(0, Math.sin(swimmer.angle));
        const descentBoost = 1 + Math.max(0, 1 - relativeSize) * descending * .6;
        const cruise = .8 + .2 * Math.sin(time * (.35 + index * .07) + index * 2);
        const surge = swimmer.arriveAt === undefined ? 0 : Math.max(0, 1 - (time - swimmer.arriveAt) / ARRIVAL_SECONDS);
        const escape = beyond < outerLimit ? panic * Math.max(0, Math.cos(difference)) : 0;
        const desiredSpeed = swimmer.speed * cruise * descentBoost * (1 + swimmer.alarm * .9)
          * (1 + Math.max(surge * surge * ARRIVAL_SURGE, escape * 2.8));
        swimmer.velocity += (desiredSpeed - swimmer.velocity) * Math.min(1, dt * (1.5 + panic * 6));
        const speed = swimmer.velocity * viewportSpeed;
        swimmer.phase += dt * (2.4 + Math.min(swimmer.velocity, swimmer.speed * 1.25) / 22) * (1 + panic * .1);
        swimForward(swimmer, speed * dt, width, height);
      });
    },
  };
}
