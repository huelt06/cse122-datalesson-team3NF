/* =========================================================
   DataLesson (CSE122) — Logic trang lỗi 403 / 404
   Tệp: js/modules/error-pages.js (SV3 — TASK-18)
   - 403: đọc ?need= để giải thích cần vai trò nào, hiển thị vai trò hiện tại
     và đưa lối thoát phù hợp (về bảng điều khiển / đăng nhập / đổi tài khoản)
   - 404: hiển thị đường dẫn đã yêu cầu, nút quay lại và lối vào tài khoản
   ========================================================= */

(() => {
  "use strict";

  const D = window.DataLesson;
  const S = window.DLSession;
  if (!D || !S) return;

  const page = document.body.dataset.page;
  if (!["403", "404"].includes(page)) return;

  const $ = (id) => document.getElementById(id);
  const NEED_LABELS = { admin: "Quản trị viên", teacher: "Giảng viên", student: "Sinh viên" };
  const NEED_HOME = {
    admin: "../admin/admin-dashboard.html",
    teacher: "../teacher/teacher-dashboard.html",
    student: "../student/student-dashboard.html"
  };

  async function init403() {
    const params = new URLSearchParams(window.location.search);
    const need = (params.get("need") || "").toLowerCase();
    const needLabel = NEED_LABELS[need] || "";
    const session = S.get();
    const desc = $("error-desc");
    const context = $("error-context");
    const primary = $("error-primary");
    const switchBtn = $("error-switch");

    if (desc) {
      if (needLabel && session) {
        desc.innerHTML = `Trang này chỉ dành cho <strong>${needLabel}</strong>. Bạn đang đăng nhập với vai trò <strong>${D.escapeHtml(S.roleLabel(session.role))}</strong> nên không thể mở trang.`;
      } else if (needLabel) {
        desc.innerHTML = `Trang này chỉ dành cho <strong>${needLabel}</strong>. Bạn chưa đăng nhập hoặc tài khoản hiện tại không đủ quyền để mở trang.`;
      } else {
        desc.textContent =
          "Trang được yêu cầu chỉ mở cho một số vai trò nhất định. Hãy quay về không gian làm việc đúng với vai trò của bạn hoặc đăng nhập bằng tài khoản khác.";
      }
    }

    if (context) {
      const parts = [];
      if (needLabel) {
        parts.push(`<span class="badge badge-danger">Cần quyền: ${D.escapeHtml(needLabel)}</span>`);
      }
      if (session) {
        parts.push(
          `<span>Vai trò hiện tại: <strong>${D.escapeHtml(session.fullName)} · ${D.escapeHtml(S.roleLabel(session.role))}</strong></span>`
        );
      } else {
        parts.push("<span>Bạn chưa đăng nhập.</span>");
      }
      context.innerHTML = parts.join("");
      context.hidden = false;
    }

    if (session) {
      const landing = await S.resolveLanding(session.role);
      if (primary) {
        primary.textContent = landing.fallback ? `Mở ${landing.label}` : "Về bảng điều khiển của tôi";
        primary.href = landing.href;
      }
      if (switchBtn) {
        switchBtn.hidden = false;
        switchBtn.addEventListener("click", async () => {
          if (!(await S.logout())) return;
          window.location.href = "login.html";
        });
      }
    } else {
      if (primary) {
        const next = NEED_HOME[need];
        primary.href = next ? `login.html?next=${encodeURIComponent(next)}` : "login.html";
        primary.textContent = "Đăng nhập";
      }
      if (switchBtn) switchBtn.hidden = true;
    }
  }

  async function init404() {
    const params = new URLSearchParams(window.location.search);
    let requested = params.get("path") || "";
    if (!requested && !/\/pages\/shared\/404\.html$/i.test(window.location.pathname)) {
      requested = window.location.pathname + window.location.search;
    }

    const pathRow = $("error-path-row");
    const pathEl = $("error-path");
    if (requested && pathRow && pathEl) {
      pathEl.textContent = requested;
      pathRow.hidden = false;
    }

    const loginBtn = $("error-login");
    const backBtn = $("error-back");
    const session = S.get();

    if (loginBtn) {
      if (session) {
        const landing = await S.resolveLanding(session.role);
        loginBtn.textContent = landing.fallback ? `Mở ${landing.label}` : "Bảng điều khiển của tôi";
        loginBtn.href = landing.href;
      } else {
        loginBtn.textContent = "Đăng nhập";
        loginBtn.href = "login.html";
      }
    }

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        if (window.history.length > 1) window.history.back();
        else window.location.href = "../../index.html";
      });
    }
  }

  S.prepare().then(() => {
    if (page === "403") init403();
    else if (page === "404") init404();
  });
})();
