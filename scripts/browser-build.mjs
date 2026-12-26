// Produce a single menu and independently cacheable play modules. Only the
// menu's static dependency graph is preloaded. Keep all links relative so
// the same output also works under a subdirectory on a static server.
import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { shelfData } from "../src/shelf-data.js";
const root = fileURLToPath(new URL("../", import.meta.url));
const dir = "src/packs";
const assetName = (file) => basename(file).toLowerCase();

const defaults = {
  absWorkingDir: root,
  outdir: dir,
  bundle: true,
  format: "esm",
  write: false,
  target: ["safari15", "chrome100"],
  charset: "utf8",
  legalComments: "none",
};
// esbuild splits shared code by the sets of games that use it. On a high
// latency link that can turn the menu into many tiny requests. Link just its
// mandatory dependencies into one library. Re-export references rather than
// copying code so that the menu, audio controls and first game share state.
async function combineMenu({ metafile: { outputs }, outputFiles }) {
  const entry = Object.keys(outputs).find(
    (f) => outputs[f].entryPoint === "src/app.js",
  );
  const shared = new Map();
  function walk(file) {
    for (const link of outputs[file].imports) {
      if (link.kind !== "import-statement" || shared.has(link.path)) continue;
      shared.set(
        link.path,
        outputs[link.path].exports.map((name) => [
          name,
          "part" + shared.size + "_" + name,
        ]),
      );
      walk(link.path);
    }
  }
  walk(entry);
  const exportsByName = new Map(
    [...shared].map(([path, x]) => [basename(path), x]),
  );
  const files = new Map(outputFiles.map((f) => [basename(f.path), f.text]));
  const inputs = { library: "library" };
  for (const name of files.keys()) {
    if (exportsByName.has(name)) continue;
    const label = assetName(name).slice(0, -3);
    if (Object.hasOwn(inputs, label)) throw Error("Duplicate asset " + label);
    inputs[label] = name;
  }
  function bridge(name, bindings, reverse) {
    const names = bindings.map(([key, alias]) =>
      reverse ? alias + " as " + key : key + " as " + alias,
    );
    return names.length
      ? `export {${names.join(",")}} from "./${name}";`
      : `import "./${name}";`;
  }
  const library = [...exportsByName]
    .map(([name, keys]) => bridge(name, keys, false))
    .join("\n");
  const linked = await build({
    ...defaults,
    minify: true,
    entryPoints: inputs,
    plugins: [
      {
        name: "menu-library",
        setup(build) {
          build.onResolve({ filter: /.*/ }, ({ kind, path, namespace }) => {
            if (kind === "entry-point")
              return { path, namespace: path === "library" ? "core" : "scene" };
            const name = basename(path);
            if (namespace === "core" && exportsByName.has(name))
              return { path: name, namespace: "core" };
            if (exportsByName.has(name)) {
              if (kind !== "import-statement")
                throw Error("Unexpected lazy reference to " + name);
              return { path: name, namespace: "bridge" };
            }
            if (name !== "library.js" && !files.has(name))
              throw Error("Unknown browser asset " + name);
            return { external: true, path: "./" + assetName(name) };
          });
          build.onLoad({ filter: /.*/ }, ({ path, namespace }) => ({
            contents:
              path === "library"
                ? library
                : namespace === "bridge"
                  ? bridge("library.js", exportsByName.get(path), true)
                  : files.get(path),
            loader: "js",
          }));
        },
      },
    ],
  });
  return { entry: assetName(entry), files: linked.outputFiles };
}
export async function browserBuild() {
  const split = await build({
    ...defaults,
    entryPoints: ["src/app.js"],
    splitting: true,
    metafile: true,
    entryNames: "[name]-[hash]",
    chunkNames: "[name]-[hash]",
    plugins: [
      {
        name: "menu-data",
        setup(build) {
          // The catalog is derived from the question banks at build time. The
          // actual generators are reachable only through their game imports.
          build.onLoad({ filter: /[\\/]shelf-data\.js$/ }, () => ({
            contents: "export const shelfData=" + JSON.stringify(shelfData),
            loader: "js",
          }));
        },
      },
    ],
  });

  const { files, entry } = await combineMenu(split);
  // Version the whole linked graph, including shared export names. Never
  // invalidate a live tab by reusing a library URL for different code.
  const hash = createHash("sha256");
  for (const f of files) hash.update(assetName(f.path)).update(f.contents);
  const version = hash.digest("hex").slice(0, 16);
  const prefix = "/" + dir + "/" + version + "/";
  const assets = new Map(
    files.map((f) => [prefix + assetName(f.path), Buffer.from(f.contents)]),
  );
  const link = `<link rel="modulepreload" href=".${prefix}library.js" />`;
  const html = (await readFile(join(root, "index.html"), "utf8"))
    .replace("</head>", "  " + link + "\n  </head>")
    .replace('src="./src/app.js"', `src=".${prefix}${entry}"`);
  if (
    !html.includes("." + prefix + entry) ||
    !assets.has(prefix + entry) ||
    !assets.has(prefix + "library.js")
  )
    throw Error("Missing game entry point");
  assets.set("/index.html", Buffer.from(html));
  return assets;
}
export async function writeBrowserBuild(folder) {
  const assets = await browserBuild();
  for (const path of new Set(Array.from(assets.keys(), dirname)))
    await mkdir(join(folder, path), { recursive: true });
  for (const [name, body] of assets) await writeFile(join(folder, name), body);
  return assets.size - 1;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(
    "Browser modules:",
    await writeBrowserBuild(process.argv[2] || "dist"),
  );
}
