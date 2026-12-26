import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  await p.goto(new URL("./Island.html", import.meta.url).href);
  const click = (name) => p.click('[title="' + name + '"]', { timeout: 6000 });
  await p.screenshot({ path: "Island.png" });
  await click("暂停");
  const dl = p.waitForEvent("download");
  await p.evaluate(() => window.exportIsland());
  await (await dl).saveAs("Island.glb");
  await click("播放");
  for (let a of ["自动旋转", "放大", "缩小", "复位", "黄昏", "星空"])
    await click(a);
  await p.screenshot({ path: "Night.png" });
  await p.setViewportSize({ width: 390, height: 844 });
  await click("下雨");
  await p.screenshot({ path: "Mobile.png" });
  if (errors.length) throw errors[0];
} finally {
  await b.close();
}
