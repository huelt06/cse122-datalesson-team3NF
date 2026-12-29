const TYPES=[['er','ER'],['normalization','Chuẩn hóa'],['sql','SQL']],DIFF={easy:'Dễ',medium:'Trung bình',hard:'Khó'};
function list(){
  const q=$('#q').value.toLowerCase(),t=$('#type').value,c=$('#chap').value;
  $('#list').innerHTML=db.exercises.filter(x=>x.title.toLowerCase().includes(q)&&(!t||x.type==t)&&(!c||x.chapterId==c)).map(x=>`<article class="box card"><div><span class="tag blue">${x.type=='normalization'?'Chuẩn hóa · '+x.normalForm:x.type.toUpperCase()}</span><span class="tag ${{easy:'passed',medium:'pending',hard:'failed'}[x.difficulty]}">${DIFF[x.difficulty]}</span>${tag(x.status)}</div><h3>${esc(x.title)}</h3><p class="clamp">${esc(x.desc)}</p><small>Chương ${x.chapterId} · ${x.maxScore} điểm · ${db.submissions.filter(s=>s.exerciseId==x.id).length} bài nộp<br>Cập nhật ${when(x.updatedAt)}</small><div><button class="line" data-edit="${x.id}">Sửa</button><button class="line" data-toggle="${x.id}">${x.status=='active'?'Tắt':'Mở'}</button><button class="del" data-del="${x.id}">Xóa</button></div></article>`).join('')||'<p>Không tìm thấy bài tập.</p>';
}
function render(){
  $('#app').innerHTML=head('TASK-11 · teacher-exercise-build','Tạo bài tập','Soạn bài tập ER, SQL và chuẩn hóa theo từng chương, kèm đáp án tham khảo và thang điểm.','<button data-new>+ Tạo bài tập</button>')+
  `<div class="filters"><input id="q" placeholder="Tìm theo tiêu đề...">${sel('type',[['','Mọi loại'],...TYPES])}${sel('chap',[['','Mọi chương'],...db.chapters.map(c=>[c.id,'Chương '+c.id])])}</div><div class="cards" id="list"></div>`;
  $('#q').oninput=$('#type').onchange=$('#chap').onchange=list;list();
}
$('#app').onclick=e=>{const d=e.target.dataset,x=db.exercises.find(a=>a.id==(d.edit||d.toggle||d.del));
  if(d.toggle){x.status=x.status=='active'?'disabled':'active';save('Đã đổi trạng thái.');list()}
  if(d.del){if(db.submissions.some(s=>s.exerciseId==x.id))return alert('Bài đã có bài nộp, hãy dùng nút Tắt.');if(confirm('Xóa bài tập này?')){db.exercises.splice(db.exercises.indexOf(x),1);save('Đã xóa.');list()}}
  if(d.edit||'new' in d)modal(x?'Sửa bài tập':'Tạo bài tập',[['title','Tiêu đề'],['chapterId','Chương',db.chapters.map(c=>[c.id,c.title])],['type','Loại',TYPES],['normalForm','Dạng chuẩn (cho bài chuẩn hóa)',[['2NF','2NF'],['3NF','3NF'],['BCNF','BCNF']]],['difficulty','Độ khó',Object.entries(DIFF)],['maxScore','Điểm tối đa','number'],['desc','Đề bài','area'],['answer','Đáp án tham khảo','area']],x||{maxScore:10},v=>{
    Object.assign(v,{chapterId:+v.chapterId,maxScore:Math.min(100,Math.max(1,+v.maxScore)),normalForm:v.type=='normalization'?v.normalForm:null,updatedAt:new Date().toISOString()});
    x?Object.assign(x,v):db.exercises.push({id:nextId(db.exercises),status:'active',...v});save('Đã lưu bài tập.');list()})};
start(render);
