/* DataLesson — khu vực giảng viên: store, tiện ích, layout, chấm tự động */
(function () {
  var KEY = "datalesson-teacher-html-v1";
  var db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!db) db = JSON.parse(JSON.stringify(window.DB_SEED));

  var DL = { db: db };
  window.DL = DL;
  DL.persist = function () { localStorage.setItem(KEY, JSON.stringify(DL.db)); };
  DL.reset = function () { localStorage.removeItem(KEY); location.reload(); };
  var now = function () { return new Date().toISOString(); };
  var nextId = function (l) { return Math.max.apply(null, [0].concat(l.map(function (i) { return i.id; }))) + 1; };

  DL.teacher = db.users.filter(function (u) { return u.role === "teacher"; })[0];
  DL.user = function (id) { return db.users.filter(function (u) { return u.id === id; })[0]; };
  DL.exercise = function (id) { return db.exercises.filter(function (e) { return e.id === id; })[0]; };
  DL.chapter = function (id) { return db.chapters.filter(function (e) { return e.id === id; })[0]; };

  DL.upsertBlueprint = function (b) {
    var i = db.schemaBlueprints.findIndex(function (x) { return x.id === b.id; });
    b.updatedAt = now();
    if (i >= 0) db.schemaBlueprints[i] = b; else { b.id = nextId(db.schemaBlueprints); db.schemaBlueprints.push(b); }
    DL.persist();
  };
  DL.deleteBlueprint = function (id) { db.schemaBlueprints = db.schemaBlueprints.filter(function (x) { return x.id !== id; }); DL.persist(); };
  DL.upsertExercise = function (e) {
    var i = db.exercises.findIndex(function (x) { return x.id === e.id; });
    e.updatedAt = now();
    if (i >= 0) db.exercises[i] = e; else { e.id = nextId(db.exercises); db.exercises.push(e); }
    DL.persist();
  };
  DL.deleteExercise = function (id) { db.exercises = db.exercises.filter(function (x) { return x.id !== id; }); DL.persist(); };
  DL.grade = function (id, score, status, feedback) {
    var s = db.submissions.filter(function (x) { return x.id === id; })[0];
    s.score = score; s.status = status; s.feedback = feedback; s.gradedAt = now(); s.gradedBy = DL.teacher.id;
    DL.persist();
  };

  /* ---------- Tiện ích ---------- */
  DL.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  DL.fmtDate = function (s) {
    return s ? new Date(s).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
  };
  DL.mean = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; };
  DL.typeLabel = { er: "ER", sql: "SQL", normalization: "Chuẩn hóa" };
  DL.diffLabel = { easy: "Dễ", medium: "Trung bình", hard: "Khó" };
  DL.subLabel = { pending: "Chờ chấm", passed: "Đạt", failed: "Chưa đạt", rejected: "Từ chối", archived: "Lưu trữ" };
  var tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-200", green: "bg-green-50 text-green-700 border-green-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200", red: "bg-red-50 text-red-700 border-red-200",
    slate: "bg-slate-100 text-slate-600 border-slate-200", cyan: "bg-cyan-50 text-cyan-800 border-cyan-200"
  };
  DL.badge = function (tone, text) {
    return '<span class="inline-flex items-center text-xs font-semibold border rounded-full px-2 py-0.5 ' + tones[tone || "slate"] + '">' + DL.esc(text) + "</span>";
  };
  DL.statusTone = function (s) {
    return { pending: "amber", passed: "green", failed: "red", rejected: "slate", archived: "slate", published: "green", draft: "amber", active: "green", disabled: "slate" }[s] || "slate";
  };
  DL.cls = {
    input: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100",
    btn: "inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold px-3.5 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ",
    get primary() { return this.btn + "bg-blue-600 text-white hover:bg-blue-700"; },
    get outline() { return this.btn + "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"; },
    get danger() { return this.btn + "border border-red-200 bg-white text-red-600 hover:bg-red-50"; },
    get cyan() { return this.btn + "bg-cyan-600 text-white hover:bg-cyan-700"; }
  };
  DL.pageHeader = function (task, title, desc, actions) {
    return '<div class="flex flex-wrap items-end justify-between gap-4 mb-6"><div>' +
      '<span class="inline-block text-[11px] font-bold tracking-wider text-blue-700 bg-blue-50 border border-blue-100 rounded-full px-2.5 py-0.5 mb-2">' + task + "</span>" +
      '<h1 class="text-2xl md:text-3xl font-extrabold tracking-tight">' + title + "</h1>" +
      '<p class="text-slate-600 mt-1 max-w-2xl text-sm md:text-base">' + desc + "</p></div>" + (actions || "") + "</div>";
  };
  DL.card = function (title, body, opts) {
    opts = opts || {};
    return '<section class="min-w-0 bg-white border border-slate-200 rounded-2xl shadow-sm ' + (opts.cls || "") + '">' +
      (title ? '<header class="flex items-center justify-between px-5 py-3.5 border-b border-slate-100"><h2 class="font-bold text-slate-900">' + title + "</h2>" + (opts.right || "") + "</header>" : "") +
      '<div class="p-5">' + body + "</div></section>";
  };
  DL.stat = function (label, value, sub, tone) {
    var bar = { blue: "bg-blue-500", green: "bg-green-500", amber: "bg-amber-500", violet: "bg-violet-500", red: "bg-red-500" }[tone || "blue"];
    return '<div class="relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"><span class="absolute left-0 top-0 h-full w-1 ' + bar + '"></span>' +
      '<div class="text-sm text-slate-500 font-medium">' + label + '</div><div class="text-3xl font-extrabold mt-1 tracking-tight">' + value + "</div>" +
      (sub ? '<div class="text-xs text-slate-500 mt-1">' + sub + "</div>" : "") + "</div>";
  };
  DL.field = function (label, control, error, hint) {
    return '<label class="block"><span class="block text-sm font-semibold text-slate-700 mb-1">' + label + "</span>" + control +
      (error ? '<span class="block text-xs text-red-600 mt-1">' + DL.esc(error) + "</span>" : hint ? '<span class="block text-xs text-slate-500 mt-1">' + hint + "</span>" : "") + "</label>";
  };
  DL.empty = function (t) { return '<div class="text-center text-sm text-slate-500 py-10 border border-dashed border-slate-300 rounded-xl">' + t + "</div>"; };
  DL.options = function (pairs, selected) {
    return pairs.map(function (p) { return '<option value="' + DL.esc(p[0]) + '"' + (String(p[0]) === String(selected) ? " selected" : "") + ">" + DL.esc(p[1]) + "</option>"; }).join("");
  };
  DL.flash = function (el, text) { el.innerHTML = '<div role="status" class="mb-4 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-2.5">' + DL.esc(text) + "</div>"; setTimeout(function () { el.innerHTML = ""; }, 3000); };

  /* ---------- Layout (thanh bên + header mobile) ---------- */
  var icons = {
    dashboard: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    schema: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
    exercise: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    grading: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    analysis: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>'
  };
  var svg = function (d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var NAV = [
    ["teacher-dashboard", "Bảng điều khiển", "dashboard"], ["teacher-schema-builder", "Xây schema mẫu", "schema"],
    ["teacher-exercise-build", "Tạo bài tập", "exercise"], ["teacher-grading", "Chấm bài", "grading"],
    ["teacher-class-analysis", "Phân tích lớp", "analysis"]
  ];
  DL.refreshPendingBadge = function () {
    var badge = document.getElementById("pending-grading-count");
    if (!badge) return;
    var pending = db.submissions.filter(function (s) { return s.status === "pending"; }).length;
    badge.textContent = pending;
    badge.classList.toggle("hidden", !pending);
  };
  DL.mountShell = function (current) {
    var pending = db.submissions.filter(function (s) { return s.status === "pending"; }).length;
    var curNav = NAV.filter(function (n) { return n[0] === current; })[0];
    var loginUrl = "../shared/login.html";
    var homeIcon = svg('<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3Z"/>');
    var bellIcon = svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>');
    var links = NAV.map(function (n) {
      var active = n[0] === current;
      return '<a href="' + n[0] + '.html"' + (active ? ' aria-current="page"' : "") + ' class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ' +
        (active ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" : "hover:bg-white/5 hover:text-white") + '">' + svg(icons[n[2]]) + '<span class="flex-1">' + n[1] + "</span>" +
        (n[0] === "teacher-grading" ? '<span id="pending-grading-count" class="text-[11px] font-bold bg-amber-400 text-slate-900 rounded-full px-1.5' + (pending ? '' : ' hidden') + '">' + pending + "</span>" : "") + "</a>";
    }).join("");
    var shell = document.createElement("div");
    shell.className = "teacher-shell";
    shell.innerHTML =
      '<aside id="sidebar" class="fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform -translate-x-full lg:translate-x-0">' +
      '<div class="teacher-brand"><span class="grid place-items-center size-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white">' + svg(icons.schema) + "</span>" +
      '<div class="leading-tight"><div class="font-extrabold text-white">DataLesson</div><div class="text-[11px] text-slate-400">Khu vực giảng viên</div></div></div>' +
      '<nav class="teacher-nav" aria-label="Điều hướng giảng viên"><div class="teacher-nav-links"><a href="../../index.html">' + homeIcon + 'Trang chủ</a>' + links + '</div><a class="teacher-notifications" href="../shared/notifications.html" hidden>' + bellIcon + 'Thông báo</a></nav>' +
      '<div id="teacher-account" class="teacher-account text-sm"><a class="teacher-login" href="' + loginUrl + '">Đăng nhập</a>' +
      '<button type="button" id="reset-data" class="teacher-reset" title="Khôi phục dữ liệu mẫu" aria-label="Khôi phục dữ liệu mẫu">' + svg('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>') + '</button></div></aside>' +
      '<header class="teacher-mobile-header"><div class="teacher-brand"><span class="grid place-items-center size-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white">' + svg(icons.schema) + "</span>" +
      '<div class="leading-tight"><div class="font-extrabold">DataLesson</div><div class="text-[11px]">Khu vực giảng viên</div></div></div>' +
      '<span class="teacher-mobile-title">' + (curNav ? curNav[1] : "") + '</span><button id="menu-open" type="button" aria-label="Mở menu" aria-expanded="false" class="teacher-menu-toggle">' + svg('<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>') + "</button></header>" +
      '<div id="overlay" class="hidden fixed inset-0 z-30 bg-slate-900/50 lg:hidden"></div>';
    document.body.prepend(shell);
    document.body.classList.add("min-h-screen");
    var sb = document.getElementById("sidebar"), ov = document.getElementById("overlay");
    var menuButton = document.getElementById("menu-open");
    var toggle = function (open) {
      sb.classList.toggle("-translate-x-full", !open);
      ov.classList.toggle("hidden", !open);
      menuButton.setAttribute("aria-expanded", String(open));
    };
    menuButton.onclick = function () { toggle(sb.classList.contains("-translate-x-full")); };
    ov.onclick = function () { toggle(false); };
    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 64rem)").matches) toggle(false);
    });
    document.getElementById("reset-data").onclick = function () { if (confirm("Khôi phục toàn bộ dữ liệu mẫu ban đầu?")) DL.reset(); };
    var account = document.getElementById("teacher-account");
    var login = account.querySelector(".teacher-login");
    var notifications = sb.querySelector(".teacher-notifications");
    function renderAccount() {
      var session = window.DLSession?.get();
      var teacher = session?.role === "teacher" ? session : null;
      account.querySelector("details")?.remove();
      login.hidden = Boolean(teacher);
      notifications.hidden = !teacher;
      if (!teacher) return;

      var name = teacher.fullName?.trim() || "Giảng viên";
      var words = name.split(/\s+/);
      var initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
      var menu = document.createElement("details");
      menu.innerHTML = '<summary><span class="teacher-avatar" aria-hidden="true">' + DL.esc(initials) + '</span><span class="teacher-account-name">' + DL.esc(name) + '</span>' + svg('<path d="m7 10 5 5 5-5"/>') + '</summary>' +
        '<div class="teacher-account-panel"><a href="../shared/profile.html">' + svg('<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>') + 'Hồ sơ cá nhân</a>' +
        '<a href="../shared/settings.html">' + svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>') + 'Cài đặt</a>' +
        '<button type="button">Đăng xuất</button></div>';
      menu.querySelector("button").onclick = function () {
        window.DLSession.logout();
        location.assign(loginUrl);
      };
      account.prepend(menu);
    }
    renderAccount();
    if (!window.DLSession) {
      import("./modules/dl-session.js").then(renderAccount, function () {});
    }
    window.addEventListener("pageshow", renderAccount);
    window.addEventListener("storage", renderAccount);
    document.addEventListener("click", function (event) {
      if (!account.contains(event.target)) account.querySelector("details[open]")?.removeAttribute("open");
    });
    account.addEventListener("keydown", function (event) {
      var menu = account.querySelector("details[open]");
      if (event.key === "Escape" && menu) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  };


  /* ---------- Tự xác định độ khó của đề ---------- */
  DL.estimateDifficulty = function (f) {
    var pts = 0, why = [], sol = f.solution || "", desc = f.description || "", s = strip(sol);
    var count = function (re, text) { return (text.match(re) || []).length; };
    if (f.type === "sql") {
      var joins = count(/\bjoin\b/g, s), sel = count(/\bselect\b/g, s);
      if (joins) { pts += joins * 1.5; why.push(joins + " phép JOIN"); }
      if (sel > 1) { pts += 2; why.push("truy vấn con"); }
      [["group by", 1.5, "GROUP BY"], ["having", 1.5, "HAVING"], ["union", 1.5, "UNION"], ["exists", 1.5, "EXISTS"], ["distinct", 0.5, "DISTINCT"], ["order by", 0.5, "ORDER BY"], ["like", 0.5, "LIKE"]].forEach(function (c) {
        if (new RegExp("\\b" + c[0] + "\\b").test(s)) { pts += c[1]; why.push(c[2]); }
      });
    } else if (f.type === "er") {
      var ents = count(/[A-Za-z_]\w*\s*\(/g, sol), nn = count(/\bn\s*[–—-]\s*n\b/gi, sol);
      if (ents) { pts += ents * 0.8; why.push(ents + " thực thể/bảng"); }
      if (nn) { pts += nn * 1.5; why.push(nn + " quan hệ n–n"); }
      if (/đa trị|phức hợp|kế thừa|thực thể yếu|da tri|phuc hop|ke thua|thuc the yeu/i.test(desc + " " + sol)) { pts += 1.5; why.push("khái niệm nâng cao"); }
    } else {
      var base = { "1NF": 0.5, "2NF": 1.5, "3NF": 2.5, "BCNF": 4.5 }[f.normalForm] || 2;
      pts += base; why.push("dạng chuẩn " + (f.normalForm || "chưa chọn"));
      var fds = count(/->|→/g, desc + " " + sol), tbs = count(/[A-Za-z_]\w*\s*\(/g, sol);
      if (fds) { pts += fds * 0.4; why.push(fds + " phụ thuộc hàm"); }
      if (tbs) { pts += tbs * 0.4; why.push(tbs + " bảng sau tách"); }
    }
    var words = desc.trim() ? desc.trim().split(/\s+/).length : 0;
    if (words > 120) { pts += 2; why.push("đề bài dài"); } else if (words > 60) { pts += 1; why.push("đề bài khá dài"); }
    if (sol.split("\n").length > 6) { pts += 1; why.push("đáp án nhiều bước"); }
    return { level: pts < 3 ? "easy" : pts < 6 ? "medium" : "hard", points: Math.round(pts * 10) / 10, reasons: why };
  };
  DL.dueState = function (iso) {
    if (!iso) return null;
    var diff = new Date(iso) - new Date();
    return diff < 0 ? { late: true, text: "Quá hạn" } : { late: false, text: diff < 864e5 * 2 ? "Sắp đến hạn" : "Còn hạn" };
  };

  /* ---------- Chấm tự động ---------- */
  var STOP = ["va", "la", "cua", "do", "nen", "de", "cho", "voi", "the", "and", "or", "of", "to", "tu", "co", "trong", "khi", "ma", "thi", "duoc", "cac", "mot", "qua", "bang", "tach", "thanh", "phu", "thuoc"];
  var SQL_CLAUSES = ["select", "from", "where", "join", "group by", "having", "order by", "count", "sum", "avg", "max", "min", "distinct", "like", "in", "union", "insert", "update", "delete"];
  var strip = function (s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); };
  var tokens = function (s, drop) {
    var t = strip(s).replace(/[–—]/g, "-").match(/[a-z0-9_]+(?:-[a-z0-9]+)?/g) || [];
    return t.filter(function (w) { return w.length > 1 && !(drop !== false && STOP.indexOf(w) >= 0); });
  };
  var uniq = function (a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); };
  var normSql = function (s) { return strip(s).replace(/;/g, " ").replace(/\s+/g, " ").trim(); };
  var has = function (text, c) { return new RegExp("\\b" + c + "\\b").test(text); };

  DL.autoGrade = function (ex, content) {
    if (!content.trim()) return { score: 0, ratio: 0, matched: [], missing: [], feedback: "Bài nộp trống.", confident: true };
    var ratio, matched = [], missing = [];
    if (ex.type === "sql") {
      var a = normSql(content), b = normSql(ex.solution);
      if (a === b) return { score: ex.maxScore, ratio: 1, matched: ["Khớp hoàn toàn đáp án"], missing: [], feedback: "Truy vấn khớp đáp án tham khảo.", confident: true };
      var clauses = SQL_CLAUSES.filter(function (c) { return has(b, c); });
      var hit = clauses.filter(function (c) { return has(a, c); });
      var bt = uniq(tokens(ex.solution, false)).filter(function (w) { return SQL_CLAUSES.indexOf(w) < 0; });
      var at = tokens(content, false);
      var th = bt.filter(function (w) { return at.indexOf(w) >= 0; });
      matched = hit.concat(th);
      missing = clauses.filter(function (c) { return hit.indexOf(c) < 0; }).concat(bt.filter(function (w) { return at.indexOf(w) < 0; }));
      ratio = 0.4 * (clauses.length ? hit.length / clauses.length : 1) + 0.6 * (bt.length ? th.length / bt.length : 1);
      if (!/\b(select|insert|update|delete)\b/.test(a)) ratio = Math.min(ratio, 0.2);
    } else {
      var st = uniq(tokens(ex.solution)), su = tokens(content);
      matched = st.filter(function (w) { return su.indexOf(w) >= 0; });
      missing = st.filter(function (w) { return su.indexOf(w) < 0; });
      ratio = st.length ? matched.length / st.length : 0;
    }
    ratio = Math.max(0, Math.min(1, ratio));
    var score = Math.round((ratio >= 0.9 ? 1 : ratio) * ex.maxScore * 4) / 4;
    var pct = Math.round(ratio * 100), shown = missing.slice(0, 6).join(", ");
    return {
      score: score, ratio: ratio, matched: matched, missing: missing,
      feedback: ratio >= 0.9 ? "Chấm tự động: bài làm đầy đủ các ý chính (" + pct + "% khớp đáp án)." :
        "Chấm tự động: khớp " + pct + "% ý chính của đáp án." + (shown ? " Còn thiếu hoặc chưa rõ: " + shown + "." : ""),
      confident: Math.abs(ratio - 0.5) > 0.12
    };
  };
})();
