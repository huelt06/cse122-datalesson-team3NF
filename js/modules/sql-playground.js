/* =========================================================
   DataLesson (CSE122) — SQL Playground (Live Data Lab)
   Tệp: js/modules/sql-playground.js (Bản đầy đủ)
   ========================================================= */

(() => {
  "use strict";
  if (App.blocked) return;

  const STORAGE_KEY_HISTORY = App.userKey("datalesson_sql_history_v1");
  const STORAGE_KEY_PROGRESS = App.userKey("datalesson_sql_progress_v1");
  const DATASET_URL = "../../assets/data/sql-sample.json";

  // Dữ liệu dự phòng khớp assets/data/sql-sample.json (khi mở không qua Live Server)
  const FALLBACK_DATASET = {
    students: [
      { id: 1, name: "Nguyễn Văn A", class: "CNTT1", gpa: 3.4 },
      { id: 2, name: "Trần Thị B", class: "CNTT1", gpa: 3.7 },
      { id: 3, name: "Lê Văn C", class: "CNTT2", gpa: 2.9 },
      { id: 4, name: "Phạm Thị D", class: "CNTT2", gpa: 3.5 },
      { id: 5, name: "Hoàng Văn E", class: "ANM1", gpa: 3.2 }
    ],
    courses: [
      { id: 101, title: "Cơ sở dữ liệu", credits: 3 },
      { id: 102, title: "Hệ quản trị CSDL", credits: 3 },
      { id: 103, title: "Mạng máy tính", credits: 3 },
      { id: 104, title: "Lập trình Web", credits: 3 },
      { id: 105, title: "An toàn thông tin", credits: 2 }
    ],
    enrollments: [
      { id: 1, studentId: 1, courseId: 101 },
      { id: 2, studentId: 2, courseId: 101 },
      { id: 3, studentId: 3, courseId: 102 },
      { id: 4, studentId: 4, courseId: 101 },
      { id: 5, studentId: 5, courseId: 102 }
    ],
    grades: [
      { id: 1, enrollmentId: 1, score: 8.5 },
      { id: 2, enrollmentId: 2, score: 7.2 },
      { id: 3, enrollmentId: 3, score: 6.8 },
      { id: 4, enrollmentId: 4, score: 9.0 },
      { id: 5, enrollmentId: 5, score: 7.8 }
    ]
  };

  // Siêu dữ liệu hiển thị thẻ Interactive ERD (PK Gold / FK Violet)
  const SCHEMA_META = [
    {
      table: "students",
      cols: [
        { name: "id", type: "INT", key: "PK" },
        { name: "name", type: "TEXT" },
        { name: "class", type: "TEXT" },
        { name: "gpa", type: "FLOAT" }
      ]
    },
    {
      table: "courses",
      cols: [
        { name: "id", type: "INT", key: "PK" },
        { name: "title", type: "TEXT" },
        { name: "credits", type: "INT" }
      ]
    },
    {
      table: "enrollments",
      cols: [
        { name: "id", type: "INT", key: "PK" },
        { name: "studentId", type: "INT", key: "FK" },
        { name: "courseId", type: "INT", key: "FK" }
      ]
    },
    {
      table: "grades",
      cols: [
        { name: "id", type: "INT", key: "PK" },
        { name: "enrollmentId", type: "INT", key: "FK" },
        { name: "score", type: "FLOAT" }
      ]
    }
  ];

  // Bộ 3 bài tập thực hành kèm gợi ý 3 mức
  const CHALLENGES = [
    {
      id: "ch-where-cntt1",
      title: "Bài 1: Lọc sinh viên lớp CNTT1 (WHERE)",
      prompt: "Lấy mã (id), tên (name), lớp (class) và điểm gpa của những sinh viên thuộc lớp CNTT1.",
      starterSql: "SELECT id, name, class, gpa\nFROM students\nWHERE class = 'CNTT1';",
      expectedSql: "SELECT id, name, class, gpa FROM students WHERE class = 'CNTT1';",
      hints: [
        "Mức 1 (Ý tưởng): Dữ liệu cần lấy nằm hoàn toàn trong bảng students, chỉ giữ các dòng có class là 'CNTT1'.",
        "Mức 2 (Cấu trúc): SELECT id, name, class, gpa FROM ... WHERE class = '...';",
        "Mức 3 (Câu mẫu): SELECT id, name, class, gpa FROM students WHERE class = 'CNTT1';"
      ]
    },
    {
      id: "ch-join-score",
      title: "Bài 2: Sinh viên đạt từ 8.0 trở lên (JOIN + WHERE)",
      prompt: "Kết nối 4 bảng để lấy tên sinh viên (s.name), tên môn (c.title) và điểm (g.score) với điều kiện score >= 8.0.",
      starterSql:
        "SELECT s.name, c.title, g.score\n" +
        "FROM students s\n" +
        "JOIN enrollments e ON s.id = e.studentId\n" +
        "JOIN courses c ON c.id = e.courseId\n" +
        "JOIN grades g ON e.id = g.enrollmentId\n" +
        "WHERE g.score >= 8.0;",
      expectedSql:
        "SELECT s.name, c.title, g.score FROM students s " +
        "JOIN enrollments e ON s.id = e.studentId " +
        "JOIN courses c ON c.id = e.courseId " +
        "JOIN grades g ON e.id = g.enrollmentId " +
        "WHERE g.score >= 8.0;",
      hints: [
        "Mức 1 (Ý tưởng): Bảng students nối với enrollments (studentId), enrollments nối với courses (courseId) và grades (enrollmentId).",
        "Mức 2 (Cấu trúc): Dùng 3 lần JOIN ... ON ..., cuối cùng lọc bằng WHERE g.score >= 8.0.",
        "Mức 3 (Câu mẫu): SELECT s.name, c.title, g.score FROM students s JOIN enrollments e ON s.id = e.studentId JOIN courses c ON c.id = e.courseId JOIN grades g ON e.id = g.enrollmentId WHERE g.score >= 8.0;"
      ]
    },
    {
      id: "ch-group-class",
      title: "Bài 3: Thống kê sĩ số & GPA trung bình theo lớp (GROUP BY)",
      prompt: "Đếm số sinh viên (COUNT(*)) và tính điểm GPA trung bình (AVG(gpa)) cho từng lớp (class).",
      starterSql:
        "SELECT class, COUNT(*) AS total, AVG(gpa) AS avg_gpa\n" +
        "FROM students\n" +
        "GROUP BY class;",
      expectedSql:
        "SELECT class, COUNT(*) AS total, AVG(gpa) AS avg_gpa FROM students GROUP BY class;",
      hints: [
        "Mức 1 (Ý tưởng): Dùng hàm gộp COUNT(*) và AVG(gpa) kết hợp nhóm dòng theo cột class.",
        "Mức 2 (Cấu trúc): SELECT class, COUNT(*) AS total, AVG(gpa) AS avg_gpa FROM students GROUP BY ...;",
        "Mức 3 (Câu mẫu): SELECT class, COUNT(*) AS total, AVG(gpa) AS avg_gpa FROM students GROUP BY class;"
      ]
    }
  ];

  // ---------- 1. Kết nối tiện ích dùng chung từ js/main.js (có fallback) ----------
  const DL = window.DataLesson || {};
  const $ = (id) => document.getElementById(id);

  const escapeHtml =
    typeof DL.escapeHtml === "function"
      ? DL.escapeHtml
      : (str) =>
          String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

  const store = DL.storage || {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw !== null ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* Bỏ qua nếu trình duyệt chặn storage */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        /* Bỏ qua nếu trình duyệt chặn storage */
      }
    }
  };

  function notify(message, type = "info") {
    if (!App.prefs.silent && typeof DL.showToast === "function") {
      DL.showToast(message, type);
    }
  }

  let dataset = null;
  const requestedId = new URLSearchParams(location.search).get("challenge");
  let currentChallenge = CHALLENGES.find((item) => item.id === requestedId) || CHALLENGES[1];
  let hintLevel = 0;

  // ---------- 2. Quản lý tiến độ (Level / XP / Streak) ----------
  function getProgress() {
    return store.get(STORAGE_KEY_PROGRESS, { xp: 0, streak: 1, solvedIds: [] });
  }

  function updateHud() {
    const prog = getProgress();
    const level = Math.floor(prog.xp / 200) + 1;
    $("hud-level").innerHTML = `Level ${level} · <span id="hud-xp">${prog.xp}</span> XP`;
    $("hud-streak-count").textContent = String(prog.streak);

    const statusBadge = $("challenge-status-badge");
    if (prog.solvedIds.includes(currentChallenge.id)) {
      statusBadge.className = "badge badge-success";
      statusBadge.textContent = "Đã đạt (+100 XP)";
    } else {
      statusBadge.className = "badge badge-info";
      statusBadge.textContent = "Đang làm";
    }
  }

  // ---------- 3. Bộ phân tích & thực thi SQL an toàn trên RAM ----------
  function stripCommentsAndSemicolon(sql) {
    return String(sql ?? "")
      .replace(/--.*$/gm, "")
      .trim()
      .replace(/;+$/, "")
      .trim();
  }

  function stripOuterParens(str) {
    let s = str.trim();
    while (s.startsWith("(") && s.endsWith(")")) {
      let depth = 0;
      let inQuote = false;
      let enclosesAll = true;

      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === "'" && s[i - 1] !== "\\") inQuote = !inQuote;
        else if (!inQuote) {
          if (ch === "(") depth++;
          else if (ch === ")") {
            depth--;
            if (depth === 0 && i < s.length - 1) {
              enclosesAll = false;
              break;
            }
          }
        }
      }

      if (enclosesAll && depth === 0) s = s.slice(1, -1).trim();
      else break;
    }
    return s;
  }

  function splitOutsideQuotesAndParens(str, delimiter) {
    const parts = [];
    let current = "";
    let inQuote = false;
    let depth = 0;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "'" && str[i - 1] !== "\\") inQuote = !inQuote;
      else if (!inQuote) {
        if (ch === "(") depth++;
        else if (ch === ")") depth = Math.max(0, depth - 1);
      }

      if (!inQuote && depth === 0 && ch === delimiter) {
        parts.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  function splitByKeywordTopLevel(str, keyword) {
    const regex = new RegExp(`\\b${keyword}\\b`, "gi");
    const parts = [];
    let lastIndex = 0;
    let inQuote = false;
    let depth = 0;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "'" && str[i - 1] !== "\\") inQuote = !inQuote;
      else if (!inQuote) {
        if (ch === "(") depth++;
        else if (ch === ")") depth = Math.max(0, depth - 1);
      }

      if (!inQuote && depth === 0) {
        const prev = i === 0 ? " " : str[i - 1];
        if (/\w/.test(prev)) continue;
        regex.lastIndex = i;
        const m = regex.exec(str);
        if (m && m.index === i) {
          parts.push(str.slice(lastIndex, i).trim());
          lastIndex = i + m[0].length;
          i = lastIndex - 1;
        }
      }
    }
    parts.push(str.slice(lastIndex).trim());
    return parts;
  }

  function findTopLevelKeywordPositions(sql) {
    const keywords = ["WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT"];
    const found = [];
    let inQuote = false;
    let depth = 0;

    for (let i = 0; i < sql.length; i++) {
      const ch = sql[i];
      if (ch === "'" && sql[i - 1] !== "\\") inQuote = !inQuote;
      else if (!inQuote) {
        if (ch === "(") depth++;
        else if (ch === ")") depth = Math.max(0, depth - 1);
      }
      if (inQuote || depth > 0) continue;

      const prev = i === 0 ? " " : sql[i - 1];
      if (/\w/.test(prev)) continue;

      const slice = sql.slice(i);
      for (const kw of keywords) {
        const pattern = new RegExp(`^${kw.replace(" ", "\\s+")}\\b`, "i");
        if (pattern.test(slice)) {
          const matchedText = slice.match(pattern)[0];
          found.push({ key: kw, index: i, end: i + matchedText.length });
          i += matchedText.length - 1;
          break;
        }
      }
    }
    return found;
  }

  function getTableData(name) {
    const foundKey = Object.keys(dataset).find(
      (k) => k.toLowerCase() === name.toLowerCase()
    );
    if (!foundKey) {
      throw new Error(
        `Không tìm thấy bảng "${name}". Các bảng hợp lệ: ${Object.keys(dataset).join(", ")}.`
      );
    }
    return { key: foundKey, rows: dataset[foundKey] };
  }

  function resolveValue(rowWrap, expr) {
    const trimmed = expr.trim();
    if (trimmed.includes(".")) {
      const [alias, col] = trimmed.split(".");
      const aKey = Object.keys(rowWrap.byAlias).find(
        (k) => k.toLowerCase() === alias.toLowerCase()
      );
      if (!aKey) {
        throw new Error(`Không tìm thấy bảng/bí danh "${alias}" trong "${trimmed}".`);
      }
      const obj = rowWrap.byAlias[aKey];
      if (!obj) return null;
      const cKey = Object.keys(obj).find(
        (k) => k.toLowerCase() === col.toLowerCase()
      );
      if (!cKey) {
        throw new Error(`Cột "${col}" không tồn tại trong bảng/bí danh "${alias}".`);
      }
      return obj[cKey];
    }

    for (const obj of Object.values(rowWrap.byAlias)) {
      if (!obj) continue;
      const cKey = Object.keys(obj).find(
        (k) => k.toLowerCase() === trimmed.toLowerCase()
      );
      if (cKey) return obj[cKey];
    }
    throw new Error(
      `Không tìm thấy cột "${trimmed}". Kiểm tra lại tên cột trên thẻ ERD bên trái.`
    );
  }

  function parseLiteral(raw) {
    const t = raw.trim();
    if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
      return t.slice(1, -1);
    }
    if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    if (t.toLowerCase() === "null") return null;
    return undefined;
  }

  function evalOperand(rowWrap, raw) {
    const lit = parseLiteral(raw);
    return lit !== undefined ? lit : resolveValue(rowWrap, raw);
  }

  function evalAtomicCondition(rowWrap, cond) {
    const clean = stripOuterParens(cond);

    // Xử lý IS NULL / IS NOT NULL
    const nullMatch = clean.match(/^(.+?)\s+IS\s+(NOT\s+)?NULL$/i);
    if (nullMatch) {
      const val = evalOperand(rowWrap, nullMatch[1]);
      return nullMatch[2]
        ? val !== null && val !== undefined
        : val === null || val === undefined;
    }

    const match = clean.match(/^(.+?)\s*(!=|<>|>=|<=|=|>|<|\bLIKE\b)\s*(.+)$/i);
    if (!match) {
      throw new Error(`Điều kiện WHERE không hợp lệ: "${clean}".`);
    }

    const [, leftRaw, opRaw, rightRaw] = match;
    const op = opRaw.toUpperCase();
    const leftVal = evalOperand(rowWrap, leftRaw);
    const rightVal = evalOperand(rowWrap, rightRaw);

    // Theo logic 3 giá trị SQL: mọi phép so sánh với NULL đều trả về false
    if (leftVal === null || rightVal === null || leftVal === undefined || rightVal === undefined) {
      return false;
    }

    if (op === "LIKE") {
      const pattern = String(rightVal)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/%/g, ".*")
        .replace(/_/g, ".");
      return new RegExp(`^${pattern}$`, "i").test(String(leftVal));
    }

    const bothNum = typeof leftVal === "number" && typeof rightVal === "number";
    const l = bothNum ? leftVal : String(leftVal);
    const r = bothNum ? rightVal : String(rightVal);

    switch (op) {
      case "=": return bothNum ? l === r : l.toLowerCase() === r.toLowerCase();
      case "!=":
      case "<>": return bothNum ? l !== r : l.toLowerCase() !== r.toLowerCase();
      case ">": return l > r;
      case ">=": return l >= r;
      case "<": return l < r;
      case "<=": return l <= r;
      default: return false;
    }
  }

  function evalWhere(rowWrap, whereClause) {
    const clean = stripOuterParens(whereClause);
    const orBranches = splitByKeywordTopLevel(clean, "OR");
    if (orBranches.length > 1) {
      return orBranches.some((part) => evalWhere(rowWrap, part));
    }
    const andBranches = splitByKeywordTopLevel(clean, "AND");
    if (andBranches.length > 1) {
      return andBranches.every((part) => evalWhere(rowWrap, part));
    }
    return evalAtomicCondition(rowWrap, clean);
  }

  function parseSelectItems(selectClause) {
    return splitOutsideQuotesAndParens(selectClause, ",").map((raw) => {
      const aliasMatch = raw.match(/^(.*?)\s+AS\s+("?[\w]+"?)$/i);
      const expr = (aliasMatch ? aliasMatch[1] : raw).trim();
      const alias = aliasMatch ? aliasMatch[2].replace(/"/g, "") : null;
      const aggMatch = expr.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*(\*|[\w.]+)\s*\)$/i);

      if (aggMatch) {
        return {
          raw,
          expr,
          alias: alias || expr,
          agg: aggMatch[1].toUpperCase(),
          aggTarget: aggMatch[2]
        };
      }
      return { raw, expr, alias, agg: null };
    });
  }

  function computeAggregate(rows, item) {
    if (item.agg === "COUNT") {
      if (item.aggTarget === "*") return rows.length;
      return rows.filter((r) => resolveValue(r, item.aggTarget) !== null).length;
    }
    const vals = rows
      .map((r) => resolveValue(r, item.aggTarget))
      .filter((v) => typeof v === "number" && !Number.isNaN(v));
    if (!vals.length) return null;
    if (item.agg === "SUM") return Number(vals.reduce((a, b) => a + b, 0).toFixed(2));
    if (item.agg === "AVG") return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
    if (item.agg === "MIN") return Math.min(...vals);
    if (item.agg === "MAX") return Math.max(...vals);
    return null;
  }

  function projectRow(rowWrap, selectItems, tableOrder) {
    const out = {};
    for (const item of selectItems) {
      if (item.expr === "*") {
        const multiple = tableOrder.length > 1;
        for (const tInfo of tableOrder) {
          const obj = rowWrap.byAlias[tInfo.alias];
          if (!obj) continue;
          for (const [k, v] of Object.entries(obj)) {
            const label =
              multiple && Object.prototype.hasOwnProperty.call(out, k)
                ? `${tInfo.alias}.${k}`
                : k;
            out[label] = v;
          }
        }
      } else {
        const label =
          item.alias || (item.expr.includes(".") ? item.expr.split(".")[1] : item.expr);
        out[label] = resolveValue(rowWrap, item.expr);
      }
    }
    return out;
  }

  function executeSql(rawSql) {
    const cleaned = stripCommentsAndSemicolon(rawSql);
    if (!cleaned) {
      throw new Error("Bạn chưa nhập câu lệnh SQL nào.");
    }
    if (!/^SELECT\b/i.test(cleaned)) {
      throw new Error(
        "SQL Playground chỉ hỗ trợ câu lệnh SELECT để thực hành truy vấn an toàn."
      );
    }

    const fromSplit = cleaned.match(/^SELECT\s+([\s\S]+?)\s+FROM\s+([\s\S]+)$/i);
    if (!fromSplit) {
      throw new Error("Thiếu từ khóa FROM hoặc sai cú pháp SELECT ... FROM ...");
    }

    let selectClause = fromSplit[1].trim();
    let isDistinct = false;
    if (/^DISTINCT\s+/i.test(selectClause)) {
      isDistinct = true;
      selectClause = selectClause.replace(/^DISTINCT\s+/i, "").trim();
    }

    const afterFrom = fromSplit[2].trim();
    const positions = findTopLevelKeywordPositions(afterFrom);

    const clauses = {
      SELECT: selectClause,
      FROM: positions.length ? afterFrom.slice(0, positions[0].index).trim() : afterFrom,
      WHERE: null,
      "GROUP BY": null,
      HAVING: null,
      "ORDER BY": null,
      LIMIT: null
    };

    for (let i = 0; i < positions.length; i++) {
      const cur = positions[i];
      const nextIdx = i + 1 < positions.length ? positions[i + 1].index : afterFrom.length;
      const value = afterFrom.slice(cur.end, nextIdx).trim();
      if (!value) throw new Error("Thiếu biểu thức sau " + cur.key);
      if (i && Object.keys(clauses).indexOf(cur.key) <= Object.keys(clauses).indexOf(positions[i - 1].key)) {
        throw new Error("Sai thứ tự hoặc lặp mệnh đề " + cur.key);
      }
      clauses[cur.key] = value;
    }

    if (clauses.HAVING) {
      throw new Error(
        "Bản mô phỏng hiện hỗ trợ SELECT, DISTINCT, FROM, INNER/LEFT JOIN, WHERE, GROUP BY, ORDER BY, LIMIT (chưa hỗ trợ HAVING)."
      );
    }

    // Phân tích bảng gốc sau FROM
    const baseMatch = clauses.FROM.match(
      /^\s*(\w+)(?:\s+(?:AS\s+)?(?!INNER\b|LEFT\b|RIGHT\b|JOIN\b|ON\b)(\w+))?/i
    );
    if (!baseMatch) throw new Error("Tên bảng sau FROM không hợp lệ.");

    const baseTable = getTableData(baseMatch[1]);
    const baseAlias = baseMatch[2] || baseTable.key;
    const tableOrder = [{ table: baseTable.key, alias: baseAlias }];

    let workingRows = baseTable.rows.map((r) => ({
      byAlias: {
        [baseAlias]: r,
        ...(baseAlias !== baseTable.key ? { [baseTable.key]: r } : {})
      }
    }));

    // Phân tích chặt toàn bộ chuỗi JOIN ... ON ...
    const joinText = clauses.FROM.slice(baseMatch[0].length);
    const joinsInfo = [];
    let cursor = 0;
    while (cursor < joinText.length) {
      const remaining = joinText.slice(cursor);
      if (!remaining.trim()) break;

      const m = remaining.match(
        /^\s*(?:(INNER|LEFT)\s+)?JOIN\s+(\w+)(?:\s+(?:AS\s+)?(?!ON\b)(\w+))?\s+ON\s+([\w.]+)\s*=\s*([\w.]+)/i
      );
      if (!m) {
        throw new Error(`Cú pháp JOIN không hợp lệ tại: "${remaining.trim()}".`);
      }
      cursor += m[0].length;

      const joinType = (m[1] || "INNER").toUpperCase();
      const rightTable = getTableData(m[2]);
      const rightAlias = m[3] || rightTable.key;
      const leftCond = m[4];
      const rightCond = m[5];

      tableOrder.push({ table: rightTable.key, alias: rightAlias });
      joinsInfo.push(`${joinType} JOIN ${rightTable.key} ON ${leftCond} = ${rightCond}`);

      const nextRows = [];
      for (const existing of workingRows) {
        let hasMatch = false;
        for (const candidate of rightTable.rows) {
          const candidateWrap = {
            byAlias: {
              [rightAlias]: candidate,
              ...(rightAlias !== rightTable.key ? { [rightTable.key]: candidate } : {})
            }
          };

          let matched = false;
          try {
            const lv = resolveValue(existing, leftCond);
            const rv = resolveValue(candidateWrap, rightCond);
            matched = lv !== null && rv !== null && lv === rv;
          } catch {
            const lv = resolveValue(existing, rightCond);
            const rv = resolveValue(candidateWrap, leftCond);
            matched = lv !== null && rv !== null && lv === rv;
          }

          if (matched) {
            hasMatch = true;
            nextRows.push({
              byAlias: { ...existing.byAlias, ...candidateWrap.byAlias }
            });
          }
        }
        if (joinType === "LEFT" && !hasMatch) {
          nextRows.push({
            byAlias: { ...existing.byAlias, [rightAlias]: null }
          });
        }
      }
      workingRows = nextRows;
    }

    const selectItems = parseSelectItems(clauses.SELECT);
    if (!selectItems.length || /,\s*$|^,|,\s*,/.test(selectClause)) {
      throw new Error("Danh sách cột SELECT không hợp lệ.");
    }
    const hasAggregate = selectItems.some((item) => item.agg !== null);

    // Đánh giá WHERE trên mọi dòng để vẽ Stream Machine (xanh = giữ, đỏ = bị loại)
    const streamRows = workingRows.map((rowWrap) => ({
      rowWrap,
      matched: clauses.WHERE ? evalWhere(rowWrap, clauses.WHERE) : true
    }));
    const matchedWraps = streamRows
      .filter((item) => item.matched)
      .map((item) => item.rowWrap);

    // Tính kết quả cuối cùng (GROUP BY / Aggregate / Projection)
    let resultRows = [];
    if (clauses["GROUP BY"] || hasAggregate) {
      const groupCols = clauses["GROUP BY"]
        ? splitOutsideQuotesAndParens(clauses["GROUP BY"], ",")
        : [];

      for (const item of selectItems) {
        if (!item.agg && !groupCols.some(col => col.toLowerCase() === item.expr.toLowerCase())) {
          throw new Error("Cột " + item.expr + " cần có trong GROUP BY hoặc dùng hàm gộp.");
        }
      }
      const groups = new Map();
      for (const rw of matchedWraps) {
        const keyTuple = groupCols.map((col) => resolveValue(rw, col));
        const mapKey = JSON.stringify(keyTuple);
        if (!groups.has(mapKey)) groups.set(mapKey, []);
        groups.get(mapKey).push(rw);
      }

      if (groups.size === 0 && !groupCols.length) {
        groups.set("__all__", []);
      }

      for (const groupRows of groups.values()) {
        const rowObj = {};
        for (const item of selectItems) {
          if (item.agg) {
            rowObj[item.alias] = computeAggregate(groupRows, item);
          } else {
            const label =
              item.alias || (item.expr.includes(".") ? item.expr.split(".")[1] : item.expr);
            rowObj[label] = groupRows.length ? resolveValue(groupRows[0], item.expr) : null;
          }
        }
        resultRows.push(rowObj);
      }
    } else {
      resultRows = matchedWraps.map((rw) => projectRow(rw, selectItems, tableOrder));
    }

    // Lọc trùng khi có DISTINCT
    if (isDistinct) {
      const seen = new Set();
      resultRows = resultRows.filter((row) => {
        const key = JSON.stringify(row);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    // Dựng cột hiển thị ở bảng ĐẦU VÀO của Stream Machine (gồm cả cột trong hàm gộp)
    const previewCols = [];
    const seenExpr = new Set();
    for (const it of selectItems) {
      if (!it.agg) {
        const key = it.expr.toLowerCase();
        if (!seenExpr.has(key)) {
          seenExpr.add(key);
          previewCols.push(it);
        }
      } else if (it.aggTarget !== "*") {
        const key = it.aggTarget.toLowerCase();
        if (!seenExpr.has(key)) {
          seenExpr.add(key);
          previewCols.push({ raw: it.aggTarget, expr: it.aggTarget, alias: null, agg: null });
        }
      }
    }
    const previewSafeItems = previewCols.length
      ? previewCols
      : [{ raw: "*", expr: "*", alias: null, agg: null }];

    const streamInputRows = streamRows.map((sr) => ({
      matched: sr.matched,
      data: projectRow(sr.rowWrap, previewSafeItems, tableOrder)
    }));

    // ORDER BY
    if (clauses["ORDER BY"]) {
      const orderMatch = clauses["ORDER BY"].match(/^([\w.]+)(?:\s+(ASC|DESC))?$/i);
      if (!orderMatch) throw new Error(`ORDER BY không hợp lệ: "${clauses["ORDER BY"]}".`);
      const targetCol = orderMatch[1].includes(".")
        ? orderMatch[1].split(".")[1]
        : orderMatch[1];
      const dir = (orderMatch[2] || "ASC").toUpperCase() === "DESC" ? -1 : 1;

      if (resultRows.length && !Object.keys(resultRows[0]).some(k => k.toLowerCase() === targetCol.toLowerCase())) {
          throw new Error("Bản mô phỏng yêu cầu ORDER BY dùng tên cột hoặc bí danh có trong kết quả SELECT.");
        }
        resultRows.sort((a, b) => {
        const kA = Object.keys(a).find((k) => k.toLowerCase() === targetCol.toLowerCase());
        const kB = Object.keys(b).find((k) => k.toLowerCase() === targetCol.toLowerCase());
        const va = kA ? a[kA] : "";
        const vb = kB ? b[kB] : "";
        if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
        return String(va ?? "").localeCompare(String(vb ?? ""), "vi") * dir;
      });
    }

    // LIMIT
    if (clauses.LIMIT) {
      const lim = Number(clauses.LIMIT);
      if (!Number.isInteger(lim) || lim < 0) {
        throw new Error(`LIMIT phải là số nguyên không âm (nhận được "${clauses.LIMIT}").`);
      }
      resultRows = resultRows.slice(0, lim);
    }

    return {
      clauses,
      isDistinct,
      joinsInfo,
      hasAggregate,
      streamInputRows,
      matchedCount: matchedWraps.length,
      filteredCount: streamRows.length - matchedWraps.length,
      resultRows
    };
  }

  // ---------- 4. Render giao diện ----------
  function renderErdSchema() {
    const container = $("erd-schema-list");
    container.innerHTML = SCHEMA_META.map(
      (tbl) => `
      <div class="erd-card" data-table="${escapeHtml(tbl.table)}">
        <button type="button" class="erd-card-head" data-preview-table="${escapeHtml(tbl.table)}">
          <span>${escapeHtml(tbl.table)}</span>
          <span style="font-weight: 500; font-size: 0.72rem;">${dataset[tbl.table].length} dòng</span>
        </button>
        <ul class="erd-card-cols">
          ${tbl.cols
            .map(
              (c) => `
            <li class="erd-col-item">
              <span class="erd-col-name">
                ${c.key ? `<span class="key-badge key-badge--${c.key.toLowerCase()}">${c.key}</span>` : ""}
                ${escapeHtml(c.name)}
              </span>
              <span class="erd-col-type">${escapeHtml(c.type)}</span>
            </li>
          `
            )
            .join("")}
        </ul>
      </div>
    `
    ).join("");

    container.querySelectorAll("[data-preview-table]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tblName = btn.getAttribute("data-preview-table");
        $("sql-input").value = `SELECT * FROM ${tblName};`;
        container.querySelectorAll(".erd-card").forEach((c) => c.classList.remove("is-active"));
        btn.closest(".erd-card").classList.add("is-active");
        runCurrentSql({ saveHistory: true });
      });
    });
  }

  function renderTableHtml(rows, options = {}) {
    if (!rows.length) {
      return `<div class="state-box state-box--empty" style="padding: 18px 12px;"><span>${escapeHtml(
        options.emptyText || "0 bản ghi khớp điều kiện."
      )}</span></div>`;
    }
    const cols = Object.keys(rows[0].data || rows[0]);
    const head = cols.map((c) => `<th scope="col">${escapeHtml(c)}</th>`).join("");
    const body = rows
      .slice(0, 8)
      .map((row) => {
        const isStream = Object.prototype.hasOwnProperty.call(row, "matched");
        const data = isStream ? row.data : row;
        const cls = isStream
          ? row.matched
            ? "stream-row--match"
            : "stream-row--filtered"
          : "";
        const cells = cols.map((c) => `<td>${escapeHtml(data[c] ?? "NULL")}</td>`).join("");
        return `<tr class="${cls}">${cells}</tr>`;
      })
      .join("");
    const more =
      rows.length > 8
        ? `<p class="text-sm text-muted" style="padding: 6px 8px; margin: 0;">Hiển thị 8/${rows.length} dòng.</p>`
        : "";

    return `
      <div class="stream-table-wrap">
        <table class="stream-table">
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      ${more}
    `;
  }

  function renderStreamMachine(result) {
    const container = $("stream-container");
    const badge = $("stream-summary-badge");

    const filterLabel = result.clauses.WHERE
      ? `WHERE ${result.clauses.WHERE}`
      : result.clauses["GROUP BY"]
        ? `GROUP BY ${result.clauses["GROUP BY"]}`
        : result.isDistinct
          ? "DISTINCT"
          : "Không lọc (giữ tất cả)";
    const chipClass = result.clauses.WHERE ? "funnel-chip" : "funnel-chip funnel-chip--neutral";

    badge.className = "badge badge-success";
    badge.textContent = `${result.resultRows.length} kết quả · Loại ${result.filteredCount} dòng`;

    container.innerHTML = `
      <div class="stream-machine">
        <div class="stream-stage">
          <div class="stream-stage-head">
            <span>Dữ liệu đầu vào</span>
            <span>${result.streamInputRows.length} dòng</span>
          </div>
          ${renderTableHtml(result.streamInputRows, { emptyText: "Bảng đầu vào rỗng." })}
        </div>

        <div class="stream-funnel ${result.clauses.WHERE || result.clauses["GROUP BY"] ? "stream-funnel--active" : ""}">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="${
            result.clauses.WHERE ? "#dc2626" : "#2563eb"
          }" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
          <span class="${chipClass}">${escapeHtml(filterLabel)}</span>
          <div class="funnel-stats">
            <div style="color: #166534; font-weight: 600;">✓ Khớp: ${result.matchedCount}</div>
            <div style="color: #991b1b; font-weight: 600;">✕ Bị loại: ${result.filteredCount}</div>
          </div>
        </div>

        <div class="stream-stage">
          <div class="stream-stage-head">
            <span>Kết quả đầu ra</span>
            <span>${result.resultRows.length} dòng</span>
          </div>
          ${renderTableHtml(result.resultRows, { emptyText: "Không có dòng nào thỏa điều kiện." })}
        </div>
      </div>
    `;
  }

  function renderExplanations(result) {
    const baseTableText = result.clauses.FROM.split(/\s+(?:INNER|LEFT)?\s*JOIN/i)[0].trim();
    const items = [
      { kw: "FROM", text: `Lấy dữ liệu gốc từ <span class="code-inline">${escapeHtml(baseTableText)}</span>.` }
    ];
    if (result.joinsInfo.length) {
      items.push({
        kw: "JOIN",
        text: `Kết nối ${result.joinsInfo.length} quan hệ khóa: ${result.joinsInfo.map(escapeHtml).join(" · ")}.`
      });
    }
    if (result.clauses.WHERE) {
      items.push({
        kw: "WHERE",
        text: `Lọc các dòng thỏa <span class="code-inline">${escapeHtml(result.clauses.WHERE)}</span> (xanh = giữ, đỏ = bị loại).`
      });
    }
    if (result.clauses["GROUP BY"]) {
      items.push({
        kw: "GROUP BY",
        text: `Gom các dòng khớp theo cột <span class="code-inline">${escapeHtml(result.clauses["GROUP BY"])}</span> trước khi tính hàm gộp.`
      });
    }
    items.push({
      kw: result.isDistinct ? "SELECT DISTINCT" : "SELECT",
      text: `${result.isDistinct ? "Loại bỏ bản ghi trùng và hiển thị" : "Chọn và hiển thị"} cột/biểu thức: <span class="code-inline">${escapeHtml(result.clauses.SELECT)}</span>.`
    });
    if (result.clauses["ORDER BY"]) {
      items.push({
        kw: "ORDER BY",
        text: `Sắp xếp kết quả theo <span class="code-inline">${escapeHtml(result.clauses["ORDER BY"])}</span>.`
      });
    }
    if (result.clauses.LIMIT) {
      items.push({
        kw: "LIMIT",
        text: `Giới hạn tối đa ${escapeHtml(result.clauses.LIMIT)} bản ghi đầu tiên.`
      });
    }

    $("explain-content").innerHTML = `
      <ul class="clause-list">
        ${items.map((it) => `<li class="clause-item"><span class="clause-kw">${it.kw}</span>${it.text}</li>`).join("")}
      </ul>
    `;
  }

  function showBanner(type, html) {
    const banner = $("feedback-banner");
    banner.hidden = false;
    banner.className = `lab-banner lab-banner--${type}`;
    banner.innerHTML = html;
  }

  function renderHistory() {
    const history = store.get(STORAGE_KEY_HISTORY, []);
    const container = $("history-content");
    if (!history.length) {
      container.innerHTML = `<div class="state-box state-box--empty"><span>Chưa có truy vấn nào được lưu trong phiên này.</span></div>`;
      return;
    }

    container.innerHTML = `
      <ul class="history-list">
        ${history
          .map(
            (item, idx) => `
          <li class="history-item">
            <div style="min-width: 0; flex: 1;">
              <div class="history-sql">${escapeHtml(item.sql)}</div>
              <div class="text-sm text-muted">${escapeHtml(item.executedAt)} · ${item.rowCount} dòng</div>
            </div>
            <div class="flex gap-2">
              <span class="badge ${item.status === "success" ? "badge-success" : "badge-danger"}">
                ${item.status === "success" ? "Thành công" : "Lỗi"}
              </span>
              <button type="button" class="btn btn-outline btn-sm" data-rerun-idx="${idx}">Nạp lại</button>
            </div>
          </li>
        `
          )
          .join("")}
      </ul>
    `;

    container.querySelectorAll("[data-rerun-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-rerun-idx"));
        $("sql-input").value = history[idx].sql;
        runCurrentSql({ saveHistory: false });
      });
    });
  }

  function pushHistory(sql, status, rowCount) {
    const log = App.db.sqlQueries;
    log.unshift({id:App.id(log), userId: App.me.id, sql, status, rowCount, executedAt:new Date().toISOString()});
    App.persist();
    const history = store.get(STORAGE_KEY_HISTORY, []);
    history.unshift({
      sql: sql.trim(),
      status,
      rowCount,
      executedAt: new Date().toLocaleTimeString("vi-VN")
    });
    store.set(STORAGE_KEY_HISTORY, history.slice(0, 8));
    renderHistory();
  }

  // ---------- 5. Hành động Chạy thử / Nộp bài / Gợi ý ----------
  function runCurrentSql({ saveHistory = true } = {}) {
    const sql = $("sql-input").value;
    try {
      const result = executeSql(sql);
      renderStreamMachine(result);
      renderExplanations(result);
      showBanner(
        "info",
        `<strong>Thực thi thành công:</strong> giữ <strong>${result.matchedCount}</strong> dòng khớp, loại <strong>${result.filteredCount}</strong> dòng, trả về <strong>${result.resultRows.length}</strong> bản ghi.`
      );
      if (saveHistory) pushHistory(sql, "success", result.resultRows.length);
      return result;
    } catch (err) {
      $("explain-content").textContent = "Sửa truy vấn để xem giải thích.";
      $("stream-summary-badge").className = "badge badge-danger";
      $("stream-summary-badge").textContent = "Lỗi SQL";
      $("stream-container").innerHTML = `
        <div class="state-box state-box--error" role="alert">
          <strong>Không thể thực thi truy vấn</strong>
          <span>${escapeHtml(err.message)}</span>
        </div>
      `;
      showBanner("error", `<strong>Lỗi cú pháp:</strong> ${escapeHtml(err.message)}`);
      if (saveHistory) pushHistory(sql, "error", 0);
      return null;
    }
  }

  function normalizeRowsForCompare(rows) {
    return rows
      .map((row) =>
        Object.values(row)
          .map((v) =>
            typeof v === "number" ? Number(v.toFixed(2)) : String(v ?? "").trim().toLowerCase()
          )
          .sort()
          .join("|")
      )
      .sort()
      .join("||");
  }

  function submitCurrentChallenge() {
    const userRes = runCurrentSql({ saveHistory: true });
    if (!userRes) return;

    const expectedRes = executeSql(currentChallenge.expectedSql);
    if (!expectedRes.resultRows.length) {
      showBanner("warning", "Dataset hiện tại không có dòng đáp án. Hãy kiểm tra dữ liệu mẫu trước khi chấm.");
      return;
    }
    const sameRowCount = userRes.resultRows.length === expectedRes.resultRows.length;
    const userColCount = userRes.resultRows.length
      ? Object.keys(userRes.resultRows[0]).length
      : 0;
    const expectedColCount = expectedRes.resultRows.length
      ? Object.keys(expectedRes.resultRows[0]).length
      : 0;

    const isCorrect =
      sameRowCount &&
      userColCount === expectedColCount &&
      normalizeRowsForCompare(userRes.resultRows) ===
        normalizeRowsForCompare(expectedRes.resultRows);

    App.record(currentChallenge.title, "sql", 5, $("sql-input").value, isCorrect);
    if (isCorrect) {
      const prog = getProgress();
      let gained = 0;
      if (!prog.solvedIds.includes(currentChallenge.id)) {
        prog.solvedIds.push(currentChallenge.id);
        const day = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
        const today = day(new Date());
        if (prog.lastDay !== today) prog.streak = prog.lastDay === today - 1 ? prog.streak + 1 : 1;
        prog.lastDay = today;
        prog.xp += 100;
        gained = 100;
        store.set(STORAGE_KEY_PROGRESS, prog);
      }
      updateHud();
      showBanner(
        "success",
        gained
          ? `<strong>CHÍNH XÁC (+100 XP):</strong> Bạn đã trả về đúng ${userRes.resultRows.length} bản ghi cho "${escapeHtml(currentChallenge.title)}".`
          : `<strong>CHÍNH XÁC:</strong> Bạn đã hoàn thành lại nhiệm vụ này đúng kết quả (${userRes.resultRows.length} bản ghi).`
      );
      notify(
        gained
          ? "Chính xác! Bạn nhận được +100 XP."
          : "Kết quả chính xác!",
        "success"
      );
    } else {
      showBanner(
        "warning",
        `<strong>Cần giải cứu:</strong> Kết quả hiện tại đang có <strong>${userRes.resultRows.length}</strong> dòng (${userColCount} cột), chưa khớp đáp án mong đợi (<strong>${expectedRes.resultRows.length}</strong> dòng, ${expectedColCount} cột). Hãy nhấn <strong>Gợi ý</strong> để kiểm tra lại.`
      );
      notify("Kết quả chưa khớp đáp án mong đợi.", "warning");
    }
  }

  function selectChallenge(id) {
    currentChallenge = CHALLENGES.find((c) => c.id === id) || CHALLENGES[0];
    hintLevel = 0;
    $("challenge-prompt").textContent = currentChallenge.prompt;
    $("btn-hint-sql").textContent = "Gợi ý (0/3)";
    $("hint-container").hidden = true;
    $("feedback-banner").hidden = true;
    updateHud();
  }

  function showNextHint() {
    if (hintLevel < 3) hintLevel++;
    $("btn-hint-sql").textContent = `Gợi ý (${hintLevel}/3)`;
    const hintBox = $("hint-container");
    hintBox.hidden = false;
    hintBox.innerHTML = currentChallenge.hints
      .slice(0, hintLevel)
      .map((h) => `<p style="margin-bottom: 6px;">${escapeHtml(h)}</p>`)
      .join("");
  }

  // ---------- 6. Nạp dữ liệu & Khởi động ----------
  async function loadDataset() {
    const sourceBadge = $("dataset-source-badge");
    if (App.db.customDataset || location.protocol === "file:") {
      dataset = App.db.dataset;
      sourceBadge.className = "badge badge-success";
      sourceBadge.textContent = App.db.customDataset ? "Dataset của lớp" : "Dữ liệu mẫu nội bộ";
      return;
    }
    try {
      const res = await fetch(DATASET_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      dataset = await res.json();
      sourceBadge.className = "badge badge-success";
      sourceBadge.textContent = "Đã nạp sql-sample.json";
    } catch {
      dataset = FALLBACK_DATASET;
      sourceBadge.className = "badge badge-pending";
      sourceBadge.textContent = "Dữ liệu mẫu nội bộ";
    }
  }

  async function init() {
    await loadDataset();
    App.validateQuery = executeSql;
    renderErdSchema();
    renderHistory();

    const select = $("challenge-select");
    select.innerHTML = CHALLENGES.map(
      (c) => `<option value="${c.id}">${escapeHtml(c.title)}</option>`
    ).join("");
    select.value = currentChallenge.id;
    selectChallenge(currentChallenge.id);
    $("sql-input").value = currentChallenge.starterSql;
    runCurrentSql({ saveHistory: false });

    const drafts = new Map();
    select.addEventListener("change", (e) => {
      drafts.set(currentChallenge.id, $("sql-input").value);
      selectChallenge(e.target.value);
      $("sql-input").value = drafts.get(currentChallenge.id) ?? currentChallenge.starterSql;
      document.querySelectorAll(".erd-card.is-active").forEach(card => card.classList.remove("is-active"));
      runCurrentSql({ saveHistory: false });
    });

    $("btn-load-sample").addEventListener("click", () => {
      $("sql-input").value = currentChallenge.starterSql;
      runCurrentSql({ saveHistory: false });
    });

    $("btn-reset-progress").addEventListener("click", () => {
      store.remove(STORAGE_KEY_PROGRESS);
      updateHud();
      showBanner("info", "Đã đặt lại XP và trạng thái hoàn thành bài tập về ban đầu.");
      notify("Đã đặt lại tiến độ thực hành.", "info");
    });

    $("btn-run-sql").addEventListener("click", () => runCurrentSql({ saveHistory: true }));
    $("btn-submit-sql").addEventListener("click", submitCurrentChallenge);
    $("btn-hint-sql").addEventListener("click", showNextHint);

    $("btn-toggle-explain").addEventListener("click", (e) => {
      const panel = $("explain-panel");
      const hidden = !panel.hidden;
      panel.hidden = hidden;
      e.target.setAttribute("aria-expanded", String(!hidden));
      e.target.textContent = hidden ? "Hiện giải thích mệnh đề" : "Ẩn giải thích mệnh đề";
    });

    $("btn-clear-history").addEventListener("click", () => {
      store.remove(STORAGE_KEY_HISTORY);
      App.db.sqlQueries = App.db.sqlQueries.filter(q=>q.userId!==App.me.id);
      App.persist();
      renderHistory();
      notify("Đã xóa lịch sử truy vấn.", "info");
    });

    $("sql-input").addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runCurrentSql({ saveHistory: true });
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();