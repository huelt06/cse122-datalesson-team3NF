(() => {
  "use strict";

  const endpoint = String(window.DataLesson?.config?.backend?.endpoint || "").trim().replace(/\/+$/, "");

  async function request(path, { method = "GET", body, headers = {} } = {}) {
    if (!endpoint) throw new Error("Backend endpoint chưa được cấu hình.");
    const url = new URL(`${endpoint}${path}`, window.location.href);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) throw new Error("Backend cần dùng HTTPS.");
    const response = await fetch(url, {
      redirect: "error",
      cache: "no-store",
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...headers
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });

    const data = response.status === 204 ? null : await response.json().catch((error) => {
      if (response.ok) throw error;
      return null;
    });
    if (!response.ok) {
      const error = new Error(data?.message || `Backend trả về HTTP ${response.status}.`);
      error.status = response.status;
      error.code = data?.code;
      throw error;
    }
    return data;
  }

  function account(user) {
    if (!user || !Number.isSafeInteger(user.id) || user.id < 1 ||
        !["admin", "student", "teacher"].includes(user.role) ||
        typeof user.fullName !== "string" || typeof user.email !== "string") {
      throw new Error("Máy chủ trả về thông tin tài khoản không hợp lệ.");
    }
    const { id, role, fullName, email, className, status, createdAt, loginAt } = user;
    return { id, role, fullName, email, className, status, createdAt, loginAt };
  }

  const accountResponse = ({ user }) => ({ user: account(user) });

  const users = {
    list: () => request("/api/users").then(({ users }) => ({ users: users.map(account) })),
    create: (input) => request("/api/users", { method: "POST", body: input }).then(accountResponse),
    update: (id, input) => request(`/api/users/${encodeURIComponent(id)}`, { method: "PATCH", body: input }).then(accountResponse),
    setStatus: (id, status) => request(`/api/users/${encodeURIComponent(id)}/status`, { method: "PUT", body: { status } })
  };

  const auth = {
    register: (input) => request("/api/auth/register", { method: "POST", body: input }),
    login: (input) => request("/api/auth/login", { method: "POST", body: input }),
    logout: () => request("/api/auth/logout", { method: "POST" }),
    me: () => request("/api/auth/me").then(accountResponse),
    requestPasswordReset: (email) => request("/api/auth/password-reset", { method: "POST", body: { email } }),
    confirmPasswordReset: (input) => request("/api/auth/password-reset/confirm", { method: "POST", body: input }),
    changePassword: (input) => request("/api/auth/password", { method: "PUT", body: input })
  };

  const profile = {
    update: (input) => request("/api/me", { method: "PATCH", body: input }).then(accountResponse)
  };

  window.DLBackend = {
    enabled: Boolean(endpoint),
    endpoint,
    request,
    auth,
    users,
    profile
  };
})();
