/* 우리 학교 탐정단: AI 추론 수사대 — 게임 진행 로직
   외부 API·서버 없이, data.js의 사건 데이터와 아래 규칙만으로 분석·평가합니다.
   진행 상태는 실행 중에만 유지되며 창을 닫으면 초기화됩니다. */

const stage = document.getElementById('stage');
let scale = 1;
function fit(){
  scale = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
}
window.addEventListener('resize', fit); fit();
// 교사용 확인: 주소 끝에 #hotspots 를 붙이면 조사 영역이 보입니다
if (location.hash.includes('hotspots')) stage.classList.add('show-hot');

// 터치한 곳을 바로 따라오는 돋보기 커서
const lensCursor = document.createElement('div');
lensCursor.id = 'lensCursor';
lensCursor.innerHTML = '<svg class="c-lens" viewBox="0 0 120 120"><path d="M64 64 L106 106" stroke="#3b2a1f" stroke-width="20" stroke-linecap="round"/><path d="M66 66 L104 104" stroke="#a8703c" stroke-width="11" stroke-linecap="round"/><circle cx="42" cy="42" r="32" fill="#dff3f7" fill-opacity=".28" stroke="#3b2a1f" stroke-width="15"/><circle cx="42" cy="42" r="32" fill="none" stroke="#f2c84b" stroke-width="8"/><path d="M24 34 Q30 22 42 20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg><svg class="c-exit" viewBox="0 0 120 120"><circle cx="42" cy="42" r="38" fill="#4f9a94" stroke="#3b2a1f" stroke-width="7"/><path d="M22 42 H58 M44 25 L62 42 L44 59" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const cursorKind = e => lensCursor.classList.toggle('exit', !!(e.target.closest && e.target.closest('.hot.exit')));
document.body.appendChild(lensCursor);
function moveLens(x, y){
  lensCursor.style.transform = `translate(${x}px,${y}px) scale(${Math.max(scale, .78)})`;
  lensCursor.classList.add('on');
}
window.addEventListener('pointerdown', e => {
  moveLens(e.clientX, e.clientY); cursorKind(e);
  lensCursor.classList.remove('tap'); void lensCursor.offsetWidth; lensCursor.classList.add('tap');
  SFX.wake();
  if (e.target.closest && e.target.closest('[disabled]')) SFX.play('locked');
}, true);
window.addEventListener('pointermove', e => { moveLens(e.clientX, e.clientY); cursorKind(e); }, true);
window.addEventListener('touchmove', e => { const p = e.touches[0]; if (p) moveLens(p.clientX, p.clientY); }, { passive:true, capture:true });

const robot = (mood, w) => `<img class="robot" src="${robotShot(mood)}" style="width:${w}px" alt="" draggable="false">`;


const ICON = {
  book:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11"/></svg>',
  home:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>',
  file:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  search:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>',
  prev:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 8 12l7 7"/></svg>',
  next:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
  soundOn:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',
  soundOff:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="m16 10 5 5M21 10l-5 5"/></svg>',
  ask:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M9.6 8.6a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .7-1 1.4M12 14.4h.01"/></svg>',
  plus:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  pin:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  ai:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="12" rx="4"/><path d="M12 2v4M9 12h.01M15 12h.01"/></svg>',
  pen:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  redo:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>'
};

/* ───────── 상태 ───────── */
const S = {
  name:'',
  c:null, place:null, visited:[], got:[], lastNew:null,
  dialog:null, pendingSay:null, step:0, seenSteps:[],
  rep:null, repStep:0, results:{}, nbSel:null, guess:null, lastProgress:0, hintAt:0, blank:'place'
};
/* 조작법 안내: 처음 현장에 들어갈 때 꼭 한 번 */
const TUTOR = { done:false, active:false, step:0, ok:false, timer:0 };

