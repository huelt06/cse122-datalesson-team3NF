(() => {
  'use strict';
  const DL = window.DataLesson;
  const T = DL.teacher;
  const root = document.getElementById('teacher-content');
  const esc = T.escapeHtml;
  const statuses = {pending:'#b45309', passed:'#15803d', failed:'#b91c1c', rejected:'#7c3aed', archived:'#64748b'};
  const panel = (title, body) => `<section class="lab-panel"><header class="lab-panel-header"><h2 class="lab-panel-title">${title}</h2></header><div class="lab-panel-body">${body}</div></section>`;
  const stat = (label, value, note) => `<article class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${note}</div></article>`;
  const empty = (message) => `<div class="state-box state-box--empty">${message}</div>`;

  function render(db) {
    const students = T.activeStudents(db);
    const courses = db.courses.filter(c => c.teacherId === 2 && c.status === 'active');
    const active = db.exercises.filter(e => e.status === 'active');
    const submissions = db.submissions;
    const pending = submissions.filter(s => s.status === 'pending').sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
    const name = id => esc(T.userOf(db, id)?.fullName ?? 'Sinh viên');
    const queue = pending.slice(0, 5).map(s => `<div class="queue-item"><div class="queue-item__main"><strong>${name(s.studentId)}</strong><span>${esc(T.exerciseOf(db, s.exerciseId)?.title ?? 'Bài nộp')} · ${esc(T.formatDateTime(s.submittedAt))}</span></div><a class="btn btn-primary btn-sm" href="teacher-grading.html?submission=${Number(s.id)}">Chấm ngay</a></div>`).join('');
    const skills = T.SKILL_META.map(skill => {
      const ids = new Set(db.exercises.filter(e => e.type === skill.key).map(e => e.id));
      const submitted = submissions.filter(s => s.status !== 'archived' && ids.has(s.exerciseId)).length;
      const participating = new Set(submissions.filter(s => ids.has(s.exerciseId) && s.status !== 'archived' && students.some(u => u.id === s.studentId)).map(s => s.studentId)).size;
      const pct = students.length ? Math.round(participating / students.length * 100) : 0;
      return `<div><div class="skill-row__top"><strong>${skill.label}</strong><span>${participating}/${students.length} sinh viên</span></div><progress aria-label="Sinh viên đã nộp bài ${skill.label}" value="${pct}" max="100" style="width:100%;accent-color:${skill.color}"></progress><div class="skill-row__meta">${submitted} bài nộp · ${active.filter(e => e.type === skill.key).length} đề đang hoạt động${skill.key === 'sql' ? ` · ${db.sqlQueries.length} lượt chạy SQL` : ''}</div></div>`;
    }).join('');
    let offset = 0;
    const counts = Object.entries(statuses).map(([key, color]) => ({key, color, n:submissions.filter(s => s.status === key).length}));
    const ring = counts.filter(s => s.n).map(({color,n}) => {
      const length = n / submissions.length * 100;
      const segment = `<circle cx="64" cy="64" r="51" pathLength="100" stroke="${color}" stroke-dasharray="${length} ${100-length}" stroke-dashoffset="${-offset}"/>`;
      offset += length;
      return segment;
    }).join('');
    const breakdown = `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 128 128" fill="none" stroke-width="14" aria-hidden="true"><circle cx="64" cy="64" r="51" stroke="#e2e8f0"/>${ring}</svg><div class="donut-center"><strong>${submissions.length}</strong><span>Bài nộp</span></div></div><ul class="legend-list">${counts.map(s => `<li><span class="legend-dot" style="background:${s.color}"></span>${T.SUBMISSION_STATUS_LABELS[s.key]} <b>${s.n}</b></li>`).join('')}</ul></div>`;
    const activity = [...submissions.map(s => ({id:s.studentId, at:s.submittedAt, label:'Nộp bài', target:T.exerciseOf(db,s.exerciseId)?.title})), ...db.sqlQueries.map(q => ({id:q.userId, at:q.executedAt, label:'Chạy SQL', target:q.status === 'success' ? 'Thành công' : 'Có lỗi'}))].sort((a,b) => b.at.localeCompare(a.at)).slice(0,6);
    root.innerHTML = `<div class="stat-grid">${stat('Học phần đang dạy',courses.length,'Học phần hoạt động')}${stat('Sinh viên đang hoạt động',students.length,`${new Set(students.map(u=>u.className)).size} lớp`)}${stat('Bài tập hoạt động',active.length,'ER · SQL · Chuẩn hóa')}${stat('Bài chờ chấm',pending.length,'Ưu tiên bài nộp sớm')}</div>
      <div class="teacher-grid teacher-grid--dash"><div class="stack">${panel('Hàng đợi chấm bài', queue ? `<div class="queue-list">${queue}</div><a class="btn btn-outline btn-sm mt-2" href="teacher-grading.html">Mở danh sách chấm bài</a>` : empty('Không có bài chờ chấm.'))}${panel('Mức độ thực hành',`<div class="skill-bars">${skills}</div>`)}${panel('Học phần phụ trách',courses.length ? `<div class="course-list">${courses.map(c=>`<div class="course-item"><span class="course-code">${esc(c.code)}</span><div class="course-item__main"><strong>${esc(c.title)}</strong><span>${Number(c.credits)} tín chỉ · ${db.chapters.filter(ch=>ch.courseId===c.id).length} chương</span></div></div>`).join('')}</div>` : empty('Chưa có học phần hoạt động.'))}</div>
      <div class="stack">${panel('Trạng thái bài nộp',breakdown)}${panel('Hoạt động gần đây',activity.length ? `<ul class="timeline">${activity.map(a=>`<li class="timeline-item"><span class="timeline-dot" aria-hidden="true">${a.label === 'Chạy SQL' ? 'SQL' : 'BT'}</span><div class="timeline-item__body"><strong>${name(a.id)}</strong> · ${a.label}<div>${esc(a.target ?? '')}</div><time>${esc(T.formatDateTime(a.at))}</time></div></li>`).join('')}</ul>` : empty('Chưa có hoạt động.'))}${panel('Lối tắt', '<div class="quick-links"><a class="quick-link" href="teacher-schema-builder.html">Xây schema mẫu</a><a class="quick-link" href="teacher-exercise-build.html">Tạo bài tập</a><a class="quick-link" href="teacher-grading.html">Chấm bài</a><a class="quick-link" href="teacher-class-analysis.html">Phân tích lớp</a></div>')}</div></div>`;
  }

  async function init() {
    try {
      const {db, source} = await DL.api.load();
      T.setSourceBadge(source); T.updatePendingNav(db); render(db);
    } catch (error) { T.renderError(root, error.message, init); }
  }
  init();
})();
