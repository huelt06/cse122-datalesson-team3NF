(function () {
  DL.mountShell("teacher-schema-builder");
  var db = DL.db, E = DL.esc, C = DL.cls;
  var TYPES = ["INT", "BIGINT", "VARCHAR(50)", "VARCHAR(100)", "VARCHAR(150)", "TEXT", "DATE", "DATETIME", "DECIMAL(10,2)", "BOOLEAN"];
  var draft = null, showErr = false;
  var page = document.getElementById("page");
  var chapOpts = db.chapters.map(function (c) { return [c.id, "Chương " + c.order + ": " + c.title]; });
  var blank = function () { return { id: 0, chapterId: db.chapters[0].id, title: "", description: "", entities: [], createdBy: DL.teacher.id, status: "draft", tables: [{ name: "", columns: [{ name: "", type: "INT", pk: true, fk: null }] }] }; };

  function validate(b) {
    var errs = [], names = b.tables.map(function (t) { return t.name.trim().toLowerCase(); });
    if (!b.title.trim()) errs.push("Chưa nhập tên schema.");
    if (!b.tables.length) errs.push("Cần ít nhất một bảng.");
    b.tables.forEach(function (t, i) {
      var n = t.name.trim(), label = n || i + 1;
      if (!n) errs.push("Bảng #" + (i + 1) + " chưa có tên.");
      else if (names.filter(function (x) { return x === n.toLowerCase(); }).length > 1) errs.push('Tên bảng "' + n + '" bị trùng.');
      if (!t.columns.some(function (c) { return c.pk; })) errs.push('Bảng "' + label + '" chưa có khóa chính (PK).');
      var cn = t.columns.map(function (c) { return c.name.trim().toLowerCase(); });
      t.columns.forEach(function (c) {
        if (!c.name.trim()) errs.push('Bảng "' + label + '" có cột chưa đặt tên.');
        if (c.fk) {
          var ref = b.tables.filter(function (x) { return x.name === c.fk.table; })[0];
          if (!ref || !ref.columns.some(function (rc) { return rc.name === c.fk.column; })) errs.push("FK " + n + "." + c.name + " trỏ tới cột không tồn tại.");
        }
      });
      if (cn.filter(function (v, k) { return cn.indexOf(v) !== k; }).length) errs.push('Bảng "' + n + '" có tên cột trùng nhau.');
    });
    return errs;
  }
  function toSQL(b) {
    return b.tables.filter(function (t) { return t.name; }).map(function (t) {
      var pks = t.columns.filter(function (c) { return c.pk && c.name; }).map(function (c) { return c.name; });
      var lines = t.columns.filter(function (c) { return c.name; }).map(function (c) { return "  " + c.name + " " + c.type + (c.pk && pks.length === 1 ? " PRIMARY KEY" : ""); });
      if (pks.length > 1) lines.push("  PRIMARY KEY (" + pks.join(", ") + ")");
      t.columns.filter(function (c) { return c.fk && c.name; }).forEach(function (c) { lines.push("  FOREIGN KEY (" + c.name + ") REFERENCES " + c.fk.table + "(" + c.fk.column + ")"); });
      return "CREATE TABLE " + t.name + " (\n" + lines.join(",\n") + "\n);";
    }).join("\n\n");
  }
  function erSvg(tables) {
    var W = 190, ROW = 24, HEAD = 32, perRow = Math.max(1, Math.min(3, tables.length));
    var pos = tables.map(function (t, i) { return { t: t, x: 20 + (i % perRow) * (W + 60), y: 20 + Math.floor(i / perRow) * 260 }; });
    var width = 40 + perRow * (W + 60), height = 40 + Math.ceil(tables.length / perRow) * 260, out = "";
    pos.forEach(function (p) {
      p.t.columns.forEach(function (c, ci) {
        if (!c.fk) return;
        var to = pos.filter(function (q) { return q.t.name === c.fk.table; })[0]; if (!to) return;
        var idx = Math.max(0, to.t.columns.findIndex(function (x) { return x.name === c.fk.column; }));
        var ty = to.y + HEAD + idx * ROW + ROW / 2, y1 = p.y + HEAD + ci * ROW + ROW / 2, d;
        if (to.x === p.x) d = "M" + p.x + " " + y1 + " C " + (p.x - 40) + " " + y1 + ", " + (p.x - 40) + " " + ty + ", " + p.x + " " + ty;
        else { var right = to.x > p.x, x1 = right ? p.x + W : p.x, x2 = right ? to.x : to.x + W, mx = (x1 + x2) / 2; d = "M" + x1 + " " + y1 + " C " + mx + " " + y1 + ", " + mx + " " + ty + ", " + x2 + " " + ty; }
        out += '<path d="' + d + '" fill="none" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="5 3"/>';
      });
    });
    pos.forEach(function (p) {
      var x = p.x, y = p.y, t = p.t;
      out += '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + (HEAD + t.columns.length * ROW + 6) + '" rx="10" fill="#fff" stroke="#cbd5e1"/>' +
        '<path d="M' + x + " " + (y + HEAD) + " V" + (y + 10) + " a10 10 0 0 1 10 -10 H" + (x + W - 10) + " a10 10 0 0 1 10 10 V" + (y + HEAD) + ' Z" fill="#2563eb"/>' +
        '<text x="' + (x + 12) + '" y="' + (y + 21) + '" fill="#fff" font-size="13" font-weight="700">' + E(t.name || "(chưa đặt tên)") + "</text>";
      t.columns.forEach(function (c, ci) {
        var ty = y + HEAD + ci * ROW + 17;
        if (c.pk || c.fk) out += '<text x="' + (x + 12) + '" y="' + ty + '" font-size="9.5" font-weight="800" fill="' + (c.pk ? "#d97706" : "#7c3aed") + '">' + (c.pk ? "PK" : "FK") + "</text>";
        out += '<text x="' + (x + 34) + '" y="' + ty + '" font-size="12" fill="#0f172a" font-weight="' + (c.pk ? 700 : 400) + '">' + E(c.name || "…") + "</text>" +
          '<text x="' + (x + W - 10) + '" y="' + ty + '" font-size="10.5" fill="#64748b" text-anchor="end" font-family="Fira Code, monospace">' + E(c.type) + "</text>";
      });
    });
    return '<div class="overflow-auto rounded-xl bg-slate-50 border border-slate-200"><svg width="' + width + '" height="' + height + '" role="img" aria-label="Sơ đồ ER xem trước" class="block">' + out + "</svg></div>";
  }
  var fkOptions = function (selected) {
    var opts = '<option value="">— không —</option>';
    draft.tables.forEach(function (t) { if (!t.name) return; t.columns.forEach(function (c) { if (!c.name) return; var v = t.name + "." + c.name; opts += '<option value="' + E(v) + '"' + (v === selected ? " selected" : "") + ">" + E(v) + "</option>"; }); });
    return opts;
  };

  /* ----- Danh sách ----- */
  function renderList() {
    draft = null;
    var statusText = { published: "Đã xuất bản", draft: "Nháp", archived: "Lưu trữ" };
    page.innerHTML = DL.pageHeader("TASK-10 · teacher-schema-builder", "Xây schema mẫu",
      "Thiết kế các lược đồ cơ sở dữ liệu mẫu (bảng, khóa chính, khóa ngoại) để dùng làm đề bài ER và SQL cho sinh viên.", '<button id="new" class="' + C.primary + '">+ Tạo schema mới</button>') +
      '<div id="flash"></div><div class="grid md:grid-cols-2 gap-5">' + (db.schemaBlueprints.map(function (b) {
        return DL.card("", '<div class="flex items-start justify-between gap-3"><div><h3 class="font-bold text-lg">' + E(b.title) + '</h3><p class="text-xs text-slate-500">' + E(DL.chapter(b.chapterId).title) + "</p></div>" + DL.badge(DL.statusTone(b.status), statusText[b.status]) + "</div>" +
          '<p class="text-sm text-slate-600 mt-2 line-clamp-2">' + E(b.description) + '</p><div class="flex flex-wrap gap-1.5 mt-3">' + b.tables.map(function (t) { return '<span class="font-mono text-xs bg-blue-50 text-blue-700 rounded px-2 py-0.5">' + E(t.name) + "</span>"; }).join("") + "</div>" +
          '<div class="flex items-center justify-between mt-4 pt-3 border-t border-slate-100"><span class="text-xs text-slate-500">Cập nhật ' + DL.fmtDate(b.updatedAt) + '</span><div class="flex gap-2"><button data-act="edit" data-id="' + b.id + '" class="' + C.outline + ' !py-1">Sửa</button><button data-act="del" data-id="' + b.id + '" class="' + C.danger + ' !py-1">Xóa</button></div></div>');
      }).join("") || DL.empty("Chưa có schema nào. Hãy tạo schema đầu tiên.")) + "</div>";
    document.getElementById("new").onclick = function () { draft = blank(); showErr = false; renderEditor(); };
    page.querySelector(".grid").onclick = function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var bp = db.schemaBlueprints.filter(function (x) { return x.id === +b.dataset.id; })[0];
      if (b.dataset.act === "edit") { draft = JSON.parse(JSON.stringify(bp)); showErr = false; renderEditor(); }
      else if (confirm('Xóa schema "' + bp.title + '"?')) { DL.deleteBlueprint(bp.id); renderList(); }
    };
  }

  /* ----- Trình soạn thảo ----- */
  function tableCard(t, ti) {
    var rows = t.columns.map(function (c, ci) {
      return '<div class="grid grid-cols-2 sm:grid-cols-[1fr_130px_40px_1fr_28px] gap-2 items-center">' +
        '<input aria-label="Tên cột" data-t="' + ti + '" data-c="' + ci + '" data-k="name" class="' + C.input + ' font-mono col-span-2 sm:col-span-1" value="' + E(c.name) + '" placeholder="tenCot">' +
        '<select aria-label="Kiểu dữ liệu" data-t="' + ti + '" data-c="' + ci + '" data-k="type" class="' + C.input + '">' + DL.options(TYPES.concat(TYPES.indexOf(c.type) < 0 ? [c.type] : []).map(function (x) { return [x, x]; }), c.type) + "</select>" +
        '<label class="flex items-center justify-center gap-1 text-xs text-amber-700 font-semibold"><input type="checkbox" data-t="' + ti + '" data-c="' + ci + '" data-k="pk" ' + (c.pk ? "checked" : "") + ' class="size-4 accent-amber-500"><span class="sm:hidden">PK</span></label>' +
        '<select aria-label="Khóa ngoại" data-t="' + ti + '" data-c="' + ci + '" data-k="fk" ' + (c.pk ? "disabled" : "") + ' class="' + C.input + ' col-span-2 sm:col-span-1">' + fkOptions(c.fk ? c.fk.table + "." + c.fk.column : "") + "</select>" +
        '<button aria-label="Xóa cột" data-act="del-col" data-t="' + ti + '" data-c="' + ci + '" class="text-slate-400 hover:text-red-600 text-lg leading-none cursor-pointer">×</button></div>';
    }).join("");
    return DL.card("Bảng " + (ti + 1), '<input aria-label="Tên bảng" data-t="' + ti + '" data-k="tname" class="' + C.input + ' font-mono font-semibold mb-3" placeholder="TenBang" value="' + E(t.name) + '">' +
      '<div class="space-y-2"><div class="hidden sm:grid grid-cols-[1fr_130px_40px_1fr_28px] gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 px-1"><span>Tên cột</span><span>Kiểu</span><span class="text-center">PK</span><span>Khóa ngoại (FK)</span><span></span></div>' + rows + "</div>" +
      '<button data-act="add-col" data-t="' + ti + '" class="' + C.outline + ' mt-3 !py-1.5">+ Thêm cột</button>',
      { right: '<button data-act="del-table" data-t="' + ti + '" class="text-sm text-red-600 hover:underline cursor-pointer">Xóa bảng</button>' });
  }
  function renderEditor() {
    page.innerHTML = DL.pageHeader("TASK-10 · teacher-schema-builder", draft.id ? "Chỉnh sửa schema" : "Schema mới", "Sơ đồ ER và câu lệnh SQL được cập nhật tức thì khi bạn chỉnh sửa.",
      '<button data-act="back" class="' + C.outline + '">Quay lại danh sách</button>') +
      '<div class="grid xl:grid-cols-2 gap-6 items-start"><div class="space-y-5">' +
      DL.card("Thông tin chung", '<div class="grid sm:grid-cols-2 gap-4"><div id="title-wrap">' + DL.field("Tên schema *", '<input data-k="title" class="' + C.input + '" value="' + E(draft.title) + '" placeholder="VD: Quản lý thư viện">', showErr && !draft.title.trim() ? "Bắt buộc" : "") + "</div>" +
        DL.field("Chương", '<select data-k="chapterId" class="' + C.input + '">' + DL.options(chapOpts, draft.chapterId) + "</select>") + "</div>" +
        '<div class="mt-4">' + DL.field("Mô tả nghiệp vụ", '<textarea data-k="description" rows="2" class="' + C.input + '">' + E(draft.description) + "</textarea>") + "</div>") +
      '<div id="tables" class="space-y-5">' + draft.tables.map(tableCard).join("") + "</div>" +
      '<button data-act="add-table" class="' + C.outline + ' w-full border-dashed">+ Thêm bảng</button></div>' +
      '<div class="space-y-5 xl:sticky xl:top-6">' +
      DL.card("Sơ đồ ER xem trước", '<div id="er"></div>', { right: '<span class="flex gap-3 text-xs text-slate-500"><span class="flex items-center gap-1"><i class="size-2 rounded-full bg-amber-500"></i>PK</span><span class="flex items-center gap-1"><i class="size-2 rounded-full bg-violet-600"></i>FK</span></span>' }) +
      DL.card("SQL tự sinh", '<pre id="sql" class="font-mono text-xs bg-slate-900 text-cyan-100 rounded-xl p-4 overflow-auto max-h-64"></pre>') +
      DL.card("Kiểm tra", '<div id="check"></div><div class="flex flex-wrap gap-2 mt-4"><button data-act="save-draft" class="' + C.outline + '">Lưu nháp</button><button id="publish" data-act="publish" class="' + C.primary + '">Xuất bản</button></div>') + "</div></div>";
    updatePreview();
  }
  function updatePreview() {
    var errs = validate(draft);
    document.getElementById("er").innerHTML = erSvg(draft.tables);
    document.getElementById("sql").textContent = toSQL(draft) || "-- Chưa có bảng hợp lệ";
    document.getElementById("check").innerHTML = errs.length ? '<ul class="text-sm text-red-600 list-disc pl-5 space-y-1">' + errs.map(function (e) { return "<li>" + E(e) + "</li>"; }).join("") + "</ul>" : '<p class="text-sm text-green-700 font-medium">Schema hợp lệ, sẵn sàng xuất bản.</p>';
    document.getElementById("publish").disabled = showErr && errs.length > 0;
  }
  function refreshFk() {
    page.querySelectorAll('select[data-k="fk"]').forEach(function (s) { var v = s.value; s.innerHTML = fkOptions(v); s.value = v; });
  }
  function save(status) {
    showErr = true;
    var errs = validate(draft);
    if (status === "published" && errs.length) return updatePreview();
    if (!draft.title.trim()) { document.getElementById("title-wrap").innerHTML = DL.field("Tên schema *", '<input data-k="title" class="' + C.input + '" value="">', "Bắt buộc"); return; }
    draft.status = status;
    draft.entities = draft.tables.map(function (t) { return t.name; }).filter(Boolean);
    DL.upsertBlueprint(draft);
    renderList();
    DL.flash(document.getElementById("flash"), status === "published" ? "Đã xuất bản schema mẫu." : "Đã lưu bản nháp.");
  }

  page.addEventListener("input", function (e) {
    if (!draft) return;
    var d = e.target.dataset, k = d.k; if (!k) return;
    if (k === "title" || k === "description") draft[k] = e.target.value;
    else if (k === "tname") { draft.tables[+d.t].name = e.target.value.replace(/\s/g, ""); e.target.value = draft.tables[+d.t].name; refreshFk(); }
    else if (k === "name") { var c = draft.tables[+d.t].columns[+d.c]; c.name = e.target.value.replace(/\s/g, ""); e.target.value = c.name; refreshFk(); }
    else return;
    updatePreview();
  });
  page.addEventListener("change", function (e) {
    if (!draft) return;
    var d = e.target.dataset, k = d.k; if (!k) return;
    if (k === "chapterId") draft.chapterId = +e.target.value;
    else if (k === "type") draft.tables[+d.t].columns[+d.c].type = e.target.value;
    else if (k === "pk") { var c = draft.tables[+d.t].columns[+d.c]; c.pk = e.target.checked; if (c.pk) c.fk = null; renderEditor(); return; }
    else if (k === "fk") { var p = e.target.value.split("."); draft.tables[+d.t].columns[+d.c].fk = e.target.value ? { table: p[0], column: p[1] } : null; }
    else return;
    updatePreview();
  });
  page.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b || !draft) return;
    var a = b.dataset.act, t = +b.dataset.t;
    if (a === "back") return renderList();
    if (a === "add-table") draft.tables.push({ name: "", columns: [{ name: "", type: "INT", pk: true, fk: null }] });
    else if (a === "del-table") draft.tables.splice(t, 1);
    else if (a === "add-col") draft.tables[t].columns.push({ name: "", type: "VARCHAR(100)", pk: false, fk: null });
    else if (a === "del-col") draft.tables[t].columns.splice(+b.dataset.c, 1);
    else if (a === "save-draft") return save("draft");
    else if (a === "publish") return save("published");
    else return;
    renderEditor();
  });
  renderList();
})();
