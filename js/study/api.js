const routes = {
  home: ["index.html", "Trang chủ"],
  student: ["student/student-dashboard", "Góc học tập"],
  er: ["student/student-er-diagram-editor", "Sơ đồ ER"],
  sql: ["student/student-sql-playground", "SQL Playground"],
  norm: ["student/student-normalization-exercise", "Chuẩn hóa"],
  library: ["student/student-lesson-library", "Thư viện"],
  preview: ["visitor/visitor-lesson-preview", "Bài giảng mẫu"],
  feedback: ["visitor/visitor-topic-feedback", "Góp ý chủ đề"],
};
// Môi trường thực hành độc lập, dữ liệu chỉ lưu trong trình duyệt.
const App = (() => {
  const key = "datalesson.hue.v1", view = document.body.dataset.view;
  const $ = (id) => document.getElementById(id);
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const params = new URLSearchParams(location.search);
  const url = (k) =>
    (view === "home" ? "" : "../../") + (k === "home" ? "index.html" : "pages/" + routes[k][0] + ".html");
  const link = (k, title = routes[k][1], cls = "") => `<a href="${url(k)}" class="${cls}">${esc(title)}</a>`;
  const labels = {
    pending: "Đang chờ",
    passed: "Đạt",
    failed: "Chưa đạt",
    rejected: "Bị từ chối",
    approved: "Đã duyệt",
    archived: "Lưu trữ",
    active: "Hoạt động",
    published: "Xuất bản",
    disabled: "Vô hiệu hóa",
    draft: "Nháp",
    closed: "Đã đóng",
    cancelled: "Đã hủy",
    completed: "Hoàn thành",
  };
  const badge = (s) =>
    `<span class="${["passed", "active", "approved", "published", "completed"].includes(s) ? "ok" : ["failed", "rejected", "disabled"].includes(s) ? "bad" : s === "pending" ? "gold" : "violet"}">${esc(labels[s] || s)}</span>`;
  function notice(message, error = false) {
    if (!error && prefs.silent) return;
    let node = $("toast-app");
    if (!node) {
      node = document.createElement("div");
      node.id = "toast-app";
      node.setAttribute("role", "status");
      document.body.append(node);
    }
    node.className = error ? "bad" : "ok";
    node.textContent = message;
    node.hidden = false;
    clearTimeout(node.timer);
    node.timer = setTimeout(() => (node.hidden = true), 4000);
  }

  const prefs = {};
  const visitor = ["home", "preview", "feedback"];
  const student = ["student", "library", "er", "sql", "norm"];
  const me = visitor.includes(view) ? null : {id: 3, role: "student", fullName: "Nguyễn Văn A", className: "CNTT1"};
  const userKey = (name) => key + "." + name;
  let db = window.studySeed, snapshot = null;
  try {
    snapshot = localStorage.getItem(key);
    if (snapshot) db = JSON.parse(snapshot);
  } catch {
    notice("Không đọc được tiến độ đã lưu.", true);
  }
  const id = (arr) => Math.max(0, ...arr.map((x) => x.id)) + 1;
  const allowed = (c) =>
    c?.status === "active" && (!c.className || c.className === me?.className || me?.role !== "student");
  const chapterActive = (n) => {
    const ch = db.chapters.find((x) => x.id === n);
    return ch?.status === "active" && allowed(db.courses.find((c) => c.id === ch.courseId));
  };
  function persist(message) {
    try {
      if (localStorage.getItem(key) !== snapshot) {
        notice("Dữ liệu đã thay đổi ở tab khác. Tải lại trước khi lưu.", true);
        return false;
      }
      const next = JSON.stringify(db);
      localStorage.setItem(key, next);
      snapshot = next;
      if (message) notice(message);
      return true;
    } catch {
      notice("Không đủ bộ nhớ. Chưa lưu được thay đổi.", true);
      return false;
    }
  }
  function table(headers, rows) {
    return rows.length
      ? `<div class="scroll"><table><thead><tr>${headers.map((h) => "<th>" + h + "</th>").join("")}</tr></thead><tbody>${rows.map((row) => "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("")}</tbody></table></div>`
      : '<p class="empty">Chưa có dữ liệu phù hợp.</p>';
  }
  const options = (items, value) =>
    items
      .map(
        ([k, v]) =>
          `<option value="${esc(k)}" ${String(k) === String(value) ? "selected" : ""}>${esc(v)}</option>`,
      )
      .join("");
  const field = (key, title, value = "", type = "text", extra = "required") =>
    `<label>${title}${Array.isArray(type) ? `<select name="${key}" ${extra}>${options(type, value)}</select>` : type === "area" ? `<textarea name="${key}" rows="4" maxlength="6000" ${extra}>${esc(value)}</textarea>` : `<input name="${key}" type="${type}" value="${esc(value)}" ${extra}>`}</label>`;
  const values = (form) => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  document.addEventListener(
    "submit",
    (e) => {
      for (const el of e.target.querySelectorAll("[required]")) {
        if (!el.value.trim()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          el.focus();
          notice("Vui lòng điền đủ thông tin.", true);
          return;
        }
      }
    },
    true,
  );
  const metrics = (items) =>
    '<div class="modules metrics">' +
    items
      .map(
        ([t, n], i) =>
          `<div class="panel"><span class="${["ok", "violet", "gold", "bad"][i]}">${esc(t)}</span><strong>${esc(n)}</strong></div>`,
      )
      .join("") +
    "</div>";

  document.querySelector("header nav").innerHTML = (me ? student : visitor)
    .map(k => link(k, undefined, k === view ? "active" : "")).join("");
  $("account").innerHTML = me ? link("home", "Trang chủ", "soft btn") : link("student", "Học thử", "btn");
  addEventListener("pageshow", e => { if(e.persisted) location.reload(); });
  addEventListener("storage", e => {
    if (e.key !== key) return;
    if (view === "student") location.reload();
    else notice("Dữ liệu đã thay đổi ở tab khác. Hãy tải lại trang.", true);
  });
  return { view, $, esc, params, url, link, labels, badge, notice, db, me, userKey, id, allowed,
    chapterActive, persist, table, options, field, values, metrics, prefs };
})();
