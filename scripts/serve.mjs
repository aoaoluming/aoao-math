import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createGameServer } from "../server/http.mjs";
const prod = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || (prod ? 8088 : 4173));
const host = process.env.AOAO_PREVIEW_HOST || (prod ? "0.0.0.0" : "127.0.0.1");
const dir = process.env.AOAO_DATA || (prod ? "/data" : ".local");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const server = createGameServer({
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
