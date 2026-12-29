(function () {
  DL.mountShell("teacher-exercise-build");
  var db = DL.db, E = DL.esc, C = DL.cls;
  var form = null, tried = false;
  var diffTone = { easy: "green", medium: "amber", hard: "red" };
  var blank = function () { return { id: 0, chapterId: db.chapters[0].id, type: "sql", normalForm: null, title: "", difficulty: "auto", dueDate: null, maxScore: 10, status: "active", description: "", solution: "", createdAt: "" }; };
  var chapOpts = db.chapters.map(function (c) { return [c.id, "Chương " + c.order + ": " + c.title]; });

  document.getElementById("page").innerHTML = DL.pageHeader("TASK-11 · teacher-exercise-build", "Tạo bài tập",
    "Soạn bài tập ER, SQL và chuẩn hóa theo từng chương, kèm đáp án tham khảo và thang điểm.", '<button id="new" class="' + C.primary + '">+ Tạo bài tập</button>') +
    '<div id="flash"></div><div class="grid xl:grid-cols-5 gap-6 items-start"><div id="left" class="xl:col-span-5"><div class="flex flex-wrap gap-2 mb-4">' +
    '<input id="q" aria-label="Tìm bài tập" class="' + C.input + ' !w-auto flex-1 min-w-[160px]" placeholder="Tìm theo tiêu đề...">' +
    '<select id="ft" aria-label="Lọc loại" class="' + C.input + ' !w-auto"><option value="all">Mọi loại</option>' + DL.options(Object.keys(DL.typeLabel).map(function (k) { return [k, DL.typeLabel[k]]; })) + "</select>" +
    '<select id="fc" aria-label="Lọc chương" class="' + C.input + ' !w-auto"><option value="all">Mọi chương</option>' + DL.options(db.chapters.map(function (c) { return [c.id, "Chương " + c.order]; })) + "</select></div>" +
    '<div id="cards"></div></div><div id="form-wrap" class="xl:col-span-3 xl:sticky xl:top-6 hidden"></div></div>';

  var toLocalInput = function (iso) { if (!iso) return ""; var d = new Date(iso); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
  var hintHtml = function () {
    var r = DL.estimateDifficulty(form);
    return "Đề xuất: " + DL.badge(diffTone[r.level], DL.diffLabel[r.level]) + ' <span class="text-xs text-slate-500">(' + r.points + " điểm" + (r.reasons.length ? " — " + E(r.reasons.join(", ")) : "") + ")</span>";
  };
  var subCount = function (id) { return db.submissions.filter(function (s) { return s.exerciseId === id; }).length; };

  function renderCards() {
    var q = document.getElementById("q").value.toLowerCase(), ft = document.getElementById("ft").value, fc = document.getElementById("fc").value;
    var list = db.exercises.filter(function (e) { return (ft === "all" || e.type === ft) && (fc === "all" || e.chapterId === +fc) && e.title.toLowerCase().indexOf(q) >= 0; });
    document.getElementById("left").className = form ? "xl:col-span-2" : "xl:col-span-5";
    var wrap = document.getElementById("cards");
    wrap.className = "grid gap-4 " + (form ? "" : "md:grid-cols-2 xl:grid-cols-3");
    wrap.innerHTML = list.length ? list.map(function (e) {
      return '<article class="bg-white border rounded-2xl p-4 shadow-sm ' + (form && form.id === e.id ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-200") + '"><div class="flex flex-wrap gap-1.5 mb-2">' +
        DL.badge("blue", DL.typeLabel[e.type] + (e.normalForm ? " · " + e.normalForm : "")) + DL.badge(diffTone[e.difficulty], DL.diffLabel[e.difficulty]) + DL.badge(DL.statusTone(e.status), e.status === "active" ? "Đang mở" : "Đã tắt") + "</div>" +
        '<h3 class="font-bold leading-snug">' + E(e.title) + '</h3><p class="text-sm text-slate-600 mt-1 line-clamp-2">' + E(e.description) + "</p>" +
        '<div class="text-xs text-slate-500 mt-3">Chương ' + DL.chapter(e.chapterId).order + " · " + e.maxScore + " điểm · " + subCount(e.id) + ' bài nộp</div><div class="text-xs text-slate-400">Cập nhật ' + DL.fmtDate(e.updatedAt) + "</div>" +
        '<div class="text-xs mt-1 font-medium ' + (e.dueDate ? (DL.dueState(e.dueDate).late ? "text-red-600" : "text-blue-700") : "text-slate-400") + '">Hạn nộp: ' + (e.dueDate ? DL.fmtDate(e.dueDate) + " · " + DL.dueState(e.dueDate).text : "Không giới hạn") + "</div>" +
        '<div class="flex gap-2 mt-3"><button data-act="edit" data-id="' + e.id + '" class="' + C.outline + ' !py-1">Sửa</button><button data-act="toggle" data-id="' + e.id + '" class="' + C.outline + ' !py-1">' + (e.status === "active" ? "Tắt" : "Mở") +
        '</button><button data-act="del" data-id="' + e.id + '" class="' + C.danger + ' !py-1">Xóa</button></div></article>';
    }).join("") : DL.empty("Không có bài tập phù hợp bộ lọc.");
  }

  function errors() {
    var e = {};
    if (form.title.trim().length < 5) e.title = "Tiêu đề tối thiểu 5 ký tự.";
    if (form.description.trim().length < 20) e.description = "Đề bài tối thiểu 20 ký tự.";
    if (!form.solution.trim()) e.solution = "Cần nhập đáp án tham khảo để chấm bài.";
    if (!(form.maxScore > 0 && form.maxScore <= 100)) e.maxScore = "Điểm tối đa từ 1 đến 100.";
    if (form.type === "normalization" && !form.normalForm) e.normalForm = "Chọn dạng chuẩn.";
    if (form.dueDate && isNaN(new Date(form.dueDate))) e.dueDate = "Hạn nộp không hợp lệ.";
    else if (form.dueDate && form.dueDate !== form._origDue && new Date(form.dueDate) <= new Date()) e.dueDate = "Hạn nộp phải sau thời điểm hiện tại.";
    return e;
  }
  function renderForm() {
    var wrap = document.getElementById("form-wrap");
    wrap.classList.toggle("hidden", !form);
    if (!form) { wrap.innerHTML = ""; return; }
    var er = tried ? errors() : {}, f = form;
    var body = '<form id="ex-form" novalidate class="space-y-4">' +
      DL.field("Tiêu đề *", '<input data-f="title" class="' + C.input + '" value="' + E(f.title) + '" placeholder="VD: Truy vấn JOIN nhiều bảng">', er.title) +
      '<div class="grid sm:grid-cols-3 gap-4">' +
      DL.field("Loại bài", '<select data-f="type" class="' + C.input + '">' + DL.options(Object.keys(DL.typeLabel).map(function (k) { return [k, DL.typeLabel[k]]; }), f.type) + "</select>") +
      DL.field("Độ khó", '<select data-f="difficulty" class="' + C.input + '">' + DL.options([["auto", "Tự động xác định"]].concat(Object.keys(DL.diffLabel).map(function (k) { return [k, DL.diffLabel[k]]; })), f.difficulty) + "</select>") +
      DL.field("Điểm tối đa", '<input data-f="maxScore" type="number" class="' + C.input + '" value="' + f.maxScore + '">', er.maxScore) + "</div>" +
      '<div id="diff-hint" class="rounded-lg bg-cyan-50 border border-cyan-100 text-sm text-cyan-900 px-3 py-2">' + hintHtml() + "</div>" +
      '<div class="grid sm:grid-cols-2 gap-4">' + DL.field("Hạn nộp (tùy chọn)", '<input data-f="dueDate" type="datetime-local" class="' + C.input + '" value="' + toLocalInput(f.dueDate) + '">', er.dueDate, "Để trống nếu không giới hạn thời gian.") + "</div>" +
      '<div class="grid sm:grid-cols-2 gap-4">' + DL.field("Chương", '<select data-f="chapterId" class="' + C.input + '">' + DL.options(chapOpts, f.chapterId) + "</select>") +
      (f.type === "normalization" ? DL.field("Dạng chuẩn *", '<select data-f="normalForm" class="' + C.input + '"><option value="">— chọn —</option>' + DL.options(["1NF", "2NF", "3NF", "BCNF"].map(function (n) { return [n, n]; }), f.normalForm) + "</select>", er.normalForm) : "") + "</div>" +
      DL.field("Đề bài *", '<textarea data-f="description" rows="4" class="' + C.input + '">' + E(f.description) + "</textarea>", er.description, "") +
      DL.field("Đáp án tham khảo *", '<textarea data-f="solution" rows="4" class="' + C.input + ' font-mono">' + E(f.solution) + "</textarea>", er.solution, "Chỉ giảng viên nhìn thấy, hiển thị khi chấm bài.") +
      '<div class="flex gap-2 pt-1"><button type="submit" class="' + C.primary + '">' + (f.id ? "Lưu thay đổi" : "Tạo bài tập") + '</button><button type="button" data-act="close" class="' + C.outline + '">Hủy</button></div></form>';
    wrap.innerHTML = DL.card(f.id ? "Chỉnh sửa bài tập" : "Bài tập mới", body, { right: '<button type="button" data-act="close" class="text-sm text-slate-500 hover:underline cursor-pointer">Đóng</button>' });
  }
  function open(f) { form = f; if (f) f._origDue = f.dueDate || null; tried = false; renderForm(); renderCards(); if (f) document.getElementById("form-wrap").scrollIntoView({ block: "nearest", behavior: "smooth" }); }

  ["q", "ft", "fc"].forEach(function (id) { document.getElementById(id).addEventListener("input", renderCards); });
  document.getElementById("new").onclick = function () { open(blank()); };
  document.getElementById("cards").onclick = function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var ex = DL.exercise(+b.dataset.id);
    if (b.dataset.act === "edit") open(JSON.parse(JSON.stringify(ex)));
    else if (b.dataset.act === "toggle") { ex.status = ex.status === "active" ? "disabled" : "active"; DL.upsertExercise(ex); renderCards(); }
    else if (b.dataset.act === "del") {
      if (subCount(ex.id)) return alert("Bài tập đã có bài nộp, hãy tắt thay vì xóa.");
      if (confirm('Xóa "' + ex.title + '"?')) { DL.deleteExercise(ex.id); renderCards(); }
    }
  };
  var wrap = document.getElementById("form-wrap");
  wrap.addEventListener("click", function (e) { if (e.target.closest('[data-act="close"]')) open(null); });
  wrap.addEventListener("input", function (e) {
    var k = e.target.dataset.f; if (!k) return;
    if (k === "dueDate") form.dueDate = e.target.value ? new Date(e.target.value).toISOString() : null;
    else form[k] = k === "maxScore" || k === "chapterId" ? +e.target.value : e.target.value || (k === "normalForm" ? null : "");
    document.getElementById("diff-hint").innerHTML = hintHtml();
  });
  wrap.addEventListener("change", function (e) {
    if (e.target.dataset.f === "type") { if (form.type !== "normalization") form.normalForm = null; renderForm(); }
    else if (e.target.dataset.f === "normalForm") document.getElementById("diff-hint").innerHTML = hintHtml();
  });
  wrap.addEventListener("submit", function (e) {
    e.preventDefault(); tried = true;
    if (Object.keys(errors()).length) return renderForm();
    var isNew = !form.id;
    form.createdAt = form.createdAt || new Date().toISOString();
    if (form.type !== "normalization") form.normalForm = null;
    if (form.difficulty === "auto") form.difficulty = DL.estimateDifficulty(form).level;
    delete form._origDue;
    DL.upsertExercise(form);
    DL.flash(document.getElementById("flash"), isNew ? "Đã tạo bài tập mới." : "Đã cập nhật bài tập.");
    open(null);
  });
  renderCards();
})();
