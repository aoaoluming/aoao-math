import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createGameServer } from "../server/http.mjs";
const prod = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || (prod ? 8088 : 4173));
const host = process.env.AOAO_PREVIEW_HOST || (prod ? "0.0.0.0" : "127.0.0.1");
const dir = process.env.AOAO_DATA || (prod ? "/data" : ".local");
mkdirSync(dir, { recursive: true, mode: 0o700 });
// The Docker image contains the compiled entry point. In a local checkout
// compile in memory at startup. An installation without development tools
// can still serve the original ES modules, using the same on-demand routes.
let browserAssets;
if (existsSync(new URL("./browser-build.mjs", import.meta.url)))
  try {
    const { browserBuild } = await import("./browser-build.mjs");
    browserAssets = await browserBuild();
  } catch (error) {
    if (
      error.code !== "ERR_MODULE_NOT_FOUND" ||
      !error.message.includes("Cannot find package 'esbuild'")
    )
      throw error;
  }
const server = createGameServer({
  browserAssets,
  database: join(dir, "game.sqlite"),
  dev: !prod,
  lanHost: process.env.AOAO_LAN_HOST,
  setupDigest: process.env.AOAO_SETUP_SHA256,
});
server.listen(port, host, () =>
  console.log("Aoao Math listening on " + host + ":" + server.address().port),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => server.close());
