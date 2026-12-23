// A reduced, static trace of the *current* studio for text-only visual review.
// No page source or stored data. Record real control bounds even if off-screen.
// The rabbit, scenery and small icons use paper cutouts. Include just the new
// clothing contours on the actor, preserving their transforms in this frame.
() => {
  const $ = (s) => document.querySelector(s);
  const box = (e) => e.getBoundingClientRect();
  const round = (v) => Math.round(v);
  const rect = (r, c, a = "", s = 14) =>
    `<rect x="${round(r.left)}" y="${round(r.top)}" width="${round(r.width)}" height="${round(r.height)}" rx="${s}" fill="${c}" ${a}/>`;
  const label = (r, t) =>
    `<text x="${round(r.left + r.width / 2)}" y="${round(r.bottom) - 7}" text-anchor="middle" font-size="15" fill="#644f76">${t.trim().replace(/[<>&]/g, "")}</text>`;
  const circle = (x, y, r, c) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const shape = (e) => {
    const m = e.getScreenCTM();
    const transform = [m.a, m.b, m.c, m.d, m.e, m.f]
      .map((v) => Math.round(v * 100) / 100)
      .join(" ");
    const attrs = [
      "d",
      "cx",
      "cy",
      "r",
      "rx",
      "ry",
      "x",
      "y",
      "width",
      "height",
      "stroke",
      "fill",
      "stroke-width",
      "stroke-dasharray",
    ];
    return `<${e.localName} transform="matrix(${transform})" ${attrs
      .filter((a) => e.hasAttribute(a))
      .map((a) => a + '="' + e.getAttribute(a) + '"')
      .join(" ")}/>`;
  };
  const paper = (svg) => {
    const r = box(svg);
    return rect(r, "#ccabd0", "", 9);
  };
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${innerWidth} ${innerHeight}"><rect width="100%" height="100%" fill="#fff2dc"/>`;
  out += rect(box($(".companion-dress")), "#c6ebef");
  out += rect(
    box($(".dressing-mirror")),
    "#ffe2ed",
    $(".can-fit") ? 'stroke="#55c5aa" stroke-width="5"' : "",
    72,
  );
  out += rect(box($(".studio-rail")), "#e5f5fa");
  const face = $("[data-pose] .bunny-head");
  const center = box(face.querySelector(":scope > path"));
  const f = box($("[data-pose] .bunny-body"));
  out += rect(f, "#fff5dc", 'stroke="#815572"', 44);
  for (const e of face.querySelectorAll(".bunny-ear"))
    out += rect(box(e), "#fff5dc", 'stroke="#815572"', 44);
  out +=
    rect(center, "#fff5dc", 'stroke="#815572"', 68) +
    circle(
      round(center.left + center.width * 0.3),
      round(center.top + center.height * 0.54),
      8,
      "#764358",
    ) +
    circle(
      round(center.right - center.width * 0.3),
      round(center.top + center.height * 0.54),
      8,
      "#764358",
    );
  // Avoid sending duplicates of repeated embroidered motifs. Their silhouettes
  // are retained in the local screenshots for visual comparison.
  for (const e of document.querySelectorAll(
    "[data-pose] [data-wear-item],[data-pose] [data-pet-sleeve]",
  )) {
    const r = box(e);
    if (
      !/chime-deer|starlight/.test(e.dataset.wearItem || "") &&
      !e.hasAttribute("data-pet-sleeve")
    )
      continue;
    const marks = e.querySelectorAll("path,circle,ellipse");
    out += Array.from(marks).slice(0, 9).map(shape).join("");
    if (marks.length > 9)
      out += circle(round(r.right - 12), round(r.bottom - 12), 6, "#ec9972");
  }
  const line = $(".companion-line");
  out += label(box(line), line.innerText);
  for (const b of document.querySelectorAll(
    "button,.fitting-sample,.fitting-demo",
  )) {
    const r = box(b);
    if (
      !r.width ||
      !r.height ||
      b.matches("[data-pose]") ||
      getComputedStyle(b).visibility === "hidden" ||
      Number(getComputedStyle(b).opacity) < 0.3
    )
      continue;
    const current = b.matches("[aria-pressed=true]");
    const c = b.matches("[data-studio]")
      ? "#f6c9c9"
      : b.matches("[data-find-piece],[data-trial-slot][aria-pressed=true]")
        ? "#fff4c7"
        : b.matches("[data-take-off]")
          ? "#ffe5e5"
          : current
            ? "#b1eece"
            : b.disabled
              ? "#ddd"
              : "#fffaf6";
    out += rect(
      r,
      c,
      `stroke="${b.matches("[data-studio]") ? "#c0899d" : b.matches("[data-find-piece],[data-trial-slot][aria-pressed=true]") ? "#e8b05a" : current ? "#368376" : "#cda0b1"}" stroke-width="${current ? 3 : 1}"`,
    );
    const icon = b.querySelector(":scope > svg");
    if (icon) {
      if (b.matches("[data-back-one],[data-take-off],.fitting-demo"))
        out += Array.from(icon.querySelectorAll("path")).map(shape).join("");
      else if (icon.querySelector("svg"))
        out += Array.from(icon.querySelectorAll(":scope>svg"))
          .map(paper)
          .join("");
      else out += paper(icon);
    }
    if (b.innerText.trim()) out += label(r, b.innerText);
    else if (b.getAttribute("aria-label"))
      out += label(r, b.getAttribute("aria-label"));
  }
  return out + "</svg>";
};
