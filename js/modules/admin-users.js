/* =========================================================
   DataLesson (CSE122) — Quản lý người dùng (TASK-16)
   Tệp: js/modules/admin-users.js
   - Hiển thị, tìm kiếm không dấu, lọc theo vai trò / trạng thái
   - Thêm / sửa tài khoản trong modal có kiểm tra hợp lệ
   - Vô hiệu hóa / kích hoạt lại (xóa mềm), chặn tự khóa & mất admin cuối
   - Bao phủ trạng thái: Đang tải / Rỗng (dữ liệu & bộ lọc) / Lỗi
   ========================================================= */

(() => {
  "use strict";

  const D = window.DataLesson;
  const S = window.DLSession;
  const B = window.DLBackend;
  const Store = window.DLStore;
  const UI = window.DLUI;

  const ROLES = ["admin", "teacher", "student"];
  const STATUSES = ["active", "disabled"];
  const CLASS_PATTERN = /^[A-Za-z0-9]{2,12}$/;

  const state = {
    session: null,
    demo: true,
    currentUser: null,
    users: [],
    editingId: null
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

    const simulated = Store.simulatedState();
    if (simulated) els["state-simulation"].value = simulated;

    load();
  }

  function cacheElements() {
    els = {};
    [
      "sidebar-avatar", "sidebar-user-name", "sidebar-user-role", "btn-logout",
      "session-area", "state-simulation", "btn-refresh", "btn-add-user",
      "page-state", "page-content",
      "sum-total", "sum-active", "sum-disabled", "sum-staff",
      "search-users", "filter-role", "filter-status", "btn-clear-filters",
      "result-count", "table-count-badge", "users-table-wrap", "users-tbody", "users-empty",
      "user-modal", "user-modal-title", "user-modal-subtitle", "user-form", "user-form-error",
      "user-fullname", "user-email", "user-role", "user-status", "user-classname",
      "field-classname", "user-protect-hint", "btn-save-user"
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

    els["btn-add-user"].addEventListener("click", () => openUserModal(null));

    els["search-users"].addEventListener(
      "input",
      D.debounce(() => renderTable(), 180)
    );
    els["filter-role"].addEventListener("change", renderTable);
    els["filter-status"].addEventListener("change", renderTable);
    els["btn-clear-filters"].addEventListener("click", resetFilters);

    // Thao tác trên từng dòng (ủy quyền sự kiện)
    els["users-tbody"].addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const user = state.users.find((u) => u.id === Number(btn.dataset.id));
      if (!user) return;

      if (btn.dataset.action === "edit") openUserModal(user);
      else if (btn.dataset.action === "disable") disableUser(user, btn);
      else if (btn.dataset.action === "enable") enableUser(user);
    });

    // Modal thêm / sửa
    els["user-form"].addEventListener("submit", saveUser);
    els["user-role"].addEventListener("change", toggleClassNameField);
    D.bindAutoClearValidation(els["user-form"]);
    els["user-form"].addEventListener("input", hideFormError);
    els["user-form"].addEventListener("change", hideFormError);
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

  // ---------- 2. Nạp dữ liệu & trạng thái trang ----------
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
      const res = B.enabled ? await B.users.list() : await Store.load({ force });
      state.users = B.enabled ? res.users : Store.clone(res.db.users || []);
      showContent();
      renderAll();

      if (announce) {
        D.showToast(
          B.enabled ? "Đã làm mới danh sách tài khoản." : res.source === "api"
            ? "Đã làm mới danh sách từ db.json."
            : "Đã làm mới từ bản dự phòng (không gọi được db.json).",
          "success"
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
        title: "Đang tải danh sách người dùng...",
        message: "Đang đồng bộ bảng users từ db.json và bản ghi chỉnh sửa cục bộ."
      });
      return;
    }

    if (kind === "empty") {
      D.renderStateBox(els["page-state"], {
        type: "empty",
        title: "Chưa có tài khoản nào",
        message: "Bảng users hiện đang rỗng. Bạn có thể nạp lại dữ liệu mẫu để tiếp tục quản lý.",
        actionLabel: "Nạp lại dữ liệu mẫu",
        onAction: resetToSampleData
      });
      return;
    }

    D.renderStateBox(els["page-state"], {
      type: "error",
      title: "Không thể tải danh sách người dùng",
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

  // ---------- 3. Thống kê nhanh & bảng ----------
  function renderAll() {
    renderSummary();
    renderTable();
  }

  function renderSummary() {
    const users = state.users;
    const active = users.filter((u) => u.status === "active").length;
    const disabled = users.filter((u) => u.status === "disabled").length;
    const staff = users.filter((u) => u.role === "admin" || u.role === "teacher").length;

    els["sum-total"].textContent = String(users.length);
    els["sum-active"].textContent = String(active);
    els["sum-disabled"].textContent = String(disabled);
    els["sum-staff"].textContent = String(staff);
  }

  function isFiltering() {
    return Boolean(
      els["search-users"].value.trim() ||
      els["filter-role"].value !== "all" ||
      els["filter-status"].value !== "all"
    );
  }

  function getFilteredUsers() {
    const keyword = Store.normalizeText(els["search-users"].value);
    const role = els["filter-role"].value;
    const status = els["filter-status"].value;

    return state.users.filter((user) => {
      if (role !== "all" && user.role !== role) return false;
      if (status !== "all" && user.status !== status) return false;
      if (!keyword) return true;
      const haystack = Store.normalizeText(
        `${user.fullName || ""} ${user.email || ""} ${user.className || ""}`
      );
      return haystack.includes(keyword);
    });
  }

  function getActiveAdminCount(excludeId = null) {
    return state.users.filter(
      (u) => u.role === "admin" && u.status === "active" && u.id !== excludeId
    ).length;
  }

  function renderTable() {
    const total = state.users.length;
    const rows = getFilteredUsers();

    els["result-count"].textContent = `Hiển thị ${rows.length} / ${total} tài khoản${
      isFiltering() ? " (đang lọc)" : ""
    }`;
    els["table-count-badge"].textContent = `${rows.length} / ${total} tài khoản`;

    // Không có dữ liệu gốc
    if (!total) {
      els["users-table-wrap"].hidden = true;
      els["users-empty"].hidden = false;
      D.renderStateBox(els["users-empty"], {
        type: "empty",
        title: "Chưa có tài khoản nào",
        message: "Thêm tài khoản đầu tiên hoặc nạp lại dữ liệu mẫu từ db.json.",
        actionLabel: "Thêm người dùng",
        onAction: () => openUserModal(null)
      });
      return;
    }

    // Có dữ liệu nhưng bộ lọc không khớp
    if (!rows.length) {
      els["users-table-wrap"].hidden = true;
      els["users-empty"].hidden = false;
      D.renderStateBox(els["users-empty"], {
        type: "empty",
        title: "Không tìm thấy tài khoản phù hợp",
        message: "Thử từ khóa khác hoặc xóa bộ lọc để xem toàn bộ danh sách.",
        actionLabel: "Xóa bộ lọc",
        onAction: resetFilters
      });
      return;
    }

    els["users-empty"].hidden = true;
    els["users-empty"].replaceChildren();
    els["users-table-wrap"].hidden = false;
    els["users-tbody"].innerHTML = rows.map(rowHtml).join("");
  }

  function rowHtml(user) {
    const isSelf = user.id === state.currentUser.userId;
    const roleClass = ROLES.includes(user.role) ? user.role : "student";
    const safeName = D.escapeHtml(user.fullName);
    const safeEmail = D.escapeHtml(user.email);
    const className = user.className
      ? `<span class="class-chip">${D.escapeHtml(user.className)}</span>`
      : `<span class="text-muted">—</span>`;

    let toggleBtn = "";
    if (!isSelf) {
      toggleBtn =
        user.status === "active"
          ? `<button type="button" class="btn btn-ghost btn-sm btn-ghost--danger" data-action="disable" data-id="${user.id}" aria-label="Vô hiệu hóa tài khoản ${safeName}">Vô hiệu hóa</button>`
          : `<button type="button" class="btn btn-ghost btn-sm btn-ghost--success" data-action="enable" data-id="${user.id}" aria-label="Kích hoạt lại tài khoản ${safeName}">Kích hoạt</button>`;
    }

    return `
      <tr>
        <td>
          <div class="user-cell">
            <span class="avatar avatar--${roleClass}" aria-hidden="true">${D.escapeHtml(S.initials(user.fullName))}</span>
            <div class="user-cell-text">
              <span class="user-name">${safeName}${isSelf ? '<span class="self-tag">Bạn</span>' : ""}</span>
              <span class="user-email">${safeEmail}</span>
            </div>
          </div>
        </td>
        <td><span class="badge ${S.roleBadgeClass(user.role)}">${D.escapeHtml(S.roleLabel(user.role))}</span></td>
        <td>${className}</td>
        <td>${D.getStatusBadgeHtml(user.status)}</td>
        <td>${D.escapeHtml(D.formatDateTime(user.createdAt, { dateOnly: true }))}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-action="edit" data-id="${user.id}" aria-label="Sửa tài khoản ${safeName}">Sửa</button>
            ${toggleBtn}
          </div>
        </td>
      </tr>`;
  }

  function resetFilters() {
    els["search-users"].value = "";
    els["filter-role"].value = "all";
    els["filter-status"].value = "all";
    renderTable();
  }

  // ---------- 4. Modal thêm / sửa ----------
  function toggleClassNameField() {
    const isStudent = els["user-role"].value === "student";
    els["field-classname"].hidden = !isStudent;
    els["user-classname"].disabled = !isStudent;
    if (!isStudent) {
      els["user-classname"].value = "";
      D.clearFieldError(els["user-classname"]);
    }
  }

  function hideFormError() {
    els["user-form-error"].hidden = true;
  }

  function showFormError(message) {
    els["user-form-error"].textContent = message;
    els["user-form-error"].hidden = false;
  }

  function openUserModal(user) {
    state.editingId = user ? user.id : null;
    const isEdit = Boolean(user);
    const isSelf = isEdit && user.id === state.currentUser.userId;

    D.clearFormErrors(els["user-form"]);
    hideFormError();

    els["user-modal-title"].textContent = isEdit ? `Sửa tài khoản #${user.id}` : "Thêm người dùng";
    els["user-modal-subtitle"].textContent = isEdit
      ? `Tạo lúc ${D.formatDateTime(user.createdAt)} · Cập nhật thông tin và phân quyền.`
      : "Tài khoản mới dùng mật khẩu demo 123456 để đăng nhập.";

    els["user-fullname"].value = isEdit ? user.fullName : "";
    els["user-email"].value = isEdit ? user.email : "";
    els["user-role"].value = isEdit ? user.role : "student";
    els["user-status"].value = isEdit ? user.status : "active";
    els["user-classname"].value = isEdit && user.className ? user.className : "";

    // Bảo vệ tài khoản đang đăng nhập: khóa vai trò & trạng thái
    els["user-role"].disabled = isSelf;
    els["user-status"].disabled = isSelf;
    els["user-protect-hint"].hidden = !isSelf;

    toggleClassNameField();
    UI.open(els["user-modal"], { initialFocus: "#user-fullname" });
  }

  function validateForm() {
    const values = {
      fullName: els["user-fullname"].value.trim().replace(/\s+/g, " "),
      email: els["user-email"].value.trim().toLowerCase(),
      role: els["user-role"].value,
      status: els["user-status"].value,
      className: els["user-classname"].value.trim().toUpperCase()
    };

    const errors = [];
    let formError = "";

    if (!values.fullName) {
      errors.push({ field: els["user-fullname"], message: "Vui lòng nhập họ và tên." });
    } else if (values.fullName.length < 3) {
      errors.push({ field: els["user-fullname"], message: "Họ và tên cần ít nhất 3 ký tự." });
    }

    if (!values.email) {
      errors.push({ field: els["user-email"], message: "Vui lòng nhập email." });
    } else if (!D.isValidEmail(values.email)) {
      errors.push({ field: els["user-email"], message: "Email không đúng định dạng (ví dụ: ten@sv.edu.vn)." });
    } else {
      const duplicated = state.users.some(
        (u) => u.id !== state.editingId && String(u.email).toLowerCase() === values.email
      );
      if (duplicated) {
        errors.push({ field: els["user-email"], message: "Email này đã được dùng cho một tài khoản khác." });
      }
    }

    if (!ROLES.includes(values.role)) {
      errors.push({ field: els["user-role"], message: "Vai trò không hợp lệ." });
    }
    if (!STATUSES.includes(values.status)) {
      errors.push({ field: els["user-status"], message: "Trạng thái không hợp lệ." });
    }

    if (values.role !== "student") {
      values.className = null;
    } else if (values.className && !CLASS_PATTERN.test(values.className)) {
      errors.push({
        field: els["user-classname"],
        message: "Lớp gồm 2–12 chữ hoặc số, không dấu cách (ví dụ: CNTT1)."
      });
    }

    // Chặn tự khóa / tự hạ quyền
    const editing = state.editingId
      ? state.users.find((u) => u.id === state.editingId)
      : null;

    if (editing && editing.id === state.currentUser.userId) {
      if (values.role !== "admin" || values.status !== "active") {
        formError = "Bạn không thể tự hạ quyền hoặc tự vô hiệu hóa tài khoản đang đăng nhập.";
      }
    }

    // Luôn giữ ít nhất một quản trị viên đang hoạt động
    if (editing && editing.role === "admin" && editing.status === "active") {
      const demoting = values.role !== "admin" || values.status !== "active";
      if (demoting && getActiveAdminCount(editing.id) === 0 && !formError) {
        formError = "Hệ thống cần ít nhất một quản trị viên đang hoạt động. Hãy cấp quyền admin cho tài khoản khác trước.";
      }
    }

    return { values, errors, formError };
  }

  async function saveUser(event) {
    event.preventDefault();
    D.clearFormErrors(els["user-form"]);
    hideFormError();

    const { values, errors, formError } = validateForm();

    if (errors.length) {
      errors.forEach(({ field, message }) => D.setFieldError(field, message));
      errors[0].field.focus();
      return;
    }
    if (formError) {
      showFormError(formError);
      els["user-form-error"].focus?.();
      return;
    }

    let saved;
    const editingId = state.editingId;
    const wasEdit = editingId !== null;

    if (B.enabled) {
      const button = els["user-form"].querySelector("[type=submit]");
      if (button.disabled) return;
      button.disabled = true;
      try {
        const result = wasEdit ? await B.users.update(editingId, values) : await B.users.create(values);
        saved = result.user;
      } catch (error) {
        showFormError(error.message);
        return;
      } finally {
        button.disabled = false;
      }
      const index = state.users.findIndex((user) => user.id === saved.id);
      if (index < 0) state.users.push(saved);
      else state.users.splice(index, 1, saved);
    } else if (wasEdit) {
      const idx = state.users.findIndex((u) => u.id === state.editingId);
      if (idx < 0) {
        showFormError("Tài khoản không còn tồn tại trong danh sách.");
        return;
      }
      saved = { ...state.users[idx], ...values };
      state.users.splice(idx, 1, saved);
    } else {
      const createdAt = new Date().toISOString();
      saved = {
        id: Store.nextId(state.users),
        ...values,
        status: values.status || "active",
        createdAt
      };
      state.users.push(saved);
    }

    if (!B.enabled) Store.saveCollection("users", state.users);
    UI.close(els["user-modal"]);

    // Nếu bộ lọc hiện tại che mất bản ghi vừa lưu thì xóa lọc để người dùng thấy ngay
    if (!getFilteredUsers().some((u) => u.id === saved.id) && wasEdit === false) {
      els["search-users"].value = "";
      els["filter-role"].value = "all";
      els["filter-status"].value = "all";
    }

    renderAll();
    D.showToast(
      wasEdit
        ? `Đã cập nhật tài khoản ${saved.fullName}.`
        : B.enabled ? `Đã thêm tài khoản ${saved.fullName}.`
          : `Đã thêm tài khoản ${saved.fullName}. Mật khẩu demo để đăng nhập: 123456.`,
      "success"
    );
    focusRowAction(saved.id, "edit") || els["btn-add-user"].focus();
  }

  function focusRowAction(id, action) {
    const btn = els["users-tbody"].querySelector(
      `[data-action="${action}"][data-id="${id}"]`
    );
    if (btn) btn.focus();
    return btn;
  }

  // ---------- 5. Vô hiệu hóa / kích hoạt lại ----------
  async function disableUser(user, triggerBtn) {
    if (user.id === state.currentUser.userId) {
      D.showToast("Không thể tự vô hiệu hóa tài khoản đang đăng nhập.", "error");
      return;
    }
    if (user.role === "admin" && getActiveAdminCount(user.id) === 0) {
      D.showToast("Không thể vô hiệu hóa quản trị viên đang hoạt động cuối cùng.", "error");
      return;
    }

    const ok = await UI.confirm({
      title: `Vô hiệu hóa "${user.fullName}"?`,
      message: `Tài khoản ${user.email} sẽ không thể đăng nhập cho đến khi được kích hoạt lại. Dữ liệu bài làm của người dùng vẫn được giữ nguyên.`,
      confirmLabel: "Vô hiệu hóa",
      cancelLabel: "Hủy",
      tone: "danger"
    });

    if (!ok) {
      if (triggerBtn && document.contains(triggerBtn)) triggerBtn.focus();
      return;
    }

    if (!(await saveStatus(user, "disabled"))) return;
    renderAll();
    D.showToast(`Đã vô hiệu hóa tài khoản ${user.fullName}.`, "success");
    focusRowAction(user.id, "enable");
  }

  async function saveStatus(user, status) {
    try {
      if (B.enabled) await B.users.setStatus(user.id, status);
      user.status = status;
      if (!B.enabled) Store.saveCollection("users", state.users);
      return true;
    } catch (error) {
      D.showToast(error.message, "error");
      return false;
    }
  }

  async function enableUser(user) {
    if (!(await saveStatus(user, "active"))) return;
    renderAll();
    D.showToast(`Đã kích hoạt lại tài khoản ${user.fullName}.`, "success");
    focusRowAction(user.id, "disable");
  }

  init();
})();
