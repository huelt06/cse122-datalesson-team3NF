(function () {
  DL.mountShell("teacher-grading");
  var db = DL.db, E = DL.esc;
  var state = { filter: "pending", ex: "all", sel: Number(new URLSearchParams(location.search).get("s")) || null, auto: null, score: "", fb: "" };
  var tabs = [["pending", "Chờ chấm"], ["passed", "Đạt"], ["failed", "Chưa đạt"], ["rejected", "Từ chối"], ["all", "Tất cả"]];
  var counts = function (st) { return db.submissions.filter(function (s) { return st === "all" || s.status === st; }).length; };
  var sub = function (id) { return db.submissions.filter(function (s) { return s.id === id; })[0]; };

  document.getElementById("page").innerHTML = DL.pageHeader("TASK-12 · teacher-grading", "Chấm bài",
    "Xem bài làm của sinh viên cạnh đáp án tham khảo, nhập điểm và nhận xét. Điểm từ 50% thang điểm được tính là đạt.",
    '<button id="batch" class="' + DL.cls.cyan + '"></button>') +
    '<div id="grade-notice" role="status"></div><div id="batch-msg"></div><div class="grid lg:grid-cols-5 gap-6 items-start"><div class="lg:col-span-2"><div id="tabs" role="tablist" class="flex flex-wrap gap-1.5 mb-3"></div>' +
    '<select id="exf" aria-label="Lọc bài tập" class="' + DL.cls.input + ' mb-3"><option value="all">Tất cả bài tập</option>' + db.exercises.map(function (e) { return '<option value="' + e.id + '">' + E(e.title) + "</option>"; }).join("") + "</select>" +
    '<ul id="list" class="space-y-2 max-h-[65vh] overflow-auto pr-1"></ul></div><div id="detail" class="lg:col-span-3 lg:sticky lg:top-6"></div></div>';

  function getList() {
    return db.submissions.filter(function (s) { return (state.filter === "all" || s.status === state.filter) && (state.ex === "all" || s.exerciseId === +state.ex); })
      .sort(function (a, b) { return a.submittedAt > b.submittedAt ? 1 : -1; });
  }
  function renderList() {
    var pend = counts("pending"), b = document.getElementById("batch");
    b.textContent = "Tự động chấm " + pend + " bài chờ"; b.disabled = pend === 0;
    document.getElementById("tabs").innerHTML = tabs.map(function (t) {
      var on = state.filter === t[0];
      return '<button role="tab" aria-selected="' + on + '" data-tab="' + t[0] + '" class="text-sm font-semibold rounded-full px-3 py-1 border cursor-pointer ' + (on ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-slate-300 text-slate-600 hover:bg-slate-50") + '">' + t[1] + ' <span class="opacity-70">' + counts(t[0]) + "</span></button>";
    }).join("");
    var list = getList();
    document.getElementById("list").innerHTML = list.length ? list.map(function (s) {
      var u = DL.user(s.studentId), e = DL.exercise(s.exerciseId);
      return '<li><button data-sel="' + s.id + '" class="w-full text-left bg-white border rounded-xl p-3 cursor-pointer hover:border-blue-300 ' + (state.sel === s.id ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-200") + '">' +
        '<div class="flex items-center justify-between gap-2"><span class="font-semibold text-sm">' + E(u.fullName) + "</span>" + DL.badge(DL.statusTone(s.status), s.score !== null ? s.score + "/" + e.maxScore : DL.subLabel[s.status]) + "</div>" +
        '<div class="text-xs text-slate-600 truncate mt-0.5">' + E(e.title) + '</div><div class="text-[11px] text-slate-400 mt-0.5">' + E(u.className) + " · " + DL.fmtDate(s.submittedAt) + "</div></button></li>";
    }).join("") : "<li>" + DL.empty(state.filter === "pending" ? "Đã chấm hết bài." : "Không có bài nộp.") + "</li>";
  }
  function chips(arr, cls) { return arr.slice(0, 14).map(function (m) { return '<span class="font-mono text-[11px] ' + cls + ' rounded px-1.5">' + E(m) + "</span>"; }).join(""); }
  function renderAuto() {
    var a = state.auto, box = document.getElementById("auto-out");
    if (!box) return;
    box.innerHTML = !a ? "" : '<div class="mt-3 text-sm"><div class="flex items-center gap-3"><div class="h-2.5 flex-1 rounded-full bg-white overflow-hidden"><div class="h-full bg-cyan-500" style="width:' + a.ratio * 100 + '%"></div></div><b>' + Math.round(a.ratio * 100) + "% khớp</b>" +
      DL.badge(a.confident ? "green" : "amber", a.confident ? "Độ tin cậy cao" : "Nên xem lại") + '</div><div class="grid sm:grid-cols-2 gap-3 mt-3"><div><div class="text-xs font-semibold text-green-700 mb-1">Đã có (' + a.matched.length + ')</div><div class="flex flex-wrap gap-1">' + chips(a.matched, "bg-green-100 text-green-800") +
      '</div></div><div><div class="text-xs font-semibold text-red-700 mb-1">Còn thiếu (' + a.missing.length + ')</div><div class="flex flex-wrap gap-1">' + chips(a.missing, "bg-red-100 text-red-800") + '</div></div></div><p class="text-xs text-slate-500 mt-2">Điểm và nhận xét đã được điền vào ô bên dưới. Hãy chỉnh sửa nếu cần rồi bấm lưu.</p></div>';
  }
  function renderDetail() {
    var el = document.getElementById("detail"), cur = state.sel && sub(state.sel);
    if (!cur) { el.innerHTML = DL.empty("Chọn một bài nộp ở danh sách bên trái để bắt đầu chấm."); return; }
    var ex = DL.exercise(cur.exerciseId), u = DL.user(cur.studentId);
    var body = '<div class="text-sm text-slate-600 mb-4"><b class="text-slate-900">' + E(u.fullName) + "</b> · " + E(u.className) + " · nộp " + DL.fmtDate(cur.submittedAt) + (ex.dueDate ? " · Hạn " + DL.fmtDate(ex.dueDate) + (cur.submittedAt > ex.dueDate ? " " + DL.badge("red", "Nộp muộn") : " " + DL.badge("green", "Đúng hạn")) : "") + "</div>" +
      '<div class="grid md:grid-cols-2 gap-4 mb-5"><div><h3 class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Bài làm sinh viên</h3><pre class="whitespace-pre-wrap font-mono text-xs bg-cyan-50 border border-cyan-100 rounded-xl p-3 min-h-28">' + E(cur.content) + "</pre></div>" +
      '<div><h3 class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Đáp án tham khảo</h3><pre class="whitespace-pre-wrap font-mono text-xs bg-green-50 border border-green-100 rounded-xl p-3 min-h-28">' + E(ex.solution) + "</pre></div></div>" +
      '<details class="mb-5 text-sm"><summary class="cursor-pointer font-semibold text-slate-700">Đề bài</summary><p class="mt-2 text-slate-600">' + E(ex.description) + "</p></details>" +
      '<div class="mb-5 rounded-xl border border-cyan-200 bg-cyan-50/60 p-4"><div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="font-bold text-cyan-900 text-sm">Chấm tự động</h3><p class="text-xs text-cyan-800">So khớp bài làm với đáp án tham khảo, đề xuất điểm để bạn xác nhận.</p></div>' +
      '<button type="button" id="run-auto" class="' + DL.cls.cyan + '">Chạy chấm tự động</button></div><div id="auto-out"></div></div>' +
      '<div class="grid sm:grid-cols-[160px_1fr] gap-4"><label class="block"><span class="block text-sm font-semibold mb-1">Điểm (0–' + ex.maxScore + ')</span><input id="score" type="number" step="0.25" min="0" max="' + ex.maxScore + '" class="' + DL.cls.input + ' text-lg font-bold" value="' + E(state.score) + '">' +
      '<div class="flex gap-1 mt-2">' + [0.5, 0.7, 0.85, 1].map(function (r) { return '<button type="button" data-ratio="' + r + '" class="flex-1 text-xs border border-slate-300 rounded-md py-1 hover:bg-slate-50 cursor-pointer">' + Math.round(r * 100) + "%</button>"; }).join("") + "</div></label>" +
      '<label class="block"><span class="block text-sm font-semibold mb-1">Nhận xét</span><textarea id="fb" rows="4" class="' + DL.cls.input + '" placeholder="Điểm làm tốt, điểm cần sửa...">' + E(state.fb) + "</textarea></label></div>" +
      '<p id="msg" role="alert" class="text-sm mt-3"></p><div class="flex flex-wrap gap-2 mt-4"><button id="save" class="' + DL.cls.primary + '">' + (cur.status === "pending" ? "Lưu điểm" : "Cập nhật điểm") + '</button><button id="reject" class="' + DL.cls.outline + '">Từ chối bài nộp</button></div>';
    el.innerHTML = DL.card(E(ex.title), body, { right: DL.badge("blue", DL.typeLabel[ex.type] + (ex.normalForm ? " · " + ex.normalForm : "")) });
    renderAuto();
  }
  function select(id) {
    state.sel = id; state.auto = null;
    var s = id && sub(id); state.score = s && s.score !== null ? String(s.score) : ""; state.fb = s ? s.feedback || "" : "";
    renderList(); renderDetail();
  }
  function say(text, ok) { var m = document.getElementById("msg"); if (m) { m.textContent = text; m.className = "text-sm mt-3 " + (ok ? "text-green-700" : "text-red-600"); } }
  function grade(kind) {
    var cur = sub(state.sel), ex = DL.exercise(cur.exerciseId);
    var fb = document.getElementById("fb").value.trim(), raw = document.getElementById("score").value;
    if (kind === "reject") {
      if (!fb) return say("Nhập lý do từ chối trong phần nhận xét.");
      DL.grade(cur.id, null, "rejected", fb);
    } else {
      var n = Number(raw);
      if (raw.trim() === "" || isNaN(n) || n < 0 || n > ex.maxScore) return say("Điểm phải từ 0 đến " + ex.maxScore + ".");
      DL.grade(cur.id, n, n >= ex.maxScore / 2 ? "passed" : "failed", fb);
    }
    if (state.filter === "pending") {
      var next = getList().filter(function (s) { return s.status === "pending" && s.id !== cur.id; })[0];
      select(next ? next.id : null);
    } else if (getList().some(function (s) { return s.id === cur.id; })) select(cur.id);
    else select(null);
    DL.flash(document.getElementById("grade-notice"), "Đã lưu kết quả chấm.");
    DL.refreshPendingBadge();
  }
  function applyFilter() {
    if (state.sel && !getList().some(function (s) { return s.id === state.sel; })) select(null);
    else renderList();
  }

  document.getElementById("exf").onchange = function (e) { state.ex = e.target.value; applyFilter(); };
  document.getElementById("tabs").onclick = function (e) { var b = e.target.closest("[data-tab]"); if (b) { state.filter = b.dataset.tab; applyFilter(); } };
  document.getElementById("list").onclick = function (e) { var b = e.target.closest("[data-sel]"); if (b) select(+b.dataset.sel); };
  document.getElementById("detail").onclick = function (e) {
    var t = e.target;
    if (t.id === "save") grade("score");
    else if (t.id === "reject") grade("reject");
    else if (t.id === "run-auto") {
      var cur = sub(state.sel), r = DL.autoGrade(DL.exercise(cur.exerciseId), cur.content);
      state.auto = r; document.getElementById("score").value = r.score; document.getElementById("fb").value = r.feedback; renderAuto();
    } else if (t.dataset.ratio) {
      document.getElementById("score").value = +(DL.exercise(sub(state.sel).exerciseId).maxScore * t.dataset.ratio).toFixed(2);
    }
  };
  document.getElementById("batch").onclick = function () {
    var todo = db.submissions.filter(function (s) { return s.status === "pending"; });
    if (!todo.length || !confirm("Tự động chấm " + todo.length + " bài đang chờ? Bài có kết quả sát ngưỡng đạt sẽ được giữ lại để bạn chấm tay.")) return;
    var done = 0, review = 0;
    todo.forEach(function (s) {
      var e = DL.exercise(s.exerciseId), r = DL.autoGrade(e, s.content);
      if (!r.confident) { review++; return; }
      DL.grade(s.id, r.score, r.score >= e.maxScore / 2 ? "passed" : "failed", r.feedback); done++;
    });
    document.getElementById("batch-msg").innerHTML = '<div role="status" class="mb-4 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-900 text-sm px-4 py-2.5">Đã tự động chấm ' + done + " bài. " + review + " bài cần giảng viên xem lại.</div>";
    DL.refreshPendingBadge();
    select(null);
  };
  var initial = sub(state.sel);
  if (initial && initial.status !== "pending") state.filter = "all";
  select(initial ? initial.id : null);
})();
