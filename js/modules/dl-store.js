/* =========================================================
   DataLesson (CSE122) — Kho dữ liệu mock dùng chung
   Tệp: js/modules/dl-store.js (SV3 — TASK-15)
   - Nạp db.json qua fetch, tự chuyển sang bản dự phòng khi mở file://
   - Chỉ ghi đè LocalStorage những bảng bị chỉnh sửa (users, courses, ...)
   - Lưu cấu hình hệ thống, trạng thái đọc thông báo, chế độ giao diện
   ========================================================= */

(() => {
  "use strict";

  const DB_URL = "../../db.json";
  const DATASET_URL = "../../assets/data/sql-sample.json";

  const KEYS = {
    overrides: "datalesson_db_v1",
    settings: "datalesson_settings_v1",
    notifRead: "datalesson_notifications_read_v1",
    sqlHistory: "datalesson_sql_history_v1",
    sqlProgress: "datalesson_sql_progress_v1"
  };

  const DEFAULT_SETTINGS = {
    theme: "light",
    notifications: {
      emailOnGrade: true,
      remindDeadline: true,
      feedbackReply: true,
      weeklyDigest: false
    },
    access: {
      visibility: "public",
      allowSelfRegister: true,
      requireLoginToSave: true,
      allowGuestFeedback: true,
      mode: "normal"
    }
  };

  // Bản sao db.json dùng khi không gọi được fetch (mở trực tiếp bằng file://)
  const FALLBACK_DB = {
    users: [
      { id: 1, fullName: "Quản trị hệ thống", email: "admin@datalesson.edu.vn", role: "admin", className: null, status: "active", createdAt: "2026-12-01T08:00:00Z" },
      { id: 2, fullName: "TS. Nguyễn Minh Quân", email: "quan.nm@datalesson.edu.vn", role: "teacher", className: null, status: "active", createdAt: "2026-12-01T08:05:00Z" },
      { id: 3, fullName: "Nguyễn Văn A", email: "a.nv@sv.edu.vn", role: "student", className: "CNTT1", status: "active", createdAt: "2026-12-02T09:00:00Z" },
      { id: 4, fullName: "Trần Thị B", email: "b.tt@sv.edu.vn", role: "student", className: "CNTT1", status: "active", createdAt: "2026-12-02T09:10:00Z" },
      { id: 5, fullName: "Lê Văn C", email: "c.lv@sv.edu.vn", role: "student", className: "CNTT2", status: "disabled", createdAt: "2026-12-02T09:20:00Z" }
    ],
    courses: [
      { id: 1, code: "CSE201", title: "Cơ sở dữ liệu", credits: 3, teacherId: 2, status: "active", createdAt: "2026-12-01T10:00:00Z" },
      { id: 2, code: "CSE204", title: "Hệ quản trị CSDL", credits: 3, teacherId: 2, status: "active", createdAt: "2026-12-01T10:05:00Z" },
      { id: 3, code: "CSE206", title: "Thiết kế mô hình ER", credits: 2, teacherId: 2, status: "active", createdAt: "2026-12-01T10:10:00Z" },
      { id: 4, code: "CSE209", title: "Thực hành SQL cơ bản", credits: 2, teacherId: 2, status: "active", createdAt: "2026-12-01T10:15:00Z" },
      { id: 5, code: "CSE215", title: "Chuyên đề chuẩn hóa (Cũ)", credits: 2, teacherId: 2, status: "archived", createdAt: "2026-11-15T10:00:00Z" }
    ],
    chapters: [
      { id: 1, courseId: 1, order: 1, title: "Mô hình Thực thể – Quan hệ (ER)", status: "active" },
      { id: 2, courseId: 1, order: 2, title: "Mô hình dữ liệu quan hệ & Khóa", status: "active" },
      { id: 3, courseId: 1, order: 3, title: "Phụ thuộc hàm & Bao đóng", status: "active" },
      { id: 4, courseId: 1, order: 4, title: "Chuẩn hóa 1NF, 2NF, 3NF và BCNF", status: "active" },
      { id: 5, courseId: 1, order: 5, title: "Ngôn ngữ truy vấn SQL", status: "active" }
    ],
    lessons: [
      { id: 1, chapterId: 1, title: "Thực thể, thuộc tính và tỉ số bản số", type: "interactive", durationMin: 25, isPublic: true, status: "published" },
      { id: 2, chapterId: 2, title: "Chuyển lược đồ ER sang quan hệ", type: "theory", durationMin: 20, isPublic: false, status: "published" },
      { id: 3, chapterId: 3, title: "Tìm bao đóng thuộc tính và khóa ứng viên", type: "flashcard", durationMin: 15, isPublic: false, status: "published" },
      { id: 4, chapterId: 4, title: "Phân rã bảo toàn thông tin về 3NF", type: "interactive", durationMin: 30, isPublic: true, status: "published" },
      { id: 5, chapterId: 5, title: "SELECT, JOIN và GROUP BY thực chiến", type: "interactive", durationMin: 35, isPublic: false, status: "draft" }
    ],
    schemaBlueprints: [
      { id: 1, chapterId: 1, title: "Quản lý thư viện", entities: ["DocGia", "Sach", "PhieuMuon"], createdBy: 2, status: "published", updatedAt: "2026-12-10T14:00:00Z" },
      { id: 2, chapterId: 1, title: "Quản lý sinh viên – học phần", entities: ["Student", "Course", "Enrollment", "Grade"], createdBy: 2, status: "published", updatedAt: "2026-12-11T09:00:00Z" },
      { id: 3, chapterId: 2, title: "Bán hàng minimarket", entities: ["SanPham", "HoaDon", "NhaCungCap", "PhieuChi"], createdBy: 2, status: "published", updatedAt: "2026-12-12T10:30:00Z" },
      { id: 4, chapterId: 4, title: "Đặt phòng khách sạn", entities: ["KhachHang", "Phong", "DatPhong"], createdBy: 2, status: "draft", updatedAt: "2026-12-14T16:00:00Z" },
      { id: 5, chapterId: 5, title: "Quản lý nhân sự (Bản cũ)", entities: ["NhanVien", "PhongBan"], createdBy: 2, status: "archived", updatedAt: "2026-11-20T08:00:00Z" }
    ],
    sqlQueries: [
      { id: 1, userId: 3, sql: "SELECT * FROM students;", rowCount: 5, status: "success", executedAt: "2026-12-18T10:00:00Z" },
      { id: 2, userId: 3, sql: "SELECT name, gpa FROM students WHERE gpa >= 3.4;", rowCount: 3, status: "success", executedAt: "2026-12-18T10:05:00Z" },
      { id: 3, userId: 4, sql: "SELECT s.name, g.score FROM students s JOIN enrollments e ON s.id = e.studentId JOIN grades g ON e.id = g.enrollmentId;", rowCount: 5, status: "success", executedAt: "2026-12-18T11:10:00Z" },
      { id: 4, userId: 3, sql: "SELECT class, COUNT(*) AS total FROM students GROUP BY class;", rowCount: 3, status: "success", executedAt: "2026-12-19T08:30:00Z" },
      { id: 5, userId: 5, sql: "SELEC * FROM grades;", rowCount: 0, status: "error", executedAt: "2026-12-19T09:00:00Z" }
    ],
    exercises: [
      { id: 1, chapterId: 1, type: "er", normalForm: null, title: "Vẽ ER quản lý mượn trả sách thư viện", difficulty: "medium", maxScore: 10, status: "active" },
      { id: 2, chapterId: 4, type: "normalization", normalForm: "2NF", title: "Loại bỏ phụ thuộc bộ phận khỏi bảng HoaDonChiTiet", difficulty: "easy", maxScore: 10, status: "active" },
      { id: 3, chapterId: 4, type: "normalization", normalForm: "3NF", title: "Chuẩn hóa lược đồ DangKyHoc về 3NF", difficulty: "medium", maxScore: 10, status: "active" },
      { id: 4, chapterId: 4, type: "normalization", normalForm: "BCNF", title: "Kiểm tra và tách bảng về dạng chuẩn BCNF", difficulty: "hard", maxScore: 10, status: "active" },
      { id: 5, chapterId: 5, type: "sql", normalForm: null, title: "Truy vấn điểm trung bình theo từng lớp (JOIN + GROUP BY)", difficulty: "medium", maxScore: 10, status: "disabled" }
    ],
    submissions: [
      { id: 1, exerciseId: 1, studentId: 3, status: "pending", score: null, feedback: "", submittedAt: "2026-12-20T14:00:00Z" },
      { id: 2, exerciseId: 2, studentId: 3, status: "passed", score: 9.0, feedback: "Tách khóa bộ phận rõ ràng, đúng 2NF.", submittedAt: "2026-12-19T16:20:00Z" },
      { id: 3, exerciseId: 3, studentId: 4, status: "failed", score: 5.5, feedback: "Còn phụ thuộc bắc cầu MaGV -> TenGV.", submittedAt: "2026-12-19T17:00:00Z" },
      { id: 4, exerciseId: 1, studentId: 4, status: "rejected", score: 0, feedback: "Thiếu bản số và chưa gán khóa chính cho thực thể.", submittedAt: "2026-12-20T09:15:00Z" },
      { id: 5, exerciseId: 4, studentId: 5, status: "archived", score: 8.0, feedback: "Bài nộp kỳ trước đã lưu trữ.", submittedAt: "2026-11-30T20:00:00Z" }
    ],
    topicFeedbacks: [
      { id: 1, authorName: "Phạm Minh Đức", email: "duc.pm@example.com", category: "SQL", topic: "Thêm bài tập subquery và HAVING", status: "approved", createdAt: "2026-12-15T10:00:00Z" },
      { id: 2, authorName: "Vũ Thu Hà", email: "ha.vt@example.com", category: "ER", topic: "Ví dụ thực thể yếu (Weak Entity)", status: "pending", createdAt: "2026-12-16T11:30:00Z" },
      { id: 3, authorName: "Hoàng Quốc Bảo", email: "bao.hq@example.com", category: "Chuẩn hóa", topic: "Phân biệt 3NF và BCNF bằng sơ đồ màu", status: "approved", createdAt: "2026-12-17T09:45:00Z" },
      { id: 4, authorName: "Đỗ Lan Anh", email: "anh.dl@example.com", category: "SQL", topic: "Mô phỏng thứ tự thực thi câu SELECT", status: "pending", createdAt: "2026-12-18T15:20:00Z" },
      { id: 5, authorName: "Khách ẩn danh", email: "guest@example.com", category: "Khác", topic: "Nội dung ngoài phạm vi môn CSDL", status: "rejected", createdAt: "2026-12-19T08:00:00Z" }
    ]
  };

  // Bản sao assets/data/sql-sample.json cho tình huống mở bằng file://
  const FALLBACK_DATASET = {
    students: [
      { id: 1, name: "Nguyễn Văn A", class: "CNTT1", gpa: 3.4 },
      { id: 2, name: "Trần Thị B", class: "CNTT1", gpa: 3.7 },
      { id: 3, name: "Lê Văn C", class: "CNTT2", gpa: 2.9 },
      { id: 4, name: "Phạm Thị D", class: "CNTT2", gpa: 3.5 },
      { id: 5, name: "Hoàng Văn E", class: "ANM1", gpa: 3.2 }
    ],
    courses: [
      { id: 101, title: "Cơ sở dữ liệu", credits: 3 },
      { id: 102, title: "Hệ quản trị CSDL", credits: 3 },
      { id: 103, title: "Mạng máy tính", credits: 3 },
      { id: 104, title: "Lập trình Web", credits: 3 },
      { id: 105, title: "An toàn thông tin", credits: 2 }
    ],
    enrollments: [
      { id: 1, studentId: 1, courseId: 101 },
      { id: 2, studentId: 2, courseId: 101 },
      { id: 3, studentId: 3, courseId: 102 },
      { id: 4, studentId: 4, courseId: 101 },
      { id: 5, studentId: 5, courseId: 102 }
    ],
    grades: [
      { id: 1, enrollmentId: 1, score: 8.5 },
      { id: 2, enrollmentId: 2, score: 7.2 },
      { id: 3, enrollmentId: 3, score: 6.8 },
      { id: 4, enrollmentId: 4, score: 9.0 },
      { id: 5, enrollmentId: 5, score: 7.8 }
    ]
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  function readJSON(store, key, fallback) {
    try {
      const raw = store.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(store, key, value) {
    try {
      store.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  let dbCache = null;
  let datasetCache = null;

  // ---------- 1. Nạp dữ liệu db.json + ghi đè LocalStorage ----------
  async function load({ force = false } = {}) {
    if (dbCache && !force) return dbCache;

    let base = null;
    let source = "fallback";
    try {
      const res = await fetch(DB_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      base = await res.json();
      source = "api";
    } catch {
      base = clone(FALLBACK_DB);
      source = "fallback";
    }

    const overrides = readJSON(localStorage, KEYS.overrides, {}) || {};
    const db = {};

    Object.keys(base).forEach((name) => {
      db[name] = Array.isArray(overrides[name]) ? clone(overrides[name]) : clone(base[name]);
    });
    Object.keys(overrides).forEach((name) => {
      if (!(name in db) && Array.isArray(overrides[name])) db[name] = clone(overrides[name]);
    });

    dbCache = { db, base: clone(base), overrides, source };
    return dbCache;
  }

  // Ghi đè cục bộ đúng một bảng (users, courses, chapters, lessons, ...)
  function saveCollection(name, rows) {
    const overrides = readJSON(localStorage, KEYS.overrides, {}) || {};
    overrides[name] = clone(rows);
    writeJSON(localStorage, KEYS.overrides, overrides);
    if (dbCache) {
      dbCache.db[name] = clone(rows);
      dbCache.overrides = overrides;
    }
    return true;
  }

  function getOverrideNames() {
    return Object.keys(readJSON(localStorage, KEYS.overrides, {}) || {});
  }

  // Xóa dữ liệu chỉnh sửa cục bộ & lịch sử SQL; giữ đăng nhập + cài đặt hiển thị
  function resetData() {
    [KEYS.overrides, KEYS.notifRead, KEYS.sqlHistory, KEYS.sqlProgress].forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        /* Bỏ qua nếu trình duyệt chặn storage */
      }
    });
    dbCache = null;
    return true;
  }

  // ---------- 2. Cấu hình hệ thống ----------
  function getSettings() {
    const saved = readJSON(localStorage, KEYS.settings, null) || {};
    return {
      theme: saved.theme === "dark" ? "dark" : "light",
      notifications: { ...DEFAULT_SETTINGS.notifications, ...(saved.notifications || {}) },
      access: { ...DEFAULT_SETTINGS.access, ...(saved.access || {}) }
    };
  }

  function saveSettings(partial = {}) {
    const current = getSettings();
    const next = {
      theme: partial.theme === "dark" || partial.theme === "light" ? partial.theme : current.theme,
      notifications: { ...current.notifications, ...(partial.notifications || {}) },
      access: { ...current.access, ...(partial.access || {}) }
    };
    writeJSON(localStorage, KEYS.settings, next);
    return next;
  }

  function resetSettings() {
    try {
      localStorage.removeItem(KEYS.settings);
    } catch {
      /* Bỏ qua */
    }
    return getSettings();
  }

  function applyTheme(theme) {
    const value = theme || getSettings().theme;
    if (value === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    return value;
  }

  // ---------- 3. Trạng thái đã đọc thông báo (theo từng người dùng) ----------
  function getReadMap(userKey) {
    const all = readJSON(localStorage, KEYS.notifRead, {}) || {};
    return Array.isArray(all[userKey]) ? all[userKey].slice() : [];
  }

  function setReadMap(userKey, ids) {
    const all = readJSON(localStorage, KEYS.notifRead, {}) || {};
    all[userKey] = [...new Set(ids)];
    writeJSON(localStorage, KEYS.notifRead, all);
  }

  // ---------- 4. Dataset SQL Playground ----------
  async function loadDataset({ force = false } = {}) {
    if (datasetCache && !force) return datasetCache;

    let data = null;
    let source = "fallback";
    try {
      const res = await fetch(DATASET_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
      source = "file";
    } catch {
      data = clone(FALLBACK_DATASET);
      source = "fallback";
    }

    datasetCache = { data, source, loadedAt: new Date().toISOString() };
    return datasetCache;
  }

  function getDatasetCache() {
    return datasetCache;
  }

  // ---------- 5. Tiện ích ----------
  function nextId(rows) {
    return (rows || []).reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
  }

  // Đọc kịch bản mô phỏng trạng thái từ URL: ?state=loading|empty|error
  function simulatedState() {
    const raw = new URLSearchParams(window.location.search).get("state");
    return ["loading", "empty", "error"].includes(raw) ? raw : "";
  }

  // Chuẩn hóa tiếng Việt để tìm kiếm không phân biệt dấu
  function normalizeText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  window.DLStore = {
    KEYS,
    DEFAULT_SETTINGS,
    load,
    saveCollection,
    getOverrideNames,
    resetData,
    getSettings,
    saveSettings,
    resetSettings,
    applyTheme,
    getReadMap,
    setReadMap,
    loadDataset,
    getDatasetCache,
    nextId,
    simulatedState,
    normalizeText,
    delay,
    clone
  };

  const themeToggle = document.querySelector("[data-theme-toggle]");
  let currentTheme = applyTheme();

  if (themeToggle) {
    const updateLabel = () => {
      const label = currentTheme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.title = label;
    };

    updateLabel();
    themeToggle.addEventListener("click", () => {
      const { theme } = saveSettings({ theme: currentTheme === "dark" ? "light" : "dark" });
      currentTheme = applyTheme(theme);
      updateLabel();
    });
  }
})();
