import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/model.js";
test("a rejected IndexedDB transaction blocks already queued background snapshots", async (t) => {
  const { openStore, write } = await import("../src/store.js?queue-test");
  let writes = 0,
    abort;
  const db = {
    transaction(_name, mode) {
      return {
        objectStore() {
          return {
            get() {
              const req = { result: initial() };
              queueMicrotask(() => req.onsuccess());
              return req;
            },
            put() {
              writes++;
            },
          };
        },
        set onabort(cb) {
          if (mode === "readwrite") abort = cb;
        },
      };
    },
  };
  const original = globalThis.indexedDB;
  t.after(() => {
    globalThis.indexedDB = original;
  });
  globalThis.indexedDB = {
    open() {
      const req = { result: db };
      queueMicrotask(() => req.onsuccess());
      return req;
    },
  };
  const s = await openStore();
  const answers = Promise.allSettled([write(s), write(s), write(s)]);
  await Promise.resolve();
  abort();
  assert.deepEqual(
    (await answers).map((v) => v.status),
    Array(3).fill("rejected"),
  );
  await assert.rejects(write(s));
  assert.equal(writes, 1);
});
