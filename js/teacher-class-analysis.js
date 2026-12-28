(function () {
  DL.mountShell("teacher-class-analysis");
  var db = DL.db, E = DL.esc, mean = DL.mean;
  var classes = db.users.filter(function (u) { return u.role === "student"; }).map(function (u) { return u.className; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
  var page = document.getElementById("page");
  page.innerHTML = DL.pageHeader("TASK-14 · teacher-class-analysis", "Báo cáo phân tích lớp",
    "Nhìn nhanh kết quả học tập theo lớp: phổ điểm, bài tập khó, chương yếu và sinh viên cần hỗ trợ. Điểm quy đổi về thang 10.",
    '<select id="cls" aria-label="Chọn lớp" class="' + DL.cls.input + ' !w-auto"><option value="all">Tất cả các lớp</option>' + classes.map(function (c) { return "<option>" + E(c) + "</option>"; }).join("") + "</select>") +
    '<div id="out"></div>';
  var color = function (v) { return v >= 8 ? "bg-green-500" : v >= 6.5 ? "bg-cyan-500" : v >= 5 ? "bg-amber-400" : "bg-red-400"; };

  function render() {
    var cls = document.getElementById("cls").value;
    var students = db.users.filter(function (u) { return u.role === "student" && u.status === "active" && (cls === "all" || u.className === cls); });
    var ids = students.map(function (s) { return s.id; });
    var subs = db.submissions.filter(function (s) { return ids.indexOf(s.studentId) >= 0 && s.status !== "archived"; });
    var norm = function (s) { return (s.score || 0) / DL.exercise(s.exerciseId).maxScore * 10; };
    var scored = subs.filter(function (s) { return s.score !== null; });
    var buckets = [["0–<4", "bg-red-400"], ["4–<5", "bg-orange-400"], ["5–<7", "bg-amber-400"], ["7–<8.5", "bg-cyan-500"], ["8.5–10", "bg-green-500"]].map(function (b) { return { l: b[0], t: b[1], c: 0 }; });
    scored.forEach(function (s) { var n = norm(s); buckets[n < 4 ? 0 : n < 5 ? 1 : n < 7 ? 2 : n < 8.5 ? 3 : 4].c++; });
    var maxB = Math.max.apply(null, [1].concat(buckets.map(function (b) { return b.c; })));

    var perEx = db.exercises.map(function (e) {
      var es = subs.filter(function (s) { return s.exerciseId === e.id; }), sc = es.filter(function (s) { return s.score !== null; });
      return { e: e, n: es.length, scored: sc.length, avg: mean(sc.map(norm)), pass: sc.length ? sc.filter(function (s) { return s.status === "passed"; }).length / sc.length : 0 };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return a.avg - b.avg; });
    var perChap = db.chapters.map(function (c) {
      var exIds = db.exercises.filter(function (e) { return e.chapterId === c.id; }).map(function (e) { return e.id; });
      var sc = scored.filter(function (s) { return exIds.indexOf(s.exerciseId) >= 0; });
      return { c: c, n: sc.length, avg: mean(sc.map(norm)) };
    });
    var perStudent = students.map(function (u) {
      var ss = scored.filter(function (s) { return s.studentId === u.id; }), all = subs.filter(function (s) { return s.studentId === u.id; });
      return { u: u, avg: mean(ss.map(norm)), n: all.length, scored: ss.length, failed: all.filter(function (s) { return s.status === "failed"; }).length };
    });
    var support = perStudent.filter(function (p) { return p.n === 0 || (p.scored > 0 && p.avg < 6) || p.failed >= 2; }).sort(function (a, b) { return a.avg - b.avg; });
    var top = perStudent.filter(function (p) { return p.scored > 0; }).sort(function (a, b) { return b.avg - a.avg; }).slice(0, 3);
    var typeAvg = ["er", "sql", "normalization"].map(function (t) {
      var sc = scored.filter(function (s) { return DL.exercise(s.exerciseId).type === t; });
      return { t: t, n: sc.length, avg: mean(sc.map(norm)) };
    });
    var passRate = scored.length ? scored.filter(function (s) { return s.status === "passed"; }).length / scored.length : 0;

    var hist = '<div class="flex items-end gap-3 h-48">' + buckets.map(function (b) {
      return '<div class="flex-1 flex flex-col items-center justify-end h-full"><span class="text-sm font-bold mb-1">' + b.c + '</span><div class="w-full rounded-t-lg ' + b.t + '" style="height:' + b.c / maxB * 100 + "%;min-height:" + (b.c ? 6 : 2) + 'px"></div><span class="text-[11px] text-slate-500 mt-2">' + b.l + "</span></div>";
    }).join("") + "</div>";

    var chap = '<ul class="space-y-3.5">' + perChap.map(function (x) {
      return '<li><div class="flex justify-between text-sm mb-1"><span class="truncate pr-2">C' + x.c.order + ". " + E(x.c.title) + "</span><b>" + (x.n ? x.avg.toFixed(1) : "—") + '</b></div><div class="h-2.5 rounded-full bg-slate-100"><div class="h-full rounded-full ' + color(x.avg) + '" style="width:' + x.avg * 10 + '%"></div></div></li>';
    }).join("") + '</ul><div class="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-100">' + typeAvg.map(function (t) {
      return '<div class="text-center rounded-xl bg-slate-50 py-2"><div class="text-xs text-slate-500">' + DL.typeLabel[t.t] + '</div><div class="text-lg font-extrabold">' + (t.n ? t.avg.toFixed(1) : "—") + "</div></div>";
    }).join("") + "</div>";

    var exTable = '<div class="overflow-x-auto -mx-5 px-5"><table class="w-full text-sm min-w-[600px]"><thead><tr class="text-left text-xs uppercase tracking-wide text-slate-500"><th class="pb-2">Bài tập</th><th class="pb-2">Loại</th><th class="pb-2">Lượt nộp</th><th class="pb-2 w-48">Điểm TB</th><th class="pb-2">Tỉ lệ đạt</th></tr></thead><tbody class="divide-y divide-slate-100">' +
      perEx.map(function (x) {
        return '<tr><td class="py-2.5 pr-3 font-medium">' + E(x.e.title) + '</td><td class="py-2.5">' + DL.badge("blue", DL.typeLabel[x.e.type]) + '</td><td class="py-2.5">' + x.n + '</td><td class="py-2.5">' +
          (x.scored ? '<div class="flex items-center gap-2"><div class="h-2 flex-1 rounded-full bg-slate-100"><div class="h-full rounded-full ' + color(x.avg) + '" style="width:' + x.avg * 10 + '%"></div></div><b class="w-8">' + x.avg.toFixed(1) + "</b></div>" : "—") +
          '</td><td class="py-2.5">' + (x.scored ? Math.round(x.pass * 100) + "%" : "—") + "</td></tr>";
      }).join("") + '</tbody></table></div><p class="text-xs text-slate-500 mt-3">Sắp xếp từ bài có điểm trung bình thấp nhất, giúp phát hiện nội dung cần giảng lại.</p>';

    var sup = support.length ? '<ul class="divide-y divide-slate-100 -my-2">' + support.map(function (p) {
      return '<li class="flex items-center gap-3 py-2.5"><span class="grid place-items-center size-9 rounded-full bg-amber-50 text-amber-700 font-bold text-sm">' + E(p.u.fullName.split(" ").pop()[0]) + '</span><div class="flex-1 min-w-0"><div class="text-sm font-semibold truncate">' + E(p.u.fullName) +
        '</div><div class="text-xs text-slate-500">' + E(p.u.className) + " · " + (p.n === 0 ? "Chưa nộp bài nào" : p.n + " bài nộp, " + p.failed + " chưa đạt") + "</div></div>" + DL.badge(p.n === 0 ? "slate" : "red", p.scored ? p.avg.toFixed(1) : "—") + "</li>";
    }).join("") + "</ul>" : DL.empty("Không có sinh viên nào cần hỗ trợ.");
    var tp = top.length ? '<ol class="space-y-3">' + top.map(function (p, i) {
      return '<li class="flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 p-3"><span class="grid place-items-center size-8 rounded-full bg-blue-600 text-white font-extrabold text-sm">' + (i + 1) + '</span><div class="flex-1"><div class="font-semibold text-sm">' + E(p.u.fullName) + '</div><div class="text-xs text-slate-500">' + E(p.u.className) + " · " + p.scored + ' bài đã chấm</div></div><b class="text-lg text-blue-700">' + p.avg.toFixed(1) + "</b></li>";
    }).join("") + "</ol>" : DL.empty("Chưa có dữ liệu điểm.");

    document.getElementById("out").innerHTML =
      '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">' + DL.stat("Sinh viên", students.length, cls === "all" ? "toàn bộ lớp" : "lớp " + E(cls)) +
      DL.stat("Điểm TB", mean(scored.map(norm)).toFixed(2), scored.length + " bài đã chấm", "violet") + DL.stat("Tỉ lệ đạt", Math.round(passRate * 100) + "%", "trên bài đã chấm", "green") + DL.stat("Cần hỗ trợ", support.length, "sinh viên", "amber") + "</div>" +
      '<div class="grid lg:grid-cols-2 gap-6">' + DL.card("Phổ điểm", hist) + DL.card("Điểm trung bình theo chương", chap) + DL.card("Kết quả theo bài tập", exTable, { cls: "lg:col-span-2" }) +
      DL.card("Sinh viên cần hỗ trợ", sup) + DL.card("Sinh viên nổi bật", tp) + "</div>";
  }
  document.getElementById("cls").onchange = render;
  render();
})();
