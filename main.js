import "./style.css";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { island, sky, motion, windows, balloon } from "./world.js";
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 90);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
cam.position.set(7, 11, 21);
const controls = new OrbitControls(cam, renderer.domElement);
Object.assign(controls, {
  enablePan: false,
  minZoom: 0.68,
  maxZoom: 3.6,
  minPolarAngle: 0.32,
  maxPolarAngle: 1.48,
  autoRotateSpeed: 0.65,
});
controls.saveState();
function resize() {
  const aspect = innerWidth / innerHeight,
    h = Math.max(14.35, 12.1 / aspect) / 2;
  balloon.position.x = aspect < 1.1 ? -5.1 : -6.68;
  Object.assign(cam, {
    top: h - 0.64,
    bottom: -h - 0.64,
    left: -h * aspect,
    right: h * aspect,
  });
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight);
}
resize();
window.addEventListener("resize", resize);
const sun = new T.DirectionalLight(),
  ambient = new T.HemisphereLight(0xfffaf2, 0xffd2c6, 1.62);
sun.position.set(-7, 12, 6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -8,
  right: 8,
  top: 8,
  bottom: -8,
  near: 0.5,
  far: 33,
});
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.00025;
scene.add(island, sky, ambient, sun);
const rainGeo = new T.BufferGeometry(),
  rainPos = new Float32Array(650 * 6);
for (let i = 0; i < rainPos.length; i += 6) {
  rainPos[i] = Math.random() * 22 - 11;
  rainPos[i + 1] = Math.random() * 16 - 8;
  rainPos[i + 2] = Math.random() * 14 - 7;
  rainPos[i + 3] = rainPos[i] + 0.05;
  rainPos[i + 4] = rainPos[i + 1] + 0.28;
  rainPos[i + 5] = rainPos[i + 2];
}
rainGeo.setAttribute("position", new T.BufferAttribute(rainPos, 3));
const rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
  }),
);
scene.add(rain);
const starsGeo = new T.BufferGeometry();
starsGeo.setAttribute(
  "position",
  new T.Float32BufferAttribute(
    Array.from({ length: 3600 }, () => Math.random() * 48 - 24),
    3,
  ),
);
const stars = new T.Points(
  starsGeo,
  new T.PointsMaterial({ size: 2, sizeAttenuation: false, fog: false }),
);
scene.add(stars);
const presets = [
  ["#69bff0", "#cff2ff", "#fff6df", 0xffefd3, 2.12, 0xfffaff, 1.58],
  ["#927cc6", "#ffab86", "#ffdf96", 0xff9846, 2.6, 0xfba4b2, 1.25],
  ["#101533", "#30487b", "#697ab1", 0x89acff, 1.5, 0x779cff, 0.84],
  ["#637f9c", "#b1ccdc", "#dae6ef", 0xddeeff, 0.57, 0xc2dbff, 1.55],
];
const icons = {
  晴天: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  黄昏: "M2 17h20M6 21h12M6 17a6 6 0 0 1 12 0M12 8V4M4 9l2 2m12 0 2-2",
  星空: "M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14M17 3v5m-2.5-2.5h5",
  下雨: "M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.6 3.6 0 0 1 18 15M8 17l-1 3m6-4-1 4m6-3-1 3",
  暂停: "M8 5v14M16 5v14",
  播放: "M6 4l13 8-13 8Z",
  自动旋转: "M5 8a10 5 0 1 1-2.5 6M5 4v5h5",
  缩小: "M5 12h14",
  放大: "M5 12h14M12 5v14",
  复位: "M4 9V4m0 5h5M4 9a9 9 0 1 1 0 7",
};
function label(b, name) {
  b.title = name;
  b.setAttribute("aria-label", name);
  b.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[name] +
    '"/></svg>';
}
function button(name, fn, parent = "section") {
  let b = document.createElement("button");
  label(b, name);
  b.onclick = () => fn(b);
  document.querySelector(parent).append(b);
  return b;
}
const modes = ["晴天", "黄昏", "星空", "下雨"].map((name, i) =>
  button(
    name,
    () => {
      modes.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      const [a, b, c, key, power, fill, strength] = presets[i];
      document.body.style.background =
        "linear-gradient(" + a + "," + b + " 65%," + c + ")";
      document.body.style.color = i === 2 ? "white" : "#19445a";
      scene.fog = new T.Fog(b, 28, i === 3 ? 38 : 45);
      sun.color.set(key);
      sun.intensity = power;
      ambient.color.set(fill);
      ambient.intensity = strength;
      ambient.groundColor.set(i === 2 ? 0x654389 : 0xffcfbe);
      windows[0].material.emissive.set(
        i === 2 || i === 1 ? 0xff9b23 : 0x341000,
      );
      stars.visible = i === 2;
      rain.visible = i === 3;
    },
    "nav",
  ),
);
modes[0].click();
let playing = true,
  t = 0,
  last = performance.now();
button("暂停", (b) => {
  playing = !playing;
  label(b, playing ? "暂停" : "播放");
});
const spin = button("自动旋转", (b) => {
  controls.autoRotate = !controls.autoRotate;
  b.setAttribute("aria-pressed", controls.autoRotate);
});
document.querySelector("section").append(document.createElement("i"));
function zoom(f) {
  cam.zoom = T.MathUtils.clamp(
    cam.zoom * f,
    controls.minZoom,
    controls.maxZoom,
  );
  cam.updateProjectionMatrix();
}
button("缩小", () => zoom(1 / 1.23));
button("放大", () => zoom(1.23));
button("复位", () => {
  if (controls.autoRotate) spin.click();
  controls.reset();
});
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.08);
  last = now;
  if (playing) {
    t += dt;
    motion.forEach((f) => f(t));
    if (rain.visible) {
      for (let j = 0; j < rainPos.length; j += 6) {
        rainPos[j + 1] -= dt * 9;
        rainPos[j] -= dt * 1.6;
        if (rainPos[j + 1] < -8) {
          rainPos[j + 1] += 16;
          rainPos[j] = Math.random() * 22 - 11;
        }
        rainPos[j + 3] = rainPos[j] + 0.05;
        rainPos[j + 4] = rainPos[j + 1] + 0.28;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
  }
  controls.update(dt);
  sky.rotation.y = controls.getAzimuthalAngle() - Math.atan2(7, 21);
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
frame(last);
window.exportIsland = async () => {
  const data = await new GLTFExporter().parseAsync(island, { binary: true });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = "Island.glb";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
