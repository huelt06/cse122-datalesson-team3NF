(() => {
  const $ = (id) => document.getElementById(id);
  const key = App.userKey("lesson.preview.v1");
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  let index = Number.isInteger(saved.step) && saved.step >= 0 && saved.step < 5 ? saved.step : 0;
  let name = typeof saved.name === "string" ? saved.name : "";
  const visited = new Set(
    Array.isArray(saved.seen) ? saved.seen.filter((x) => Number.isInteger(x) && x >= 0 && x < 4) : [],
  );
  const units = [
    {
      title: "Loại bỏ nhóm lặp",
      goal: "Mỗi ô một giá trị",
      rule: "Mỗi ô chỉ chứa một giá trị theo miền dữ liệu của cột, không chứa danh sách hay nhóm lặp.",
      problem: "Một ô chứa nhiều giá trị",
      action: "Tạo một dòng cho mỗi môn học",
      note: "MãSV và MãMôn tạo thành khóa ghép của bảng Đăng ký.",
      tip: "Đừng lưu “SQL, ER” chung một ô. Tách từng môn của An và giữ đúng cặp SQL – 9, ER – 8.",
    },
    {
      title: "Loại bỏ phụ thuộc bộ phận",
      goal: "Phụ thuộc vào toàn bộ khóa",
      rule: "Với 2NF, bảng phải đạt 1NF và mỗi thuộc tính ngoài khóa phải phụ thuộc đầy đủ vào từng khóa ứng viên.",
      problem: "TênSV và TênMôn chỉ cần một phần khóa",
      action: "Tách thông tin mô tả khỏi điểm",
      note: "Hai khóa ngoại trong Đăng ký nối về Sinh viên và Môn học.",
      tip: "Che MãMôn đi, bạn vẫn biết 01 là An. Nhưng muốn tìm điểm của An, bạn cần biết cả mã môn.",
    },
    {
      title: "Loại bỏ phụ thuộc bắc cầu",
      goal: "Tách thông tin lớp",
      rule: "Mở rộng bảng Sinh viên với thông tin lớp. Vì MãSV → MãLớp → TênLớp, hãy tách tên lớp khỏi bảng Sinh viên.",
      problem: "Tên lớp phụ thuộc bắc cầu vào MãSV",
      action: "MãLớp xác định TênLớp",
      note: "Giữ MãLớp làm khóa ngoại trong Sinh viên.",
      tip: "Khi lớp L1 đổi tên, bạn chỉ cần sửa dòng L1 trong bảng Lớp. Không cần tìm từng sinh viên.",
    },
    {
      title: "Kiểm tra siêu khóa",
      goal: "Mọi định thức là siêu khóa",
      rule: "Xét R(A, B, C) với AB → C và C → B. BCNF yêu cầu vế trái của mọi phụ thuộc hàm không tầm thường là siêu khóa.",
      problem: "C → B nhưng C không xác định được A",
      action: "Dùng C làm cột nối",
      note: "C là khóa của R₁. Cần kiểm tra riêng ràng buộc AB → C.",
      tip: "Tính bao đóng C⁺ = {C, B}. Vì còn thiếu A nên C không là siêu khóa của R. Tách B cùng C thành R₁.",
    },
  ];
  const recorded = (field) =>
    new Set(
      Array.isArray(saved[field]) ? saved[field].filter((i) => Number.isInteger(i) && i >= 0 && i < 4) : [],
    );
  // Giữ các bước đã vượt qua thử thách ở phiên bản trước.
  const played = new Set([...recorded("played"), ...recorded("mastered")]);
  let seconds = Number.isSafeInteger(saved.seconds) ? saved.seconds : 0;
  function clock() {
    const pad = (n) => String(n).padStart(2, "0");
    $("duration").textContent =
      "Bước " + (index + 1) + "/5　•　" + pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
  }
  setInterval(() => {
    if (!document.hidden) {
      seconds++;
      clock();
    }
  }, 1000);
  window.addEventListener("pagehide", () => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (data) {
        data.seconds = Math.max(seconds, data.seconds || 0);
        localStorage.setItem(key, JSON.stringify(data));
      }
    } catch {}
  });

  let after = true;
  function save() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          step: index,
          name,
          seen: [...visited],
          quiz: { choices, submitted },
          played: [...played],
          seconds,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }
  const labels = ["1NF", "2NF", "3NF", "BCNF", "Kiểm tra"];
  const lessons = [
    [
      "Mỗi ô một giá trị",
      "Loại bỏ nhóm lặp",
      "Một ô đang chứa nhiều môn và nhiều điểm. Hãy tạo một dòng cho mỗi cặp sinh viên và môn học để lọc từng điểm chính xác.",
      "Đọc theo cặp: An học SQL được 9, học ER được 8. Khi tách, giữ đúng điểm của từng môn.",
      "Một ô có thể chứa cả SQL và ER không?",
      "Không. Với miền dữ liệu là một mã môn, mỗi ô chỉ lưu một mã.",
    ],
    [
      "Tách phụ thuộc bộ phận",
      "Loại bỏ dữ liệu lặp",
      "Khóa gồm MãSV và MãMôn, nhưng TênSV chỉ phụ thuộc MãSV, TênMôn chỉ phụ thuộc MãMôn. Tách hai nhóm này ra và giữ Điểm trong Đăng ký.",
      "Thử che một nửa khóa. Nếu vẫn tìm ra tên sinh viên, bạn đã thấy một phụ thuộc bộ phận.",
      "Vì sao Điểm ở lại bảng Đăng ký?",
      "Phải biết cả sinh viên và môn học mới xác định được điểm.",
    ],
    [
      "Tách phụ thuộc bắc cầu",
      "Đưa thông tin lớp về một nơi",
      "Mở rộng bảng Sinh viên với thông tin lớp. MãSV xác định MãLớp, còn MãLớp xác định TênLớp. Tách bảng Lớp để khi đổi tên lớp, bạn chỉ cần sửa một dòng.",
      "MãLớp trong Sinh viên là khóa ngoại. Nó trỏ đến khóa chính MãLớp trong bảng Lớp.",
      "MãLớp có bị xóa khỏi Sinh viên không?",
      "Không. MãLớp được giữ lại để nối Sinh viên với Lớp.",
    ],
    [
      "Kiểm tra siêu khóa",
      "Chuẩn Boyce–Codd",
      "Xét ví dụ mới R(A, B, C) có AB → C và C → B. C không xác định được A nên không phải siêu khóa. Tách theo C → B để đạt BCNF.",
      "Hai bảng cùng chứa C. Vì C là khóa của R₁, nối theo C sẽ khôi phục bảng gốc mà không sinh thêm dòng.",
      "Vì sao C → B vi phạm BCNF?",
      "C không phải siêu khóa của R. Sau khi tách, C là khóa của R₁(C, B).",
    ],
    [
      "10 câu trắc nghiệm",
      "Ôn lại kiến thức",
      "Chọn một đáp án mỗi câu. Mỗi câu đúng được 1 điểm. Xem gợi ý không bị trừ điểm.",
      "Tìm khóa trước, rồi xét thuộc tính nào phụ thuộc vào một phần khóa hoặc phụ thuộc qua thuộc tính khác.",
    ],
  ];
  const students = ["MãSV", "TênSV", "MãLớp", "TênLớp"],
    courses = ["MãMôn", "TênMôn"];
  const col = (h) =>
    h === "MãSV"
      ? "sand"
      : ["MãSV", "TênSV", "A"].includes(h)
        ? "sky"
        : ["MãMôn", "TênMôn", "B"].includes(h)
          ? "mint"
          : ["MãLớp", "TênLớp"].includes(h)
            ? "sand"
            : "lilac";
  const table = (title, headers, rows, pk = [], fk = [], bad = []) => ({ title, headers, rows, pk, fk, bad });
  const examples = [
    [
      table(
        "Đăng ký · dữ liệu gộp",
        ["MãSV", "TênSV", "MãMôn", "TênMôn", "Điểm"],
        [
          ["01", "An", "SQL, ER", "Truy vấn, Sơ đồ", "9, 8"],
          ["02", "Bình", "SQL", "Truy vấn", "7"],
        ],
        [0],
        [],
        ["0-2", "0-3", "0-4"],
      ),
      [
        table(
          "Đăng ký · 1NF",
          ["MãSV", "TênSV", "MãMôn", "TênMôn", "Điểm"],
          [
            ["01", "An", "SQL", "Truy vấn", "9"],
            ["01", "An", "ER", "Sơ đồ", "8"],
            ["02", "Bình", "SQL", "Truy vấn", "7"],
          ],
          [0, 2],
        ),
      ],
      "Một ô chứa nhiều giá trị",
      "Tách thành từng dòng",
    ],
    [
      table(
        "Đăng ký · 1NF",
        ["MãSV", "MãMôn", "TênSV", "TênMôn", "Điểm"],
        [
          ["01", "SQL", "An", "Truy vấn", "9"],
          ["01", "ER", "An", "Sơ đồ", "8"],
          ["02", "SQL", "Bình", "Truy vấn", "7"],
        ],
        [0, 1],
        [],
        ["1-2", "2-3"],
      ),
      [
        table(
          "Sinh viên",
          students.slice(0, 2),
          [
            ["01", "An"],
            ["02", "Bình"],
          ],
          [0],
        ),
        table(
          "Đăng ký",
          ["MãSV", "MãMôn", "Điểm"],
          [
            ["01", "SQL", "9"],
            ["01", "ER", "8"],
            ["02", "SQL", "7"],
          ],
          [0, 1],
          [0, 1],
        ),
        table(
          "Môn học",
          courses,
          [
            ["SQL", "Truy vấn"],
            ["ER", "Sơ đồ"],
          ],
          [0],
        ),
      ],
      "Tên sinh viên và tên môn bị lặp",
      "Tách thành 3 bảng",
    ],
    [
      table(
        "Sinh viên · 2NF",
        students,
        [
          ["01", "An", "L1", "CNTT1"],
          ["02", "Bình", "L1", "CNTT1"],
          ["03", "Hà", "L2", "CNTT2"],
        ],
        [0],
        [],
        ["1-3"],
      ),
      [
        table(
          "Sinh viên",
          students.slice(0, 3),
          [
            ["01", "An", "L1"],
            ["02", "Bình", "L1"],
            ["03", "Hà", "L2"],
          ],
          [0],
          [2],
        ),
        table(
          "Lớp",
          students.slice(2),
          [
            ["L1", "CNTT1"],
            ["L2", "CNTT2"],
          ],
          [0],
        ),
      ],
      "Tên lớp bị lặp theo sinh viên",
      "MãLớp → TênLớp",
    ],
    [
      table(
        "R (A, B, C)",
        ["A", "B", "C"],
        [
          ["A1", "B1", "C1"],
          ["A2", "B1", "C1"],
          ["A3", "B2", "C2"],
        ],
        [0, 1],
        [],
        ["1-1"],
      ),
      [
        table(
          "R₂ (A, C)",
          ["A", "C"],
          [
            ["A1", "C1"],
            ["A2", "C1"],
            ["A3", "C2"],
          ],
          [0, 1],
          [1],
        ),
        table(
          "R₁ (C, B)",
          ["C", "B"],
          [
            ["C1", "B1"],
            ["C2", "B2"],
          ],
          [0],
        ),
      ],
      "C → B nhưng C không phải siêu khóa",
      "Tách theo C → B",
    ],
  ];
  // Dữ liệu minh họa tĩnh của đề bài, dùng chung khi làm bài và xem lại.
  function sampleTable(title, headers, rows, note, keys = [], topic) {
    const keyIcon = `<svg width="15" height="15" viewBox="0 0 20 20" role="img" aria-label="Thành phần khóa chính"
        fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <circle cx="5" cy="10" r="3.5"/><path d="M9 10h9m-2 0v4m-4-4v2"/></svg>`;
    const content = `<table aria-label="${title}">
      <thead><tr>${headers.map((h, i) => `<th scope="col">${keys.includes(i) ? keyIcon : ""}${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`;
    return { title, content, note, topic };
  }

  function dependencyMap(title, paths, note) {
    const arrow = `<svg viewBox="0 0 48 16" role="img" aria-label="xác định" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 8h43m-7-6 7 6-7 6"/></svg>`;
    const content = paths.map(path => `<div class="dependency-path">
      ${path.map(([code, value]) => `<div><b>${code}</b>${value ? `<span>${value}</span>` : ""}</div>`).join(arrow)}
    </div>`).join("");
    return { title, content, note };
  }

  const questions = [
    [
      "Trong bảng đăng ký, ô MãMôn của An chứa “SQL, ER”. Vì sao ô này vi phạm 1NF?",
      ["Mã môn phải là số", "Một ô chứa hai mã môn độc lập", "Hai môn có cùng sinh viên"],
      1, 0, "Mỗi mã môn đại diện cho một môn riêng.",
      "Mỗi ô MãMôn cần chứa một mã duy nhất. Viết hai mã cách nhau bằng dấu phẩy vẫn là lưu một danh sách.",
      sampleTable("Đăng ký", ["MãSV", "TênSV", "MãMôn"], [
        ["01", "An", "<mark>SQL, ER</mark>"],
        ["02", "Bình", "SQL"]
      ], "So sánh ô MãMôn của An với ô cùng cột của Bình.")
    ],
    [
      "An học SQL được 9 điểm và ER được 8 điểm. Cách lưu nào đạt 1NF và giữ đúng điểm từng môn?",
      ["Một dòng chứa cả hai môn và hai điểm", "Hai dòng SQL – 8 và ER – 9", "Hai dòng SQL – 9 và ER – 8"],
      2, 0, "Đối chiếu từng cặp môn và điểm trước khi tách.",
      "Mỗi dòng biểu diễn một lượt đăng ký. Hai dòng phải giữ nguyên cặp SQL – 9 và ER – 8 của An.",
      sampleTable("Phiếu điểm của An", ["MãSV", "MãMôn", "Điểm"], [
        ["01", "<em>SQL</em>, <em>ER</em>", "<em>9</em>, <em>8</em>"]
      ], "Mã môn và điểm trong phiếu gốc được ghi theo cùng thứ tự.")
    ],
    [
      "Mỗi sinh viên chỉ đăng ký một môn cụ thể tối đa một lần. Nhiều sinh viên có thể học cùng môn. Khóa nào phân biệt từng lượt đăng ký?",
      ["(MãSV, MãMôn)", "MãSV", "MãMôn"],
      0, 1, "Một sinh viên có thể đăng ký nhiều môn.",
      "MãSV lặp giữa các môn, còn MãMôn lặp giữa các sinh viên. Kết hợp cả hai sẽ xác định duy nhất từng lượt đăng ký.",
      sampleTable("Lượt đăng ký", ["MãSV", "MãMôn", "Điểm"], [
        ["<em>01</em>", "<em>SQL</em>", "9"],
        ["<em>01</em>", "ER", "8"],
        ["02", "<em>SQL</em>", "7"]
      ], "Các ô có màu đánh dấu những mã xuất hiện nhiều lần trong cùng cột.")
    ],
    [
      "Bảng đạt 1NF, có khóa ứng viên duy nhất (MãSV, MãMôn). TênMôn chỉ phụ thuộc MãMôn. Dạng chuẩn tiếp theo nào chưa đạt?",
      ["3NF nhưng đã đạt 2NF", "2NF", "BCNF nhưng đã đạt 3NF"],
      1, 1, "So sánh MãMôn với toàn bộ khóa ghép.",
      "TênMôn là thuộc tính ngoài khóa và chỉ cần một phần khóa để xác định. Phụ thuộc bộ phận này vi phạm 2NF.",
      sampleTable("Đăng ký", ["MãSV", "MãMôn", "TênMôn"], [
        ["01", "<em>SQL</em>", "<em>Truy vấn</em>"],
        ["02", "<em>SQL</em>", "<em>Truy vấn</em>"],
        ["01", "ER", "Sơ đồ"]
      ], "Hai sinh viên khác nhau cùng đăng ký môn SQL.", [0, 1], "Khóa ghép")
    ],
    [
      "Điểm phụ thuộc vào cả MãSV và MãMôn. Sau khi tách bảng để đạt 2NF, nên lưu Điểm ở đâu?",
      ["Sinh viên", "Môn học", "Đăng ký"],
      2, 1, "Cùng một môn, hai sinh viên có thể nhận điểm khác nhau.",
      "Điểm mô tả kết quả của một sinh viên ở một môn cụ thể. Bảng Đăng ký chứa cả hai mã cần thiết.",
      sampleTable("Bảng điểm", ["Sinh viên", "SQL", "ER"], [
        ["An", "<em>9</em>", "8"],
        ["Bình", "<em>7</em>", "9"]
      ], "Đọc theo hàng để so sánh các môn, theo cột để so sánh sinh viên.")
    ],
    [
      "Cho MãSV → MãLớp và MãLớp → TênLớp. MãSV xác định TênLớp qua kiểu phụ thuộc nào?",
      ["Bắc cầu", "Bộ phận của khóa ghép", "Đa trị độc lập"],
      0, 2, "Tìm thuộc tính trung gian giữa MãSV và TênLớp.",
      "Từ MãSV ta tìm được MãLớp, rồi từ MãLớp tìm được TênLớp. Đó là phụ thuộc bắc cầu qua MãLớp.",
      dependencyMap("Hồ sơ sinh viên", [
        [["MãSV", "01"], ["MãLớp", "L1"], ["TênLớp", "CNTT1"]]
      ], "Mỗi mũi tên biểu diễn một phụ thuộc hàm.")
    ],
    [
      "Mỗi lớp có nhiều sinh viên và MãLớp xác định TênLớp. Làm sao để khi đổi tên lớp chỉ cần sửa một dòng?",
      ["Lưu TênLớp trong từng dòng sinh viên", "Tạo Lớp(MãLớp, TênLớp) và giữ MãLớp ở Sinh viên", "Xóa MãLớp và TênLớp khỏi cả hai bảng"],
      1, 2, "Tách thông tin mô tả lớp nhưng vẫn giữ liên kết với sinh viên.",
      "Tên lớp được lưu một lần theo MãLớp. Khóa ngoại MãLớp trong bảng Sinh viên cho phép nối lại thông tin lớp.",
      sampleTable("Sinh viên", ["MãSV", "MãLớp", "TênLớp"], [
        ["01", "L1", "<mark>CNTT1</mark>"],
        ["02", "L1", "<mark>CNTT1</mark>"],
        ["03", "L2", "CNTT2"]
      ], "Lớp L1 đổi tên từ CNTT1 thành KTPM1. Những ô nào cần cập nhật?", [0])
    ],
    [
      "Trong một quan hệ đạt BCNF, với mọi phụ thuộc hàm không tầm thường X → Y, X phải là gì?",
      ["Một thuộc tính đơn", "Một khóa ngoại", "Một siêu khóa"],
      2, 3, "X phải xác định được toàn bộ thuộc tính của quan hệ.",
      "BCNF yêu cầu vế trái của mỗi phụ thuộc hàm không tầm thường là siêu khóa. Siêu khóa không nhất thiết tối thiểu.",
      dependencyMap("Quan hệ R(X, Y, Z)", [
        [["X", "Vế trái"], ["Y", "Vế phải"]]
      ], "R còn có thuộc tính Z. Hãy xét vai trò của X trong toàn bộ R.")
    ],
    [
      "R(A, B, C) chỉ có các phụ thuộc AB → C và C → B. Vì sao C → B vi phạm BCNF?",
      ["C không xác định được A", "B nằm trong khóa AB", "C chỉ có một thuộc tính"],
      0, 3, "Bắt đầu với C, áp dụng các phụ thuộc và xem còn thiếu thuộc tính nào.",
      "Bao đóng của C chỉ gồm C và B. Không suy ra được A nên C không phải siêu khóa của R.",
      dependencyMap("Quan hệ R(A, B, C)", [
        [["A, B", ""], ["C", ""]],
        [["C", ""], ["B", ""]]
      ], "Hai phụ thuộc hàm đã cho. Thử lần theo mũi tên bắt đầu từ C.")
    ],
    [
      "Với R(A, B, C) có AB → C và C → B, phép tách nào theo C → B cho phép nối lại không mất dữ liệu?",
      ["R₁(A, B) và R₂(B, C)", "R₁(C, B) và R₂(A, C)", "R₁(A) và R₂(B, C)"],
      1, 3, "Thuộc tính chung phải xác định được toàn bộ một trong hai bảng.",
      "Hai bảng cùng chứa C. Vì C → B nên C xác định toàn bộ R₁(C, B), bảo đảm phép nối không sinh thêm bộ giả.",
      sampleTable("Quan hệ R", ["A", "B", "C"], [
        ["a₁", "b₁", "<em>c₁</em>"],
        ["a₂", "b₁", "<em>c₁</em>"],
        ["a₃", "b₁", "c₂"]
      ], "Sau khi nối hai bảng, kết quả phải có đúng ba dòng ban đầu.")
    ]
  ];
  const choices = questions.map(([, options], i) => {
    const value = saved.quiz?.choices?.[i];
    return Number.isInteger(value) && value >= 0 && value < options.length ? value : null;
  });
  const answered = () => choices.filter(v => v !== null).length;
  let submitted = saved.quiz?.submitted === true && answered() === questions.length;
  const correct = i => choices[i] === questions[i][2];
  const score = () => submitted ? questions.filter((_, i) => correct(i)).length : 0;
  const perfect = () => score() === questions.length;
  function grid(t, i) {
    const tone = i < 0 ? "neutral" : index === 1 ? ["sky", "lilac", "mint"][i] : ["sky", "mint"][i];
    return (
      '<div class="relation ' +
      tone +
      '"><table><caption>' +
      t.title +
      "</caption><thead><tr>" +
      t.headers
        .map(
          (h, c) =>
            '<th scope="col" class="' +
            col(h) +
            '">' +
            h +
            "<div>" +
            (t.pk.includes(c) ? '<b class="pk">PK</b>' : "") +
            (t.fk.includes(c) ? '<b class="fk">FK</b>' : "") +
            "</div></th>",
        )
        .join("") +
      "</tr></thead><tbody>" +
      t.rows
        .map(
          (row, r) =>
            "<tr>" +
            row
              .map(
                (v, c) =>
                  '<td class="' +
                  col(t.headers[c]) +
                  (t.bad.includes(r + "-" + c) ? " issue" : "") +
                  '">' +
                  v +
                  "</td>",
              )
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table></div>"
    );
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function renderSource(t, u) {
    const titles = ["ĐĂNG_KÝ_GỘP", "ĐĂNG_KÝ_1NF", "SINH_VIÊN_2NF", "R (A, B, C)"];
    return (
      '<div class="origin block"><div class="sheet"><div class="sheet-head"><h3>' +
      titles[index] +
      '</h3><span class="status">⚠ ' +
      u.problem +
      "</span></div>" +
      grid(t, -1) +
      "</div></div>"
    );
  }
  function diagram(animate) {
    const [source, parts] = examples[index],
      u = units[index];
    $("before").setAttribute("aria-pressed", String(!after));
    $("after").setAttribute("aria-pressed", String(after));
    $("canvas").className = "lesson-" + index;
    const flow = '<div class="process"><div class="processor">' + u.action + "</div></div>";
    const result =
      '<div class="result block"><div class="sheet"><div class="sheet-head"><h3>' +
      (index === 0 ? "ĐĂNG_KÝ_1NF" : "Sau khi tách") +
      '</h3><span class="status">✓ Đạt ' +
      labels[index] +
      '</span></div><div class="parts">' +
      parts.map(grid).join("") +
      "</div></div></div>";
    $("canvas").innerHTML =
      '<div id="diagram">' +
      renderSource(source, u) +
      (after
        ? flow + result + '<svg id="links" aria-hidden="true"></svg>'
        : '<div class="diagnosis"><strong>Vì sao cần tách?</strong><p>' +
          lessons[index][2] +
          '</p><button id="reveal">Xem cách tách →</button></div>') +
      "</div>";
    sceneObserver.disconnect();
    sceneObserver.observe($("canvas"));
    document.querySelectorAll("#diagram .sheet").forEach((el) => sceneObserver.observe(el));
    if (!after) $("reveal").onclick = () => compare(true);
    $("remember").innerHTML = "<b>Ghi nhớ</b> " + u.note;
    draw();
    if (animate && !reduced.matches)
      $("diagram").animate([{ opacity: 0.4, transform: "translateY(5px)" }, {}], { duration: 270 });
  }
  function draw() {
    const scene = $("diagram");
    if (!scene || !after) return;
    const svg = $("links"),
      box = scene.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    const bounds = (el) => {
      const b = el.getBoundingClientRect();
      return {
        x: b.left - box.left + b.width / 2,
        y: b.top - box.top,
        bottom: b.bottom - box.top,
        left: b.left - box.left,
        right: b.right - box.left,
        height: b.height,
      };
    };
    const src = bounds(scene.querySelector(".origin .sheet")),
      node = bounds(scene.querySelector(".processor"));
    let html = "";
    function path(d, tone, thin = false) {
      const id = "flow" + svgId++;
      html +=
        '<defs><linearGradient id="' +
        id +
        '" x1="0%" x2="100%" y1="0%" y2="80%"><stop stop-color="var(--' +
        tone +
        'A)"/><stop offset="1" stop-color="var(--' +
        tone +
        'B)"/></linearGradient><marker id="' +
        id +
        'end" markerWidth="4" markerHeight="4" refX="3.5" refY="2" orient="auto"><path d="M0 0L4 2L0 4L1 2Z" fill="var(--' +
        tone +
        'B)"/></marker></defs><g class="' +
        (thin ? "key-line" : "pipe") +
        '" style="--light:var(--' +
        tone +
        'B)"><path d="' +
        d +
        '" stroke="url(#' +
        id +
        ')" marker-end="url(#' +
        id +
        'end)"/><path class="pulse" d="' +
        d +
        '"/></g>';
    }
    let svgId = 0;
    path("M" + src.x + " " + src.bottom + " L" + (node.x + 0.05) + " " + (node.y - 2), "main");
    const parts = [...scene.querySelectorAll(".parts .relation")];
    if (index === 0) {
      const sheet = bounds(scene.querySelector(".result .sheet"));
      path("M" + node.x + " " + node.bottom + " L" + (node.x + 0.05) + " " + (sheet.y - 3), "main");
    } else {
      const sheet = bounds(scene.querySelector(".result .sheet"));
      parts.forEach((el, i) => {
        const x = bounds(el).x,
          mid = (node.bottom + sheet.y) / 2;
        path(
          "M" +
            node.x +
            " " +
            node.bottom +
            " C" +
            node.x +
            " " +
            mid +
            " " +
            x +
            " " +
            mid +
            " " +
            (x + 0.05) +
            " " +
            (sheet.y - 3),
          i === 0 ? "left" : i === parts.length - 1 ? "right" : "main",
        );
      });
      scene.querySelectorAll(".parts .fk").forEach((fk) => {
        const th = fk.closest("th"),
          pk = [...scene.querySelectorAll(".parts .pk")].find(
            (p) =>
              !fk.closest(".relation").contains(p) && p.closest("th").firstChild.data === th.firstChild.data,
          );
        if (!pk) return;
        const x = bounds(th).x,
          x2 = bounds(pk.closest("th")).x,
          y = bounds(fk.closest(".relation")).bottom,
          y2 = bounds(pk.closest(".relation")).bottom + 2;
        path(
          "M" +
            x +
            " " +
            y +
            " C" +
            x +
            " " +
            (sheet.bottom - 1) +
            " " +
            x2 +
            " " +
            (sheet.bottom - 1) +
            " " +
            x2 +
            " " +
            y2,
          "left",
          true,
        );
      });
    }
    svg.innerHTML = html;
  }
  let animations = [],
    paused = false;
  function stop() {
    $("canvas").classList.remove("frozen");
    animations.forEach((a) => a.cancel());
    animations = [];
    paused = false;
    $("play").textContent = "▶ Phát mô phỏng";
  }
  function completeDemo() {
    played.add(index);
    save();
    navigation();
  }
  function run() {
    stop();
    after = true;
    navigation();
    diagram(false);
    if (reduced.matches) {
      completeDemo();
      $("play").textContent = "✓ Đã mô phỏng";
      return;
    }
    const animate = (selector, frames, delay, duration) => {
      document.querySelectorAll("#diagram " + selector).forEach((el) => {
        const a = el.animate(frames, { delay, duration, fill: "both", easing: "ease-in-out" });
        a.playbackRate = Number($("rate").value);
        animations.push(a);
      });
    };
    const reveal = [
      { opacity: 0, transform: "translateY(-9px)" },
      { opacity: 1, transform: "none" },
    ];
    animate(".issue", [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], 0, 700);
    animate(".processor", reveal, 520, 520);
    animate(".pipe", [{ opacity: 0 }, { opacity: 1 }], 620, 680);
    animate(".result .sheet", [{ opacity: 0 }, { opacity: 1 }], 1300, 480);
    animate(".parts tbody tr:nth-child(1)", reveal, 1740, 490);
    animate(".parts tbody tr:nth-child(2)", reveal, 2180, 490);
    animate(".parts tbody tr:nth-child(3)", reveal, 2540, 390);
    animate(".key-line", reveal, 2780, 440);
    $("play").textContent = "Ⅱ Tạm dừng";
    const sequence = animations;
    Promise.all(sequence.map((a) => a.finished))
      .then(() => {
        if (animations === sequence) {
          stop();
          completeDemo();
        }
      })
      .catch(() => {});
  }
  $("play").onclick = () => {
    if (!animations.length) return run();
    paused = !paused;
    $("canvas").classList.toggle("frozen", paused);
    animations.forEach((a) => (paused ? a.pause() : a.play()));
    $("play").textContent = paused ? "▶ Tiếp tục phát" : "Ⅱ Tạm dừng";
  };
  $("replay").onclick = run;
  $("rate").onchange = () => {
    animations.forEach((a) => a.updatePlaybackRate(Number($("rate").value)));
    $("canvas").style.setProperty("--speed", 1 / Number($("rate").value) + "s");
  };
  const expandLab = $("expand-lab");
  const lab = expandLab.closest(".lab");
  function syncLabView() {
    const expanded = document.fullscreenElement === lab || lab.classList.contains("fill-window");
    lab.classList.toggle("expanded", expanded);
    expandLab.setAttribute("aria-pressed", String(expanded));
    expandLab.title = expanded ? "Thoát toàn màn hình (Esc)" : "Phóng to mô phỏng toàn màn hình";
    expandLab.setAttribute("aria-label", expandLab.title);
    expandLab.focus({ preventScroll: true });
  }
  document.addEventListener("fullscreenchange", syncLabView);
  expandLab.onclick = async () => {
    if (document.fullscreenElement === lab) return document.exitFullscreen();
    if (!lab.classList.contains("fill-window") && document.fullscreenEnabled) {
      try {
        await lab.requestFullscreen();
        return;
      } catch {
        // Một số trình duyệt chỉ cho phép mở rộng trong cửa sổ hiện tại.
      }
    }
    lab.classList.toggle("fill-window");
    syncLabView();
  };
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lab.classList.contains("expanded")) {
      expandLab.click();
    }
  });
  $("zoom").onchange = () => {
    zoomScene();
  };
  function compare(value) {
    stop();
    after = value;
    navigation();
    diagram(true);
  }
  $("before").onclick = () => compare(false);
  $("after").onclick = () => compare(true);
  const sceneObserver = new ResizeObserver(draw);
  sceneObserver.observe($("canvas"));
  const toggle = $("toc-toggle");
  const tocKey = App.userKey("lesson.tocCompact");
  function setCompact(compact) {
    $("main-content").classList.toggle("toc-mini", compact);
    toggle.setAttribute("aria-expanded", String(!compact));
    toggle.title = compact ? "Mở rộng mục lục" : "Thu gọn mục lục";
    toggle.setAttribute("aria-label", toggle.title);
  }
  try {
    setCompact(localStorage.getItem(tocKey) === "1");
  } catch {
    setCompact(false);
  }
  toggle.onclick = () => {
    const compact = toggle.getAttribute("aria-expanded") === "true";
    $("main-content").classList.add("toc-animated");
    setCompact(compact);
    try {
      localStorage.setItem(tocKey, compact ? "1" : "0");
    } catch {
      /* Vẫn dùng được khi trình duyệt chặn lưu. */
    }
  };
  new ResizeObserver(() => {
    if (index !== 4 && Number($("zoom").value) !== 1) zoomScene();
  }).observe($("viewport"));
  window.addEventListener("resize", () => {
    if (index !== 4) zoomScene();
  });
  document.fonts.ready.then(draw);
  function burst(btn) {
    if (reduced.matches) return;
    const box = btn.getBoundingClientRect();
    for (let i = 0; i < 30; i++) {
      const piece = document.createElement("i");
      piece.className = "spark";
      piece.style.cssText =
        "left:" +
        (box.left + box.width / 2) +
        "px;top:" +
        (box.top + box.height / 2) +
        "px;background:" +
        ["#3686ff", "#ffbb30", "#9d67ff", "#22bf91"][i % 4];
      document.body.append(piece);
      const x = (Math.random() - 0.5) * Math.min(innerWidth * 0.8, 420);
      piece.animate(
        [
          { transform: "translate(0,0)" },
          {
            transform: "translate(" + x * 0.65 + "px,-" + (40 + Math.random() * 100) + "px) rotate(200deg)",
            offset: 0.4,
          },
          { transform: "translate(" + x + "px,80px) rotate(540deg)", opacity: 0 },
        ],
        { duration: 900 + Math.random() * 350, easing: "ease-out" },
      ).onfinish = () => piece.remove();
    }
  }
  const quizBar = document.createElement("nav");
  quizBar.id = "quiz-bar";
  quizBar.setAttribute("aria-label", "Danh sách câu hỏi");
  $("viewport").before(quizBar);

  function jumpTo(i) {
    const card = $("item-" + i);
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: "start" });
  }

  function updateQuiz() {
    [...quizBar.querySelectorAll("button")].forEach((button, i) => {
      const status = submitted ? (correct(i) ? "Đúng" : "Sai") : choices[i] === null ? "Chưa chọn" : "Đã chọn";
      button.className = submitted ? (correct(i) ? "correct" : "wrong") : choices[i] === null ? "" : "picked";
      button.title = "Câu " + (i + 1) + " · " + status;
      button.setAttribute("aria-label", button.title);
    });
    $("quiz-count").textContent = submitted ? score() + "/10 điểm" : "Đã chọn " + answered() + "/10";
    navigation();
  }

  function quiz() {
    quizBar.innerHTML = '<strong id="quiz-count" aria-live="polite"></strong>' +
      questions.map((_, i) => `<button type="button">${i + 1}</button>`).join("");
    quizBar.querySelectorAll("button").forEach((b, i) => b.onclick = () => jumpTo(i));
    $("summary").textContent = submitted
      ? "Chọn số câu để xem lại đáp án và lời giải. Màu xanh là câu đúng, màu cam là câu sai."
      : lessons[4][2];
    $("canvas").innerHTML = `
      ${submitted ? `<section id="quiz-result" tabindex="-1">
        <div><h3>Kết quả · ${score()}/10 điểm</h3>
        <p>${score()} câu đúng · ${questions.length - score()} câu sai</p></div>
        ${perfect() ? "" : '<button id="first-error">Xem câu sai đầu tiên</button>'}
        <button id="retry-quiz">Làm lại</button>
      </section>` : ""}
      ${questions.map(([q, options, answer, stage, hint, why, illustration], i) => `
        <article class="question" id="item-${i}" tabindex="-1" aria-labelledby="q-${i}">
          <small>CÂU ${i + 1} / 10 · ${submitted ? labels[stage] : illustration.topic || labels[stage]}</small>
          <h3 id="q-${i}">${q}</h3>
          <figure class="quiz-figure">
            <figcaption>${illustration.title}<span>Minh họa · ${illustration.topic || labels[stage]}</span></figcaption>
            ${illustration.content}
            <p>${illustration.note}</p>
          </figure>
          <div class="quiz-options" role="radiogroup" aria-labelledby="q-${i}">
            ${options.map((option, j) => {
              const selected = choices[i] === j;
              const state = !submitted ? "" : j === answer ? "correct" : selected ? "wrong" : "";
              return `<label class="${state}">
                <input type="radio" name="q${i}" value="${j}" ${selected ? "checked" : ""} ${submitted ? "disabled" : ""}>
                <span>${"ABC"[j]}. ${option}</span>
                ${state ? `<b>${selected ? "Bạn chọn" : "Đáp án đúng"}</b>` : ""}
              </label>`;
            }).join("")}
          </div>
          ${submitted ? `<div class="solution">
            <strong>${correct(i) ? "✓ Chính xác" : "✗ Chưa đúng"} · Đáp án ${"ABC"[answer]}</strong>
            <p>${why}</p>
            <button class="review">Ôn lại ${labels[stage]} →</button>
          </div>` : `<details><summary>Gợi ý</summary><p>${hint}</p></details>`}
        </article>`).join("")}
      <div id="finish"></div>`;
    $("canvas").querySelectorAll(".question").forEach((card, i) => {
      if (submitted) card.querySelector(".review").onclick = () => go(questions[i][3]);
      else card.onchange = e => {
        choices[i] = Number(e.target.value);
        save();
        updateQuiz();
      };
    });
    if ($("first-error")) $("first-error").onclick = () => jumpTo(questions.findIndex((_, i) => !correct(i)));
    if (submitted) $("retry-quiz").onclick = () => {
      if (!confirm("Làm lại cả 10 câu? Kết quả hiện tại sẽ được thay thế.")) return;
      choices.fill(null);
      submitted = false;
      save();
      quiz();
      window.scrollTo(0, 0);
    };
    updateQuiz();
    finish();
    $("viewport").scrollTop = 0;
  }

  function submitQuiz() {
    submitted = true;
    save();
    quiz();
    $("quiz-result").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (perfect()) burst($("quiz-result"));
  }
  function finish() {
    if (index !== 4 || !perfect()) return;
    const missing = lessons.findIndex((_, i) => i < 4 && !visited.has(i));
    $("finish").innerHTML =
      "<h3>✓ Chính xác cả 10 câu!</h3><p>Lưu tiến độ, thực hành SQL và nhận giấy xác nhận tự học sau khi xem đủ 4 bước.</p>" +
      (name
        ? '<a class="primary btn" href="../student/student-sql-playground.html">Thực hành SQL →</a>'
        : '<button class="primary" id="register">Đăng ký miễn phí để tiếp tục học →</button>') +
      (missing >= 0
        ? '<button id="missing">Xem tiếp ' + labels[missing] + " →</button>"
        : name
          ? '<button id="proof">Giấy xác nhận</button>'
          : "");
    const pending = units.findIndex((_, i) => !played.has(i));
    if (pending >= 0 && missing < 0) {
      const review = document.createElement("button");
      review.className = "review";
      review.textContent = "Ôn tiếp " + labels[pending] + " · " + "Phát mô phỏng";
      review.onclick = () => go(pending);
      $("finish").append(review);
    }
    if ($("register")) $("register").onclick = join;
    if ($("missing")) $("missing").onclick = () => go(missing);
    if ($("proof"))
      $("proof").onclick = () => {
        $("certificate").querySelector("h3").textContent = name;
        $("certificate").showModal();
      };
  }
  function join() {
    if (name) location.href = "../student/student-dashboard.html";
    else $("join").showModal();
  }
  function account() {
    $("enroll").textContent = name ? "Góc học tập" : "Đăng ký học tiếp →";
  }
  $("profile").onsubmit = (e) => {
    e.preventDefault();
    name = e.target.elements.nickname.value.trim();
    if (!name) return;
    if (!save()) {
      name = "";
      e.target.querySelector("p").textContent = "Không lưu được hồ sơ. Hãy kiểm tra quyền lưu trữ.";
      return;
    }
    $("join").close();
    account();
    finish();
    navigation();
    if (index !== 4 || !submitted) location.href = "../student/student-dashboard.html";
  };
  $("print").onclick = () => window.print();
  $("account").innerHTML =
    '<button id="books">Bài giảng</button><span class="trial">Chế độ học thử</span><button id="enroll" class="primary"></button>';
  $("enroll").onclick = join;
  account();
  $("more").append(document.querySelector("main > .panel"));
  $("browse").onclick = $("books").onclick = $("readings").onclick = () => $("more").showModal();
  document.querySelectorAll(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("steps").innerHTML = labels
    .map(
      (label, i) =>
        '<button data-step="' +
        i +
        '"><i></i><span><b>' +
        label +
        "</b><small>" +
        lessons[i][0] +
        "</small></span>" +
        (i < 4 ? '<em class="points"></em>' : "") +
        "</button>",
    )
    .join("");
  function zoomScene() {
    const zoom = Number($("zoom").value) / 100;
    $("canvas").style.zoom = zoom;
    $("canvas").style.width = zoom !== 1 ? $("viewport").clientWidth + "px" : "100%";
    draw();
  }
  function rewards() {
    const total = played.size * 25;
    const percent = played.size * 20 + score() * 2;
    $("ring").textContent = percent + "%";
    $("compact-xp").textContent = total + " XP · " + percent + "%";
    $("ring").style.setProperty("--pct", percent + "%");
    $("ring").title = "Hoàn thành " + percent + "% · 4 mô phỏng và 10 câu cuối bài";
    $("goal").textContent = index === 4 ? "Mục tiêu · Đúng 10/10 câu" : "Mục tiêu · " + units[index].goal;
    $("xp").textContent = total + " / 100 XP · Bài mẫu";
    $("crumb").textContent = index === 4 ? labels[index] : "Chuẩn hóa " + labels[index];
    clock();
    document.querySelectorAll("#steps button").forEach((b, i) => {
      if (i === 4) return;
      b.querySelector(".points").textContent = played.has(i) ? "✓ 25 XP" : "+25 XP";
      b.querySelector(".points").title = "Hoàn tất mô phỏng để nhận 25 XP";
    });
    $("dots").innerHTML = labels
      .map(
        (n, i) =>
          '<button class="' +
          (i === index ? "here" : i < 4 && played.has(i) ? "earned" : "") +
          '">' +
          n +
          "</button>",
      )
      .join("");
    [...$("dots").children].forEach((b, i) => (b.onclick = () => go(i)));
  }
  function navigation() {
    rewards();
    [...$("steps").children].forEach((btn, i) => {
      const done = i === 4 ? perfect() : played.has(i);
      const state = index === i ? "current" : done ? "done" : "";
      btn.className = state;

      btn.title = labels[i] + " · " + lessons[i][0] + (done ? " · Đã hoàn thành" : "");
      btn.setAttribute("aria-label", btn.title);
      btn.querySelector("i").textContent = done ? "✓" : i + 1;
      if (i === index) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
      btn.onclick = () => go(i);
    });
    $("step").dataset.count = index + 1 + "/5";
    $("step").textContent =
      "Bước " +
      (index + 1) +
      "/5 · " +
      (index === 4 ? (submitted ? score() + "/10 điểm" : answered() + "/10 câu đã chọn") : labels[index] + " · " + lessons[index][0]);
    $("back").disabled = index === 0 && !after;
    $("back").textContent = index === 0 ? "← Quay lại: Nhóm lặp" : "← Quay lại: " + labels[index - 1];
    $("next").disabled = false;
    $("next").textContent =
      index === 4 ? (submitted ? (name ? "Học tiếp →" : "Đăng ký →") : "Nộp bài") : "Tiếp tục: " + labels[index + 1] + " →";
  }
  function go(i, initial = false) {
    if (i < 0 || i > 4) return;
    stop();
    index = i;
    after = true;
    if (i < 4) visited.add(i);
    save();
    navigation();
    const [title, , body, tip] = lessons[i];
    $("stage-title").textContent = i === 4 ? title : labels[i] + " · " + units[i].title;
    $("summary").textContent = i === 4 ? body : units[i].rule;
    $("tools").hidden = $("remember").hidden = i === 4;
    if (i === 4) {
      $("canvas").style.zoom = 1;
      $("canvas").style.width = "100%";
    } else zoomScene();
    $("canvas").className = "";
    $("viewport").scrollLeft = 0;
    document.querySelector(".switcher").hidden = i === 4;
    $("tip").textContent = i === 4 ? tip : units[i].tip;
    $("advice").hidePopover();
    quizBar.hidden = i !== 4;
    $("viewport").scrollTop = 0;
    if (i === 4) quiz();
    else diagram(!initial);
    const active = $("steps").children[i];
    $("steps").scrollLeft = active.offsetLeft - ($("steps").clientWidth - active.offsetWidth) / 2;
    if (!initial) window.scrollTo(0, 0);
  }
  $("back").onclick = () => (index === 0 ? compare(false) : go(index - 1));
  $("next").onclick = () => {
    if (index !== 4) return go(index + 1);
    if (submitted) return join();
    if (answered() < questions.length) {
      jumpTo(choices.indexOf(null));
      $("quiz-count").textContent = "Còn " + (questions.length - answered()) + " câu chưa chọn";
      return;
    }
    submitQuiz();
  };
  $("advice")
    .querySelector("button")
    .addEventListener("click", () => $("advice").hidePopover());
  go(index, true);
})();
