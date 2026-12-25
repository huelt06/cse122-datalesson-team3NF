(() => {
  "use strict";
  const DL = window.DataLesson;
  const T = DL.teacher;
  const root = document.getElementById("teacher-content");
  const esc = T.escapeHtml;
  const decisions = ["passed", "failed", "rejected"];
  const criteria = {
    er: ["Đủ thực thể và thuộc tính", "Xác định đúng khóa chính", "Đúng bản số quan hệ", "Trình bày đúng khóa ngoại"],
    sql: ["Cú pháp hợp lệ", "Chọn đúng bảng và JOIN", "Lọc, nhóm và sắp xếp đúng", "Kết quả đúng yêu cầu"],
    normalization: ["Xác định đúng dạng chuẩn", "Phân rã đúng yêu cầu", "Kiểm tra nối không mất mát và phụ thuộc hàm", "Giải thích rõ lý do tách bảng"]
  };
  let db;
  let selected = Number(new URLSearchParams(location.search).get("submission"));
  let status = selected ? "all" : "pending";
  const work = new Map();
  const suggestions = new Map();
  const maxFor = s => {
    const max = Number(T.exerciseOf(db, s.exerciseId)?.maxScore);
    return Number.isFinite(max) && max > 0 ? max : 10;
  };
  const date = (s) => esc(T.formatDateTime(s));
  const title = (s) => T.exerciseOf(db, s.exerciseId)?.title ?? "Bài tập không còn trong ngân hàng";
  const person = (s) => T.userOf(db, s.studentId) ?? {};

  function renderList() {
    const query = T.normalizeText(root.querySelector('#grade-search').value);
    const list = db.submissions.filter(s => (status === "all" || s.status === status) && T.normalizeText(`${person(s).fullName ?? ""} ${title(s)}`).includes(query));
    list.sort((a, b) => (status === "pending" ? 1 : -1) * String(a.submittedAt ?? '').localeCompare(String(b.submittedAt ?? '')));
    if (!list.some(s => s.id === selected)) selected = list[0]?.id;
    root.querySelector('#grade-list').innerHTML = list.length ? list.map(s => `<button type="button" class="submission-item ${s.id === selected ? 'is-active' : ''}" data-submission="${Number(s.id)}" aria-pressed="${s.id === selected}"><span class="submission-item__row"><strong>${esc(person(s).fullName ?? 'Sinh viên')}</strong>${T.statusBadge(s.status)}</span><span class="submission-item__exercise">${esc(title(s))}</span><span class="submission-item__meta">${esc(person(s).className ?? '')} · ${date(s.submittedAt)} · ${T.fmtScore(s.score)}</span></button>`).join('') : '<div class="state-box state-box--empty">Không có bài nộp phù hợp.</div>';
    for (const option of root.querySelector('#grade-status').options) option.textContent = `${T.SUBMISSION_STATUS_LABELS[option.value] ?? 'Tất cả'} (${db.submissions.filter(s => option.value === 'all' || s.status === option.value).length})`;
    renderDetail(db.submissions.find(s => s.id === selected));
  }

  function autoReview(s, max) {
    const result = suggestions.get(s.id);
    return `<section class="answer-box mt-2" aria-label="Chấm tự động">
      <div class="btn-row"><button type="button" class="btn btn-outline" data-review="auto">Chấm tự động</button><span class="muted-note">Không thay đổi điểm đã lưu</span></div>
      <div role="status">${result ? `<p>${esc(result.note)}</p>${result.score !== undefined ? `<strong>Điểm đề xuất: ${T.fmtNum(result.score, 2)} / ${max}</strong>` : ''}` : ''}</div>
      ${result?.details?.length ? `<ul>${result.details.map(row => `<li><strong>${esc(row.name)}</strong>: ${esc(row.reason)}</li>`).join('')}</ul>` : ''}
      ${result?.score !== undefined ? '<button type="button" class="btn btn-primary btn-sm mt-1" data-review="apply-auto">Điền điểm và nhận xét đề xuất</button>' : ''}
    </section>`;
  }

  function renderDetail(s) {
    const box = root.querySelector('#grade-detail');
    if (!s) return DL.renderStateBox(box, {message:'Chọn một bài nộp để xem chi tiết.'});
    const u = person(s);
    const ex = T.exerciseOf(db, s.exerciseId);
    const archived = s.status === 'archived';
    const max = maxFor(s);
    const rubric = criteria[ex?.type] ?? criteria.er;
    const draft = work.get(s.id) ?? {decision: s.status, score: s.score ?? '', feedback: s.feedback ?? '', checks: s.rubricChecks ?? []};
    box.innerHTML = `<div class="grading-head"><div><strong>${esc(u.fullName ?? 'Sinh viên')}</strong><p class="muted-note">${esc(u.className ?? '')} · ${date(s.submittedAt)}</p></div>${T.statusBadge(s.status)}</div>
      <h3>${esc(title(s))}</h3><p>${esc(ex?.description ?? '')}</p><h4>Bài làm của sinh viên</h4><pre class="work-block ${ex?.type === 'sql' ? 'work-block--code' : ''}">${esc(s.content || 'Chưa có nội dung.')}</pre>
      ${ex?.solution ? `<details class="answer-box mt-2"><summary>Đáp án để đối chiếu</summary><p>${esc(ex.solution)}</p></details>` : ''}
      ${archived ? '' : autoReview(s, max)}
      ${archived ? `<div class="archived-note mt-2"><span>Điểm: ${T.fmtScore(s.score)} / ${max} · ${esc(s.feedback || 'Chưa có nhận xét')}</span><button type="button" class="btn btn-outline" data-review="restore">Khôi phục về chờ chấm</button></div>` : `<form id="grade-form" class="stack mt-2" novalidate>
        <fieldset><legend>Tiêu chí chấm</legend><div class="rubric-list">${rubric.map((c, i) => `<label class="rubric-item"><input type="checkbox" name="criterion" value="${i}" ${draft.checks.includes(i) ? 'checked' : ''}>${c}</label>`).join('')}</div><div class="rubric-summary"><span id="suggested-score"></span><button type="button" class="btn btn-outline btn-sm" data-review="suggest">Áp dụng điểm gợi ý</button></div></fieldset>
        <div class="form-grid"><div class="form-group"><label class="form-label" for="grade-decision">Kết quả</label><select class="form-control" id="grade-decision" name="decision"><option value="">Chọn kết quả</option>${decisions.map(v => `<option value="${v}" ${draft.decision === v ? 'selected' : ''}>${T.SUBMISSION_STATUS_LABELS[v]}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label" for="grade-score">Điểm (0–${max})</label><input class="form-control" id="grade-score" name="score" type="number" min="0" max="${max}" step="any" value="${esc(draft.score)}"></div>
        <div class="form-group form-group--full"><label class="form-label" for="grade-feedback">Nhận xét cho sinh viên</label><textarea class="form-control" id="grade-feedback" name="feedback" maxlength="1500">${esc(draft.feedback)}</textarea></div></div>
        <div class="btn-row"><button class="btn btn-primary" type="submit">Lưu kết quả chấm</button><button class="btn btn-outline" type="button" data-review="archive">Lưu trữ bài nộp</button></div></form>`}`;
    const form = root.querySelector('#grade-form');
    if (form) { DL.bindAutoClearValidation(form); syncDraft(form, max); }
  }

  function syncDraft(form, max) {
    const data = new FormData(form);
    const checks = data.getAll('criterion').map(Number);
    work.set(selected, {checks, decision: data.get('decision'), score: data.get('score'), feedback: data.get('feedback')});
    const score = Number((max * checks.length / criteria.er.length).toFixed(2));
    root.querySelector('#suggested-score').textContent = `Điểm gợi ý: ${score} / ${max}`;
    return score;
  }

  function persist(s, changes) {
    const next = {...db, submissions:db.submissions.map(item => item.id === s.id ? {...item, ...changes} : item)};
    if (!DL.api.save(next)) return T.toast('Không thể ghi dữ liệu vào LocalStorage.', 'error');
    db = next;
    work.delete(s.id);
    T.setSourceBadge('localStorage');
    T.updatePendingNav(db);
    const filter = root.querySelector('#grade-status');
    if (status !== 'all' && status !== changes.status) status = filter.value = changes.status === 'pending' ? 'pending' : 'all';
    renderList();
    if (selected === s.id) root.querySelector(`[data-submission="${s.id}"]`)?.focus();
    else filter.focus();
    T.toast(changes.status === 'archived' ? 'Đã lưu trữ bài nộp.' : changes.status === 'pending' ? 'Đã chuyển bài về hàng đợi.' : 'Đã lưu kết quả chính thức trên trình duyệt.', 'success');
  }

  root.addEventListener('click', event => {
    const linked = event.target.closest('[data-submission]');
    if (linked) { selected = Number(linked.dataset.submission); renderList(); root.querySelector(`[data-submission="${selected}"]`)?.focus(); return; }
    const action = event.target.closest('[data-review]')?.dataset.review;
    if (!action) return;
    const s = db.submissions.find(item => item.id === selected);
    if (!s) return;
    const form = root.querySelector('#grade-form');
    if (action === 'auto' && form) {
      syncDraft(form, maxFor(s));
      suggestions.set(s.id, DL.autoGrader.suggest(s, T.exerciseOf(db, s.exerciseId), maxFor(s)));
      renderDetail(s);
      (root.querySelector('[data-review="apply-auto"]') ?? root.querySelector('[data-review="auto"]')).focus();
    }
    if (action === 'apply-auto' && form) {
      const result = suggestions.get(s.id);
      if (result?.score === undefined) return;
      if ((form.elements.score.value || form.elements.feedback.value.trim()) && !confirm('Thay điểm và nhận xét trên biểu mẫu bằng đề xuất? Điểm đã lưu không thay đổi.')) return;
      form.elements.score.value = result.score;
      form.elements.feedback.value = result.feedback;
      DL.clearFormErrors(form);
      syncDraft(form, maxFor(s));
      form.elements.score.focus();
    }
    if (action === 'suggest' && form) {
      form.elements.score.value = syncDraft(form, maxFor(s));
      DL.clearFieldError(form.elements.score);
      form.elements.score.dispatchEvent(new Event('input', {bubbles:true}));
    }
    if (action === 'archive' && confirm('Lưu trữ bài nộp này? Nội dung và kết quả đã lưu được giữ lại.')) persist(s, {status:'archived'});
    if (action === 'restore') persist(s, {status:'pending'});
  });
  root.addEventListener('input', event => {
    const form = event.target.closest('#grade-form');
    if (form) syncDraft(form, maxFor(db.submissions.find(s => s.id === selected)));
  });
  root.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const {decision, score, feedback} = form.elements;
    const s = db.submissions.find(item => item.id === selected);
    const max = maxFor(s);
    DL.clearFormErrors(form);
    if (!decisions.includes(decision.value)) DL.setFieldError(decision, 'Hãy chọn kết quả.');
    if (score.value === '' || !Number.isFinite(score.valueAsNumber) || score.valueAsNumber < 0 || score.valueAsNumber > max) DL.setFieldError(score, `Điểm phải nằm trong khoảng 0–${max}.`);
    if (feedback.value.trim().length < (decision.value === 'passed' ? 5 : 15)) DL.setFieldError(feedback, 'Hãy viết nhận xét cụ thể để sinh viên biết cần sửa gì.');
    const invalid = form.querySelector('.is-invalid');
    if (invalid) return invalid.focus();
    persist(s, {status:decision.value, score:score.valueAsNumber, feedback:feedback.value.trim(), rubricChecks:new FormData(form).getAll('criterion').map(Number), gradedAt:new Date().toISOString(), gradedBy:2});
  });

  async function init() {
    try {
      const result = await DL.api.load(); db = result.db;
      T.setSourceBadge(result.source); T.updatePendingNav(db);
      root.innerHTML = `<div class="filter-bar"><label class="filter-field filter-field--grow">Tìm sinh viên hoặc bài tập<input class="form-control" id="grade-search" type="search"></label><label class="filter-field">Trạng thái<select class="form-control" id="grade-status">${['all', ...Object.keys(T.SUBMISSION_STATUS_LABELS)].map(v => `<option value="${v}">${v}</option>`).join('')}</select></label></div>
        <div class="teacher-grid teacher-grid--split"><section class="lab-panel"><header class="lab-panel-header"><h2 class="lab-panel-title">Danh sách bài nộp</h2></header><div class="lab-panel-body submission-list" id="grade-list"></div></section><section class="lab-panel"><header class="lab-panel-header"><h2 class="lab-panel-title">Chi tiết và kết quả</h2></header><div class="lab-panel-body" id="grade-detail"></div></section></div>`;
      const filter = root.querySelector('#grade-status'); filter.value = status;
      filter.addEventListener('change', () => { status = filter.value; renderList(); });
      root.querySelector('#grade-search').addEventListener('input', renderList);
      renderList();
    } catch (error) { T.renderError(root, error.message, init); }
  }
  init();
})();
