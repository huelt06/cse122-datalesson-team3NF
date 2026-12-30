/* =========================================================
   DataLesson (CSE122) — Bảng điều khiển quản trị (TASK-15)
   Tệp: js/modules/admin-dashboard.js
   ========================================================= */

(() => {
  "use strict";

  const D = window.DataLesson;
  const S = window.DLSession;
  const Store = window.DLStore;

  const DEMO_ADMIN = {
    userId: 1,
    role: "admin",
    fullName: "Quản trị hệ thống",
    email: "admin@datalesson.edu.vn",
    className: null,
    loginAt: null
  };

  const ROLE_ORDER = ["admin", "teacher", "student"];
  const SUBMISSION_STATUSES = [
    { key: "pending", label: "Đang chờ" },
    { key: "passed", label: "Đạt" },
    { key: "failed", label: "Chưa đạt" },
    { key: "rejected", label: "Bị từ chối" },
    { key: "archived", label: "Đã lưu trữ" }
  ];

  const state = {
    session: null,
    demo: true,
    currentUser: DEMO_ADMIN,
    db: null,
    source: "api",
    overrides: [],
    settings: null,
    dataset: null,
    simulate: ""
  };

  const els = {};
  let resetArmed = false;
  let resetTimer = null;

  const $ = (id) => document.getElementById(id);

  // ---------- 1. Khởi tạo ----------
  async function init() {
    if (!(await S.prepare())) return;
    // Chặn truy cập sai vai trò: phiên không phải Admin sẽ chuyển sang 403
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
          className: guard.session.className,
          loginAt: guard.session.loginAt
        }
      : DEMO_ADMIN;

    cacheElements();
    renderIdentity();
    bindEvents();

    state.simulate = Store.simulatedState();
    if (state.simulate) els["state-simulation"].value = state.simulate;

    refresh();
  }

  function cacheElements() {
    [
      "sidebar-avatar", "sidebar-user-name", "sidebar-user-role", "btn-logout",
      "session-area", "admin-greeting", "state-simulation", "btn-refresh",
      "maintenance-banner", "dashboard-state", "dashboard-content",
      "stat-users", "stat-users-sub", "stat-courses", "stat-courses-sub",
      "stat-pending", "stat-pending-sub", "stat-sql", "stat-sql-sub",
      "roles-total-label", "role-donut", "role-legend",
      "subs-total-label", "submission-bars", "submission-bars-body",
      "activity-table-wrap", "activity-tbody", "activity-empty",
      "system-health-badge", "system-status-list", "btn-reset-data"
    ].forEach((id) => {
      els[id] = $(id);
    });
  }

  function renderIdentity() {
    const user = state.currentUser;

    els["admin-greeting"].textContent = state.demo ? "Quản trị Demo" : user.fullName;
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
      setTimeout(() => {
        window.location.href = "../shared/login.html";
      }, 450);
    });

    els["state-simulation"].addEventListener("change", () => {
      state.simulate = els["state-simulation"].value;
      syncSimulationToUrl();
      refresh();
    });

    els["btn-refresh"].addEventListener("click", () => {
      els["state-simulation"].value = "";
      state.simulate = "";
      syncSimulationToUrl();
      refresh({ force: true, announce: true });
    });

    els["btn-reset-data"].addEventListener("click", () => {
      if (!resetArmed) {
        resetArmed = true;
        els["btn-reset-data"].textContent = "Bấm lần nữa để xác nhận đặt lại";
        D.showToast("Bấm thêm lần nữa để xóa dữ liệu chỉnh sửa cục bộ và khôi phục db.json.", "warning");
        resetTimer = setTimeout(disarmReset, 4000);
        return;
      }
      disarmReset();
      Store.resetData();
      els["state-simulation"].value = "";
      state.simulate = "";
      syncSimulationToUrl();
      refresh({ force: true }).then(() => {
        D.showToast("Đã đặt lại dữ liệu mẫu về db.json gốc.", "success");
      });
    });
  }

  function disarmReset() {
    resetArmed = false;
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = null;
    els["btn-reset-data"].textContent = "Đặt lại dữ liệu mẫu";
  }

  function syncSimulationToUrl() {
    try {
      const url = new URL(window.location.href);
      if (state.simulate) url.searchParams.set("state", state.simulate);
      else url.searchParams.delete("state");
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* Bỏ qua nếu trình duyệt chặn history */
    }
  }

  // ---------- 2. Nạp dữ liệu & các trạng thái ----------
  async function refresh({ force = false, announce = false } = {}) {
    state.simulate = els["state-simulation"].value || "";

    if (state.simulate === "loading") {
      showState("loading");
      return;
    }
    if (state.simulate === "error") {
      showState("error");
      return;
    }
    if (state.simulate === "empty") {
      showState("empty");
      return;
    }

    showState("loading");

    try {
      const res = await Store.load({ force });
      const backend = window.DLBackend;
      state.demoUsers = backend.enabled ? res.db.users : null;
      state.db = backend.enabled ? { ...res.db, users: (await backend.users.list()).users } : res.db;
      state.source = res.source;
      state.overrides = Object.keys(res.overrides || {});
      state.settings = Store.getSettings();

      render();
      showContent();

      if (announce) {
        D.showToast(
          state.source === "api"
            ? "Đã làm mới dữ liệu từ db.json."
            : "Đã làm mới từ bản dự phòng (không gọi được db.json).",
          "success"
        );
      }
    } catch {
      showState("error");
    }
  }

  function showState(kind) {
    els["dashboard-content"].hidden = true;
    els["dashboard-state"].hidden = false;

    if (kind === "loading") {
      D.renderStateBox(els["dashboard-state"], {
        type: "loading",
        title: "Đang tải dữ liệu tổng hợp...",
        message: "Đang tổng hợp users, courses, submissions và hoạt động gần đây."
      });
      return;
    }

    if (kind === "empty") {
      D.renderStateBox(els["dashboard-state"], {
        type: "empty",
        title: "Chưa có dữ liệu tổng hợp",
        message: "db.json hiện không có bản ghi nào để thống kê. Bạn có thể nạp lại dữ liệu mẫu để tiếp tục.",
        actionLabel: "Nạp lại dữ liệu mẫu",
        onAction: () => {
          Store.resetData();
          els["state-simulation"].value = "";
          state.simulate = "";
          syncSimulationToUrl();
          refresh({ force: true });
        }
      });
      return;
    }

    D.renderStateBox(els["dashboard-state"], {
      type: "error",
      title: "Không thể tải dữ liệu tổng hợp",
      message: "Không đọc được db.json hoặc bản dự phòng. Kiểm tra lại tệp dữ liệu rồi thử lại.",
      actionLabel: "Thử lại",
      onAction: () => {
        els["state-simulation"].value = "";
        state.simulate = "";
        syncSimulationToUrl();
        refresh({ force: true });
      }
    });
  }

  function showContent() {
    els["dashboard-state"].hidden = true;
    els["dashboard-content"].hidden = false;
  }

  // ---------- 3. Hiển thị toàn bộ số liệu ----------
  function render() {
    const db = state.db;

    renderMaintenance();
    renderStats(db);
    renderRoleChart(db);
    renderSubmissionBars(db);
    renderErCounts(db);
    renderActivity(db);
    renderSystemStatus();
    loadDatasetIntoStatus();
  }

  function renderMaintenance() {
    const maintenance = state.settings && state.settings.access.mode === "maintenance";
    els["maintenance-banner"].hidden = !maintenance;

    els["system-health-badge"].className = `badge ${maintenance ? "badge-pending" : "badge-success"}`;
    els["system-health-badge"].textContent = maintenance ? "Bảo trì" : "Ổn định";
  }

  function renderStats(db) {
    const users = db.users || [];
    const courses = db.courses || [];
    const submissions = db.submissions || [];
    const queries = db.sqlQueries || [];

    const activeUsers = users.filter((u) => u.status === "active").length;
    const disabledUsers = users.filter((u) => u.status === "disabled").length;
    const activeCourses = courses.filter((c) => c.status === "active").length;
    const archivedCourses = courses.filter((c) => c.status === "archived").length;
    const pending = submissions.filter((s) => s.status === "pending").length;
    const sqlOk = queries.filter((q) => q.status === "success").length;
    const sqlErr = queries.filter((q) => q.status === "error").length;

    els["stat-users"].textContent = users.length;
    els["stat-users-sub"].textContent = `${activeUsers} đang hoạt động · ${disabledUsers} vô hiệu hóa`;

    els["stat-courses"].textContent = courses.length;
    els["stat-courses-sub"].textContent = `${activeCourses} đang mở · ${archivedCourses} lưu trữ`;

    els["stat-pending"].textContent = pending;
    els["stat-pending-sub"].textContent = `trên tổng ${submissions.length} bài nộp`;

    els["stat-sql"].textContent = queries.length;
    els["stat-sql-sub"].textContent = `${sqlOk} thành công · ${sqlErr} lỗi`;
  }

  // Biểu đồ tròn (SVG) cơ cấu tài khoản theo vai trò
  function renderRoleChart(db) {
    const users = db.users || [];
    const counts = { admin: 0, teacher: 0, student: 0 };
    users.forEach((u) => {
      if (u.role in counts) counts[u.role] += 1;
    });

    const total = users.length;
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segments = ROLE_ORDER.map((role) => {
      const count = counts[role];
      if (!count || !total) return "";
      const length = (count / total) * circumference;
      const circle = `
        <circle class="donut-seg donut-seg--${role}" cx="80" cy="80" r="${radius}"
          stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}"
          transform="rotate(-90 80 80)"></circle>`;
      offset += length;
      return circle;
    }).join("");

    els["role-donut"].innerHTML = `
      <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
        <circle class="donut-track" cx="80" cy="80" r="${radius}"></circle>
        ${segments}
        <text class="donut-center-value" x="80" y="78" text-anchor="middle">${total}</text>
        <text class="donut-center-label" x="80" y="96" text-anchor="middle">tài khoản</text>
      </svg>`;

    els["role-donut"].setAttribute(
      "aria-label",
      `Biểu đồ tròn cơ cấu tài khoản: ${ROLE_ORDER.map((r) => `${S.roleLabel(r)} ${counts[r]}`).join(", ")}.`
    );

    els["role-legend"].innerHTML = ROLE_ORDER.map((role) => {
      const pct = total ? Math.round((counts[role] / total) * 100) : 0;
      return `
        <li class="legend-item">
          <span class="legend-dot legend-dot--${role}" aria-hidden="true"></span>
          <span class="legend-name">${S.roleLabel(role)}</span>
          <span class="legend-meta">${counts[role]} · ${pct}%</span>
        </li>`;
    }).join("");

    els["roles-total-label"].textContent = `Tổng ${total} tài khoản`;
  }

  // Biểu đồ thanh trạng thái bài nộp
  function renderSubmissionBars(db) {
    const submissions = db.submissions || [];
    const total = submissions.length;
    const counts = {};

    SUBMISSION_STATUSES.forEach((item) => {
      counts[item.key] = submissions.filter((s) => s.status === item.key).length;
    });

    const max = Math.max(1, ...Object.values(counts));
    els["subs-total-label"].textContent = `Tổng ${total} bài nộp`;

    let emptyBox = $("subs-empty-box");
    if (!total) {
      els["submission-bars"].hidden = true;
      if (!emptyBox) {
        emptyBox = document.createElement("div");
        emptyBox.id = "subs-empty-box";
        emptyBox.className = "state-box state-box--empty";
        emptyBox.innerHTML = "<span>Chưa có bài nộp nào trong hệ thống.</span>";
        els["submission-bars-body"].insertBefore(emptyBox, els["submission-bars"]);
      }
      emptyBox.hidden = false;
      return;
    }

    if (emptyBox) emptyBox.hidden = true;
    els["submission-bars"].hidden = false;

    els["submission-bars"].innerHTML = SUBMISSION_STATUSES.map((item) => {
      const count = counts[item.key];
      const width = Math.round((count / max) * 100);
      return `
        <li class="bar-row">
          <span class="bar-label">${item.label}</span>
          <div class="bar-track" aria-hidden="true">
            <div class="bar-fill bar-fill--${item.key}" style="width: ${width}%"></div>
          </div>
          <span class="bar-count">${count}</span>
        </li>`;
    }).join("");
  }

  function renderErCounts(db) {
    document.querySelectorAll("[data-er-count]").forEach((node) => {
      const name = node.getAttribute("data-er-count");
      const rows = db[name];
      node.textContent = Array.isArray(rows) ? String(rows.length) : "0";
    });
  }

  // Gộp hoạt động từ submissions + sqlQueries + topicFeedbacks
  function renderActivity(db) {
    const userById = new Map(((window.DLBackend.enabled ? state.demoUsers : db.users) || []).map((u) => [u.id, u]));
    const exerciseById = new Map((db.exercises || []).map((e) => [e.id, e]));
    const events = [];

    (db.submissions || []).forEach((sub) => {
      const student = userById.get(sub.studentId);
      const exercise = exerciseById.get(sub.exerciseId);
      events.push({
        time: sub.submittedAt,
        type: "Bài nộp",
        text: `Nộp bài: ${exercise ? exercise.title : `#${sub.exerciseId}`}`,
        actor: student ? student.fullName : `Người dùng #${sub.studentId}`,
        actorRole: "student",
        status: sub.status
      });
    });

    (db.sqlQueries || []).forEach((query) => {
      const user = userById.get(query.userId);
      events.push({
        time: query.executedAt,
        type: "SQL Playground",
        text: `Chạy truy vấn SQL (${query.rowCount ?? 0} dòng kết quả)`,
        actor: user ? user.fullName : `Người dùng #${query.userId}`,
        actorRole: user ? user.role : "student",
        status: query.status
      });
    });

    (db.topicFeedbacks || []).forEach((feedback) => {
      events.push({
        time: feedback.createdAt,
        type: "Góp ý chủ đề",
        text: `Gửi góp ý: ${feedback.topic}`,
        actor: feedback.authorName,
        actorRole: "student",
        status: feedback.status
      });
    });

    events.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
    const latest = events.slice(0, 7);

    if (!latest.length) {
      els["activity-table-wrap"].hidden = true;
      els["activity-empty"].hidden = false;
      D.renderStateBox(els["activity-empty"], {
        type: "empty",
        title: "Chưa có hoạt động nào",
        message: "Khi có bài nộp, lượt chạy SQL hoặc góp ý chủ đề, hoạt động sẽ hiển thị tại đây."
      });
      return;
    }

    els["activity-empty"].hidden = true;
    els["activity-table-wrap"].hidden = false;

    els["activity-tbody"].innerHTML = latest.map((ev) => {
      const roleClass = ["admin", "teacher", "student"].includes(ev.actorRole) ? ev.actorRole : "student";
      return `
        <tr>
          <td>${D.escapeHtml(D.formatDateTime(ev.time))}</td>
          <td>
            <div class="activity-text">
              <strong>${D.escapeHtml(ev.text)}</strong>
              <span>${D.escapeHtml(ev.type)}</span>
            </div>
          </td>
          <td>
            <div class="activity-cell">
              <span class="avatar avatar--xs avatar--${roleClass}" aria-hidden="true">${D.escapeHtml(S.initials(ev.actor))}</span>
              <span>${D.escapeHtml(ev.actor)}</span>
            </div>
          </td>
          <td>${D.getStatusBadgeHtml(ev.status)}</td>
        </tr>`;
    }).join("");
  }

  // ---------- 4. Trạng thái hệ thống ----------
  function statusItem(label, note, badgeHtml) {
    return `
      <li class="status-item">
        <div class="status-item-main">
          <span class="status-item-label">${D.escapeHtml(label)}</span>
          <span class="status-item-note">${note}</span>
        </div>
        ${badgeHtml}
      </li>`;
  }

  function loadDatasetIntoStatus() {
    if (state.dataset) {
      renderSystemStatus();
      return;
    }
    Store.loadDataset()
      .then((dataset) => {
        state.dataset = dataset;
        renderSystemStatus();
      })
      .catch(() => {
        renderSystemStatus();
      });
  }

  function renderSystemStatus() {
    const items = [];

    // 1. Nguồn dữ liệu
    if (state.source === "api") {
      items.push(statusItem(
        "Nguồn dữ liệu",
        "Tải trực tiếp từ <span class=\"code-inline\">db.json</span> qua HTTP.",
        `<span class="badge badge-success">db.json (fetch)</span>`
      ));
    } else {
      items.push(statusItem(
        "Nguồn dữ liệu",
        "Không gọi được <span class=\"code-inline\">fetch</span> (thường do mở bằng <span class=\"code-inline\">file://</span>). Chạy Live Server để dùng db.json thật.",
        `<span class="badge badge-pending">Bản dự phòng</span>`
      ));
    }

    // 2. Ghi đè LocalStorage
    if (state.overrides.length) {
      items.push(statusItem(
        "Bảng ghi đè LocalStorage",
        "Các bảng đang ưu tiên dữ liệu chỉnh sửa cục bộ thay vì db.json gốc.",
        `<span class="badge badge-info">${D.escapeHtml(state.overrides.join(", "))}</span>`
      ));
    } else {
      items.push(statusItem(
        "Bảng ghi đè LocalStorage",
        "Đang dùng nguyên bản <span class=\"code-inline\">db.json</span>.",
        `<span class="badge badge-success">Không có</span>`
      ));
    }

    // 3. Dataset SQL
    if (state.dataset) {
      const tables = Object.keys(state.dataset.data || {});
      const rows = tables.reduce((sum, name) => sum + (state.dataset.data[name] || []).length, 0);
      items.push(statusItem(
        "Dataset SQL Playground",
        `Bảng: <span class="code-inline">${D.escapeHtml(tables.join(", ") || "—")}</span> · ${rows} dòng.`,
        state.dataset.source === "file"
          ? `<span class="badge badge-success">sql-sample.json</span>`
          : `<span class="badge badge-pending">Bản dự phòng</span>`
      ));
    } else {
      items.push(statusItem(
        "Dataset SQL Playground",
        "Đang kiểm tra <span class=\"code-inline\">sql-sample.json</span>...",
        `<span class="badge badge-loading">Đang kiểm tra</span>`
      ));
    }

    // 4. Chế độ vận hành
    const maintenance = state.settings && state.settings.access.mode === "maintenance";
    items.push(statusItem(
      "Chế độ vận hành",
      maintenance
        ? "Hệ thống đang bảo trì. Tắt tại Cấu hình khóa học → Quyền truy cập."
        : "Hoạt động bình thường. Thay đổi tại Cấu hình khóa học → Quyền truy cập.",
      maintenance
        ? `<span class="badge badge-pending">Bảo trì</span>`
        : `<span class="badge badge-success">Bình thường</span>`
    ));

    // 5. Phiên đăng nhập
    if (state.session) {
      items.push(statusItem(
        "Phiên đăng nhập",
        `${D.escapeHtml(state.session.email)} · đăng nhập lúc ${D.escapeHtml(D.formatDateTime(state.session.loginAt))}.`,
        `<span class="badge badge-info">${D.escapeHtml(S.roleLabel(state.session.role))}</span>`
      ));
    } else {
      items.push(statusItem(
        "Phiên đăng nhập",
        "Chưa đăng nhập — trang đang chạy ở chế độ Admin demo. Đăng nhập để thử phân quyền 403.",
        `<span class="badge badge-disabled">Chế độ demo</span>`
      ));
    }

    els["system-status-list"].innerHTML = items.join("");
  }

  init();
})();