function seededShuffle(arr, seed){
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = arr.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const clueIds = c => Object.keys(c.clues).sort((a,b) => c.clues[a].n - c.clues[b].n);
const reqIds = c => clueIds(c).filter(k => c.clues[k].req);
const extIds = c => clueIds(c).filter(k => !c.clues[k].req);
const has = id => S.got.includes(id);
const allReq = () => reqIds(S.c).every(has);
const curPlace = () => S.c.places.find(p => p.id === S.place);
function findObj(clueId){
  for (const p of S.c.places) for (const o of p.objects) if (o.clue === clueId) return { ob:o, place:p };
  return null;
}
function chipC(id, cls){ const cl = S.c.clues[id]; return `<span class="cc ${cls}" data-act="clue" data-id="${id}" title="${esc(cl.title)}">단서 ${cl.n}</span>`; }

/* ───────── 화면 전환 ───────── */
function setScreen(html){ stage.innerHTML = html + soundBtnHTML(); }
const soundBtnHTML = () => `<button class="round sm sound-btn" data-act="sound" title="소리 켜기/끄기">${SFX.on ? ICON.soundOn : ICON.soundOff}</button>`;
function openModal(html, cls=''){ closeModal(true); const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal'; m.innerHTML = `<div class="paper ${cls}">${html}</div>`; stage.appendChild(m); }
function closeModal(silent){
  const m = document.getElementById('modal'); if (m) m.remove();
  if (!silent && S.fly){ const id = S.fly; S.fly = null; flyToBag(id); }
  if (!silent && S.pendingSay){ const p = S.pendingSay; S.pendingSay = null; if (p.sfx) SFX.play(p.sfx); note(p.text, p.mood); }
}

/* ───────── 이름 묻기 (이 창 안에서만 쓰고 어디에도 저장·전송하지 않아요) ───────── */
const NAME_MAX = 6;
const cleanName = v => { const s = [...v.replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim(); return s.length > 2 ? s.replace(/님$/, '') : s; };
/* 성은 떼고 "지우님"으로 부르기 (두 글자는 "지우"일 수도 있어서 그대로) */
const SURNAMES = '김이박최정강조윤장임한오서신권황안송류유전홍고문양손배백허남심노하곽성차주우구나민진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예경봉사부';
function givenName(full){
  const s = full.trim().split(' ').pop(), n = [...s].length;
  if (!/^[가-힣]+$/.test(s) || n < 3) return s;
  if (/^(남궁|제갈|독고|사공)/.test(s) || (n > 3 && /^(황보|선우|서문|동방)/.test(s))) return s.slice(2);
  return SURNAMES.includes(s[0]) ? s.slice(1) : s;
}
const nm = () => givenName(S.name) || '친구';
const nim = () => nm() + "님";
/* 화면 자판: 마지막 글자를 풀어서 새 자모와 다시 합쳐요 (두벌식) */
const KEY_ROWS = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'];
const KEY_SHIFT = { 'ㅂ':'ㅃ', 'ㅈ':'ㅉ', 'ㄷ':'ㄸ', 'ㄱ':'ㄲ', 'ㅅ':'ㅆ', 'ㅐ':'ㅒ', 'ㅔ':'ㅖ' };
const V_CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], V_JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], V_JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const V_PAIR = { 'ㅗㅏ':'ㅘ', 'ㅗㅐ':'ㅙ', 'ㅗㅣ':'ㅚ', 'ㅜㅓ':'ㅝ', 'ㅜㅔ':'ㅞ', 'ㅜㅣ':'ㅟ', 'ㅡㅣ':'ㅢ', 'ㄱㅅ':'ㄳ', 'ㄴㅈ':'ㄵ', 'ㄴㅎ':'ㄶ', 'ㄹㄱ':'ㄺ', 'ㄹㅁ':'ㄻ', 'ㄹㅂ':'ㄼ', 'ㄹㅅ':'ㄽ', 'ㄹㅌ':'ㄾ', 'ㄹㅍ':'ㄿ', 'ㄹㅎ':'ㅀ', 'ㅂㅅ':'ㅄ' };
const V_SPLIT = Object.fromEntries(Object.entries(V_PAIR).map(([a, b]) => [b, a]));
const hJoin = (c, v, j = '') => String.fromCharCode(0xAC00 + (V_CHO.indexOf(c) * 21 + V_JUNG.indexOf(v)) * 28 + V_JONG.indexOf(j));
const hSplit = ch => { const n = ch.charCodeAt(0) - 0xAC00; return n < 0 || n > 11171 ? null : [V_CHO[Math.floor(n / 588)], V_JUNG[Math.floor(n % 588 / 28)], V_JONG[n % 28]]; };
function hangulAdd(str, k){
  const a = [...str], last = a.pop(); if (!last) return k;
  const head = a.join(''), p = hSplit(last);
  if (V_JUNG.includes(k)){
    if (p && p[2]){ const s = V_SPLIT[p[2]]; return head + hJoin(p[0], p[1], s ? s[0] : '') + hJoin(s ? s[1] : p[2], k); }   // 받침이 다음 글자로
    if (p) return head + (V_PAIR[p[1] + k] ? hJoin(p[0], V_PAIR[p[1] + k]) : last + k);
    if (V_CHO.includes(last)) return head + hJoin(last, k);
    return head + (V_PAIR[last + k] || last + k);
  }
  if (p && !p[2] && V_JONG.includes(k)) return head + hJoin(p[0], p[1], k);
  if (p && p[2] && V_PAIR[p[2] + k]) return head + hJoin(p[0], p[1], V_PAIR[p[2] + k]);
  return str + k;
}
function hangulBack(str){
  const a = [...str], last = a.pop(); if (!last) return '';
  const head = a.join(''), p = hSplit(last); if (!p) return head;
  if (p[2]) return head + hJoin(p[0], p[1], V_SPLIT[p[2]] ? V_SPLIT[p[2]][0] : '');
  return head + (V_SPLIT[p[1]] ? hJoin(p[0], V_SPLIT[p[1]][0]) : p[0]);
}
function renderName(){
  setScreen(`<div class="main">
    <img class="hero-art" src="${heroView()}" alt="" draggable="false">
    <form class="paper name-card" id="nameForm" autocomplete="off">
      <div class="name-top">${robot('happy', 170)}<div class="name-in"><h2>이름이 뭐예요?</h2>
        <input id="nameInput" type="text" inputmode="none" maxlength="${NAME_MAX}" placeholder="이름" aria-label="이름" autocomplete="off" spellcheck="false" value="${esc(S.name)}"></div>
        <button class="btn teal big" type="submit" id="nameGo">시작!</button></div>
      <div class="kbd" id="kbd"></div>
    </form></div>`);
  const inp = document.getElementById('nameInput'), go = document.getElementById('nameGo'), kbd = document.getElementById('kbd');
  const chk = () => { go.disabled = !cleanName(inp.value); };
  let shift = false;
  const draw = () => {
    const key = (k, label, cls = '') => `<button type="button" class="key ${cls}" data-k="${k}">${label}</button>`;
    const rows = KEY_ROWS.map(r => [...r].map(ch => { const c = shift && KEY_SHIFT[ch] || ch; return key(c, c, V_JUNG.includes(c) ? 'v' : ''); }).join(''));
    kbd.innerHTML = `<div>${rows[0]}</div><div>${rows[1]}</div><div>${key('shift', '쌍자음', 'wide' + (shift ? ' on' : ''))}${rows[2]}${key('back', '⌫ 지우기', 'wide del')}</div>`;
  };
  // 손가락이 닿는 순간 바로 입력 (빠르게 쳐도 빠지지 않게)
  kbd.addEventListener('pointerdown', e => {
    const b = e.target.closest('.key'); if (!b) return; e.preventDefault();
    const k = b.dataset.k;
    if (k === 'shift'){ shift = !shift; draw(); SFX.play('tap'); return; }
    const v = k === 'back' ? hangulBack(inp.value) : hangulAdd(inp.value, k);
    if ([...v].length > NAME_MAX){ SFX.play('locked'); return; }
    inp.value = v; chk(); SFX.play('tap');
    if (shift){ shift = false; draw(); }
  });
  draw(); inp.addEventListener('input', chk); chk(); inp.focus();
  document.getElementById('nameForm').addEventListener('submit', e => { e.preventDefault(); const v = cleanName(inp.value); if (!v) return; S.name = v; SFX.play('unlock'); renderMain(); });
}

/* ───────── 메인 ───────── */
function renderMain(){
  S.c = null;
  const cards = CASES.map(c => {
    const done = S.results[c.id];
    const nPlaces = c.places.length, nAll = clueIds(c).length, nReq = reqIds(c).length;
    return `<div class="case-card" data-act="case" data-id="${c.id}" data-no="사건 파일 ${c.no}">
      ${done !== undefined ? `<span class="stamp done-stamp">해결 ${done}점</span>` : ''}
      <span class="stamp lv-${c.level}" style="align-self:flex-start">난이도 ${c.level}</span>
      <h3>${esc(c.title)}</h3>
      <div class="meta">📍 장소 ${nPlaces}곳 · 🔎 단서 ${nAll}개</div>
    </div>`;
  }).join('');
  setScreen(`<div class="main">
    <img class="hero-art" src="${heroView()}" alt="" draggable="false">
    <button class="btn ghost small help-btn" data-act="help">${ICON.book} 탐정 수칙</button>
    <div class="ribbon"><div class="logo-sub">초등 고학년 · AI 추론 수사대</div><h1 class="logo">우리 학교 탐정단</h1></div>
    <div class="cases">${cards}<div class="robo-card">${robot('happy', 190)}<div><div class="bubble">${esc(nim())}이 찾고,<br>부향이가 정리!</div><button class="btn ghost small" data-act="rename">이름 바꾸기</button></div></div></div>



  </div>`);
}

function helpModal(){
  const rows = [['찾기','현장을 <b>눌러서</b> 단서를 찾아요.','#e07a5f'],['묻기','모르면 <b>AI에게 질문</b>해요.','#8a6aa8'],['분석','필수 단서를 다 찾으면 <b>AI 분석</b>!','#4f9a94'],['결론','<b>근거</b>를 보고 내가 결론을 내요.','#6f9a4c']];
  openModal(`<h2>탐정 수칙</h2>
    <div class="rules">${rows.map(([k, t, c], i) => `<div class="rule"><span class="rn" style="background:${c}">${i + 1}</span><span class="rk" style="color:${c}">${k}</span><span class="rt">${t}</span></div>`).join('')}</div>
    <p class="rule-warn">AI도 틀릴 수 있어요. <b>근거를 꼭 확인!</b></p>
    <div class="actions"><button class="btn green" data-act="close">알겠어요!</button></div>`, 'dlg');
}

/* ───────── 사건 안내 ───────── */
function startCase(id){
  const c = CASES.find(x => x.id === id);
  S.c = c; S.place = c.places[0].id; S.visited = [S.place]; S.got = []; S.step = 0; S.seenSteps = [0]; S.nbSel = null;
  S.rep = { place:null, person:null, coactor:null, cause:null, seq:[] }; S.repStep = 0;
  S.dialog = null; S.note = null; S.anaSeen = {}; S.anaGot = -1; S.fly = null; S.asked = {}; S.hintLv = 0; S.thinkDone = {}; S.think = { i:0 }; S.guess = null; S.blank = 'place'; S.hintAt = 0;
  renderBrief();
}
/* 사건 파일 강조: **핵심 문제** , __살펴볼 곳·물건__ */
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="k1">$1</b>').replace(/__(.+?)__/g, '<b class="k2">$1</b>');
function briefHTML(c, inModal){
  return `<div class="tag" style="background:#e9d6b0">사건 파일 No.${c.no}</div>
    <span class="stamp lv-${c.level}" style="position:absolute; right:40px; top:34px; font-size:28px">난이도 ${c.level}</span>
    <h2>${esc(c.title)}</h2>
    <div class="sec"><h4>사건 상황</h4><p>${rich(c.situation)}</p></div>
    <div class="sec"><h4>탐정의 임무</h4><p>${rich(c.mission)}</p></div>
    <div class="facts">
      <div class="fact"><b>${c.places.length}곳</b><span>조사 장소</span></div>
      <div class="fact"><b>${reqIds(c).length}개</b><span>필수 단서</span></div>
      <div class="fact"><b>${extIds(c).length}개</b><span>추가 단서</span></div>
    </div>
    ${inModal ? '' : `<div class="flow">${['🔎 찾기','🧠 AI와 분석','✅ 한 문장 결론'].map(t => `<span>${t}</span>`).join('<em>→</em>')}</div>`}`;
}
function renderBrief(){
  const c = S.c;
  const people = Object.entries(c.people).map(([k,p]) => `<div class="pcard">${headOf(k, 62)}<div><b>${esc(p.name)}</b><span>${esc(p.role)}</span></div></div>`).join('');
  setScreen(`<div class="brief">
    <div class="file paper"><div class="clip"></div>${briefHTML(c)}</div>
    <div class="side">
      <div class="paper people"><h4>사건 관련 인물</h4>${people}</div>
      <div class="robot-talk">${robot('normal', 120)}<div class="bubble left">필수 단서 <b>${reqIds(c).length}개</b> 찾으면 → <b>함께 분석!</b><br>찾은 단서는 제가 바로 정리할게요.</div></div>
      <div style="display:flex; gap:12px; margin-top:auto">
        <button class="btn ghost" data-act="home">${ICON.home} 사건 목록</button>
        <button class="btn rust" style="flex:1" data-act="start">${ICON.search} 현장 조사 시작</button>
      </div>
    </div></div>`);
}

/* ───────── 현장 조사 ───────── */
/* ───────── 인물 그림: assets/characters/<이름>.png 가 있으면 그 그림을, 없으면 그려진 그림을 씁니다 ───────── */
const CHAR_FB = {}, MISSING = new Set();
let charSeq = 0;
function charFallbackHTML(fb){
  return `<img class="char-fb" src="${toyShot(fb.look, fb.kind === 'head' ? 'head' : 'full')}" alt="" draggable="false">`;
}function charImg(pid, w, h, kind = 'full'){
  const p = S.c.people[pid], src = (window.EMBED_CHARS && EMBED_CHARS[p.img]) || `assets/characters/${p.img}.png`, fb = { look:p.look, w, h, kind };
  if (MISSING.has(src)) return charFallbackHTML(fb);
  const id = ++charSeq; CHAR_FB[id] = fb;
  return `<img class="char-photo char-${kind}" data-char="${id}" src="${src}" alt="" draggable="false">`;
}
const headOf = (pid, w) => `<span class="head-av" style="width:${w}px; height:${w}px">${charImg(pid, w, w, 'head')}</span>`;
stage.addEventListener('error', e => {
  const t = e.target;
  if (t.dataset && t.dataset.char){ MISSING.add(t.getAttribute('src')); t.outerHTML = charFallbackHTML(CHAR_FB[t.dataset.char]); }
}, true);

/* ───────── 현장 조사 ───────── */
function renderInvestigate(){
  const c = S.c;
  setScreen(`<div class="inv">
    <div class="inv-top">
      <button class="round sm" data-act="home" title="사건 목록">${ICON.home}</button>
      <div class="case-pill"><span class="lvdot lv-${c.level}">${c.level}</span>사건 ${c.no}. ${esc(c.title)}</div>
      <span class="sp"></span>
      <button class="round" data-act="brief-view">${ICON.file}<span>사건 파일</span></button>
      <button class="round hint" data-act="hint">💡<span>힌트</span></button>
      <button class="round ai" data-act="analysis" id="anaBtn">${ICON.ai}<span>AI 분석</span></button>
      <button class="round ask" data-act="ask">${ICON.ask}<span>AI에게 질문</span></button>
    </div>
    <div class="scene-full" id="scene"></div>
    <div class="inv-left">
      <div class="paper robot-note" id="robotNote"></div>
      <div class="paper viewctl">
        <div class="vbtns"><button data-act="zoomout" title="축소">${ICON.minus}</button><button class="reset" data-act="zoomreset">처음 시점</button><button data-act="zoomin" title="확대">${ICON.plus}</button></div>
        <button class="howto" data-act="tutor-open">✋ 조작법 보기</button>
      </div>
      <div class="paper minimap" id="miniMap"></div>
    </div>
    <div class="paper bag" id="bag"></div>
    <div class="dim" id="dim" data-act="dlg-close"></div>
    <div class="portrait" id="portrait"></div>
    <div class="talk" id="dialog" data-act="dlg-close"></div>
    <div class="tutor" id="tutor"></div>
  </div>`);
  drawScene(); updateHud();
  S.lastProgress = Date.now();
  if (S.note) note(S.note.text, S.note.mood);
  else note(`${nim()}, ${curPlace().intro} 수상한 곳을 톡 눌러 보세요!`);
  if (!TUTOR.done) startTutor();
}

/* ───────── 조작법 연습 (끌기 → 확대 → 누르기) ───────── */
const TUTOR_STEPS = [
  { key:'drag', title:'① 화면 끌기', text:'손가락으로 화면을 <b>꾹 누르고 밀어</b> 보세요.', anim:'hand-drag' },
  { key:'zoom', title:'② 확대·축소', text:'왼쪽 <b>＋ −</b> 버튼(또는 두 손가락)을 눌러 보세요.', anim:'hand-zoom' },
  { key:'tap', title:'③ 조사·이동', text:'물건·사람 <b>톡</b> → 🔍 조사<br>문·표지판에서 <b>➜</b> 표시 → 장소 이동', anim:'hand-tap' }
];
function startTutor(){ TUTOR.active = true; TUTOR.step = 0; renderTutor(); }
function renderTutor(){
  const el = document.getElementById('tutor'); if (!el) return;
  if (!TUTOR.active){ el.innerHTML = ''; el.classList.remove('on'); stage.querySelector('.viewctl') && stage.querySelector('.viewctl').classList.remove('glow'); return; }
  const st = TUTOR_STEPS[TUTOR.step], last = TUTOR.step === TUTOR_STEPS.length - 1;
  TUTOR.ok = last; clearTimeout(TUTOR.timer);
  if (!last) TUTOR.timer = setTimeout(() => { TUTOR.ok = true; const b = document.getElementById('tutorNext'); if (b){ b.disabled = false; b.textContent = '다음 ▶'; } }, 9000);
  el.classList.add('on');
  el.innerHTML = `<div class="tutor-card"><div class="tutor-head">${robot('happy', 54)}<b>조작 연습 ${TUTOR.step + 1}/3</b><span class="tdots">${TUTOR_STEPS.map((s, i) => `<i class="${i <= TUTOR.step ? 'on' : ''}"></i>`).join('')}</span></div>
    <h3>${st.title}</h3><p>${st.text}</p>
    <button class="btn teal small" id="tutorNext" data-act="tutor-next" ${last ? '' : 'disabled'}>${last ? '조사 시작! 🔍' : '해 보면 다음으로!'}</button></div>
    <div class="tutor-hand ${st.anim}">☝️</div>`;
  const vc = stage.querySelector('.viewctl'); if (vc) vc.classList.toggle('glow', st.key === 'zoom');
}
function tutorDid(key){
  if (!TUTOR.active || TUTOR_STEPS[TUTOR.step].key !== key || TUTOR.ok) return;
  TUTOR.ok = true; SFX.play('step');
  const b = document.getElementById('tutorNext'); if (b){ b.disabled = false; b.textContent = '잘했어요! 다음 ▶'; b.classList.add('pulse'); }
}
function tutorNext(){
  if (TUTOR.step < TUTOR_STEPS.length - 1){ TUTOR.step++; renderTutor(); return; }
  TUTOR.active = false; TUTOR.done = true; clearTimeout(TUTOR.timer); resetView(); renderTutor();
  S.lastProgress = Date.now();
  note('준비 완료! 같이 단서를 찾아봐요. 막히면 제가 힌트를 줄게요.', 'happy');
}

/* ───────── 막히면 부향이가 먼저 힌트: 15초 → 말로, 25초 → 물건이 반짝 ───────── */
const HINT_TALK = 15000, HINT_GLOW = 25000;
function hintTarget(){
  const c = S.c, p = curPlace(), open = o => o.clue && !has(o.clue) && !(o.requires && !has(o.requires));
  const req = p.objects.find(o => open(o) && c.clues[o.clue].req), ext = p.objects.find(o => open(o));
  if (req) return { ob:req, text:`💡 이 근처에 '${c.clues[req.clue].kind}' 단서가 있어요!` };
  const other = c.places.find(pl => pl.id !== S.place && pl.objects.some(o => o.clue && c.clues[o.clue].req && !has(o.clue)));
  if (other){ const ex = p.objects.find(o => o.exit === other.id) || p.objects.find(o => o.exit); return { ob:ex, text:`💡 '${other.name}'에 가 볼까요?` }; }
  if (allReq()) return { ob:null, text:'💡 필수 단서 완료! AI 분석을 눌러 봐요.' };
  if (ext) return { ob:ext, text:`💡 이 근처에 '${c.clues[ext.clue].kind}' 추가 단서가 있어요.` };
  return { ob:null, text:'💡 다른 장소도 둘러봐요.' };
}
/* 힌트 버튼: 바로 단서를 반짝이게 */
function hintNow(){
  if (TUTOR.active) return;
  clearHint(); const h = hintTarget(); S.hintLv = 2;
  if (!h.ob){ note(h.text, 'happy'); return; }
  const el = stage.querySelector(`.hot[data-id="${h.ob.id}"]`); if (el) el.classList.add('hinted');
  note(h.ob.exit ? h.text + ' ✨' : '✨ 반짝이는 곳을 눌러 봐요!', 'happy');
}
function clearHint(){ S.hintLv = 0; stage.querySelectorAll('.hot.hinted').forEach(h => h.classList.remove('hinted')); }
setInterval(() => {
  if (!S.c || !document.querySelector('#stage > .inv') || document.getElementById('modal') || document.querySelector('.talk.on') || TUTOR.active) return;
  const idle = Date.now() - S.lastProgress, h = hintTarget();
  if (idle >= HINT_GLOW && S.hintLv < 2 && h.ob){
    S.hintLv = 2; SFX.play('step'); note(`✨ ${nim()}, 반짝이는 곳을 눌러 봐요!`, 'happy');
    const el = stage.querySelector(`.hot[data-id="${h.ob.id}"]`); if (el) el.classList.add('hinted');
  } else if (idle >= HINT_TALK && !S.hintLv){
    S.hintLv = 1; SFX.play('talk'); note(h.text, 'think');
    const n = document.getElementById('robotNote'); if (n){ n.classList.remove('nudge'); void n.offsetWidth; n.classList.add('nudge'); }
  }
}, 2500);function drawScene(){
  clearInfo();
  const p = curPlace(), c = S.c;
  mountScene(c, p);
  const sprites = p.objects.filter(o => o.person).map(o => {
    const s = spriteBox(o, c.people);
    return `<div class="sprite" data-foot="${o.id}" style="left:${s.x}px; top:${s.y}px; width:${s.w}px; height:${s.h}px">${charImg(o.person, Math.round(s.w), Math.round(s.h))}</div>`;
  }).join('');
  document.getElementById('scene').innerHTML = `<canvas id="sceneCanvas" class="scene-art" width="${VIEW.W}" height="${VIEW.H}"></canvas>` + ((hl, i) => hl.slice(0, i) + sprites + hl.slice(i))(hotLayerHTML(c, p), hotLayerHTML(c, p).indexOf('</svg>') + 6);   // 표시 테두리 → 인물 → 이름표 순서로 그려서 테두리가 인물을 덮지 않게
  VW.onFrame = () => updateOverlays(c, p);
  renderLive();
  lensCursor.classList.remove('exit');
  drawMiniMap(); markFound();
}
/* 왼쪽 아래 장소 지도 */
function drawMiniMap(){
  const c = S.c;
  document.getElementById('miniMap').innerHTML = `<h5>${ICON.pin}장소 지도 <em>${c.places.findIndex(p => p.id === S.place) + 1} / ${c.places.length}</em></h5>`
    + c.places.map(p => `<div class="mp ${p.id === S.place ? 'cur' : (S.visited.includes(p.id) ? 'vis' : '')}"><span>${esc(p.name)}</span>${p.id === S.place ? '<b>지금 여기</b>' : (S.visited.includes(p.id) ? '<i>가 봄</i>' : '<i>아직 안 감</i>')}</div>`).join('<div class="mlink"></div>');
}
/* 현장을 가리지 않는 부향이의 짧은 안내 */
function note(text, mood = 'normal'){
  S.note = { text, mood };
  const el = document.getElementById('robotNote'); if (!el) return;
  el.innerHTML = `<div class="rn-head">${robot(mood, 64)}<b>부향이</b></div><p class="typing"></p>`;
  const p = el.querySelector('p'), chars = [...text]; let i = 0;
  clearInterval(note.timer);
  note.timer = setInterval(() => { if (!p.isConnected || i >= chars.length){ clearInterval(note.timer); p.classList.remove('typing'); return; } p.textContent += chars[i++]; }, 28);
}/* 이미 본 단서는 테두리 색을 바꿔 표시합니다 */
function markFound(){
  const p = curPlace();
  stage.querySelectorAll('.hot').forEach(el => { const ob = p.objects.find(o => o.id === el.dataset.id); el.classList.toggle('found', !!(ob && ob.clue && has(ob.clue))); });
}
/* 고른 물건의 테두리를 깜빡인 뒤 다음 동작을 합니다 */
const BLINK_MS = 760;
let blinking = false;
function flashThen(id, next){
  const el = stage.querySelector(`.hot[data-id="${id}"]`);
  if (!el) return next();
  blinking = true; el.classList.add('flash');
  const sc = document.createElement('div'); sc.className = 'scanning'; sc.innerHTML = '🧠 분석 중<i></i>';
  stage.appendChild(sc); placeNear(sc, 18, id);
  setTimeout(() => { el.classList.remove('flash'); sc.remove(); blinking = false; if (el.isConnected) next(); }, BLINK_MS);
}/* 대화창: 화면 아래 둥근 말풍선 + 말하는 인물 크게 */
function say(who, mood, text){
  S.dialog = { who, mood, text };
  const el = document.getElementById('dialog'); if (!el) return;
  const robo = who === 'robot';
  const name = robo ? '부향이 · AI 조수' : S.c.people[who].name;
  el.innerHTML = `<div class="npc-bubble ${robo ? 'robot' : ''}"><div class="talk-name ${robo ? 'robot' : ''}">${esc(name)}</div><div class="talk-text">${esc(text)}</div></div><div class="tap-close">화면을 톡 → 대화 끝</div>`;
  document.getElementById('portrait').innerHTML = robo ? robot(mood, 330) : charImg(who, 420, 640);
  ['dialog','dim','portrait'].forEach(id => document.getElementById(id).classList.add('on'));
  const iv = stage.querySelector('.inv'); if (iv) iv.classList.add('talking');
}
function closeTalk(){ ['dialog','dim','portrait'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove('on'); }); const iv = stage.querySelector('.inv'); if (iv) iv.classList.remove('talking'); }
function updateHud(){
  const c = S.c, rq = reqIds(c), ex = extIds(c);
  const nr = rq.filter(has).length, ne = ex.filter(has).length;
  drawBag();
  markFound();
  const btn = document.getElementById('anaBtn');
  btn.disabled = !allReq(); btn.classList.toggle('ready', allReq());
}
/* 단서 아이템 그림 (제목 낱말로 고름) */
const CLUE_ICONS = [[/진술/,'💬'],[/메모|쪽지/,'📝'],[/기상|날씨/,'🌧️'],[/햇빛/,'☀️'],[/우산/,'☂️'],[/시간표|일정표|기록|역할표|안내/,'📋'],[/바구니/,'🧺'],[/사물함|책상/,'🗄️'],[/거름망|배수/,'🕳️'],[/수도꼭지|연결/,'🚰'],[/호스/,'➰'],[/세면대|물기/,'💧'],[/화분|식물/,'🪴'],[/자석/,'🧲'],[/창문/,'🪟'],[/게시판|작품/,'🖼️'],[/발자국|신발/,'👣'],[/매트/,'🟫'],[/바퀴|손수레|카트/,'🛒']];
const clueIcon = cl => (CLUE_ICONS.find(([r]) => r.test(cl.title)) || [0, '🔍'])[1];
/* 단서 아이템 칸: 분석·보관함에서 같이 씀 */
function clueTile(id, cls = ''){
  const cl = S.c.clues[id];
  return `<span class="ctile ${cl.req ? 'req' : 'ext'} ${cls}" data-act="clue" data-id="${id}" title="${esc(cl.title)}"><i>${clueIcon(cl)}</i><b>${cl.n}</b></span>`;
}
/* 오른쪽 단서 보관함 */
function drawBag(){
  const c = S.c, el = document.getElementById('bag'); if (!el) return;
  const rq = reqIds(c), nr = rq.filter(has).length, ids = clueIds(c);
  el.innerHTML = `<h4>🎒 단서 보관함</h4><div class="bagc"><span class="r">필수 ${nr}/${rq.length}</span><span class="e">추가 ${extIds(c).filter(has).length}/${extIds(c).length}</span></div>
    <div class="slots">${ids.map(id => { const cl = c.clues[id];
      return has(id) ? `<button class="slot2 got ${cl.req ? 'req' : 'ext'} ${S.lastNew === id ? 'newin' : ''}" data-act="clue" data-id="${id}" data-slot="${id}"><i>${clueIcon(cl)}</i><span>${esc(cl.title)}</span><b>${cl.n}</b></button>`
        : `<div class="slot2 ${cl.req ? 'req' : 'ext'}" data-slot="${id}"><i>?</i><b>${cl.n}</b></div>`; }).join('')}</div>
    <div class="lock">${allReq() ? '✅ AI 분석 열림!' : `필수 ${rq.length - nr}개 더 → AI 분석`}</div>`;
}
/* 단서를 보관함 칸으로 쏙 넣는 연출 */
function flyToBag(id){
  const slot = stage.querySelector(`[data-slot="${id}"]`); if (!slot) return;
  const st = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
  const f = document.createElement('span'); f.className = 'flyitem'; f.textContent = clueIcon(S.c.clues[id]);
  stage.appendChild(f);
  requestAnimationFrame(() => { f.style.transform = `translate(${(r.left - st.left) / scale + r.width / scale / 2 - 800}px, ${(r.top - st.top) / scale + r.height / scale / 2 - 450}px) scale(.45)`; f.style.opacity = '.9'; });
  setTimeout(() => { f.remove(); slot.classList.add('newin'); SFX.play('pick'); }, 650);
}
/* 새 단서와 이어지는, 이미 찾은 단서들 */
const linksOf = id => [...new Set(S.c.relations.filter(r => (r[0] === id && has(r[1])) || (r[1] === id && has(r[0]))).map(r => r[0] === id ? r[1] : r[0]))];
function ripple(e){
  const sc = document.getElementById('scene'); if (!sc) return;
  const r = sc.getBoundingClientRect();
  const d = document.createElement('span'); d.className = 'ripple';
  d.style.left = (e.clientX - r.left) / scale + 'px'; d.style.top = (e.clientY - r.top) / scale + 'px';
  const st = stage.getBoundingClientRect(); S.tap = [(e.clientX - st.left) / scale, (e.clientY - st.top) / scale];
  sc.appendChild(d); setTimeout(() => d.remove(), 600);
}
function inspect(id){
  if (blinking || TUTOR.active) return;
  const p = curPlace(); const ob = p.objects.find(o => o.id === id); if (!ob) return;
  if (ob.exit){
    SFX.play('door');
    S.place = ob.exit; if (!S.visited.includes(ob.exit)) S.visited.push(ob.exit);
    S.lastProgress = Date.now(); clearHint();
    drawScene(); note(curPlace().intro); updateHud(); return;
  }
  SFX.play('inspect');
  flashThen(id, () => {
    if (ob.person){ talkTo(ob); return; }
    if (ob.requires && !has(ob.requires)){ SFX.play('talk'); say('robot', 'think', ob.locked); return; }
    if (ob.clue){
      const isNew = !has(ob.clue);
      if (isNew){ S.got.push(ob.clue); S.fly = ob.clue; S.lastProgress = Date.now(); clearHint(); }
      const wasDone = isNew && allReq() && S.c.clues[ob.clue].req;
      SFX.play(isNew ? 'clue' : 'again');
      openZoom(ob.clue, isNew);
      updateHud();
      const lk = linksOf(ob.clue).map(k => S.c.clues[k].n);
      if (wasDone) S.pendingSay = { who:'robot', mood:'happy', sfx:'unlock', text:'필수 단서 완료! 🎉 오른쪽 위 AI 분석에서 함께 정리해요.' };
      else if (isNew) S.pendingSay = { who:'robot', mood:'happy', text: lk.length ? `단서 ${S.c.clues[ob.clue].n} 입력! 단서 ${lk.join('·')}와 연결됐어요 🔗` : `단서 ${S.c.clues[ob.clue].n} 입력! 아직 연결된 단서는 없어요.` };
      return;
    }
    showInfo(ob.name, ob.comment, ob.id);
  });
}
/* ───────── 인물과 대화: 질문을 골라 묻기 ───────── */
function talkTo(ob, ans){
  const T = (TALKS[S.c.id] || {})[ob.id]; if (!T){ say(ob.person, 'normal', ob.comment); return; }
  S.asked = S.asked || {}; const asked = S.asked[ob.id] || [];
  say(ob.person, 'normal', ans ? ans.text : `${nim()}, ${T.hi}`);
  const order = seededShuffle([...T.qs.keys()], S.c.no * 17 + ob.id.length);
  const box = document.getElementById('dialog'); if (!box) return;
  box.insertAdjacentHTML('beforeend', `<div class="me-area">${ans && ans.q ? `<div class="me-bubble"><b>🕵️ ${esc(nm())}</b>${esc(ans.q)}</div>` : ''}<div class="qchoices">${order.map(i => `<button class="qbtn ${asked.includes(i) ? 'used' : ''}" data-act="askp" data-o="${ob.id}" data-i="${i}">${esc(T.qs[i][0])}</button>`).join('')}</div></div>`);
  if (ans && ans.badge){ const nb = box.querySelector('.npc-bubble'); if (nb) nb.insertAdjacentHTML('beforeend', `<div class="qbadge ${ans.good ? 'good' : 'bad'}">${ans.badge}</div>`); }
}
function askPerson(oid, i){
  const p = curPlace(), ob = p.objects.find(o => o.id === oid), T = TALKS[S.c.id][oid], q = T.qs[i];
  S.asked = S.asked || {}; (S.asked[oid] = S.asked[oid] || []).includes(i) || S.asked[oid].push(i);
  let badge = q[2] ? '🧠 중요한 이야기!' : '🤔 사건과는 관계없는 이야기';
  if (q[2] && ob.clue){
    if (!has(ob.clue)){
      S.got.push(ob.clue); S.lastProgress = Date.now(); clearHint(); SFX.play('clue');
      const wasDone = allReq() && S.c.clues[ob.clue].req; updateHud(); setTimeout(() => flyToBag(ob.clue), 50);
      const lk = linksOf(ob.clue).map(k => S.c.clues[k].n);
      note(wasDone ? '필수 단서 완료! 🎉 AI 분석에서 함께 정리해요.' : lk.length ? `단서 ${S.c.clues[ob.clue].n} 입력! 단서 ${lk.join('·')}와 연결 🔗` : `단서 ${S.c.clues[ob.clue].n} 입력! 보관함에 넣었어요.`, 'happy');
      badge = `🎒 단서 ${S.c.clues[ob.clue].n} 획득!`;
    } else badge = '🎒 이미 들은 단서예요';
  } else SFX.play(q[2] ? 'pick' : 'again');
  talkTo(ob, { text:q[1], good:q[2], badge, q:q[0] });
}
/* 단서가 아닌 물건·빈 곳: 짧은 설명 카드 */
function showInfo(name, text, id){
  clearInfo();
  const d = document.createElement('div'); d.className = 'infocard';
  d.innerHTML = `<b>🔍 ${esc(name)}</b><p>${esc(text)}</p><small>🧠 단서는 아니에요</small>`;
  stage.appendChild(d); placeNear(d, 22, id); SFX.play('tap');
  showInfo.t = setTimeout(() => d.remove(), 4000);
}
function clearInfo(){ clearTimeout(showInfo.t); stage.querySelectorAll('.infocard').forEach(e => e.remove()); }
/* 누른 곳 위에 두고, 위가 좁으면 아래에 둡니다. 위쪽 버튼·왼쪽 안내·오른쪽 보관함과 겹치지 않는 범위 안에서만 움직여요 */
const SAFE = { l:264, r:1350, t:96, b:884 };
/* 표시를 놓을 빈자리 찾기: 누른 물건·다른 물건·인물·이름표를 가장 덜 가리는 곳 (위 → 아래 → 옆 순서로 비교) */
function stageBox(e){ const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { l:(r.left - s.left) / scale, t:(r.top - s.top) / scale, r:(r.right - s.left) / scale, b:(r.bottom - s.top) / scale }; }
const ovl = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
function placeNear(el, gap, id){
  const [x, y] = S.tap || [800, 450], w = el.offsetWidth, h = el.offsetHeight;
  const mine = e => id && (e.dataset.id === id || e.dataset.foot === id);
  const all = [...stage.querySelectorAll('#scene .hot, #scene .sprite, #scene .npc-name')].map(e => { let b = stageBox(e); if (e.classList.contains('sprite')){ const m = (b.r - b.l) * .2; b = { l:b.l + m, t:b.t + (b.b - b.t) * .04, r:b.r - m, b:b.b }; } return { e, b }; }).filter(o => o.b.r > o.b.l && o.b.b > o.b.t);
  const own = all.filter(o => mine(o.e)).map(o => o.b);
  const T = own.length ? { l:Math.min(...own.map(b => b.l)), t:Math.min(...own.map(b => b.t)), r:Math.max(...own.map(b => b.r)), b:Math.max(...own.map(b => b.b)) } : { l:x - 4, t:y - 4, r:x + 4, b:y + 4 };
  const others = all.filter(o => !mine(o.e));
  const fit = (l, t) => { l = Math.max(SAFE.l, Math.min(SAFE.r - w, l)); t = Math.max(SAFE.t, Math.min(SAFE.b - h, t)); return { l, t, r:l + w, b:t + h }; };
  const xs = [], ys = [];
  for (let k = T.l - w; k <= T.r; k += 40) xs.push(k); xs.push(x - w / 2);
  for (let k = T.t - h; k <= T.b; k += 30) ys.push(k); ys.push(y - h / 2);
  const cands = [];
  xs.forEach(cx => { cands.push([fit(cx, T.t - gap - h), 'up', 0]); cands.push([fit(cx, T.b + gap), 'down', 40]); });
  ys.forEach(cy => { cands.push([fit(T.r + gap, cy), 'side', 80]); cands.push([fit(T.l - gap - w, cy), 'side', 80]); });
  let best = null;
  for (const [b, dir, pref] of cands){
    let s = ovl(b, T) / Math.max(64, (T.r - T.l) * (T.b - T.t)) * 1e6 + pref;
    for (const o of others){ const a = (o.b.r - o.b.l) * (o.b.b - o.b.t); s += ovl(b, o.b) / a * (o.e.classList.contains('hot') ? 3000 : 30000); }
    s += Math.hypot((b.l + b.r) / 2 - x, (b.t + b.b) / 2 - y) * .4;
    if (!best || s < best.s) best = { s, b, dir };
  }
  const { b, dir } = best;
  const realDir = dir === 'side' ? 'side' : (b.b <= T.t + 1 ? 'up' : b.t >= T.b - 1 ? 'down' : 'side');
  el.style.left = b.l + 'px'; el.style.top = b.t + 'px';
  el.classList.remove('up', 'down', 'side'); el.classList.add(realDir);
  el.style.setProperty('--tail', Math.max(34, Math.min(w - 34, x - b.l)) + 'px');
}
const EMPTY_LINES = ['특별한 건 없어 보여요.', '여기엔 단서가 없는 것 같아요.', '깨끗해요. 다른 곳을 볼까요?'];

