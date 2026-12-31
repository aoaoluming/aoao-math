import "./check-mandarin.mjs";
import fs from "node:fs";
import { writeBrowserBuild } from "./browser-build.mjs";
for (const f of ["index.html", "style.css", "src", "assets"]) {
  if (!fs.existsSync(f)) throw Error("Missing " + f);
  fs.mkdirSync("dist", { recursive: true });
  fs.cpSync(f, "dist/" + f, { recursive: true });
}
const count = await writeBrowserBuild("dist");
console.log("Static build ready: dist/ with", count, "on-demand modules");
