function render(){
  $('#app').innerHTML=head('TASK-10 · teacher-schema-builder','Xây schema mẫu','Thiết kế các lược đồ cơ sở dữ liệu mẫu (bảng, khóa chính, khóa ngoại) để dùng làm đề bài ER và SQL cho sinh viên.','<button data-new>+ Tạo schema mới</button>')+
  `<div class="cards two-col">${db.schemaBlueprints.map(s=>`<article class="box card">${tag(s.status)}<h3>${esc(s.title)}</h3><small>${esc(db.chapters.find(c=>c.id==s.chapterId)?.title)}</small><p>${esc(s.desc)}</p><div>${s.entities.map(e=>`<span class="entity">${esc(e)}</span>`).join('')}</div><footer><small>Cập nhật ${when(s.updatedAt)}</small><button class="line" data-edit="${s.id}">Sửa</button><button class="del" data-del="${s.id}">Xóa</button></footer></article>`).join('')}</div>`;
}
$('#app').onclick=e=>{const d=e.target.dataset,s=db.schemaBlueprints.find(x=>x.id==(d.edit||d.del));
  if(d.del&&confirm('Xóa schema này?')){db.schemaBlueprints.splice(db.schemaBlueprints.indexOf(s),1);save('Đã xóa schema.');render()}
  if(d.edit||'new' in d)modal(s?'Sửa schema':'Tạo schema mới',[['title','Tên schema'],['chapterId','Chương',db.chapters.map(c=>[c.id,c.title])],['desc','Mô tả','area'],['entities','Thực thể (cách nhau bằng dấu phẩy)'],['status','Trạng thái',['draft','published','archived'].map(k=>[k,VI[k]])]],s?{...s,entities:s.entities.join(', ')}:{},v=>{
    Object.assign(v,{chapterId:+v.chapterId,entities:v.entities.split(',').map(x=>x.trim()).filter(Boolean),updatedAt:new Date().toISOString()});
    s?Object.assign(s,v):db.schemaBlueprints.push({id:nextId(db.schemaBlueprints),...v});save('Đã lưu schema.');render()})};
start(render);
