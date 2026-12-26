import { bindTap } from "./direct-drag.js";
import { actionArt } from "./interaction-art.js";

// The initiating view stays intact, including a party confirmation. Returning
// or hiding the page invalidates the request, even if the import finishes later.
export async function openActivity(load) {
  const panel = document.createElement("div");
  panel.className = "activity-wait";
  panel.setAttribute("data-play-surface", "");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.innerHTML = `<section><i aria-hidden="true">☾</i><p role="status">月团团正在准备…</p><div>
  <button data-wait-back aria-label="返回">${actionArt("home")}</button>
  <button data-wait-reload hidden>重新打开</button></div></section>`;
  const prior = document.activeElement;
  let abort;
  const stopped = new Promise((resolve) => {
    abort = () => resolve(null);
  });
  function visibility() {
    if (document.hidden) abort();
  }
  const back = panel.querySelector("[data-wait-back]");
  const reload = panel.querySelector("[data-wait-reload]");
  bindTap(back, abort, { requireInside: true });
  bindTap(reload, () => location.reload(), { requireInside: true });
  const onKey = (e) => {
    if (e.key === "Escape") abort();
  };
  document.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", abort);
  window.addEventListener("aoao-storage-failed", abort);
  document.body.append(panel);
  const under = [...document.querySelectorAll("#app, body > .overlay")].filter(
    (el) => !el.inert,
  );
  const show = () => {
    under.forEach((el) => {
      el.inert = true;
    });
    panel.classList.add("visible");
    back.focus({ preventScroll: true });
  };
  // Fast responses don't flash a full-screen dialog.
  const soon = setTimeout(show, 320);
  let timeout;
  try {
    const limit = new Promise((_, reject) => {
      timeout = setTimeout(() => reject(Error("Activity timed out")), 18000);
    });
    return await Promise.race([load(), stopped, limit]);
  } catch (error) {
    // Browsers can remember an unsuccessful module import for this document.
    // Refresh only on an explicit tap, never discard a child's local state here.
    console.warn("Could not open activity", error);
    clearTimeout(soon);
    show();
    panel.classList.add("load-error");
    panel.querySelector("p").textContent = "暂时打不开，检查网络后再试试。";
    reload.hidden = false;
    return await stopped;
  } finally {
    clearTimeout(soon);
    clearTimeout(timeout);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", abort);
    window.removeEventListener("aoao-storage-failed", abort);
    panel.remove();
    if (panel.classList.contains("visible"))
      under.forEach((el) => {
        el.inert = false;
      });
    if (prior?.isConnected && prior !== document.body)
      prior.focus?.({ preventScroll: true });
  }
}
