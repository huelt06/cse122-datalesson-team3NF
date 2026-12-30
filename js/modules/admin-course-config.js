/* =========================================================
   DataLesson (CSE122) — Cấu hình khóa học (TASK-17)
   Tệp: js/modules/admin-course-config.js
   - Tab "Khóa học & chương": CRUD khóa học, quản lý chương, đổi thứ tự, đóng/lưu trữ
   - Tab "Dataset mẫu": xem bảng, khóa PK/FK và dữ liệu từ sql-sample.json
   - Tab "Quyền truy cập": chế độ, phạm vi hiển thị, công tắc tính năng, bài giảng công khai
   - Bao phủ trạng thái: Đang tải / Rỗng / Lỗi; tab đồng bộ với hash URL
   ========================================================= */

(() => {
  "use strict";

  const D = window.DataLesson;
  const S = window.DLSession;
  const Store = window.DLStore;
  const UI = window.DLUI;

  const TABS = ["courses", "dataset", "access"];
  const TAB_HASH = {
    courses: "#khoa-hoc",
    dataset: "#dataset-mau",
    access: "#quyen-truoc-cap"
  };
  const HASH_TAB = {
    "#khoa-hoc": "courses",
    "#dataset-mau": "dataset",
    "#quyen-truoc-cap": "access"
  };

  const COURSE_STATUSES = ["active", "archived"];
  const CHAPTER_STATUSES = ["active", "archived"];
  const ACCESS_MODES = ["normal", "maintenance"];
  const ACCESS_VISIBILITIES = ["public", "login"];
  const COURSE_CODE_PATTERN = /^[A-Z]{3}\d{3}$/;
  const MAX_CREDITS = 6;

  const MODE_LABELS = { normal: "Bình thường", maintenance: "Bảo trì" };
  const VISIBILITY_LABELS = { public: "Mọi khách truy cập", login: "Thành viên đã đăng nhập" };
  const LESSON_TYPE_LABELS = {
    interactive: "Tương tác",
    theory: "Lý thuyết",
    flashcard: "Flashcard",
    video: "Video"
  };

  // Mô tả cấu trúc 4 bảng của assets/data/sql-sample.json để vẽ nhãn PK/FK
  const DATASET_META = {
    students: {
      label: "Sinh viên",
      columns: { id: { key: "PK" }, name: {}, class: {}, gpa: {} }
    },
    courses: {
      label: "Học phần",
      columns: { id: { key: "PK" }, title: {}, credits: {} }
    },
    enrollments: {
      label: "Đăng ký học phần",
      columns: {
        id: { key: "PK" },
        studentId: { key: "FK", ref: "students.id" },
        courseId: { key: "FK", ref: "courses.id" }
      }
    },
    grades: {
      label: "Điểm",
      columns: {
        id: { key: "PK" },
        enrollmentId: { key: "FK", ref: "enrollments.id" },
        score: {}
      }
    }
  };

  const state = {
    session: null,
    demo: true,
    currentUser: null,
    activeTab: "courses",
    users: [],
    courses: [],
    chapters: [],
    lessons: [],
    exercises: [],
    dataset: null,
    selectedCourseId: null,
    editingCourseId: null,
    editingChapterId: null,
    access: null,
    accessDirty: false
  };

  const $ = (id) => document.getElementById(id);
  let els = {};

  // ---------- 1. Khởi tạo ----------
  async function init() {
    if (!(await S.prepare())) return;
    const guard = S.guardRole("admin");
    if (!guard) return;

    state.session = guard.session;
    state.demo = guard.demo;
    state.currentUser = guard.session
      ? {
          userId: guard.session.userId,
          role: guard.session.role,
          fullName: guard.session.fullName,
          email: guard.session.email,
          className: guard.session.className
        }
      : S.demoProfile("admin");

    cacheElements();
    renderIdentity();
    bindEvents();
    selectTab(getTabFromHash(), { updateHash: false });

    const simulated = Store.simulatedState();
    if (simulated) els["state-simulation"].value = simulated;

    load();
  }

  function cacheElements() {
    els = {};
    [
      // Khung trang
      "sidebar-avatar", "sidebar-user-name", "sidebar-user-role", "btn-logout",
      "session-area", "state-simulation", "btn-refresh", "btn-add-course",
      "page-state", "page-content",
      // Thống kê nhanh
      "sum-courses", "sum-courses-hint", "sum-chapters", "sum-chapters-hint",
      "sum-lessons", "sum-lessons-hint", "sum-mode", "sum-mode-hint",
      // Tab
      "config-tablist", "tab-courses", "tab-dataset", "tab-access",
      "tab-count-courses", "tab-count-dataset", "tab-count-access",
      "panel-courses", "panel-dataset", "panel-access",
      // Khóa học
      "course-count-badge", "course-search", "course-status", "course-result-count",
      "courses-table-wrap", "courses-tbody", "courses-empty",
      // Chương học
      "chapter-panel", "chapters-heading", "chapter-course-badge", "btn-add-chapter",
      "chapter-archived-note", "chapters-list", "chapters-empty",
      // Dataset
      "dataset-source", "dataset-tables", "dataset-rows", "dataset-loaded-at",
      "btn-reload-dataset", "dataset-grid", "dataset-empty",
      // Quyền truy cập
      "access-form", "access-error", "access-mode-badge",
      "sw-self-register", "sw-require-login", "sw-guest-feedback",
      "public-lessons-badge", "public-lessons-list", "lessons-empty",
      "access-dirty", "btn-reset-access", "btn-save-access",
      // Modal khóa học
      "course-modal", "course-modal-title", "course-modal-subtitle", "course-form",
      "course-form-error", "course-code", "course-title", "course-credits",
      "course-teacher", "course-status-input", "btn-save-course",
      // Modal chương học
      "chapter-modal", "chapter-modal-title", "chapter-modal-subtitle", "chapter-form",
      "chapter-form-error", "chapter-title", "chapter-status", "btn-save-chapter"
    ].forEach((id) => {
      els[id] = $(id);
    });
  }

  function renderIdentity() {
    const user = state.currentUser;

    els["sidebar-avatar"].textContent = S.initials(user.fullName);
    els["sidebar-user-name"].textContent = user.fullName;
    els["sidebar-user-role"].textContent = state.demo
      ? "Quản trị viên · Chế độ demo"
      : S.roleLabel(user.role);

    if (state.session) {
      els["session-area"].innerHTML = `
        <span class="xp-pill xp-pill--violet session-chip">
          <span class="avatar avatar--xs avatar--admin" aria-hidden="true">${D.escapeHtml(S.initials(user.fullName))}</span>
          <span class="session-chip-name">${D.escapeHtml(user.fullName)}</span>
        </span>`;
    } else {
      els["session-area"].innerHTML = `
        <span class="badge badge-pending">Chưa đăng nhập · demo</span>
        <a class="btn btn-primary btn-sm" href="../shared/login.html">Đăng nhập</a>`;
    }
  }

  function bindEvents() {
    els["btn-logout"].addEventListener("click", async () => {
      if (!(await S.logout())) return;
      D.showToast("Đã đăng xuất khỏi phiên quản trị.", "info", 1800);
      window.setTimeout(() => {
        window.location.href = "../shared/login.html";
      }, 450);
    });

    els["state-simulation"].addEventListener("change", () => {
      syncSimulationToUrl();
      load();
    });

    els["btn-refresh"].addEventListener("click", () => {
      els["state-simulation"].value = "";
      syncSimulationToUrl();
      load({ force: true, announce: true });
    });

    els["btn-add-course"].addEventListener("click", () => {
      selectTab("courses");
      openCourseModal(null);
    });

    bindTabs();

    // Tab Khóa học & chương
    els["course-search"].addEventListener("input", D.debounce(renderCourseTable, 180));
    els["course-status"].addEventListener("change", renderCourseTable);

    els["courses-tbody"].addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) {
        const tr = e.target.closest("tr[data-id]");
        if (tr) selectCourse(Number(tr.dataset.id));
        return;
      }

      const course = state.courses.find((c) => c.id === Number(btn.dataset.id));
      if (!course) return;

      const action = btn.dataset.action;
      if (action === "select-course") selectCourse(course.id, { focus: "select" });
      else if (action === "manage-chapters") selectCourse(course.id, { focus: "chapter" });
      else if (action === "edit-course") openCourseModal(course);
      else if (action === "close-course") closeCourse(course, btn);
      else if (action === "reopen-course") reopenCourse(course);
    });

    // Tab Khóa học & chương — danh sách chương
    els["btn-add-chapter"].addEventListener("click", () => openChapterModal(null));

    els["chapters-list"].addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn || btn.disabled) return;

      const chapter = state.chapters.find((ch) => ch.id === Number(btn.dataset.id));
      if (!chapter) return;

      const action = btn.dataset.action;
      if (action === "move-up") moveChapter(chapter, -1);
      else if (action === "move-down") moveChapter(chapter, 1);
      else if (action === "edit-chapter") openChapterModal(chapter);
      else if (action === "archive-chapter") archiveChapter(chapter, btn);
      else if (action === "restore-chapter") restoreChapter(chapter);
    });

    // Tab Dataset mẫu
    els["btn-reload-dataset"].addEventListener("click", () => reloadDataset());

    // Tab Quyền truy cập
    els["access-form"].addEventListener("submit", saveAccess);
    els["btn-reset-access"].addEventListener("click", resetAccess);

    els["access-form"].addEventListener("change", () => {
      hideBanner(els["access-error"]);
      updateAccessDirty();
    });

    els["public-lessons-list"].addEventListener("change", (e) => {
      const input = e.target.closest(".lesson-public-toggle");
      if (!input) return;

      const lesson = state.lessons.find((l) => l.id === Number(input.dataset.id));
      if (!lesson) return;

      lesson.isPublic = input.checked;
      Store.saveCollection("lessons", state.lessons);
      renderSummary();
      renderChapterPanel();
      renderPublicLessons();

      D.showToast(
        input.checked ? `Đã bật công khai: "${lesson.title}".` : `Đã tắt công khai: "${lesson.title}".`,
        "success",
        2200
      );
      // Giữ focus trên công tắc vừa gạt sau khi danh sách được vẽ lại
      const again = els["public-lessons-list"].querySelector(
        `.lesson-public-toggle[data-id="${lesson.id}"]`
      );
      if (again) again.focus();
    });

    // Modal khóa học
    els["course-form"].addEventListener("submit", saveCourse);
    D.bindAutoClearValidation(els["course-form"]);
    els["course-form"].addEventListener("input", () => hideBanner(els["course-form-error"]));
    els["course-form"].addEventListener("change", () => hideBanner(els["course-form-error"]));
    els["course-code"].addEventListener("input", () => {
      const cleaned = els["course-code"].value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      if (cleaned !== els["course-code"].value) els["course-code"].value = cleaned;
    });

    // Modal chương học
    els["chapter-form"].addEventListener("submit", saveChapter);
    D.bindAutoClearValidation(els["chapter-form"]);
    els["chapter-form"].addEventListener("input", () => hideBanner(els["chapter-form-error"]));
    els["chapter-form"].addEventListener("change", () => hideBanner(els["chapter-form-error"]));
  }

  function syncSimulationToUrl() {
    const value = els["state-simulation"].value;
    try {
      const url = new URL(window.location.href);
      if (value) url.searchParams.set("state", value);
      else url.searchParams.delete("state");
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* Bỏ qua nếu trình duyệt chặn history */
    }
  }

  // ---------- 2. Tab & hash URL ----------
  function getTabFromHash() {
    try {
      return HASH_TAB[window.location.hash] || "courses";
    } catch {
      return "courses";
    }
  }

  function selectTab(name, { focus = false, updateHash = true } = {}) {
    if (!TABS.includes(name)) name = "courses";
    state.activeTab = name;

    TABS.forEach((tab) => {
      const active = tab === name;
      const btn = els[`tab-${tab}`];
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
      els[`panel-${tab}`].hidden = !active;
    });

    if (updateHash) {
      try {
        window.history.replaceState(null, "", TAB_HASH[name]);
      } catch {
        /* Bỏ qua nếu trình duyệt chặn history */
      }
    }

    if (focus) els[`tab-${name}`].focus();
  }

  function bindTabs() {
    const list = els["config-tablist"];

    list.addEventListener("click", (e) => {
      const btn = e.target.closest('[role="tab"]');
      if (!btn) return;
      selectTab(btn.dataset.tab);
    });

    // Điều hướng bàn phím theo chuẩn WAI-ARIA Tabs: ← → Home End, kích hoạt tự động
    list.addEventListener("keydown", (e) => {
      const btn = e.target.closest('[role="tab"]');
      if (!btn) return;

      const idx = TABS.indexOf(btn.dataset.tab);
      let next = null;
      if (e.key === "ArrowRight") next = (idx + 1) % TABS.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = TABS.length - 1;
      if (next === null) return;

      e.preventDefault();
      selectTab(TABS[next], { focus: true });
    });
  }

  // ---------- 3. Nạp dữ liệu & trạng thái trang ----------
  async function load({ force = false, announce = false } = {}) {
    const simulate = els["state-simulation"].value;

    if (simulate === "loading") {
      showState("loading");
      return;
    }
    if (simulate === "error") {
      showState("error");
      return;
    }
    if (simulate === "empty") {
      showState("empty");
      return;
    }

    showState("loading");

    try {
      const [res, dataset] = await Promise.all([
        Store.load({ force }),
        Store.loadDataset({ force })
      ]);

      state.users = Store.clone(res.db.users || []);
      state.courses = Store.clone(res.db.courses || []);
      state.chapters = Store.clone(res.db.chapters || []);
      state.lessons = Store.clone(res.db.lessons || []);
      state.exercises = Store.clone(res.db.exercises || []);
      state.dataset = dataset;

      if (
        state.selectedCourseId === null ||
        !state.courses.some((c) => c.id === state.selectedCourseId)
      ) {
        const firstActive = state.courses.find((c) => c.status === "active");
        state.selectedCourseId = firstActive
          ? firstActive.id
          : state.courses.length
            ? state.courses[0].id
            : null;
      }

      loadAccess();
      showContent();
      renderAll();

      if (announce) {
        const sourceOk = res.source === "api" && dataset.source === "file";
        D.showToast(
          sourceOk
            ? "Đã làm mới khóa học, chương học và dataset từ db.json."
            : "Đã làm mới dữ liệu (một phần đang dùng bản dự phòng do không gọi được tệp).",
          sourceOk ? "success" : "info"
        );
      }
    } catch {
      showState("error");
    }
  }

  function resetToSampleData() {
    Store.resetData();
    els["state-simulation"].value = "";
    syncSimulationToUrl();
    load({ force: true });
  }

  function showState(kind) {
    els["page-content"].hidden = true;
    els["page-state"].hidden = false;

    if (kind === "loading") {
      D.renderStateBox(els["page-state"], {
        type: "loading",
        title: "Đang tải cấu hình khóa học...",
        message: "Đang đồng bộ courses, chapters, lessons, cấu hình hệ thống và dataset SQL mẫu."
      });
      return;
    }

    if (kind === "empty") {
      D.renderStateBox(els["page-state"], {
        type: "empty",
        title: "Chưa có khóa học nào để cấu hình",
        message: "Bảng courses hiện đang rỗng. Bạn có thể nạp lại chương trình mẫu để tiếp tục.",
        actionLabel: "Nạp lại dữ liệu mẫu",
        onAction: resetToSampleData
      });
      return;
    }

    D.renderStateBox(els["page-state"], {
      type: "error",
      title: "Không thể tải cấu hình khóa học",
      message: "Không đọc được db.json hoặc bản dự phòng. Kiểm tra lại tệp dữ liệu rồi thử lại.",
      actionLabel: "Thử lại",
      onAction: () => {
        els["state-simulation"].value = "";
        syncSimulationToUrl();
        load({ force: true });
      }
    });
  }

  function showContent() {
    els["page-state"].hidden = true;
    els["page-state"].replaceChildren();
    els["page-content"].hidden = false;
  }

  // ---------- 4. Thống kê nhanh ----------
  function renderAll() {
    renderSummary();
    renderCourseTable();
    renderChapterPanel();
    renderDataset();
    renderAccessMeta();
    renderPublicLessons();
  }

  function renderSummary() {
    const courses = state.courses;
    const activeCourses = courses.filter((c) => c.status === "active").length;

    const activeChapters = state.chapters.filter((ch) => ch.status !== "archived").length;
    const archivedChapters = state.chapters.length - activeChapters;

    const publicLessons = state.lessons.filter((l) => l.isPublic).length;

    const access = state.access || Store.getSettings().access;
    const isMaintenance = access.mode === "maintenance";

    els["sum-courses"].textContent = String(courses.length);
    els["sum-courses-hint"].textContent = `${activeCourses} đang hoạt động · ${courses.length - activeCourses} đã đóng`;

    els["sum-chapters"].textContent = String(state.chapters.length);
    els["sum-chapters-hint"].textContent = `${activeChapters} đang hoạt động · ${archivedChapters} đã lưu trữ`;

    els["sum-lessons"].textContent = String(state.lessons.length);
    els["sum-lessons-hint"].textContent = `${publicLessons} công khai cho khách`;

    els["sum-mode"].textContent = MODE_LABELS[access.mode] || MODE_LABELS.normal;
    els["sum-mode"].classList.toggle("summary-value--warning", isMaintenance);
    els["sum-mode"].classList.toggle("summary-value--success", !isMaintenance);
    els["sum-mode-hint"].textContent = `Hiển thị: ${VISIBILITY_LABELS[access.visibility] || VISIBILITY_LABELS.public}`;

    els["tab-count-courses"].textContent = String(courses.length);
    els["tab-count-dataset"].textContent = `${getDatasetTotalRows()} dòng`;
    els["tab-count-access"].textContent = MODE_LABELS[access.mode] || MODE_LABELS.normal;
    els["tab-count-access"].classList.toggle("tab-count--warning", isMaintenance);
  }

  // ---------- 5. Tab Khóa học: bảng, chọn, CRUD ----------
  function getTeacherName(teacherId) {
    if (teacherId == null) return null;
    const teacher = state.users.find((u) => u.id === Number(teacherId));
    return teacher ? teacher.fullName : null;
  }

  function getChaptersOfCourse(courseId) {
    return state.chapters
      .filter((ch) => ch.courseId === courseId)
      .slice()
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || a.id - b.id);
  }

  function isCourseFiltering() {
    return Boolean(
      els["course-search"].value.trim() || els["course-status"].value !== "all"
    );
  }

  function getFilteredCourses() {
    const keyword = Store.normalizeText(els["course-search"].value);
    const status = els["course-status"].value;

    return state.courses.filter((course) => {
      if (status !== "all" && course.status !== status) return false;
      if (!keyword) return true;
      const haystack = Store.normalizeText(
        `${course.code || ""} ${course.title || ""} ${getTeacherName(course.teacherId) || ""}`
      );
      return haystack.includes(keyword);
    });
  }

  function resetCourseFilters() {
    els["course-search"].value = "";
    els["course-status"].value = "all";
    renderCourseTable();
  }

  function renderCourseTable() {
    const total = state.courses.length;
    const rows = getFilteredCourses();

    els["course-result-count"].textContent = `Hiển thị ${rows.length} / ${total} khóa học${
      isCourseFiltering() ? " (đang lọc)" : ""
    }`;
    els["course-count-badge"].textContent = `${rows.length} / ${total} khóa học`;

    if (!total) {
      els["courses-table-wrap"].hidden = true;
      els["courses-empty"].hidden = false;
      D.renderStateBox(els["courses-empty"], {
        type: "empty",
        title: "Chưa có khóa học nào",
        message: "Thêm khóa học đầu tiên hoặc nạp lại chương trình mẫu từ db.json.",
        actionLabel: "Thêm khóa học",
        onAction: () => openCourseModal(null)
      });
      return;
    }

    if (!rows.length) {
      els["courses-table-wrap"].hidden = true;
      els["courses-empty"].hidden = false;
      D.renderStateBox(els["courses-empty"], {
        type: "empty",
        title: "Không tìm thấy khóa học phù hợp",
        message: "Thử từ khóa khác hoặc xóa bộ lọc để xem toàn bộ danh sách.",
        actionLabel: "Xóa bộ lọc",
        onAction: resetCourseFilters
      });
      return;
    }

    els["courses-empty"].hidden = true;
    els["courses-empty"].replaceChildren();
    els["courses-table-wrap"].hidden = false;
    els["courses-tbody"].innerHTML = rows.map(courseRowHtml).join("");
  }

  function courseRowHtml(course) {
    const selected = course.id === state.selectedCourseId;
    const teacherName = getTeacherName(course.teacherId);
    const chapters = getChaptersOfCourse(course.id);
    const archivedChapters = chapters.filter((ch) => ch.status === "archived").length;
    const activeChapters = chapters.length - archivedChapters;

    const safeCode = D.escapeHtml(course.code || "—");
    const safeTitle = D.escapeHtml(course.title || "");

    const statusBadge = course.status === "active"
      ? D.getStatusBadgeHtml("active")
      : D.getStatusBadgeHtml("archived", "Đã đóng");

    const toggleBtn = course.status === "active"
      ? `<button type="button" class="btn btn-ghost btn-sm btn-ghost--danger" data-action="close-course" data-id="${course.id}" aria-label="Đóng khóa học ${safeCode} — ${safeTitle}">Đóng</button>`
      : `<button type="button" class="btn btn-ghost btn-sm btn-ghost--success" data-action="reopen-course" data-id="${course.id}" aria-label="Mở lại khóa học ${safeCode} — ${safeTitle}">Mở lại</button>`;

    return `
      <tr data-id="${course.id}" class="${selected ? "is-selected" : ""}">
        <td>
          <div class="course-cell">
            <div class="course-cell-top">
              <span class="course-code">${safeCode}</span>
              <button type="button" class="course-title-btn" data-action="select-course" data-id="${course.id}" aria-current="${selected ? "true" : "false"}" title="Xem và cấu hình chương của khóa học này">${safeTitle}</button>
              ${selected ? '<span class="self-tag">Đang chọn</span>' : ""}
            </div>
            <span class="course-sub">#${course.id} · Tạo ${D.escapeHtml(D.formatDateTime(course.createdAt, { dateOnly: true }))}</span>
          </div>
        </td>
        <td>${teacherName ? D.escapeHtml(teacherName) : '<span class="text-muted">Chưa phân công</span>'}</td>
        <td>${Number(course.credits) || 0} TC</td>
        <td>
          <span class="chapter-count">${activeChapters} chương${archivedChapters ? `<small>${archivedChapters} lưu trữ</small>` : ""}</span>
        </td>
        <td>${statusBadge}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-action="edit-course" data-id="${course.id}" aria-label="Sửa khóa học ${safeCode} — ${safeTitle}">Sửa</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="manage-chapters" data-id="${course.id}" aria-label="Quản lý chương của khóa học ${safeCode} — ${safeTitle}">Chương</button>
            ${toggleBtn}
          </div>
        </td>
      </tr>`;
  }

  function selectCourse(id, { focus = "none" } = {}) {
    const course = state.courses.find((c) => c.id === Number(id));
    if (!course) return;

    const changed = state.selectedCourseId !== course.id;
    state.selectedCourseId = course.id;

    if (changed) {
      renderCourseTable();
      renderChapterPanel();
    }

    if (focus === "select") {
      const btn = els["courses-tbody"].querySelector(
        `[data-action="select-course"][data-id="${course.id}"]`
      );
      if (btn) btn.focus();
    } else if (focus === "chapter") {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      els["chapter-panel"].scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start"
      });
      els["chapters-heading"].focus({ preventScroll: true });
    }
  }

  function focusCourseAction(id, action) {
    const btn = els["courses-tbody"].querySelector(
      `[data-action="${action}"][data-id="${id}"]`
    );
    if (btn) btn.focus();
    return btn;
  }

  // ---------- 6. Modal khóa học ----------
  function showBanner(el, message) {
    el.textContent = message;
    el.hidden = false;
  }

  function hideBanner(el) {
    el.hidden = true;
    el.textContent = "";
  }

  function fillTeacherOptions(selectedTeacherId) {
    const teachers = state.users.filter((u) => u.role === "teacher");
    const list = teachers.slice();

    // Giảng viên đang gán vẫn hiển thị dù tài khoản đã bị vô hiệu hóa
    if (selectedTeacherId != null && !list.some((t) => t.id === Number(selectedTeacherId))) {
      const current = state.users.find((u) => u.id === Number(selectedTeacherId));
      if (current) list.push(current);
    }

    list.sort(
      (a, b) =>
        (a.status === "active" ? 0 : 1) - (b.status === "active" ? 0 : 1) || a.id - b.id
    );

    const options = ['<option value="">Chưa phân công</option>'];
    list.forEach((t) => {
      const suffix = t.status === "active" ? "" : " (đã vô hiệu hóa)";
      options.push(`<option value="${t.id}">${D.escapeHtml(t.fullName + suffix)}</option>`);
    });

    els["course-teacher"].innerHTML = options.join("");
    els["course-teacher"].value =
      selectedTeacherId != null ? String(selectedTeacherId) : "";
  }

  function openCourseModal(course) {
    state.editingCourseId = course ? course.id : null;
    const isEdit = Boolean(course);

    D.clearFormErrors(els["course-form"]);
    hideBanner(els["course-form-error"]);

    els["course-modal-title"].textContent = isEdit ? `Sửa khóa học #${course.id}` : "Thêm khóa học";
    els["course-modal-subtitle"].textContent = isEdit
      ? `${course.code} · ${course.title} — cập nhật thông tin khóa học.`
      : "Khóa học mới xuất hiện trong danh sách và có thể thêm chương ngay sau khi lưu.";

    els["course-code"].value = isEdit ? course.code : "";
    els["course-title"].value = isEdit ? course.title : "";
    els["course-credits"].value = isEdit ? String(course.credits) : "3";
    fillTeacherOptions(isEdit ? course.teacherId : null);
    els["course-status-input"].value = isEdit ? course.status : "active";

    UI.open(els["course-modal"], { initialFocus: "#course-code" });
  }

  function validateCourseForm() {
    const raw = {
      code: els["course-code"].value.trim().toUpperCase(),
      title: els["course-title"].value.trim().replace(/\s+/g, " "),
      creditsRaw: els["course-credits"].value.trim(),
      teacherRaw: els["course-teacher"].value,
      status: els["course-status-input"].value
    };

    const errors = [];

    if (!raw.code) {
      errors.push({ field: els["course-code"], message: "Vui lòng nhập mã khóa học." });
    } else if (!COURSE_CODE_PATTERN.test(raw.code)) {
      errors.push({
        field: els["course-code"],
        message: "Mã khóa học gồm 3 chữ cái và 3 chữ số (VD: CSE201)."
      });
    } else if (
      state.courses.some(
        (c) => c.id !== state.editingCourseId && String(c.code).toUpperCase() === raw.code
      )
    ) {
      errors.push({
        field: els["course-code"],
        message: "Mã khóa học này đã được dùng cho khóa học khác."
      });
    }

    if (!raw.title) {
      errors.push({ field: els["course-title"], message: "Vui lòng nhập tên khóa học." });
    } else if (raw.title.length < 5) {
      errors.push({ field: els["course-title"], message: "Tên khóa học cần ít nhất 5 ký tự." });
    }

    let credits = NaN;
    if (!raw.creditsRaw) {
      errors.push({ field: els["course-credits"], message: "Vui lòng nhập số tín chỉ." });
    } else {
      credits = Number(raw.creditsRaw);
      if (!Number.isInteger(credits) || credits < 1 || credits > MAX_CREDITS) {
        errors.push({
          field: els["course-credits"],
          message: `Số tín chỉ phải là số nguyên từ 1 đến ${MAX_CREDITS}.`
        });
      }
    }

    let teacherId = null;
    if (raw.teacherRaw !== "") {
      teacherId = Number(raw.teacherRaw);
      const teacher = state.users.find((u) => u.id === teacherId);
      if (!teacher || teacher.role !== "teacher") {
        errors.push({ field: els["course-teacher"], message: "Giảng viên phụ trách không hợp lệ." });
      }
    }

    if (!COURSE_STATUSES.includes(raw.status)) {
      errors.push({ field: els["course-status-input"], message: "Trạng thái khóa học không hợp lệ." });
    }

    return {
      values: {
        code: raw.code,
        title: raw.title,
        credits,
        teacherId,
        status: raw.status
      },
      errors
    };
  }

  function saveCourse(event) {
    event.preventDefault();
    D.clearFormErrors(els["course-form"]);
    hideBanner(els["course-form-error"]);

    const { values, errors } = validateCourseForm();

    if (errors.length) {
      errors.forEach(({ field, message }) => D.setFieldError(field, message));
      errors[0].field.focus();
      return;
    }

    let saved;
    let wasEdit = false;

    if (state.editingCourseId) {
      const idx = state.courses.findIndex((c) => c.id === state.editingCourseId);
      if (idx < 0) {
        showBanner(els["course-form-error"], "Khóa học không còn tồn tại trong danh sách.");
        return;
      }
      wasEdit = true;
      saved = { ...state.courses[idx], ...values };
      state.courses.splice(idx, 1, saved);
    } else {
      saved = {
        id: Store.nextId(state.courses),
        ...values,
        createdAt: new Date().toISOString()
      };
      state.courses.push(saved);
    }
    // Chọn khóa học vừa lưu để bảng chương bên dưới luôn khớp với khóa đang thao tác
    state.selectedCourseId = saved.id;

    Store.saveCollection("courses", state.courses);
    UI.close(els["course-modal"]);

    // Nếu bộ lọc đang che khóa học vừa lưu thì xóa lọc để người dùng thấy ngay
    if (!getFilteredCourses().some((c) => c.id === saved.id)) {
      els["course-search"].value = "";
      els["course-status"].value = "all";
    }

    renderSummary();
    renderCourseTable();
    renderChapterPanel();

    D.showToast(
      wasEdit
        ? `Đã cập nhật khóa học ${saved.code} — ${saved.title}.`
        : `Đã thêm khóa học ${saved.code} — ${saved.title}. Có thể thêm chương ngay bên dưới.`,
      "success"
    );

    // Đợi DLUI trả focus về nút mở modal xong mới chuyển focus sang dòng vừa lưu
    window.setTimeout(() => {
      if (!focusCourseAction(saved.id, "edit-course") && wasEdit) {
        els["btn-add-course"].focus();
      }
    }, 0);
  }

  async function closeCourse(course, triggerBtn) {
    const chapterCount = getChaptersOfCourse(course.id).length;

    const ok = await UI.confirm({
      title: `Đóng khóa học "${course.title}"?`,
      message: `Khóa học ${course.code} sẽ chuyển sang trạng thái "Đã đóng" và ẩn khỏi danh sách học phần đang mở. ${chapterCount} chương cùng bài giảng, bài tập bên trong vẫn được giữ nguyên và có thể mở lại bất cứ lúc nào.`,
      confirmLabel: "Đóng khóa học",
      cancelLabel: "Hủy",
      tone: "danger"
    });

    if (!ok) {
      // DLUI trả focus về phần tử mở hộp thoại bằng setTimeout(0); hẹn giờ sau để nút kích hoạt được ưu tiên
      window.setTimeout(() => {
        if (triggerBtn && document.contains(triggerBtn)) triggerBtn.focus();
      }, 0);
      return;
    }

    course.status = "archived";
    Store.saveCollection("courses", state.courses);
    renderSummary();
    renderCourseTable();
    renderChapterPanel();
    D.showToast(`Đã đóng khóa học ${course.code} — ${course.title}.`, "success");
    focusCourseAction(course.id, "reopen-course") || els["btn-add-course"].focus();
  }

  function reopenCourse(course) {
    course.status = "active";
    Store.saveCollection("courses", state.courses);
    renderSummary();
    renderCourseTable();
    renderChapterPanel();
    D.showToast(`Đã mở lại khóa học ${course.code} — ${course.title}.`, "success");
    focusCourseAction(course.id, "close-course") || els["btn-add-course"].focus();
  }

  // ---------- 7. Tab Khóa học: chương học ----------
  function renderChapterPanel() {
    const course = state.courses.find((c) => c.id === state.selectedCourseId) || null;

    els["chapter-archived-note"].hidden = !course || course.status !== "archived";

    if (!course) {
      els["chapter-course-badge"].textContent = "Chưa chọn khóa học";
      els["btn-add-chapter"].disabled = true;
      els["chapters-list"].hidden = true;
      els["chapters-list"].replaceChildren();
      els["chapters-empty"].hidden = false;
      D.renderStateBox(els["chapters-empty"], {
        type: "empty",
        title: "Chưa có khóa học để cấu hình",
        message: "Thêm khóa học đầu tiên để bắt đầu tạo chương học.",
        actionLabel: "Thêm khóa học",
        onAction: () => openCourseModal(null)
      });
      return;
    }

    els["chapter-course-badge"].textContent = `${course.code} · ${course.title}`;
    els["btn-add-chapter"].disabled = false;

    const chapters = getChaptersOfCourse(course.id);

    if (!chapters.length) {
      els["chapters-list"].hidden = true;
      els["chapters-list"].replaceChildren();
      els["chapters-empty"].hidden = false;
      D.renderStateBox(els["chapters-empty"], {
        type: "empty",
        title: `Khóa học ${course.code} chưa có chương nào`,
        message: "Thêm chương đầu tiên để giảng viên có thể gắn bài giảng và bài tập vào chương.",
        actionLabel: "Thêm chương đầu tiên",
        onAction: () => openChapterModal(null)
      });
      return;
    }

    els["chapters-empty"].hidden = true;
    els["chapters-empty"].replaceChildren();
    els["chapters-list"].hidden = false;
    els["chapters-list"].innerHTML = chapters
      .map((chapter, index) => chapterItemHtml(chapter, index, chapters.length))
      .join("");
  }

  function chapterItemHtml(chapter, index, total) {
    const lessonCount = state.lessons.filter((l) => l.chapterId === chapter.id).length;
    const exerciseCount = state.exercises.filter((ex) => ex.chapterId === chapter.id).length;
    const publicCount = state.lessons.filter(
      (l) => l.chapterId === chapter.id && l.isPublic
    ).length;
    const archived = chapter.status === "archived";

    const metaParts = [
      `${lessonCount} bài giảng`,
      `${exerciseCount} bài tập`,
      publicCount ? `${publicCount} công khai` : null
    ]
      .filter(Boolean)
      .join(" · ");

    const safeTitle = D.escapeHtml(chapter.title);

    return `
      <li class="chapter-item${archived ? " is-archived" : ""}" data-id="${chapter.id}">
        <span class="chapter-order" aria-hidden="true">${index + 1}</span>
        <div class="chapter-main">
          <span class="chapter-title">${safeTitle}</span>
          <span class="chapter-meta">${metaParts}</span>
        </div>
        ${archived ? D.getStatusBadgeHtml("archived") : ""}
        <div class="row-actions">
          <button type="button" class="btn btn-ghost btn-sm chapter-move" data-action="move-up" data-id="${chapter.id}" aria-label="Đưa chương ${safeTitle} lên trước" ${index === 0 ? "disabled" : ""}><span aria-hidden="true">↑</span></button>
          <button type="button" class="btn btn-ghost btn-sm chapter-move" data-action="move-down" data-id="${chapter.id}" aria-label="Đưa chương ${safeTitle} xuống sau" ${index === total - 1 ? "disabled" : ""}><span aria-hidden="true">↓</span></button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="edit-chapter" data-id="${chapter.id}" aria-label="Sửa chương ${safeTitle}">Sửa</button>
          ${archived
            ? `<button type="button" class="btn btn-ghost btn-sm btn-ghost--success" data-action="restore-chapter" data-id="${chapter.id}" aria-label="Khôi phục chương ${safeTitle}">Khôi phục</button>`
            : `<button type="button" class="btn btn-ghost btn-sm btn-ghost--danger" data-action="archive-chapter" data-id="${chapter.id}" aria-label="Lưu trữ chương ${safeTitle}">Lưu trữ</button>`}
        </div>
      </li>`;
  }

  function findChapterAction(id, action) {
    return els["chapters-list"].querySelector(`[data-action="${action}"][data-id="${id}"]`);
  }

  function focusChapter(id, action) {
    const btn = findChapterAction(id, action);
    if (btn) btn.focus();
    return btn;
  }

  function moveChapter(chapter, direction) {
    const list = getChaptersOfCourse(chapter.courseId);
    const index = list.findIndex((ch) => ch.id === chapter.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= list.length) return;

    const reordered = list.slice();
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    reordered.forEach((ch, i) => {
      ch.order = i + 1;
    });

    Store.saveCollection("chapters", state.chapters);
    renderChapterPanel();
    renderCourseTable();
    renderPublicLessons();

    D.showToast(
      direction < 0
        ? `Đã đưa "${chapter.title}" lên trước.`
        : `Đã đưa "${chapter.title}" xuống sau.`,
      "info",
      2000
    );

    // Giữ focus trên nút vừa bấm; nếu bị vô hiệu hóa ở đầu/cuối danh sách thì chuyển sang nút còn lại
    const movedBtn = findChapterAction(chapter.id, direction < 0 ? "move-up" : "move-down");
    if (movedBtn && !movedBtn.disabled) {
      movedBtn.focus();
      return;
    }
    const otherBtn = findChapterAction(chapter.id, direction < 0 ? "move-down" : "move-up");
    if (otherBtn) {
      otherBtn.focus();
      return;
    }
    focusChapter(chapter.id, "edit-chapter");
  }

  async function archiveChapter(chapter, triggerBtn) {
    const lessonCount = state.lessons.filter((l) => l.chapterId === chapter.id).length;
    const exerciseCount = state.exercises.filter((ex) => ex.chapterId === chapter.id).length;

    const ok = await UI.confirm({
      title: `Lưu trữ chương "${chapter.title}"?`,
      message: `Chương sẽ bị ẩn khỏi danh sách học của sinh viên. ${lessonCount} bài giảng và ${exerciseCount} bài tập bên trong vẫn được giữ nguyên và có thể khôi phục bất cứ lúc nào.`,
      confirmLabel: "Lưu trữ",
      cancelLabel: "Hủy",
      tone: "danger"
    });

    if (!ok) {
      // DLUI trả focus về phần tử mở hộp thoại bằng setTimeout(0); hẹn giờ sau để nút kích hoạt được ưu tiên
      window.setTimeout(() => {
        if (triggerBtn && document.contains(triggerBtn)) triggerBtn.focus();
      }, 0);
      return;
    }

    chapter.status = "archived";
    Store.saveCollection("chapters", state.chapters);
    renderSummary();
    renderCourseTable();
    renderChapterPanel();
    renderPublicLessons();
    D.showToast(`Đã lưu trữ chương "${chapter.title}".`, "success");
    focusChapter(chapter.id, "restore-chapter");
  }

  function restoreChapter(chapter) {
    chapter.status = "active";
    Store.saveCollection("chapters", state.chapters);
    renderSummary();
    renderCourseTable();
    renderChapterPanel();
    renderPublicLessons();
    D.showToast(`Đã khôi phục chương "${chapter.title}".`, "success");
    focusChapter(chapter.id, "archive-chapter");
  }

  // ---------- 8. Modal chương học ----------
  function openChapterModal(chapter) {
    const course = state.courses.find((c) => c.id === state.selectedCourseId);
    if (!course) {
      D.showToast("Hãy chọn một khóa học trước khi thêm chương.", "error");
      return;
    }

    state.editingChapterId = chapter ? chapter.id : null;
    const isEdit = Boolean(chapter);

    D.clearFormErrors(els["chapter-form"]);
    hideBanner(els["chapter-form-error"]);

    const nextPosition = getChaptersOfCourse(course.id).length + 1;
    els["chapter-modal-title"].textContent = isEdit ? `Sửa chương #${chapter.id}` : "Thêm chương";
    els["chapter-modal-subtitle"].textContent = isEdit
      ? `Thuộc khóa ${course.code} · ${course.title}`
      : `Khóa ${course.code} · ${course.title} — chương mới xếp vào vị trí ${nextPosition}.`;

    els["chapter-title"].value = isEdit ? chapter.title : "";
    els["chapter-status"].value = isEdit ? chapter.status : "active";

    UI.open(els["chapter-modal"], { initialFocus: "#chapter-title" });
  }

  function validateChapterForm() {
    const title = els["chapter-title"].value.trim().replace(/\s+/g, " ");
    const status = els["chapter-status"].value;
    const course = state.courses.find((c) => c.id === state.selectedCourseId);

    const errors = [];
    let formError = "";

    if (!course) {
      formError = "Chưa chọn khóa học. Hãy đóng hộp thoại và chọn một khóa học trong danh sách.";
    }

    if (!title) {
      errors.push({ field: els["chapter-title"], message: "Vui lòng nhập tên chương." });
    } else if (title.length < 3) {
      errors.push({ field: els["chapter-title"], message: "Tên chương cần ít nhất 3 ký tự." });
    } else if (course) {
      const normalized = Store.normalizeText(title);
      const duplicated = state.chapters.some(
        (ch) =>
          ch.courseId === course.id &&
          ch.id !== state.editingChapterId &&
          Store.normalizeText(ch.title) === normalized
      );
      if (duplicated) {
        errors.push({
          field: els["chapter-title"],
          message: "Khóa học này đã có chương cùng tên."
        });
      }
    }

    if (!CHAPTER_STATUSES.includes(status)) {
      errors.push({ field: els["chapter-status"], message: "Trạng thái chương không hợp lệ." });
    }

    return { values: { title, status }, errors, formError };
  }

  function saveChapter(event) {
    event.preventDefault();
    D.clearFormErrors(els["chapter-form"]);
    hideBanner(els["chapter-form-error"]);

    const { values, errors, formError } = validateChapterForm();

    if (errors.length) {
      errors.forEach(({ field, message }) => D.setFieldError(field, message));
      errors[0].field.focus();
      return;
    }
    if (formError) {
      showBanner(els["chapter-form-error"], formError);
      return;
    }

    const course = state.courses.find((c) => c.id === state.selectedCourseId);
    let saved;
    let wasEdit = false;

    if (state.editingChapterId) {
      const idx = state.chapters.findIndex((ch) => ch.id === state.editingChapterId);
      if (idx < 0) {
        showBanner(els["chapter-form-error"], "Chương không còn tồn tại trong danh sách.");
        return;
      }
      wasEdit = true;
      saved = { ...state.chapters[idx], ...values };
      state.chapters.splice(idx, 1, saved);
    } else {
      const siblings = getChaptersOfCourse(course.id);
      const maxOrder = siblings.reduce((max, ch) => Math.max(max, Number(ch.order) || 0), 0);
      saved = {
        id: Store.nextId(state.chapters),
        courseId: course.id,
        order: maxOrder + 1,
        title: values.title,
        status: values.status
      };
      state.chapters.push(saved);
    }

    Store.saveCollection("chapters", state.chapters);
    UI.close(els["chapter-modal"]);

    renderSummary();
    renderCourseTable();
    renderChapterPanel();
    renderPublicLessons();

    D.showToast(
      wasEdit
        ? `Đã cập nhật chương "${saved.title}".`
        : `Đã thêm chương "${saved.title}" vào khóa ${course.code}.`,
      "success"
    );

    window.setTimeout(() => {
      if (!focusChapter(saved.id, "edit-chapter")) els["btn-add-chapter"].focus();
    }, 0);
  }

  // ---------- 9. Tab Dataset mẫu ----------
  function getDatasetTables() {
    const data = (state.dataset && state.dataset.data) || {};
    return Object.keys(data).filter((name) => Array.isArray(data[name]));
  }

  function getDatasetTotalRows() {
    const data = (state.dataset && state.dataset.data) || {};
    return getDatasetTables().reduce((sum, name) => sum + data[name].length, 0);
  }

  function renderDataset() {
    const ds = state.dataset || { data: {}, source: "fallback", loadedAt: null };
    const data = ds.data || {};
    const tables = getDatasetTables();
    const totalRows = getDatasetTotalRows();

    const fromFile = ds.source === "file";
    els["dataset-source"].textContent = fromFile
      ? "Nguồn: assets/data/sql-sample.json"
      : "Nguồn: bản dự phòng (không đọc được tệp)";
    els["dataset-source"].className = `badge ${fromFile ? "badge-success" : "badge-pending"}`;
    els["dataset-tables"].textContent = `${tables.length} bảng`;
    els["dataset-rows"].textContent = `${totalRows} dòng`;
    els["dataset-loaded-at"].textContent = ds.loadedAt
      ? `Nạp lúc ${D.formatDateTime(ds.loadedAt)}`
      : "Chưa nạp dữ liệu";

    if (!tables.length) {
      els["dataset-grid"].hidden = true;
      els["dataset-grid"].replaceChildren();
      els["dataset-empty"].hidden = false;
      D.renderStateBox(els["dataset-empty"], {
        type: "empty",
        title: "Dataset mẫu đang trống",
        message: "Không tìm thấy bảng nào trong assets/data/sql-sample.json. Thử nạp lại dataset.",
        actionLabel: "Nạp lại dataset",
        onAction: () => reloadDataset()
      });
      return;
    }

    els["dataset-empty"].hidden = true;
    els["dataset-empty"].replaceChildren();
    els["dataset-grid"].hidden = false;
    els["dataset-grid"].innerHTML = tables
      .map((name) => datasetCardHtml(name, data[name]))
      .join("");
  }

  function datasetCardHtml(name, rows) {
    const meta = DATASET_META[name] || null;
    const label = meta ? meta.label : "Bảng dữ liệu";
    const columns = rows.length
      ? Object.keys(rows[0])
      : meta
        ? Object.keys(meta.columns)
        : [];
    const safeName = D.escapeHtml(name);

    const colList = columns
      .map((col) => {
        const info = meta && meta.columns[col] ? meta.columns[col] : {};
        const keyBadge = info.key === "PK"
          ? '<span class="key-badge key-badge--pk">PK</span>'
          : info.key === "FK"
            ? '<span class="key-badge key-badge--fk">FK</span>'
            : "";
        const ref = info.ref
          ? `<span class="dataset-col-ref">→ ${D.escapeHtml(info.ref)}</span>`
          : "";
        return `<li class="dataset-col">${D.escapeHtml(col)}${keyBadge}${ref}</li>`;
      })
      .join("");

    const body = rows.length
      ? `<div class="table-wrap">
          <table class="data-table dataset-table">
            <caption class="sr-only">Xem trước dữ liệu bảng ${safeName}</caption>
            <thead>
              <tr>${columns.map((col) => `<th scope="col">${D.escapeHtml(col)}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row) =>
                    `<tr>${columns.map((col) => `<td>${D.escapeHtml(row[col])}</td>`).join("")}</tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`
      : `<p class="table-note">Bảng chưa có dòng dữ liệu nào.</p>`;

    return `
      <article class="lab-panel dataset-card" aria-labelledby="dataset-title-${safeName}">
        <div class="lab-panel-header">
          <h3 class="dataset-card-title" id="dataset-title-${safeName}">
            <span class="dataset-table-name">${safeName}</span>
            <span class="dataset-table-label">${D.escapeHtml(label)}</span>
          </h3>
          <span class="badge badge-info">${rows.length} dòng</span>
        </div>
        <div class="lab-panel-body">
          <ul class="dataset-cols" aria-label="Cột và khóa của bảng ${safeName}">${colList}</ul>
          ${body}
        </div>
      </article>`;
  }

  async function reloadDataset() {
    els["btn-reload-dataset"].disabled = true;
    try {
      state.dataset = await Store.loadDataset({ force: true });
      renderDataset();
      renderSummary();
      const fromFile = state.dataset.source === "file";
      D.showToast(
        fromFile
          ? `Đã nạp lại dataset: ${getDatasetTables().length} bảng, ${getDatasetTotalRows()} dòng.`
          : "Không đọc được tệp sql-sample.json — đang dùng bản dự phòng.",
        fromFile ? "success" : "info"
      );
    } finally {
      els["btn-reload-dataset"].disabled = false;
      els["btn-reload-dataset"].focus();
    }
  }

  // ---------- 10. Tab Quyền truy cập ----------
  function getRadioValue(name) {
    const checked = els["access-form"].querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : "";
  }

  function setRadioValue(name, value) {
    els["access-form"].querySelectorAll(`input[name="${name}"]`).forEach((input) => {
      input.checked = input.value === value;
    });
  }

  function applyAccessForm(access) {
    setRadioValue("access-mode", access.mode);
    setRadioValue("access-visibility", access.visibility);
    els["sw-self-register"].checked = Boolean(access.allowSelfRegister);
    els["sw-require-login"].checked = Boolean(access.requireLoginToSave);
    els["sw-guest-feedback"].checked = Boolean(access.allowGuestFeedback);
    state.accessDirty = false;
    els["access-dirty"].hidden = true;
  }

  function loadAccess() {
    const settings = Store.getSettings();
    state.access = { ...settings.access };
    applyAccessForm(state.access);
  }

  function collectAccessForm() {
    return {
      visibility: getRadioValue("access-visibility"),
      allowSelfRegister: els["sw-self-register"].checked,
      requireLoginToSave: els["sw-require-login"].checked,
      allowGuestFeedback: els["sw-guest-feedback"].checked,
      mode: getRadioValue("access-mode")
    };
  }

  function updateAccessDirty() {
    const current = collectAccessForm();
    const saved = state.access || {};
    const dirty = ["visibility", "allowSelfRegister", "requireLoginToSave", "allowGuestFeedback", "mode"].some(
      (key) => current[key] !== saved[key]
    );
    state.accessDirty = dirty;
    els["access-dirty"].hidden = !dirty;
  }

  function renderAccessMeta() {
    const access = state.access || Store.getSettings().access;
    const isMaintenance = access.mode === "maintenance";
    const badge = els["access-mode-badge"];
    badge.textContent = MODE_LABELS[access.mode] || MODE_LABELS.normal;
    badge.className = `badge ${isMaintenance ? "badge-pending" : "badge-success"}`;
  }

  function saveAccess(event) {
    event.preventDefault();
    hideBanner(els["access-error"]);

    const access = collectAccessForm();
    const problems = [];
    if (!ACCESS_MODES.includes(access.mode)) {
      problems.push("Chế độ hệ thống không hợp lệ.");
    }
    if (!ACCESS_VISIBILITIES.includes(access.visibility)) {
      problems.push("Phạm vi hiển thị khóa học không hợp lệ.");
    }
    if (problems.length) {
      showBanner(els["access-error"], problems.join(" "));
      els["access-error"].focus?.();
      return;
    }

    Store.saveSettings({ access });
    state.access = { ...access };
    state.accessDirty = false;
    els["access-dirty"].hidden = true;

    renderSummary();
    renderAccessMeta();

    D.showToast(
      access.mode === "maintenance"
        ? "Đã lưu cấu hình quyền truy cập. Hệ thống đang ở chế độ Bảo trì."
        : "Đã lưu cấu hình quyền truy cập.",
      "success"
    );
    els["btn-save-access"].focus();
  }

  function resetAccess() {
    const defaults = { ...Store.DEFAULT_SETTINGS.access };
    const next = Store.saveSettings({ access: defaults });
    state.access = { ...next.access };
    applyAccessForm(next.access);
    hideBanner(els["access-error"]);

    renderSummary();
    renderAccessMeta();

    D.showToast("Đã khôi phục cấu hình quyền truy cập mặc định.", "success");
    els["btn-save-access"].focus();
  }

  function renderPublicLessons() {
    const chaptersSorted = state.chapters
      .slice()
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || a.id - b.id);
    const chapterPosition = new Map(chaptersSorted.map((ch, i) => [ch.id, i + 1]));

    const lessons = state.lessons.slice().sort((a, b) => {
      const pa = chapterPosition.get(a.chapterId) || 999;
      const pb = chapterPosition.get(b.chapterId) || 999;
      return pa - pb || a.id - b.id;
    });

    const publicCount = lessons.filter((l) => l.isPublic).length;
    els["public-lessons-badge"].textContent = `${publicCount} / ${lessons.length} công khai`;

    if (!lessons.length) {
      els["public-lessons-list"].hidden = true;
      els["public-lessons-list"].replaceChildren();
      els["lessons-empty"].hidden = false;
      D.renderStateBox(els["lessons-empty"], {
        type: "empty",
        title: "Chưa có bài giảng nào",
        message: "Bài giảng do giảng viên tạo sẽ hiện ở đây để bật hoặc tắt công khai cho khách xem thử."
      });
      return;
    }

    els["lessons-empty"].hidden = true;
    els["lessons-empty"].replaceChildren();
    els["public-lessons-list"].hidden = false;

    els["public-lessons-list"].innerHTML = lessons
      .map((lesson) => {
        const chapter = state.chapters.find((ch) => ch.id === lesson.chapterId);
        const chapterArchived = Boolean(chapter && chapter.status === "archived");
        const typeLabel = LESSON_TYPE_LABELS[lesson.type] || "Bài giảng";
        const chapterLabel = chapter
          ? `Chương ${chapterPosition.get(chapter.id)} · ${D.escapeHtml(chapter.title)}`
          : "Chưa gắn chương";
        const titleId = `lesson-public-title-${lesson.id}`;

        return `
          <div class="lesson-row">
            <div class="lesson-text">
              <span class="lesson-title" id="${titleId}">${D.escapeHtml(lesson.title)}</span>
              <span class="lesson-meta">
                <span>${chapterLabel}</span>
                <span aria-hidden="true">·</span>
                <span>${D.escapeHtml(typeLabel)} · ${Number(lesson.durationMin) || 0} phút</span>
                ${D.getStatusBadgeHtml(lesson.status || "published")}
                ${chapterArchived ? '<span class="badge badge-disabled">Chương đã lưu trữ</span>' : ""}
              </span>
            </div>
            <label class="switch">
              <input type="checkbox" class="lesson-public-toggle" data-id="${lesson.id}" ${lesson.isPublic ? "checked" : ""} aria-labelledby="${titleId}">
              <span class="switch-track" aria-hidden="true"></span>
            </label>
          </div>`;
      })
      .join("");
  }

  init();
})();
