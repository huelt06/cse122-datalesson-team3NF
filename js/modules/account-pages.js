/* =========================================================
   DataLesson (CSE122) — Logic khu vực tài khoản dùng chung
   Tệp: js/modules/account-pages.js (SV3 — TASK-18)
   - Khung chung: nhận diện người đang đăng nhập (hoặc hồ sơ mẫu Sinh viên),
     hiển thị sidebar / chip phiên, đăng xuất, lối tắt về đúng dashboard
   - Hồ sơ cá nhân: cập nhật họ tên / email / lớp, đổi mật khẩu, chặn trùng email
   - Cài đặt: giao diện Sáng/Tối, tùy chọn thông báo, thống kê LocalStorage,
     đặt lại dữ liệu / cài đặt (có hộp thoại xác nhận)
   - Thông báo: tổng hợp theo vai trò, lọc Tất cả / Chưa đọc / Đã đọc,
     đánh dấu đọc theo từng người dùng, đủ trạng thái Đang tải / Rỗng / Lỗi
   ========================================================= */

(() => {
  "use strict";

  const D = window.DataLesson;
  const S = window.DLSession;
  const Store = window.DLStore;
  const B = window.DLBackend;
  const UI = window.DLUI;
  if (!D || !S || !Store) return;

  const page = document.body.dataset.page;
  if (!["profile", "settings", "notifications"].includes(page)) return;

  const $ = (id) => document.getElementById(id);
  const CLASS_PATTERN = /^[A-Za-z0-9]{2,12}$/;
  const ROLE_AVATAR = { admin: "avatar--admin", teacher: "avatar--teacher", student: "avatar--student" };

  const state = {
    db: null,
    users: [],
    session: null,
    demo: true,
    user: null
  };

  // ---------- 1. Tiện ích dùng chung ----------
  function avatarClass(role) {
    return ROLE_AVATAR[role] || "avatar--student";
  }

  function setBanner(el, type, html) {
    if (!el) return;
    el.className = `lab-banner lab-banner--${type}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML = html;
    el.hidden = false;
  }

  function hideBanner(el) {
    if (!el) return;
    el.hidden = true;
    el.innerHTML = "";
  }

  function setBusy(btn, busy, busyLabel) {
    if (!btn) return;
    if (busy) {
      btn.disabled = true;
      btn.textContent = busyLabel || "Đang xử lý…";
      btn.setAttribute("aria-busy", "true");
    } else {
      btn.disabled = false;
      btn.textContent = btn.dataset.idleLabel || "Gửi";
      btn.removeAttribute("aria-busy");
    }
  }

  function initPasswordToggles() {
    document.querySelectorAll("[data-password-toggle]").forEach((btn) => {
      const input = $(btn.dataset.passwordToggle);
      if (!input) return;
      btn.addEventListener("click", () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.textContent = show ? "Ẩn" : "Hiện";
        btn.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
        btn.setAttribute("aria-pressed", String(show));
      });
    });
  }

  function isSessionStorageSession() {
    try {
      return !window.localStorage.getItem(S.SESSION_KEY) && !!window.sessionStorage.getItem(S.SESSION_KEY);
    } catch {
      return false;
    }
  }

  function sessionKindText() {
    if (B.enabled) return "Phiên máy chủ";
    if (!state.session) return "Chưa đăng nhập — hồ sơ mẫu";
    return isSessionStorageSession() ? "SessionStorage (phiên tạm thời)" : "LocalStorage (ghi nhớ trên thiết bị)";
  }

  // ---------- 2. Khung chung của 3 trang tài khoản ----------
  function resolveUser() {
    if (B.enabled) {
      state.user = { ...state.session, id: state.session.userId };
      return;
    }
    if (state.session) {
      const record = state.users.find((u) => Number(u.id) === Number(state.session.userId));
      if (record) {
        state.user = { ...record };
        return;
      }
      state.user = {
        id: state.session.userId,
        fullName: state.session.fullName,
        email: state.session.email,
        role: state.session.role,
        className: state.session.className ?? null,
        status: "active",
        createdAt: null
      };
      return;
    }

    const demo = S.demoProfile("student");
    const record = state.users.find((u) => Number(u.id) === Number(demo.userId));
    state.user = record
      ? { ...record }
      : {
          id: demo.userId,
          fullName: demo.fullName,
          email: demo.email,
          role: demo.role,
          className: demo.className,
          status: "active",
          createdAt: null
        };
  }

  function renderIdentity() {
    const user = state.user;

    const avatar = $("sidebar-avatar");
    if (avatar) {
      avatar.className = `avatar ${avatarClass(user.role)}`;
      avatar.textContent = S.initials(user.fullName);
    }

    const nameEl = $("sidebar-user-name");
    if (nameEl) nameEl.textContent = user.fullName;

    const roleEl = $("sidebar-user-role");
    if (roleEl) {
      roleEl.textContent = state.demo ? `Hồ sơ mẫu · ${S.roleLabel(user.role)}` : S.roleLabel(user.role);
    }

    const area = $("session-area");
    if (area) {
      if (state.session) {
        area.innerHTML = `<span class="xp-pill xp-pill--violet session-chip"><span class="avatar avatar--xs ${avatarClass(user.role)}" aria-hidden="true">${D.escapeHtml(S.initials(user.fullName))}</span><span class="session-chip-name">${D.escapeHtml(user.fullName)}</span></span>`;
      } else {
        area.innerHTML = '<span class="badge badge-pending">Chưa đăng nhập · hồ sơ mẫu</span><a class="btn btn-primary btn-sm" href="login.html">Đăng nhập</a>';
      }
    }
  }

  function renderDemoBanner() {
    const el = $("account-demo-banner");
    if (!el) return;
    if (!state.demo) {
      el.hidden = true;
      el.innerHTML = "";
      return;
    }
    el.innerHTML = `<span>Bạn chưa đăng nhập nên trang đang hiển thị <strong>hồ sơ mẫu Sinh viên</strong> (${D.escapeHtml(state.user.fullName)}). Đăng nhập để dùng đúng tài khoản của bạn.</span><a class="btn btn-primary btn-sm" href="login.html">Đăng nhập</a>`;
    el.hidden = false;
  }

  function bindLogout() {
    ["btn-logout", "settings-logout"].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.addEventListener("click", async () => {
        if (!S.get()) {
          D.showToast("Bạn chưa đăng nhập.", "info");
          return;
        }
        if (!(await S.logout())) return;
        D.showToast("Đã đăng xuất. Đang chuyển đến trang đăng nhập…", "success", 2500);
        window.setTimeout(() => {
          window.location.href = "login.html";
        }, 500);
      });
    });
  }

  async function applySidebarLanding() {
    const link = $("nav-dashboard");
    if (!link) return;
    const landing = await S.resolveLanding(state.user.role);
    link.href = landing.href;
    const label = link.querySelector("[data-nav-label]");
    if (!label) return;
    if (!landing.fallback) label.textContent = "Bảng điều khiển";
    else if (landing.label === "SQL Playground") label.textContent = "SQL Playground";
    else label.textContent = "Trang chủ DataLesson";
  }

  // ---------- 3. Hồ sơ cá nhân ----------
  function initProfile() {
    const user = state.user;
    const isStudent = () => state.user.role === "student";

    const form = $("profile-form");
    const fullNameInput = $("profile-fullname");
    const emailInput = $("profile-email");
    const classInput = $("profile-class");
    const classHint = $("profile-class-hint");
    const roleInput = $("profile-role");
    const saveBtn = $("profile-save");
    const resetBtn = $("profile-reset");
    const dirtyBadge = $("profile-dirty");
    const banner = $("profile-banner");

    const pwForm = $("password-form");
    const pwCurrent = $("password-current");
    const pwNew = $("password-new");
    const pwConfirm = $("password-confirm");
    const pwSave = $("password-save");
    const pwBanner = $("password-banner");
    const pwDemoNote = $("password-demo-note");

    let baseline = "";
    let saving = false;

    function populate() {
      const u = state.user;
      fullNameInput.value = u.fullName || "";
      emailInput.value = u.email || "";
      roleInput.value = S.roleLabel(u.role);
      if (isStudent()) {
        classInput.disabled = false;
        classInput.placeholder = "Ví dụ: CNTT1";
        classInput.value = u.className || "";
        if (classHint) classHint.textContent = "Gồm 2–12 chữ cái hoặc chữ số, không dấu. Bỏ trống nếu chưa có lớp.";
      } else {
        classInput.disabled = true;
        classInput.placeholder = "Chỉ dành cho tài khoản Sinh viên";
        classInput.value = "";
        if (classHint) classHint.textContent = "Chỉ tài khoản Sinh viên mới có lớp học.";
      }
    }

    function snapshot() {
      return JSON.stringify({
        fullName: fullNameInput.value.trim().replace(/\s+/g, " "),
        email: emailInput.value.trim().toLowerCase(),
        className: isStudent() ? classInput.value.trim() : ""
      });
    }

    function updateDirty() {
      const dirty = snapshot() !== baseline;
      if (dirtyBadge) dirtyBadge.hidden = !dirty;
      if (saveBtn) saveBtn.disabled = !dirty || saving;
      if (dirty) hideBanner(banner);
    }

    function renderHero() {
      const u = state.user;
      const avatar = $("profile-avatar");
      if (avatar) {
        avatar.className = `avatar avatar--lg ${avatarClass(u.role)}`;
        avatar.textContent = S.initials(u.fullName);
      }
      if ($("profile-name")) $("profile-name").textContent = u.fullName;
      const badge = $("profile-role-badge");
      if (badge) {
        badge.className = `badge ${S.roleBadgeClass(u.role)}`;
        badge.textContent = S.roleLabel(u.role);
      }
      if ($("profile-hero-email")) $("profile-hero-email").textContent = u.email;
      if ($("profile-hero-class")) {
        $("profile-hero-class").textContent = u.className ? `Lớp ${u.className}` : "Không có lớp";
      }

      const created = u.createdAt ? D.formatDateTime(u.createdAt, { dateOnly: true }) : "—";
      if ($("profile-created")) $("profile-created").textContent = created;
      if ($("profile-lastlogin")) {
        $("profile-lastlogin").textContent =
          state.session && state.session.loginAt ? D.formatDateTime(state.session.loginAt) : "Chưa đăng nhập";
      }
      if ($("info-user-id")) $("info-user-id").textContent = `#${u.id}`;
      if ($("info-status")) $("info-status").innerHTML = D.getStatusBadgeHtml(u.status || "active");
      if ($("info-created")) $("info-created").textContent = created;
      if ($("info-session")) $("info-session").textContent = sessionKindText();
    }

    async function onSave(e) {
      e.preventDefault();
      if (saving) return;
      hideBanner(banner);

      const fullName = fullNameInput.value.trim().replace(/\s+/g, " ");
      const email = emailInput.value.trim().toLowerCase();
      const classNameRaw = classInput.value.trim();
      const className = classNameRaw ? classNameRaw.toUpperCase() : "";

      let firstInvalid = null;
      const fail = (el, msg) => {
        D.setFieldError(el, msg);
        firstInvalid = firstInvalid || el;
      };

      if (!fullName) fail(fullNameInput, "Vui lòng nhập họ và tên.");
      else if (fullName.length < 3) fail(fullNameInput, "Họ và tên cần ít nhất 3 ký tự.");
      else if (fullName.length > 60) fail(fullNameInput, "Họ và tên tối đa 60 ký tự.");

      if (!email) fail(emailInput, "Vui lòng nhập email.");
      else if (!D.isValidEmail(email)) fail(emailInput, "Email không đúng định dạng (ví dụ: ten@sv.edu.vn).");
      else if (
        state.users.some(
          (u) => Number(u.id) !== Number(state.user.id) && String(u.email || "").toLowerCase() === email
        )
      ) {
        fail(emailInput, "Email này đã được dùng cho một tài khoản khác.");
      }

      if (isStudent() && className && !CLASS_PATTERN.test(className)) {
        fail(classInput, "Lớp gồm 2–12 chữ cái hoặc chữ số, không dấu (ví dụ: CNTT1).");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      saving = true;
      setBusy(saveBtn, true, "Đang lưu…");
      let patch = { fullName, email, className: isStudent() ? className || null : state.user.className ?? null };
      try {
        if (B.enabled) {
          const { user } = await B.profile.update(isStudent() ? patch : { fullName, email });
          patch = { fullName: user.fullName, email: user.email, className: user.className ?? null };
        } else {
          await Store.delay(450);
          const record = state.users.find((u) => Number(u.id) === Number(state.user.id));
          if (record) {
            Object.assign(record, patch);
            Store.saveCollection("users", state.users);
          }
        }
      } catch (error) {
        saving = false;
        setBusy(saveBtn, false);
        setBanner(banner, "error", D.escapeHtml(error.message));
        return;
      }
      if (state.session) state.session = S.update(patch);
      state.user = { ...state.user, ...patch };

      saving = false;
      setBusy(saveBtn, false);
      populate();
      renderIdentity();
      renderDemoBanner();
      renderHero();
      baseline = snapshot();
      updateDirty();
      setBanner(
        banner,
        "success",
        "Đã lưu thông tin cá nhân. Thông tin mới được dùng cho phiên đăng nhập và các trang dùng chung."
      );
      D.showToast("Đã cập nhật hồ sơ cá nhân.", "success");
      saveBtn.focus();
    }

    function onResetFields() {
      populate();
      D.clearFormErrors(form);
      baseline = snapshot();
      updateDirty();
      hideBanner(banner);
      D.showToast("Đã khôi phục về giá trị đang lưu.", "info", 2200);
      fullNameInput.focus();
    }

    // --- Đổi mật khẩu ---
    function resetPasswordSection() {
      pwForm.reset();
      D.clearFormErrors(pwForm);
      pwForm.querySelectorAll(".password-toggle").forEach((btn) => {
        const input = $(btn.dataset.passwordToggle);
        if (input) input.type = "password";
        btn.textContent = "Hiện";
        btn.setAttribute("aria-label", "Hiện mật khẩu");
        btn.setAttribute("aria-pressed", "false");
      });
    }

    async function onPasswordSubmit(e) {
      e.preventDefault();
      if (pwSave.disabled) return;
      hideBanner(pwBanner);

      const record = state.users.find((u) => Number(u.id) === Number(state.user.id));
      const current = pwCurrent.value;
      const next = pwNew.value;
      const confirm = pwConfirm.value;

      let firstInvalid = null;
      const fail = (el, msg) => {
        D.setFieldError(el, msg);
        firstInvalid = firstInvalid || el;
      };

      if (!current) fail(pwCurrent, "Vui lòng nhập mật khẩu hiện tại.");
      else if (record && !S.verifyPassword(record, current)) fail(pwCurrent, "Mật khẩu hiện tại không đúng.");

      if (!next) fail(pwNew, "Vui lòng nhập mật khẩu mới.");
      else if (next === current) fail(pwNew, "Mật khẩu mới cần khác mật khẩu hiện tại.");
      else if (next.length < 8) fail(pwNew, "Mật khẩu mới cần ít nhất 8 ký tự.");
      else if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) fail(pwNew, "Mật khẩu mới cần có cả chữ và số.");

      if (!confirm) fail(pwConfirm, "Vui lòng nhập lại mật khẩu mới.");
      else if (confirm !== next) fail(pwConfirm, "Mật khẩu nhập lại không khớp.");

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (!B.enabled && !record) {
        setBanner(pwBanner, "error", "Không tìm thấy tài khoản của bạn trong dữ liệu. Hãy đăng xuất và đăng nhập lại.");
        return;
      }

      setBusy(pwSave, true, "Đang cập nhật…");
      try {
        if (B.enabled) await B.auth.changePassword({ currentPassword: current, newPassword: next });
        else {
          await Store.delay(450);
          record.passwordHash = S.hashPassword(next);
          Store.saveCollection("users", state.users);
        }
      } catch (error) {
        setBusy(pwSave, false);
        setBanner(pwBanner, "error", D.escapeHtml(error.message));
        return;
      }
      setBusy(pwSave, false);

      resetPasswordSection();
      setBanner(pwBanner, "success", "Đã đổi mật khẩu thành công. Lần đăng nhập tới hãy dùng mật khẩu mới.");
      D.showToast("Đã cập nhật mật khẩu đăng nhập.", "success");
      pwCurrent.focus();
    }

    function initPasswordSection() {
      if (state.demo) {
        if (pwDemoNote) pwDemoNote.hidden = false;
        pwForm.querySelectorAll("input, button").forEach((el) => {
          el.disabled = true;
        });
        return;
      }
      D.bindAutoClearValidation(pwForm);
      pwForm.addEventListener("submit", onPasswordSubmit);
    }

    // --- Gắn sự kiện & hiển thị ban đầu ---
    populate();
    baseline = snapshot();
    updateDirty();
    renderHero();

    D.bindAutoClearValidation(form);
    form.addEventListener("input", updateDirty);
    form.addEventListener("submit", onSave);
    resetBtn.addEventListener("click", onResetFields);
    initPasswordSection();

    applySidebarLanding();
  }

  // ---------- 4. Cài đặt ----------
  function initSettings() {
    let current = Store.getSettings();

    const themeBanner = $("theme-banner");
    const storageBanner = $("storage-banner");
    const themeInputs = [...document.querySelectorAll('input[name="theme"]')];
    const notifInputs = [...document.querySelectorAll("[data-notif-setting]")];
    const resetDataBtn = $("btn-reset-data");
    const resetSettingsBtn = $("btn-reset-settings");

    function syncControls() {
      themeInputs.forEach((input) => {
        input.checked = current.theme === input.value;
      });
      notifInputs.forEach((input) => {
        input.checked = !!current.notifications[input.dataset.notifSetting];
      });
    }

    function renderStorage() {
      const overrideNames = Store.getOverrideNames();
      const dbMap = (state.db && state.db.db) || {};

      const tagsEl = $("override-tags");
      if (tagsEl) {
        if (overrideNames.length) {
          tagsEl.innerHTML = overrideNames
            .map((name) => {
              const count = Array.isArray(dbMap[name]) ? dbMap[name].length : 0;
              return `<span class="tag-code">${D.escapeHtml(name)} · ${count} bản ghi</span>`;
            })
            .join("");
        } else {
          tagsEl.innerHTML =
            '<span class="panel-lead mb-0">Chưa có bảng nào bị chỉnh sửa — đang dùng nguyên dữ liệu <code class="code-inline">db.json</code>.</span>';
        }
      }

      if ($("storage-override-count")) $("storage-override-count").textContent = String(overrideNames.length);
      if ($("storage-read-count")) {
        $("storage-read-count").textContent = String(Store.getReadMap(`user-${state.user.id}`).length);
      }
      if ($("storage-session")) {
        $("storage-session").textContent = state.session ? "Đang đăng nhập" : "Chưa đăng nhập";
      }

      const cache = Store.getDatasetCache();
      if ($("storage-dataset")) {
        $("storage-dataset").textContent = cache
          ? cache.source === "file"
            ? "sql-sample.json (tệp mẫu)"
            : "Bản dự phòng (fallback)"
          : "Chưa nạp";
      }
      if ($("storage-digest")) {
        $("storage-digest").textContent = current.notifications.weeklyDigest ? "Đang bật" : "Đang tắt";
      }
    }

    function renderSessionPanel() {
      const u = state.user;
      const s = state.session;
      if ($("settings-account")) $("settings-account").textContent = `${u.fullName} · ${u.email}`;
      if ($("settings-role")) {
        $("settings-role").textContent = `${S.roleLabel(u.role)}${state.demo ? " (hồ sơ mẫu)" : ""}`;
      }
      if ($("settings-login-at")) {
        $("settings-login-at").textContent = s && s.loginAt ? D.formatDateTime(s.loginAt) : "Chưa đăng nhập";
      }
      if ($("settings-remember")) $("settings-remember").textContent = sessionKindText();

      const logoutBtn = $("settings-logout");
      const loginLink = $("settings-login-link");
      if (logoutBtn) logoutBtn.hidden = !s;
      if (loginLink) loginLink.hidden = !!s;
    }

    themeInputs.forEach((input) => {
      input.addEventListener("change", () => {
        if (!input.checked) return;
        current = Store.saveSettings({ theme: input.value });
        Store.applyTheme(current.theme);
        const label = input.value === "dark" ? "Tối" : "Sáng";
        setBanner(
          themeBanner,
          "success",
          `Đã chuyển giao diện sang chế độ <strong>${label}</strong>. Lựa chọn được áp dụng cho mọi trang dùng chung.`
        );
        D.showToast(`Đã bật giao diện ${label}.`, "success", 2400);
        renderStorage();
      });
    });

    notifInputs.forEach((input) => {
      input.addEventListener("change", () => {
        const key = input.dataset.notifSetting;
        current = Store.saveSettings({ notifications: { [key]: input.checked } });
        const row = input.closest(".setting-row");
        const titleEl = row ? row.querySelector(".setting-title") : null;
        const title = titleEl ? titleEl.textContent : key;
        D.showToast(`${input.checked ? "Đã bật" : "Đã tắt"}: ${title}.`, "info", 2400);
        renderStorage();
      });
    });

    async function onResetData() {
      if (!UI) return;
      const ok = await UI.confirm({
        title: "Đặt lại dữ liệu mẫu?",
        message:
          "Toàn bộ thay đổi trên dữ liệu db.json (người dùng, khóa học, chương, bài nộp…), lịch sử SQL và trạng thái đã đọc thông báo sẽ bị xóa để trở về dữ liệu gốc. Phiên đăng nhập và cài đặt hiển thị được giữ nguyên.",
        confirmLabel: "Đặt lại dữ liệu",
        cancelLabel: "Hủy",
        tone: "danger"
      });
      if (!ok) return;

      Store.resetData();
      const loaded = await Store.load({ force: true });
      state.db = loaded;
      state.users = B.enabled ? [] : loaded.db.users || [];
      resolveUser();
      renderIdentity();
      renderDemoBanner();
      renderSessionPanel();
      renderStorage();
      setBanner(
        storageBanner,
        "success",
        'Đã đặt lại toàn bộ dữ liệu mẫu về trạng thái ban đầu trong <code class="code-inline">db.json</code>. Phiên đăng nhập và cài đặt hiển thị được giữ nguyên.'
      );
      D.showToast("Đã đặt lại dữ liệu mẫu.", "success");
    }

    async function onResetSettings() {
      if (!UI) return;
      const ok = await UI.confirm({
        title: "Khôi phục cài đặt mặc định?",
        message:
          "Giao diện sẽ trở về chế độ Sáng và các tùy chọn thông báo đều trở về mặc định. Dữ liệu mẫu, hồ sơ và phiên đăng nhập không bị ảnh hưởng.",
        confirmLabel: "Khôi phục mặc định",
        cancelLabel: "Hủy",
        tone: "primary"
      });
      if (!ok) return;

      Store.resetSettings();
      current = Store.getSettings();
      Store.applyTheme(current.theme);
      syncControls();
      renderStorage();
      setBanner(themeBanner, "success", "Đã khôi phục cài đặt giao diện và thông báo về mặc định (giao diện Sáng).");
      D.showToast("Đã khôi phục cài đặt mặc định.", "success");
    }

    syncControls();
    renderStorage();
    renderSessionPanel();
    applySidebarLanding();
    Store.loadDataset()
      .then(() => renderStorage())
      .catch(() => {});

    if (resetDataBtn) resetDataBtn.addEventListener("click", onResetData);
    if (resetSettingsBtn) resetSettingsBtn.addEventListener("click", onResetSettings);
  }

  // ---------- 5. Thông báo ----------
  function initNotifications() {
    const user = state.user;
    const userKey = `user-${user.id}`;

    const listEl = $("notif-list");
    const stateEl = $("notif-state");
    const liveEl = $("notif-live");
    const markAllBtn = $("btn-mark-all");
    const refreshBtn = $("btn-refresh");
    const simSelect = $("state-simulation");
    const filterBtns = [...document.querySelectorAll("[data-notif-filter]")];

    const TONE_BADGE = {
      success: "badge-success",
      warning: "badge-pending",
      danger: "badge-danger",
      info: "badge-info",
      violet: "badge-info"
    };

    const ICONS = {
      success:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
      warning:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
      danger:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
      info:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
      violet:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>'
    };

    const SUB_TEXT = {
      pending: { tone: "warning", label: "Đang chờ chấm", base: "Bài nộp của bạn đã được ghi nhận và đang chờ giảng viên chấm điểm." },
      passed: { tone: "success", label: "Đạt", base: "Bài nộp đã đạt yêu cầu." },
      failed: { tone: "danger", label: "Chưa đạt", base: "Bài nộp chưa đạt yêu cầu." },
      rejected: { tone: "danger", label: "Bị từ chối", base: "Bài nộp bị từ chối." },
      archived: { tone: "info", label: "Đã lưu trữ", base: "Bài nộp đã được lưu trữ." }
    };

    let allItems = [];
    let readSet = new Set(Store.getReadMap(userKey));
    let filter = "all";
    let loading = true;
    let sim = Store.simulatedState();
    if (simSelect) simSelect.value = sim;

    function buildNotifications(db) {
      const items = [];
      const now = new Date().toISOString();
      const exercises = new Map((db.exercises || []).map((e) => [Number(e.id), e]));
      const users = db.users || [];
      const userById = new Map(users.map((u) => [Number(u.id), u]));
      const submissions = db.submissions || [];
      const feedbacks = db.topicFeedbacks || [];
      const isStudent = user.role === "student";
      const isStaff = user.role === "teacher" || user.role === "admin";

      if (isStudent) {
        // Bài nộp của chính sinh viên đang xem
        submissions
          .filter((s) => Number(s.studentId) === Number(user.id))
          .forEach((s) => {
            const st = SUB_TEXT[s.status] || { tone: "info", label: "Cập nhật", base: "Bài nộp đã được cập nhật." };
            const ex = exercises.get(Number(s.exerciseId));
            const exTitle = ex ? ex.title : `Bài tập #${s.exerciseId}`;
            let message = st.base;
            if (s.status !== "pending" && s.score !== null && s.score !== undefined) {
              message += ` Điểm: ${Number(s.score)}/10.`;
            }
            if (s.feedback) message += ` Nhận xét: “${s.feedback}”`;
            items.push({
              id: `sub-${s.id}`,
              time: s.submittedAt || now,
              tone: st.tone,
              badge: st.label,
              badgeClass: TONE_BADGE[st.tone] || "badge-info",
              title: `${st.label}: ${exTitle}`,
              message,
              link: null
            });
          });

        // Góp ý chủ đề do chính sinh viên gửi (khớp theo email)
        feedbacks
          .filter((f) => String(f.email || "").toLowerCase() === String(user.email || "").toLowerCase())
          .forEach((f) => {
            const stateText =
              f.status === "approved" ? "đã được duyệt" : f.status === "rejected" ? "bị từ chối" : "đang chờ duyệt";
            items.push({
              id: `topic-${f.id}`,
              time: f.createdAt || now,
              tone: f.status === "approved" ? "success" : f.status === "rejected" ? "danger" : "warning",
              badge: "Góp ý chủ đề",
              badgeClass: TONE_BADGE.info,
              title: `Góp ý chủ đề “${f.topic}” ${stateText}`,
              message: `Chủ đề ${f.category}: ${f.topic}.`,
              link: null
            });
          });
      }

      if (isStaff) {
        submissions
          .filter((s) => s.status === "pending")
          .forEach((s) => {
            const ex = exercises.get(Number(s.exerciseId));
            const student = userById.get(Number(s.studentId));
            items.push({
              id: `sub-${s.id}`,
              time: s.submittedAt || now,
              tone: "warning",
              badge: "Cần chấm",
              badgeClass: TONE_BADGE.warning,
              title: `Bài nộp mới cần chấm: ${ex ? ex.title : `Bài tập #${s.exerciseId}`}`,
              message: `${student ? student.fullName : `Sinh viên #${s.studentId}`} đã nộp bài lúc ${D.formatDateTime(s.submittedAt)} và đang chờ chấm điểm.`,
              link: null
            });
          });

        feedbacks
          .filter((f) => f.status === "pending")
          .forEach((f) => {
            items.push({
              id: `topic-${f.id}`,
              time: f.createdAt || now,
              tone: "violet",
              badge: "Góp ý chờ duyệt",
              badgeClass: TONE_BADGE.violet,
              title: `Góp ý chờ duyệt: ${f.topic}`,
              message: `${f.authorName} (${f.category}) đề xuất bổ sung chủ đề “${f.topic}”.`,
              link: null
            });
          });
      }

      if (user.role === "admin") {
        users
          .filter((u) => u.status === "disabled")
          .forEach((u) => {
            items.push({
              id: `user-${u.id}`,
              time: u.createdAt || now,
              tone: "danger",
              badge: "Tài khoản bị vô hiệu hóa",
              badgeClass: TONE_BADGE.danger,
              title: `Tài khoản đang bị vô hiệu hóa: ${u.fullName}`,
              message: `${u.fullName} (${S.roleLabel(u.role)} · ${u.email}) hiện không thể đăng nhập. Có thể kích hoạt lại tại trang Quản lý người dùng.`,
              link: { href: "../admin/admin-user-management.html", label: "Mở Quản lý người dùng" }
            });
          });
      }

      // Thông báo chào mừng (mọi vai trò)
      items.push({
        id: "sys-welcome",
        time: user.createdAt || now,
        tone: "violet",
        badge: "Hệ thống",
        badgeClass: TONE_BADGE.violet,
        title: "Chào mừng bạn đến với DataLesson",
        message: `Xin chào ${user.fullName}! Hồ sơ của bạn đã sẵn sàng. Hãy bắt đầu với các bài tập ER, chuẩn hóa và SQL trong không gian học tập của bạn.`,
        link: isStudent ? { href: "../student/student-sql-playground.html", label: "Mở SQL Playground" } : null
      });

      // Bản tin tổng hợp tuần (bật trong Cài đặt)
      if (Store.getSettings().notifications.weeklyDigest) {
        const passed = submissions.filter((s) => s.status === "passed").length;
        const pending = submissions.filter((s) => s.status === "pending").length;
        const pendingFb = feedbacks.filter((f) => f.status === "pending").length;
        items.push({
          id: "digest-weekly",
          time: now,
          tone: "info",
          badge: "Bản tin tuần",
          badgeClass: TONE_BADGE.info,
          title: "Bản tin tổng hợp hằng tuần",
          message: `Tuần này có ${submissions.length} bài nộp (${passed} đạt, ${pending} đang chờ chấm) và ${pendingFb} góp ý chủ đề đang chờ duyệt.`,
          link: { href: "settings.html", label: "Quản lý tại Cài đặt" }
        });
      }

      items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      return items;
    }

    function notifHtml(item) {
      const unread = !readSet.has(item.id);
      const icon = ICONS[item.tone] || ICONS.info;
      const badgeClass = item.badgeClass || TONE_BADGE[item.tone] || "badge-info";
      const toggleLabel = unread ? "Đánh dấu đã đọc" : "Đánh dấu chưa đọc";
      return `
        <li class="notif-item${unread ? " notif-item--unread" : ""}" data-id="${D.escapeHtml(item.id)}">
          <span class="notif-icon notif-icon--${item.tone}" aria-hidden="true">${icon}</span>
          <div class="notif-body">
            <div class="notif-head">
              ${unread ? '<span class="notif-unread-dot" aria-hidden="true"></span>' : ""}
              <h3 class="notif-title">${D.escapeHtml(item.title)}</h3>
            </div>
            <p class="notif-text">${D.escapeHtml(item.message)}</p>
            <div class="notif-meta">
              <span class="badge ${badgeClass}">${D.escapeHtml(item.badge)}</span>
              <time datetime="${D.escapeHtml(item.time)}">${D.escapeHtml(D.formatDateTime(item.time))}</time>
              ${item.link ? `<a class="notif-link" href="${item.link.href}">${D.escapeHtml(item.link.label)}</a>` : ""}
              <button type="button" class="notif-toggle" data-notif-toggle="${D.escapeHtml(item.id)}" aria-label="${toggleLabel}: ${D.escapeHtml(item.title)}">${toggleLabel}</button>
            </div>
          </div>
        </li>`;
    }

    function renderCounts() {
      const unreadCount = allItems.filter((item) => !readSet.has(item.id)).length;
      const readCount = allItems.length - unreadCount;
      if ($("count-all")) $("count-all").textContent = String(allItems.length);
      if ($("count-unread")) $("count-unread").textContent = String(unreadCount);
      if ($("count-read")) $("count-read").textContent = String(readCount);
      filterBtns.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.notifFilter === filter));
      });
      if (markAllBtn) markAllBtn.disabled = loading || unreadCount === 0;
    }

    function render() {
      renderCounts();
      if (loading) {
        listEl.hidden = true;
        listEl.innerHTML = "";
        return;
      }

      // Xóa hộp trạng thái cũ (nếu có) trước khi vẽ danh sách / hộp rỗng mới
      stateEl.hidden = true;
      stateEl.innerHTML = "";

      if (!allItems.length) {
        const isSimEmpty = sim === "empty";
        D.renderStateBox(stateEl, {
          type: "empty",
          title: "Chưa có thông báo nào",
          message: isSimEmpty
            ? "Kịch bản mô phỏng: danh sách thông báo đang rỗng."
            : "Khi có bài nộp, điểm số hoặc phản hồi chủ đề mới, thông báo sẽ xuất hiện tại đây.",
          actionLabel: isSimEmpty ? "Tải lại danh sách thật" : "",
          onAction: isSimEmpty ? () => setSim("") : null
        });
        stateEl.hidden = false;
        listEl.hidden = true;
        listEl.innerHTML = "";
        return;
      }

      const visible = allItems.filter((item) => {
        if (filter === "unread") return !readSet.has(item.id);
        if (filter === "read") return readSet.has(item.id);
        return true;
      });

      if (!visible.length) {
        const info =
          filter === "read"
            ? {
                title: "Chưa có thông báo nào trong mục này",
                message: "Hãy chuyển sang mục khác để xem các thông báo còn lại."
              }
            : {
                title: "Bạn đã đọc hết thông báo",
                message: "Không còn thông báo chưa đọc. Tuyệt vời!"
              };
        D.renderStateBox(stateEl, {
          type: "empty",
          title: info.title,
          message: info.message,
          actionLabel: "Xem tất cả",
          onAction: () => setFilter("all")
        });
        stateEl.hidden = false;
        listEl.hidden = true;
        listEl.innerHTML = "";
        return;
      }

      listEl.innerHTML = visible.map(notifHtml).join("");
      listEl.hidden = false;
    }

    function setFilter(value) {
      if (!["all", "unread", "read"].includes(value)) return;
      filter = value;
      render();
      const btn = filterBtns.find((b) => b.dataset.notifFilter === value);
      if (btn) btn.focus();
    }

    function setSim(value) {
      sim = ["loading", "empty", "error"].includes(value) ? value : "";
      if (simSelect) simSelect.value = sim;
      const url = new URL(window.location.href);
      if (sim) url.searchParams.set("state", sim);
      else url.searchParams.delete("state");
      window.history.replaceState(null, "", url);
      load();
    }

    async function load({ announce = false } = {}) {
      loading = true;
      allItems = [];
      render();
      stateEl.hidden = false;
      D.renderStateBox(stateEl, {
        type: "loading",
        title: "Đang tải thông báo…",
        message: "Đang tổng hợp bài nộp, điểm và phản hồi chủ đề của bạn."
      });

      await Store.delay(sim === "loading" ? 1600 : 450);

      if (sim === "loading") {
        // Giữ nguyên vòng xoay để quay video minh chứng trạng thái Đang tải
        return;
      }

      if (sim === "error") {
        loading = false;
        allItems = [];
        renderCounts();
        listEl.hidden = true;
        listEl.innerHTML = "";
        D.renderStateBox(stateEl, {
          type: "error",
          title: "Không tải được thông báo",
          message: "Đã xảy ra lỗi khi tải danh sách thông báo (kịch bản mô phỏng). Vui lòng thử lại.",
          actionLabel: "Thử lại",
          onAction: () => setSim("")
        });
        stateEl.hidden = false;
        return;
      }

      const loaded = await Store.load();
      allItems = sim === "empty" ? [] : buildNotifications(loaded.db);
      loading = false;
      render();
      if (announce) {
        liveEl.textContent =
          sim === "empty" ? "Danh sách thông báo đang rỗng (kịch bản mô phỏng)." : `Đã tải ${allItems.length} thông báo.`;
      }
    }

    // Sự kiện
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => setFilter(btn.dataset.notifFilter));
    });

    if (simSelect) {
      simSelect.addEventListener("change", () => setSim(simSelect.value));
    }

    if (markAllBtn) {
      markAllBtn.addEventListener("click", () => {
        if (loading || !allItems.length) return;
        allItems.forEach((item) => readSet.add(item.id));
        Store.setReadMap(userKey, [...readSet]);
        render();
        liveEl.textContent = "Đã đánh dấu tất cả thông báo là đã đọc.";
        D.showToast("Đã đánh dấu tất cả thông báo là đã đọc.", "success", 2400);
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", async () => {
        D.showToast("Đang làm mới danh sách thông báo…", "info", 1600);
        readSet = new Set(Store.getReadMap(userKey));
        await load({ announce: true });
        if (!loading && sim !== "error") {
          D.showToast("Đã làm mới danh sách thông báo.", "success", 2200);
        }
      });
    }

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-notif-toggle]");
      if (!btn) return;
      const id = btn.dataset.notifToggle;
      if (!id) return;

      const wasUnread = !readSet.has(id);
      if (wasUnread) readSet.add(id);
      else readSet.delete(id);
      Store.setReadMap(userKey, [...readSet]);
      render();
      liveEl.textContent = wasUnread
        ? "Đã đánh dấu thông báo là đã đọc."
        : "Đã đánh dấu thông báo là chưa đọc.";

      // Giữ vị trí bàn phím trên nút tương ứng sau khi danh sách vẽ lại
      const again = listEl.querySelector(`[data-notif-toggle="${id}"]`);
      if (again) {
        again.focus();
      } else {
        const fb = filterBtns.find((b) => b.dataset.notifFilter === filter);
        if (fb) fb.focus();
      }
    });

    applySidebarLanding();
    load();
  }

  // ---------- 6. Khởi động ----------
  async function boot() {
    if (!(await S.prepare())) return;
    if (B.enabled && !S.get()) {
      window.location.replace(`login.html?next=${encodeURIComponent(`../shared/${page}.html`)}`);
      return;
    }
    const loaded = await Store.load();
    state.db = loaded;
    state.users = B.enabled ? [] : loaded.db.users || [];
    state.session = S.get();
    state.demo = !state.session;

    resolveUser();
    renderIdentity();
    renderDemoBanner();
    bindLogout();
    initPasswordToggles();

    if (page === "profile") initProfile();
    else if (page === "settings") initSettings();
    else initNotifications();
  }

  boot();
})();
