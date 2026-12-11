export const SHARK_LEAD_IN = 4;
export const SHARK_NODES = 20;
export type SharkKind = "greathammer" | "whale" | "tiger";

export interface SharkPose {
  id: number;
  kind: SharkKind;
  length: number;
  nodes: Float32Array;
  speed: number;
  phase: number;
  turn: number;
  depth: number;
}

type Point = readonly [number, number];

const SHARKS = [
  { kind: "greathammer", size: 1, depth: 1, pace: 1.05 },
  { kind: "tiger", size: .74, depth: .78, pace: 1 },
  { kind: "whale", size: .92, depth: .89, pace: .85 },
] satisfies { kind: SharkKind; size: number; depth: number; pace: number }[];

/** Paths through the pond as fractions of the viewport. Each starts and ends off screen; each pass gives every shark a different one. */
const SHARK_ROUTES: Point[][] = [
  // a wide loop through the middle before leaving on the far side
  [[-.12, .72], [.22, .78], [.52, .68], [.7, .46], [.6, .24], [.38, .22], [.3, .4], [.46, .58], [.78, .62], [1.12, .5]],
  // a slow S down the pond
  [[-.12, .18], [.2, .26], [.34, .52], [.52, .74], [.74, .62], [.8, .36], [.94, .22], [1.12, .3]],
  // circles the middle and drops out the bottom
  [[.32, -.12], [.26, .2], [.34, .5], [.58, .62], [.8, .46], [.76, .2], [.56, .14], [.44, .34], [.5, .68], [.4, 1.12]],
  // patrols the bottom edge, rises and crosses the top
  [[1.12, .84], [.72, .86], [.32, .8], [.12, .56], [.2, .28], [.48, .16], [.8, .2], [1.12, .12]],
  // swims in, turns back on itself and leaves where it came from
  [[-.12, .16], [.28, .28], [.58, .42], [.76, .6], [.64, .8], [.36, .78], [.12, .64], [-.12, .58]],
  // a figure of eight from bottom to top
  [[.5, 1.12], [.44, .8], [.24, .62], [.2, .4], [.36, .3], [.6, .5], [.8, .66], [.86, .4], [.7, .2], [.56, -.12]],
  // drifts along the top, dips through the centre and curls away to the right
  [[-.12, .34], [.16, .2], [.42, .16], [.6, .3], [.56, .54], [.4, .7], [.5, .86], [.78, .82], [.92, .6], [1.12, .48]],
];

function curve(a: number, b: number, c: number, d: number, t: number) {
  return b + .5 * t * ((c - a) + t * ((2 * a - 5 * b + 4 * c - d) + t * (3 * b - a - 3 * c + d)));
}

function buildTrail(points: Point[], length: number) {
  const [endX, endY] = points[points.length - 1];
  const [previousX, previousY] = points[points.length - 2];
  const dx = endX - previousX, dy = endY - previousY;
  const extension = length * 1.35 / Math.hypot(dx, dy);
  const waypoints: Point[] = [...points, [endX + dx * extension, endY + dy * extension]];
  const samples = [{ x: waypoints[0][0], y: waypoints[0][1], distance: 0 }];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[Math.max(0, i - 1)], b = waypoints[i], c = waypoints[i + 1];
    const d = waypoints[Math.min(waypoints.length - 1, i + 2)];
    for (let j = 1; j <= 20; j++) {
      const t = j / 20;
      const x = curve(a[0], b[0], c[0], d[0], t);
      const y = curve(a[1], b[1], c[1], d[1], t);
      const last = samples[samples.length - 1];
      samples.push({ x, y, distance: last.distance + Math.hypot(x - last.x, y - last.y) });
    }
  }
  return samples;
}

function sampleTrail(trail: ReturnType<typeof buildTrail>, distance: number) {
  let lo = 0, hi = trail.length - 1;
  while (hi - lo > 1) {
    const middle = (lo + hi) >> 1;
    if (trail[middle].distance < distance) lo = middle;
    else hi = middle;
  }
  const start = trail[lo], end = trail[hi];
  const fraction = (distance - start.distance) / (end.distance - start.distance);
  return {
    x: start.x + (end.x - start.x) * fraction,
    y: start.y + (end.y - start.y) * fraction,
    heading: Math.atan2(end.y - start.y, end.x - start.x),
  };
}

export function createSharkPass(width: number, height: number, random = Math.random) {
  const length = Math.max(156, Math.min(445, Math.min(width, height) * .46));
  const cruise = .08 * Math.hypot(width, height);
  const routes = SHARK_ROUTES.map((_, index) => index);
  for (let i = routes.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [routes[i], routes[j]] = [routes[j], routes[i]];
  }
  const roster = SHARKS.map((kind, index) => {
    const flipX = random() < .5, flipY = random() < .5;
    const points = SHARK_ROUTES[routes[index]].map(([x, y]): Point => [(flipX ? 1 - x : x) * width, (flipY ? 1 - y : y) * height]);
    const sharkLength = length * kind.size;
    const trail = buildTrail(points, sharkLength);
    const speed = cruise * kind.pace;
    const route = { delay: index * 1.1 + random() * 1.2, duration: trail[trail.length - 1].distance / speed };
    const shark: SharkPose = {
      id: index + 1, kind: kind.kind, length: sharkLength,
      depth: kind.depth, nodes: new Float32Array(SHARK_NODES * 2),
      speed, phase: 0, turn: 0,
    };
    return { route, trail, shark };
  });
  const crossing = Math.max(...roster.map(({ route }) => route.delay + route.duration));
  const swimming: SharkPose[] = [];
  const sample = (age: number, direction: 1 | -1) => {
    swimming.length = 0;
    for (const { route, trail, shark } of roster) {
      const elapsed = age - route.delay;
      if (elapsed < 0 || elapsed >= route.duration) continue;
      const position = elapsed * shark.speed;
      const before = sampleTrail(trail, position - 24);
      const after = sampleTrail(trail, position + 24);
      const bend = after.heading - before.heading;
      shark.turn = direction * Math.atan2(Math.sin(bend), Math.cos(bend)) * shark.speed / 48;
      shark.phase = elapsed * (2.3 + Math.min(160, shark.speed) / 95) + shark.id * 1.7;
      for (let node = 0; node < SHARK_NODES; node++) {
        const distance = position - node * shark.length / (SHARK_NODES - 1);
        const { x, y } = sampleTrail(trail, distance);
        shark.nodes[node * 2] = direction === 1 ? x : width - x;
        shark.nodes[node * 2 + 1] = y;
      }
      swimming.push(shark);
    }
    return swimming;
  };
  return Object.assign(sample, { crossing });
}