/* 단서 확대 화면 */
function clueVisual(id){
  const cl = S.c.clues[id]; const f = findObj(id);
  if (cl.doc) return `<div class="docpaper"><h3>${esc(cl.doc.title)}</h3>${cl.doc.lines.map(l => `<div>${esc(l)}</div>`).join('')}</div>`;
  if (f && f.ob.person) return `<div class="speaker"><div class="zoom-person">${charImg(f.ob.person, 320, 520)}</div><div class="tag" style="font-size:20px; padding:6px 18px">${esc(S.c.people[f.ob.person].name)}의 이야기</div></div>`;
  return `<div class="lens"><img class="zoom-obj" src="${zoomView(S.c, f.place, f.ob)}" alt="" draggable="false"></div><div class="lens-handle"></div>`;}
/* 부향이가 단서를 처리하는 과정: 입력 → 분류 → 연결 → 다음 확인 */
function aiBox(cl, id){
  const lk = linksOf(id).map(k => S.c.clues[k].n);
  const steps = [['입력', '✓'], ['분류', cl.kind], ['연결', lk.length ? '단서 ' + lk.join('·') : '아직 없음'], ['다음 확인', cl.ai.next]];
  return `<div class="ai-box">${robot('think', 84)}<div class="ai-in"><div class="say">${esc(cl.ai.say)}</div>
    <div class="aiflow">${steps.map(([k, v], i) => `<span class="af" style="animation-delay:${.15 + i * .35}s"><small>${k}</small>${esc(v)}</span>`).join('<em>›</em>')}</div></div></div>`;
}
function clueTags(cl){
  return `<span class="tag ${cl.req ? 'req' : 'ext'}">${cl.req ? '필수' : '추가'}</span><span class="tag kind">${esc(cl.kind)}</span>`;
}
function openZoom(id, isNew){
  const cl = S.c.clues[id];
  openModal(`<div class="zoom-left">${clueVisual(id)}</div>
    <div class="zoom-right">
      <div class="badge ${isNew ? '' : 'again'}">${isNew ? '새 단서 발견!' : '수첩 속 단서 다시 보기'}</div>
      <h2>단서 ${cl.n}. ${esc(cl.title)}</h2>
      <div class="tags">${clueTags(cl)}</div>
      <div class="ctext">${esc(cl.text)}</div>
      ${aiBox(cl, id)}
      <div class="actions"><button class="btn green" data-act="close">${isNew ? '🎒 보관함에 넣기' : '닫기'}</button></div>
    </div>`, 'zoom');
}

