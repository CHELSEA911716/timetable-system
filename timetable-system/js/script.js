var K='g12-timetable-v1',DAYS=['Mon','Tue','Wed','Thu','Fri','Sat'],flashMsg=null,db,R={l:0,s:0};
var T={
department:{k:'dept_id',f:[['dept_name','Department name','text']]},
lecturer:{k:'lecturer_id',f:[['full_name','Full name','text'],['email','Email','email'],['dept_id','Department','fk','department']]},
course:{k:'course_code',man:1,f:[['course_code','Course code','text'],['course_title','Course title','text'],['credit_units','Credit units','number'],['dept_id','Department','fk','department']]},
room:{k:'room_id',f:[['room_name','Room name','text'],['capacity','Capacity','number'],['room_type','Type','sel',['Hall','Lab','Classroom']]]},
time_slot:{k:'slot_id',f:[['day_of_week','Day','sel',DAYS],['start_time','Start','time'],['end_time','End','time']]},
semester:{k:'semester_id',f:[['session_year','Session (e.g. 2026/2027)','text'],['term','Term','sel',['First','Second']]]},
programme_level:{k:'level_id',f:[['level_name','Level (e.g. IT 300L)','text']]},
course_offering:{k:'offering_id',f:[['course_code','Course','fk','course'],['semester_id','Semester','fk','semester'],['lecturer_id','Lecturer','fk','lecturer'],['level_id','Level','fk','programme_level']]},
timetable_entry:{k:'entry_id',f:[['offering_id','','fk','course_offering'],['room_id','','fk','room'],['slot_id','','fk','time_slot']]}
};
var ROUTES={departments:['department','Departments'],lecturers:['lecturer','Lecturers'],courses:['course','Courses'],rooms:['room','Rooms'],slots:['time_slot','Time slots'],semesters:['semester','Semesters'],levels:['programme_level','Levels'],offerings:['course_offering','Offerings']};
var NAV=[['departments','Departments'],['lecturers','Lecturers'],['courses','Courses'],['rooms','Rooms'],['slots','Time slots'],['semesters','Semesters'],['levels','Levels'],['offerings','Offerings'],['book','Book a class'],['reports','Reports']];
var LAB={
department:function(r){return r.dept_name},
lecturer:function(r){return r.full_name},
course:function(r){return r.course_code+' · '+r.course_title},
room:function(r){return r.room_name},
time_slot:function(r){return r.day_of_week+' '+r.start_time+'–'+r.end_time},
semester:function(r){return r.session_year+' '+r.term},
programme_level:function(r){return r.level_name},
course_offering:function(r){return r.course_code+' · '+lab('programme_level',r.level_id)+' · '+lab('lecturer',r.lecturer_id)}
};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function get(t,id){return db[t].find(function(r){return r[T[t].k]==id})}
function lab(t,id){var r=get(t,id);return r?LAB[t](r):'?'}
function nid(t){return 1+Math.max.apply(null,[0].concat(db[t].map(function(r){return r[T[t].k]})))}
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}}
function seed(){return{
department:[{dept_id:1,dept_name:'Information Technology'},{dept_id:2,dept_name:'Computer Science'}],
lecturer:[{lecturer_id:1,full_name:'Dr. A. Adeyemi',email:'adeyemi@example.edu',dept_id:1},{lecturer_id:2,full_name:'Prof. B. Okafor',email:'okafor@example.edu',dept_id:1},{lecturer_id:3,full_name:'Dr. C. Bello',email:'bello@example.edu',dept_id:2}],
course:[{course_code:'IFT311',course_title:'Systems Analysis',credit_units:3,dept_id:1},{course_code:'IFT321',course_title:'Web Technologies',credit_units:3,dept_id:1},{course_code:'IFT323',course_title:'Database Design',credit_units:3,dept_id:1},{course_code:'CSC301',course_title:'Operating Systems',credit_units:3,dept_id:2}],
room:[{room_id:1,room_name:'LT1',capacity:200,room_type:'Hall'},{room_id:2,room_name:'Lab A',capacity:60,room_type:'Lab'},{room_id:3,room_name:'Room 204',capacity:80,room_type:'Classroom'}],
time_slot:[{slot_id:1,day_of_week:'Mon',start_time:'08:00',end_time:'10:00'},{slot_id:2,day_of_week:'Mon',start_time:'10:00',end_time:'12:00'},{slot_id:3,day_of_week:'Tue',start_time:'08:00',end_time:'10:00'},{slot_id:4,day_of_week:'Wed',start_time:'12:00',end_time:'14:00'},{slot_id:5,day_of_week:'Thu',start_time:'10:00',end_time:'12:00'}],
semester:[{semester_id:1,session_year:'2026/2027',term:'First'}],
programme_level:[{level_id:1,level_name:'IT 200L'},{level_id:2,level_name:'IT 300L'},{level_id:3,level_name:'CS 300L'}],
course_offering:[{offering_id:1,course_code:'IFT323',semester_id:1,lecturer_id:1,level_id:2},{offering_id:2,course_code:'IFT321',semester_id:1,lecturer_id:2,level_id:2},{offering_id:3,course_code:'IFT311',semester_id:1,lecturer_id:1,level_id:2},{offering_id:4,course_code:'CSC301',semester_id:1,lecturer_id:3,level_id:3}],
timetable_entry:[{entry_id:1,offering_id:1,room_id:1,slot_id:1},{entry_id:2,offering_id:2,room_id:2,slot_id:2},{entry_id:3,offering_id:3,room_id:1,slot_id:3},{entry_id:4,offering_id:1,room_id:2,slot_id:4}]
}}
function load(){try{var s=localStorage.getItem(K);if(s){var d=JSON.parse(s);if(d&&d.timetable_entry)return d}}catch(e){}return seed()}
function say(kind,text){document.getElementById('msg').innerHTML='<div class="msg '+kind+'">'+esc(text)+'</div>'}
function msgHtml(){var m=flashMsg?'<div class="msg '+flashMsg.kind+'">'+esc(flashMsg.text)+'</div>':'';return '<div id="msg">'+m+'</div>'}
function field(f){
 var id='f_'+f[0],o='<option value="">Select</option>';
 if(f[2]=='fk'){db[f[3]].forEach(function(r){o+='<option value="'+esc(r[T[f[3]].k])+'">'+esc(LAB[f[3]](r))+'</option>'});return '<select id="'+id+'">'+o+'</select>'}
 if(f[2]=='sel'){f[3].forEach(function(v){o+='<option>'+v+'</option>'});return '<select id="'+id+'">'+o+'</select>'}
 return '<input id="'+id+'" type="'+f[2]+'"'+(f[2]=='number'?' min="1"':'')+'>';
}
function cell(f,r){return esc(f[2]=='fk'?lab(f[3],r[f[0]]):r[f[0]])}
function vTable(t,name){
 var c=T[t],h='<h1>'+name+'</h1><p class="sub">Add, view and remove records. Foreign keys are picked from lists so the data stays valid.</p><div class="row">';
 c.f.forEach(function(f){h+='<div><label for="f_'+f[0]+'">'+f[1]+'</label>'+field(f)+'</div>'});
 h+='</div><button class="btn" onclick="add(\''+t+'\')">Add record</button>'+msgHtml();
 h+='<div class="tbl"><table><tr>'+(c.man?'':'<th>ID</th>')+c.f.map(function(f){return '<th>'+f[1].replace(/ \(.*\)/,'')+'</th>'}).join('')+'<th></th></tr>';
 db[t].forEach(function(r){h+='<tr>'+(c.man?'':'<td>'+r[c.k]+'</td>')+c.f.map(function(f){return '<td>'+cell(f,r)+'</td>'}).join('')+'<td><button class="del" onclick="del(\''+t+'\',\''+esc(r[c.k])+'\')">Delete</button></td></tr>'});
 if(!db[t].length)h+='<tr><td class="empty" colspan="9">No records yet.</td></tr>';
 return h+'</table></div>';
}
function add(t){
 var c=T[t],rec={};
 for(var i=0;i<c.f.length;i++){var f=c.f[i],v=document.getElementById('f_'+f[0]).value.trim();
  if(v==='')return say('err','Please fill in: '+f[1].replace(/ \(.*\)/,'')+'.');
  if(f[2]=='number')v=+v;
  if(f[2]=='fk'&&f[3]!='course')v=+v;
  rec[f[0]]=v}
 if(c.man){if(get(t,rec[c.k]))return say('err','Clash: '+rec[c.k]+' already exists.')}else rec[c.k]=nid(t);
 if(t=='time_slot'&&rec.end_time<=rec.start_time)return say('err','End time must be after the start time.');
 db[t].push(rec);save();flashMsg={kind:'ok',text:'Record added.'};render();
}
function del(t,id){
 var used=[];
 for(var tt in T)T[tt].f.forEach(function(f){if(f[2]=='fk'&&f[3]==t&&db[tt].some(function(r){return r[f[0]]==id}))used.push(tt.replace(/_/g,' '))});
 if(used.length)return say('err','Can’t delete: it is still used by '+used.join(', ')+'.');
 db[t]=db[t].filter(function(r){return r[T[t].k]!=id});save();flashMsg={kind:'ok',text:'Record deleted.'};render();
}
function clash(off,room,slot){
 var o=get('course_offering',off);
 for(var i=0;i<db.timetable_entry.length;i++){var e=db.timetable_entry[i];if(e.slot_id!=slot)continue;
  var x=get('course_offering',e.offering_id);if(x.semester_id!=o.semester_id)continue;
  if(e.room_id==room)return lab('room',room)+' is already booked in that slot.';
  if(x.lecturer_id==o.lecturer_id)return lab('lecturer',o.lecturer_id)+' already has a class in that slot.';
  if(x.level_id==o.level_id)return lab('programme_level',o.level_id)+' already has a class in that slot.'}
 return '';
}
function sortE(a,b){var s=get('time_slot',a.slot_id),u=get('time_slot',b.slot_id);return DAYS.indexOf(s.day_of_week)-DAYS.indexOf(u.day_of_week)||(s.start_time<u.start_time?-1:1)}
function opts(t){return '<option value="">Select</option>'+db[t].map(function(r){return '<option value="'+r[T[t].k]+'">'+esc(LAB[t](r))+'</option>'}).join('')}
function vBook(){
 var h='<h1>Book a class</h1><p class="sub">Pick an offering, a room and a time slot. A booking that breaks a rule is refused.</p><div class="row">'+
 '<div><label for="b_o">Course offering</label><select id="b_o">'+opts('course_offering')+'</select></div>'+
 '<div><label for="b_r">Room</label><select id="b_r">'+opts('room')+'</select></div>'+
 '<div><label for="b_s">Time slot</label><select id="b_s">'+opts('time_slot')+'</select></div></div>'+
 '<button class="btn" onclick="book()">Save timetable entry</button>'+msgHtml();
 h+='<h2>Current timetable</h2><div class="tbl"><table><tr><th>When</th><th>Course</th><th>Level</th><th>Lecturer</th><th>Room</th><th></th></tr>';
 db.timetable_entry.slice().sort(sortE).forEach(function(e){var o=get('course_offering',e.offering_id);
  h+='<tr><td>'+esc(lab('time_slot',e.slot_id))+'</td><td>'+esc(lab('course',o.course_code))+'</td><td>'+esc(lab('programme_level',o.level_id))+'</td><td>'+esc(lab('lecturer',o.lecturer_id))+'</td><td>'+esc(lab('room',e.room_id))+'</td><td><button class="del" onclick="delE('+e.entry_id+')">Remove</button></td></tr>'});
 if(!db.timetable_entry.length)h+='<tr><td class="empty" colspan="6">Nothing booked yet.</td></tr>';
 return h+'</table></div>';
}
function book(){
 var o=document.getElementById('b_o').value,r=document.getElementById('b_r').value,s=document.getElementById('b_s').value;
 if(!o||!r||!s)return say('err','Pick a course offering, a room and a time slot.');
 var m=clash(o,r,s);if(m)return say('err','Clash: '+m+' Pick another room or time.');
 db.timetable_entry.push({entry_id:nid('timetable_entry'),offering_id:+o,room_id:+r,slot_id:+s});save();
 flashMsg={kind:'ok',text:'Saved: '+lab('course_offering',o)+' in '+lab('room',r)+', '+lab('time_slot',s)+'.'};render();
}
function delE(id){db.timetable_entry=db.timetable_entry.filter(function(e){return e.entry_id!=id});save();flashMsg={kind:'ok',text:'Entry removed.'};render()}
function vReports(){
 var L=db.programme_level,S=db.semester;
 if(!get('programme_level',R.l))R.l=L.length?L[0].level_id:0;
 if(!get('semester',R.s))R.s=S.length?S[0].semester_id:0;
 var sel=function(t,cur,fn){return '<select onchange="'+fn+'(this.value)">'+db[t].map(function(r){var v=r[T[t].k];return '<option value="'+v+'"'+(v==cur?' selected':'')+'>'+esc(LAB[t](r))+'</option>'}).join('')+'</select>'};
 var h='<h1>Reports</h1><p class="sub">Two reports that reflect the core of the business.</p><h2>Report 1: timetable for one level</h2><p class="sub">What students actually read each semester.</p>'+
 '<div class="two"><div><label>Level</label>'+sel('programme_level',R.l,'setL')+'</div><div><label>Semester</label>'+sel('semester',R.s,'setS')+'</div></div>'+
 '<div class="tbl"><table><tr><th>Day</th><th>Time</th><th>Course</th><th>Lecturer</th><th>Room</th></tr>';
 var rows=db.timetable_entry.filter(function(e){var o=get('course_offering',e.offering_id);return o.level_id==R.l&&o.semester_id==R.s}).sort(sortE);
 rows.forEach(function(e){var o=get('course_offering',e.offering_id),s=get('time_slot',e.slot_id);
  h+='<tr><td>'+s.day_of_week+'</td><td>'+s.start_time+'–'+s.end_time+'</td><td>'+esc(lab('course',o.course_code))+'</td><td>'+esc(lab('lecturer',o.lecturer_id))+'</td><td>'+esc(lab('room',e.room_id))+'</td></tr>'});
 if(!rows.length)h+='<tr><td class="empty" colspan="5">No classes booked for this level yet.</td></tr>';
 h+='</table></div><h2>Report 2: how busy each room is</h2><p class="sub">Helps admin spot idle or overloaded rooms.</p><div class="tbl"><table><tr><th>Room</th><th>Capacity</th><th>Booked slots</th><th style="width:40%"></th></tr>';
 var u=db.room.map(function(r){return{r:r,n:db.timetable_entry.filter(function(e){return e.room_id==r.room_id}).length}}).sort(function(a,b){return b.n-a.n}),mx=Math.max(1,u.length?u[0].n:1);
 u.forEach(function(x){h+='<tr><td>'+esc(x.r.room_name)+'</td><td>'+x.r.capacity+'</td><td>'+x.n+'</td><td><div class="bar" style="width:'+(x.n/mx*100)+'%"></div></td></tr>'});
 h+='</table></div><details><summary>SQL behind the two reports</summary><pre>SELECT t.day_of_week, t.start_time, c.course_title, l.full_name, r.room_name\nFROM timetable_entry e\nJOIN course_offering o ON o.offering_id = e.offering_id\nJOIN course c ON c.course_code = o.course_code\nJOIN lecturer l ON l.lecturer_id = o.lecturer_id\nJOIN room r ON r.room_id = e.room_id\nJOIN time_slot t ON t.slot_id = e.slot_id\nWHERE o.level_id = 3 AND o.semester_id = 1\nORDER BY FIELD(t.day_of_week,\'Mon\',\'Tue\',\'Wed\',\'Thu\',\'Fri\'), t.start_time;\n\nSELECT r.room_name, r.capacity, COUNT(e.entry_id) AS booked_slots\nFROM room r\nLEFT JOIN timetable_entry e ON e.room_id = r.room_id\nGROUP BY r.room_id, r.room_name, r.capacity\nORDER BY booked_slots DESC;</pre></details>';
 return h;
}
function setL(v){R.l=+v;render()}
function setS(v){R.s=+v;render()}
function reset(b){
 if(b.dataset.s){db=seed();save();flashMsg={kind:'ok',text:'Sample data restored.'};render()}
 else{b.dataset.s=1;b.textContent='Click again to confirm'}
}
function render(){
 var v=location.hash.slice(1)||'book';if(v!='book'&&v!='reports'&&!ROUTES[v])v='book';
 document.getElementById('nav').innerHTML='<div class="brand">Timetable Scheduling</div>'+NAV.map(function(n){
  return (n[0]=='book'?'<div class="sep"></div>':'')+'<button class="'+(n[0]==v?'on':'')+'" onclick="location.hash=\''+n[0]+'\'">'+n[1]+'</button>'}).join('')+
  '<div class="sep"></div><button onclick="reset(this)">Reset sample data</button><small>Group 12 · BU-IFT 323<br>Data is saved in this browser.</small>';
 document.getElementById('main').innerHTML=v=='book'?vBook():v=='reports'?vReports():vTable(ROUTES[v][0],ROUTES[v][1]);
 flashMsg=null;
}
db=load();
window.addEventListener('hashchange',function(){flashMsg=null;render()});
render();
