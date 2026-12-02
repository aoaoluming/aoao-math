import fs from "node:fs";
for (const f of ["index.html", "style.css", "src", "assets"]) {
  if (!fs.existsSync(f)) throw Error("Missing " + f);
  fs.mkdirSync("dist", { recursive: true });
  fs.cpSync(f, "dist/" + f, { recursive: true });
}
console.log("Static build ready: dist/");