/* 탐정 수첩 */
function openNotebook(sel){
  const c = S.c; const ids = clueIds(c);
  if (sel) S.nbSel = sel;
  if (!S.nbSel || !has(S.nbSel)) S.nbSel = ids.find(has) || null;
  const list = ids.filter(has).map(k => { const cl = c.clues[k]; return `<button class="nb-item ${cl.req ? '' : 'ext'} ${S.nbSel === k ? 'sel' : ''}" data-act="nbsel" data-id="${k}"><span class="num">${clueIcon(cl)}</span><b>${esc(cl.title)}</b></button>`; }).join('')
    + reqIds(c).filter(k => !has(k)).map(() => `<div class="nb-item unk"><span class="num">?</span><span>아직 찾지 못한 필수 단서</span></div>`).join('');
  let detail = `<div class="empty-msg">아직 수첩이 비어 있어요.<br>현장의 사물이나 사람을 눌러 단서를 찾아보세요!</div>`;
  if (S.nbSel){ const cl = c.clues[S.nbSel]; detail = `<div class="nbbig">${clueIcon(cl)}</div><h3>${esc(cl.title)}</h3><div class="ctext">${esc(cl.text)}</div><div class="say1">🧠 ${esc(cl.ai.say)}</div>`; }
  const nr = reqIds(c).filter(has).length;
  openModal(`<div class="nb-head"><h2>탐정 수첩</h2><span class="tag req">필수 ${nr}/${reqIds(c).length}</span><span class="tag ext">추가 ${extIds(c).filter(has).length}/${extIds(c).length}</span><span style="flex:1"></span><button class="btn green small" data-act="close">닫기</button></div>
    <div class="nb-body"><div class="nb-list scroll">${list}</div><div class="nb-detail scroll">${detail}</div></div>`, 'nb');
}

