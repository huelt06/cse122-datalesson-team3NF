(() => {
  'use strict';
  const DL = window.DataLesson;
  const T = DL.teacher;
  const root = document.getElementById('teacher-content');
  const esc = T.escapeHtml;
  const avg = rows => rows.length ? rows.reduce((sum, s) => sum + s.normalized, 0) / rows.length : null;
  const display = n => n === null ? '—' : T.fmtNum(n);
  const panel = (title, content) => `<section class="lab-panel"><header class="lab-panel-header"><h2 class="lab-panel-title">${title}</h2></header><div class="lab-panel-body">${content}</div></section>`;
  const stat = (label, value) => `<article class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div></article>`;

  function radar(skills) {
    const point = (i, factor) => {
      const angle = -Math.PI/2 + 2 * Math.PI * i / 3;
      return `${150 + 92 * factor * Math.cos(angle)},${124 + 92 * factor * Math.sin(angle)}`;
    };
    const points = fn => skills.map((_, i) => point(i, fn(i))).join(' ');
    const complete = skills.every(s => s.value !== null);
    return `<div class="radar-wrap"><svg viewBox="0 0 300 230" aria-hidden="true">${[0.25, 0.5, 0.75, 1].map(scale => `<polygon points="${points(() => scale)}" fill="none" stroke="#cbd5e1"/>`).join('')}${skills.map((s, i) => `<polyline points="150,124 ${point(i,1)}" stroke="${s.color}"/>`).join('')}${complete ? `<polygon points="${points(i => skills[i].value/10)}" fill="#bfdbfe" fill-opacity=".7" stroke="#2563eb" stroke-width="2"/>` : ''}${skills.map((s,i) => s.value === null ? '' : `<circle cx="${point(i,s.value/10).split(',')[0]}" cy="${point(i,s.value/10).split(',')[1]}" r="5" fill="${s.color}"/>`).join('')}</svg><div class="radar-legend">${skills.map(s => `<div class="radar-legend__item"><span class="radar-legend__dot" style="background:${s.color}"></span><div class="radar-legend__text"><strong>${s.label}</strong><span>${s.count} bài có điểm</span></div><b>${display(s.value)}</b></div>`).join('')}</div></div>`;
  }

  function cell(rows) {
    const value = avg(rows.filter(s => s.normalized !== null));
    if (value === null) return rows.some(s=>s.status === 'pending') ? '<span class="heat-cell heat-cell--pending">Chờ</span>' : '<span class="heat-cell heat-cell--none">—</span>';
    const level = value >= 8 ? 'high' : value >= 6 ? 'good' : value >= 4 ? 'mid' : 'low';
    return `<span class="heat-cell heat-cell--${level}">${display(value)}</span>`;
  }

  function report(db, students) {
    const chapters = [...db.chapters].sort((a,b) => a.order-b.order);
    const ids = new Set(students.map(u => u.id));
    const exercises = new Map(db.exercises.map(e => [e.id,e]));
    const submissions = db.submissions.filter(s => s.status !== 'archived' && ids.has(s.studentId)).map(s => {
      const ex = exercises.get(s.exerciseId);
      return {...s, chapter:ex?.chapterId, type:ex?.type, normalized:s.status !== 'pending' && typeof s.score === 'number' && ex?.maxScore > 0 ? Math.min(10,Math.max(0, s.score/ex.maxScore*10)) : null};
    });
    const queries = db.sqlQueries.filter(q => ids.has(q.userId));
    const graded = submissions.filter(s => s.normalized !== null);
    const pass = rows => rows.length ? `${Math.round(100*rows.filter(s=>s.status==='passed').length/rows.length)}%` : '—';
    const skills = T.SKILL_META.map(s => { const rows = graded.filter(x=>x.type===s.key); return {...s, value:avg(rows), count:rows.length}; });
    const byChapter = chapters.map(c => ({...c,value:avg(graded.filter(s=>s.chapter===c.id))}));
    const rows = students.map(u => {
      const items = submissions.filter(s=>s.studentId===u.id);
      const scored = items.filter(s=>s.normalized !== null);
      return {u,items,scored,value:avg(scored),runs:queries.filter(q=>q.userId===u.id).length};
    }).sort((a,b)=>(b.value ?? -1)-(a.value ?? -1));
    const heatmap = `<div class="heatmap-wrap" tabindex="0" aria-label="Cuộn ngang để xem tất cả chương"><table class="heatmap"><thead><tr><th scope="col" class="heat-student">Sinh viên</th>${chapters.map(c=>`<th scope="col" title="${esc(c.title)}">Chương ${Number(c.order)}</th>`).join('')}<th scope="col">Trung bình</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row" class="heat-student">${esc(r.u.fullName)}</th>${chapters.map(c=>`<td>${cell(r.items.filter(s=>s.chapter===c.id))}</td>`).join('')}<td>${cell(r.items)}</td></tr>`).join('')}</tbody></table></div><p class="muted-note mt-2">Điểm quy đổi /10: dưới 4 · 4 đến dưới 6 · 6 đến dưới 8 · từ 8. “Chờ” là chưa có điểm, “—” là chưa có dữ liệu.</p>`;
    const ranking = `<div class="table-wrap" tabindex="0" aria-label="Cuộn ngang để xem bảng chi tiết"><table class="data-table rank-table"><thead><tr>${['Sinh viên','Đã nộp','Điểm TB','Tỉ lệ đạt','Lượt chạy SQL'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${esc(r.u.fullName)} <span class="pill">${esc(r.u.className ?? '')}</span></th><td>${r.items.length}</td><td>${display(r.value)}</td><td>${pass(r.scored)}</td><td>${r.runs}</td></tr>`).join('')}</tbody></table></div>`;
    const support = rows.filter(r => !r.items.length || (r.value !== null && r.value < 6.5) || r.items.filter(s=>s.status==='failed').length >= 2);
    const lowest = byChapter.filter(c=>c.value !== null).sort((a,b)=>a.value-b.value)[0];
    const insights = `${lowest ? `<div class="insight-item insight-item--info">Ưu tiên ôn chương ${Number(lowest.order)}: ${esc(lowest.title)} (${display(lowest.value)}/10).</div>` : ''}${support.map(r=>`<div class="insight-item insight-item--warn"><div><strong>${esc(r.u.fullName)}</strong><span>${!r.items.length ? 'Chưa nộp bài.' : `Cần hỗ trợ thêm (${display(r.value)}/10).`}</span></div></div>`).join('') || '<p class="muted-note">Chưa có sinh viên cần hỗ trợ theo ngưỡng của báo cáo.</p>'}`;
    if (!students.length) return '<div class="state-box state-box--empty">Không có sinh viên trong lớp này.</div>';
    return `<div class="stat-grid">${stat('Sĩ số',students.length)}${stat('Điểm trung bình /10',display(avg(graded)))}${stat('Tỉ lệ đạt',pass(graded))}${stat('Lượt chạy SQL',queries.length)}</div><div class="stack"><div class="analysis-grid">${panel('Năng lực ER · SQL · Chuẩn hóa',radar(skills))}${panel('Điểm theo chương',`<div class="chapter-bars">${byChapter.map(c=>`<div><div class="chapter-row__top"><strong>Chương ${Number(c.order)}: ${esc(c.title)}</strong><span>${c.value === null ? 'Chưa có điểm' : `${display(c.value)}/10`}</span></div>${c.value === null ? '' : `<progress style="width:100%" aria-label="Điểm chương ${Number(c.order)}" max="10" value="${c.value}"></progress>`}</div>`).join('')}</div>`)}</div>${panel('Heatmap tiến độ theo chương',heatmap)}${panel('Chi tiết sinh viên',ranking)}${panel('Gợi ý hỗ trợ',`<div class="insight-list">${insights}</div>`)}</div>`;
  }

  async function init() {
    try {
      const {db,source} = await DL.api.load();
      T.setSourceBadge(source); T.updatePendingNav(db);
      const students = T.activeStudents(db);
      const classes = [...new Set(students.map(u=>u.className).filter(Boolean))].sort();
      root.innerHTML = `<div class="filter-bar no-print"><label class="filter-field">Chọn lớp<select class="form-control" id="class-filter"><option value="">Tất cả lớp</option>${classes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label><button type="button" class="btn btn-outline" id="print-report">In báo cáo</button></div><p class="print-only" id="print-class"></p><div id="analysis-report"></div>`;
      const filter = root.querySelector('#class-filter');
      const render = () => {
        root.querySelector('#analysis-report').innerHTML = report(db, students.filter(u=>!filter.value || u.className === filter.value));
        root.querySelector('#print-class').textContent = `Phạm vi: ${filter.value || 'Tất cả lớp'}`;
      };
      filter.addEventListener('change',render);
      root.querySelector('#print-report').addEventListener('click', () => window.print());
      render();
    } catch (error) { T.renderError(root,error.message,init); }
  }
  init();
})();
