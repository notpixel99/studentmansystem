const STORAGE_KEY = 'campusdesk_students_v1';
const ATTENDANCE_KEY = 'campusdesk_attendance_v1';
const sampleStudents = [
  {id:'STU001',name:'Aanya Sharma',course:'BCA',email:'aanya@example.com'},
  {id:'STU002',name:'Rohan Mehta',course:'BBA',email:'rohan@example.com'},
  {id:'STU003',name:'Ishita Verma',course:'BCA',email:'ishita@example.com'}
];
let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || sampleStudents;
let attendance = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '{}');
const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
$('todayLabel').textContent = new Date().toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(students));localStorage.setItem(ATTENDANCE_KEY,JSON.stringify(attendance));}
function statusOf(id){return attendance[today]?.[id] || 'unmarked';}
function render(){
  const query=$('search').value.toLowerCase();
  const course=$('courseFilter').value;
  const filtered=students.filter(s=>(`${s.name} ${s.id} ${s.course} ${s.email}`.toLowerCase().includes(query))&&(!course||s.course===course));
  $('studentRows').innerHTML=filtered.map(s=>`<tr><td><div class="student-cell"><span class="student-avatar">${escapeHTML(s.name.slice(0,1).toUpperCase())}</span>${escapeHTML(s.name)}</div></td><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.course)}</td><td>${escapeHTML(s.email)}</td><td><span class="pill ${statusOf(s.id)}">${statusOf(s.id)==='unmarked'?'Not marked':statusOf(s.id)}</span></td><td><button class="action" data-edit="${escapeHTML(s.id)}">Edit</button><button class="action delete" data-delete="${escapeHTML(s.id)}">Delete</button></td></tr>`).join('');
  $('emptyState').hidden=filtered.length!==0;
  const marked=students.filter(s=>statusOf(s.id)!=='unmarked');
  $('totalCount').textContent=students.length;
  $('presentCount').textContent=marked.filter(s=>statusOf(s.id)==='present').length;
  $('absentCount').textContent=marked.filter(s=>statusOf(s.id)==='absent').length;
  const courses=[...new Set(students.map(s=>s.course))].sort();
  const old=$('courseFilter').value;
  $('courseFilter').innerHTML='<option value="">All courses</option>'+courses.map(c=>`<option>${escapeHTML(c)}</option>`).join('');
  $('courseFilter').value=courses.includes(old)?old:'';
  $('attendanceList').innerHTML=students.length?students.map(s=>`<div class="attendance-row"><div><strong>${escapeHTML(s.name)}</strong><div style="color:#999;margin-top:3px">${escapeHTML(s.id)} · ${escapeHTML(s.course)}</div></div><div class="attendance-buttons"><button data-status="present" data-id="${escapeHTML(s.id)}" class="${statusOf(s.id)==='present'?'chosen':''}">Present</button><button data-status="absent" data-id="${escapeHTML(s.id)}" class="${statusOf(s.id)==='absent'?'chosen absent-choice':''}">Absent</button></div></div>`).join(''):'<div class="empty">Add students to take attendance.</div>';
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function openForm(student){
  $('studentForm').reset();$('editId').value=student?.id||'';
  $('dialogTitle').textContent=student?'Edit student':'Add a student';
  if(student){$('name').value=student.name;$('studentId').value=student.id;$('course').value=student.course;$('email').value=student.email;$('studentId').readOnly=true;}
  else $('studentId').readOnly=false;
  $('studentDialog').showModal();
}
function closeForm(){$('studentDialog').close();}
$('openAdd').addEventListener('click',()=>openForm());
$('closeDialog').addEventListener('click',closeForm);$('cancelDialog').addEventListener('click',closeForm);
$('search').addEventListener('input',render);$('courseFilter').addEventListener('change',render);
$('studentForm').addEventListener('submit',e=>{
  e.preventDefault();
  const editId=$('editId').value;
  const record={id:$('studentId').value.trim(),name:$('name').value.trim(),course:$('course').value.trim().toUpperCase(),email:$('email').value.trim()};
  if(!editId&&students.some(s=>s.id.toLowerCase()===record.id.toLowerCase())){alert('That student ID already exists. Please use a unique ID.');return;}
  if(editId)students=students.map(s=>s.id===editId?record:s);else students.push(record);
  save();closeForm();render();
});
document.addEventListener('click',e=>{
  const edit=e.target.closest('[data-edit]');const del=e.target.closest('[data-delete]');const mark=e.target.closest('[data-status]');
  if(edit){const student=students.find(s=>s.id===edit.dataset.edit);if(student)openForm(student);}
  if(del){const id=del.dataset.delete;const student=students.find(s=>s.id===id);if(student&&confirm(`Delete ${student.name}'s record?`)){students=students.filter(s=>s.id!==id);if(attendance[today])delete attendance[today][id];save();render();}}
  if(mark){attendance[today]??={};attendance[today][mark.dataset.id]=mark.dataset.status;save();render();}
});
render();
