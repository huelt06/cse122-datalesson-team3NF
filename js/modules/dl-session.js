/* =========================================================
   DataLesson (CSE122) — Phiên đăng nhập giả lập & phân quyền
   Tệp: js/modules/dl-session.js (SV3 — TASK-15)
   - Lưu phiên trong LocalStorage / sessionStorage (không lưu mật khẩu)
   - Băm mật khẩu một chiều cho tài khoản tự đăng ký (demo phía client)
   - Điều hướng về đúng dashboard theo vai trò, chặn sai vai trò -> 403
   ========================================================= */

(() => {
  "use strict";

  const SESSION_KEY = "datalesson_session_v1";
  const DEMO_PASSWORD = "123456";

  const ROLE_LABELS = {
    admin: "Quản trị viên",
    teacher: "Giảng viên",
    student: "Sinh viên"
  };

  const ROLE_DIRS = {
    admin: "admin",
    teacher: "teacher",
    student: "student"
  };

  const ROLE_BADGE = {
    admin: "badge-info",
    teacher: "badge-pending",
    student: "badge-success"
  };

  function roleLabel(role) {
    return ROLE_LABELS[role] || "Người dùng";
  }

  function roleBadgeClass(role) {
    return ROLE_BADGE[role] || "badge-info";
  }

  // Đường dẫn dashboard theo vai trò, dùng được từ pages/admin, pages/shared, pages/student, pages/teacher
  function homeFor(role) {
    const dir = ROLE_DIRS[role] || "student";
    return `../${dir}/${dir}-dashboard.html`;
  }

  function initials(name) {
    const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "?";
    const first = words[0].charAt(0);
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : "";
    return (first + last).toUpperCase();
  }

  // ---------- 1. Lưu / đọc phiên ----------
  function get() {
    for (const store of [window.localStorage, window.sessionStorage]) {
      try {
        const raw = store.getItem(SESSION_KEY);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.userId && parsed.role) return parsed;
      } catch {
        /* Bỏ qua bản ghi hỏng */
      }
    }
    return null;
  }

  function set(user, { remember = true } = {}) {
    const session = {
      userId: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
      className: user.className ?? null,
      loginAt: new Date().toISOString()
    };
    const target = remember ? window.localStorage : window.sessionStorage;
    const other = remember ? window.sessionStorage : window.localStorage;
    try {
      target.setItem(SESSION_KEY, JSON.stringify(session));
      other.removeItem(SESSION_KEY);
    } catch {
      /* Bỏ qua nếu trình duyệt chặn storage */
    }
    return session;
  }

  function clear() {
    [window.localStorage, window.sessionStorage].forEach((store) => {
      try {
        store.removeItem(SESSION_KEY);
      } catch {
        /* Bỏ qua */
      }
    });
  }

  function logout() {
    clear();
  }

  // ---------- 2. Băm mật khẩu demo (một chiều, có muối) ----------
  // Lưu ý: đây là mô phỏng phía trình duyệt; hệ thống thật phải xác thực và băm ở máy chủ.
  function hashPassword(raw) {
    const input = `datalesson::${String(raw ?? "")}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < input.length; i += 1) {
      const code = input.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ code, 0x811c9dc5) >>> 0;
    }
    return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
  }

  function verifyPassword(user, raw) {
    if (!user) return false;
    const candidate = String(raw ?? "");
    if (user.passwordHash) return hashPassword(candidate) === user.passwordHash;
    return candidate === DEMO_PASSWORD;
  }

  // Xác thực tài khoản trên dữ liệu db.json (không tiết lộ email có tồn tại hay không)
  function authenticate(db, email, password) {
    const cleanEmail = String(email ?? "").trim().toLowerCase();
    const users = (db && db.users) || [];
    const user = users.find((u) => String(u.email).toLowerCase() === cleanEmail);

    if (!user || !verifyPassword(user, password)) {
      return { ok: false, code: "credentials", message: "Email hoặc mật khẩu không đúng." };
    }
    if (user.status === "disabled") {
      return {
        ok: false,
        code: "disabled",
        message: "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên để được kích hoạt lại."
      };
    }
    return { ok: true, user };
  }

  // ---------- 3. Phân quyền trang quản trị ----------
  // Trả về { session, demo } hoặc null nếu đang chuyển hướng sang 403
  function guardRole(role) {
    const session = get();
    if (session && session.role !== role) {
      window.location.replace(`../shared/403.html?need=${encodeURIComponent(role)}`);
      return null;
    }
    return { session, demo: !session };
  }

  // Chỉ chấp nhận đường dẫn nội bộ hợp lệ để tránh chuyển hướng mở
  const SAFE_NEXT = /^\.\.\/(admin|teacher|student|shared)\/[a-z0-9-]+\.html$/i;

  function resolveRedirect(next, role) {
    const value = String(next ?? "").trim();
    if (!value || !SAFE_NEXT.test(value)) return homeFor(role);

    const folder = value.split("/")[1].toLowerCase();
    if (folder === "admin" && role !== "admin") return "../shared/403.html?need=admin";
    if (folder === "teacher" && role !== "teacher") return "../shared/403.html?need=teacher";
    if (folder === "student" && role !== "student") return "../shared/403.html?need=student";
    return value;
  }

  window.DLSession = {
    DEMO_PASSWORD,
    get,
    set,
    clear,
    logout,
    hashPassword,
    verifyPassword,
    authenticate,
    guardRole,
    resolveRedirect,
    homeFor,
    roleLabel,
    roleBadgeClass,
    initials
  };
})();
