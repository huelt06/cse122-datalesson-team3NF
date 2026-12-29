(() => {
  const $ = (id) => document.getElementById(id);
  // Tính hướng nhìn trong hệ tọa độ của khuôn mặt đang bay và nghiêng.
  const face = document.querySelector("#db-mascot .face");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let pointer = null,
    frame = 0;
  function updateGaze() {
    frame = 0;
    const matrix = face.getScreenCTM();
    if (!pointer || reduced.matches || !matrix || !matrix.a) {
      face.style.removeProperty("--look-x");
      face.style.removeProperty("--look-y");
      return;
    }
    const point = pointer.matrixTransform(matrix.inverse());
    const dx = point.x - 143,
      dy = point.y - 97;
    const distance = Math.hypot(dx, dy, 68);
    face.style.setProperty("--look-x", (4.5 * dx) / distance + "px");
    face.style.setProperty("--look-y", (3.8 * dy) / distance + "px");
  }
  function scheduleGaze() {
    if (!frame) frame = requestAnimationFrame(updateGaze);
  }
  function restEyes() {
    pointer = null;
    scheduleGaze();
  }
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reduced.matches) return;
    pointer = new DOMPoint(event.clientX, event.clientY);
    scheduleGaze();
  });
  document.documentElement.addEventListener("pointerleave", restEyes);
  window.addEventListener("blur", restEyes);
  reduced.addEventListener("change", restEyes);
  window.addEventListener("scroll", scheduleGaze, { passive: true });
  window.addEventListener("resize", scheduleGaze);

  const menu = $("menu"),
    header = document.querySelector("header");
  function expand(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
    header.classList.toggle("open", open);
  }
  menu.onclick = () => expand(menu.getAttribute("aria-expanded") !== "true");
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("open")) {
      expand(false);
      menu.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!header.contains(e.target) || e.target.closest("a")) expand(false);
  });
  header.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) expand(false);
  });
  matchMedia("(max-width: 900px)").addEventListener("change", () => expand(false));

  $("search-open").addEventListener("click", () => expand(false));
  const quickChat = document.querySelector(".quick-chat");
  new IntersectionObserver(([entry]) => {
    quickChat.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
  }).observe($("db-mascot"));

  const rows = [
    ["Văn A", "CNTT1"],
    ["Thị B", "CNTT1"],
    ["Văn C", "CNTT2"],
    ["Thị D", "CNTT2"],
    ["Văn E", "ANM1"],
  ];
  const source = $("demo-source"),
    result = $("demo-output"),
    paths = $("paths");
  function draw() {
    const { width, height, top } = paths.getBoundingClientRect();
    const mid = height / 2,
      cx = width / 2;
    const gap = document.querySelector(".filter").offsetWidth / 2;
    const center = (row) => row.getBoundingClientRect().top - top + row.offsetHeight / 2;
    const line = (x, y, end, target, color) => {
      const c = (x + end) / 2;
      return `<path class="${color === green ? "pass" : "reject"}" d="M${x} ${y} C${c} ${y} ${c} ${target} ${end} ${target}" stroke="${color}"/>`;
    };
    const green = "#4bb788";
    paths.innerHTML =
      Array.from(source.rows, (row) =>
        line(0, center(row), cx - gap, mid, row.classList.contains("keep") ? green : "#dea2a6"),
      ).join("") +
      Array.from(result.rows, (row) => {
        const y = center(row);
        return (
          line(cx + gap, mid, width - 2, y, green) +
          `<path d="M${width - 7} ${y - 4}l5 4-5 4" stroke="${green}"/>`
        );
      }).join("");
  }
  function filter() {
    const group = $("demo-class").value;
    const matches = rows.filter(([, c]) => c === group);
    const row = ([name, c]) =>
      `<tr class="${c === group ? "keep" : "omit"}"><td>${name}</td><td>${c}</td></tr>`;
    source.innerHTML = rows.map(row).join("");
    result.innerHTML = matches.map(row).join("");
    $("condition").textContent = "'" + group + "'";
    $("matched-count").textContent = `(${matches.length}/${rows.length} dòng)`;
    $("flow-count").textContent = `Giữ ${matches.length} dòng · Loại ${rows.length - matches.length} dòng`;
    $("empty-result").hidden = matches.length !== 0;
    draw();
  }
  function replay() {
    filter();
    if (reduced.matches) return;
    const count = $("matched-count");
    count.getAnimations().forEach((a) => a.cancel());
    count.animate(
      [
        { opacity: 0.2, transform: "translateY(4px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 380, easing: "ease-out" },
    );
    $("sample-query").animate([{ boxShadow: "0 0 0 3px #5287ff70" }, {}], { duration: 650 });
  }
  $("demo-class").onchange = replay;
  $("replay").onclick = replay;
  const copy = $("copy-query");
  let copyTimer;
  copy.onclick = async () => {
    const code = $("sample-query");
    const label = copy.querySelector("span");
    try {
      await navigator.clipboard.writeText(code.innerText.replace(/\s+/g, " ").trim());
      label.textContent = "Đã chép ✓";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = "Sao chép thủ công";
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      label.textContent = "Copy";
    }, 2400);
  };
  const resume = $("resume"),
    defaultLink = resume.href;
  const steps = Array.from(document.querySelectorAll(".roadmap a"), (link) => {
    const badge = document.createElement("span");
    badge.className = "step-status";
    link.querySelector("div").append(badge);
    return { link, badge };
  });
  const sqlUrl = steps[2].link.href;
  const titles = ["Sơ đồ ER", "Chuẩn hóa", "SQL"];
  function progress() {
    const { diagram, norm, solved, next, percent, started, completed, milestones } = Roadmap.progress();
    // Nếu chỉ mới luyện SQL, tiếp tục nhiệm vụ SQL còn thiếu.
    const current = started && next && !norm && !diagram ? 2 : completed.indexOf(false);
    steps[2].link.href = started && next ? sqlUrl + "?challenge=" + next : sqlUrl;
    steps.forEach(({ link, badge }, i) => {
      const active = i === current;
      link.classList.toggle("is-complete", completed[i]);
      if (active) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
      let status = "Chưa bắt đầu";
      if (completed[i]) status = "Đã hoàn thành";
      else if (active) status = started ? "Đang học" : "Bắt đầu tại đây";
      else if (i === 2 && solved.length) status = "Đã làm";
      if (i === 2 && !completed[i] && (active || solved.length)) {
        status += " · " + solved.length + "/" + milestones.length + " bài";
      }
      badge.textContent = status;
    });
    resume.href = started && current >= 0 ? steps[current].link.href : defaultLink;
    $("resume-label").textContent = !started
      ? "Vào góc học tập"
      : current < 0
        ? "Xem kết quả học tập"
        : "Tiếp tục bài " + (current + 1) + " · " + titles[current];
    $("learning-progress").hidden = !started;
    $("completion").value = percent;
    $("completion-label").textContent = "Đã hoàn thành " + percent + "%";
  }
  progress();
  window.addEventListener("pageshow", progress);
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key.startsWith("datalesson.hue.v1.")) progress();
  });
  filter();
  new ResizeObserver(draw).observe(document.querySelector(".pipes"));
})();
