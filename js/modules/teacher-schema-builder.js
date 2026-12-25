/* =========================================================
   DataLesson (CSE122) — TASK-10: Xây schema mẫu (PK/FK & quan hệ)
   Tệp: js/modules/teacher-schema-builder.js
   Chức năng: C/R/U schema blueprint (Bản nháp / Đã xuất bản / Đã lưu trữ),
   dựng bảng + cột + PK/FK, vẽ ERD SVG và sinh SQL DDL trực tiếp.
   ========================================================= */

(() => {
  "use strict";

  const DL = window.DataLesson || {};
  const T = () => DL.teacher;

  const SQL_TYPES = [
    "INT",
    "VARCHAR(20)",
    "VARCHAR(50)",
    "VARCHAR(100)",
    "VARCHAR(150)",
    "TEXT",
    "DECIMAL(10,2)",
    "DATE",
    "BOOLEAN",
    "FLOAT"
  ];
  const IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
  const TEACHER_ID = 2;
  const FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "draft", label: "Bản nháp" },
    { key: "published", label: "Đã xuất bản" },
    { key: "archived", label: "Đã lưu trữ" }
  ];

  let db = null;
  let selectedId = null;
  let draft = null;
  let savedSnapshot = "";
  let listFilter = "all";
  let isCreating = false;
  let eventsBound = false;

  const esc = (value) => T().escapeHtml(value);
  const clone = (value) => JSON.parse(JSON.stringify(value));

  function truncate(text, max) {
    const str = String(text ?? "");
    return str.length > max ? `${str.slice(0, max - 1)}…` : str;
  }

  // ---------- Snapshot & trạng thái "chưa lưu" ----------
  function snapshotOf(d) {
    return JSON.stringify({
      title: d.title,
      chapterId: Number(d.chapterId),
      description: d.description || "",
      tables: d.tables
    });
  }

  function isDirty() {
    return Boolean(draft) && snapshotOf(draft) !== savedSnapshot;
  }

  function sortedBlueprints() {
    return (db.schemaBlueprints || [])
      .slice()
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
  }

  function countColumns(tables) {
    return (tables || []).reduce((sum, t) => sum + (t.columns ? t.columns.length : 0), 0);
  }

  // ---------- Tạo draft ----------
  function newDraft() {
    const usedNames = new Set(draft ? draft.tables.map((t) => t.name) : []);
    let tableName = "BangMoi";
    let n = 2;
    while (usedNames.has(tableName)) {
      tableName = `BangMoi${n}`;
      n += 1;
    }
    const firstChapter = (db.chapters || []).slice().sort((a, b) => a.order - b.order)[0];
    return {
      id: null,
      title: "",
      chapterId: firstChapter ? firstChapter.id : null,
      description: "",
      status: "draft",
      tables: [
        {
          name: tableName,
          columns: [{ name: "id", type: "INT", pk: true, fk: null }]
        }
      ]
    };
  }

  function draftFromBlueprint(bp) {
    return {
      id: bp.id,
      title: bp.title || "",
      chapterId: bp.chapterId,
      description: bp.description || "",
      status: bp.status || "draft",
      tables: clone(bp.tables || [])
    };
  }

  // ---------- Danh sách schema (cột trái) ----------
  function renderList() {
    const all = db.schemaBlueprints || [];
    const totalBadge = document.getElementById("schema-total-badge");
    if (totalBadge) totalBadge.textContent = `${all.length} schema`;

    const filterEl = document.getElementById("schema-filters");
    if (filterEl) {
      filterEl.innerHTML = FILTERS.map((f) => {
        const count = f.key === "all" ? all.length : all.filter((b) => b.status === f.key).length;
        const active = listFilter === f.key;
        return `<button type="button" class="tab-btn ${active ? "is-active" : ""}" data-filter="${f.key}" aria-pressed="${active}">${f.label}<span class="tab-count">${count}</span></button>`;
      }).join("");
    }

    const listEl = document.getElementById("schema-list");
    if (!listEl) return;
    const items = sortedBlueprints().filter((b) => listFilter === "all" || b.status === listFilter);
    if (!items.length) {
      listEl.innerHTML = `<div class="state-box state-box--empty"><span>Không có schema nào ở mục này.</span></div>`;
      return;
    }
    const dirty = isDirty();
    listEl.innerHTML = items.map((b) => {
      const active = !isCreating && selectedId === b.id;
      const tables = b.tables || [];
      const chapter = T().chapterOf(db, b.chapterId);
      return `
        <button type="button" class="schema-item ${active ? "is-active" : ""}" data-id="${b.id}" aria-pressed="${active}">
          <span class="schema-item__top">
            <span class="schema-item__title">${esc(b.title)}</span>
            ${T().statusBadge(b.status)}
          </span>
          <span class="schema-item__meta">
            <span>${tables.length} bảng · ${countColumns(tables)} cột</span>
            <span aria-hidden="true">·</span>
            <span>${chapter ? `Chương ${chapter.order}` : "Chưa gán chương"}</span>
            ${active && dirty ? `<span class="schema-item__dirty">● Chưa lưu</span>` : ""}
          </span>
        </button>`;
    }).join("");
  }

  // ---------- Trình dựng bảng & cột ----------
  function typeOptions(selected) {
    const types = SQL_TYPES.includes(selected) || !selected ? SQL_TYPES : [selected, ...SQL_TYPES];
    return types
      .map((t) => `<option value="${esc(t)}" ${t === selected ? "selected" : ""}>${esc(t)}</option>`)
      .join("");
  }

  function fkOptionsHtml(ti, col) {
    const parts = [`<option value="" ${!col.fk ? "selected" : ""}>— Không có khóa ngoại —</option>`];
    let found = !col.fk;
    draft.tables.forEach((table, idx) => {
      if (idx === ti || table.columns.filter((c) => c.pk).length !== 1) return;
      table.columns.filter((c) => c.pk && c.type === col.type).forEach((c) => {
        const value = `${table.name}.${c.name}`;
        const selected = Boolean(col.fk && col.fk.table === table.name && col.fk.column === c.name);
        if (selected) found = true;
        const label = `${table.name}.${c.name}${c.pk ? " (PK)" : ""}`;
        parts.push(`<option value="${esc(value)}" ${selected ? "selected" : ""}>${esc(label)}</option>`);
      });
    });
    if (!found && col.fk) {
      parts.push(
        `<option value="${esc(col.fk.table)}.${esc(col.fk.column)}" selected>${esc(col.fk.table)}.${esc(col.fk.column)} (không hợp lệ)</option>`
      );
    }
    return parts.join("");
  }

  function renderTableBuilder() {
    const container = document.getElementById("table-builder");
    if (!container || !draft) return;
    const disabled = draft.status === "archived" ? "disabled" : "";

    container.innerHTML = draft.tables.map((table, ti) => {
      const rows = table.columns.map((col, ci) => {
        const colLabel = col.name || `cột ${ci + 1}`;
        return `
          <div class="column-row" data-ci="${ci}">
            <input class="form-control col-name" data-field="col-name" data-prev="${esc(col.name)}" type="text"
              value="${esc(col.name)}" placeholder="ten_cot" maxlength="40" autocomplete="off" spellcheck="false"
              aria-label="Tên cột ${ci + 1} của bảng ${esc(table.name || `thứ ${ti + 1}`)}" ${disabled}>
            <select class="form-control col-type" data-field="col-type" aria-label="Kiểu dữ liệu của cột ${esc(colLabel)}" ${disabled}>
              ${typeOptions(col.type)}
            </select>
            <button type="button" class="pk-toggle" data-action="toggle-pk" aria-pressed="${col.pk ? "true" : "false"}"
              aria-label="Khóa chính cho cột ${esc(colLabel)}" title="Bật / tắt khóa chính (PK)" ${disabled}>PK</button>
            <select class="form-control col-fk" data-field="col-fk" aria-label="Khóa ngoại của cột ${esc(colLabel)}" ${disabled}>
              ${fkOptionsHtml(ti, col)}
            </select>
            <button type="button" class="icon-btn col-del" data-action="del-col" title="Xóa cột"
              aria-label="Xóa cột ${esc(colLabel)}" ${disabled}>×</button>
          </div>`;
      }).join("");

      const pkCount = table.columns.filter((c) => c.pk).length;
      const fkCount = table.columns.filter((c) => c.fk).length;
      return `
        <div class="entity-card" data-ti="${ti}">
          <div class="entity-card__head">
            <input type="text" class="entity-card__name" data-field="table-name" data-prev="${esc(table.name)}"
              value="${esc(table.name)}" placeholder="TenBang" maxlength="40" autocomplete="off" spellcheck="false"
              aria-label="Tên bảng ${ti + 1}" ${disabled}>
            <span class="pill">${table.columns.length} cột</span>
            <button type="button" class="icon-btn" data-action="del-table" title="Xóa bảng"
              aria-label="Xóa bảng ${esc(table.name || `thứ ${ti + 1}`)}" ${disabled}>×</button>
          </div>
          <div class="entity-card__body">
            <div class="column-head" aria-hidden="true">
              <span class="col-name">Tên cột</span>
              <span class="col-type">Kiểu dữ liệu</span>
              <span class="col-pk">PK</span>
              <span class="col-fk">Khóa ngoại (FK)</span>
              <span class="col-del"></span>
            </div>
            ${rows}
            <div class="entity-card__foot">
              <button type="button" class="btn btn-ghost btn-sm" data-action="add-col" ${disabled}>＋ Thêm cột</button>
              <span class="muted-note">${pkCount} PK · ${fkCount} FK</span>
            </div>
          </div>
        </div>`;
    }).join("");
  }

  // ---------- ERD SVG ----------
  function buildErdSvg(tables) {
    if (!tables.length) {
      return `<p class="muted-note" style="padding: 14px;">Chưa có bảng nào để vẽ sơ đồ.</p>`;
    }
    const BOX_W = 216;
    const HEAD_H = 32;
    const ROW_H = 22;
    const PAD_B = 8;
    const GAP_X = 104;
    const GAP_Y = 38;
    const MARGIN = 36;
    const cols = tables.length > 1 ? 2 : 1;

    const heights = tables.map((t) => HEAD_H + Math.max(t.columns.length, 1) * ROW_H + PAD_B);
    const colHeights = new Array(cols).fill(0);
    tables.forEach((t, i) => {
      const c = i % cols;
      colHeights[c] += heights[i] + (colHeights[c] ? GAP_Y : 0);
    });
    const maxColH = Math.max(...colHeights, 0);
    const totalW = MARGIN * 2 + cols * BOX_W + (cols - 1) * GAP_X;
    const totalH = MARGIN * 2 + maxColH;

    const colOffsets = new Array(cols).fill(MARGIN);
    const boxes = tables.map((t, i) => {
      const c = i % cols;
      const x = MARGIN + c * (BOX_W + GAP_X);
      const y = colOffsets[c];
      colOffsets[c] += heights[i] + GAP_Y;
      return { x, y, h: heights[i], w: BOX_W, table: t };
    });

    const pos = {};
    boxes.forEach((b) => {
      b.table.columns.forEach((col, j) => {
        const rowY = b.y + HEAD_H + j * ROW_H;
        pos[`${b.table.name}::${col.name}`] = {
          x: b.x,
          right: b.x + b.w,
          y: rowY + ROW_H / 2
        };
      });
    });

    const boxSvg = boxes.map((b) => {
      const t = b.table;
      const bodyH = b.h - HEAD_H;
      const body = `<path d="M ${b.x} ${b.y + HEAD_H} h ${b.w} v ${bodyH - 8} a 8 8 0 0 1 -8 8 h ${-(b.w - 16)} a 8 8 0 0 1 -8 -8 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>`;
      const header = `<path d="M ${b.x} ${b.y + 8} a 8 8 0 0 1 8 -8 h ${b.w - 16} a 8 8 0 0 1 8 8 v ${HEAD_H - 8} h ${-b.w} Z" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.2"/>`;
      const title = `<text x="${b.x + 12}" y="${b.y + 21}" font-family="Fira Code, Consolas, monospace" font-size="12.5" font-weight="700" fill="#1e3a8a">${esc(truncate(t.name || "Bang", 24))}</text>`;
      const rows = t.columns.map((col, j) => {
        const rowY = b.y + HEAD_H + j * ROW_H;
        let badge = "";
        if (col.pk) {
          badge = `<rect x="${b.x + 8}" y="${rowY + 3.5}" width="24" height="15" rx="3" fill="#fef3c7" stroke="#fcd34d"></rect><text x="${b.x + 20}" y="${rowY + 14.5}" text-anchor="middle" font-family="Fira Code, monospace" font-size="8.5" font-weight="700" fill="#92400e">PK</text>`;
        } else if (col.fk) {
          badge = `<rect x="${b.x + 8}" y="${rowY + 3.5}" width="24" height="15" rx="3" fill="#ede9fe" stroke="#c4b5fd"></rect><text x="${b.x + 20}" y="${rowY + 14.5}" text-anchor="middle" font-family="Fira Code, monospace" font-size="8.5" font-weight="700" fill="#5b21b6">FK</text>`;
        }
        const sep = j > 0 ? `<line x1="${b.x + 8}" y1="${rowY}" x2="${b.x + b.w - 8}" y2="${rowY}" stroke="#f1f5f9" stroke-width="1"/>` : "";
        return `${sep}${badge}<text x="${b.x + 38}" y="${rowY + 15}" font-family="Fira Code, Consolas, monospace" font-size="11" fill="#0f172a">${esc(truncate(col.name || "?", 17))}</text><text x="${b.x + b.w - 10}" y="${rowY + 15}" text-anchor="end" font-family="Fira Code, Consolas, monospace" font-size="9.5" fill="#64748b">${esc(truncate(col.type || "", 14))}</text>`;
      }).join("");
      return `<g>${body}${header}${title}${rows}</g>`;
    }).join("");

    const edgeParts = [];
    boxes.forEach((b) => {
      b.table.columns.forEach((col) => {
        if (!col.fk || !col.fk.table || !col.fk.column) return;
        const from = pos[`${b.table.name}::${col.name}`];
        const to = pos[`${col.fk.table}::${col.fk.column}`];
        if (!from || !to) return;

        let sx;
        let tx;
        let dxSign;
        let dxAbs;
        if (to.x === from.x) {
          if (to.right >= totalW - MARGIN - 1) {
            sx = from.right;
            tx = to.right;
            dxSign = 1;
          } else {
            sx = from.x;
            tx = to.x;
            dxSign = -1;
          }
          dxAbs = 26;
        } else if (to.x > from.x) {
          sx = from.right;
          tx = to.x;
          dxAbs = Math.max(40, Math.abs(tx - sx) * 0.45);
          dxSign = 1;
        } else {
          sx = from.x;
          tx = to.right;
          dxAbs = Math.max(40, Math.abs(sx - tx) * 0.45);
          dxSign = -1;
        }
        const sy = from.y;
        const ty = to.y;
        const p1x = sx + dxSign * dxAbs;
        const p2x = tx - dxSign * dxAbs;
        const mx = 0.125 * sx + 0.375 * p1x + 0.375 * p2x + 0.125 * tx;
        const my = 0.125 * sy + 0.375 * sy + 0.375 * ty + 0.125 * ty;

        edgeParts.push(`
          <path d="M ${sx} ${sy} C ${p1x} ${sy}, ${p2x} ${ty}, ${tx} ${ty}" fill="none" stroke="#6366f1" stroke-width="1.8" marker-end="url(#erd-arrow)" opacity="0.9"/>
          <circle cx="${sx}" cy="${sy}" r="3" fill="#6366f1"/>
          <rect x="${mx - 13}" y="${my - 16}" width="26" height="15" rx="4" fill="#eef2ff" stroke="#c7d2fe"></rect>
          <text x="${mx}" y="${my - 5}" text-anchor="middle" font-family="Fira Code, monospace" font-size="8.5" font-weight="700" fill="#4338ca">n–1</text>`);
      });
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" role="img"
      aria-label="Sơ đồ quan hệ gồm ${tables.length} bảng" style="width:${totalW}px;min-width:${Math.min(totalW, 520)}px">
      <defs>
        <marker id="erd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6366f1"></path>
        </marker>
      </defs>
      ${boxSvg}
      ${edgeParts.join("")}
    </svg>`;
  }

  // ---------- SQL DDL ----------
  function buildDdl(tables) {
    const blocks = [];
    const alters = [];

    tables.forEach((t, idx) => {
      const tName = (t.name || "").trim() || `Bang${idx + 1}`;
      const pkCols = t.columns.filter((c) => c.pk).map((c, i) => (c.name || "").trim() || `cot_${i + 1}`);
      const defs = [];
      if (pkCols.length > 1) {
        defs.push(`  CONSTRAINT pk_${tName} PRIMARY KEY (${pkCols.join(", ")})`);
      }
      t.columns.forEach((c, ci) => {
        const cName = (c.name || "").trim() || `cot_${ci + 1}`;
        let def = `  ${cName} ${c.type || "INT"}`;
        if (c.pk && pkCols.length === 1) def += " PRIMARY KEY";
        defs.push(def);
      });
      blocks.push(`CREATE TABLE ${tName} (\n${defs.join(",\n")}\n);`);

      t.columns.forEach((c) => {
        if (c.fk && c.fk.table && c.fk.column) {
          const cName = (c.name || "").trim() || "cot";
          alters.push(
            `ALTER TABLE ${tName}\n  ADD CONSTRAINT fk_${tName}_${cName} FOREIGN KEY (${cName}) REFERENCES ${c.fk.table} (${c.fk.column});`
          );
        }
      });
    });

    const sections = [...blocks];
    if (alters.length) {
      sections.push(`-- Ràng buộc khóa ngoại (FK)\n${alters.join("\n\n")}`);
    }
    return sections.join("\n\n");
  }

  function highlightSql(sql) {
    return esc(sql)
      .replace(/\b(CREATE TABLE|PRIMARY KEY|FOREIGN KEY|REFERENCES|CONSTRAINT|ALTER TABLE|ADD)\b/g, '<span class="kw">$1</span>')
      .replace(/\b(INT|VARCHAR\(\d+\)|TEXT|DECIMAL\(\d+,\d+\)|DATE|BOOLEAN|FLOAT)\b/g, '<span class="ktype">$1</span>')
      .replace(/(--[^\n]*)/g, '<span class="kstr">$1</span>');
  }

  function refreshPreviewsNow() {
    if (!draft) return;
    const erdEl = document.getElementById("erd-preview");
    if (erdEl) erdEl.innerHTML = buildErdSvg(draft.tables);
    const ddlEl = document.getElementById("ddl-preview");
    if (ddlEl) ddlEl.innerHTML = highlightSql(buildDdl(draft.tables));
  }

  const schedulePreview = DL.debounce ? DL.debounce(refreshPreviewsNow, 180) : refreshPreviewsNow;

  // ---------- Đồng bộ phần chrome của editor ----------
  function syncChrome() {
    if (!draft) return;
    const titleEl = document.getElementById("editor-heading");
    if (titleEl) titleEl.textContent = draft.title.trim() || "Schema mới";
    const statsEl = document.getElementById("editor-stats");
    if (statsEl) statsEl.textContent = `${draft.tables.length} bảng · ${countColumns(draft.tables)} cột`;
    const dirtyBadge = document.getElementById("dirty-badge");
    if (dirtyBadge) dirtyBadge.hidden = !isDirty();
    renderList();
  }

  // ---------- Render editor ----------
  function editorActionsHtml() {
    const status = draft.status;
    const parts = [];
    if (isCreating) {
      parts.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="cancel">Hủy</button>`);
    }
    if (status === "archived") {
      parts.push(`<button type="button" class="btn btn-primary btn-sm" data-action="restore">Khôi phục về nháp</button>`);
    } else if (status === "published") {
      parts.push(`<button type="button" class="btn btn-soft btn-sm" data-action="archive">Lưu trữ</button>`);
      parts.push(`<button type="button" class="btn btn-primary btn-sm" data-action="publish">Lưu cập nhật</button>`);
    } else {
      parts.push(`<button type="button" class="btn btn-soft btn-sm" data-action="archive">Lưu trữ</button>`);
      parts.push(`<button type="button" class="btn btn-primary btn-sm" data-action="publish">Xuất bản</button>`);
      parts.push(`<button type="button" class="btn btn-outline btn-sm" data-action="save-draft">Lưu nháp</button>`);
    }
    return parts.join("");
  }

  function renderEditor() {
    const wrap = document.getElementById("schema-editor-wrap");
    if (!wrap) return;
    if (!draft) {
      wrap.innerHTML = `
        <div class="lab-panel">
          <div class="lab-panel-body">
            <div class="state-box state-box--empty">
              <strong>Chưa có schema nào được chọn</strong>
              <span>Chọn một schema trong thư viện hoặc nhấn “Tạo schema mới”.</span>
            </div>
          </div>
        </div>`;
      return;
    }

    const archived = draft.status === "archived";
    const chapterOptions = (db.chapters || [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((c) => `<option value="${c.id}" ${Number(draft.chapterId) === c.id ? "selected" : ""}>Chương ${c.order}: ${esc(c.title)}</option>`)
      .join("");

    wrap.innerHTML = `
      <section class="lab-panel" aria-labelledby="editor-heading">
        <div class="editor-bar">
          <div class="editor-bar__info">
            <h2 class="editor-bar__title" id="editor-heading">Schema mới</h2>
            <span id="editor-status">${T().statusBadge(draft.status)}</span>
            <span class="pill" id="editor-stats"></span>
            <span class="badge badge-pending" id="dirty-badge" hidden>Chưa lưu</span>
          </div>
          <div class="btn-row" id="editor-actions">${editorActionsHtml()}</div>
        </div>
        <div class="lab-panel-body" style="display: grid; gap: 20px;">
          ${archived ? `<div class="lab-banner lab-banner--warning" role="status">Schema đang ở trạng thái <strong>Đã lưu trữ</strong> nên chỉ xem được. Nhấn <strong>Khôi phục về nháp</strong> để tiếp tục chỉnh sửa.</div>` : ""}

          <form id="schema-form" novalidate>
            <div class="heading-row">
              <h3 class="subheading">Thông tin schema</h3>
              <span class="muted-note">Tên bảng và tên cột chỉ gồm chữ, số, dấu gạch dưới (không dấu cách, không dấu tiếng Việt).</span>
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="sb-title">Tên schema <span aria-hidden="true">*</span></label>
                <input type="text" id="sb-title" class="form-control" data-field="title" value="${esc(draft.title)}"
                  placeholder="VD: Quản lý thư viện" maxlength="80" autocomplete="off" ${archived ? "disabled" : ""}>
              </div>
              <div class="form-group">
                <label class="form-label" for="sb-chapter">Chương học <span aria-hidden="true">*</span></label>
                <select id="sb-chapter" class="form-control" data-field="chapter" ${archived ? "disabled" : ""}>${chapterOptions}</select>
              </div>
              <div class="form-group form-group--full">
                <label class="form-label" for="sb-desc">Mô tả nghiệp vụ</label>
                <textarea id="sb-desc" class="form-control" data-field="description" rows="2" maxlength="400"
                  placeholder="Tóm tắt bài toán thực tế mà lược đồ này mô hình hóa..." ${archived ? "disabled" : ""}>${esc(draft.description || "")}</textarea>
              </div>
            </div>
          </form>

          <section aria-labelledby="tables-heading">
            <div class="heading-row">
              <h3 class="subheading" id="tables-heading">Bảng &amp; cột dữ liệu</h3>
              <button type="button" class="btn btn-outline btn-sm" id="btn-add-table" data-action="add-table" ${archived ? "disabled" : ""}>＋ Thêm bảng</button>
            </div>
            <div class="table-builder" id="table-builder"></div>
          </section>

          <section aria-labelledby="erd-heading">
            <div class="heading-row">
              <h3 class="subheading" id="erd-heading">Sơ đồ quan hệ (ERD)</h3>
              <span class="muted-note">Đường nối: khóa ngoại (FK) → khóa chính (PK) được tham chiếu</span>
            </div>
            <div id="erd-preview" class="erd-preview"></div>
            <div class="legend-row" aria-hidden="true">
              <span><i class="legend-swatch legend-swatch--pk"></i>PK — Khóa chính</span>
              <span><i class="legend-swatch legend-swatch--fk"></i>FK — Khóa ngoại</span>
              <span><i class="legend-swatch legend-swatch--rel"></i>Quan hệ n–1</span>
            </div>
          </section>

          <section aria-labelledby="ddl-heading">
            <div class="heading-row">
              <h3 class="subheading" id="ddl-heading">Xem trước SQL DDL</h3>
              <span class="muted-note">Sinh tự động từ bảng, khóa chính và khóa ngoại ở trên</span>
            </div>
            <pre class="ddl-block" id="ddl-preview" tabindex="0" aria-label="Câu lệnh SQL DDL sinh tự động từ schema"></pre>
          </section>
        </div>
      </section>`;

    renderTableBuilder();
    refreshPreviewsNow();
    syncChrome();
  }

  // ---------- Chọn / tạo schema ----------
  function confirmDiscard() {
    if (!isDirty() && !isCreating) return true;
    return window.confirm("Bạn có thay đổi chưa lưu ở schema hiện tại. Bỏ thay đổi và tiếp tục?");
  }

  function selectBlueprint(id, { force = false } = {}) {
    if (!force && !confirmDiscard()) return;
    const bp = (db.schemaBlueprints || []).find((b) => b.id === id);
    if (!bp) return;
    if (!bp.tables || !bp.tables.length) {
      bp.tables = [{ name: "BangMoi", columns: [{ name: "id", type: "INT", pk: true, fk: null }] }];
    }
    selectedId = bp.id;
    isCreating = false;
    draft = draftFromBlueprint(bp);
    savedSnapshot = snapshotOf(draft);
    renderEditor();
  }

  function startCreate({ force = false } = {}) {
    if (!force && !confirmDiscard()) return;
    selectedId = null;
    isCreating = true;
    draft = newDraft();
    savedSnapshot = snapshotOf(draft);
    renderEditor();
    const titleInput = document.getElementById("sb-title");
    if (titleInput) {
      titleInput.focus();
      titleInput.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }

  // ---------- Sửa dữ liệu trong draft ----------
  function refreshFkSelects() {
    const wrap = document.getElementById("schema-editor-wrap");
    if (!wrap) return;
    wrap.querySelectorAll(".col-fk").forEach((sel) => {
      const card = sel.closest(".entity-card");
      const row = sel.closest(".column-row");
      if (!card || !row) return;
      const ti = Number(card.dataset.ti);
      const ci = Number(row.dataset.ci);
      const col = draft.tables[ti] && draft.tables[ti].columns[ci];
      if (!col) return;
      sel.innerHTML = fkOptionsHtml(ti, col);
    });
  }

  function renameTable(ti, inputEl) {
    const table = draft.tables[ti];
    if (!table) return;
    const prev = inputEl.dataset.prev || "";
    const next = inputEl.value;
    table.name = next;
    if (prev !== next) {
      draft.tables.forEach((t) => {
        t.columns.forEach((c) => {
          if (c.fk && c.fk.table === prev) c.fk.table = next;
        });
      });
    }
    inputEl.dataset.prev = next;
    refreshFkSelects();
    syncChrome();
    schedulePreview();
  }

  function renameColumn(ti, ci, inputEl) {
    const table = draft.tables[ti];
    const col = table && table.columns[ci];
    if (!col) return;
    const prev = inputEl.dataset.prev || "";
    const next = inputEl.value;
    const tableName = table.name;
    col.name = next;
    if (prev !== next) {
      draft.tables.forEach((t) => {
        t.columns.forEach((c) => {
          if (c.fk && c.fk.table === tableName && c.fk.column === prev) c.fk.column = next;
        });
      });
    }
    inputEl.dataset.prev = next;
    refreshFkSelects();
    syncChrome();
    schedulePreview();
  }

  function uniqueColumnName(table) {
    const used = new Set(table.columns.map((c) => c.name));
    let n = table.columns.length + 1;
    let name = `cot_${n}`;
    while (used.has(name)) {
      n += 1;
      name = `cot_${n}`;
    }
    return name;
  }

  function handleAction(btn) {
    if (!draft) return;
    const action = btn.dataset.action;

    if (action === "save-draft") return saveDraft("draft");
    if (action === "publish") return saveDraft("published");
    if (action === "archive") return saveDraft("archived");
    if (action === "restore") return saveDraft("draft", { restored: true });
    if (action === "cancel") return selectFirstOrCreate();
    if (draft.status === "archived") return;

    const card = btn.closest(".entity-card");
    const row = btn.closest(".column-row");
    const ti = card ? Number(card.dataset.ti) : -1;
    const ci = row ? Number(row.dataset.ci) : -1;
    const table = draft.tables[ti];

    if (action === "add-table") {
      const used = new Set(draft.tables.map((t) => t.name));
      let n = draft.tables.length + 1;
      let name = n === 1 ? "BangMoi" : `BangMoi${n}`;
      while (used.has(name)) {
        n += 1;
        name = `BangMoi${n}`;
      }
      draft.tables.push({ name, columns: [{ name: "id", type: "INT", pk: true, fk: null }] });
      renderTableBuilder();
      refreshPreviewsNow();
      syncChrome();
      const cards = document.querySelectorAll("#table-builder .entity-card");
      const last = cards[cards.length - 1];
      if (last) {
        const nameInput = last.querySelector(".entity-card__name");
        if (nameInput) {
          nameInput.focus();
          nameInput.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }
      return;
    }

    if (!table) return;

    if (action === "del-table") {
      const tName = table.name || `thứ ${ti + 1}`;
      if (draft.tables.length === 1) {
        T().toast("Schema cần ít nhất một bảng — không thể xóa bảng cuối cùng.", "warning");
        return;
      }
      const hasRefs = draft.tables.some((t, idx) => idx !== ti && t.columns.some((c) => c.fk && c.fk.table === table.name));
      const extra = hasRefs ? " Các khóa ngoại đang tham chiếu tới bảng này cũng sẽ bị gỡ bỏ." : "";
      if (!window.confirm(`Xóa bảng “${tName}” khỏi schema?${extra}`)) return;
      draft.tables.splice(ti, 1);
      draft.tables.forEach((t) => {
        t.columns.forEach((c) => {
          if (c.fk && c.fk.table === table.name) c.fk = null;
        });
      });
      renderTableBuilder();
      refreshPreviewsNow();
      syncChrome();
      return;
    }

    if (action === "add-col") {
      const name = uniqueColumnName(table);
      table.columns.push({ name, type: "VARCHAR(100)", pk: false, fk: null });
      renderTableBuilder();
      refreshPreviewsNow();
      syncChrome();
      const rows = document.querySelectorAll(`#table-builder .entity-card[data-ti="${ti}"] .column-row .col-name`);
      const lastInput = rows[rows.length - 1];
      if (lastInput) {
        lastInput.focus();
        lastInput.select();
        lastInput.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      return;
    }

    if (action === "toggle-pk") {
      const col = table.columns[ci];
      if (!col) return;
      col.pk = !col.pk;
      const currentCol = table.columns.filter((c) => c.pk).length;
      btn.setAttribute("aria-pressed", String(col.pk));
      const footNote = card.querySelector(".entity-card__foot .muted-note");
      if (footNote) {
        const fkCount = table.columns.filter((c) => c.fk).length;
        footNote.textContent = `${currentCol} PK · ${fkCount} FK`;
      }
      refreshFkSelects();
      refreshPreviewsNow();
      syncChrome();
      return;
    }

    if (action === "del-col") {
      const col = table.columns[ci];
      if (!col) return;
      if (table.columns.length === 1) {
        T().toast("Mỗi bảng cần ít nhất một cột.", "warning");
        return;
      }
      const removedName = col.name;
      table.columns.splice(ci, 1);
      if (removedName) {
        draft.tables.forEach((t) => {
          t.columns.forEach((c) => {
            if (c.fk && c.fk.table === table.name && c.fk.column === removedName) c.fk = null;
          });
        });
      }
      renderTableBuilder();
      refreshPreviewsNow();
      syncChrome();
    }
  }

  // ---------- Kiểm tra hợp lệ ----------
  function validateDraft() {
    let firstInvalid = null;
    const fail = (el, message) => {
      if (!el) return;
      DL.setFieldError(el, message);
      if (!firstInvalid) firstInvalid = el;
    };

    const titleEl = document.getElementById("sb-title");
    const chapterEl = document.getElementById("sb-chapter");
    const title = draft.title.trim();

    if (!title) {
      fail(titleEl, "Vui lòng nhập tên schema.");
    } else if (title.length < 3) {
      fail(titleEl, "Tên schema cần ít nhất 3 ký tự.");
    } else if ((db.schemaBlueprints || []).some((b) => b.id !== draft.id && T().normalizeText(b.title) === T().normalizeText(title))) {
      fail(titleEl, "Tên schema này đã tồn tại — hãy chọn tên khác.");
    }
    if (!draft.chapterId) {
      fail(chapterEl, "Hãy chọn chương học cho schema.");
    }

    const cards = document.querySelectorAll("#table-builder .entity-card");
    const seenTables = new Map();

    draft.tables.forEach((table, ti) => {
      const card = cards[ti];
      const tableNameEl = card ? card.querySelector(".entity-card__name") : null;
      const tName = table.name.trim();

      if (!tName) {
        fail(tableNameEl, "Vui lòng nhập tên bảng.");
      } else if (!IDENT_RE.test(tName)) {
        fail(tableNameEl, "Tên bảng chỉ gồm chữ, số, dấu gạch dưới và không bắt đầu bằng số.");
      } else {
        const key = tName.toLowerCase();
        if (seenTables.has(key)) {
          fail(tableNameEl, `Tên bảng “${tName}” bị trùng với bảng khác.`);
        } else {
          seenTables.set(key, ti);
        }
      }

      const seenCols = new Set();
      let pkCount = 0;
      table.columns.forEach((col, ci) => {
        const row = card ? card.querySelectorAll(".column-row")[ci] : null;
        const nameEl = row ? row.querySelector(".col-name") : null;
        const fkEl = row ? row.querySelector(".col-fk") : null;
        const cName = col.name.trim();

        if (col.pk) pkCount += 1;

        if (!cName) {
          fail(nameEl, "Vui lòng nhập tên cột.");
        } else if (!IDENT_RE.test(cName)) {
          fail(nameEl, "Tên cột chỉ gồm chữ, số, dấu gạch dưới và không bắt đầu bằng số.");
        } else if (seenCols.has(cName.toLowerCase())) {
          fail(nameEl, `Tên cột “${cName}” bị trùng trong bảng ${tName || ti + 1}.`);
        } else {
          seenCols.add(cName.toLowerCase());
        }

        if (col.fk) {
          const tgtTable = draft.tables.find((t) => t.name === col.fk.table);
          const target = tgtTable?.columns.find((c) => c.name === col.fk.column);
          if (!target) {
            fail(fkEl, `Khóa ngoại tới ${col.fk.table}.${col.fk.column} không còn tồn tại — hãy chọn lại.`);
          } else if (tgtTable === table || !target.pk || tgtTable.columns.filter((c) => c.pk).length !== 1) {
            fail(fkEl, "Hãy chọn khóa chính một cột của bảng khác.");
          } else if (target.type !== col.type) {
            fail(fkEl, "Cột khóa ngoại và cột được tham chiếu phải cùng kiểu dữ liệu.");
          }
        }
      });

      if (table.columns.length === 0) {
        fail(tableNameEl, "Mỗi bảng cần ít nhất một cột.");
      } else if (pkCount === 0) {
        const firstColName = card ? card.querySelector(".column-row .col-name") : null;
        fail(firstColName, `Bảng “${tName || ti + 1}” cần ít nhất một cột được đánh dấu khóa chính (PK).`);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
      return false;
    }
    return true;
  }

  // ---------- Lưu ----------
  function saveDraft(status, { restored = false } = {}) {
    DL.clearFormErrors(document.getElementById("schema-form"));
    document.querySelectorAll("#table-builder .is-invalid").forEach((el) => DL.clearFieldError(el));
    if (!validateDraft()) {
      T().toast("Vui lòng kiểm tra các ô được đánh dấu đỏ trước khi lưu.", "error");
      return;
    }

    const now = new Date().toISOString();
    const tables = clone(draft.tables);
    const renameMap = new Map();
    tables.forEach((t) => {
      const oldName = t.name;
      t.name = t.name.trim();
      renameMap.set(oldName, t.name);
    });
    tables.forEach((t) => {
      t.columns.forEach((c, ci) => {
        c.name = c.name.trim() || `cot_${ci + 1}`;
        c.pk = Boolean(c.pk);
        if (c.fk) {
          c.fk = { table: renameMap.get(c.fk.table) || c.fk.table.trim(), column: c.fk.column.trim() };
        } else {
          c.fk = null;
        }
      });
    });

    const existingIndex = (db.schemaBlueprints || []).findIndex((b) => b.id === draft.id);
    const prevStatus = isCreating ? null : draft.status;
    const record = {
      id: draft.id || DL.api.nextId(db.schemaBlueprints || []),
      chapterId: Number(draft.chapterId),
      title: draft.title.trim(),
      description: (draft.description || "").trim(),
      entities: tables.map((t) => t.name),
      createdBy: TEACHER_ID,
      status,
      updatedAt: now,
      tables
    };

    const records = db.schemaBlueprints || [];
    const next = {
      ...db,
      schemaBlueprints: existingIndex >= 0
        ? records.map((entry, index) => index === existingIndex ? record : entry)
        : [...records, record]
    };
    if (!DL.api.save(next)) {
      T().toast("Không lưu được schema vào trình duyệt. Bản đang sửa vẫn được giữ để thử lại.", "error");
      return;
    }
    db = next;
    T().setSourceBadge("localStorage");
    selectedId = record.id;
    isCreating = false;
    draft = draftFromBlueprint(record);
    savedSnapshot = snapshotOf(draft);
    renderEditor();

    if (status === "archived") {
      T().toast(`Đã lưu trữ schema “${record.title}”.`, "success");
    } else if (status === "published") {
      T().toast(
        prevStatus === "published"
          ? `Đã cập nhật schema xuất bản “${record.title}”.`
          : `Đã xuất bản schema “${record.title}” cho học liệu mẫu.`,
        "success"
      );
    } else if (restored) {
      T().toast(`Đã khôi phục “${record.title}” về trạng thái Bản nháp.`, "success");
    } else {
      T().toast(`Đã lưu bản nháp schema “${record.title}”.`, "success");
    }
  }

  function selectFirstOrCreate() {
    const first = sortedBlueprints()[0];
    if (first) {
      selectBlueprint(first.id, { force: true });
    } else {
      startCreate({ force: true });
    }
  }

  // ---------- Gắn sự kiện (một lần) ----------
  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const newBtn = document.getElementById("btn-new-schema");
    if (newBtn) newBtn.addEventListener("click", () => { if (db) startCreate(); });

    const filterEl = document.getElementById("schema-filters");
    if (filterEl) {
      filterEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".tab-btn");
        if (!btn) return;
        listFilter = btn.dataset.filter || "all";
        renderList();
      });
    }

    const listEl = document.getElementById("schema-list");
    if (listEl) {
      listEl.addEventListener("click", (e) => {
        const item = e.target.closest(".schema-item");
        if (!item) return;
        selectBlueprint(Number(item.dataset.id));
      });
    }

    const wrap = document.getElementById("schema-editor-wrap");
    if (!wrap) return;

    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn || btn.disabled) return;
      handleAction(btn);
    });

    wrap.addEventListener("input", (e) => {
      const el = e.target;
      if (!draft) return;
      if (el.classList.contains("is-invalid")) DL.clearFieldError(el);
      if (draft.status === "archived") return;
      const field = el.dataset.field;

      if (field === "title") {
        draft.title = el.value;
        syncChrome();
      } else if (field === "description") {
        draft.description = el.value;
        syncChrome();
      } else if (field === "table-name") {
        const card = el.closest(".entity-card");
        if (card) renameTable(Number(card.dataset.ti), el);
      } else if (field === "col-name") {
        const card = el.closest(".entity-card");
        const row = el.closest(".column-row");
        if (card && row) renameColumn(Number(card.dataset.ti), Number(row.dataset.ci), el);
      }
    });

    wrap.addEventListener("change", (e) => {
      const el = e.target;
      if (!draft || draft.status === "archived") return;
      const field = el.dataset.field;

      if (field === "chapter") {
        draft.chapterId = Number(el.value);
        syncChrome();
        return;
      }

      const card = el.closest(".entity-card");
      const row = el.closest(".column-row");
      if (!card || !row) return;
      const ti = Number(card.dataset.ti);
      const ci = Number(row.dataset.ci);
      const table = draft.tables[ti];
      const col = table && table.columns[ci];
      if (!col) return;

      if (field === "col-type") {
        col.type = el.value;
        refreshFkSelects();
        syncChrome();
        schedulePreview();
      } else if (field === "col-fk") {
        const value = el.value;
        if (!value) {
          col.fk = null;
        } else {
          const dot = value.indexOf(".");
          col.fk = { table: value.slice(0, dot), column: value.slice(dot + 1) };
        }
        refreshPreviewsNow();
        syncChrome();
      }
    });

    window.addEventListener("beforeunload", (e) => {
      if (draft && isDirty()) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  // ---------- Khởi động ----------
  async function init() {
    bindEvents();
    const listEl = document.getElementById("schema-list");
    const wrap = document.getElementById("schema-editor-wrap");

    if (listEl) DL.renderStateBox(listEl, { type: "loading", message: "Đang tải thư viện schema..." });
    if (wrap) {
      wrap.innerHTML = `<div class="lab-panel"><div class="lab-panel-body"><div class="state-box state-box--loading"><div class="spinner" aria-hidden="true"></div><span>Đang nạp trình dựng schema...</span></div></div></div>`;
    }

    try {
      const result = await DL.api.load();
      db = result.db;
      T().setSourceBadge(result.source);
      T().updatePendingNav(db);
      listFilter = "all";
      if (!Array.isArray(db.schemaBlueprints)) db.schemaBlueprints = [];

      const first = sortedBlueprints()[0];
      if (first) {
        selectBlueprint(first.id, { force: true });
      } else {
        startCreate({ force: true });
      }
    } catch (err) {
      T().renderError(listEl, err && err.message, init);
      if (wrap) T().renderError(wrap, err && err.message, init);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
