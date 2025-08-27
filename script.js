// === Utils ===
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

const storage = {
  get(key, fallback){
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
};

// === Theme toggle ===
(() => {
  const toggle = $('#themeToggle');
  const isLight = storage.get('themeLight', false);
  if(isLight) document.documentElement.classList.add('light');
  toggle?.addEventListener('click', () => {
    document.documentElement.classList.toggle('light');
    storage.set('themeLight', document.documentElement.classList.contains('light'));
  });
})();

// === Footer year ===
$('#year').textContent = new Date().getFullYear();

// === Countdown ===
(() => {
  const input = $('#eventDate');
  const btn = $('#saveEvent');
  const target = storage.get('eventDate', null);
  if(target) input.value = target;

  function updateCountdown(){
    const t = input.value ? new Date(input.value) : null;
    if(!t) return;
    const now = new Date();
    const diff = Math.max(0, t.getTime() - now.getTime());
    const d = Math.floor(diff/86400000);
    const h = Math.floor((diff%86400000)/3600000);
    const m = Math.floor((diff%3600000)/60000);
    const s = Math.floor((diff%60000)/1000);
    $('#cd-days').textContent = String(d).padStart(2,'0');
    $('#cd-hours').textContent = String(h).padStart(2,'0');
    $('#cd-mins').textContent = String(m).padStart(2,'0');
    $('#cd-secs').textContent = String(s).padStart(2,'0');
  }
  setInterval(updateCountdown, 1000);
  btn?.addEventListener('click', () => {
    storage.set('eventDate', input.value);
    updateCountdown();
  });
  // default: set a sample event +7 days if empty
  if(!input.value){
    const t = new Date(Date.now() + 7*24*3600*1000);
    const iso = t.toISOString().slice(0,16);
    input.value = iso;
  }
  updateCountdown();
})();

// === Notices ===
(() => {
  const list = $('#noticeList');
  const input = $('#noticeInput');
  const btn = $('#addNotice');
  const key = 'notices';
  const data = storage.get(key, [
    {text:'Nộp phiếu điều tra thông tin HS hạn 01/09', time:'Hạn chót'},
    {text:'Ôn tập chương I – Toán 10: Thứ 4, tiết 2', time:'Tuần này'},
    {text:'Đăng ký giải bóng đá – hạn 05/09', time:'Phong trào'}
  ]);
  function render(){
    list.innerHTML = '';
    data.forEach((n,i)=>{
      const li = document.createElement('li');
      li.innerHTML = `<span>${n.text} <span class="meta">• ${n.time}</span></span>
                      <button class="btn ghost" title="Xóa">✖</button>`;
      li.querySelector('button').addEventListener('click', ()=>{
        data.splice(i,1); storage.set(key, data); render();
      });
      list.appendChild(li);
    });
  }
  render();
  btn.addEventListener('click', ()=>{
    if(!input.value.trim()) return;
    data.unshift({text:input.value.trim(), time:'Mới'});
    storage.set(key, data); input.value=''; render();
  });
})();

// === Schedule ===
(() => {
  const wrap = $('#schedule');
  const items = [
    {time:'Thứ 2 • 07:15', title:'Toán – Đại số', tag:'Học'},
    {time:'Thứ 2 • 13:30', title:'CLB Toán', tag:'Ngoại khóa'},
    {time:'Thứ 3 • 09:00', title:'Văn – Tập làm văn', tag:'Học'},
    {time:'Thứ 4 • 07:15', title:'Anh – Speaking test', tag:'Kiểm tra'},
    {time:'Thứ 5 • 15:00', title:'Thể dục – Bóng chuyền', tag:'Ngoại khóa'},
    {time:'Thứ 6 • 07:15', title:'Hóa – Thực hành', tag:'Học'}
  ];
  wrap.innerHTML = items.map(it => `
    <div class="item">
      <div class="time">${it.time}</div>
      <div><div>${it.title}</div><div class="badge">${it.tag}</div></div>
    </div>
  `).join('');

  // Weekly reminders
  const weekly = $('#weeklyRemind');
  const pills = ['Mang thẻ HS 🎫','Đồng phục đúng quy định 👕','Làm bài tập đầy đủ 📘','Giữ vệ sinh lớp 🧹','Đến lớp đúng giờ ⏰'];
  weekly.innerHTML = pills.map(p => `<li>${p}</li>`).join('');
})();

// === Awards ===
(() => {
  const awardList = $('#awardList');
  const starWrap = $('#starOfWeek');
  const students = [
    {name:'Linh', reason:'Học tập', icon:'📚'},
    {name:'Minh', reason:'Nề nếp', icon:'🧭'},
    {name:'An', reason:'Giúp bạn', icon:'🤝'},
    {name:'Hà', reason:'Phong trào', icon:'🏃‍♂️'},
    {name:'Tuấn', reason:'Sáng tạo', icon:'🎨'},
    {name:'Nga', reason:'Tiến bộ', icon:'🚀'}
  ];
  function avatar(name){
    const initials = name.slice(0,2).toUpperCase();
    return `<div class="avatar">${initials}</div>`;
  }
  awardList.innerHTML = students.map(s=>`
    <div class="award-card">
      ${avatar(s.name)}
      <div>
        <div><strong>${s.name}</strong> • ${s.icon} <span class="meta">${s.reason}</span></div>
        <div class="meta">Tuần này</div>
      </div>
    </div>
  `).join('');
  // Star of Week
  const star = students[Math.floor(Math.random()*students.length)];
  starWrap.innerHTML = `${avatar(star.name)} <div><div><strong>${star.name}</strong> – Ngôi sao tuần 🌟</div>
                        <div class="meta">Lý do: ${star.reason}. Tiếp tục phát huy!</div></div>`;
})();

// === Study resources ===
(() => {
  const docs = [
    {title:'Đề cương Toán 10 – Chương I', link:'#'},
    {title:'Đề thi thử HK1 – Anh', link:'#'},
    {title:'Tổng hợp công thức Hóa', link:'#'}
  ];
  const lectures = [
    {title:'Slide: Hàm số bậc nhất', link:'#'},
    {title:'Video: Kỹ năng viết mở bài Văn', link:'#'},
    {title:'Slide: English Speaking Tips', link:'#'}
  ];
  const quiz = [
    {title:'Quiz Toán – Hàm số (10 câu)', link:'#'},
    {title:'Quiz Anh – Từ vựng tuần 3', link:'#'}
  ];
  $('#docList').innerHTML = docs.map(i=>`<li><a href="${i.link}">${i.title}</a></li>`).join('');
  $('#lectureList').innerHTML = lectures.map(i=>`<li><a href="${i.link}">${i.title}</a></li>`).join('');
  $('#quizList').innerHTML = quiz.map(i=>`<li><a href="${i.link}">${i.title}</a></li>`).join('');

  const tips = ['Ôn theo chủ đề, không học dàn trải','Vẽ sơ đồ tư duy','Làm đề ngắn thường xuyên','Tự chấm & rút kinh nghiệm','Hỏi bạn khi bí'];
  $('#tipsList').innerHTML = tips.map(t=>`<li>${t}</li>`).join('');
})();

// === Activities ===
(() => {
  const gallery = $('#gallery');
  const tiles = [
    {title:'Giải bóng đá 10A8', tag:'Thể thao'},
    {title:'Cắm trại 26/10', tag:'Dã ngoại'},
    {title:'Văn nghệ mừng 20-11', tag:'Văn nghệ'},
    {title:'Hiến máu nhân đạo', tag:'Tình nguyện'}
  ];
  gallery.innerHTML = tiles.map(t=>`
    <div class="tile">
      <div class="title">${t.title}</div>
      <span class="badge">${t.tag}</span>
    </div>
  `).join('');

  const campaigns = [
    {title:'Tuần lễ đọc sách', time:'02–06/09'},
    {title:'Thi đua “Lớp em xanh – sạch – đẹp”', time:'Cả tháng 9'},
    {title:'Giải thể thao cấp trường', time:'15–20/09'}
  ];
  $('#campaignList').innerHTML = campaigns.map(c=>`<li>${c.title} <span class="meta">• ${c.time}</span></li>`).join('');

  const wallKey = 'creativeWall';
  const list = storage.get(wallKey, [{text:'Poster “Học vui – Sống đẹp” của nhóm 4'}]);
  const wall = $('#creativeWall');
  function render(){
    wall.innerHTML = list.map(i=>`<div class="creative-item">🎨 ${i.text}</div>`).join('');
  }
  render();
  $('#addCreative').addEventListener('click', ()=>{
    const v = $('#creativeInput').value.trim(); if(!v) return;
    list.unshift({text:v}); storage.set(wallKey, list); $('#creativeInput').value=''; render();
  });
})();

// === Discipline & feedback ===
(() => {
  const tableBody = $('#disciplineTable tbody');
  const key = 'discipline';
  const students = storage.get(key, [
    {name:'Linh', att:90, uniform:100, ontime:95},
    {name:'Minh', att:95, uniform:90, ontime:92},
    {name:'An', att:85, uniform:88, ontime:80},
    {name:'Hà', att:98, uniform:96, ontime:97},
    {name:'Tuấn', att:92, uniform:85, ontime:90},
    {name:'Nga', att:88, uniform:92, ontime:86}
  ]);
  function row(s){
    const score = Math.round((s.att + s.uniform + s.ontime)/3);
    return `<tr>
      <td>${s.name}</td>
      <td><div class="progress"><i style="width:${s.att}%"></i></div></td>
      <td><div class="progress"><i style="width:${s.uniform}%"></i></div></td>
      <td><div class="progress"><i style="width:${s.ontime}%"></i></div></td>
      <td><strong>${score}</strong></td>
    </tr>`;
  }
  function render(){ tableBody.innerHTML = students.map(row).join(''); }
  render();

  // Feedback (anonymous)
  const fbKey = 'anonFeedback';
  const list = storage.get(fbKey, []);
  function renderFb(){
    $('#feedbackList').innerHTML = list.map(f=>`<li>${f.text} <span class="meta">• ${f.time}</span></li>`).join('');
  }
  $('#sendFeedback').addEventListener('click', ()=>{
    const v = $('#feedbackText').value.trim(); if(!v) return;
    list.unshift({text:v, time: new Date().toLocaleString('vi-VN')});
    storage.set(fbKey, list); $('#feedbackText').value=''; renderFb();
  });
  $('#viewFeedback').addEventListener('click', renderFb);
})();

// === Parents ===
(() => {
  const contacts = [
    {role:'Trưởng ban', name:'PH Nguyễn A', phone:'0900 000 001'},
    {role:'Phó ban', name:'PH Trần B', phone:'0900 000 002'}
  ];
  $('#parentContacts').innerHTML = contacts.map(c=>`<li><div><strong>${c.role}</strong> – ${c.name}</div><span class="meta">${c.phone}</span></li>`).join('');
  const plan = [
    {time:'19:00 07/09', title:'Họp phụ huynh đầu năm • Phòng 29'},
    {time:'19:00 12/11', title:'Trao đổi giữa kỳ'}
  ];
  $('#parentPlan').innerHTML = plan.map(p=>`<li>${p.title} <span class="meta">• ${p.time}</span></li>`).join('');

  const key = 'parentMsgs';
  const list = storage.get(key, []);
  function render(){ $('#parentMsgList').innerHTML = list.map(m=>`<li>${m.text} <span class="meta">• ${m.time}</span></li>`).join(''); }
  render();
  $('#sendParentMsg').addEventListener('click', ()=>{
    const v = $('#parentMsg').value.trim(); if(!v) return;
    list.unshift({text:v, time: new Date().toLocaleString('vi-VN')});
    storage.set(key, list); $('#parentMsg').value=''; render();
  });
})();

// === Student profiles ===
(() => {
  const grid = $('#studentGrid');
  const students = [
    {name:'Linh', hobbies:['Đọc sách','Piano'], goals:'9.5+ Toán', achievements:['Top 1 Toán tuần','CLB Văn nghệ']},
    {name:'Minh', hobbies:['Bóng đá','Code'], goals:'IELTS 6.5', achievements:['Giải Nhì Tin học']},
    {name:'An', hobbies:['Vẽ','Nấu ăn'], goals:'Văn 8.5', achievements:['Giải Khuyến khích Vẽ']},
    {name:'Hà', hobbies:['Cầu lông','Du lịch'], goals:'Anh 8.0', achievements:['Thủ lĩnh sao đỏ']},
    {name:'Tuấn', hobbies:['Game chiến thuật','Toán'], goals:'ĐH Bách khoa', achievements:['Top 3 Toán tháng']},
    {name:'Nga', hobbies:['Chụp ảnh','Viết blog'], goals:'GPA 9.0', achievements:['BTV Tập san lớp']}
  ];
  function card(s){
    const tags = s.hobbies.map(h=>`<span class="tag">${h}</span>`).join('');
    return `<div class="student-card">
      <div class="avatar">${s.name.slice(0,2).toUpperCase()}</div>
      <div><strong>${s.name}</strong></div>
      <div class="meta">Mục tiêu: ${s.goals}</div>
      <div class="tags">${tags}</div>
      <details style="margin-top:8px">
        <summary>Thành tích</summary>
        <ul class="list compact">${s.achievements.map(a=>`<li>${a}</li>`).join('')}</ul>
      </details>
    </div>`;
  }
  grid.innerHTML = students.map(card).join('');
})();

// === Fun ===
(() => {
  const quotes = [
    'Học để biết, học để làm, học để chung sống, học để làm người.',
    'Mỗi ngày một tiến bộ nhỏ, sau một năm sẽ rất lớn.',
    'Kỷ luật là cầu nối giữa mục tiêu và thành tựu.',
    'Đừng so sánh với người khác – hãy so với chính mình hôm qua.'
  ];
  function pick(){ return quotes[Math.floor(Math.random()*quotes.length)]; }
  $('#quoteBox').textContent = pick();
  $('#newQuote').addEventListener('click', ()=> $('#quoteBox').textContent = pick() );

  const thanksKey = 'thanksLetters';
  const letters = storage.get(thanksKey, []);
  function render(){ $('#thanksList').innerHTML = letters.map(l=>`<li>💌 <strong>${l.frm}</strong> gửi <em>${l.to}</em>: ${l.text} <span class="meta">• ${l.time}</span></li>`).join(''); }
  render();
  $('#sendThanks').addEventListener('click', ()=>{
    const frm = $('#thanksFrom').value.trim();
    const to = $('#thanksTo').value.trim();
    const text = $('#thanksContent').value.trim();
    if(!frm || !to || !text) return;
    letters.unshift({frm,to,text,time:new Date().toLocaleString('vi-VN')});
    storage.set(thanksKey, letters);
    $('#thanksFrom').value=''; $('#thanksTo').value=''; $('#thanksContent').value='';
    render();
  });

  const memKey = 'memoryWall';
  const memories = storage.get(memKey, [{text:'Ảnh tập thể khai giảng 2025'}]);
  function renderMem(){ $('#memoryWall').innerHTML = memories.map(m=>`<div class="tile"><div class="title">${m.text}</div><span class="badge">Kỷ niệm</span></div>`).join(''); }
  renderMem();
  $('#addMemory').addEventListener('click', ()=>{
    const v = $('#memoryInput').value.trim(); if(!v) return;
    memories.unshift({text:v}); storage.set(memKey, memories); $('#memoryInput').value=''; renderMem();
  });
})();
