(() => {
  "use strict";
  if (App.blocked) return;
  const { view, $, db, me, id, persist, esc } = App;
  const sql = view === "sql",
    er = view === "er";
  const config = {
    sql: {
      title: "Trợ lý SQL",
      intro: "Viết yêu cầu bằng tiếng Việt để tạo truy vấn trên bốn bảng mẫu.",
      run: "Tạo truy vấn",
      apply: "Chèn vào SQL Editor",
      examples: [
        ["Lọc điểm", "Lấy tên và điểm sinh viên trên 8 điểm theo môn"],
        ["Thống kê lớp", "Đếm sinh viên và tính GPA trung bình theo lớp"],
        ["Xếp hạng", "Top 3 sinh viên có GPA cao nhất"],
        ["Tìm theo lớp", "Liệt kê sinh viên lớp CNTT1"],
      ],
    },
    norm: {
      title: "Trợ lý chuẩn hóa",
      intro: "Tìm khóa ứng viên và xem cách tách bảng từ 1NF đến BCNF.",
      run: "Phân tích",
      apply: "Dùng làm ghi chú",
      examples: [
        ["Sinh viên", "MaSV, TenSV, MaLop, TenLop", "MaSV → TenSV, MaLop\nMaLop → TenLop"],
        ["Khóa ghép", "MaSV, MaMon, TenSV, TenMon, Diem", "MaSV, MaMon → Diem\nMaSV → TenSV\nMaMon → TenMon"],
        ["Kiểm tra BCNF", "A, B, C", "AB → C\nC → B"],
      ],
    },
    er: {
      title: "Rà soát sơ đồ ER",
      intro: "Kiểm tra khóa, quan hệ thừa và bản số trước khi nộp bài.",
      run: "Rà soát",
      apply: "Áp dụng vào sơ đồ",
      examples: [
        ["Lấy sơ đồ hiện tại"],
        [
          "Ví dụ thiếu khóa",
          "Lop (PK MaLop, TenLop)\nSinhVien (MaSV, FK MaLop)\nSinhVien 1–n Lop\nLop 1–n SinhVien",
        ],
      ],
    },
  }[view];
  const wrap = document.createElement("section");
  wrap.className = "tutor";
  wrap.setAttribute("aria-label", config.title);
  const inputLabel = sql
    ? "Bạn muốn truy vấn gì?"
    : er
      ? "Lược đồ cần kiểm tra"
      : "Tập thuộc tính · 2–8 thuộc tính";
  const fieldHelp = sql
    ? "Hỗ trợ tên, lớp, GPA, môn, ngưỡng điểm, đếm và trung bình."
    : er
      ? "Mỗi dòng một bảng hoặc một quan hệ. Dùng PK, FK và 1–1, 1–n hoặc n–m."
      : "Phân biệt chữ hoa và chữ thường. Mỗi phụ thuộc một dòng hoặc ngăn bằng dấu chấm phẩy.";
  wrap.innerHTML = `
<div class="t-head">
<span class="t-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 4Q14 15 24 16Q14 17 13 28Q12 17 2 16Q12 15 13 4Z" fill="#eee8ff"/><path d="M25 2Q25 8 30 8Q25 8 25 14Q25 8 20 8Z"/></svg></span>
<div><h2>${config.title} <span>AI mô phỏng</span></h2><p>${config.intro}</p></div>
<button type="button" id="ai-toggle" aria-controls="ai-content" aria-expanded="false">Mở trợ lý　↓</button>
</div>
<div id="ai-content" hidden>
<div class="t-grid">
<div><label for="ai-input">${inputLabel}</label>
<textarea id="ai-input" maxlength="${er ? 2400 : 320}" rows="${er ? 8 : sql ? 3 : 2}" placeholder="${esc(config.examples[0][1] || "Lấy sơ đồ hiện tại")}"></textarea>
${view === "norm" ? '<label for="ai-fd">Phụ thuộc hàm</label><textarea id="ai-fd" maxlength="1400" rows="4" placeholder="MaSV → TenSV, MaLop&#10;MaLop → TenLop"></textarea>' : ""}
<p>${fieldHelp}</p>
<div class="t-actions">${config.examples.map(([label], i) => `<button class="t-preset" data-example="${i}">${label}</button>`).join("")}</div>
<div class="t-actions"><button id="ai-run">${config.run}</button><button id="ai-skip" class="t-light">Làm thủ công</button></div>
</div>
<div class="t-output">
<div id="ai-status" role="status" aria-live="polite"></div>
<div id="ai-result" hidden>
<label for="ai-text">${sql ? "Câu SQL đề xuất" : er ? "Lược đồ đề xuất" : "Phương án phân rã"}</label>
<textarea id="ai-text" rows="7" maxlength="6000" readonly spellcheck="false"></textarea>
<details open><summary>Giải thích theo dữ liệu đầu vào</summary><ol id="ai-why"></ol></details>
<div class="t-actions"><button id="ai-accept">${config.apply}</button><button class="t-light" id="ai-edit">Chỉnh sửa</button><button class="t-light" id="ai-reject">Từ chối</button></div>
</div>
<div class="t-actions"><button id="ai-save" hidden>Lưu kết quả</button><button class="t-light" id="ai-undo" hidden>Hoàn tác</button><button id="ai-report" class="t-light" hidden>Báo lỗi</button></div>
</div></div>
<details class="t-history" id="ai-history"><summary>Nhật ký cá nhân</summary><div id="ai-list"></div></details>
</div>`;
  const anchor = sql
    ? document.querySelector(".lab-heading")
    : er
      ? $("board").closest(".panel")
      : document.querySelector(".stage").closest(".panel");
  anchor.before(wrap);
  const input = $("ai-input"),
    fd = $("ai-fd"),
    text = $("ai-text"),
    run = $("ai-run"),
    status = $("ai-status");
  const snapshot = () => [input.value, fd?.value || ""];
  let ticket = 0,
    result = null,
    undo = null,
    applied = null,
    diagramSource = "";
  const saved = () => db.aiTutorLogs.filter((x) => x.userId === me.id && x.tool === view);
  function tell(msg, kind = "") {
    status.textContent = msg;
    status.className = kind;
  }
  function reset() {
    ticket++;
    run.disabled = false;
    run.textContent = config.run;
    result = null;
    $("ai-result").hidden = $("ai-save").hidden = $("ai-report").hidden = true;
    text.readOnly = true;
    $("ai-edit").textContent = "Chỉnh sửa";
    $("ai-accept").disabled = false;
    tell(
      er
        ? "Kiểm tra nội dung rồi chọn Rà soát."
        : "Nhập dữ liệu hoặc chọn một ví dụ. Kết quả và giải thích sẽ hiện tại đây.",
    );
  }
  function setFields(first, second = "") {
    input.value = first;
    if (fd) fd.value = second;
    reset();
  }
  function toggle(open) {
    $("ai-toggle").setAttribute("aria-expanded", String(open));
    $("ai-content").hidden = !open;
    $("ai-toggle").textContent = open ? "Thu gọn　↑" : "Mở trợ lý　↓";
    if (open) {
      if (er && (!input.value || input.value === diagramSource)) {
        diagramSource = TutorRules.describe(App.diagram());
        setFields(diagramSource);
      }
      input.focus();
    }
  }
  $("ai-toggle").onclick = () => toggle($("ai-content").hidden);
  $("ai-skip").onclick = () => {
    reset();
    toggle(false);
    const target = sql ? $("sql-input") : er ? $("board") : $("slide");
    target.scrollIntoView({ block: "center" });
    if (sql) target.focus({ preventScroll: true });
  };
  wrap.querySelectorAll("[data-example]").forEach(
    (b) =>
      (b.onclick = () => {
        const [, first, second] = config.examples[+b.dataset.example];
        if (!first) diagramSource = TutorRules.describe(App.diagram());
        setFields(first ?? diagramSource, second);
      }),
  );
  input.oninput = reset;
  if (fd) fd.oninput = reset;
  function show(data) {
    result = data;
    text.value = data.text;
    text.rows = Math.min(11, Math.max(4, data.text.split("\n").length + 1));
    $("ai-why").innerHTML = data.why.map((line) => "<li>" + esc(line) + "</li>").join("");
    $("ai-result").hidden = $("ai-report").hidden = false;
    tell(
      er
        ? data.count + " điểm cần xem xét · Kiểm tra đề xuất trước khi áp dụng."
        : "Gợi ý theo quy tắc · Bạn có thể sửa trước khi dùng.",
      "t-info",
    );
  }
  run.onclick = async () => {
    reset();
    const token = ticket;
    const [first, second] = snapshot();
    run.disabled = true;
    tell("Đang kiểm tra dữ liệu và phân tích…", "t-info");
    await new Promise((resolve) => setTimeout(resolve, 220));
    if (ticket !== token) return;
    try {
      const data = sql
        ? TutorRules.sql(first, db.dataset)
        : er
          ? TutorRules.review(first)
          : TutorRules.normalize(first, second);
      show(data);
    } catch (error) {
      tell(error.message, "t-error");
      run.textContent = "Thử lại";
      $("ai-report").hidden = false;
    } finally {
      run.disabled = false;
    }
  };
  $("ai-edit").onclick = () => {
    text.readOnly = !text.readOnly;
    $("ai-edit").textContent = text.readOnly ? "Chỉnh sửa" : "Xong";
    if (!text.readOnly) {
      text.focus();
      tell("Sửa đề xuất trực tiếp. Phần giải thích thuộc về kết quả ban đầu.", "t-info");
    }
  };
  text.oninput = () => {
    $("ai-save").hidden = true;
    $("ai-accept").disabled = false;
    tell("Đã chỉnh sửa. Hãy áp dụng bản mới trước khi lưu.", "t-info");
  };
  $("ai-reject").onclick = () => {
    reset();
    tell("Đã bỏ gợi ý. Không có thay đổi mới được áp dụng.");
    input.focus();
  };
  function targetValue() {
    return sql ? $("sql-input").value : er ? App.diagram() : $("ai-notes").value;
  }
  if (view === "norm") {
    const note = document.createElement("details");
    note.className = "t-notes";
    note.innerHTML =
      '<summary>Ghi chú chuẩn hóa</summary><textarea id="ai-notes" rows="5" aria-label="Ghi chú chuẩn hóa"></textarea>';
    wrap.append(note);
  }
  function apply(value) {
    if (sql) {
      $("sql-input").value = value;
      $("sql-input").dispatchEvent(new Event("input", { bubbles: true }));
    } else if (er) App.replaceDiagram(value);
    else {
      $("ai-notes").value = value;
      $("ai-notes").parentElement.open = true;
    }
  }
  $("ai-accept").onclick = () => {
    try {
      const value = text.value.trim();
      if (!value) throw Error("Không thể dùng kết quả trống.");
      if (sql) {
        if (!App.validateQuery) throw Error("Dataset đang tải. Vui lòng thử lại.");
        App.validateQuery(value);
      }
      let next = value;
      if (er) {
        next = TutorRules.parseDiagram(value);
        const seen = new Set();
        for (const [a, b] of next.edges) {
          const key = [a, b].sort().join("-");
          if (seen.has(key) || a === b)
            throw Error("Trình vẽ hỗ trợ một đường nối giữa hai bảng khác nhau. Kiểm tra lại đường nối.");
          seen.add(key);
        }
      }
      const previous = structuredClone(targetValue());
      apply(next);
      undo = previous;
      applied = JSON.stringify(targetValue());
      $("ai-undo").hidden = $("ai-save").hidden = false;
      $("ai-accept").disabled = true;
      text.readOnly = true;
      $("ai-edit").textContent = "Chỉnh sửa";
      tell(
        sql
          ? "Đã chèn vào trình soạn SQL. Chọn Chạy thử để xem dữ liệu."
          : er
            ? "Đã cập nhật bản vẽ. Chọn Lưu bản vẽ để giữ sơ đồ sau khi tải lại."
            : "Đã đưa vào ghi chú. Bạn có thể lưu vào nhật ký cá nhân.",
        "t-success",
      );
      if (sql) $("ai-jump").hidden = false;
    } catch (e) {
      tell(e.message, "t-error");
    }
  };
  if (sql) {
    $("ai-save").insertAdjacentHTML(
      "afterend",
      '<button class="t-light" id="ai-jump" hidden>Đến trình soạn ↓</button>',
    );
    $("ai-jump").onclick = () => {
      $("sql-input").focus();
      $("sql-input").scrollIntoView({ block: "center" });
    };
  }
  $("ai-undo").onclick = () => {
    if (
      JSON.stringify(targetValue()) !== applied &&
      !confirm("Nội dung đã thay đổi sau khi áp dụng. Khôi phục phiên bản trước đó?")
    )
      return;
    apply(undo);
    undo = null;
    $("ai-undo").hidden = $("ai-save").hidden = true;
    $("ai-accept").disabled = false;
    if (sql) $("ai-jump").hidden = true;
    tell("Đã khôi phục nội dung trước đó.");
  };
  function write(item) {
    const before = db.aiTutorLogs;
    db.aiTutorLogs = [item, ...before];
    if (!persist()) {
      db.aiTutorLogs = before;
      tell("Không lưu được. Kiểm tra dung lượng và tải lại nếu dữ liệu ở tab khác đã đổi.", "t-error");
      return false;
    }
    historyList();
    return true;
  }
  function entry(kind) {
    return {
      id: id(db.aiTutorLogs),
      userId: me.id,
      tool: view,
      kind,
      input: snapshot(),
      output: result ? text.value : "",
      original: result?.text || "",
      why: result?.why || [status.textContent],
      count: result?.count,
      date: new Date().toLocaleString("vi-VN"),
    };
  }
  $("ai-save").onclick = () => {
    if (write(entry("saved"))) {
      $("ai-save").hidden = true;
      tell("Đã lưu vào nhật ký cá nhân.", "t-success");
    }
  };
  $("ai-report").onclick = () => {
    if (write(entry("reported"))) {
      $("ai-report").hidden = true;
      tell("Đã ghi nhận lỗi trong nhật ký trên máy này. Không gửi dữ liệu ra ngoài.", "t-info");
    }
  };
  function historyList() {
    const items = saved();
    $("ai-history").querySelector("summary").textContent = "Nhật ký cá nhân (" + items.length + ")";
    $("ai-list").innerHTML =
      items
        .map(
          (x) =>
            `<div class="t-log"><div><b>${x.kind === "reported" ? "Báo lỗi" : "Đã lưu"} · ${esc(x.date)}</b><p>${esc(x.input[0].slice(0, 90))}</p></div><button class="t-light" data-open="${x.id}">Mở lại</button><button class="t-light" data-remove="${x.id}">Xóa</button></div>`,
        )
        .join("") || "<p>Chưa có kết quả được lưu.</p>";
    $("ai-list")
      .querySelectorAll("[data-open]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const x = items.find((i) => i.id === +b.dataset.open);
            setFields(...x.input);
            if (x.output) show({ text: x.output, why: x.why, count: x.count });
            else tell(x.why[0], "t-error");
            input.focus();
          }),
      );
    $("ai-list")
      .querySelectorAll("[data-remove]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const old = db.aiTutorLogs;
            db.aiTutorLogs = old.filter((x) => x.id !== +b.dataset.remove);
            if (!persist()) db.aiTutorLogs = old;
            historyList();
          }),
      );
  }
  reset();
  historyList();
})();
