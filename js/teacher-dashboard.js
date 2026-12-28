(function () {
  DL.mountShell("teacher-dashboard");
  var db = DL.db, E = DL.esc;
  var students = db.users.filter(function (u) { return u.role === "student" && u.status === "active"; });
  var pending = db.submissions.filter(function (s) { return s.status === "pending"; });
  var graded = db.submissions.filter(function (s) { return s.score !== null; });
  var avg = DL.mean(graded.map(function (s) { return s.score; }));
  var passRate = graded.length ? graded.filter(function (s) { return s.status === "passed"; }).length / graded.length * 100 : 0;
  var classes = students.map(function (s) { return s.className; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length;

  var byEx = db.exercises.filter(function (e) { return e.status === "active"; }).map(function (e) {
    var subs = db.submissions.filter(function (s) { return s.exerciseId === e.id; });
    return { e: e, total: subs.length, pending: subs.filter(function (s) { return s.status === "pending"; }).length };
  });
  var maxT = Math.max.apply(null, [1].concat(byEx.map(function (x) { return x.total; })));

  var pendingHtml = pending.length ? '<ul class="divide-y divide-slate-100 -my-2">' + pending.slice(0, 6).map(function (s) {
    var u = DL.user(s.studentId), e = DL.exercise(s.exerciseId);
    return '<li class="flex items-center gap-3 py-3"><span class="grid place-items-center size-9 rounded-full bg-blue-50 text-blue-700 font-bold text-sm shrink-0">' + E(u.fullName.split(" ").pop()[0]) + "</span>" +
      '<div class="min-w-0 flex-1"><div class="text-sm font-semibold truncate">' + E(e.title) + '</div><div class="text-xs text-slate-500">' + E(u.fullName) + " · " + E(u.className) + " · " + DL.fmtDate(s.submittedAt) + "</div></div>" +
      DL.badge("blue", DL.typeLabel[e.type]) + '<a href="teacher-grading.html?s=' + s.id + '" class="' + DL.cls.outline + ' !py-1 !px-2.5">Chấm</a></li>';
  }).join("") + "</ul>" : '<p class="text-sm text-slate-500 py-6 text-center">Không còn bài nào chờ chấm.</p>';

  var barsHtml = '<ul class="space-y-3">' + byEx.map(function (x) {
    return '<li><div class="flex justify-between gap-2 text-xs mb-1"><span class="font-medium text-slate-700 truncate">' + E(x.e.title) + '</span><span class="text-slate-500 shrink-0">' + x.total + "</span></div>" +
      '<div class="h-2 rounded-full bg-slate-100 overflow-hidden flex"><div class="bg-blue-500" style="width:' + (x.total - x.pending) / maxT * 100 + '%"></div><div class="bg-amber-400" style="width:' + x.pending / maxT * 100 + '%"></div></div></li>';
  }).join("") + '</ul><div class="flex gap-4 mt-4 text-xs text-slate-500"><span class="flex items-center gap-1.5"><i class="size-2.5 rounded-full bg-blue-500"></i>Đã chấm</span><span class="flex items-center gap-1.5"><i class="size-2.5 rounded-full bg-amber-400"></i>Chờ chấm</span></div>';

  var recent = db.submissions.filter(function (s) { return s.gradedAt; }).sort(function (a, b) { return a.gradedAt < b.gradedAt ? 1 : -1; }).slice(0, 6);
  var table = '<div class="overflow-x-auto -mx-5 px-5"><table class="w-full text-sm min-w-[560px]"><thead><tr class="text-left text-xs uppercase tracking-wide text-slate-500"><th class="pb-2 font-semibold">Sinh viên</th><th class="pb-2 font-semibold">Bài tập</th><th class="pb-2 font-semibold">Điểm</th><th class="pb-2 font-semibold">Trạng thái</th><th class="pb-2 font-semibold">Chấm lúc</th></tr></thead><tbody class="divide-y divide-slate-100">' +
    recent.map(function (s) {
      return '<tr><td class="py-2.5">' + E(DL.user(s.studentId).fullName) + '</td><td class="py-2.5 max-w-[260px] truncate">' + E(DL.exercise(s.exerciseId).title) + '</td><td class="py-2.5 font-semibold">' + (s.score === null ? "—" : s.score) +
        '</td><td class="py-2.5">' + DL.badge(DL.statusTone(s.status), DL.subLabel[s.status]) + '</td><td class="py-2.5 text-slate-500">' + DL.fmtDate(s.gradedAt) + "</td></tr>";
    }).join("") + "</tbody></table></div>";

  document.getElementById("page").innerHTML =
    '<div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 text-white p-6 md:p-8 mb-6">' +
    '<div class="absolute -right-10 -top-10 size-56 rounded-full bg-white/10"></div><div class="absolute right-24 bottom-[-60px] size-40 rounded-full bg-white/10"></div>' +
    '<span class="relative inline-block text-[11px] font-bold tracking-wider bg-white/20 rounded-full px-2.5 py-0.5">TASK-13 · BẢNG ĐIỀU KHIỂN</span>' +
    '<h1 class="relative text-2xl md:text-3xl font-extrabold mt-2">Xin chào, ' + E(DL.teacher.fullName) + "</h1>" +
    '<p class="relative text-blue-50 mt-1 max-w-xl">' + (pending.length ? "Bạn có " + pending.length + " bài nộp đang chờ chấm." : "Tất cả bài nộp đã được chấm.") + " Theo dõi lớp học, xây dựng học liệu và chấm bài ở một nơi.</p>" +
    '<div class="relative flex flex-wrap gap-2 mt-5"><a href="teacher-grading.html" class="inline-flex items-center rounded-lg bg-white text-blue-700 font-semibold text-sm px-4 py-2 hover:bg-blue-50">Chấm bài ngay</a>' +
    '<a href="teacher-exercise-build.html" class="inline-flex items-center rounded-lg bg-white/15 border border-white/30 font-semibold text-sm px-4 py-2 hover:bg-white/25">Tạo bài tập</a></div></div>' +
    '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">' +
    DL.stat("Sinh viên đang học", students.length, classes + " lớp") + DL.stat("Chờ chấm", pending.length, "bài nộp mới", "amber") +
    DL.stat("Điểm trung bình", avg.toFixed(1), graded.length + " bài đã chấm", "violet") + DL.stat("Tỉ lệ đạt", passRate.toFixed(0) + "%", "trên bài đã chấm", "green") + "</div>" +
    '<div class="grid lg:grid-cols-5 gap-6">' +
    DL.card("Bài nộp chờ chấm", pendingHtml, { cls: "lg:col-span-3", right: '<a href="teacher-grading.html" class="text-sm font-semibold text-blue-600 hover:underline">Xem tất cả</a>' }) +
    DL.card("Lượt nộp theo bài tập", barsHtml, { cls: "lg:col-span-2" }) +
    DL.card("Hoạt động chấm gần đây", table, { cls: "lg:col-span-5" }) + "</div>";
})();
