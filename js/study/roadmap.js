// Cùng tiêu chí hoàn thành cho trang chủ và các trang thực hành.
const Roadmap = (() => {
  const prefix = "datalesson.hue.v1.";
  const celebrated = prefix + "quest.celebrated";
  const milestones = ["ch-where-cntt1", "ch-join-score", "ch-group-class"];
  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(prefix + key));
    } catch {
      return null;
    }
  }
  function progress() {
    const diagram = read("quest.erd");
    const er = Boolean(diagram?.tables?.length >= 2 && diagram?.edges?.length);
    const norm = read("quest.norm") === true;
    const ids = read("datalesson_sql_progress_v1")?.solvedIds;
    const solved = milestones.filter((id) => Array.isArray(ids) && ids.includes(id));
    const next = milestones.find((id) => !solved.includes(id));
    const percent = Math.round((100 * (Number(er) + Number(norm) + solved.length)) / (2 + milestones.length));
    const started = percent > 0 || diagram || read("datalesson_sql_history_v1")?.length;
    return { diagram, norm, solved, next, percent, started, completed: [er, norm, !next], milestones };
  }

  function confetti() {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const canvas = document.createElement("canvas");
    canvas.className = "quest-confetti";
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scale = Math.min(devicePixelRatio, 2);
    const width = innerWidth,
      height = innerHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    document.body.append(canvas);
    const colors = ["#3478ff", "#ffbd38", "#27c995", "#fa6798", "#a579ff", "#28c7ed"];
    const pieces = Array.from({ length: width < 600 ? 76 : 140 }, (_, i) => ({
      side: i % 2,
      speed: 0.14 + Math.random() * 0.65,
      lift: 0.88 + Math.random() * 0.64,
      spin: 4 + Math.random() * 10,
      delay: Math.random() * 0.32,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const start = performance.now();
    function draw(now) {
      const elapsed = (now - start) / 1000;
      if (elapsed > 3.3 || motion.matches || !canvas.isConnected) {
        canvas.remove();
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        const t = elapsed - piece.delay;
        if (t < 0) continue;
        const distance = width * piece.speed * (1 - Math.exp(-1.5 * t));
        const x = (piece.side ? width - distance : distance) + 10 * Math.sin(t * piece.spin);
        const y = height * (0.72 - piece.lift * t + 0.6 * t * t);
        if (y > height + 10) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * piece.spin);
        ctx.scale(1, Math.cos(piece.spin * t * 0.7));
        ctx.fillStyle = piece.color;
        ctx.fillRect(-4, -6, 8, 12);
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  const soundKey = prefix + "quest.sound";
  const chime = new Audio();
  chime.preload = "none";
  chime.src = new URL("../../assets/quest-win.wav", document.currentScript.src).href;
  const volumeKey = prefix + "quest.volume";
  let enabled = true,
    volume = 55,
    anchor,
    previewing = false;
  const panel = document.createElement("div");
  panel.id = "quest-audio";
  panel.popover = "auto";
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "Âm thanh chúc mừng");
  panel.innerHTML = `
    <label>Âm thanh chúc mừng<input type="checkbox" role="switch" id="quest-enabled"></label>
    <label for="quest-volume">Âm lượng <output for="quest-volume"></output></label>
    <input type="range" id="quest-volume" min="0" max="100" step="1">
    <button type="button" id="quest-preview"></button>
    <small role="status"></small>`;
  document.body.append(panel);
  const toggle = panel.querySelector("#quest-enabled");
  const slider = panel.querySelector("#quest-volume");
  const preview = panel.querySelector("#quest-preview");
  const note = panel.querySelector("small");
  function silence() {
    chime.pause();
    chime.currentTime = 0;
    previewing = false;
    preview.textContent = "▶  Nghe thử";
  }
  function updateButtons() {
    toggle.checked = enabled;
    slider.value = volume;
    slider.setAttribute("aria-valuetext", volume + "%");
    panel.querySelector("output").textContent = volume + "%";
    chime.volume = volume / 100;
    preview.disabled = volume === 0;
    note.textContent =
      volume === 0
        ? "Tăng âm lượng để nghe thử."
        : enabled
          ? ""
          : "Nghe thử sẽ không bật lại âm thanh tự động.";
    document.querySelectorAll(".quest-sound").forEach((button) => {
      const audible = enabled && volume > 0;
      button.dataset.muted = String(!audible);
      button.title = "Âm thanh chúc mừng · " + (audible ? volume + "%" : "Đã tắt");
      button.setAttribute("aria-label", button.title);
      button
        .querySelector("path:last-child")
        .setAttribute("d", audible ? "M15 9q3 3 0 6M18 5q7 7 0 14" : "M16 9l6 6m0-6-6 6");
    });
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      /* Chỉ áp dụng trên trang hiện tại. */
    }
  }
  toggle.onchange = () => {
    enabled = toggle.checked;
    if (!enabled) silence();
    save(soundKey, enabled);
    updateButtons();
  };
  slider.oninput = () => {
    volume = slider.valueAsNumber;
    if (!volume) silence();
    save(volumeKey, volume);
    updateButtons();
  };
  async function playChime(trial = false) {
    if ((!enabled && !trial) || !volume) return;
    previewing = trial;
    preview.textContent = trial ? "■  Dừng nghe thử" : "▶  Nghe thử";
    chime.currentTime = 0;
    try {
      await chime.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      silence();
      note.textContent =
        error.name === "NotAllowedError"
          ? "Bấm Nghe thử để phát âm thanh."
          : "Không tải được âm thanh chúc mừng.";
    }
  }
  chime.onended = silence;
  preview.onclick = () => (previewing ? silence() : playChime(true));
  function position() {
    if (!panel.matches(":popover-open") || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const x = Math.min(innerWidth - panel.offsetWidth - 10, rect.right - panel.offsetWidth);
    const y =
      rect.bottom + 8 + panel.offsetHeight <= innerHeight
        ? rect.bottom + 8
        : rect.top - panel.offsetHeight - 8;
    panel.style.left = Math.max(10, x) + "px";
    panel.style.top = Math.max(10, Math.min(y, innerHeight - panel.offsetHeight - 10)) + "px";
  }
  window.addEventListener("resize", position);
  window.addEventListener("scroll", position, { passive: true });
  panel.addEventListener("toggle", () => {
    if (panel.matches(":popover-open")) {
      if (anchor?.closest(".quest-congrats")) clearTimeout(timer);
      position();
      slider.focus({ preventScroll: true });
    } else {
      if (previewing) silence();
      if (anchor?.closest(".quest-congrats") && anchor.isConnected) timer = setTimeout(dismiss, 5000);
      anchor = null;
    }
  });
  function soundButton() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quest-sound";
    btn.popoverTargetElement = panel;
    btn.setAttribute("aria-controls", panel.id);
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path/></svg>';
    btn.onclick = () => {
      anchor = btn;
      requestAnimationFrame(position);
    };
    return btn;
  }
  function syncSound() {
    try {
      enabled = localStorage.getItem(soundKey) !== "false";
      const saved = read("quest.volume");
      volume = Number.isInteger(saved) && saved >= 0 && saved <= 100 ? saved : 55;
    } catch {}
    if (!enabled || !volume) silence();
    updateButtons();
    position();
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("theme-toggle")?.after(soundButton());
    syncSound();
  });
  window.addEventListener("pageshow", syncSound);
  window.addEventListener("storage", (event) => {
    if (event.key === soundKey || event.key === volumeKey || event.key === null) syncSound();
  });
  let timer;
  function dismiss() {
    clearTimeout(timer);
    if (!previewing || document.hidden) silence();
    document.querySelector(".quest-congrats")?.remove();
    document.querySelector(".quest-confetti")?.remove();
  }
  function celebrate() {
    const card = document.createElement("div");
    card.className = "quest-congrats";
    const avatar = document.querySelector(".quick-chat img").cloneNode();
    avatar.alt = "";
    card.append(avatar);
    const message = document.createElement("div");
    message.setAttribute("role", "status");
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Đóng lời chúc mừng");
    close.textContent = "×";
    close.onclick = dismiss;
    card.append(message, close, soundButton());
    document.body.append(card);
    message.innerHTML =
      "<strong>DB Bot · Đạt 3/3 bước 🎉</strong>Chúc mừng bạn đã hoàn thành sơ đồ ER, chuẩn hóa và cả 3 bài SQL!";
    timer = setTimeout(dismiss, 10000);
    updateButtons();
    confetti();
    playChime();
  }
  function check() {
    const complete = progress().completed.every(Boolean);
    try {
      if (!complete) {
        localStorage.removeItem(celebrated);
        dismiss();
        return;
      }
      if (document.hidden || localStorage.getItem(celebrated)) return;
      localStorage.setItem(celebrated, "1");
    } catch {
      return;
    }
    celebrate();
  }
  window.addEventListener("pageshow", check);
  window.addEventListener("pagehide", () => {
    panel.hidePopover();
    silence();
    dismiss();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) check();
  });
  window.addEventListener("quest-progress", check);
  window.addEventListener("storage", (e) => {
    if ((!e.key || e.key.startsWith(prefix)) && !progress().completed.every(Boolean)) dismiss();
  });
  return { progress };
})();
