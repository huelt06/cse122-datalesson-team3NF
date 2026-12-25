(() => {
  "use strict";

  const text = value => String(value ?? "").normalize("NFC").trim();
  const normalized = value => text(value).toLowerCase().replace(/\s+/g, " ");

  function sqlTokens(value) {
    const sql = text(value);
    if (sql.length > 10000) return null;
    const tokens = [];
    const pattern = /\s+|--[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|[a-z_]\w*|\d+(?:\.\d+)?|>=|<=|<>|!=|[(),.*+/%=<>;\-]/giy;
    while (pattern.lastIndex < sql.length) {
      const token = pattern.exec(sql)?.[0];
      if (!token) return null;
      if (!/^(?:\s|--|\/\*)/.test(token)) tokens.push(/^[a-z_]/i.test(token) ? token.toLowerCase() : token);
    }
    if (tokens.at(-1) === ";") tokens.pop();
    return tokens[0] === "select" && !tokens.includes(";") ? tokens : null;
  }

  function relations(value) {
    const tables = new Map();
    const pattern = /\b([a-z_]\w*)\s*\(([^()]*)\)/gi;
    for (const [, name, body] of text(value).matchAll(pattern)) {
      if (/^(pk|fk)$/i.test(name)) continue;
      const fields = body.split(",").map(field => field.trim().match(/^([a-z_]\w*)(?:\s+(?:PK|FK))*$/i)?.[1]?.toLowerCase());
      if (fields.some(field => !field) || new Set(fields).size !== fields.length) continue;
      const key = name.toLowerCase();
      if (!tables.has(key)) tables.set(key, []);
      tables.get(key).push(fields);
    }
    return tables;
  }

  function suggest(submission, exercise, max) {
    const reference = text(exercise?.solution);
    const content = text(submission.content);
    if (!reference) return {note: "Chưa có đáp án mẫu. Hãy bổ sung đáp án hoặc chấm thủ công."};
    if (!content) return {note: "Bài nộp chưa có nội dung để đối chiếu."};

    if (exercise.type === "sql") {
      const expected = sqlTokens(reference);
      const actual = sqlTokens(content);
      if (!expected || !actual) return {note: "Chỉ hỗ trợ đối chiếu một câu SELECT. Hãy kiểm tra bài này thủ công."};
      if (JSON.stringify(actual) !== JSON.stringify(expected)) return {note: "Câu SQL khác đáp án mẫu. Các câu khác cú pháp vẫn có thể tương đương, nên không tự trừ điểm; hãy kiểm tra thủ công."};
      return {score: max, note: "Câu SELECT khớp đáp án mẫu sau khi bỏ khoảng trắng và chú thích, không phân biệt hoa thường ngoài dấu nháy. Công cụ không chạy truy vấn.", feedback: "Câu truy vấn khớp với đáp án mẫu."};
    }

    if (normalized(reference) === normalized(content)) {
      return {score: max, note: "Nội dung văn bản khớp đáp án mẫu.", feedback: "Nội dung bài làm khớp với đáp án mẫu."};
    }

    const expected = relations(reference);
    const actual = relations(content);
    if (!expected.size || !actual.size) return {note: "Không đủ cấu trúc để chấm tin cậy. Hãy đối chiếu lời giải thủ công."};
    const details = [...expected].map(([name, [fields]]) => {
      const candidates = actual.get(name) ?? [];
      if (candidates.length !== 1) return {name, match: false, reason: candidates.length ? "Có nhiều cách khai báo cùng tên" : "Không tìm thấy bảng cùng tên"};
      const [actualFields] = candidates;
      const missing = fields.filter(field => !actualFields.includes(field));
      const extra = actualFields.filter(field => !fields.includes(field));
      const issues = [missing.length && `thiếu ${missing.join(", ")}`, extra.length && `dư ${extra.join(", ")}`].filter(Boolean);
      return {name, match: !issues.length, reason: issues.join("; ") || "Khớp tập thuộc tính"};
    });
    const matched = details.filter(row => row.match).length;
    if (!matched) return {details, note: "Không có bảng khớp cả tên và tập thuộc tính. Có thể bài dùng tên khác hoặc cách phân rã khác; hãy kiểm tra thủ công."};
    return {
      score: Number((max * 0.7 * matched / details.length).toFixed(2)),
      details,
      note: `Khớp ${matched}/${details.length} bảng theo tên và tập thuộc tính (tối đa 70% điểm). Chưa kiểm tra khóa, bản số, phụ thuộc hàm hoặc cách giải khác.`,
      feedback: `Đối chiếu với lời giải mẫu: ${matched}/${details.length} bảng khớp tên và tập thuộc tính. Giảng viên cần kiểm tra các tiêu chí còn lại.`
    };
  }

  window.DataLesson.autoGrader = {suggest};
})();
