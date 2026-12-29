let cls='';
const mean=a=>a.length?a.reduce((t,v)=>t+v,0)/a.length:null;
function render(){
  const all=db.users.filter(u=>u.role=='student'),st=all.filter(u=>!cls||u.className==cls);
  const ex=id=>db.exercises.find(x=>x.id==id);
  const g=db.submissions.filter(s=>['passed','failed'].includes(s.status)&&st.some(u=>u.id==s.studentId)).map(s=>({...s,v:s.score/ex(s.exerciseId).maxScore*10,x:ex(s.exerciseId)}));
  const fmt=(a,n=1)=>mean(a)==null?'–':mean(a).toFixed(n);
  const weak=st.map(u=>({u,a:g.filter(s=>s.studentId==u.id).map(s=>s.v)})).filter(w=>w.a.length&&mean(w.a)<5);
  const bins=[[0,4,'0–<4','#ff6467'],[4,5,'4–<5','#ff8904'],[5,7,'5–<7','#fdb900'],[7,8.5,'7–<8.5','#00b8db'],[8.5,11,'8.5–10','#00c950']].map(([a,b,l,c])=>({l,c,n:g.filter(s=>s.v>=a&&s.v<b).length}));
  const max=Math.max(1,...bins.map(b=>b.n));
  $('#app').innerHTML=head('TASK-14 · teacher-class-analysis','Báo cáo phân tích lớp','Nhìn nhanh kết quả học tập theo lớp: phổ điểm, bài tập khó, chương yếu và sinh viên cần hỗ trợ. Điểm quy đổi về thang 10.',sel('cls',[['','Tất cả các lớp'],...[...new Set(all.map(u=>u.className))].map(c=>[c,c])],cls))+
  `<div class="stats">${[['Sinh viên',st.length,cls||'toàn bộ lớp','#2b7fff'],['Điểm TB',fmt(g.map(s=>s.v),2),g.length+' bài đã chấm','#8e51ff'],['Tỉ lệ đạt',g.length?Math.round(g.filter(s=>s.status=='passed').length/g.length*100)+'%':'–','trên bài đã chấm','#00c950'],['Cần hỗ trợ',weak.length,'sinh viên','#fe9a00']].map(([t,n,d,c])=>`<div class="box stat" style="--c:${c}">${t}<div class="big">${n}</div>${d}</div>`).join('')}</div>
  <div class="cards two-col"><section class="box card"><h3>Phổ điểm</h3><div class="hist">${bins.map(b=>`<div><b>${b.n}</b><i style="height:${b.n/max*180}px;background:${b.c}"></i><small>${b.l}</small></div>`).join('')}</div></section>
  <section class="box card"><h3>Điểm trung bình theo chương</h3>${db.chapters.map(c=>{const a=g.filter(s=>s.x.chapterId==c.id).map(s=>s.v),m=mean(a)||0;return `<div class="load"><p><span>C${c.id}. ${esc(c.title)}</span><b>${fmt(a)}</b></p><div class="bar"><i style="width:${m*10}%;background:${m<5?'#ff6467':m<8?'#00b8db':'#00c950'}"></i></div></div>`}).join('')}<div class="tiles">${[['er','ER'],['sql','SQL'],['normalization','Chuẩn hóa']].map(([k,t])=>`<div>${t}<b>${fmt(g.filter(s=>s.x.type==k).map(s=>s.v))}</b></div>`).join('')}</div></section></div>
  <section class="box card"><h3>Sinh viên cần hỗ trợ</h3>${weak.map(w=>`<p>${esc(w.u.fullName)} · ${esc(w.u.className)} · điểm TB ${fmt(w.a)}</p>`).join('')||'<p>Không có sinh viên nào dưới 5 điểm.</p>'}</section>`;
  $('#cls').onchange=e=>{cls=e.target.value;render()};
}
start(render);
