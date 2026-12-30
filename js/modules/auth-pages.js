/* =========================================================
   DataLesson (CSE122) — Logic trang Đăng nhập / Đăng ký / Quên mật khẩu
   Tệp: js/modules/auth-pages.js (SV3 — TASK-18)
   - Đăng nhập: kiểm tra dữ liệu, báo lỗi theo từng trường, tạm khóa 30 giây
     sau 5 lần sai, chặn tài khoản bị vô hiệu hóa, điều hướng theo vai trò
   - Đăng ký: kiểm tra trùng email, đo độ mạnh mật khẩu, lưu người dùng mới
     vào db.json (LocalStorage) với mật khẩu đã băm
   - Quên mật khẩu: phản hồi trung tính (không lộ email có tồn tại hay không),
     sinh mã đặt lại mô phỏng và đếm ngược thời gian gửi lại
   ========================================================= */

(() => {
  "use strict";

  const D = window.DataLesson;
  const S = window.DLSession;
  const Store = window.DLStore;
  const B = window.DLBackend;
  if (!D || !S || !Store) return;

  const page = document.body.dataset.page;
  if (!["login", "register", "forgot-password"].includes(page)) return;

  const $ = (id) => document.getElementById(id);
  const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
  const CLASS_PATTERN = /^[A-Za-z0-9]{2,12}$/;
  const LOCK_KEY = "datalesson_login_lock_v1";
  const MAX_FAILS = 5;
  const LOCK_MS = 30000;

  // ---------- 1. Tiện ích dùng chung cho 3 trang ----------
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

  function avatarClass(role) {
    if (role === "admin") return "avatar--admin";
    if (role === "teacher") return "avatar--teacher";
    return "avatar--student";
  }

  function checkEmail(value) {
    const v = String(value ?? "").trim();
    if (!v) return "Vui lòng nhập email.";
    if (!D.isValidEmail(v)) return "Email không đúng định dạng (ví dụ: ten@sv.edu.vn).";
    return "";
  }

  function checkPassword(pw) {
    const v = String(pw ?? "");
    if (!v) return "Vui lòng nhập mật khẩu.";
    if (v.length < 8) return "Mật khẩu cần ít nhất 8 ký tự.";
    if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "Mật khẩu cần có cả chữ và số.";
    return "";
  }

  function passwordScore(pw) {
    const v = String(pw ?? "");
    if (!v) return 0;
    if (!PASSWORD_PATTERN.test(v)) return 1;
    const extra = /[^A-Za-z0-9]/.test(v) || /[A-Z]/.test(v);
    if (v.length >= 12 && extra) return 3;
    return 2;
  }

  // ---------- 2. Trang Đăng nhập ----------
  function initLogin() {
    const form = $("login-form");
    const emailInput = $("login-email");
    const passwordInput = $("login-password");
    const rememberInput = $("login-remember");
    const submitBtn = $("login-submit");
    const banner = $("login-banner");
    const sessionBox = $("login-session");
    const registerArea = $("login-register-area");

    const params = new URLSearchParams(window.location.search);
    const settings = Store.getSettings();
    const inMaintenance = !B.enabled && settings.access.mode === "maintenance";
    const maintenanceHtml =
      "Hệ thống đang ở <strong>chế độ bảo trì</strong>. Chỉ tài khoản <strong>Quản trị viên</strong> có thể đăng nhập trong thời gian này.";

    function resetBanner() {
      if (inMaintenance) setBanner(banner, "warning", maintenanceHtml);
      else hideBanner(banner);
    }

    if (inMaintenance) setBanner(banner, "warning", maintenanceHtml);

    if (settings.access.allowSelfRegister === false && registerArea) {
      registerArea.innerHTML = 'Tự đăng ký đang tắt bởi quản trị viên. <a href="../../index.html">Về trang chủ</a>';
    }

    const prefill = params.get("email");
    if (prefill) emailInput.value = prefill.trim();

    // Thẻ phiên hiện có (nếu người dùng đã đăng nhập rồi)
    async function renderExistingSession() {
      const current = S.get();
      if (!current) {
        sessionBox.hidden = true;
        sessionBox.innerHTML = "";
        return;
      }
      const landing = await S.resolveLanding(current.role);
      sessionBox.innerHTML = `
        <div class="auth-session-main">
          <span class="avatar avatar--sm ${avatarClass(current.role)}" aria-hidden="true">${D.escapeHtml(S.initials(current.fullName))}</span>
          <div class="auth-session-text">
            <p class="auth-session-title">Bạn đang đăng nhập: <strong>${D.escapeHtml(current.fullName)}</strong></p>
            <p class="auth-session-sub">${D.escapeHtml(S.roleLabel(current.role))} · ${D.escapeHtml(current.email)}</p>
          </div>
        </div>
        <div class="auth-session-actions">
          <a class="btn btn-primary btn-sm" href="${landing.href}">${landing.fallback ? `Mở ${D.escapeHtml(landing.label)}` : "Vào bảng điều khiển"}</a>
          <button type="button" class="btn btn-outline btn-sm" data-switch-account>Đăng xuất để đổi tài khoản</button>
        </div>`;
      sessionBox.hidden = false;
    }

    sessionBox.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-switch-account]");
      if (!btn) return;
      if (!(await S.logout())) return;
      passwordInput.value = "";
      if (!inMaintenance) setBanner(banner, "info", "Đã đăng xuất phiên hiện tại. Hãy đăng nhập bằng tài khoản khác nếu muốn.");
      renderExistingSession();
      emailInput.focus();
      emailInput.select();
    });

    // Tạm khóa sau nhiều lần nhập sai (lưu trong sessionStorage của tab)
    let lockTimer = null;

    function readLock() {
      try {
        const raw = window.sessionStorage.getItem(LOCK_KEY);
        const data = raw ? JSON.parse(raw) : null;
        if (!data || typeof data.lockUntil !== "number") return { fails: 0, lockUntil: 0 };
        if (data.lockUntil && data.lockUntil <= Date.now()) return { fails: 0, lockUntil: 0 };
        return { fails: Number(data.fails) || 0, lockUntil: data.lockUntil };
      } catch {
        return { fails: 0, lockUntil: 0 };
      }
    }

    function writeLock(data) {
      try {
        if (!data.fails && !data.lockUntil) window.sessionStorage.removeItem(LOCK_KEY);
        else window.sessionStorage.setItem(LOCK_KEY, JSON.stringify(data));
      } catch {
        /* Bỏ qua nếu trình duyệt chặn storage */
      }
    }

    function startLockCountdown(lockUntil) {
      if (lockTimer) window.clearInterval(lockTimer);

      const finish = () => {
        window.clearInterval(lockTimer);
        lockTimer = null;
        writeLock({ fails: 0, lockUntil: 0 });
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-busy");
        submitBtn.textContent = submitBtn.dataset.idleLabel || "Đăng nhập";
        resetBanner();
        D.showToast("Biểu mẫu đăng nhập đã mở khóa. Bạn có thể thử lại.", "info");
      };

      const tick = () => {
        const remain = lockUntil - Date.now();
        if (remain <= 0) {
          finish();
          return;
        }
        const sec = Math.ceil(remain / 1000);
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-busy", "true");
        submitBtn.textContent = `Thử lại sau ${sec}s`;
      };

      const secondsLeft = Math.ceil((lockUntil - Date.now()) / 1000);
      setBanner(
        banner,
        "warning",
        `Bạn đã nhập sai <strong>${MAX_FAILS}</strong> lần liên tiếp. Vì an toàn, biểu mẫu tạm khóa trong <strong>${secondsLeft} giây</strong>.`
      );
      tick();
      lockTimer = window.setInterval(tick, 250);
    }

    // Bấm thẻ tài khoản demo -> điền nhanh email + mật khẩu chung
    document.querySelectorAll("[data-demo-email]").forEach((btn) => {
      if (B.enabled) { btn.hidden = true; return; }
      btn.addEventListener("click", () => {
        const email = btn.dataset.demoEmail;
        if (!email) return;
        emailInput.value = email;
        passwordInput.value = S.DEMO_PASSWORD;
        D.clearFieldError(emailInput);
        D.clearFieldError(passwordInput);
        if (lockTimer) return;
        resetBanner();
        const nameEl = btn.querySelector(".demo-account-name");
        const name = nameEl ? nameEl.textContent.split("·")[0].trim() : email;
        D.showToast(`Đã điền tài khoản demo: ${name} (${email}).`, "info", 2600);
        submitBtn.focus();
      });
    });

    async function onSubmit(e) {
      e.preventDefault();
      if (submitBtn.disabled || lockTimer) return;

      const lock = B.enabled ? {} : readLock();
      if (lock.lockUntil > Date.now()) {
        startLockCountdown(lock.lockUntil);
        return;
      }

      const email = emailInput.value.trim();
      const password = passwordInput.value;
      let firstInvalid = null;

      const emailErr = checkEmail(email);
      if (emailErr) {
        D.setFieldError(emailInput, emailErr);
        firstInvalid = emailInput;
      }
      if (!password) {
        D.setFieldError(passwordInput, "Vui lòng nhập mật khẩu.");
        firstInvalid = firstInvalid || passwordInput;
      }
      if (firstInvalid) {
        resetBanner();
        firstInvalid.focus();
        return;
      }

      setBusy(submitBtn, true, "Đang đăng nhập…");
      let result;
      try {
        if (B.enabled) {
          await B.auth.login({ email, password, remember: rememberInput.checked });
          const user = await S.refresh();
          if (!user) throw new Error("Máy chủ không thiết lập được phiên đăng nhập.");
          result = { ok: true, user };
        } else {
          await Store.delay(450);
          result = S.authenticate((await Store.load()).db, email, password);
        }
      } catch (error) {
        setBusy(submitBtn, false);
        setBanner(banner, "error", D.escapeHtml(error.message));
        return;
      }

      if (!result.ok) {
        setBusy(submitBtn, false);

        if (result.code === "disabled") {
          setBanner(banner, "error", `<strong>Không thể đăng nhập.</strong> ${D.escapeHtml(result.message)}`);
          passwordInput.focus();
          return;
        }

        const nextFails = (lock.fails || 0) + 1;
        if (nextFails >= MAX_FAILS) {
          const lockUntil = Date.now() + LOCK_MS;
          writeLock({ fails: 0, lockUntil });
          startLockCountdown(lockUntil);
          return;
        }

        writeLock({ fails: nextFails, lockUntil: 0 });
        const remain = MAX_FAILS - nextFails;
        setBanner(
          banner,
          "error",
          `<strong>Đăng nhập thất bại.</strong> ${D.escapeHtml(result.message)} Bạn còn <strong>${remain}</strong> lần thử trước khi biểu mẫu tạm khóa ${Math.round(LOCK_MS / 1000)} giây.`
        );
        passwordInput.focus();
        passwordInput.select();
        return;
      }

      writeLock({ fails: 0, lockUntil: 0 });

      if (inMaintenance && result.user.role !== "admin") {
        setBusy(submitBtn, false);
        setBanner(banner, "error", `<strong>Chưa thể đăng nhập.</strong> ${maintenanceHtml}`);
        return;
      }

      if (!B.enabled) S.set(result.user, { remember: !!rememberInput.checked });

      // Điều hướng: ưu tiên ?next= hợp lệ; nếu không có thì về trang đích theo vai trò
      const next = (params.get("next") || "").trim();
      let target = null;
      let targetLabel = "";
      let isFallback = false;

      if (next) {
        const redirect = S.resolveRedirect(next, result.user.role);
        if (/403\.html/i.test(redirect)) {
          setBanner(
            banner,
            "success",
            `<strong>Đăng nhập thành công.</strong> Tuy nhiên tài khoản <strong>${D.escapeHtml(S.roleLabel(result.user.role))}</strong> không đủ quyền mở trang đã yêu cầu. Đang chuyển đến trang thông báo…`
          );
          window.setTimeout(() => {
            window.location.href = redirect;
          }, 800);
          return;
        }
        if (redirect && redirect !== S.homeFor(result.user.role)) {
          target = redirect;
          targetLabel = "trang đã yêu cầu";
        }
      }

      if (!target) {
        const landing = await S.resolveLanding(result.user.role);
        target = landing.href;
        targetLabel = landing.label;
        isFallback = landing.fallback;
      }

      setBanner(
        banner,
        "success",
        `<strong>Đăng nhập thành công</strong> với vai trò <strong>${D.escapeHtml(S.roleLabel(result.user.role))}</strong>. Đang chuyển đến <strong>${D.escapeHtml(targetLabel)}</strong>…`
      );
      if (isFallback) {
        D.showToast(`Trang bảng điều khiển chưa được triển khai, đang mở ${targetLabel}.`, "info", 4000);
      }
      window.setTimeout(() => {
        window.location.href = target;
      }, 800);
    }

    D.bindAutoClearValidation(form);
    form.addEventListener("submit", onSubmit);

    const initialLock = B.enabled ? {} : readLock();
    if (initialLock.lockUntil > Date.now()) startLockCountdown(initialLock.lockUntil);

    if (B.enabled) {
      S.prepare().then((ok) => { if (ok) renderExistingSession(); });
    } else renderExistingSession();
  }

  // ---------- 3. Trang Đăng ký ----------
  function initRegister() {
    const access = Store.getSettings().access;
    const gate = $("register-gate");
    const body = $("register-body");
    const titleEl = document.querySelector(".auth-title");
    const subtitleEl = document.querySelector(".auth-subtitle");

    const blocked =
      access.mode === "maintenance"
        ? {
            title: "Hệ thống đang bảo trì",
            message: "Tạm thời chưa thể tạo tài khoản mới. Vui lòng quay lại sau hoặc liên hệ quản trị viên."
          }
        : access.allowSelfRegister === false
          ? {
              title: "Tự đăng ký đang tắt",
              message: "Quản trị viên đã tắt tính năng tự đăng ký. Nếu bạn cần tài khoản, hãy liên hệ quản trị viên để được cấp."
            }
          : null;

    if (!B.enabled && blocked) {
      D.renderStateBox(gate, {
        type: "empty",
        title: blocked.title,
        message: blocked.message,
        actionLabel: "Đến trang đăng nhập",
        onAction: () => {
          window.location.href = "login.html";
        }
      });
      gate.hidden = false;
      body.hidden = true;
      if (titleEl) titleEl.textContent = "Đăng ký tài khoản";
      if (subtitleEl) subtitleEl.textContent = "Tính năng tạo tài khoản mới hiện không khả dụng.";
      return;
    }

    const form = $("register-form");
    const fullNameInput = $("register-fullname");
    const emailInput = $("register-email");
    const classInput = $("register-class");
    const passwordInput = $("register-password");
    const confirmInput = $("register-confirm");
    const meter = $("password-meter");
    const meterLabel = $("password-meter-label");
    const submitBtn = $("register-submit");
    const banner = $("register-banner");
    const successBox = $("register-success");

    const METER_TEXT = {
      0: "Tối thiểu 8 ký tự, gồm cả chữ và số.",
      1: "Yếu — cần ít nhất 8 ký tự, gồm cả chữ và số.",
      2: "Trung bình — đã đủ yêu cầu tối thiểu.",
      3: "Mạnh — dài, có chữ, số và ký tự đặc biệt hoặc chữ hoa."
    };

    function updateMeter() {
      const score = passwordScore(passwordInput.value);
      meter.dataset.score = String(score);
      meterLabel.textContent = METER_TEXT[score];
    }

    passwordInput.addEventListener("input", updateMeter);
    updateMeter();

    async function onSubmit(e) {
      e.preventDefault();
      if (submitBtn.disabled) return;
      hideBanner(banner);

      const fullName = fullNameInput.value.trim().replace(/\s+/g, " ");
      const email = emailInput.value.trim().toLowerCase();
      const classNameRaw = classInput.value.trim();
      const className = classNameRaw ? classNameRaw.toUpperCase() : "";
      const password = passwordInput.value;
      const confirm = confirmInput.value;

      let firstInvalid = null;
      const fail = (el, msg) => {
        D.setFieldError(el, msg);
        firstInvalid = firstInvalid || el;
      };

      if (!fullName) fail(fullNameInput, "Vui lòng nhập họ và tên.");
      else if (fullName.length < 3) fail(fullNameInput, "Họ và tên cần ít nhất 3 ký tự.");
      else if (fullName.length > 60) fail(fullNameInput, "Họ và tên tối đa 60 ký tự.");

      const emailErr = checkEmail(email);
      if (emailErr) fail(emailInput, emailErr);

      if (className && !CLASS_PATTERN.test(className)) {
        fail(classInput, "Lớp gồm 2–12 chữ cái hoặc chữ số, không dấu (ví dụ: CNTT1).");
      }

      const pwErr = checkPassword(password);
      if (pwErr) fail(passwordInput, pwErr);

      if (!confirm) fail(confirmInput, "Vui lòng nhập lại mật khẩu.");
      else if (confirm !== password) fail(confirmInput, "Mật khẩu nhập lại không khớp.");

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      setBusy(submitBtn, true, "Đang tạo tài khoản…");
      let newUser = { fullName, email };
      if (B.enabled) {
        try {
          await B.auth.register({ fullName, email, className: className || null, password });
        } catch (error) {
          setBusy(submitBtn, false);
          setBanner(banner, "error", D.escapeHtml(error.message));
          return;
        }
      } else {
        await Store.delay(500);

        const loaded = await Store.load();
        const users = loaded.db.users || [];

        if (users.some((u) => String(u.email || "").toLowerCase() === email)) {
          setBusy(submitBtn, false);
          D.setFieldError(emailInput, "Email này đã được dùng cho một tài khoản khác.");
          emailInput.focus();
          return;
        }

        newUser = {
          id: Store.nextId(users),
          fullName,
          email,
          role: "student",
          className: className || null,
          status: "active",
          createdAt: new Date().toISOString(),
          passwordHash: S.hashPassword(password)
        };
        users.push(newUser);
        Store.saveCollection("users", users);
      }

      const safeEmail = D.escapeHtml(newUser.email);
      body.hidden = true;
      successBox.innerHTML = `
        <div class="state-box state-box--empty auth-success-box" role="status">
          <span class="auth-success-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <strong>Đăng ký thành công!</strong>
          <span>Tài khoản <strong>${D.escapeHtml(newUser.fullName)}</strong> (${safeEmail}) đã được tạo với vai trò <strong>Sinh viên</strong> và trạng thái <strong>Đang hoạt động</strong>.</span>
          <span>${B.enabled ? "" : "Tài khoản được lưu trên trình duyệt này. "}Hãy đăng nhập bằng email vừa tạo và mật khẩu bạn vừa chọn.</span>
          <div class="auth-success-actions">
            <a class="btn btn-primary" href="login.html?email=${encodeURIComponent(newUser.email)}">Đăng nhập ngay</a>
            <a class="btn btn-ghost" href="../../index.html">Về trang chủ</a>
          </div>
        </div>`;
      successBox.hidden = false;

      if (titleEl) titleEl.textContent = "Đăng ký thành công";
      if (subtitleEl) {
        subtitleEl.textContent = "Tài khoản Sinh viên của bạn đã sẵn sàng. Dùng email và mật khẩu vừa đăng ký để đăng nhập.";
      }
      successBox.scrollIntoView({ behavior: "smooth", block: "center" });
      D.showToast("Đăng ký thành công. Bạn có thể đăng nhập ngay.", "success");
    }

    D.bindAutoClearValidation(form);
    form.addEventListener("submit", onSubmit);
  }

  // ---------- 4. Trang Quên mật khẩu ----------
  function initForgot() {
    const COOLDOWN_MS = 30000;
    const form = $("forgot-form");
    const formWrap = $("forgot-form-wrap");
    const emailInput = $("forgot-email");
    const submitBtn = $("forgot-submit");
    const banner = $("forgot-banner");
    const result = $("forgot-result");
    const titleEl = document.querySelector(".auth-title");
    const subtitleEl = document.querySelector(".auth-subtitle");

    let cooldownTimer = null;

    function makeToken(email) {
      return S.hashPassword(`${email}::${Date.now()}::${Math.random()}`).slice(0, 6).toUpperCase();
    }

    function startCooldown() {
      const btn = $("forgot-resend");
      if (!btn) return;
      const until = Date.now() + COOLDOWN_MS;
      if (cooldownTimer) window.clearInterval(cooldownTimer);

      const tick = () => {
        const remain = Math.ceil((until - Date.now()) / 1000);
        if (remain <= 0) {
          window.clearInterval(cooldownTimer);
          cooldownTimer = null;
          btn.disabled = false;
          btn.textContent = "Gửi lại yêu cầu";
          return;
        }
        btn.disabled = true;
        btn.textContent = `Gửi lại sau ${remain}s`;
      };

      tick();
      cooldownTimer = window.setInterval(tick, 250);
    }

    function renderResult(email, token) {
      const safeEmail = D.escapeHtml(email);
      result.innerHTML = `
        <div class="lab-banner lab-banner--success" role="status">
          <strong>Đã gửi yêu cầu!</strong> Nếu <strong>${safeEmail}</strong> thuộc một tài khoản trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi tới hộp thư đó.
        </div>
        <div class="mail-preview" aria-label="Nội dung email đặt lại mật khẩu (mô phỏng)">
          <div class="mail-head">
            <span class="mail-from">DataLesson &lt;no-reply@datalesson.edu.vn&gt;</span>
            <span class="badge badge-success">Đã gửi · mô phỏng</span>
          </div>
          <div class="mail-body">
            <p class="mail-line"><span>Đến:</span> ${safeEmail}</p>
            <p class="mail-line"><span>Tiêu đề:</span> Đặt lại mật khẩu DataLesson</p>
            <p class="mail-text">Xin chào,</p>
            <p class="mail-text">Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản dùng email này. Mã đặt lại của bạn là:</p>
            <p class="mail-code" aria-label="Mã đặt lại mật khẩu">${token}</p>
            <p class="mail-text">Mã có hiệu lực trong <strong>15 phút</strong>. Nếu bạn không gửi yêu cầu này, hãy bỏ qua email và mật khẩu hiện tại vẫn an toàn.</p>
            <p class="mail-note">Email mô phỏng — dự án tĩnh không gửi thư thật. Mã chỉ hiển thị để minh họa trạng thái thành công.</p>
          </div>
        </div>
        <div class="form-actions mt-2">
          <button type="button" class="btn btn-outline btn-sm" id="forgot-resend">Gửi lại yêu cầu</button>
          <button type="button" class="btn btn-ghost btn-sm" id="forgot-new">Dùng email khác</button>
          <a class="btn btn-ghost btn-sm" href="login.html">← Về trang đăng nhập</a>
        </div>`;

      $("forgot-resend").addEventListener("click", () => {
        const btn = $("forgot-resend");
        if (!btn || btn.disabled) return;
        renderResult(email, makeToken(email));
        D.showToast("Đã gửi lại email đặt lại mật khẩu (mô phỏng).", "success");
      });

      $("forgot-new").addEventListener("click", () => {
        if (cooldownTimer) {
          window.clearInterval(cooldownTimer);
          cooldownTimer = null;
        }
        result.hidden = true;
        result.innerHTML = "";
        formWrap.hidden = false;
        emailInput.value = "";
        D.clearFieldError(emailInput);
        emailInput.focus();
      });

      startCooldown();
    }

    async function onSubmit(e) {
      e.preventDefault();
      if (submitBtn.disabled) return;
      hideBanner(banner);

      const email = emailInput.value.trim();
      const emailErr = checkEmail(email);
      if (emailErr) {
        D.setFieldError(emailInput, emailErr);
        emailInput.focus();
        return;
      }

      setBusy(submitBtn, true, "Đang gửi yêu cầu…");
      if (B.enabled) {
        try {
          await B.auth.requestPasswordReset(email);
          const reset = $("reset-confirm-form");
          reset.elements.namedItem("email").value = email;
          reset.hidden = false;
          setBanner(banner, "info", "Nếu email thuộc một tài khoản, bạn sẽ nhận được mã đặt lại mật khẩu.");
          reset.elements.namedItem("code").focus();
        } catch (error) {
          setBanner(banner, "error", D.escapeHtml(error.message));
        } finally {
          setBusy(submitBtn, false);
        }
        return;
      }
      formWrap.hidden = true;
      result.hidden = false;
      D.renderStateBox(result, {
        type: "loading",
        title: "Đang gửi yêu cầu…",
        message: "Hệ thống đang kiểm tra email và tạo mã đặt lại mật khẩu (mô phỏng)."
      });

      await Store.delay(900);
      setBusy(submitBtn, false);

      if (titleEl) titleEl.textContent = "Kiểm tra hộp thư của bạn";
      if (subtitleEl) {
        subtitleEl.textContent = "Chúng tôi đã xử lý yêu cầu đặt lại mật khẩu. Xem nội dung email mô phỏng bên dưới.";
      }
      renderResult(email, makeToken(email));
    }

    D.bindAutoClearValidation(form);
    form.addEventListener("submit", onSubmit);
  }

  // ---------- 5. Khởi động ----------
  initPasswordToggles();

  if (page === "login") initLogin();
  else if (page === "register") initRegister();
  else if (page === "forgot-password") {
    initForgot();
    if (B.enabled) {
      const form = $("reset-confirm-form");
      const button = $("reset-confirm-submit");
      const banner = $("forgot-banner");
      document.querySelector(".auth-subtitle").textContent = "Nhập email để nhận mã và đặt lại mật khẩu.";
      $("forgot-email-hint").textContent = "Nhập địa chỉ email tài khoản để nhận mã.";
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (button.disabled) return;
        const { email, code, password, confirm } = Object.fromEntries(new FormData(form));
        const problem = !code.trim() ? "Vui lòng nhập mã." : checkPassword(password) ||
          (password !== confirm ? "Mật khẩu nhập lại không khớp." : "");
        if (problem) return setBanner(banner, "error", D.escapeHtml(problem));
        setBusy(button, true, "Đang đặt lại…");
        try {
          await B.auth.confirmPasswordReset({ email, code: code.trim(), password });
          form.reset();
          form.hidden = true;
          setBanner(banner, "success", "Đã đặt lại mật khẩu. Hãy quay về trang đăng nhập.");
        } catch (error) {
          setBanner(banner, "error", D.escapeHtml(error.message));
        } finally {
          setBusy(button, false);
        }
      });
    }
  }
})();
