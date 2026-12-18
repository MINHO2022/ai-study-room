'use strict';
// 2026-12-18 (KST) · 예약 풀이에 요청 문장을 저장하고 기록에서 다시 편집한다.

// 2026-12-19 (KST) · 학습 모드에서 JDBC 조회 순서를 힌트와 함께 복습한다.
const view = document.getElementById('view');
const lessonById = new Map(lessonList.map(lesson => [lesson.id, lesson]));
const storageKey = 'ai-study-room.demo.v2';
const sessionKey = storageKey + '.active';
let storageAvailable = true;
let profiles = Object.create(null);
let current = '';
try {
  Object.assign(profiles, JSON.parse(localStorage.getItem(storageKey) || '{}'));
  const storedName = sessionStorage.getItem(sessionKey);
  if (storedName && Object.hasOwn(profiles, storedName)) current = storedName;
} catch {
  storageAvailable = false;
}

function fresh(material = 'meeting', services = []) {
  return {material, services, known: [], started: 0, picks: {}, draft: {}, attempts: [], completedAt: null};
}
let guest = fresh();
function profile() { return current ? profiles[current] : guest; }
function persist() {
  if (!current || !storageAvailable) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(profiles));
  } catch {
    storageAvailable = false;
    showStorageNote();
  }
}
function showStorageNote() {
  if (storageAvailable || document.getElementById('storage-note')) return;
  const note = document.createElement('p');
  note.className = 'notice error';
  note.id = 'storage-note';
  note.setAttribute('role','status');
  note.textContent = '이 환경에서는 브라우저 저장이 차단돼 있어요. 연습 기록은 이 페이지가 열린 동안만 유지돼요.';
  view.prepend(note);
}
function useProfile(name) {
  current = name;
  try {
    if (name) sessionStorage.setItem(sessionKey, name);
    else sessionStorage.removeItem(sessionKey);
  } catch { storageAvailable = false; }
}
function html(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function link(id, label, primary = false) {
  return `<a class="button${primary ? ' primary' : ''}" href="#lesson-${id}">${html(label)}</a>`;
}
function lessonName(id) {
  const lesson = lessonById.get(id);
  return `${lesson.service} · ${lesson.title}`;
}
function recommend(p) {
  return materials[p.material].order.find(id => p.services.includes(lessonById.get(id).service)
    && !p.known.includes(id) && !(id === 3 && p.completedAt));
}
function checked(form, name) { return new FormData(form).getAll(name); }
function storageDescription() {
  return storageAvailable ? '이 브라우저에 연습 기록을 저장해요.' : '지금 연 페이지에서만 연습할 수 있어요.';
}
function setup() {
  const names = Object.keys(profiles);
  view.innerHTML = `<section class="spread"><div>
    <h1>어떤 자료로<br>연습해 볼까요?</h1>
    <p>회의 메모, 관찰 기록, 오류 로그. 같은 AI라도 내가 다루는 자료와 써 본 기능에 따라 시작할 수업이 달라져요.</p>
    <form id="setup" class="sheet">
    <label class="field">연습 이름<input name="name" maxlength="32" autocomplete="off" placeholder="예: 민호" required></label>
    <fieldset><legend>평소 다루는 자료</legend><div class="choices">${Object.entries(materials).map(([key,item]) =>
      `<label class="pick"><input type="radio" name="material" value="${key}" required>${item.label}</label>`).join('')}</div></fieldset>
    <fieldset><legend>사용하는 AI <small>여러 개 선택</small></legend><div class="choices">${serviceNames.map(service =>
      `<label class="pick"><input type="checkbox" name="service" value="${service}">${service}</label>`).join('')}</div></fieldset>
    <p class="hint">${storageDescription()} 서버 회원 계정과는 별도로 쓰는 이름이에요.</p>
    <div class="actions"><button class="primary">기능 경험 조사로</button><button type="button" id="example">제안서 예시 채우기</button></div>
    <p id="setup-error" role="alert"></p></form></div>
    <aside class="example"><h2>금요일 회의가 다음 주에도 있다면?</h2><p>ChatGPT와 Claude를 쓰고, 프로젝트 기능은 이미 아는 회원을 따라가 보세요. 어떤 수업이 먼저 나오는지 확인할 수 있어요.</p>
    <a href="#catalog">먼저 16개 수업 둘러보기 →</a></aside></section>
    ${names.length ? `<section class="sheet"><h2>이어서 연습하기</h2><div class="choices">${names.map((name,index) => `<button data-profile="${index}">${html(name)}</button>`).join('')}</div></section>` : ''}`;
  const form = document.getElementById('setup');
  document.getElementById('example').onclick = () => {
    let n = '회의 메모 연습';
    for (let i = 2; Object.hasOwn(profiles,n); i++) n = '회의 메모 연습 ' + i;
    form.elements.name.value = n;
    form.elements.material.value = 'meeting';
    for (const input of form.querySelectorAll('[name=service]')) input.checked = input.value !== 'Gemini';
    form.querySelector('button[type=button]').blur();
    form.querySelector('button.primary').focus();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const services = checked(form, 'service');
    const error = document.getElementById('setup-error');
    if (!name || !services.length) {
      error.textContent = '연습 이름을 적고 사용하는 AI를 한 개 이상 골라 주세요.';
      (!name ? form.elements.name : form.querySelector('[name=service]')).focus();
      return;
    }
    if (Object.hasOwn(profiles, name)) {
      error.textContent = '이미 있는 이름이에요. 아래 ‘이어서 연습하기’에서 그 이름을 선택하세요.';
      return;
    }
    profiles[name] = fresh(form.elements.material.value, services);
    useProfile(name); persist(); location.hash = 'survey';
  };
  for (const button of view.querySelectorAll('[data-profile]')) {
    button.onclick = () => { useProfile(names[Number(button.dataset.profile)]); goHome(); };
  }
}
function survey() {
  if (!current) { setup(); return; }
  const p = profile();
  view.innerHTML = `<section class="narrow"><h1>어떤 기능을 써 봤나요?</h1>
    <p>직접 써 본 기능만 체크하세요. 체크한 기능은 추천에서 빠져요. 처음이면 비워 두고 시작하세요.</p>
    <form class="sheet" id="experience">${p.services.map(service =>
      `<fieldset><legend>${service}</legend><div class="choices">${lessonList.filter(item => item.service === service).map(item =>
        `<label class="pick"><input type="checkbox" name="known" value="${item.id}" ${p.known.includes(item.id) ? 'checked' : ''}>${item.title}</label>`).join('')}</div></fieldset>`).join('')}
    <button class="primary">저장하고 추천 보기</button></form></section>`;
  const form = document.getElementById('experience');
  form.onsubmit = event => { event.preventDefault(); p.known = checked(form,'known').map(Number); persist(); goHome(); };
}
function home() {
  if (!current) { setup(); return; }
  const p = profile();
  const next = recommend(p);
  const known = p.known.map(lessonName).join(', ');
  view.innerHTML = `<div class="spread"><section class="sheet">
    <p class="muted">${html(current)} 님의 다음 수업</p>
    <h1>${next ? html(lessonName(next)) : '추천 수업을 모두 둘러봤어요'}</h1>
    ${next ? `<p>${html(lessonById.get(next).task)}</p>${link(next,'추천 수업 열기',true)}` :
      '<p>선택한 AI에서 아직 경험하거나 완료하지 않은 수업이 없어요. 공통 기초 또는 다른 서비스도 볼 수 있어요.</p><a href="#catalog">전체 수업 보기</a>'}
    <details open><summary>왜 이렇게 추천했나요?</summary><p class="hint">${p.services.join(' · ')} 안에서 ${materials[p.material].label} 예시에 맞는 순서로 골랐어요.
    ${known ? '써 봐서 제외한 기능은 ' + html(known) + '예요.' : '아직 써 봤다고 체크한 기능이 없어요.'}
    ${p.completedAt ? '완료한 주간 예약 수업도 제외했어요.' : ''}</p></details></section>
    <aside class="example"><h2>공통 기초</h2><p>${materials[p.material].label}로 “정리해 줘”를 더 구체적인 요청으로 바꿔 보세요.</p>${link(1,'요청 다듬기')}</aside></div>
    <section class="sheet"><h2>내 학습 기록</h2><p>예약 문제 풀이 ${p.attempts.length}건 · 완료 미션 ${p.completedAt ? 1 : 0}개</p>
    <div class="actions"><a href="#history">기록 보기</a>${p.started ? link(p.started,'마지막 수업 이어보기') : ''}</div></section>`;
}
function catalog() {
  const p = profile();
  view.innerHTML = `<div class="section-title"><h1>전체 수업</h1><span>공통 1개 · 서비스별 5개</span></div>
    <div class="catalog">${['공통', ...serviceNames].map(service => `<section class="card"><h2>${service}</h2><ul>
      ${lessonList.filter(item => item.service === service).map(item => `<li><a href="#lesson-${item.id}">${item.title}</a>
      ${p.known.includes(item.id) ? '<small> · 써 본 기능</small>' : ''}${item.id === 3 && p.completedAt ? '<small> · 미션 완료</small>' : ''}</li>`).join('')}</ul></section>`).join('')}</div>`;
}
function lessonHeader(item) {
  return `<a href="#catalog">← 전체 수업</a><p class="muted">${item.service}</p><h1>${item.title}</h1><p>${item.task}</p>`;
}
function reference(id) {
  return `<p class="hint"><a href="${officialHelp[id-1]}" target="_blank" rel="noopener noreferrer">제안서에 수록된 공식 안내 ↗</a> · 자료 기준 2026.11.30. 실제 기능은 계정과 이용 조건에 따라 달라질 수 있어요.</p>`;
}
function common(item,p) {
  const material = materials[p.material];
  const draft = p.draft;
  view.innerHTML = `${lessonHeader(item)}<div class="spread"><form class="sheet" id="prompt">
    <h2>내 요청</h2><label class="field">목표<textarea name="goal" rows="2" maxlength="360">${html(draft.goal ?? material.goal)}</textarea></label>
    <label class="field">누가 읽나요?<input name="reader" maxlength="100" value="${html(draft.reader)}" placeholder="${html(material.reader)}"></label>
    <label class="field">어떤 형식으로 받을까요?<input name="format" maxlength="150" value="${html(draft.format)}" placeholder="${html(material.format)}"></label>
    <button type="button" id="use-example">독자와 형식 예시 넣기</button></form>
    <aside class="example"><h2>${material.label}</h2><p class="sample">${html(material.source)}</p></aside></div>
    <section class="sheet"><h2>요청 비교</h2><p class="muted">처음 요청 · 정리해 줘.</p><p class="sample" id="combined"></p>
    <p class="hint">독자와 형식을 바꾸며 어떤 답을 받을지 비교해 보세요. 이 연습에는 점수가 없어요.</p>
    ${link(3,'주간 예약 연습으로',true)}</section>${reference(1)}`;
  const form = document.getElementById('prompt');
  function update() {
    const goal = form.elements.goal.value.trim(), reader = form.elements.reader.value.trim(), format = form.elements.format.value.trim();
    p.draft = {goal,reader,format};
    const parts = [goal, `참고 자료: ${material.source}`];
    if (reader) parts.push('독자: ' + reader);
    if (format) parts.push('원하는 답의 형식: ' + format);
    document.getElementById('combined').textContent = parts.filter(Boolean).join('\n');
  }
  form.oninput = () => { update(); persist(); };
  form.onsubmit = event => event.preventDefault();
  document.getElementById('use-example').onclick = () => { form.elements.reader.value = material.reader; form.elements.format.value = material.format; update(); persist(); };
  update();
}
function explore(item,p) {
  const last = p.picks[item.id];
  view.innerHTML = `${lessonHeader(item)}<section class="sheet"><h2>어떻게 해볼까요?</h2>
    <p class="sample">${html(item.source)}</p><fieldset><legend>선택해 결과 비교하기</legend><div class="stack">
    ${item.choices.map(([label],idx) => `<label class="pick"><input type="radio" name="explore" value="${idx}" ${last === idx ? 'checked' : ''}>${html(label)}</label>`).join('')}
    </div></fieldset><p class="feedback" role="status" id="outcome">${last !== undefined ? html(item.choices[last]?.[1]) : ''}</p></section>${reference(item.id)}`;
  for (const input of view.querySelectorAll('[name=explore]')) input.onchange = () => {
    const idx = Number(input.value); p.picks[item.id] = idx; persist(); document.getElementById('outcome').textContent = item.choices[idx][1];
  };
}
function jdbcPractice(item, p) {
  const steps = [
    ['DB 연결', 'Connection', '수업 목록을 읽을 H2 데이터베이스에 먼저 접속하세요.'],
    ['조회문 준비', 'PreparedStatement', '연결 객체로 SELECT 문을 준비하세요.'],
    ['조회 실행', 'executeQuery()', '준비한 문장을 실행하면 조회 결과를 받을 수 있어요.'],
    ['결과 읽기', 'ResultSet.next()', '결과에서 다음 행으로 이동한 뒤 수업 제목을 읽으세요.']
  ];
  let step = p.jdbcStep || 0;
  function draw(message) {
    const complete = step === steps.length;
    view.innerHTML = `${lessonHeader(item)}
      <section class="sheet"><h2>수업 목록이 뜨기까지</h2>
      <p>ChatGPT 학습 모드처럼 한 단계씩 풀어 보는 모의 실습입니다. DAO에서 수업 제목을 조회하려면 다음에 무엇을 해야 할까요?</p>
      ${step ? '<ol>' + steps.slice(0, step).map(([label, api]) => `<li>${label} · <code>${api}</code></li>`).join('') + '</ol>' : ''}
      ${complete ? '<p>네 단계를 모두 연결했어요. 조회를 마치면 ResultSet과 문장, 연결을 닫습니다.</p><button id="restart">처음부터 다시 풀기</button>' :
        `<fieldset><legend>${step + 1}/4 · 다음 단계 고르기</legend><div class="choices">
        ${[2, 0, 3, 1].filter(i => i >= step).map(i => `<button type="button" data-step="${i}">${steps[i][0]} · ${steps[i][1]}</button>`).join('')}
        </div></fieldset><button type="button" id="hint">힌트 보기</button>`}
      <p id="jdbc-feedback" class="feedback" role="status"></p></section>${reference(item.id)}`;
    const feedback = document.getElementById('jdbc-feedback');
    feedback.textContent = message;
    if (complete) {
      document.getElementById('restart').onclick = () => advance(0);
      return;
    }
    document.getElementById('hint').onclick = () => { feedback.textContent = steps[step][2]; };
    for (const button of view.querySelectorAll('[data-step]')) {
      button.onclick = () => {
        if (Number(button.dataset.step) === step) advance(step + 1);
        else feedback.textContent = '아직 그 단계에 필요한 준비가 남았어요. ' + steps[step][2];
      };
    }
  }
  function advance(next) {
    step = next;
    p.jdbcStep = next;
    persist();
    draw(next ? steps[next - 1][0] + ' 단계를 마쳤어요.' : '');
    view.querySelector('button').focus();
  }
  draw('');
}
function weekly(item,p,retryIndex) {
  view.innerHTML = `${lessonHeader(item)}<div class="spread"><section class="sheet"><h2>내 말로 예약하기</h2>
    <p>매주 금요일 오후 4시, 팀 회의 전에 알림을 받고 싶어요.</p><form id="request-form">
    <label class="field">한 문장으로 써 보기<textarea name="request" rows="3" maxlength="240" placeholder="예: 금요일에 회의 알려 줘"></textarea></label>
    <button>내 요청 점검</button><p role="status" class="feedback" id="request-result"></p></form><p class="hint">시간과 문장은 여기서만 미리 봐요. 실제 알림을 보내지 않아요.</p></section>
    <aside class="example"><h2>반복 주기 미리보기</h2><label class="field">이번 금요일 알림 시각<input type="time" id="clock" value="16:00"></label>
    <label class="field">반복<select id="cycle"><option value="once">한 번</option><option value="weekly">매주</option></select></label>
    <p class="sample" id="calendar" aria-live="polite"></p></aside></div>
    <section class="sheet"><h2>확인 문제</h2><form id="quiz"><fieldset><legend>다음 주 금요일에도 알림을 받으려면?</legend>
    <div class="choices"><label class="pick"><input type="radio" name="answer" value="once" required>이번 금요일만</label>
    <label class="pick"><input type="radio" name="answer" value="weekly" required>매주 금요일</label></div></fieldset>
    <button class="primary">풀이 제출</button></form><p id="result" role="status" class="feedback"></p>
    <div class="actions"><button id="again" hidden>다시 풀기</button><a href="#history">내 풀이 기록 보기</a></div></section>${reference(3)}`;
  const requestInput = document.querySelector('#request-form textarea');
  const previous = p.attempts[retryIndex];
  if (previous && previous.request) requestInput.value = previous.request;
  const cycle = document.getElementById('cycle'), clock = document.getElementById('clock');
  function calendar() {
    const time = clock.value || '시간 미정';
    document.getElementById('calendar').textContent = `이번 금요일 · ${time}\n다음 금요일 · ${cycle.value === 'weekly' ? time : '알림 없음'}`;
  }
  cycle.onchange = calendar; clock.oninput = calendar; calendar();
  document.getElementById('request-form').onsubmit = event => {
    event.preventDefault(); const value = event.target.elements.request.value.trim();
    const frequency = /매\s*주|주마다|일주일마다|매\s*금요일/.test(value);
    const one = /이번\s*(주|금요일)|한\s*번만/.test(value);
    const days = [...new Set(value.match(/[월화수목금토일]요일/g) || [])];
    const times = [...value.matchAll(/(오전|오후)?\s*(\d{1,2})(?:\s*시\s*(?:(\d{1,2})분|(반))?|:(\d{2}))/g)].map(([,period,h,m,half,mins]) => {
      const n = Number(h), minute = Number(m || mins || (half ? 30 : 0));
      if (n > 23 || minute > 59 || (period && (n < 1 || n > 12))) return -1;
      return (period ? n % 12 + (period === '오후' ? 12 : 0) : n) * 60 + minute;
    });
    const hints = [];
    if (!frequency || one) hints.push('반복 주기를 ‘매주’로 정해 보세요.');
    if (days.length !== 1 || days[0] !== '금요일') hints.push('요일은 금요일이에요.');
    if (!times.length || times.some(t => t !== 960)) hints.push('시각은 오후 4시(16:00)예요.');
    if (!/회의|미팅|모임/.test(value)) hints.push('어떤 회의인지 적어 보세요.');
    document.getElementById('request-result').textContent = value ? hints.join(' ') || '매주 금요일 16:00, 회의 알림 요청이 완성됐어요.' : '먼저 요청을 한 문장으로 적어 주세요.';
    if (value && !hints.length) { cycle.value = 'weekly'; clock.value = '16:00'; calendar(); }
  };
  const form = document.getElementById('quiz'), again = document.getElementById('again'), result = document.getElementById('result');
  const submit = form.querySelector('button');
  form.onsubmit = event => {
    event.preventDefault();
    if (submit.disabled) return;
    const answer = form.elements.answer.value;
    if (!answer) return;
    const at = new Date().toISOString();
    p.attempts.push({answer, at, request: requestInput.value.trim()});
    if (answer === 'weekly' && !p.completedAt) p.completedAt = at;
    persist();
    result.textContent = answer === 'weekly' ? '정답이에요. 매주 반복하므로 다음 주 금요일에도 알림이 와요.' : '이번 금요일에만 울려요. 다음 주에도 받으려면 반복 주기를 다시 골라 보세요.';
    form.querySelector('fieldset').disabled = true; submit.disabled = true; again.hidden = false;
  };
  again.onclick = () => {
    form.reset(); form.querySelector('fieldset').disabled = false; submit.disabled = false; again.hidden = true;
    result.textContent = ''; form.querySelector('input').focus();
  };
}
function koreanTime(iso) {
  return new Date(iso).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
}
function historyView() {
  const p = profile(), attempts = p.attempts;
  const last = attempts.at(-1);
  view.innerHTML = `<h1>학습 기록</h1><p>${current ? html(current) + ' 님 · ' + storageDescription() : '둘러보기 기록은 지금 연 페이지에서만 보여요.'}</p>
    <section class="sheet"><h2>예약 문제 풀이 ${attempts.length}건 · 완료 미션 ${p.completedAt ? '1' : '0'}개</h2>
    ${p.completedAt ? `<p>첫 정답 · ${html(koreanTime(p.completedAt))} (한국 시간)</p>` : ''}
    ${attempts.length ? `<ol class="history">${attempts.map((entry, index) => `<li><strong>${entry.answer === 'weekly' ? '정답 · 매주 금요일' : '오답 · 이번 금요일만'}</strong> <small>${html(koreanTime(entry.at))}</small>
      ${entry.request ? `<p>${html(entry.request)}</p><a href="#lesson-3/retry-${index}">이 문장 고쳐 쓰기</a>` : ''} </li>`).join('')}</ol>` :
      '<p>확인 문제에서 풀이를 제출하면 선택과 결과가 여기에 남아요. 경험 설문 체크와 요청 미리보기는 풀이에 포함하지 않아요.</p>'}
    ${link(3,last?.answer === 'once' ? '틀린 문제 다시 풀기' : '예약 문제 열기',true)}</section>
    ${p.started ? `<section class="sheet"><h2>마지막으로 연 수업</h2><p>${html(lessonName(p.started))}</p>${link(p.started,'이어서 보기')}</section>` : ''}`;
}
function goHome() {
  if (location.hash === '#home' || !location.hash) render();
  else location.hash = 'home';
}
function render() {
  const route = location.hash.slice(1) || 'home';
  document.getElementById('switch').hidden = !current;
  document.getElementById('survey-link').hidden = !current;
  for (const a of document.querySelectorAll('nav a')) {
    if (a.hash === '#' + route) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  }
  const retry = /^lesson-3\/retry-(\d+)$/.exec(route);
  const found = /^lesson-(\d+)$/.exec(retry ? 'lesson-3' : route);
  const item = found && lessonById.get(Number(found[1]));
  if (item) {
    const p = profile(); p.started = item.id; persist();
    if (item.id === 1) common(item,p);
    else if (item.id === 3) weekly(item,p,retry ? Number(retry[1]) : undefined);
    else if (item.id === 4) jdbcPractice(item,p);
    else explore(item,p);
  } else if (route === 'catalog') catalog();
  else if (route === 'survey') survey();
  else if (route === 'history') historyView();
  else home();
  showStorageNote();
  document.title = (view.querySelector('h1')?.textContent ?? '학습 홈') + ' · AI 활용 학습실';
  view.focus({preventScroll:true}); window.scrollTo(0,0);
}
document.getElementById('switch').onclick = () => { useProfile(''); guest = fresh(); goHome(); };
window.addEventListener('hashchange',render);
render();