/* ───────── AI 종합 분석: 큰 글씨 4단계 (정리 → 가설 → 검증 → 결론) ───────── */
const ANA_STEPS = ['가설','검증','결론'];
const KINDS = ['사실','기록','흔적','진술'];
const KIND_TIP = { '사실':'직접 봤어요', '기록':'적혀 있어요', '흔적':'자국이 남았어요', '진술':'확인 필요!' };
function hypOrder(c){ return seededShuffle(c.hyps, c.no * 7 + 3); }
function hypVerdict(h){
  const conGot = h.con.filter(has), supMiss = h.sup.filter(k => !has(k));
  if (conGot.length) return { cls:'bad', t:'모순!' };
  if (h.best) return supMiss.length ? { cls:'ok', t:'가장 그럴듯' } : { cls:'best', t:'가장 그럴듯' };
  return { cls:'unk', t:'근거 부족' };
}
const hL = (c, h) => 'ABCDE'[hypOrder(c).indexOf(h)];
const gotIds = () => clueIds(S.c).filter(has);
function renderAnalysis(){
  const c = S.c, st = Math.min(S.step, 2), hs = hypOrder(c), best = hs.find(h => h.best);
  S.step = st;
  let body = '', say = '';
  if (st === 0){
    say = `${esc(nim())}은 어떤 게 맞을 것 같아요? ✋`;
    body = `<div class="hcards n${hs.length}">${hs.map(h => `<button class="hcard ${S.guess === h.id ? 'guessed' : ''}" data-act="guess" data-id="${h.id}"><b class="hl">${hL(c, h)}</b><p>${esc(h.short)}</p></button>`).join('')}</div>`;
  }
  if (st === 1){
    say = '✗가 있으면 의심!';
    body = `<div class="hcards n${hs.length}">${hs.map(h => { const v = hypVerdict(h), ok = h.sup.filter(has).length, no = h.con.filter(has).length;
      return `<div class="hcard v-${v.cls}"><b class="hl">${hL(c, h)}</b><p>${esc(h.short)}</p><div class="marks"><span class="mk ok">✓ ${ok}</span><span class="mk no">✗ ${no}</span></div></div>`; }).join('')}</div>`;
  }
  if (st === 2){
    const g = hs.find(h => h.id === S.guess), miss = extIds(c).filter(k => !has(k)).length;
    say = `결론은 ${esc(nim())}이 내려요!`;
    body = `<div class="final"><div class="fbest"><small>🧠 부향이</small><b>${hL(c, best)}. ${esc(best.short)}</b>
      ${g ? `<div class="vsl ${g.best ? 'same' : 'diff'}">✋ 내 예상 ${hL(c, g)} ${g.best ? '— 같아요 🤝' : '— 달라요 🤔'}</div>` : ''}
      ${miss ? `<button class="btn ghost small" data-act="back-inv">🔎 단서 ${miss}개 더 찾기</button>` : ''}</div></div>`;
  }
  const prev = st > 0 ? `<button class="btn ghost" data-act="astep" data-n="${st-1}">${ICON.prev}</button>` : '';
  const next = st < 2 ? `<button class="btn teal big" data-act="astep" data-n="${st+1}">다음 ${ICON.next}</button>` : `<button class="btn rust big" data-act="report">${ICON.pen} 결론 쓰기</button>`;
  setScreen(`<div class="ana">
    <div class="topbar"><button class="btn gold" data-act="back-inv">${ICON.prev} 현장으로</button>${robot('think', 56)}<span class="case-name">AI 분석</span><span class="sp"></span><button class="btn ghost small" data-act="ask">${ICON.ask} 질문</button><button class="btn ghost small" data-act="home">${ICON.home}</button></div>
    <div class="asteps">${ANA_STEPS.map((t,i) => `<button class="as ${i < st ? 'done' : ''} ${i === st ? 'now' : ''}" data-act="astep" data-n="${i}"><b>${i+1}</b>${t}</button>`).join('<em>›</em>')}</div>
    <div class="abody">${body}</div>
    <div class="afoot">${robot(st === 2 ? 'happy' : 'think', 90)}<div class="abubble">${say}</div>${prev}${next}</div>
  </div>`);
  S.anaSeen = S.anaSeen || {};
  if (!S.anaSeen[st]){ S.anaSeen[st] = true; const ab = stage.querySelector('.abody'); const th = document.createElement('div'); th.className = 'thinking'; th.innerHTML = `<div>${robot('think', 150)}<b>🧠 부향이가 ${['가설을 만드는', '단서를 맞춰 보는', '결론을 고르는'][st]} 중…</b><i></i></div>`; ab.appendChild(th); setTimeout(() => th.remove(), 1300); }
}

