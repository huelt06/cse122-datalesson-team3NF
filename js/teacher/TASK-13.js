start(()=>{
  const user=id=>db.users.find(u=>u.id==id),ex=id=>db.exercises.find(x=>x.id==id);
  const wait=db.submissions.filter(s=>s.status=='pending');
  const done=db.submissions.filter(s=>['passed','failed'].includes(s.status));
  const students=db.users.filter(u=>u.role=='student'&&u.status=='active');
  const avg=done.length?(done.reduce((t,s)=>t+s.score/ex(s.exerciseId).maxScore*10,0)/done.length).toFixed(1):'–';
  const pass=done.length?Math.round(done.filter(s=>s.status=='passed').length/done.length*100)+'%':'–';
  $('#hello').textContent='Xin chào, '+(db.users.find(u=>u.role=='teacher')?.fullName||'Giảng viên');
  $('#sub').textContent=`Bạn có ${wait.length} bài nộp đang chờ chấm. Theo dõi lớp học, xây dựng học liệu và chấm bài ở một nơi.`;
  $('#stats').innerHTML=[['Sinh viên đang học',students.length,new Set(students.map(u=>u.className)).size+' lớp','#2b7fff'],['Chờ chấm',wait.length,'bài nộp mới','#fe9a00'],['Điểm trung bình',avg,done.length+' bài đã chấm','#8e51ff'],['Tỉ lệ đạt',pass,'trên bài đã chấm','#00c950']].map(([t,n,d,c])=>`<div class="box stat" style="--c:${c}">${t}<div class="big">${n}</div>${d}</div>`).join('');
  $('#list').innerHTML=wait.map(s=>{const u=user(s.studentId),x=ex(s.exerciseId);
    return `<div class="row"><span class="avatar">${esc(u.fullName.trim().split(' ').pop()[0])}</span><div><strong>${esc(x.title)}</strong><small>${esc(u.fullName)} · ${esc(u.className)}</small></div><span class="tag">${x.type=='normalization'?'NF':x.type.toUpperCase()}</span><a class="btn" href="TASK-12.html">Chấm</a></div>`}).join('')||'<p>Đã chấm hết bài.</p>';
  $('#load').innerHTML=db.exercises.map(x=>{const all=db.submissions.filter(s=>s.exerciseId==x.id),w=all.filter(s=>s.status=='pending').length,p=n=>all.length?n/all.length*100:0;
    return `<div class="load"><p><span>${esc(x.title)}</span>${all.length}</p><div class="bar"><i style="width:${p(all.length-w)}%"></i><i style="width:${p(w)}%"></i></div></div>`}).join('');
});
