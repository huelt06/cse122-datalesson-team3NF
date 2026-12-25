// Các quy tắc độc lập với DOM, dùng chung cho trình duyệt và kiểm thử Node.
const TutorRules = (() => {
  "use strict";
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }
  function sql(input, data) {
    const q = input
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, " ");
    check(q.length > 0, "Nhập yêu cầu bằng tiếng Việt hoặc chọn một ví dụ.");
    check(
      !/\b(xoa|sua|cap nhat|them moi|chen|delete|drop|update|alter|insert|truncate)\b|;|--/.test(q),
      "Chỉ hỗ trợ truy vấn đọc dữ liệu bằng SELECT.",
    );
    check(
      /\b(sinh vien|hoc vien|sv|diem|gpa|lop|mon|hoc phan|tin chi|si so)\b/.test(q),
      "Chưa nhận ra đối tượng. Hãy nêu sinh viên, lớp, GPA, môn học hoặc điểm.",
    );
    check(
      !/\b(khong|chua|ngoai tru|tru di|phan tram|trung vi|hoac|nam sinh|tuoi|gioi tinh|hoc ky|hoc phi|khoa hoc)\b/.test(
        q,
      ),
      "Yêu cầu vượt phạm vi dữ liệu mẫu. Hãy tách thành câu đơn giản hơn.",
    );
    const byClass = /(?:theo|moi|tung|theo tung|cua tung) lop\b/.test(q);
    const bySubject = /(?:theo|moi|tung) (?:mon|hoc phan)\b/.test(q);
    const gpa = /\bgpa\b/.test(q),
      average = /trung binh|\btb\b/.test(q);
    const count = /\b(dem|so luong|bao nhieu|si so|so sinh vien)\b/.test(q);
    const subject = /\b(mon|hoc phan|tin chi)\b/.test(q);
    const person = /\b(sinh vien|hoc vien|sv|lop|gpa)\b/.test(q);
    const grade = !gpa && (/\bdiem\b/.test(q) || average);
    const perPerson = /(theo|moi|tung) (sinh vien|hoc vien|sv)/.test(q);
    check(!/diem va gpa|gpa va diem/.test(q), "Hãy phân tích điểm môn và GPA trong hai truy vấn riêng.");
    const specific = q.match(/\blop\s+([a-z]+\d+\w*)\b/);
    const filters = [],
      why = [];
    if (specific) {
      const value = data.students.find((s) => s.class.toLowerCase() === specific[1])?.class;
      check(
        value && /^[\w-]+$/.test(value),
        "Không tìm thấy mã lớp này trong dataset. Thử " +
          [...new Set(data.students.map((s) => s.class))].join(", ") +
          ".",
      );
      filters.push("s.class = '" + value + "'");
    }
    const comparison =
      /\b(tu|tren|duoi|hon|lon hon|nho hon|cao hon|thap hon|it nhat|toi thieu|toi da|khong qua|bang)\s*(\d+(?:[.,]\d+)?)|([<>]=?|=)\s*(\d+(?:[.,]\d+)?)/g;
    const comparisons = [...q.matchAll(comparison)];
    check(comparisons.length <= 1, "Mỗi lần chỉ hỗ trợ một ngưỡng điểm.");
    const op = {
      tu: ">=",
      tren: ">",
      duoi: "<",
      hon: ">",
      "lon hon": ">",
      "nho hon": "<",
      "cao hon": ">",
      "thap hon": "<",
      "it nhat": ">=",
      "toi thieu": ">=",
      "toi da": "<=",
      "khong qua": "<=",
      bang: "=",
    };
    if (comparisons.length) {
      const [, word, n, sign, m] = comparisons[0],
        v = Number((n || m).replace(",", "."));
      check(!average, "Chưa hỗ trợ lọc trên kết quả trung bình (HAVING). Hãy bỏ ngưỡng điểm.");
      check(
        (grade || gpa) && v >= 0 && v <= (gpa ? 4 : 10),
        gpa ? "GPA nằm trong khoảng 0–4." : "Hãy nêu ngưỡng điểm môn từ 0 đến 10.",
      );
      filters.push((gpa ? "s.gpa" : "g.score") + " " + (op[word] || sign) + " " + v);
    }
    const limit = q.match(/\b(?:top|lay|liet ke)\s+(\d+)\b/);
    const desc = /cao nhat|giam dan|lon nhat/.test(q),
      asc = /thap nhat|tang dan|nho nhat/.test(q);
    const rank = desc || asc;
    const aggregate = average || count;
    check(
      !(average && /tin chi/.test(q)),
      "Chưa hỗ trợ tính trung bình tín chỉ. Hãy chọn điểm môn hoặc GPA.",
    );
    check(
      !/\b(tong|ti le|ty le|phan loai|xep loai)\b/.test(q),
      "Chưa hỗ trợ phép tổng hoặc tỷ lệ. Hãy thử đếm hoặc tính trung bình.",
    );
    check(!/\b(tren|duoi|lon hon|nho hon|tu)\s*[-+]\d/.test(q), "Hãy dùng điểm không âm.");
    const groups = [];
    if (byClass) groups.push("s.class");
    if (bySubject) groups.push("c.title");
    if (perPerson) groups.push("s.id", "s.name");
    const courseOnly = subject && !person && !grade;
    const joins = !courseOnly && (subject || grade);
    check(!gpa || !subject, "GPA thuộc sinh viên. Dùng “điểm theo môn” để xem điểm của từng môn.");
    check(
      !/mon (?!hoc\b|cua\b|va\b|theo\b|tren\b|duoi\b|tu\b|co\b|cho\b|giam\b|tang\b)[a-z]/.test(q) &&
        !/mon hoc (?!theo\b|cua\b|va\b|co\b)[a-z]/.test(q),
      "Chưa lọc được theo tên môn cụ thể. Thử “điểm theo môn”.",
    );
    check(!/\b(tu|den)\s+\d+\s+(den|toi)\b/.test(q), "Hãy dùng một ngưỡng điểm thay cho khoảng giá trị.");
    const columns = [],
      lines = [];
    if (aggregate) {
      columns.push(...groups);
      if (count) {
        check(
          !(joins && person && !bySubject && !/luot|dang ky/.test(q)),
          "Một sinh viên có thể đăng ký nhiều môn. Hãy yêu cầu đếm lượt đăng ký hoặc đếm sinh viên theo lớp.",
        );
        columns.push("COUNT(*) AS total");
      }
      if (average) columns.push("AVG(" + (gpa ? "s.gpa" : "g.score") + ") AS average");
    } else if (courseOnly) {
      columns.push("c.id", "c.title", "c.credits");
    } else {
      if (!/ten/.test(q) || /ma sinh vien/.test(q)) columns.push("s.id");
      columns.push("s.name");
      if (byClass || (!grade && !subject && !/ten/.test(q)) || specific) columns.push("s.class");
      if (subject || grade) columns.push("c.title");
      if (grade) columns.push("g.score");
      if (gpa || (!grade && !subject && !/ten/.test(q))) columns.push("s.gpa");
    }
    lines.push("SELECT " + columns.join(", "), courseOnly ? "FROM courses c" : "FROM students s");
    why.push("SELECT chọn " + columns.join(", ") + ".");
    if (joins) {
      lines.push("JOIN enrollments e ON s.id = e.studentId", "JOIN courses c ON e.courseId = c.id");
      if (grade) lines.push("JOIN grades g ON e.id = g.enrollmentId");
      why.push(
        "JOIN nối sinh viên với môn qua từng lượt đăng ký" +
          (grade ? ", rồi lấy điểm theo mã đăng ký." : "."),
      );
    }
    if (filters.length) {
      lines.push("WHERE " + filters.join(" AND "));
      why.push("WHERE giữ các dòng thỏa " + filters.join(" AND ") + ".");
    }
    if (aggregate && groups.length) {
      lines.push("GROUP BY " + groups.join(", "));
      why.push("GROUP BY tạo một dòng tổng hợp cho mỗi nhóm.");
    }
    const sort = average
      ? "average"
      : count
        ? "total"
        : gpa
          ? "gpa"
          : grade
            ? "score"
            : byClass
              ? "class"
              : bySubject
                ? "title"
                : null;
    if (rank || limit || (!aggregate && (bySubject || byClass))) {
      check(sort, "Hãy nêu tiêu chí sắp xếp như GPA hoặc điểm.");
      const order = !rank && !limit && bySubject ? "title" : !rank && !limit && byClass ? "class" : sort;
      const ascending = asc || (!rank && !limit);
      lines.push("ORDER BY " + order + (ascending ? " ASC" : " DESC"));
      why.push("ORDER BY sắp xếp theo " + order + (ascending ? " tăng dần." : " giảm dần."));
    }
    if (limit || /cao nhat|thap nhat|lon nhat|nho nhat/.test(q)) {
      check(!limit || (+limit[1] > 0 && +limit[1] <= 100), "Giới hạn từ 1 đến 100 dòng.");
      lines.push("LIMIT " + (limit ? limit[1] : 1));
      why.push("LIMIT chỉ lấy " + (limit ? limit[1] : 1) + " dòng đầu.");
    }
    return { text: lines.join("\n") + ";", why };
  }

  // Mỗi bit biểu diễn một thuộc tính. Duyệt tất cả tập con với tối đa 8 thuộc tính.
  function normalize(attributes, dependencies) {
    const attrs = attributes
      .trim()
      .replace(/^R\s*\((.*)\)$/i, "$1")
      .replace(/[{}]/g, "")
      .split(/[,\s]+/)
      .filter(Boolean);
    check(attrs.length >= 2 && attrs.length <= 8, "Nhập từ 2 đến 8 thuộc tính, cách nhau bằng dấu phẩy.");
    check(
      attrs.every((a) => /^[\p{L}_][\p{L}\p{N}_]*$/u.test(a)) && new Set(attrs).size === attrs.length,
      "Tên thuộc tính phải hợp lệ và không trùng nhau.",
    );
    const all = (1 << attrs.length) - 1;
    function mask(s) {
      const names = s
        .trim()
        .replace(/[{}]/g, "")
        .split(/[,\s]+/)
        .filter(Boolean);
      check(names.length, "Cần có thuộc tính ở cả hai vế.");
      let m = 0;
      for (const name of names) {
        const parts = !attrs.includes(name) && attrs.every((a) => a.length === 1) ? Array.from(name) : [name];
        for (const p of parts) {
          const i = attrs.indexOf(p);
          check(i >= 0, "Thuộc tính “" + p + "” chưa được khai báo.");
          m |= 1 << i;
        }
      }
      return m;
    }
    const fds = dependencies
      .split(/[;\n]+/)
      .filter((v) => v.trim())
      .map((line) => {
        const pair = line.split(/->|→|=>/);
        check(pair.length === 2, "Mỗi dòng viết một phụ thuộc dạng A, B → C.");
        return pair.map(mask);
      });
    check(
      fds.length > 0 && fds.length <= 32,
      "Nhập từ 1 đến 32 phụ thuộc hàm. Dùng xuống dòng hoặc dấu chấm phẩy.",
    );
    const show = (m) => attrs.filter((_, i) => m & (1 << i)).join(", ");
    function closure(x, rules) {
      let old;
      do {
        old = x;
        for (const [a, b] of rules) if ((x & a) === a) x |= b;
      } while (x !== old);
      return x;
    }
    const subsets = Array.from({ length: all }, (_, i) => i + 1);
    const closures = [0, ...subsets.map((m) => closure(m, fds))];
    const within = (x, r) => (x & r) === x;
    const keys = (r) => {
      const found = [];
      for (const x of subsets)
        if (within(x, r) && within(r, closures[x]) && !found.some((k) => within(k, x))) found.push(x);
      return found;
    };
    const candidates = keys(all).sort((a, b) => show(a).split(",").length - show(b).split(",").length);
    const why = [
      "1NF · Giả sử mỗi ô là một giá trị nguyên tử. Cần kiểm tra điều này trên dữ liệu thực tế.",
      "Khóa ứng viên: " +
        candidates.map((k) => "{" + show(k) + "}").join(", ") +
        ". Bao đóng {" +
        show(candidates[0]) +
        "}⁺ = {" +
        show(all) +
        "}. Không tập con thực sự nào của khóa có bao đóng này.",
    ];
    const text = ["Khóa chính đề xuất: " + show(candidates[0]), "1NF · R(" + show(all) + ")"];
    let relations = [all];
    for (const level of ["2NF", "3NF", "BCNF"]) {
      const start = why.length;
      function split(r) {
        const ks = keys(r),
          prime = ks.reduce((a, b) => a | b, 0);
        for (const x of subsets) {
          if (!within(x, r) || within(r, closures[x])) continue;
          if (level === "2NF" && !ks.some((k) => within(x, k))) continue;
          const dep = closures[x] & r & ~x & (level === "BCNF" ? all : ~prime);
          if (!dep) continue;
          const a = x | dep,
            b = r & ~dep;
          why.push(
            level +
              " · " +
              show(x) +
              " → " +
              show(dep) +
              (level === "2NF"
                ? " phụ thuộc vào một phần khóa"
                : level === "3NF"
                  ? " có vế phải ngoài các khóa và vế trái không là siêu khóa"
                  : " có vế trái không là siêu khóa") +
              ". Tách (" +
              show(a) +
              ") và (" +
              show(b) +
              "). Phần chung xác định bảng đầu nên nối lại không mất thông tin.",
          );
          return [...split(a), ...split(b)];
        }
        return [r];
      }
      relations = [...new Set(relations.flatMap(split))];
      const projected = [];
      for (const r of relations)
        for (const x of subsets) if (within(x, r)) projected.push([x, closures[x] & r]);
      const lost = fds.filter(([a, b]) => !within(b, closure(a, projected)));
      if (start === why.length) why.push(level + " · Không còn vi phạm cần tách ở bước này.");
      if (lost.length)
        why.push(
          level +
            " · Cần kiểm tra liên bảng vì không bảo toàn trực tiếp " +
            lost.map(([a, b]) => show(a) + " → " + show(b)).join("; ") +
            ".",
        );
      text.push(level + " · " + relations.map((r, i) => "R" + (i + 1) + "(" + show(r) + ")").join("  ·  "));
    }
    return { text: text.join("\n"), why, keys: candidates.map(show), relations: relations.map(show) };
  }

  // Dạng văn bản giúp người học so sánh và chỉnh sửa trước khi áp dụng.
  function describe({ tables, edges }) {
    return [
      ...tables.map(([name, ...fields]) => name + " (" + fields.join(", ") + ")"),
      ...edges.map(([a, b, t]) => tables[a][0] + " " + t + " " + tables[b][0]),
    ].join("\n");
  }
  function parseDiagram(input) {
    const tables = [],
      links = [];
    for (const row of input
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean)) {
      const entity = row.match(/^([^(),]+?)\s*\(([^()]*)\)$/u);
      if (entity) {
        const fields = entity[2]
          .split(",")
          .map((f) => f.trim().replace(/^(pk|fk)\s+/i, (v) => v.toUpperCase()));
        const name = entity[1].trim();
        check(
          name.length <= 24 &&
            fields.length <= 4 &&
            fields.every((f) => f.length && f.length <= 24 && !/^(pk|fk)$/i.test(f)),
          "Mỗi bảng cần 1–4 cột. Tên bảng và mỗi cột tối đa 24 ký tự.",
        );
        check(!tables.some((t) => t[0] === name), "Tên bảng bị trùng: " + name);
        tables.push([name, ...fields]);
        continue;
      }
      const match = row.match(/^(.+?)\s+([1nm])\s*[-–:]\s*([1nm])\s+(.+)$/i);
      check(match, "Không đọc được dòng “" + row + "”. Ví dụ: Lop (PK id, ten) hoặc Lop 1–n SinhVien.");
      links.push(match.slice(1));
    }
    check(tables.length >= 2 && tables.length <= 6, "Nhập từ 2 đến 6 bảng.");
    check(links.length <= 30, "Tối đa 30 đường nối để rà soát.");
    const edges = links.map(([from, left, right, to]) => {
      const a = tables.findIndex((t) => t[0] === from),
        b = tables.findIndex((t) => t[0] === to);
      check(a >= 0 && b >= 0, "Quan hệ nhắc đến bảng chưa khai báo: " + from + " hoặc " + to + ".");
      return left === "1"
        ? [a, b, right === "1" ? "1–1" : "1–n"]
        : right === "1"
          ? [b, a, "1–n"]
          : [a, b, "n–m"];
    });
    return { tables, edges };
  }
  function review(input) {
    const { tables, edges } = parseDiagram(input);
    const why = [],
      unique = [],
      seen = new Set();
    const clean = (f) => f.replace(/^(?:(?:PK|FK)\s+)+/i, "").toLowerCase();
    const columns = (t) => t.slice(1),
      pks = (t) => columns(t).filter((f) => /^PK\b/i.test(f)),
      fks = (t) => columns(t).filter((f) => /\bFK\s/i.test(f));
    const refers = (a, b) =>
      fks(tables[a]).some((f) =>
        pks(tables[b]).some(
          (p) => clean(f) === clean(p) || clean(f) === tables[b][0].toLowerCase() + clean(p),
        ),
      );
    for (const t of tables) {
      const name = t[0],
        fields = columns(t);
      if (new Set(fields.map(clean)).size !== fields.length)
        why.push(name + " · Trùng tên cột. Đổi tên hoặc bỏ cột trùng.");
      if (!pks(t).length) {
        const candidate = fields.find((f) => !/^FK /.test(f) && /^(id|ma|mã)/i.test(f));
        const pair = fields.length >= 2 && fields.every((f) => /^FK /.test(f));
        why.push(
          name +
            " · Thiếu khóa chính. " +
            (candidate
              ? "Kiểm tra tính duy nhất của " + candidate + " trước khi dùng làm PK."
              : pair
                ? "Có thể dùng khóa ghép từ các FK nếu mỗi cặp chỉ xuất hiện một lần."
                : "Chọn thuộc tính duy nhất, không rỗng và thêm tiền tố PK."),
        );
        if (candidate || pair)
          for (let i = 1; i < t.length; i++)
            if ((pair || t[i] === candidate) && t[i].length <= 21) t[i] = "PK " + t[i];
      }
    }
    for (let [a, b, type] of edges) {
      const key = [a, b].sort().join("-");
      const label = tables[a][0] + " " + type + " " + tables[b][0];
      if (seen.has(key)) {
        why.push(label + " · Quan hệ trùng hoặc thừa. Chỉ giữ một đường nếu cùng ý nghĩa.");
        continue;
      }
      seen.add(key);
      if (a === b) why.push(label + " · Tự liên kết. Kiểm tra vai trò của hai đầu nối.");
      const forward = refers(b, a),
        backward = refers(a, b);
      if (type === "n–m") {
        const bridge = tables.findIndex(
          (_, i) =>
            i !== a &&
            i !== b &&
            refers(i, a) &&
            refers(i, b) &&
            [a, b].every((j) => edges.some(([u, v]) => (u === j && v === i) || (u === i && v === j))),
        );
        if (bridge >= 0) {
          why.push(
            label +
              " · Có thể thừa vì đã có bảng nối " +
              tables[bridge][0] +
              ". Đề xuất bỏ đường trực tiếp nếu cùng nghiệp vụ.",
          );
          continue;
        }
        why.push(label + " · Với n–m, cần bảng trung gian chứa hai FK khi chuyển sang lược đồ quan hệ.");
      } else if (type === "1–n" && backward && !forward) {
        why.push(
          label +
            " · Có thể đảo bản số vì FK ở " +
            tables[a][0] +
            ". Đề xuất chuyển bảng chứa FK sang phía nhiều.",
        );
        [a, b] = [b, a];
      } else if (type === "1–1") {
        why.push(
          label +
            " · Chỉ dùng 1–1 khi FK có ràng buộc duy nhất. Nếu nhiều dòng cùng tham chiếu, đổi thành 1–n.",
        );
      } else if (!forward)
        why.push(label + " · Chưa xác nhận được FK phía nhiều. Đối chiếu tên khóa và bổ sung FK nếu thiếu.");
      unique.push([a, b, type]);
    }
    tables.forEach((t, i) => {
      if (!unique.some(([a, b]) => a === i || b === i))
        why.push(t[0] + " · Bảng chưa kết nối. Kiểm tra quan hệ cần thêm.");
      for (const f of fks(t)) {
        const dest = tables
          .map((p, j) =>
            i !== j && pks(p).some((k) => clean(k) === clean(f) || clean(f) === p[0].toLowerCase() + clean(k))
              ? j
              : -1,
          )
          .filter((j) => j >= 0);
        if (!dest.length)
          why.push(t[0] + " · Không xác nhận được bảng đích của " + f + ". Kiểm tra tên PK tham chiếu.");
        else if (
          dest.length === 1 &&
          !unique.some(([a, b]) => (a === dest[0] && b === i) || (b === dest[0] && a === i))
        )
          why.push(
            t[0] + " · " + f + " có thể tham chiếu " + tables[dest[0]][0] + ". Hãy kiểm tra đường nối.",
          );
      }
    });
    const count = why.length;
    if (!count) why.push("Chưa phát hiện lỗi theo các quy tắc hiện có.");
    why.push(
      "Đối chiếu tên PK, FK và đường nối chỉ là gợi ý. Cần kiểm tra dữ liệu và quy tắc nghiệp vụ trước khi áp dụng.",
    );
    return { text: describe({ tables, edges: unique }), why, count };
  }
  return { sql, normalize, describe, parseDiagram, review };
})();
if (typeof module !== "undefined") module.exports = TutorRules;
