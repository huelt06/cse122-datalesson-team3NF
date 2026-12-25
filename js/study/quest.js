(() => {
  "use strict";
  if (App.blocked) return;
  const scoped = App.userKey;
  const view = document.body.dataset.view;
  const $ = (id) => document.getElementById(id);
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(scoped(key))) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(scoped(key), JSON.stringify(value));
      return true;
    } catch {
      alert("Không lưu được. Hãy kiểm tra quyền lưu dữ liệu của trình duyệt.");
      return false;
    }
  }
  const tasks = [
    ["ch-where-cntt1", "Lọc sinh viên lớp CNTT1", "Lọc theo lớp bằng WHERE."],
    ["ch-join-score", "Kết nối bốn bảng", "Dùng JOIN để tìm sinh viên đạt ít nhất 8 điểm."],
    ["ch-group-class", "Thống kê theo lớp", "Dùng GROUP BY để đếm sinh viên và tính GPA trung bình."],
  ];
  function student() {
    if (!$("missions")) return;
    $("bonus").textContent = read("quest.norm", false)
      ? "✓ Chuẩn hóa · Đã nhận 150 XP"
      : "Hoàn thành bài chuẩn hóa để nhận 150 XP thưởng.";
    const progress = read("datalesson_sql_progress_v1", { solvedIds: [], xp: 0 });
    if ($("sql-progress")) {
      const solved = tasks.filter(([id]) => progress.solvedIds.includes(id)).length;
      $("sql-progress").value = solved;
      $("progress-label").textContent = "Đã hoàn thành " + solved + " / " + tasks.length + " bài";
    }
    $("xp").textContent = progress.xp + " XP";
    const link = ([id, title], prefix) =>
      '<a href="student-sql-playground.html?challenge=' + id + '">' + prefix + title + " →</a>";
    $("missions").innerHTML = tasks
      .map((t, i) => link(t, progress.solvedIds.includes(t[0]) ? "✓ Đã đạt · " : "0" + (i + 1) + "　"))
      .join("");
  }
  if (view === "student") {
    student();
    addEventListener("pageshow", (event) => {
      if (event.persisted) student();
    });
    addEventListener("storage", student);
  }
  if ($("slide")) {
    const slides = [
      [
        "1NF · Mỗi ô chứa một giá trị",
        "Mỗi sinh viên có thể học nhiều môn. Mỗi cặp mã sinh viên và mã môn chiếm một dòng riêng.",
        "ĐăngKý (MãSV, MãMôn, TênSV, MãLớp, TênLớp, TênMôn, Điểm)",
      ],
      [
        "2NF · Tách phụ thuộc bộ phận",
        "Tên môn chỉ phụ thuộc MãMôn. Thông tin sinh viên chỉ phụ thuộc MãSV. Điểm phụ thuộc cả cặp khóa.",
        "SinhViên (MãSV, TênSV, MãLớp, TênLớp)",
        "Môn (MãMôn, TênMôn)",
        "ĐăngKý (MãSV, MãMôn, Điểm)",
      ],
      [
        "3NF · Tách phụ thuộc bắc cầu",
        "MãSV → MãLớp → TênLớp. Tách bảng Lớp để mỗi tên lớp chỉ cần cập nhật một lần. Hai bảng Môn và ĐăngKý được giữ nguyên.",
        "SinhViên (MãSV, TênSV, MãLớp)",
        "Lớp (MãLớp, TênLớp)",
      ],
      [
        "BCNF · Mọi định thức phải là siêu khóa",
        "Xét R(A,B,C) với AB → C và C → B. Khóa ứng viên là AB và AC. C không xác định A nên C → B vi phạm BCNF. Tách theo C → B. Hai bảng ghép lại không mất thông tin vì C là khóa của R₁.",
        "R₁ (C, B)",
        "R₂ (A, C)",
      ],
    ];
    let i = 0;
    const steps = document.querySelectorAll("[data-step]");
    steps.forEach(
      (step, index) =>
        (step.onclick = () => {
          i = index;
          show();
        }),
    );
    function show() {
      steps.forEach((step, index) => {
        if (index === i) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
      document.querySelector(".steps")?.style.setProperty("--done", ((i + 1) / slides.length) * 100 + "%");
      const [title, explanation, ...tables] = slides[i];
      $("slide").innerHTML =
        "<h2>" +
        title +
        "</h2><p>" +
        explanation +
        "</p>" +
        tables.map((t) => "<code>" + t + "</code>").join("");
      const examples = [
        [
          ["MãSV", "MãMôn", "TênSV", "TênMôn", "Điểm"],
          ["01", "SQL", "An", "Cơ sở dữ liệu", "9"],
          ["01", "ER", "An", "Thiết kế ER", "8"],
        ],
        [
          ["MãSV", "TênSV", "MãLớp", "TênLớp"],
          ["01", "An", "L1", "CNTT1"],
          ["02", "Bình", "L1", "CNTT1"],
        ],
        [
          ["MãSV", "TênSV", "MãLớp", "→", "MãLớp", "TênLớp"],
          ["01", "An", "L1", "→", "L1", "CNTT1"],
        ],
        [
          ["A", "C", "→", "C", "B"],
          ["An", "C1", "→", "C1", "B1"],
          ["Bình", "C2", "→", "C2", "B2"],
        ],
      ];
      const example = document.createElement("div");
      example.className = "scroll";
      example.innerHTML =
        "<table>" +
        examples[i]
          .map(
            (row, n) =>
              "<tr>" +
              row
                .map((cell, j) => {
                  const tag = n ? "td" : "th";
                  const hue =
                    i === 3
                      ? [1, 3].includes(j)
                        ? "violet"
                        : j === 4
                          ? "gold"
                          : ""
                      : j === 0 || (i === 0 && j === 1)
                        ? "gold"
                        : cell === "L1"
                          ? "violet"
                          : "";
                  return "<" + tag + " class='" + hue + "'>" + cell + "</" + tag + ">";
                })
                .join("") +
              "</tr>",
          )
          .join("") +
        "</table>";
      $("slide").append(example);
      $("step").textContent = i + 1 + " / " + slides.length;
      $("back").disabled = i === 0;
      $("next").disabled = i === slides.length - 1;
    }
    $("back").onclick = () => {
      i--;
      show();
    };
    $("next").onclick = () => {
      i++;
      show();
    };
    show();
  }
  if (view === "norm") {
    $("exercise").onsubmit = (e) => {
      e.preventDefault();
      const ok = $("answer").selectedIndex === 2;
      $("result").textContent = ok
        ? "Chính xác! Mã lớp xác định tên lớp."
        : "Chưa đúng. Xem lại quan hệ MãSV → MãLớp → TênLớp.";
      $("result").className = ok ? "ok" : "bad";
      App.record("Chuẩn hóa 3NF", "normalization", 4, $("answer").value, ok);
      if (ok && !read("quest.norm", false) && save("quest.norm", true))
        $("result").textContent += " +150 XP chuẩn hóa.";
    };
  }
  if (view === "library") {
    const cards = [
      ["Khóa chính", "Nhận diện duy nhất từng dòng trong bảng và không nhận NULL."],
      ["Khóa ngoại", "Tham chiếu tới một khóa của bảng liên quan."],
      ["Bao đóng", "Tập các thuộc tính suy ra được từ một tập thuộc tính theo các phụ thuộc hàm."],
      ["Bản số", "Số lượng thực thể có thể tham gia một quan hệ, chẳng hạn 1–n."],
      [
        "Phép chọn",
        "Phép toán đại số quan hệ giữ lại các dòng thỏa điều kiện, tương ứng với WHERE trong SQL.",
      ],
    ];
    $("topic").innerHTML = cards.map(([t]) => "<option>" + t + "</option>").join("");
    if (new URLSearchParams(location.search).get("topic") === "4") $("topic").selectedIndex = 4;
    let side = 0,
      timer;
    const render = () => {
      const index = $("topic").selectedIndex;
      $("flash").textContent = cards[index][side];
      $("flash").dataset.face = side ? "Định nghĩa" : "Thuật ngữ";
      $("flip").textContent = side ? "Xem thuật ngữ" : "Lật thẻ";
      $("card-position").textContent = index + 1 + " / " + cards.length;
    };
    $("topic").onchange = () => {
      side = 0;
      render();
    };
    $("flip").onclick = $("flash").onclick = () => {
      side = 1 - side;
      render();
    };
    $("advance").onclick = () => {
      $("topic").selectedIndex = ($("topic").selectedIndex + 1) % cards.length;
      $("topic").onchange();
    };
    render();
    $("untimed").onchange = () => {
      $("quiz").textContent = $("untimed").checked ? "Bắt đầu luyện tập" : "Bắt đầu · 15 giây";
    };
    $("quiz").onclick = () => {
      $("untimed").disabled = true;
      const index = Math.floor(Math.random() * cards.length);
      let seconds = 15;
      $("quiz").disabled = true;
      $("result").textContent = $("untimed").checked ? "Chọn một đáp án" : "Còn 15 giây";
      $("answers").innerHTML = "<p>" + cards[index][1] + "</p>";
      function finish(message) {
        clearInterval(timer);
        $("result").textContent = message;
        $("quiz").disabled = false;
        $("untimed").disabled = false;
        $("quiz").focus({ preventScroll: true });
        $("answers").replaceChildren();
      }
      cards.forEach(([term], n) => {
        const button = document.createElement("button");
        button.textContent = term;
        button.onclick = () => finish(n === index ? "Chính xác!" : "Đáp án đúng là " + cards[index][0]);
        $("answers").append(button);
      });
      if ($("untimed").checked) return;
      timer = setInterval(() => {
        seconds--;
        $("result").textContent = "Còn " + seconds + " giây";
        if (!seconds) finish("Hết giờ · " + cards[index][0]);
      }, 1000);
    };
  }
  if (view === "er") {
    const baseTables = [
      ["SinhVien", "PK MaSV", "Họ tên", "FK MaLop"],
      ["Lop", "PK MaLop", "Tên lớp"],
      ["DangKy", "FK MaSV", "FK MaMon", "Điểm"],
      ["Mon", "PK MaMon", "Tên môn"],
    ];
    const initial = () => ({
      positions: [
        [285, 25],
        [20, 110],
        [545, 115],
        [275, 237],
      ],
      edges: [
        [1, 0, "1–n"],
        [0, 2, "1–n"],
        [3, 2, "1–n"],
      ],
    });
    let model = read("quest.erd", initial());
    let tables = model.tables || baseTables;

    App.diagram = () => ({ ...model, tables });
    $("entities").innerHTML =
      '<details><summary>Chỉnh sửa thực thể và thuộc tính</summary><p>Mỗi dòng là một bảng. Ngăn tên và các thuộc tính bằng dấu phẩy. Dùng PK, FK để đánh dấu khóa. Áp dụng sẽ đặt lại các đường nối.</p><textarea rows="6" id="definitions" aria-label="Các bảng"></textarea><button id="apply">Áp dụng bảng</button></details>';
    $("definitions").value = tables.map((t) => t.join(", ")).join("\n");
    $("apply").onclick = () => {
      const rows = $("definitions")
        .value.trim()
        .split("\n")
        .map((row) => row.split(",").map((f) => f.trim()));
      if (
        rows.length < 2 ||
        rows.length > 6 ||
        rows.some((r) => r.length < 2 || r.length > 5 || r.some((f) => !f || f.length > 24)) ||
        new Set(rows.map((r) => r[0])).size !== rows.length
      )
        return App.notice("Cần 2–6 bảng khác tên, mỗi bảng có 1–4 cột. Mỗi tên dài tối đa 24 ký tự.", true);
      if (
        save("quest.erd", {
          tables: rows,
          positions: rows.map((_, i) => [20 + 270 * (i % 3), 12 + 192 * Math.floor(i / 3)]),
          edges: [],
        })
      )
        location.reload();
    };
    const board = $("board");
    let nodes;
    function renderTables() {
      board.querySelectorAll(".entity").forEach((node) => node.remove());
      $("source").replaceChildren();
      $("target").replaceChildren();
      nodes = tables.map(([title, ...fields], i) => {
        for (const id of ["source", "target"]) $(id).add(new Option(title, i));
        const node = document.createElement("div");
        node.className = "entity";
        node.innerHTML =
          "<b>" +
          App.esc(title) +
          "　⠿</b>" +
          fields
            .map(
              (f) =>
                "<div>" +
                App.esc(f).replace(
                  /PK|FK/,
                  (k) => '<span class="' + (k === "PK" ? "gold" : "violet") + '">' + k + "</span>",
                ) +
                "</div>",
            )
            .join("");
        board.append(node);
        const handle = node.firstChild;
        handle.tabIndex = 0;
        handle.title = "Dùng phím mũi tên để di chuyển";
        handle.onkeydown = (e) => {
          const delta = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[
            e.key
          ];
          if (!delta) return;
          e.preventDefault();
          const [x, y] = model.positions[i];
          model.positions[i] = [
            Math.max(0, Math.min(800 - node.offsetWidth, x + delta[0])),
            Math.max(0, Math.min(390 - node.offsetHeight, y + delta[1])),
          ];
          draw();
        };
        handle.onpointerdown = (e) => {
          const [x, y] = model.positions[i];
          handle.setPointerCapture(e.pointerId);
          handle.onpointermove = (m) => {
            if (!handle.hasPointerCapture(m.pointerId)) return;
            model.positions[i] = [
              Math.min(
                800 - node.offsetWidth,
                Math.max(0, x + ((m.clientX - e.clientX) * 800) / board.getBoundingClientRect().width),
              ),
              Math.min(
                390 - node.offsetHeight,
                Math.max(0, y + ((m.clientY - e.clientY) * 800) / board.getBoundingClientRect().width),
              ),
            ];
            draw();
          };
        };
        return node;
      });
      $("source").value = "1";
      $("target").value = "0";
    }
    renderTables();
    App.replaceDiagram = (next) => {
      const old = new Map(tables.map(([name], i) => [name, model.positions[i]]));
      tables = next.tables;
      model = {
        tables,
        edges: next.edges,
        positions:
          next.positions ||
          tables.map(([name], i) => old.get(name) || [20 + 270 * (i % 3), 12 + 192 * Math.floor(i / 3)]),
      };
      $("definitions").value = tables.map((t) => t.join(", ")).join("\n");
      renderTables();
      draw();
    };
    function draw() {
      nodes.forEach((node, i) => {
        const [x, y] = model.positions[i];
        node.style.left = x + "px";
        node.style.top = y + "px";
      });
      board.querySelector("svg").innerHTML = model.edges
        .map(([a, b, type]) => {
          const [x, y] = model.positions[a],
            [u, v] = model.positions[b];
          const mid = (x + u) / 2 + 92,
            top = (y + v) / 2 + 55;
          return (
            '<path stroke="#8661c4" fill="none" stroke-width="2" d="M' +
            (x + 92) +
            " " +
            (y + 55) +
            "H" +
            mid +
            "V" +
            (v + 55) +
            "H" +
            (u + 92) +
            '"/><text x="' +
            (mid + 4) +
            '" y="' +
            top +
            '" fill="#7242be">' +
            type +
            "</text>"
          );
        })
        .join("");
      $("status").textContent =
        model.edges.map(([a, b, t]) => tables[a][0] + " " + t + " " + tables[b][0]).join("　·　") ||
        "Chưa có liên kết";
    }
    function edit(add) {
      const a = +$("source").value,
        b = +$("target").value;
      if (a === b) {
        $("status").textContent = "Hãy chọn hai bảng khác nhau.";
        return;
      }
      model.edges = model.edges.filter(([x, y]) => !((x === a && y === b) || (x === b && y === a)));
      if (add) model.edges.push([a, b, $("type").value]);
      draw();
    }
    $("join").onclick = () => edit(true);
    $("remove").onclick = () => edit(false);
    $("restore").onclick = () => {
      if (save("quest.erd", initial())) location.reload();
    };
    $("save").onclick = () => {
      if (save("quest.erd", App.diagram())) $("status").textContent = "Đã lưu bản vẽ.";
    };
    draw();
  }
})();
