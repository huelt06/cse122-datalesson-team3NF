const KEY='dl_teacher_db_v4', $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const VI={draft:'Nháp',published:'Đã xuất bản',archived:'Lưu trữ',active:'Đang mở',disabled:'Đã tắt',pending:'Chờ chấm',passed:'Đạt',failed:'Chưa đạt',rejected:'Từ chối'};
const tag=s=>`<span class="tag ${s}">${VI[s]||s}</span>`;
const options=(list,val)=>list.map(([v,t])=>`<option value="${v}" ${v==val?'selected':''}>${esc(t)}</option>`).join('');
const nextId=a=>Math.max(0,...a.map(x=>x.id))+1;
let db;
const save=m=>{localStorage.setItem(KEY,JSON.stringify(db));sidebar();$('#msg').textContent=m};
async function start(render){
  try{db=JSON.parse(localStorage.getItem(KEY))}catch{}
  for(const p of ['../../data/db.json','../../db.json']){
    if(db)break;
    try{const r=await fetch(p);if(r.ok)db=await r.json()}catch{}
  }
  if(db){render();sidebar()}else $('#msg').textContent='Không đọc được db.json. Hãy mở bằng Live Server và kiểm tra đường dẫn file.';
}
function sidebar(){
  const me=db.users.find(u=>u.role=='teacher')||{fullName:'Giảng viên'};
  const n=db.submissions.filter(s=>s.status=='pending').length;
  const page=location.pathname.split('/').pop();
  const themeToggle=$('#theme-toggle');
  $('header').innerHTML=`<a class="brand" href="TASK-13.html">DataLesson<small>Khu vực giảng viên</small></a><nav aria-label="Giảng viên">${[[13,'Bảng điều khiển'],[10,'Xây schema mẫu'],[11,'Tạo bài tập'],[12,'Chấm bài'],[14,'Phân tích lớp']].map(([i,t])=>`<a href="TASK-${i}.html" ${page.startsWith('TASK-'+i)?'aria-current="page"':''}>${t}${i==12&&n?`<b>${n}</b>`:''}</a>`).join('')}</nav><div class="me">${esc(me.fullName)}<small>${esc(me.email||'')}</small><button id="restore">Khôi phục dữ liệu mẫu</button></div>`;
  if(themeToggle)$('header').append(themeToggle);
  $('#restore').onclick=()=>{localStorage.removeItem(KEY);location.reload()};
}
const when=d=>d?new Date(d).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):'';
const head=(code,title,sub,action='')=>`<div class="head"><div><span class="code">${code}</span><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;
const sel=(id,list,val)=>`<select id="${id}" aria-label="${list[0][1]}">${options(list,val)}</select>`;
// Hộp thoại thêm/sửa dùng chung. fields: [tên, nhãn, danh sách chọn | 'area' | kiểu input]
function modal(title,fields,val,onSave){
  const d=document.createElement('dialog');
  d.innerHTML=`<form><h3>${title}</h3>${fields.map(([n,l,t='text'])=>`<label>${l}${Array.isArray(t)?`<select name="${n}">${options(t,val[n])}</select>`:t=='area'?`<textarea name="${n}" rows="3">${esc(val[n])}</textarea>`:`<input name="${n}" type="${t}" value="${esc(val[n])}" required>`}</label>`).join('')}<button>Lưu</button><button type="button" class="alt">Hủy</button></form>`;
  document.body.append(d);d.showModal();d.onclose=()=>d.remove();d.querySelector('.alt').onclick=()=>d.close();
  d.querySelector('form').onsubmit=e=>{e.preventDefault();onSave(Object.fromEntries(new FormData(e.target)));d.close()};
}
