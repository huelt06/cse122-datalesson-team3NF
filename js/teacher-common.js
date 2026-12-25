/* =========================================================
   DataLesson (CSE122) — Tiện ích dùng chung khu vực Giảng viên
   Tệp: js/teacher-common.js
   ========================================================= */

(() => {
  "use strict";

  const DL = (window.DataLesson = window.DataLesson || {});

  const TYPE_META = {
    er: { label: "ER", badgeClass: "type-badge--er" },
    sql: { label: "SQL", badgeClass: "type-badge--sql" },
    normalization: { label: "Chuẩn hóa", badgeClass: "type-badge--normalization" }
  };

  const DIFFICULTY_META = {
    easy: { label: "Dễ", className: "pill--easy" },
    medium: { label: "Trung bình", className: "pill--medium" },
    hard: { label: "Khó", className: "pill--hard" }
  };

  const NORMAL_FORMS = ["1NF", "2NF", "3NF", "BCNF"];

  const SKILL_META = [
    { key: "er", label: "ER", color: "#7c3aed", desc: "Thiết kế mô hình thực thể – quan hệ" },
    { key: "sql", label: "SQL", color: "#06b6d4", desc: "Truy vấn SELECT · JOIN · GROUP BY" },
    { key: "normalization", label: "Chuẩn hóa", color: "#d97706", desc: "Phân rã 1NF → 2NF → 3NF / BCNF" }
  ];

  const SUBMISSION_STATUS_LABELS = {
    pending: "Đang chờ",
    passed: "Đạt",
    failed: "Chưa đạt",
    rejected: "Bị từ chối",
    archived: "Đã lưu trữ"
  };

  function escapeHtml(value) {
    return DL.escapeHtml ? DL.escapeHtml(value) : String(value ?? "");
  }

  // Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu ("nguyen van a" khớp "Nguyễn Văn A")
  function normalizeText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  function fmtNum(value, digits = 1) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "—";
    return num.toFixed(digits).replace(".", ",");
  }

  function fmtScore(value) {
    if (value === null || value === undefined || value === "") return "—";
    const num = Number(value);
    return Number.isFinite(num) ? fmtNum(num, 1) : "—";
  }

  function userOf(db, id) {
    return (db.users || []).find((u) => u.id === id) || null;
  }

  function chapterOf(db, id) {
    return (db.chapters || []).find((c) => c.id === id) || null;
  }

  function chapterLabel(db, id) {
    const chapter = chapterOf(db, id);
    return chapter ? `Chương ${chapter.order}: ${chapter.title}` : "Chưa gán chương";
  }

  function exerciseOf(db, id) {
    return (db.exercises || []).find((e) => e.id === id) || null;
  }

  function activeStudents(db) {
    return (db.users || []).filter((u) => u.role === "student" && u.status === "active");
  }

  function initials(name) {
    const parts = String(name ?? "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function typeLabel(type) {
    return (TYPE_META[type] || { label: String(type ?? "Khác") }).label;
  }

  function typeBadge(type, normalForm = "") {
    const meta = TYPE_META[type] || { label: String(type ?? "Khác"), badgeClass: "type-badge--normalization" };
    let html = `<span class="type-badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span>`;
    if (normalForm) {
      html += ` <span class="pill pill--nf">${escapeHtml(normalForm)}</span>`;
    }
    return html;
  }

  function difficultyPill(difficulty) {
    const meta = DIFFICULTY_META[difficulty] || { label: String(difficulty ?? "—"), className: "" };
    return `<span class="pill ${meta.className}">${escapeHtml(meta.label)}</span>`;
  }

  function statusBadge(status) {
    return DL.getStatusBadgeHtml ? DL.getStatusBadgeHtml(status) : escapeHtml(status);
  }

  function setSourceBadge(source) {
    const el = document.getElementById("data-source-badge");
    if (!el) return;
    const map = {
      "db.json": { className: "badge badge-success", text: "Dữ liệu: db.json" },
      localStorage: { className: "badge badge-info", text: "Dữ liệu: LocalStorage" },
      fallback: { className: "badge badge-pending", text: "Dữ liệu: dự phòng" }
    };
    const info = map[source] || map.fallback;
    el.className = info.className;
    el.textContent = info.text;
    el.removeAttribute("aria-busy");
  }

  function updatePendingNav(db) {
    const el = document.getElementById("nav-pending-count");
    if (!el) return;
    const pendingCount = (db.submissions || []).filter((s) => s.status === "pending").length;
    if (pendingCount > 0) {
      el.textContent = String(pendingCount);
      el.hidden = false;
      el.setAttribute("aria-label", `${pendingCount} bài chờ chấm`);
    } else {
      el.hidden = true;
    }
  }

  function renderError(container, message, onRetry) {
    if (!DL.renderStateBox) return;
    DL.renderStateBox(container, {
      type: "error",
      title: "Không tải được dữ liệu",
      message: message || "Vui lòng kiểm tra kết nối hoặc chạy trang qua Live Server.",
      actionLabel: onRetry ? "Thử lại" : "",
      onAction: onRetry || null
    });
  }

  function toast(message, type = "info") {
    if (DL.showToast) DL.showToast(message, type);
  }

  function formatDateTime(isoString, options) {
    return DL.formatDateTime ? DL.formatDateTime(isoString, options) : String(isoString ?? "—");
  }

  DL.teacher = {
    TYPE_META,
    DIFFICULTY_META,
    NORMAL_FORMS,
    SKILL_META,
    SUBMISSION_STATUS_LABELS,
    escapeHtml,
    normalizeText,
    fmtNum,
    fmtScore,
    userOf,
    chapterOf,
    chapterLabel,
    exerciseOf,
    activeStudents,
    initials,
    typeLabel,
    typeBadge,
    difficultyPill,
    statusBadge,
    setSourceBadge,
    updatePendingNav,
    renderError,
    toast,
    formatDateTime
  };
})();
