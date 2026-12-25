/* =========================================================
   DataLesson (CSE122) — TASK-11: Tạo bài tập
   Tệp: js/modules/teacher-exercise-build.js
   Chức năng: C/R/U/D bài tập SQL / chuẩn hóa / ER kèm đáp án;
   lọc theo từ khóa, dạng bài, dạng chuẩn, trạng thái; vô hiệu hóa / kích hoạt lại.
   ========================================================= */

(() => {
  "use strict";

  const DL = window.DataLesson || {};
  const T = () => DL.teacher;

  const TYPE_OPTIONS = ["er", "sql", "normalization"];

  const DEFAULT_FILTERS = { search: "", type: "all", nf: "all", status: "all" };
  let db = null;
  let filters = { ...DEFAULT_FILTERS };
  const expanded = new Set();
  let editingId = null;
  let eventsBound = false;

  const $ = (id) => document.getElementById(id);
  const esc = (value) => T().escapeHtml(value);

  // ---------- Lọc ----------
  function matchesFilters(ex) {
    const q = T().normalizeText(filters.search);
    if (q) {
      const hay = T().normalizeText(`${ex.title} ${ex.description || ""}`);
      if (!hay.includes(q)) return false;
    }
    if (filters.type !== "all" && ex.type !== filters.type) return false;
    if (filters.status !== "all" && ex.status !== filters.status) return false;
    if (filters.nf !== "all") {
      if (filters.nf === "none") {
        if (ex.normalForm) return false;
      } else if (ex.normalForm !== filters.nf) {
        return false;
      }
    }
    return true;
  }

  function hasActiveFilters() {
    return Boolean(filters.search.trim()) || filters.type !== "all" || filters.nf !== "all" || filters.status !== "all";
  }

  function filteredExercises() {
    return (db.exercises || [])
      .filter(matchesFilters)
      .sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")));
  }

  function syncFilterControls() {
    const search = $("ex-search");
    if (search) search.value = filters.search;
    if ($("ex-type")) $("ex-type").value = filters.type;
    if ($("ex-nf")) $("ex-nf").value = filters.nf;
    if ($("ex-status")) $("ex-status").value = filters.status;
  }

  function resetFilters() {
    filters = { ...DEFAULT_FILTERS };
    syncFilterControls();
    renderGrid();
  }

  // ---------- Thống kê ----------
  function renderStats() {
    const statsEl = $("exercise-stats");
    if (!statsEl) return;
    const all = db.exercises || [];
    const active = all.filter((e) => e.status === "active").length;
    const disabled = all.filter((e) => e.status === "disabled").length;
    const norm = all.filter((e) => e.type === "normalization").length;
    const chapterCount = new Set(all.map((e) => e.chapterId)).size;
    const activePct = all.length ? Math.round((active / all.length) * 100) : 0;

    statsEl.innerHTML = `
      <button type="button" class="stat-card stat-card--btn stat-card--cyan" data-quick="all">
        <span class="stat-card__head">
          <span class="stat-label">Tổng bài tập</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="4" rx="1"></rect>
              <rect x="3" y="10" width="18" height="4" rx="1"></rect>
              <rect x="3" y="16" width="18" height="4" rx="1"></rect>
            </svg>
          </span>
        </span>
        <span class="stat-value">${all.length}</span>
        <span class="stat-sub">Trên ${chapterCount} chương học</span>
      </button>

      <button type="button" class="stat-card stat-card--btn stat-card--success" data-quick="active">
        <span class="stat-card__head">
          <span class="stat-label">Đang hoạt động</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </span>
        </span>
        <span class="stat-value">${active}</span>
        <span class="stat-sub stat-sub--success">Chiếm ${activePct}% ngân hàng đề</span>
      </button>

      <button type="button" class="stat-card stat-card--btn stat-card--disabled" data-quick="disabled">
        <span class="stat-card__head">
          <span class="stat-label">Vô hiệu hóa</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
            </svg>
          </span>
        </span>
        <span class="stat-value">${disabled}</span>
        <span class="stat-sub">${disabled ? "Ẩn khỏi danh sách luyện tập" : "Không có bài nào bị ẩn"}</span>
      </button>

      <button type="button" class="stat-card stat-card--btn stat-card--violet" data-quick="normalization">
        <span class="stat-card__head">
          <span class="stat-label">Bài chuẩn hóa</span>
          <span class="stat-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 6h16M4 12h10M4 18h6"></path>
            </svg>
          </span>
        </span>
        <span class="stat-value">${norm}</span>
        <span class="stat-sub">1NF · 2NF · 3NF · BCNF</span>
      </button>`;
  }

  // ---------- Danh sách bài tập ----------
  function cardHtml(ex) {
    const isDisabled = ex.status === "disabled";
    const isOpen = expanded.has(ex.id);
    const chapter = T().chapterOf(db, ex.chapterId);
    const solution = ex.solution || "Chưa có đáp án mẫu.";
    const answerBody = ex.type === "sql" ? `<pre>${esc(solution)}</pre>` : `<p>${esc(solution)}</p>`;
    const updatedAt = ex.updatedAt || ex.createdAt;

    return `
      <article class="exercise-card ${isDisabled ? "is-disabled" : ""}" aria-labelledby="ex-title-${ex.id}">
        <div class="exercise-card__top">
          <div class="exercise-card__meta">
            ${T().typeBadge(ex.type, ex.normalForm)}
            ${T().difficultyPill(ex.difficulty)}
            <span class="pill">${chapter ? `Chương ${chapter.order}` : "Chưa gán chương"}</span>
          </div>
          ${T().statusBadge(ex.status)}
        </div>
        <h3 class="exercise-card__title" id="ex-title-${ex.id}">${esc(ex.title)}</h3>
        <p class="exercise-card__desc">${esc(ex.description || "Chưa có mô tả đề bài.")}</p>
        <div class="answer-box" id="answer-${ex.id}" ${isOpen ? "" : "hidden"}>
          <strong>Đáp án / lời giải mẫu</strong>
          ${answerBody}
        </div>
        <div class="exercise-card__foot">
          <div class="exercise-card__meta">
            <span class="muted-note">Tối đa ${T().fmtScore(ex.maxScore)} điểm</span>
            <span class="muted-note" aria-hidden="true">·</span>
            <span class="muted-note">Cập nhật ${T().formatDateTime(updatedAt)}</span>
          </div>
          <div class="exercise-card__actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${ex.id}">Sửa</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-answer" data-id="${ex.id}"
              aria-expanded="${isOpen}" aria-controls="answer-${ex.id}">${isOpen ? "Ẩn đáp án" : "Xem đáp án"}</button>
            <button type="button" class="btn ${isDisabled ? "btn-outline" : "btn-soft-danger"} btn-sm" data-action="toggle-status" data-id="${ex.id}">
              ${isDisabled ? "Kích hoạt lại" : "Vô hiệu hóa"}
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderGrid() {
    if (!db) return;
    const grid = $("exercise-grid");
    const note = $("exercise-result-note");
    if (!grid) return;
    const all = db.exercises || [];
    const list = filteredExercises();

    if (note) {
      note.innerHTML = hasActiveFilters()
        ? `Hiển thị <strong>${list.length}</strong> / ${all.length} bài tập sau khi lọc.`
        : `Hiển thị <strong>${list.length}</strong> / ${all.length} bài tập trong ngân hàng đề.`;
    }

    if (!list.length) {
      DL.renderStateBox(grid, {
        type: "empty",
        title: "Không tìm thấy bài tập phù hợp",
        message: hasActiveFilters()
          ? "Thử đổi từ khóa hoặc xóa bộ lọc để xem toàn bộ ngân hàng đề."
          : "Ngân hàng đề đang trống — hãy tạo bài tập đầu tiên.",
        actionLabel: hasActiveFilters() ? "Xóa bộ lọc" : "Tạo bài tập mới",
        onAction: hasActiveFilters() ? resetFilters : () => openModal(null)
      });
      return;
    }
    grid.innerHTML = list.map(cardHtml).join("");
  }

  function render() {
    renderStats();
    renderGrid();
  }

  // ---------- Hộp thoại tạo / sửa ----------
  function syncNfField() {
    const typeEl = $("exf-type");
    const nfEl = $("exf-nf");
    const hint = $("exf-nf-hint");
    if (!typeEl || !nfEl) return;
    const isNorm = typeEl.value === "normalization";
    nfEl.disabled = !isNorm;
    if (!isNorm) {
      nfEl.value = "";
      DL.clearFieldError(nfEl);
    }
    if (hint) {
      hint.textContent = isNorm
        ? "Chọn dạng chuẩn đích nếu đề bài yêu cầu phân rã hoặc kiểm tra dạng chuẩn."
        : "Chỉ bật khi dạng bài là “Chuẩn hóa”.";
    }
  }

  function renderPreview() {
    const box = $("ex-preview");
    if (!box) return;
    const title = $("exf-title").value.trim();
    const type = $("exf-type").value;
    const nf = type === "normalization" ? $("exf-nf").value : "";
    const difficulty = $("exf-difficulty").value;
    const status = $("exf-status").value === "disabled" ? "disabled" : "active";
    const maxScore = Number($("exf-maxscore").value);
    const desc = $("exf-desc").value.trim();
    const chapter = T().chapterOf(db, Number($("exf-chapter").value));

    box.innerHTML = `
      <article class="exercise-card ${status === "disabled" ? "is-disabled" : ""}">
        <div class="exercise-card__top">
          <div class="exercise-card__meta">
            ${T().typeBadge(type, nf)}
            ${T().difficultyPill(difficulty)}
          </div>
          ${T().statusBadge(status)}
        </div>
        <h3 class="exercise-card__title">${esc(title || "Tên bài tập sẽ hiển thị ở đây")}</h3>
        <p class="exercise-card__desc" style="-webkit-line-clamp: 4;">${esc(
          desc || "Mô tả yêu cầu bài tập sẽ hiển thị ở đây để sinh viên nắm rõ cần làm gì."
        )}</p>
        <div class="exercise-card__foot">
          <div class="exercise-card__meta">
            <span class="pill">${chapter ? `Chương ${chapter.order}` : "Chưa gán chương"}</span>
            <span class="muted-note">Tối đa ${Number.isFinite(maxScore) && maxScore > 0 ? T().fmtScore(maxScore) : "—"} điểm</span>
          </div>
        </div>
      </article>`;
  }

  function openModal(ex) {
    const modal = $("exercise-modal");
    const form = $("exercise-form");
    if (!modal || !form) return;
    editingId = ex ? ex.id : null;
    DL.clearFormErrors(form);

    const chapterEl = $("exf-chapter");
    const chapters = (db.chapters || []).slice().sort((a, b) => a.order - b.order);
    chapterEl.innerHTML = chapters
      .map((c) => `<option value="${c.id}">Chương ${c.order}: ${esc(c.title)}</option>`)
      .join("");

    if (ex) {
      $("exercise-modal-title").textContent = "Chỉnh sửa bài tập";
      $("exf-submit").textContent = "Lưu thay đổi";
      $("exf-title").value = ex.title || "";
      $("exf-type").value = TYPE_OPTIONS.includes(ex.type) ? ex.type : "er";
      syncNfField();
      $("exf-nf").value = ex.normalForm || "";
      chapterEl.value = String(ex.chapterId ?? "");
      $("exf-difficulty").value = ex.difficulty || "medium";
      $("exf-maxscore").value = ex.maxScore ?? 10;
      $("exf-status").value = ex.status === "disabled" ? "disabled" : "active";
      $("exf-desc").value = ex.description || "";
      $("exf-solution").value = ex.solution || "";
    } else {
      $("exercise-modal-title").textContent = "Tạo bài tập mới";
      $("exf-submit").textContent = "Lưu bài tập";
      $("exf-title").value = "";
      $("exf-type").value = "sql";
      syncNfField();
      $("exf-nf").value = "";
      chapterEl.value = chapters.length ? String(chapters[0].id) : "";
      $("exf-difficulty").value = "medium";
      $("exf-maxscore").value = "10";
      $("exf-status").value = "active";
      $("exf-desc").value = "";
      $("exf-solution").value = "";
    }

    renderPreview();

    if (typeof modal.showModal === "function") {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    setTimeout(() => $("exf-title").focus(), 30);
  }

  function closeModal() {
    const modal = $("exercise-modal");
    if (!modal) return;
    if (typeof modal.close === "function" && modal.open) modal.close();
    else modal.removeAttribute("open");
  }

  // ---------- Kiểm tra & lưu ----------
  function collectForm() {
    const type = $("exf-type").value;
    return {
      title: $("exf-title").value.trim(),
      type,
      normalForm: type === "normalization" ? $("exf-nf").value : "",
      chapterId: $("exf-chapter").value,
      difficulty: $("exf-difficulty").value,
      maxScoreRaw: $("exf-maxscore").value.trim(),
      status: $("exf-status").value === "disabled" ? "disabled" : "active",
      description: $("exf-desc").value.trim(),
      solution: $("exf-solution").value.trim()
    };
  }

  function validateForm(data) {
    let ok = true;
    let firstInvalid = null;
    const fail = (id, message) => {
      const el = $(id);
      if (!el) return;
      DL.setFieldError(el, message);
      if (!firstInvalid) firstInvalid = el;
      ok = false;
    };

    if (!data.title) {
      fail("exf-title", "Vui lòng nhập tên bài tập.");
    } else if (data.title.length < 5) {
      fail("exf-title", "Tên bài tập cần ít nhất 5 ký tự.");
    } else if (
      (db.exercises || []).some(
        (ex) => ex.id !== editingId && T().normalizeText(ex.title) === T().normalizeText(data.title)
      )
    ) {
      fail("exf-title", "Đã có bài tập trùng tên — hãy đặt tên khác.");
    }

    if (!TYPE_OPTIONS.includes(data.type)) {
      fail("exf-type", "Dạng bài không hợp lệ.");
    }
    if (data.type === "normalization" && data.normalForm && !T().NORMAL_FORMS.includes(data.normalForm)) {
      fail("exf-nf", "Dạng chuẩn đích không hợp lệ.");
    }
    if (!data.chapterId) {
      fail("exf-chapter", "Hãy chọn chương học cho bài tập.");
    }
    if (!T().DIFFICULTY_META[data.difficulty]) {
      fail("exf-difficulty", "Độ khó không hợp lệ.");
    }

    const maxScore = Number(data.maxScoreRaw);
    if (data.maxScoreRaw === "" || !Number.isFinite(maxScore)) {
      fail("exf-maxscore", "Vui lòng nhập điểm tối đa.");
    } else if (maxScore < 1 || maxScore > 100) {
      fail("exf-maxscore", "Điểm tối đa phải nằm trong khoảng 1 – 100.");
    } else if (Math.round(maxScore * 2) !== maxScore * 2) {
      fail("exf-maxscore", "Điểm tối đa theo bước 0,5 (ví dụ 10 hoặc 7,5).");
    }

    if (data.description.length < 20) {
      fail("exf-desc", "Đề bài cần mô tả rõ ràng, tối thiểu 20 ký tự.");
    }
    if (data.solution.length < 10) {
      fail("exf-solution", "Vui lòng nhập đáp án / lời giải mẫu (tối thiểu 10 ký tự).");
    }

    if (!ok) {
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ block: "center" });
      }
      return null;
    }
    return {
      title: data.title,
      type: data.type,
      normalForm: data.normalForm || null,
      chapterId: Number(data.chapterId),
      difficulty: data.difficulty,
      maxScore,
      status: data.status,
      description: data.description,
      solution: data.solution
    };
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = $("exercise-form");
    DL.clearFormErrors(form);
    const valid = validateForm(collectForm());
    if (!valid) return;

    const now = new Date().toISOString();
    const wasNew = editingId === null;
    const exercises = db.exercises || [];
    const existing = exercises.find((ex) => ex.id === editingId);
    if (!wasNew && !existing) return;
    const record = {
      ...(existing ?? { id: DL.api.nextId(exercises), createdAt: now }),
      ...valid,
      updatedAt: now
    };
    const next = {
      ...db,
      exercises: wasNew ? [...exercises, record] : exercises.map(ex => ex.id === editingId ? record : ex)
    };
    if (!DL.api.save(next)) {
      T().toast("Không lưu được bài tập vào trình duyệt. Biểu mẫu vẫn được giữ để bạn thử lại.", "error");
      return;
    }
    db = next;
    T().setSourceBadge("localStorage");
    if (wasNew && !matchesFilters(record)) {
      filters = { ...DEFAULT_FILTERS };
      syncFilterControls();
    }

    closeModal();
    render();
    T().toast(
      wasNew ? `Đã thêm bài tập “${record.title}” vào ngân hàng đề.` : `Đã cập nhật bài tập “${record.title}”.`,
      "success"
    );
  }

  // ---------- Gắn sự kiện (một lần) ----------
  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const newBtn = $("btn-new-exercise");
    if (newBtn) newBtn.addEventListener("click", () => { if (db) openModal(null); });

    const statsEl = $("exercise-stats");
    if (statsEl) {
      statsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-quick]");
        if (!btn) return;
        const quick = btn.dataset.quick;
        filters = { ...DEFAULT_FILTERS };
        if (quick === "active") filters.status = "active";
        if (quick === "disabled") filters.status = "disabled";
        if (quick === "normalization") filters.type = "normalization";
        syncFilterControls();
        renderGrid();
      });
    }

    const searchEl = $("ex-search");
    if (searchEl) {
      const onSearch = DL.debounce(() => {
        filters.search = searchEl.value;
        renderGrid();
      }, 180);
      searchEl.addEventListener("input", onSearch);
    }
    if ($("ex-type")) {
      $("ex-type").addEventListener("change", (e) => {
        filters.type = e.target.value;
        renderGrid();
      });
    }
    if ($("ex-nf")) {
      $("ex-nf").addEventListener("change", (e) => {
        filters.nf = e.target.value;
        renderGrid();
      });
    }
    if ($("ex-status")) {
      $("ex-status").addEventListener("change", (e) => {
        filters.status = e.target.value;
        renderGrid();
      });
    }
    if ($("btn-clear-filters")) {
      $("btn-clear-filters").addEventListener("click", resetFilters);
    }

    const grid = $("exercise-grid");
    if (grid) {
      grid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-action]");
        if (!btn) return;
        const id = Number(btn.dataset.id);
        const ex = (db.exercises || []).find((x) => x.id === id);
        if (!ex) return;
        const action = btn.dataset.action;

        if (action === "edit") {
          openModal(ex);
          return;
        }
        if (action === "toggle-answer") {
          if (expanded.has(id)) expanded.delete(id);
          else expanded.add(id);
          renderGrid();
          const again = grid.querySelector(`[data-action="toggle-answer"][data-id="${id}"]`);
          if (again) again.focus();
          return;
        }
        if (action === "toggle-status") {
          const status = ex.status === "disabled" ? "active" : "disabled";
          const next = {
            ...db,
            exercises: db.exercises.map(item => item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item)
          };
          if (!DL.api.save(next)) {
            T().toast("Không lưu được trạng thái vào trình duyệt.", "error");
            return;
          }
          db = next;
          T().setSourceBadge("localStorage");
          T().toast(
            status === "disabled"
              ? `Đã vô hiệu hóa bài “${ex.title}”.`
              : `Đã kích hoạt lại bài “${ex.title}”.`,
            "success"
          );
          render();
          const again = grid.querySelector(`[data-action="toggle-status"][data-id="${id}"]`);
          if (again) again.focus();
        }
      });
    }

    const modal = $("exercise-modal");
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target.closest("[data-close-modal]")) {
          closeModal();
          return;
        }
        if (e.target === modal) closeModal();
      });
    }

    const form = $("exercise-form");
    if (form) {
      DL.bindAutoClearValidation(form);
      form.addEventListener("input", (e) => {
        if (e.target === $("exf-type")) return;
        renderPreview();
      });
      form.addEventListener("change", (e) => {
        if (e.target === $("exf-type")) syncNfField();
        renderPreview();
      });
      form.addEventListener("submit", handleSubmit);
    }
  }

  // ---------- Khởi động ----------
  async function init() {
    bindEvents();
    const statsEl = $("exercise-stats");
    const gridEl = $("exercise-grid");
    if (statsEl) {
      statsEl.innerHTML = `<div class="state-box state-box--loading" style="grid-column: 1 / -1;"><div class="spinner" aria-hidden="true"></div><span>Đang tải thống kê...</span></div>`;
    }
    if (gridEl) DL.renderStateBox(gridEl, { type: "loading", message: "Đang tải danh sách bài tập..." });

    try {
      const result = await DL.api.load();
      db = result.db;
      if (!Array.isArray(db.exercises)) db.exercises = [];
      T().setSourceBadge(result.source);
      T().updatePendingNav(db);
      syncFilterControls();
      render();
    } catch (err) {
      if (statsEl) statsEl.innerHTML = "";
      T().renderError(gridEl, err && err.message, init);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
