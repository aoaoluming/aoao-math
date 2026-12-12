import { initial, validBackup } from "./model.js";
let db,
  queue = Promise.resolve();
export async function openStore() {
  db = await new Promise((resolve, reject) => {
    const r = indexedDB.open("aoao-math", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("save");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  let s = await read();
  if (!s) {
    s = initial();
    await write(s);
  }
  if (!validBackup(s)) throw Error("存档格式不兼容，请先保留浏览器数据。");
  return s;
}
function read() {
  return new Promise((resolve, reject) => {
    const r = db.transaction("save").objectStore("save").get("main");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export function write(s) {
  const snapshot = structuredClone(s);
  // A rejected write freezes this page, including snapshots already queued
  // by pagehide. Only a new page may reopen the last committed save.
  queue = queue.then(
    () =>
      new Promise((resolve, reject) => {
        const tx = db.transaction("save", "readwrite");
        tx.objectStore("save").put(snapshot, "main");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || Error("存档写入中断"));
      }),
  );
  return queue;
}
