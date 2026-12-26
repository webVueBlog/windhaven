import * as T from "three";
let seed = 87;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const { sin, cos, PI } = Math,
  tau = PI * 2,
  pick = (a) => a[Math.floor(rnd() * a.length)];
export const island = new T.Group(),
  sky = new T.Group(),
  motion = [];
const mats = new Map(),
  cube = new T.BoxGeometry(),
  gem = new T.DodecahedronGeometry(1),
  pebble = new T.IcosahedronGeometry(1);
function add(p, o, x, y, z) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, x, y, z, name = "") {
  let g = add(p, new T.Group(), x, y, z);
  g.name = name;
  return g;
}
function mesh(p, geo, c, x, y, z) {
  if (!mats.has(c))
    mats.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        flatShading: true,
        side: T.DoubleSide,
      }),
    );
  const m = add(p, new T.Mesh(geo, mats.get(c)), x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function shape(p, g, c, x, y, z, w, h = w, d = w) {
  let m = mesh(p, g, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const box = (p, ...a) => shape(p, cube, ...a),
  ball = (p, ...a) => shape(p, gem, ...a);
const cyl = (p, c, x, y, z, a, b, h, n = 12) =>
  mesh(p, new T.CylinderGeometry(a, b, h, n), c, x, y, z);
const wood = 0x80412c,
  trim = 0x522c26,
  cream = 0xffefc9,
  red = 0xd84924,
  white = 0xfffbeb,
  water = 0x32c6e3,
  glass = 0xffb244;
export const windows = [];
function windowPane(p, x, y, z, w, h) {
  box(p, trim, x, y, z, w + 0.09, h + 0.1, 0.08);
  windows.push(box(p, glass, x, y, z + 0.04, w, h, 0.04));
  box(p, wood, x, y, z + 0.07, 0.035, h, 0.04);
  box(p, wood, x, y, z + 0.07, w, 0.035, 0.04);
  box(p, wood, x, y - h / 2 - 0.045, z + 0.06, w + 0.16, 0.07, 0.16);
}
// Irregular concentric rings share edges between the turf and the cliff.
function land(p) {
  let prev;
  const radii = Array.from({ length: 32 }, () => 4.85 + rnd() * 0.35);
  for (const [y, r, palette] of [
    [0, 1, [0x99c945]],
    [-0.27, 1.01, [0x82b437, 0x78ab32]],
    [-0.58, 0.99, [0x996440, 0xb47445]],
    [-1.42, 0.92, [0x795455, 0x946757, 0x745458]],
    [-2.35, 0.68, [0x57485b, 0x685364, 0x785961]],
    [-3.1, 0.39, [0x50455b, 0x60475a]],
    [-3.9, 0, [0x474057]],
  ]) {
    const ring = radii.map((v, i) => {
      let a = (tau * i) / 32,
        d = v * r * (y < -0.5 ? 0.91 + 0.18 * rnd() : 1);
      return [
        d * cos(a),
        y + (y < -0.5 && r ? rnd() * 0.62 - 0.31 : 0),
        d * sin(a),
      ];
    });
    if (!prev) prev = ring.map(() => [0, 0, 0]);
    const bins = new Map();
    ring.forEach((v, i) => {
      let j = (i + 1) % 32,
        c = pick(palette);
      if (!bins.has(c)) bins.set(c, []);
      bins
        .get(c)
        .push(...prev[i], ...prev[j], ...v, ...prev[j], ...ring[j], ...v);
    });
    for (const [c, a] of bins) {
      let geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(a, 3));
      geo.computeVertexNormals();
      mesh(p, geo, c, 0, 0, 0);
    }
    prev = ring;
  }
}
land(island);
function tree(p, x, z, s, leaf = false) {
  let t = group(p, x, 0, z, "Tree");
  t.scale.setScalar(s);
  cyl(t, wood, 0, 0.43, 0, 0.08, 0.13, 0.86, 7);
  if (leaf) {
    const colors =
      rnd() < 0.45
        ? [0xffad27, 0xffca32, 0xf68a29]
        : [0x77b82b, 0x9ac932, 0x5ca834];
    for (let i = 0; i < 4; i++)
      ball(
        t,
        colors[i % 3],
        0.34 * sin(i * 2),
        i === 3 ? 1.59 : 1.1,
        0.28 * cos(i * 2),
        0.55,
        0.64,
        0.54,
      );
  } else {
    let colors = pick([
      [0x136650, 0x1e8860, 0x42a658],
      [0x19574c, 0x207559, 0x349567],
    ]);
    colors.forEach((c, i) =>
      cyl(t, c, 0, 0.91 + i * 0.46, 0, 0, 0.66 - 0.11 * i, 1.12, 8),
    );
  }
  motion.push((time) => (t.rotation.z = 0.024 * sin(time * 1.5 + x + z)));
}
for (const a of [
  [-4, 0, 0.91],
  [-3.6, -1.8, 1.2],
  [-2.7, -2.7, 0.86],
  [-1.65, -3.5, 1.27],
  [-0.1, -3.9, 0.83],
  [0.85, -3.4, 1.12],
  [2, -3, 1.34],
  [3.3, -2.15, 0.96],
  [3.8, -0.88, 1.07],
  [4, 0.5, 0.8, 1],
  [3.4, 1.7, 0.72],
  [2.87, 2.88, 0.54],
  [-3.88, 1.62, 0.79, 1],
  [-3, 2.92, 0.54],
  [-2.4, 3.44, 0.66],
  [0.25, -1.84, 0.65, 1],
])
  tree(island, ...a);
for (let i = 0; i < 63; i++) {
  let a = i * 2.4,
    x = cos(a),
    z = sin(a);
  if (z > 0.8 && x < -0.04 && x > -0.45) continue;
  let s = 0.21 + rnd() * 0.45;
  ball(
    island,
    pick([0x574758, 0x936b60, 0x73535a]),
    4.38 * x,
    -1.14 - rnd() * 0.52,
    4.38 * z,
    s,
    s * 1.6,
    s,
  );
  if (i % 2 === 0) {
    ball(
      island,
      pick([0x479535, 0x67af31, 0x8fc639]),
      4.68 * x,
      0,
      4.68 * z,
      s,
      s * 0.74,
      s,
    );
    for (let k = 0; k < rnd() * 6; k++)
      ball(
        island,
        0x509336,
        4.99 * x,
        -0.18 - k * 0.23,
        4.99 * z,
        0.18,
        0.26,
        0.18,
      );
  }
}
const river = (z) => -0.55 + 0.54 * sin(z * 0.85);
for (let i = 0; i < 56; i++) {
  let z = -4.8 + i * 0.175,
    x = river(z);
  box(island, water, x, 0.023, z, 1.27, 0.052, 0.22).castShadow = false;
  for (let side of [-1, 1]) {
    let s = 0.07 + rnd() * 0.15;
    ball(
      island,
      pick([0x98b53d, 0xa1c940, 0x9b9883, 0xd1bd8b]),
      x + side * 0.69,
      0.035,
      z,
      s,
      s * 0.76,
      s,
    );
  }
  let ripple = box(
    island,
    0xacffff,
    x + rnd() - 0.5,
    0.054,
    z,
    0.025,
    0.01,
    0.05 + rnd() * 0.2,
  );
  motion.push((t) => (ripple.scale.z = 0.12 + 0.11 * sin(3 * t + i)));
}
const falls = group(island, river(4.83), 0, 4.86, "Waterfall");
for (let i = 0; i < 12; i++) {
  let x = (i - 5.5) * 0.105,
    h = 3.65 + rnd() * 0.55;
  box(
    falls,
    pick([water, 0x65e6f9, 0x26b4df]),
    x,
    -h / 2,
    0,
    0.11,
    h,
    0.32 + rnd() * 0.1,
  );
  ball(falls, 0xeaffff, x, 0.035, 0.1, 0.12, 0.08, 0.14);
  for (let j = 0; j < 3; j++) {
    let drop = box(
      falls,
      j ? 0xaffaff : white,
      x,
      0,
      0.23 + rnd() * 0.16,
      0.035,
      0.12 + rnd() * 0.44,
      0.036,
    );
    motion.push(
      (t) => (drop.position.y = -((t * 3.7 + i * 0.63 + j * 1.36) % 3.95)),
    );
  }
}
for (let i = 0; i < 28; i++)
  ball(
    falls,
    i % 3 ? 0xffffff : 0xcdf7ff,
    rnd() * 2.25 - 1.13,
    -4 + rnd() * 0.35,
    rnd() - 0.5,
    0.2 + rnd() * 0.45,
    0.34,
    0.47,
  );
const bridge = group(island, river(0.95), 0, 0.95, "Bridge");
for (let i = -5; i <= 5; i++) {
  let y = 0.36 - 0.009 * i * i;
  box(
    bridge,
    i % 2 ? 0xac5b2d : 0xc57a3b,
    i * 0.21,
    y,
    0,
    0.2,
    0.12,
    0.96,
  ).rotation.z = -0.085 * i;
  for (let side of [-1, 1]) {
    if (i % 2 === 0)
      box(bridge, wood, i * 0.21, y + 0.18, side * 0.43, 0.095, 0.58, 0.095);
    box(
      bridge,
      wood,
      i * 0.21,
      y + 0.4,
      side * 0.43,
      0.23,
      0.075,
      0.08,
    ).rotation.z = -0.085 * i;
  }
}
const mill = group(island, 1.85, 0, -0.91, "Windmill");
mill.rotation.y = -0.16;
cyl(mill, cream, 0, 1.43, 0, 0.61, 0.94, 2.86, 16);
for (let [y, r] of [
  [0.15, 0.97],
  [1.72, 0.78],
  [2.8, 0.77],
])
  cyl(mill, wood, 0, y, 0, r, r, 0.14, 16);
cyl(mill, red, 0, 3.29, 0, 0.12, 0.93, 1, 16);
ball(mill, 0xffb635, 0, 3.88, 0, 0.13);
for (let i = 0; i < 6; i++) {
  let wall = group(mill, 0, 0, 0);
  wall.rotation.y = (i * PI) / 3;
  if (i === 0) {
    box(wall, wood, 0, 0.52, 0.89, 0.55, 1.02, 0.13);
    ball(wall, 0xffb844, 0.16, 0.48, 0.98, 0.05);
  } else windowPane(wall, 0, 0.93, 0.81, 0.32, 0.47);
  windowPane(wall, 0, 2.16, 0.66, 0.22, 0.32);
}
const rotor = group(mill, 0, 2.63, 1.08, "Sails");
for (let i = 0; i < 4; i++) {
  const arm = group(rotor, 0, 0, 0);
  arm.rotation.z = (i * PI) / 2;
  box(arm, trim, 0, 1.05, 0, 0.1, 2.1, 0.1);
  box(arm, white, 0.225, 1.37, 0, 0.4, 1.35, 0.045);
  box(arm, wood, 0.44, 1.37, 0, 0.05, 1.4, 0.07);
  for (let j = 0; j < 6; j++)
    box(arm, wood, 0.22, 0.7 + j * 0.27, 0.036, 0.46, 0.046, 0.025);
}
ball(rotor, wood, 0, 0, 0, 0.24);
ball(rotor, 0xffb93e, 0, 0, 0.18, 0.115);
motion.push((t) => (rotor.rotation.z = 0.64 - t * 0.36));
const home = group(island, -2.36, 0, -0.44, "Cottage");
home.rotation.y = 0.62;
box(home, cream, 0, 0.63, 0, 1.88, 1.26, 1.58);
box(home, cream, 0, 1.19, 0, 1.32, 1.32, 1.57).rotation.z = PI / 4;
for (let j of [-1, 1]) {
  let roof = group(home, j * 0.56, 1.64, 0);
  roof.rotation.z = (-j * PI) / 4;
  box(roof, trim, 0, 0, 0, 1.64, 0.16, 1.99);
  for (let i = 0; i < 7; i++)
    box(
      roof,
      i % 2 ? red : 0xe35b2d,
      j * (i - 3) * 0.232,
      0.1,
      0,
      0.26,
      0.12,
      2.04,
    ).rotation.z = 0.14 * j;
  let side = group(home, 0, 0, 0);
  side.rotation.y = (j * PI) / 2;
  windowPane(side, 0, 0.7, 0.95, 0.57, 0.51);
  box(home, wood, j * 0.88, 0.58, 0.79, 0.12, 1.16, 0.09);
}
box(home, wood, -0.32, 0.49, 0.81, 0.52, 0.98, 0.11);
ball(home, glass, -0.17, 0.47, 0.88, 0.05);
windowPane(home, 0.42, 0.65, 0.8, 0.47, 0.5);
windowPane(home, 0, 1.44, 0.79, 0.31, 0.3);
box(home, wood, 0.56, 1.98, -0.36, 0.33, 0.92, 0.36);
box(home, trim, 0.56, 2.44, -0.36, 0.41, 0.13, 0.43);
for (let i = 0; i < 6; i++) {
  let puff = ball(home, white, 0, 0, 0, 0.12);
  motion.push((t) => {
    let f = (t * 0.32 + i / 6) % 1;
    puff.position.set(0.56 - f * f, 2.52 + f * 1.3, -0.36);
    puff.scale.setScalar(0.16 * sin(PI * f));
  });
}
for (let i = 0; i < 24; i++) {
  let x = i < 12 ? -1.96 + i * 0.087 : 1 + (i - 12) * 0.12,
    z = i < 12 ? 0.53 + i * 0.05 : 0.94 - (i - 12) * 0.087;
  ball(island, 0xefbd74, x, 0.024, z, 0.33, 0.037, 0.34);
}
for (let [x, z, a] of [
  [0.78, 3.86, 0.28],
  [-3.98, 2.08, 0.36],
  [2.75, 0.61, 0.48],
]) {
  let f = group(island, x, 0, z);
  f.rotation.y = a;
  for (let j = 0; j <= 4; j++)
    box(f, 0xb66a37, j * 0.41, 0.25, 0, 0.11, 0.5, 0.11);
  for (let y of [0.17, 0.36]) box(f, 0xe29750, 0.82, y, 0, 1.72, 0.085, 0.085);
}
for (let [x, z, a] of [
  [1.35, 2.07, 1.9],
  [2.31, 1.68, -0.59],
  [0.62, 3.16, -0.67],
  [-1.7, 2.39, 0.6],
]) {
  let sheep = group(island, x, 0, z, "Sheep");
  sheep.rotation.y = a;
  ball(sheep, white, 0, 0.32, 0, 0.26, 0.24, 0.36);
  ball(sheep, trim, 0, 0.32, 0.31, 0.155, 0.17, 0.16);
  for (let j of [-1, 1]) {
    ball(sheep, trim, j * 0.16, 0.4, 0.3, 0.08, 0.05, 0.05);
    for (let k of [-1, 1])
      box(sheep, trim, j * 0.13, 0.13, k * 0.18, 0.067, 0.26, 0.065);
  }
  motion.push((t) => (sheep.rotation.x = 0.15 + 0.17 * sin(2 * t + x * 9)));
}
for (let i = 0; i < 440; i++) {
  let x = rnd() * 9.4 - 4.7,
    z = rnd() * 9.4 - 4.7;
  if (
    x * x + z * z > 21 ||
    Math.abs(x - river(z)) < 0.83 ||
    (Math.abs(z - 0.86) < 0.43 && Math.abs(x) < 2.5)
  )
    continue;
  let flower = rnd() < 0.42;
  let m = shape(
    island,
    pebble,
    flower
      ? pick([white, 0xffcd24, 0xff7651])
      : pick([0x77b131, 0xb9dd54, 0x639e32]),
    x,
    flower ? 0.103 : 0.038,
    z,
    0.052,
    flower ? 0.06 : 0.115,
    0.052,
  );
  m.rotation.z = rnd() - 0.5;
}
for (let i = 0; i < 15; i++) {
  let a = (tau * i) / 15,
    d = 2.7 + rnd() * 2;
  shape(
    island,
    pebble,
    0x695465,
    d * cos(a),
    -2.45 - rnd() * 1.83,
    d * sin(a),
    0.11,
    0.2,
    0.14,
  );
}
// Surrounding sky
for (let [x, y, z, s] of [
  [-11, -3.9, -6, 0.24],
  [5.4, -3, -9, 0.27],
  [10, -3, 3, 0.15],
  [-7, -4, 5, 0.14],
]) {
  let g = group(sky, x, y, z);
  g.scale.setScalar(s);
  land(g);
  for (let i = -1; i <= 1; i++) tree(g, i * 1.9, 0, i === 0 ? 2 : 1.2);
}
for (let i = 0; i < 19; i++) {
  let a = i * 2.4,
    d = 12 + rnd() * 8,
    x = d * cos(a),
    z = d * sin(a);
  let cloud = group(sky, x, z > 0 ? -10 - rnd() * 5 : rnd() * 8 - 6, z);
  for (let j = -2; j <= 2; j++) {
    let m = ball(
      cloud,
      0xffffff,
      j * 0.87,
      0,
      rnd() * 0.4,
      1.18,
      1.05 - 0.36 * Math.abs(j),
      0.99,
    );
    m.castShadow = false;
  }
  motion.push((t) => (cloud.position.x = x + 1.6 * sin(t * 0.09 + i)));
}
export const balloon = group(sky, -6.68, 2, -1);
for (let i = 0; i < 12; i++) {
  let a = (tau * i) / 12;
  const panel = mesh(
    balloon,
    new T.SphereGeometry(0.86, 3, 10, a, tau / 12),
    i % 2 ? 0xf34521 : cream,
    0,
    0,
    0,
  );
  panel.scale.y = 1.22;
  if (i % 3 === 0)
    box(balloon, wood, 0.17 * cos(a), -1.14, 0.17 * sin(a), 0.026, 0.58, 0.026);
}
cyl(balloon, red, 0, -0.98, 0, 0.4, 0.23, 0.24, 12);
cyl(balloon, wood, 0, -1.48, 0, 0.24, 0.18, 0.29, 8);
motion.push(
  (t) =>
    (balloon.position.y =
      (balloon.position.x > -6 ? 5.2 : 2) + 0.29 * sin(t * 0.64)),
);
for (let i = 0; i < 6; i++) {
  const bird = group(sky, 0, 0, 0);
  for (let side of [-1, 1]) {
    let wing = group(bird, 0, 0, 0);
    shape(wing, pebble, 0x344153, side * 0.16, 0, 0, 0.2, 0.035, 0.09);
    motion.push(
      (t) => (wing.rotation.z = side * (0.26 + 0.52 * sin(t * 5 + i))),
    );
  }
  motion.push((t) => {
    let a = t * 0.17 + i * 0.31 + 0.18;
    bird.position.set(6.6 * cos(a), 3.95 + 0.35 * sin(i * 8 + t), -3 * sin(a));
    bird.rotation.y = a;
  });
}
