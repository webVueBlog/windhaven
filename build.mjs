import { readFileSync, writeFileSync } from "node:fs";
import { build } from "vite";
const { output } = await build({
  base: "./",
  build: { write: false, modulePreload: false },
});
const code = output.find((o) => o.type === "chunk").code;
const html = readFileSync("index.html", "utf8").replace(
  /<script.*<\/script>/,
  () =>
    "<style>" +
    readFileSync("style.css", "utf8") +
    '</style><script type="module">' +
    code.replaceAll("</script", "<\\/script") +
    "</script>",
);
writeFileSync("Island.html", html);
