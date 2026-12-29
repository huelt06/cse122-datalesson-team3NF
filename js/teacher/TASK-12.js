let tab='pending',cur=null,only='';
const user=id=>db.users.find(u=>u.id==id),ex=id=>db.exercises.find(x=>x.id==id);
const sqlForm=s=>s.trim().replace(/;+$/,'').split(/('[^']*')/).map((p,i)=>i%2?p:p.toLowerCase().replace(/\s+/g,' ').replace(/ ?([(),=<>]) ?/g,'$1')).join('').trim();
const tables=s=>[...new Set(s.split('\n').filter(l=>l.trim()).map(l=>(l.match(/\((.*)\)/)?.[1]??l).toLowerCase().split(',').map(x=>x.trim()).filter(Boolean).sort().join(',')))];
function ratio(x,ans){
  if(x.type=='sql')return sqlForm(x.answer)==sqlForm(ans)?1:0;
  const k=tables(x.answer),a=tables(ans);return k.filter(t=>a.includes(t)).length/Math.max(k.length,a.length);
}
function render(){
  const n=s=>db.submissions.filter(x=>!s||x.status==s).length;
  const c=db.submissions.find(x=>x.id==cur),x=c&&ex(c.exerciseId);
  $('#app').innerHTML=head('TASK-12 · teacher-grading','Chấm bài','Xem bài làm của sinh viên cạnh đáp án tham khảo, nhập điểm và nhận xét. Điểm từ 50% thang điểm được tính là đạt.',`<button id="auto" class="teal">Tự động chấm ${n('pending')} bài chờ</button>`)+
  `<div class="grading"><section><div>${[['pending','Chờ chấm'],['passed','Đạt'],['failed','Chưa đạt'],['rejected','Từ chối'],['','Tất cả']].map(([k,t])=>`<button class="chip ${tab==k?'on':''}" data-tab="${k}">${t} ${n(k)}</button>`).join('')}</div>${sel('only',[['','Tất cả bài tập'],...db.exercises.map(e=>[e.id,e.title])],only)}<div class="subs">${db.submissions.filter(s=>(!tab||s.status==tab)&&(!only||s.exerciseId==only)).map(s=>`<article class="box sub" data-id="${s.id}">${tag(s.status)}<strong>${esc(user(s.studentId).fullName)}</strong><br>${esc(ex(s.exerciseId).title)}<br><small>${esc(user(s.studentId).className)} · ${when(s.submittedAt)}</small></article>`).join('')||'<p>Không có bài nào.</p>'}</div></section>`+
  (c?`<form id="form" class="box"><h3>${esc(user(c.studentId).fullName)}: ${esc(x.title)}</h3><label>Bài làm<textarea rows="5" readonly>${esc(c.answer)}</textarea></label><label>Đáp án tham khảo<textarea rows="5" readonly>${esc(x.answer)}</textarea></label><label>Điểm (tối đa ${x.maxScore})<input name="score" type="number" step="0.5" min="0" max="${x.maxScore}" value="${c.score??''}"></label><label>Nhận xét<textarea name="feedback" rows="3">${esc(c.feedback)}</textarea></label><button>Lưu điểm</button><button class="del" value="rejected">Từ chối</button></form>`:'<div class="empty">Chọn một bài nộp ở danh sách bên trái để bắt đầu chấm.</div>')+'</div>';
  $('#only').onchange=e=>{only=e.target.value;render()};
  if(c)$('#form').onsubmit=e=>{e.preventDefault();const f=e.target.elements,no=e.submitter.value=='rejected',score=f.score.value;
    if(!no&&score==='')return $('#msg').textContent='Hãy nhập điểm.';
    Object.assign(c,{score:no?0:+score,status:no?'rejected':+score>=x.maxScore/2?'passed':'failed',feedback:f.feedback.value.trim()});cur=null;save('Đã lưu kết quả chấm.');render()};
}
$('#app').onclick=e=>{const d=e.target.dataset,s=e.target.closest('.sub');
  if('tab' in d){tab=d.tab;cur=null;render()}
  else if(s){cur=s.dataset.id;render()}
  else if(e.target.id=='auto'){autoGrade();render()}};
// Tự chấm bài đang chờ. Bài không có đáp án, hoặc SQL khác đáp án, được giữ lại cho giảng viên
function autoGrade(){
  let n=0;
  db.submissions.filter(s=>s.status=='pending').forEach(s=>{const x=ex(s.exerciseId);if(!x.answer||!s.answer)return;
    const r=ratio(x,s.answer);if(x.type=='sql'&&!r)return;
    const score=Math.round(r*x.maxScore*2)/2;Object.assign(s,{score,status:score>=x.maxScore/2?'passed':'failed',feedback:`Chấm tự động: khớp ${Math.round(r*100)}% đáp án.`});n++});
  const left=db.submissions.filter(s=>s.status=='pending').length;
  if(n){tab='';save(`Đã tự động chấm ${n} bài, còn ${left} bài cần xem tay.`)}
}
start(()=>{autoGrade();render()});
