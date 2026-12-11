import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../app/(about)/koi-motion.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { createSchool, koiBend, sampleSpine } = await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`);
const waterSource = await readFile(new URL('../app/(about)/pond-water.ts', import.meta.url), 'utf8');
const waterCompiled = ts.transpileModule(waterSource, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { waterCurrent } = await import(`data:text/javascript;base64,${Buffer.from(waterCompiled.outputText).toString('base64')}`);
const sharkSource = await readFile(new URL('../app/(about)/pond-shark.ts', import.meta.url), 'utf8');
const sharkCompiled = ts.transpileModule(sharkSource, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { createSharkPass } = await import(`data:text/javascript;base64,${Buffer.from(sharkCompiled.outputText).toString('base64')}`);

for (const [width, height] of [[1440, 900], [864, 960], [390, 844]]) {
  test(`fish leave and re-enter the pond smoothly at ${width} × ${height}`, () => {
    const school = createSchool();
    const exited = school.fish.map(() => false), returned = school.fish.map(() => false);
    const bounds = school.fish.map(() => ({ minX: 1, maxX: 0, minY: 1, maxY: 0 }));
    for (let step = 1; step <= 4800; step++) {
      const previous = school.fish.map(fish => ({ ...fish }));
      school.advance(.05, step * .05, width, height, waterCurrent);
      school.fish.forEach((fish, index) => {
        const inside = fish.x >= 0 && fish.x <= 1 && fish.y >= 0 && fish.y <= 1;
        if (!inside) exited[index] = true;
        if (exited[index] && inside) returned[index] = true;
        assert.ok(fish.x > -2 && fish.x < 3 && fish.y > -2 && fish.y < 3, 'fish should stay within the extended pond');
        assert.ok(Math.abs(fish.angle - previous[index].angle) < .04, 'turns should be gradual');
        const dx = (fish.x - previous[index].x) * width;
        const dy = (fish.y - previous[index].y) * height;
        assert.ok(dx * Math.cos(fish.angle) + dy * Math.sin(fish.angle) > 0, 'fish should swim head first');
        bounds[index].minX = Math.min(bounds[index].minX, fish.x);
        bounds[index].maxX = Math.max(bounds[index].maxX, fish.x);
        bounds[index].minY = Math.min(bounds[index].minY, fish.y);
        bounds[index].maxY = Math.max(bounds[index].maxY, fish.y);
      });
    }
    assert.ok(exited.every(Boolean), 'every koi should travel offscreen');
    assert.ok(returned.every(Boolean), 'every koi should swim back into view');
    for (const bound of bounds) {
      assert.ok(bound.maxX - bound.minX > .5, 'each fish should cross more than half the viewport width');
      assert.ok(bound.maxY - bound.minY > .35, 'each fish should explore different pond depths');
    }
  });
}

test('the body follows the curved route already traveled by its head', () => {
  const fish = createSchool().fish[0];
  fish.x = .5; fish.y = .5; fish.angle = 0;
  fish.trail = Array.from({ length: 100 }, (_, index) => {
    const angle = index / 99 * Math.PI / 2;
    return { x: (.5 * 1000 - 100 * Math.sin(angle)) / 1000, y: (.5 * 1000 + 100 * (1 - Math.cos(angle))) / 1000 };
  });
  const head = sampleSpine(fish, 0, 1000, 1000);
  const middle = sampleSpine(fish, 78, 1000, 1000);
  const tail = sampleSpine(fish, 155, 1000, 1000);
  assert.equal(head.angle, 0);
  assert.ok(middle.y > head.y + 20, 'midbody should bend into the route');
  assert.ok(tail.y > middle.y + 60, 'tail should continue along the arc');
  assert.ok(tail.angle < middle.angle - .5, 'the tail should retain its earlier heading');
});

test('both page styles cap the school at four fish and give small fish more speed', () => {
  for (const small of [false, true]) {
    const school = createSchool(small);
    assert.equal(school.fish.length, 4);
    const largest = school.fish.reduce((a, b) => a.size > b.size ? a : b);
    const smallest = school.fish.reduce((a, b) => a.size < b.size ? a : b);
    assert.ok(smallest.speed > largest.speed * 2);
  }
});

test('a small fish gains speed when descending and accelerates smoothly', () => {
  const descending = createSchool();
  const ascending = createSchool();
  const down = descending.fish.at(-1), up = ascending.fish.at(-1);
  const startVelocity = down.velocity;
  for (let step = 1; step <= 20; step++) {
    down.angle = Math.PI / 2; up.angle = -Math.PI / 2;
    down.turn = 0; up.turn = 0;
    const previousVelocity = down.velocity;
    descending.advance(.05, step * .05, 1440, 900);
    ascending.advance(.05, step * .05, 1440, 900);
    assert.ok(Math.abs(down.velocity - previousVelocity) < 3, 'speed should ease between frames');
  }
  assert.ok(down.velocity > up.velocity * 1.2);
  assert.notEqual(down.velocity, startVelocity);
});

test('clicking a fish body builds a bounded escape response that settles naturally', () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const school = createSchool();
    const singleClick = createSchool();
    const fish = school.fish[0], baseline = singleClick.fish[0];
    for (const swimmer of [fish, baseline]) {
      swimmer.x = .5; swimmer.y = .5; swimmer.angle = 0; swimmer.turn = 0;
      swimmer.targetX = .9; swimmer.targetY = .5;
    }
    school.resetTrails(width, height);
    singleClick.resetTrails(width, height);
    school.disturb(-1000, -1000, width, height, 0);
    assert.equal(fish.alarm, 0, 'distant clicks should leave koi alone');
    const size = Math.max(.7, Math.min(width / 1250, 1.15)) * fish.size;
    const body = sampleSpine(fish, 100 * size, width, height);
    school.disturb(body.x, body.y, width, height, 0);
    singleClick.disturb(body.x, body.y, width, height, 0);
    const once = fish.alarm;
    assert.ok(once > 0, 'the body should react even when the head is far from the click');
    assert.equal(fish.panic, 0, 'one click should keep the usual escape motion');
    for (let step = 1; step <= 45; step++) {
      const time = step / 60;
      school.advance(1 / 60, time, width, height);
      singleClick.advance(1 / 60, time, width, height);
      if (step % 5 === 0 && step <= 15) {
        const point = sampleSpine(fish, 100 * size, width, height);
        const { angle, velocity } = fish;
        school.disturb(point.x, point.y, width, height, time);
        assert.equal(fish.panic, step >= 10 ? 1 : 0, 'the dash should start on the third click');
        assert.ok(fish.alarm > once && fish.alarm <= 1, 'repeated clicks should build a capped response');
        assert.equal(fish.angle, angle, 'clicks should not instantly rotate the fish');
        assert.equal(fish.velocity, velocity, 'clicks should not instantly change speed');
      }
    }
    assert.ok(fish.velocity > baseline.velocity * 3, 'rapid clicks should sustain a much faster dash than a single click');
    assert.ok(fish.phase < baseline.phase * 1.2, 'the tail beat should stay close to its usual pace during a dash');
    assert.ok(Math.hypot(fish.x * width - body.x, fish.y * height - body.y) > 150 * size, 'the fish should put space between itself and the click');
    for (let step = 46; step <= 480; step++) school.advance(1 / 60, step / 60, width, height);
    assert.ok(fish.alarm < .005, 'the fish should calm down after clicking stops');
    assert.ok(fish.panic < .005, 'the panic wiggle should fade away');
  }
});

test('clicks land on the outside of the body and the bent tail', () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const school = createSchool();
    const [fish] = school.fish;
    school.fish.splice(1);
    Object.assign(fish, { x: .6, y: .4, angle: Math.PI / 4, phase: 4 });
    school.resetTrails(width, height);
    const size = Math.max(.7, Math.min(width / 1250, 1.15)) * fish.size;
    for (const [index, [distance, side]] of [[80, 55], [260, -36], [286, -32]].entries()) {
      const point = sampleSpine(fish, distance * size, width, height);
      const offset = (koiBend(Math.max(-165, 108 - distance), fish.phase, fish.alarm, fish.panic) + side) * size;
      const x = point.x - Math.sin(point.angle) * offset;
      const y = point.y + Math.cos(point.angle) * offset;
      school.disturb(x, y, width, height, index * .1);
      assert.equal(fish.rapidClicks, index + 1);
    }
    assert.equal(fish.panic, 1);
  }
});

test('a koi turns away when rapid clicks land in front of it', () => {
  for (const width of [1440, 390]) {
    const height = 900;
    const school = createSchool();
    const [fish] = school.fish;
    school.fish.splice(1);
    Object.assign(fish, { x: .5, y: .5, angle: 0, turn: 0, targetX: .9, targetY: .5 });
    school.resetTrails(width, height);
    const clickX = width / 2 + 28;
    const clickY = height / 2;
    for (const time of [0, .1, .2]) school.disturb(clickX, clickY, width, height, time);
    assert.equal(fish.panic, 1);
    for (let step = 1; step <= 90; step++) school.advance(1 / 60, .2 + step / 60, width, height);
    const awayX = fish.x * width - clickX;
    const awayY = fish.y * height - clickY;
    assert.ok(Math.hypot(awayX, awayY) > 45, 'the koi should move away from the click');
    assert.ok(awayX * Math.cos(fish.angle) + awayY * Math.sin(fish.angle) > 0, 'the koi should be swimming away head first');
  }
});

test('the koi leave ahead of the shark and swim back in from the edges', () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const school = createSchool();
    school.resetTrails(width, height);
    const inView = ({ x, y }) => x >= 0 && x <= width && y >= 0 && y <= height;
    school.scatter(width, height);
    for (let step = 1; step <= 240; step++) school.advance(1 / 60, step / 60, width, height);
    for (const fish of school.fish) {
      const size = Math.max(.7, Math.min(width / 1250, 1.15)) * fish.size;
      assert.ok([0, 100, 200, 300].every(distance => !inView(sampleSpine(fish, distance * size, width, height))));
    }
    school.returnAfterShark(15, width, height);
    assert.ok(school.fish.every(fish => !inView(sampleSpine(fish, 0, width, height))));
    const returned = new Set();
    for (let step = 1; step <= 240; step++) {
      school.advance(1 / 60, 15 + step / 60, width, height);
      for (const fish of school.fish) if (inView(sampleSpine(fish, 0, width, height))) returned.add(fish);
    }
    assert.equal(returned.size, school.fish.length);
  }
});

test('the hammerhead, whale shark and tiger shark share the viewport during each pass', () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (let seed = 1; seed <= 40; seed++) {
      let state = seed * 7919;
      const random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
      const sample = createSharkPass(width, height, random);
      const heads = (age, direction) => sample(age, direction).map(({ kind, nodes: [x, y] }) => ({ kind, x, y }));
      const inView = ({ x, y }) => x > 0 && x < width && y > 0 && y < height;
      let together = 0;
      for (let t = 0; t < sample.crossing; t += .5) {
        const forward = heads(t, 1), reverse = heads(t, -1);
        if (forward.length === 3 && forward.every(inView)) together += .5;
        for (const [index, shark] of forward.entries()) {
          assert.equal(reverse[index].kind, shark.kind);
          assert.equal(reverse[index].y, shark.y);
          assert.ok(Math.abs(reverse[index].x + shark.x - width) < .001);
        }
      }
      assert.ok(together >= 6, `all three sharks should share the pond for a while (seed ${seed})`);
      for (const shark of sample(0.01, 1)) assert.ok(!inView({ x: shark.nodes[0], y: shark.nodes[1] }), 'sharks should swim in from off screen');
      assert.ok(sample.crossing > 22, 'a pass should last longer than it used to');
      assert.deepEqual(heads(sample.crossing + .001, 1), []);
    }
  }
});

test('shark passes take different routes', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    let state = seed * 104729;
    const random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
    const sample = createSharkPass(1440, 900, random);
    seen.add(sample(8, 1).map(({ nodes: [x, y] }) => `${Math.round(x / 80)},${Math.round(y / 80)}`).join(' '));
  }
  assert.ok(seen.size >= 8, 'routes should vary from one pass to the next');
});

test('a koi inside the hero text area swims out on desktop and mobile', () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const school = createSchool();
    school.fish.splice(1);
    const fish = school.fish[0];
    const avoid = { left: 24, right: width * .7, top: 150, bottom: 600 };
    fish.x = (avoid.right - 20) / width;
    fish.y = 375 / height;
    fish.angle = Math.PI;
    fish.excursionAt = 100;
    school.resetTrails(width, height);
    for (let step = 1; step <= 720; step++) school.advance(1 / 60, step / 60, width, height, undefined, avoid);
    const x = fish.x * width, y = fish.y * height;
    assert.ok(x < avoid.left || x > avoid.right || y < avoid.top || y > avoid.bottom, 'fish should leave the text area within twelve seconds even when initially facing inward');
  }
});