/* ───────── AI에게 질문하기 (정해진 질문 + 규칙으로 만든 답) ───────── */
const plainChip = id => `<span class="cc s plain">단서 ${S.c.clues[id].n}</span>`;
const ASK = [
  { group:'수사 도움받기', items:[
    { id:'sum', q:'지금까지 알아낸 걸 정리해 줄래요?', a(){
      const ids = gotIds(), n = k => ids.filter(i => S.c.clues[i].kind === k).length;
      return { used:ids, rule:'모은 단서를 사실·기록·흔적·진술로 나눠 개수를 세요.', level:ids.length ? 'part' : 'none',
        ans: ids.length ? `단서 ${ids.length}개: 사실 ${n('사실')} · 기록 ${n('기록')} · 흔적 ${n('흔적')} · 진술 ${n('진술')}. 결론은 아직이에요.` : '아직 단서가 없어요. 입력이 없으면 답도 없어요!' };
    } },
    { id:'first', q:'어떤 단서부터 다시 보면 좋을까요?', a(){
      const ids = gotIds(), score = i => S.c.relations.filter(r => (r[0] === i && has(r[1])) || (r[1] === i && has(r[0]))).length;
      const best = ids.slice().sort((a, b) => score(b) - score(a))[0];
      if (!best || !score(best)) return { used:ids, rule:'다른 단서와 연결이 가장 많은 단서를 골라요.', level:'none', ans:'아직 이어지는 단서가 없어요.' };
      return { used:[best], rule:'다른 단서와 연결이 가장 많은 단서를 골라요.', level:'part', ans:`'${S.c.clues[best].title}'부터! 다른 단서 ${score(best)}개와 이어져요.` };
    } },
    { id:'link', q:'서로 이어지는 단서가 있어요?', a(){
      const rs = S.c.relations.filter(r => has(r[0]) && has(r[1]) && r[2] !== '비교').slice(0, 3);
      return { used:[...new Set(rs.flatMap(r => [r[0], r[1]]))], rule:'두 단서의 시간·장소·인물·원인이 겹치는지 비교해요.', level:rs.length ? 'sure' : 'none',
        ans: rs.length ? rs.map(r => `단서 ${S.c.clues[r[0]].n}${nj(S.c.clues[r[0]].n,'과')} 단서 ${S.c.clues[r[1]].n}${nj(S.c.clues[r[1]].n,'은')} ${r[2]} 관계.`).join(' ') + ' 왜 이어질까요?' : '아직 없어요. 더 조사해 봐요!' };
    } },
    { id:'conflict', q:'비교해 봐야 할 정보가 있어요?', a(){
      const rs = S.c.relations.filter(r => has(r[0]) && has(r[1]) && r[2] === '비교').slice(0, 2);
      return { used:[...new Set(rs.flatMap(r => [r[0], r[1]]))], rule:'같은 일을 다르게 말하거나, 다른 설명을 지워 주는 단서 쌍을 찾아요.', level:rs.length ? 'sure' : 'none',
        ans: rs.length ? rs.map(r => `단서 ${S.c.clues[r[0]].n}${nj(S.c.clues[r[0]].n,'과')} 단서 ${S.c.clues[r[1]].n}${nj(S.c.clues[r[1]].n,'을')} 비교!`).join(' ') + ' 다른 점을 찾으면 가능성이 줄어요.' : '아직 비교할 단서가 없어요.' };
    } },
    { id:'left', q:'아직 확인하지 못한 게 뭐예요?', a(){
      const c = S.c, left = reqIds(c).filter(k => !has(k)).length, ex = extIds(c).filter(k => !has(k)).length, unv = c.places.filter(p => !S.visited.includes(p.id));
      return { used:[], rule:'찾아야 할 단서 수와 찾은 단서 수, 가 본 장소를 비교해요.', level:'sure',
        ans:`필수 ${left}개 · 추가 ${ex}개 남음. ${unv.length ? `안 가 본 곳: ${unv.map(p => p.name).join(', ')}` : '장소는 다 가 봤어요.'}` };
    } },
    { id:'trust', q:'어떤 정보를 조심해서 봐야 해요?', a(){
      const v = gotIds().filter(i => S.c.clues[i].kind === '진술');
      return { used:v, rule:'사람이 말한 정보(진술)를 골라 “확인 필요” 표시를 붙여요.', level:v.length ? 'sure' : 'none',
        ans: v.length ? `진술 ${v.length}개 → 기록·흔적으로 한 번 더 확인!` : '아직 진술이 없어요. 사람에게 말을 걸어 봐요.' };
    } },
    { id:'who', q:'누가 그랬는지 그냥 알려 주세요!', a(){
      return { used:[], rule:'결론을 바로 말하지 않고, 근거를 비교하도록 안내해요.', level:'none', ans:nim() + ', 그건 비밀! 근거는 직접 확인해야 해요. 잘못한 사람이 꼭 있는 것도 아니에요.' };
    } }
  ] },
  { group:'AI에 대해 알아보기', items:[
    { id:'how', q:'부향이는 어떻게 답을 만들어요?', a(){ return { used:[], rule:'질문 → 정보 찾기 → 규칙 적용 → 답 만들기', level:'sure', ans:'질문 읽기 → 단서 찾기 → 규칙 적용 → 답! 위 ①~④가 그 과정이에요.' }; } },
    { id:'real', q:'부향이는 진짜로 생각해요?', a(){ return { used:[], rule:'이 프로그램이 만들어진 방식을 그대로 설명해요.', level:'sure', ans:'사람처럼 생각하진 않아요. 사건 정보와 규칙으로 움직이는 프로그램이에요.' }; } },
    { id:'wrong', q:'부향이의 답은 항상 맞아요?', a(){ return { used:[], rule:'입력 정보와 규칙의 한계를 확인해요.', level:'sure', ans:'틀릴 수 있어요! 정보가 부족하면 답도 틀려요. 근거를 꼭 확인!' }; } },
    { id:'many', q:'단서가 많은 쪽이 정답이에요?', a(){ return { used:[], rule:'지지 단서 수보다 모순 여부를 먼저 봐요.', level:'sure', ans:'아니요! 부딪히는 단서 1개가 더 중요할 수 있어요.' }; } },
    { id:'unknown', q:'모르는 질문도 대답할 수 있어요?', a(){ return { used:[], rule:'입력된 질문 목록 안에서만 답해요.', level:'sure', ans:'아니요. 인터넷 없이, 여기 있는 질문에만 답해요.' }; } },
    { id:'privacy', q:'제 이름이나 답을 기억해요?', a(){ return { used:[], rule:'게임에 저장되는 정보를 확인해요.', level:'sure', ans:'이 창이 열려 있는 동안만 기억해요. 창을 닫으면 다 지워져요.' }; } }
  ] }
];
const ASK_LEVEL = { sure:['확인된 내용','sure'], part:['일부만 확인됨','part'], none:['아직 알 수 없음','none'] };
function askItem(id){ for (const g of ASK) for (const it of g.items) if (it.id === id) return it; }
function openAsk(sel){
  S.askSel = sel || null;
  const list = ASK.map(g => `<h4>${g.group}</h4>` + g.items.map(it => `<button class="ask-q ${it.id === sel ? 'sel' : ''}" data-act="askq" data-id="${it.id}">${esc(it.q)}</button>`).join('')).join('');
  let right = `<div class="ask-empty">${robot('normal', 130)}<p>질문을 골라 주세요!<br>제가 <b>어떻게</b> 답을 만드는지 보여 줄게요.</p></div>`;
  if (sel){
    const it = askItem(sel), r = it.a(), lv = ASK_LEVEL[r.level];
    right = `<div class="ask-steps">
      <div class="astep" style="animation-delay:.05s"><b>①</b><div><small>질문 읽기</small><p>“${esc(it.q)}”</p></div></div>
      <div class="astep" style="animation-delay:.4s"><b>②</b><div><small>찾아본 정보</small><p>${r.used.length ? r.used.map(plainChip).join('') : '규칙과 진행 상황'}</p></div></div>
      <div class="astep" style="animation-delay:.75s"><b>③</b><div><small>적용한 규칙</small><p>${esc(r.rule)}</p></div></div>
      <div class="astep ans" style="animation-delay:1.1s"><div class="ans-head">${robot(r.level === 'none' ? 'think' : 'happy', 62)}<small>④ 부향이의 답</small><span class="conf ${lv[1]}">${lv[0]}</span></div><p>${esc(r.ans)}</p></div>
    </div>`;
  }
  openModal(`<div class="nb-head"><h2>AI에게 질문하기</h2><span class="ask-limit">정해진 질문에만 답하는 규칙 기반 AI예요</span><span style="flex:1"></span><button class="btn green small" data-act="close">닫기</button></div>
    <div class="nb-body"><div class="ask-list scroll">${list}</div><div class="ask-panel scroll">${right}</div></div>`, 'nb');
}

