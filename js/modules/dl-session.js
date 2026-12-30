/* =========================================================
   DataLesson (CSE122) — Phiên đăng nhập giả lập & phân quyền
   Tệp: js/modules/dl-session.js (SV3 — TASK-15, bổ sung TASK-18)
   - Lưu phiên trong LocalStorage / sessionStorage (không lưu mật khẩu)
   - Băm mật khẩu một chiều cho tài khoản tự đăng ký (demo phía client)
   - Điều hướng về đúng dashboard theo vai trò, chặn sai vai trò -> 403
   - TASK-18: update() cập nhật hồ sơ trong phiên, resolveLanding() chọn
     trang đích theo vai trò (tự lùi về trang thay thế nếu dashboard chưa có)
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

  // Hồ sơ mẫu khớp tài khoản seed trong db.json, dùng khi chưa đăng nhập
  const DEMO_PROFILES = {
    admin: {
      userId: 1,
      role: "admin",
      fullName: "Quản trị hệ thống",
      email: "admin@datalesson.edu.vn",
      className: null,
      loginAt: null
    },
    teacher: {
      userId: 2,
      role: "teacher",
      fullName: "TS. Nguyễn Minh Quân",
      email: "quan.nm@datalesson.edu.vn",
      className: null,
      loginAt: null
    },
    student: {
      userId: 3,
      role: "student",
      fullName: "Nguyễn Văn A",
      email: "a.nv@sv.edu.vn",
      className: "CNTT1",
      loginAt: null
    }
  };

  function demoProfile(role) {
    return { ...(DEMO_PROFILES[role] || DEMO_PROFILES.student) };
  }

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
  const backend = window.DLBackend;
  let serverSession = null;

  async function refresh() {
    if (!backend?.enabled) return get();
    try {
      const { user } = await backend.auth.me();
      const { id, role, fullName, email, className, loginAt, createdAt, status } = user;
      serverSession = { userId: id, role, fullName, email, className, loginAt, createdAt, status };
    } catch (error) {
      serverSession = null;
      if (error.status !== 401) throw error;
    }
    return serverSession;
  }

  async function prepare() {
    try {
      await refresh();
      return true;
    } catch {
      window.DataLesson.showToast("Không thể kiểm tra phiên đăng nhập. Hãy tải lại trang.", "error");
      return false;
    }
  }

  function get() {
    if (backend?.enabled) return serverSession;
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

  // Cập nhật thông tin hiển thị trong phiên (sau khi sửa hồ sơ) mà không đổi vai trò / thời điểm đăng nhập
  function update(patch = {}) {
    const current = get();
    if (!current) return null;
    if (backend?.enabled) {
      const { fullName, email, className } = patch;
      serverSession = { ...current, fullName, email, className };
      return serverSession;
    }

    const next = { ...current };
    ["fullName", "email", "className"].forEach((key) => {
      if (key in patch) next[key] = patch[key];
    });

    let target = window.localStorage;
    try {
      target = window.localStorage.getItem(SESSION_KEY) ? window.localStorage : window.sessionStorage;
      target.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      /* Bỏ qua nếu trình duyệt chặn storage */
    }
    return next;
  }

  // Kiểm tra tệp đích có tồn tại không bằng HEAD; lỗi mạng / mở file:// thì tin tưởng đường dẫn mặc định
  async function fileExists(url) {
    try {
      const res = await fetch(url, { method: "HEAD", cache: "no-store" });
      return res.ok;
    } catch {
      return true;
    }
  }

  // Chọn trang đích theo vai trò; dashboard của SV1/SV2 có thể chưa merge nên cần trang thay thế
  async function resolveLanding(role) {
    const primary = homeFor(role);
    if (await fileExists(primary)) return { href: primary, fallback: false, label: "Bảng điều khiển" };

    if (role === "student") {
      const playground = "../student/student-sql-playground.html";
      if (await fileExists(playground)) {
        return { href: playground, fallback: true, label: "SQL Playground" };
      }
    }
    return { href: "../../index.html", fallback: true, label: "Trang chủ" };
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

  async function logout() {
    if (backend?.enabled) {
      try {
        await backend.auth.logout();
      } catch (error) {
        if (error.status !== 401) {
          window.DataLesson.showToast("Không thể đăng xuất. Hãy thử lại.", "error");
          return false;
        }
      }
      serverSession = null;
    }
    clear();
    return true;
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
    if (!session && backend?.enabled) {
      const next = `../admin/${window.location.pathname.split("/").pop()}`;
      window.location.replace(`../shared/login.html?next=${encodeURIComponent(next)}`);
      return null;
    }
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
    SESSION_KEY,
    DEMO_PASSWORD,
    get,
    refresh,
    prepare,
    set,
    update,
    clear,
    logout,
    hashPassword,
    verifyPassword,
    authenticate,
    guardRole,
    resolveRedirect,
    resolveLanding,
    homeFor,
    demoProfile,
    roleLabel,
    roleBadgeClass,
    initials
  };
})();
