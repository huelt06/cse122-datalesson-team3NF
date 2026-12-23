/* =========================================================
   DataLesson (CSE122) — JavaScript dùng chung toàn hệ thống
   Tệp: js/main.js (Bản hoàn chỉnh)
   ========================================================= */

(() => {
  "use strict";

  const MOBILE_BREAKPOINT = "(min-width: 769px)";
  const TOAST_STYLE_ID = "dl-toast-styles";
  const TOAST_CONTAINER_ID = "dl-toast-container";
  let errorIdCounter = 0;

  // Bảng ánh xạ trạng thái nghiệp vụ khớp db.json & css/style.css
  const STATUS_MAP = {
    loading:   { label: "Đang tải",       badgeClass: "badge-loading" },
    pending:   { label: "Đang chờ",       badgeClass: "badge-pending" },
    draft:     { label: "Bản nháp",       badgeClass: "badge-info" },
    active:    { label: "Đang hoạt động", badgeClass: "badge-success" },
    published: { label: "Đã xuất bản",    badgeClass: "badge-success" },
    approved:  { label: "Đã duyệt",       badgeClass: "badge-success" },
    passed:    { label: "Đạt",            badgeClass: "badge-success" },
    completed: { label: "Hoàn thành",     badgeClass: "badge-success" },
    success:   { label: "Thành công",     badgeClass: "badge-success" },
    failed:    { label: "Chưa đạt",       badgeClass: "badge-danger" },
    rejected:  { label: "Bị từ chối",     badgeClass: "badge-danger" },
    error:     { label: "Lỗi",            badgeClass: "badge-danger" },
    disabled:  { label: "Vô hiệu hóa",    badgeClass: "badge-disabled" },
    archived:  { label: "Đã lưu trữ",     badgeClass: "badge-disabled" },
    cancelled: { label: "Đã hủy",         badgeClass: "badge-disabled" }
  };

  // ---------- 1. Tiện ích cơ bản (an toàn XSS, thời gian, lưu trữ) ----------
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateTime(isoString, { dateOnly = false } = {}) {
    if (!isoString) return "—";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return String(isoString);
    return dateOnly
      ? date.toLocaleDateString("vi-VN")
      : date.toLocaleString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        });
  }

  function debounce(fn, delay = 250) {
    let timer = null;
    return function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  const storage = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw !== null ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        /* Bỏ qua nếu trình duyệt chặn storage */
      }
    }
  };

  // ---------- 2. Điều hướng công khai (index.html, visitor-*) ----------
  function initPublicNav() {
    const navToggle = document.querySelector("[data-nav-toggle]");
    const navMenu = document.getElementById("primary-nav");
    if (!navToggle || !navMenu) return;

    const setNavOpen = (open, { restoreFocus = false } = {}) => {
      navMenu.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute(
        "aria-label",
        open ? "Đóng menu điều hướng" : "Mở menu điều hướng"
      );
      if (!open && restoreFocus) navToggle.focus();
    };

    navToggle.addEventListener("click", () => {
      setNavOpen(!navMenu.classList.contains("is-open"));
    });

    // Tự đóng khi bấm một liên kết trong menu
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    // Đóng khi bấm ra ngoài menu
    document.addEventListener("click", (e) => {
      if (
        navMenu.classList.contains("is-open") &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setNavOpen(false);
      }
    });

    // Đóng bằng phím Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
        setNavOpen(false, { restoreFocus: true });
      }
    });

    // Đặt lại khi mở rộng màn hình về desktop
    const desktopMedia = window.matchMedia(MOBILE_BREAKPOINT);
    const handleMediaChange = (e) => {
      if (e.matches && navMenu.classList.contains("is-open")) {
        setNavOpen(false);
      }
    };
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener("change", handleMediaChange);
    } else if (desktopMedia.addListener) {
      desktopMedia.addListener(handleMediaChange);
    }
  }

  // ---------- 3. Sidebar off-canvas cho trang dashboard ----------
  let sidebarController = {
    open: () => {},
    close: () => {}
  };

  function initDashboardSidebar() {
    const sidebarToggle = document.querySelector("[data-sidebar-toggle]");
    const sidebar = document.querySelector(".sidebar");
    const backdrop = document.querySelector(".sidebar-backdrop");
    if (!sidebarToggle || !sidebar || !backdrop) return;

    const desktopMedia = window.matchMedia(MOBILE_BREAKPOINT);

    const setSidebarOpen = (open, { restoreFocus = false } = {}) => {
      sidebar.classList.toggle("is-open", open);
      backdrop.classList.toggle("is-open", open);
      sidebarToggle.setAttribute("aria-expanded", String(open));
      sidebarToggle.setAttribute(
        "aria-label",
        open ? "Đóng menu bên" : "Mở menu bên"
      );

      // Khóa cuộn nền khi mở sidebar trên mobile
      document.body.style.overflow = open && !desktopMedia.matches ? "hidden" : "";

      if (!open && restoreFocus) sidebarToggle.focus();
    };

    sidebarController = {
      open: () => setSidebarOpen(true),
      close: () => setSidebarOpen(false)
    };

    sidebarToggle.addEventListener("click", () => {
      setSidebarOpen(!sidebar.classList.contains("is-open"));
    });

    backdrop.addEventListener("click", () => setSidebarOpen(false));

    sidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (!desktopMedia.matches) setSidebarOpen(false);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("is-open")) {
        setSidebarOpen(false, { restoreFocus: true });
      }
    });

    const handleMediaChange = (e) => {
      if (e.matches && sidebar.classList.contains("is-open")) {
        setSidebarOpen(false);
      }
    };
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener("change", handleMediaChange);
    } else if (desktopMedia.addListener) {
      desktopMedia.addListener(handleMediaChange);
    }
  }

  // ---------- 4. Tự đánh dấu liên kết đang mở (nếu HTML chưa gắn sẵn) ----------
  function highlightActiveNavLinks() {
    const normalizePath = (pathname) => {
      const clean = pathname.replace(/\/+$/, "");
      return clean === "" ? "/index.html" : clean.toLowerCase();
    };
    const currentPath = normalizePath(window.location.pathname);

    document.querySelectorAll(".nav-list, .sidebar-nav").forEach((navGroup) => {
      if (navGroup.querySelector('[aria-current="page"]')) return;
      navGroup.querySelectorAll("a[href]").forEach((link) => {
        try {
          const targetPath = normalizePath(
            new URL(link.getAttribute("href"), window.location.href).pathname
          );
          if (targetPath === currentPath) {
            link.setAttribute("aria-current", "page");
          }
        } catch {
          /* Bỏ qua URL không hợp lệ */
        }
      });
    });
  }

  // ---------- 5. Badge trạng thái & hộp trạng thái Loading / Rỗng / Lỗi ----------
  function getStatusBadgeHtml(status, customLabel = "") {
    const key = String(status ?? "").toLowerCase();
    const info = STATUS_MAP[key] || {
      label: customLabel || String(status ?? "Không rõ"),
      badgeClass: "badge-info"
    };
    const text = customLabel || info.label;
    return `<span class="badge ${info.badgeClass}">${escapeHtml(text)}</span>`;
  }

  function renderStateBox(
    container,
    { type = "empty", title = "", message = "", actionLabel = "", onAction = null } = {}
  ) {
    if (!container) return;
    const safeType = ["loading", "empty", "error"].includes(type) ? type : "empty";

    const box = document.createElement("div");
    box.className = `state-box state-box--${safeType}`;
    if (safeType === "error") box.setAttribute("role", "alert");

    if (safeType === "loading") {
      const spinner = document.createElement("div");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      box.appendChild(spinner);
    }

    if (title) {
      const strong = document.createElement("strong");
      strong.textContent = title;
      box.appendChild(strong);
    }

    if (message) {
      const span = document.createElement("span");
      span.textContent = message;
      box.appendChild(span);
    }

    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline btn-sm mt-1";
      btn.textContent = actionLabel;
      btn.addEventListener("click", onAction);
      box.appendChild(btn);
    }

    container.replaceChildren(box);
  }

  // ---------- 6. Thông báo nổi (Toast) tự đủ style ----------
  function ensureToastStyles() {
    if (document.getElementById(TOAST_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = TOAST_STYLE_ID;
    style.textContent = `
      .dl-toast-container {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 1200;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: min(360px, calc(100vw - 32px));
        pointer-events: none;
      }
      .dl-toast {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        background-color: var(--bg-surface, #ffffff);
        color: var(--text-main, #0f172a);
        border: 1px solid var(--border-color, #e2e8f0);
        border-left-width: 4px;
        border-radius: var(--radius-sm, 6px);
        box-shadow: var(--shadow-md, 0 8px 24px rgba(15, 23, 42, 0.08));
        font-family: var(--font-ui, system-ui, sans-serif);
        font-size: 0.9rem;
        line-height: 1.45;
        pointer-events: auto;
      }
      .dl-toast--info    { border-left-color: var(--primary, #2563eb); }
      .dl-toast--success { border-left-color: var(--status-success, #16a34a); }
      .dl-toast--warning { border-left-color: var(--status-pending, #d97706); }
      .dl-toast--error   { border-left-color: var(--status-danger, #dc2626); }
      .dl-toast-close {
        flex-shrink: 0;
        padding: 0 4px;
        border: none;
        background: transparent;
        color: var(--text-muted, #475569);
        font-size: 1.1rem;
        line-height: 1;
        cursor: pointer;
      }
      .dl-toast-close:hover { color: var(--text-main, #0f172a); }
      @media (max-width: 480px) {
        .dl-toast-container { right: 16px; left: 16px; bottom: 16px; max-width: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function showToast(message, type = "info", duration = 3500) {
    ensureToastStyles();
    let container = document.getElementById(TOAST_CONTAINER_ID);
    if (!container) {
      container = document.createElement("div");
      container.id = TOAST_CONTAINER_ID;
      container.className = "dl-toast-container";
      document.body.appendChild(container);
    }

    const safeType = ["info", "success", "warning", "error"].includes(type)
      ? type
      : "info";

    const toast = document.createElement("div");
    toast.className = `dl-toast dl-toast--${safeType}`;
    toast.setAttribute("role", safeType === "error" ? "alert" : "status");
    toast.setAttribute("aria-live", safeType === "error" ? "assertive" : "polite");

    const textEl = document.createElement("span");
    textEl.textContent = String(message ?? "");

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "dl-toast-close";
    closeBtn.setAttribute("aria-label", "Đóng thông báo");
    closeBtn.textContent = "×";

    let timer = null;
    const dismiss = () => {
      if (timer) clearTimeout(timer);
      toast.remove();
    };

    closeBtn.addEventListener("click", dismiss);
    toast.append(textEl, closeBtn);
    container.appendChild(toast);

    if (duration > 0) {
      timer = setTimeout(dismiss, duration);
    }
    return dismiss;
  }

  // ---------- 7. Kiểm tra hợp lệ biểu mẫu (dùng cho login, feedback, CRUD) ----------
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email ?? "").trim());
  }

  function getFieldErrorId(fieldEl) {
    if (!fieldEl.dataset.dlErrorId) {
      fieldEl.dataset.dlErrorId = fieldEl.id
        ? `${fieldEl.id}-error`
        : `dl-field-error-${++errorIdCounter}`;
    }
    return fieldEl.dataset.dlErrorId;
  }

  function setFieldError(fieldEl, message) {
    if (!fieldEl) return;
    const errorId = getFieldErrorId(fieldEl);
    let errorEl = document.getElementById(errorId);

    if (!errorEl) {
      errorEl = document.createElement("p");
      errorEl.id = errorId;
      errorEl.className = "form-error";
      errorEl.setAttribute("role", "alert");
      fieldEl.insertAdjacentElement("afterend", errorEl);
    }

    errorEl.textContent = String(message ?? "Giá trị không hợp lệ.");
    fieldEl.classList.add("is-invalid");
    fieldEl.setAttribute("aria-invalid", "true");

    const describedBy = new Set(
      (fieldEl.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean)
    );
    describedBy.add(errorId);
    fieldEl.setAttribute("aria-describedby", [...describedBy].join(" "));
  }

  function clearFieldError(fieldEl) {
    if (!fieldEl) return;
    const errorId = fieldEl.dataset.dlErrorId;
    if (errorId) {
      const errorEl = document.getElementById(errorId);
      if (errorEl) errorEl.remove();

      const describedBy = (fieldEl.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (describedBy.length) {
        fieldEl.setAttribute("aria-describedby", describedBy.join(" "));
      } else {
        fieldEl.removeAttribute("aria-describedby");
      }
    }
    fieldEl.classList.remove("is-invalid");
    fieldEl.removeAttribute("aria-invalid");
  }

  function clearFormErrors(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll(".is-invalid").forEach(clearFieldError);
  }

  function bindAutoClearValidation(formEl) {
    if (!formEl) return;
    const handler = (e) => {
      if (e.target.matches("input, select, textarea") && e.target.classList.contains("is-invalid")) {
        clearFieldError(e.target);
      }
    };
    formEl.addEventListener("input", handler);
    formEl.addEventListener("change", handler);
  }

  // ---------- 8. Khởi động & Xuất namespace dùng chung ----------
  function init() {
    initPublicNav();
    initDashboardSidebar();
    highlightActiveNavLinks();
  }

  window.DataLesson = {
    ...(window.DataLesson || {}),
    escapeHtml,
    formatDateTime,
    debounce,
    storage,
    getStatusBadgeHtml,
    renderStateBox,
    showToast,
    isValidEmail,
    setFieldError,
    clearFieldError,
    clearFormErrors,
    bindAutoClearValidation,
    openSidebar: () => sidebarController.open(),
    closeSidebar: () => sidebarController.close()
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();