/* ───────── 최종 사건 보고서: 한 문장 결론 + 순서 ───────── */
const REP_ITEMS = [
  { k:'place', label:'장소', icon:'📍', empty:'장소?' },
  { k:'person', label:'관련 인물', icon:'🧑', empty:'누구?' },
  { k:'coactor', label:'함께한 사람', icon:'🤝', empty:'함께?' },
  { k:'cause', label:'원인', icon:'💡', empty:'왜?' }
];
function optOrder(item){ const c = S.c; const n = c.report[item].options.length; return seededShuffle([...Array(n).keys()], c.no * 13 + (item === 'place' ? 1 : 5)); }
function seqOrder(){ const n = S.c.report.seq.steps.length; let o = seededShuffle([...Array(n).keys()], S.c.no * 31 + 9); if (o.every((v,i) => v === i)) o = o.reverse(); return o; }
function answerText(k, val){
  const c = S.c, r = c.report;
  if (k === 'place' || k === 'cause') return val === null ? null : r[k].options[val];
  if (k === 'person') return val === null ? null : (val === 'none' ? '관련 인물 없음' : c.people[val].name);
  if (k === 'coactor') return val === null ? null : (val === 'none' ? '없음' : c.people[val].name);
  if (k === 'seq') return val.length === r.seq.steps.length ? `${val.length}단계 완성` : (val.length ? `${val.length} / ${r.seq.steps.length}단계` : null);
}
const repDone = k => k === 'seq' ? S.rep.seq.length === S.c.report.seq.steps.length : S.rep[k] !== null;
/* 결론 문장: 📍[장소]에서 🧑[인물](🤝 함께: [사람])의 행동으로, 💡[원인] 때문에 일어났어요. */
function sentenceHTML(get, cls){
  const b = k => { const it = REP_ITEMS.find(x => x.k === k), v = get(k); return `<button class="blank ${cls(k)} ${v ? 'filled' : ''}" data-act="blank" data-k="${k}">${it.icon} ${v ? esc(v) : it.empty}</button>`; };
  return `${b('place')}에서 ${b('person')}<span class="sm">(${b('coactor')})</span>의 행동으로,<br>${b('cause')} 때문에 일어났어요.`;
}
function renderReport(){
  const left = REP_ITEMS.filter(x => !repDone(x.k)).length;
  setScreen(`<div class="rep-screen">
    <div class="topbar"><span class="case-name">✅ 한 문장 결론</span><span class="sp"></span><button class="btn ghost small" data-act="home">${ICON.home}</button></div>
    <div class="paper rep-full"><div class="sent">${sentenceHTML(x => answerText(x, S.rep[x]), () => '')}</div><p class="rep-tip">빈칸을 톡!</p></div>
    <div class="rep-foot"><button class="btn ghost big" data-act="back-ana">🧠 AI 분석</button>
      <button class="btn rust big" data-act="submit" ${left ? 'disabled' : ''}>${ICON.pen} ${left ? `${left}칸 남음` : '제출!'}</button></div>
  </div>`);
}
/* 빈칸을 누르면 고르는 창 */
function openPick(k){
  const c = S.c, r = c.report, it = REP_ITEMS.find(x => x.k === k);
  let ch;
  if (k === 'place' || k === 'cause') ch = optOrder(k).map(i => `<button class="opt ${S.rep[k] === i ? 'sel' : ''}" data-act="pick" data-k="${k}" data-v="${i}">${esc(r[k].options[i])}</button>`);
  else {
    const ppl = Object.entries(c.people).map(([id,p]) => `<button class="opt person ${S.rep[k] === id ? 'sel' : ''}" data-act="pick" data-k="${k}" data-v="${id}">${headOf(id, 56)}${esc(p.name)}</button>`);
    const none = `<button class="opt ${S.rep[k] === 'none' ? 'sel' : ''}" data-act="pick" data-k="${k}" data-v="none">${k === 'person' ? '없음' : '없음 (혼자)'}</button>`;
    ch = k === 'coactor' ? [none, ...ppl] : [...ppl, none];
  }
  openModal(`<h2>${it.icon} ${it.label}</h2><div class="pick-grid">${ch.join('')}</div>`, 'dlg pickdlg');
}

/* ───────── AI 평가 ───────── */
function evaluate(){
  const c = S.c, r = c.report, a = S.rep, coA = a.coactor === 'none' ? null : a.coactor;
  const items = [
    { k:'place', ok: a.place === r.place.ok }, { k:'person', ok: a.person === r.person.ok },
    { k:'coactor', ok: coA === r.coactor.ok }, { k:'cause', ok: a.cause === r.cause.ok }
  ].map(x => Object.assign(x, { pts: x.ok ? SCORE[x.k] : 0 }));
  return { items, total: items.reduce((s,x) => s + x.pts, 0) };
}
function correctText(k){
  const c = S.c, r = c.report;
  if (k === 'place' || k === 'cause') return r[k].options[r[k].ok];
  if (k === 'person') return c.people[r.person.ok].name;
  if (k === 'coactor') return r.coactor.ok ? c.people[r.coactor.ok].name : '없음';
}
function renderResult(){
  const c = S.c, ev = evaluate();
  SFX.play(ev.total >= 90 ? 'great' : ev.total >= 60 ? 'good' : 'retry');
  S.results[c.id] = Math.max(S.results[c.id] || 0, ev.total);
  const rank = ev.total >= 90 ? '명탐정' : ev.total >= 70 ? '우수 탐정' : ev.total >= 50 ? '견습 탐정' : '수습 탐정';
  const okOf = k => ev.items.find(x => x.k === k).ok;
  const wrong = ev.items.filter(x => !x.ok);
  setScreen(`<div class="res">
    <div class="topbar"><span class="case-name">결과</span><span class="sp"></span></div>
    <div class="res2">
      <div class="res-top"><div class="score-big">${ev.total}<small>점</small></div><div class="rank">${rank}</div>${robot(ev.total >= 70 ? 'happy' : 'normal', 96)}<div class="bubble">${esc(nim()) + (ev.total === 100 ? ', 완벽해요! 🤝' : ', 빨간 칸만 다시 봐요!')}</div></div>
      <div class="paper res-sent"><small>✅ 정답</small><div class="sent">${sentenceHTML(correctText, k => okOf(k) ? 'ok' : 'no')}</div>
        ${wrong.length ? `<div class="res-hint">🔎 다시 볼 단서 ${[...new Set(wrong.flatMap(x => c.report[x.k].hint))].map(k => has(k) ? clueTile(k) : '').join('')}</div>` : ''}</div>
      <div class="res-actions"><button class="btn teal big" data-act="retry">${ICON.pen} 다시 쓰기</button><button class="btn ghost big" data-act="restart">${ICON.redo} 처음부터</button><button class="btn ghost big" data-act="questions">💬 생각 나누기</button><button class="btn rust big" data-act="home">${ICON.home} 사건 목록</button></div>
      <div class="res-foot">💬 ${esc(c.note)}</div>
    </div></div>`);
}

