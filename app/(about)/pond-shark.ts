export const SHARK_LEAD_IN = 4;
export const SHARK_CROSSING = 18;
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

const SHARK_ROUTES = [
  {
    kind: "tiger", size: .74, depth: .78, delay: .7, duration: 15.4,
    points: [[1.06, .31], [.79, .23], [.58, .25], [.4, .37], [.18, .42], [-.07, .27]],
  },
  {
    kind: "whale", size: .92, depth: .89, delay: 1.55, duration: 16.45,
    points: [[.68, 1.1], [.56, .85], [.57, .57], [.70, .39], [.91, .36], [1.08, .40]],
  },
  {
    kind: "greathammer", size: 1, depth: 1, delay: 0, duration: 17.5,
    points: [[-.07, .77], [.15, .82], [.38, .82], [.64, .72], [.83, .53], [.88, .27], [.83, -.08]],
  },
] satisfies { kind: SharkKind; size: number; depth: number; delay: number; duration: number; points: Point[] }[];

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

export function createSharkPass(width: number, height: number) {
  const length = Math.max(156, Math.min(445, Math.min(width, height) * .46));
  const roster = SHARK_ROUTES.map((route, index) => {
    const sharkLength = length * route.size;
    const trail = buildTrail(route.points.map(([x, y]) => [x * width, y * height]), sharkLength);
    const distance = trail[trail.length - 1].distance;
    const shark: SharkPose = {
      id: index + 1, kind: route.kind, length: sharkLength,
      depth: route.depth, nodes: new Float32Array(SHARK_NODES * 2),
      speed: distance / route.duration, phase: 0, turn: 0,
    };
    return { route, trail, shark };
  });
  const swimming: SharkPose[] = [];
  return (age: number, direction: 1 | -1) => {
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
}