/* ───────── 입력 처리 (클릭/터치) ───────── */
const ACT = {
  help: () => helpModal(),
  rename: () => renderName(),
  close: () => closeModal(),
  case: d => startCase(d.id),
  home: () => {
    if (!S.c || document.querySelector('.res')) { closeModal(true); renderMain(); return; }
    openModal(`<h2>사건 목록으로 돌아갈까요?</h2><p>지금 사건의 조사 내용은 초기화돼요.</p><div class="actions"><button class="btn ghost" data-act="close">계속 조사하기</button><button class="btn rust" data-act="home-yes">사건 목록으로</button></div>`, 'dlg');
  },
  'dlg-close': () => closeTalk(),
  askp: d => askPerson(d.o, +d.i),
  hint: () => hintNow(),
  'tutor-next': () => tutorNext(),
  'tutor-open': () => { if (!TUTOR.active) startTutor(); },
  guess: d => { S.guess = S.guess === d.id ? null : d.id; stage.querySelectorAll('.hcard').forEach(h => h.classList.toggle('guessed', h.dataset.id === S.guess)); },
  blank: d => openPick(d.k),
  ask: () => openAsk(),
  askq: d => openAsk(d.id),
  zoomin: () => setZoom(VW.tzoom - .13),
  zoomout: () => setZoom(VW.tzoom + .13),
  zoomreset: () => resetView(),
  sound: () => { SFX.on = !SFX.on; if (SFX.on) SFX.play('pick'); stage.querySelectorAll('.sound-btn').forEach(b => b.innerHTML = SFX.on ? ICON.soundOn : ICON.soundOff); },
  'home-yes': () => { closeModal(true); renderMain(); },
  start: () => renderInvestigate(),
  'brief-view': () => openModal(`<div style="position:relative">${briefHTML(S.c, true)}</div><div class="actions"><button class="btn green" data-act="close">닫기</button></div>`, 'dlg brief-modal'),
  inspect: (d, e) => { ripple(e); inspect(d.id); },
  clue: d => { if (has(d.id)) openZoom(d.id, false); },
  notebook: () => openNotebook(),
  nbsel: d => openNotebook(d.id),
  analysis: () => {
    if (!allReq()) return;
    if (S.anaGot !== S.got.length){ S.anaGot = S.got.length; S.anaSeen = {}; }   // 새 단서가 생겼으면 부향이가 다시 생각해요
    renderAnalysis();   // 보던 단계부터 이어서
  },
  astep: d => { S.step = +d.n; renderAnalysis(); },
  'back-inv': () => { clearHint(); S.note = { mood:'normal', text: clueIds(S.c).every(has) ? '단서를 모두 찾았어요! 언제든 AI 분석으로!' : `${nim()}, 남은 단서를 찾아봐요!` }; renderInvestigate(); },
  'back-ana': () => { S.step = 2; renderAnalysis(); },
  report: () => { S.blank = 'place'; renderReport(); },
  pick: d => { const v = (d.k === 'place' || d.k === 'cause') ? +d.v : d.v; S.rep[d.k] = v; closeModal(true); renderReport(); const nx = ['place','person','coactor','cause'].find(k => S.rep[k] === null); if (nx) openPick(nx); },
  seq: d => { const v = +d.v, i = S.rep.seq.indexOf(v); if (i >= 0) S.rep.seq.splice(i, 1); else if (S.rep.seq.length < S.c.report.seq.steps.length) S.rep.seq.push(v); renderReport(); },
  'seq-reset': () => { S.rep.seq = []; renderReport(); },
  submit: () => { if (REP_ITEMS.every(x => repDone(x.k))) renderResult(); },
  retry: () => { S.blank = 'place'; renderReport(); },
  restart: () => startCase(S.c.id),
  questions: () => openModal(`<h2>생각 나누기 질문</h2><ol>${POST_QUESTIONS.map(q => `<li>${esc(q)}</li>`).join('')}</ol><div class="actions"><button class="btn green" data-act="close">닫기</button></div>`, 'dlg')
};
const ACT_SFX = { rename:'paper', hint:'step', askp:'tap', 'tutor-open':'paper', guess:'pick', blank:'tap', ask:'paper', askq:'pick', zoomin:'tap', zoomout:'tap', zoomreset:'tap', 'think-next':'pick', 'think-all':'step', help:'paper', close:'tap', case:'paper', home:'tap', 'home-yes':'tap', start:'door', 'brief-view':'paper', clue:'again', notebook:'paper', nbsel:'pick', analysis:'unlock', astep:'step', 'back-inv':'door', 'back-ana':'step', report:'paper', rstep:'step', pick:'pick', seq:'pick', 'seq-reset':'tap', submit:'submit', retry:'paper', restart:'paper', questions:'paper', 'dlg-close':'tap' };
// 태블릿에서 길게 눌렀을 때 뜨는 메뉴 막기
window.addEventListener('contextmenu', e => e.preventDefault());

/* 현장 끌기·두 손가락 확대 */
const DRAG = { pts:new Map(), moved:false, suppress:false };
stage.addEventListener('pointerdown', e => {
  if (!e.target.closest('#scene')) return;
  clearInfo();
  DRAG.pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (DRAG.pts.size === 1) Object.assign(DRAG, { sx:e.clientX, sy:e.clientY, vx:VW.tx, vz:VW.tz, moved:false });
  if (DRAG.pts.size === 2){ const [a, b] = [...DRAG.pts.values()]; DRAG.d0 = Math.hypot(a[0]-b[0], a[1]-b[1]); DRAG.z0 = VW.tzoom; DRAG.moved = true; }
});
window.addEventListener('pointermove', e => {
  if (!DRAG.pts.has(e.pointerId)) return;
  DRAG.pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (DRAG.pts.size === 1){
    const dx = (e.clientX - DRAG.sx) / scale, dy = (e.clientY - DRAG.sy) / scale;
    if (!DRAG.moved && Math.hypot(dx, dy) > 10) DRAG.moved = true;
    if (DRAG.moved){ tutorDid('drag'); } if (DRAG.moved) setPan(DRAG.vx - dx * VW.tzoom * 1.05, DRAG.vz - dy * VW.tzoom * 1.5);
  } else { const [a, b] = [...DRAG.pts.values()]; setZoom(DRAG.z0 * DRAG.d0 / Math.max(20, Math.hypot(a[0]-b[0], a[1]-b[1]))); }
});
const dragEnd = e => {
  if (!DRAG.pts.delete(e.pointerId) || DRAG.pts.size) return;
  if (DRAG.moved){ DRAG.moved = false; DRAG.suppress = true; setTimeout(() => DRAG.suppress = false, 80); }
};
window.addEventListener('pointerup', dragEnd); window.addEventListener('pointercancel', dragEnd);
stage.addEventListener('wheel', e => { if (e.target.closest('#scene')){ e.preventDefault(); setZoom(VW.tzoom * (e.deltaY > 0 ? 1.08 : .92)); } }, { passive:false });

stage.addEventListener('click', e => {
  if (DRAG.suppress || blinking) return;   // 테두리가 깜빡이는 동안의 터치는 무시
  const t = e.target.closest('[data-act]');
  if (!t) {
    if (e.target.id === 'modal') closeModal();
    else if (e.target.closest('#scene') && !TUTOR.active && !blinking){ const st = stage.getBoundingClientRect(); S.tap = [(e.clientX - st.left) / scale, (e.clientY - st.top) / scale]; showInfo('주변', EMPTY_LINES[Math.floor(Math.random() * EMPTY_LINES.length)]); }
    return;
  }
  if (t.disabled) return;
  if (ACT_SFX[t.dataset.act]) SFX.play(ACT_SFX[t.dataset.act]);
  const fn = ACT[t.dataset.act]; if (fn) fn(t.dataset, e, t);
});

/* 글꼴을 먼저 불러온 뒤 시작합니다 (3D 칠판·게시물 글씨에 쓰임) */
function boot(){
  try { glRenderer(); renderName(); }
  catch (err){ console.error(err); stage.innerHTML = '<div class="no-gl paper"><h2>3D 화면을 켤 수 없어요</h2><p>Microsoft Edge나 Chrome 최신 버전으로 열어 주세요. 그래도 안 되면 브라우저 설정의 “그래픽 가속 사용”을 켜 주세요.</p></div>'; }
}
document.fonts.load('32px Jua', '한글').then(boot, boot);
