/* 우리 학교 탐정단: AI 추론 수사대 — 사건 데이터
   모든 판단(분석·평가)은 이 파일의 데이터와 game.js의 규칙으로만 이루어집니다. */

const LOOKS = {
  boyA:   { skin:'#f1c9a4', hair:'#5a3b28', hs:'short', top:'#4d6b4a', topType:'cardigan', shirt:'#f4efe4', bottom:'#6b6a70', skirt:false, shoes:'#3d3a46' },
  girlA:  { skin:'#f3cdaa', hair:'#3a2a20', hs:'pony',  top:'#c9973f', topType:'cardigan', shirt:'#f6f1e6', bottom:'#7b5a48', skirt:true,  shoes:'#5a3b2b' },
  girlB:  { skin:'#f0c6a0', hair:'#2b211c', hs:'bob',   top:'#8a4b3a', topType:'cardigan', shirt:'#f4efe4', bottom:'#4b4e63', skirt:true,  shoes:'#2e2c3a' },
  boyB:   { skin:'#eec29b', hair:'#6a4630', hs:'part', top:'#f2efe6', topType:'apron', apron:'#5f7d8c', shirt:'#d9cdb6', bottom:'#4a4f5c', skirt:false, shoes:'#333' },
  boyC:   { skin:'#f2caa6', hair:'#4a3022', hs:'short', top:'#3e5a7a', topType:'track', shirt:'#f4efe4', bottom:'#3e5a7a', skirt:false, shoes:'#e8e2d4' },
  girlC:  { skin:'#f3cfac', hair:'#4a3326', hs:'long',  top:'#d9b45a', topType:'cardigan', shirt:'#f6f1e6', bottom:'#5d6e4c', skirt:true,  shoes:'#6b4a33' },
  girlD:  { skin:'#f1c8a2', hair:'#2f241d', hs:'pony',  top:'#7d8f5a', topType:'apron', apron:'#8a6a45', shirt:'#efe6d2', bottom:'#5b4a3c', skirt:false, shoes:'#4a3a2c', gloves:true },
  boyE:   { skin:'#f0c7a2', hair:'#513524', hs:'part', top:'#3f4f6e', topType:'cardigan', shirt:'#f4efe4', bottom:'#5d5a52', skirt:false, shoes:'#4a3a2c' },
  boyD:   { skin:'#edc09a', hair:'#5f3f2a', hs:'short', top:'#a65a3c', topType:'cardigan', shirt:'#f4efe4', bottom:'#55606b', skirt:false, shoes:'#3a3430', hat:'straw' },
  teacherF:{ skin:'#f0c8a4', hair:'#2e231d', hs:'bun',  top:'#7a6a4f', topType:'cardigan', shirt:'#efe8da', bottom:'#4d4436', skirt:true, shoes:'#3a2c22', adult:true, glasses:true },
  teacherM:{ skin:'#e9bd96', hair:'#3a2c24', hs:'part', top:'#f3f0e8', topType:'coat', shirt:'#9db0b8', bottom:'#4a4a52', skirt:false, shoes:'#2f2a26', adult:true, glasses:true },
  staff:  { skin:'#e8bb93', hair:'#3a2e27', hs:'short', top:'#5d6b52', topType:'vest', shirt:'#d8cdb4', bottom:'#4a4438', skirt:false, shoes:'#2f2a26', adult:true, hat:'cap' },
  teacherG:{ skin:'#efc7a1', hair:'#33261f', hs:'bob',  top:'#9a7d55', topType:'cardigan', shirt:'#eee6d4', bottom:'#4f5a44', skirt:false, shoes:'#3a2c22', adult:true, hat:'sun' }
};

// 인물별 자세: stand(기본) · chin(턱 괴고 생각) · hip(허리에 손) · clasp(두 손 모음)
const POSES = { girlB:'clasp', boyC:'hip', boyD:'chin', teacherF:'clasp', teacherM:'chin', staff:'hip', teacherG:'clasp', girlD:'hip' };
for (const [k, p] of Object.entries(POSES)) LOOKS[k].pose = p;

const CASES = [
/* ───────────────────────── 사건 1 ───────────────────────── */
{
  id:'case1', no:1, title:'사라진 파란 색연필통', level:'하', levelLabel:'하 · 입문',
  core:'시간 순서와 물건의 이동 경로 추론',
  situation:'미술 수업 뒤 **민준의 파란 색연필통이 사라졌어요.**',
  mission:'__마지막 위치__와 __정리 과정__을 조사해 **어디로 갔는지** 찾기!',
  people:{
    minjun:{ name:'민준', role:'색연필통을 잃어버린 학생', look:'boyA', img:'minjun' },
    seoa:{ name:'서아', role:'미술 재료 정리를 맡은 학생', look:'girlA', img:'seoa' },
    teacher:{ name:'담임 선생님', role:'수업과 정리 시간을 알려 주는 분', look:'teacherF', img:'homeroom_teacher' }
  },
  places:[
    { id:'classroom', name:'6학년 교실', bg:'classroom',
      intro:'여기는 6학년 교실이에요. 색연필통이 있던 곳부터 봐요.',
      objects:[
        { id:'door', name:'교실 뒤편 통로', art:'door', o:{label:'뒤편 보관장'}, exit:'storage' },
        { id:'window', name:'창문', art:'window', o:{view:'sky'}, comment:'창밖으로 운동장이 보여요. 창문은 닫혀 있고, 색연필통과는 관련이 없어 보여요.' },
        { id:'clock', name:'벽시계', art:'clock', comment:'벽시계예요. 지금은 미술 수업이 끝나고 조금 지난 시각이에요.' },
        { id:'board', name:'칠판', art:'board', o:{lines:['미술: 내 꿈 그리기','끝나면 정리 활동!']}, comment:'칠판에 "끝나면 정리 활동!"이라고 쓰여 있어요. 정리 활동이 언제 있었는지는 다른 기록에서도 확인해 봐요.' },
        { id:'timetable', name:'시간표', art:'poster', o:{title:'시간표', lines:['5교시 미술','정리 활동','종례'], tone:'#f7eed8'}, clue:'c2' },
        { id:'locker', name:'민준의 사물함', art:'locker', clue:'c6' },
        { id:'arttable', name:'공동 미술 활동 책상', art:'table', o:{items:'craft', memo:true}, clue:'c1' },
        { id:'desk', name:'친구의 책상', art:'desk', o:{items:'books'}, comment:'다른 친구의 책상이에요. 교과서가 가지런히 놓여 있어요.' },
        { id:'minjun', name:'민준', art:'person', person:'minjun', comment:'"수업이 끝나기 직전까지 분명히 색연필통을 썼어. 그다음에는… 잘 기억이 안 나."' },
        { id:'teacher', name:'담임 선생님', art:'person', person:'teacher', comment:'"미술 수업이 끝나고 바로 정리 활동을 했단다. 정리 역할은 보관장 문에 붙은 역할표대로 나눴지."' }
      ] },
    { id:'storage', name:'교실 뒤편 미술 재료 보관장', bg:'backroom',
      intro:'여기는 미술 재료 보관장이에요. 정리한 물건이 모이는 곳이에요.',
      objects:[
        { id:'cabinet', name:'미술 도구 보관함', art:'cabinet', comment:'붓, 물통, 팔레트가 칸마다 정리되어 있어요. 개인 물건은 보이지 않아요.' },
        { id:'roles', name:'정리 역할표', art:'poster', o:{title:'정리 역할표', lines:['칠판: 하준','바닥: 민서','미술 도구: 서아','창문: 도현'], tone:'#f4ead2'}, clue:'c3' },
        { id:'shelf', name:'재료 선반', art:'shelf', o:{items:'paper'}, comment:'도화지와 색종이가 종류별로 쌓여 있어요.' },
        { id:'record', name:'물품 정리 기록', art:'clipboard', comment:'물품 정리 기록장이에요. 오늘은 "색종이 보충"만 적혀 있어요.' },
        { id:'basket', name:'공동 준비물 바구니', art:'basket', o:{blue:true}, clue:'c5' },
        { id:'seoa', name:'서아', art:'person', person:'seoa', clue:'c4' },
        { id:'door', name:'교실로 돌아가는 문', art:'door', o:{label:'6학년 교실'}, exit:'classroom' }
      ] }
  ],
  clues:{
    c1:{ n:1, req:true, title:'미술 활동 책상 위 메모', kind:'기록', cat:['장소','시간'],
      text:'공동 책상 메모: "색연필통 여기 둠"',
      doc:{ title:'책상 위 메모', lines:['민준 —','수업 끝나기 직전,','파란 색연필통','여기(공동 책상)에 둠!'] },
      ai:{ say:'마지막 위치는 공동 책상!', next:'그 뒤에 무슨 일?' } },
    c2:{ n:2, req:true, title:'시간표와 종례 기록', kind:'기록', cat:['시간'],
      text:'미술 → 바로 정리 활동 → 종례',
      doc:{ title:'오늘의 시간표', lines:['5교시  미술','  ↓ 바로','정리 활동','  ↓','종례'] },
      ai:{ say:'수업 끝나자마자 정리했어요.', next:'정리 담당은 누구?' } },
    c3:{ n:3, req:true, title:'정리 역할표', kind:'기록', cat:['인물','행동'],
      text:'서아 = 미술 도구·남은 재료 정리',
      doc:{ title:'정리 역할표', lines:['칠판 지우기 — 하준','바닥 쓸기 — 민서','공동 미술 도구·','남은 재료 정리 — 서아','창문 닫기 — 도현'] },
      ai:{ say:'공동 책상 정리는 서아 담당!', next:'서아가 실제로 한 일' } },
    c4:{ n:4, req:true, title:'서아의 진술', kind:'진술', cat:['인물','행동'],
      text:'"남은 도구를 공동 바구니로 옮겼어요"',
      ai:{ say:'역할표와 말이 맞아요.', next:'공동 바구니 속' } },
    c5:{ n:5, req:false, title:'공동 준비물 바구니', kind:'흔적', cat:['물리적 흔적','장소'],
      text:'색종이 아래 파란 물건이 살짝!',
      ai:{ say:'파란 물건 발견! 아직 확정은 아니에요.', next:'민준이 것인지' } },
    c6:{ n:6, req:false, title:'민준의 개인 책상과 사물함', kind:'사실', cat:['장소'],
      text:'민준 자리·사물함: 색연필통 없음',
      ai:{ say:'개인 자리에선 사라지지 않았어요.', next:'마지막 위치' } }
  },
  relations:[
    ['c1','c2','시간','색연필통을 둔 직후 정리 활동 시작'],
    ['c2','c3','시간','정리 활동 때 서아의 역할'],
    ['c3','c4','인물','역할표와 서아의 실제 행동이 일치'],
    ['c1','c4','장소','공동 책상의 남은 도구를 서아가 옮김'],
    ['c4','c5','인과','옮긴 바구니에서 파란 물건 발견'],
    ['c6','c1','비교','개인 자리엔 없음 → 마지막 위치는 공동 책상']
  ],
  hyps:[
    { id:'h1', title:'정리하는 과정에서 공동 바구니로 옮겨졌다', desc:'정리 담당 학생이 공동 책상의 남은 도구를 정리하면서 색연필통도 함께 공동 바구니로 옮겼다.', sup:['c1','c2','c3','c4','c5','c6'], con:[], unk:[], best:true },
    { id:'h2', title:'민준이 자기 사물함에 넣어 두고 잊어버렸다', desc:'민준이 수업 후 색연필통을 사물함에 넣었는데 기억하지 못한다.', sup:[], con:['c1','c6'], unk:['민준이 사물함에 간 모습을 본 사람이 없어요.'] },
    { id:'h3', title:'다른 반 학생이 실수로 가져갔다', desc:'다른 반 학생이 교실에 들렀다가 자기 물건으로 착각해 가져갔다.', sup:[], con:['c4','c5'], unk:['다른 반 학생이 교실에 들어왔다는 기록이나 진술이 없어요.'] }
  ],
  report:{
    place:{ options:['교실 뒤 미술 재료 보관장','민준의 책상·사물함','복도 분실물 보관함'], ok:0,
      hint:['c1','c5'], explain:'공동 책상(단서 1) → 바구니(단서 5)' },
    person:{ ok:'seoa', hint:['c3','c4'], explain:'정리 담당(단서 3) · "바구니로 옮겼어요"(단서 4)' },
    coactor:{ ok:null, hint:['c3','c4'], explain:'정리는 서아 혼자(단서 3, 4)' },
    cause:{ options:['남은 도구를 정리하며 바구니로 옮긴 것','누가 자기 것인 줄 알고 가져간 것','민준이 집에 가져가고 잊은 것'], ok:0,
      hint:['c3','c4'], explain:'맡은 정리 역할(단서 3, 4) · 가지려던 게 아님' },
    seq:{ steps:['공동 책상에 둠','수업 끝','서아가 정리','바구니로 이동','민준이 못 찾음'],
      hint:['c1','c2','c4'], explain:'메모(단서 1) → 시간표(단서 2) → 진술(단서 4)' }
  },
  note:'서아는 맡은 일을 했을 뿐! 공동 물건·개인 물건을 나눠 두면 막을 수 있어요.',
  keyPoint:'시간 순서, 물건의 마지막 위치, 정리 담당자의 진술을 연결했는지'
},

/* ───────────────────────── 사건 2 ───────────────────────── */
{
  id:'case2', no:2, title:'과학실 세면대에 물이 넘쳤어요', level:'중', levelLabel:'중 · 도전',
  core:'물리적 흔적, 활동 기록, 원인과 결과 추론',
  situation:'과학실 **세면대에 물이 넘쳤어요.** __수도꼭지는 잠겨__ 있어요.',
  mission:'**수도꼭지 문제? 배수 문제?** __과학실·준비실__에서 원인 찾기!',
  people:{
    doyun:{ name:'도윤', role:'실험 도구 세척을 맡은 학생', look:'boyB', img:'doyun' },
    jimin:{ name:'지민', role:'실험 도구 정리를 맡은 학생', look:'girlB', img:'jimin' },
    teacher:{ name:'과학 선생님', role:'실험과 세척 방법을 알려 주는 분', look:'teacherM', img:'science_teacher' }
  },
  places:[
    { id:'lab', name:'과학실', bg:'lab',
      intro:'여기는 과학실이에요. 바닥이 젖어 있어요.',
      objects:[
        { id:'schedule', name:'실험 일정표', art:'poster', o:{title:'실험 일정표', lines:['3교시','흙과 식물 실험','(화분 사용)'], tone:'#eef0dc'}, clue:'c1' },
        { id:'sink', name:'세면대', art:'sink', o:{muddy:true}, clue:'c3' },
        { id:'faucet', name:'수도꼭지', art:false, clue:'c4' },
        { id:'drain', name:'배수구 거름망', art:false, clue:'c2' },
        { id:'puddle', name:'바닥의 물웅덩이', art:'puddle', comment:'바닥에 물이 고여 있어요. 세면대 쪽에서 흘러넘친 것 같아요. 그런데 왜 넘쳤을까요?' },
        { id:'door', name:'준비실 문', art:'door', o:{label:'과학 준비실'}, exit:'prep' },
        { id:'labtable', name:'실험대', art:'labtable', comment:'비커와 시험관이 깨끗하게 씻겨 엎어져 있어요. 흙은 묻어 있지 않아요.' },
        { id:'doyun', name:'도윤', art:'person', person:'doyun', clue:'c5' }
      ] },
    { id:'prep', name:'과학 준비실', bg:'prep',
      intro:'여기는 과학 준비실이에요. 실험 재료와 기록이 있어요.',
      objects:[
        { id:'door', name:'과학실 문', art:'door', o:{label:'과학실'}, exit:'lab' },
        { id:'guide', name:'세척 안내표', art:'poster', o:{title:'세척 안내', lines:['① 흙 먼저 털기','② 세면대에서','   물로 씻기','③ 거름망 확인'], tone:'#f5ecd6'}, clue:'c8' },
        { id:'pots', name:'화분 받침대', art:'pots', clue:'c7' },
        { id:'worklog', name:'세척 작업 기록', art:'clipboard', clue:'c6' },
        { id:'shelf', name:'정리 도구 선반', art:'shelf', o:{items:'sci'}, comment:'정리 도구와 실험 재료가 선반에 가지런히 정리되어 있어요.' },
        { id:'jimin', name:'지민', art:'person', person:'jimin', comment:'"나는 비커랑 시험관을 정리했어. 화분은 도윤이가 씻었고, 나는 화분은 만지지 않았어."' },
        { id:'teacher', name:'과학 선생님', art:'person', person:'teacher', comment:'"오늘 3교시에 흙과 식물로 실험을 했단다. 정리는 학생들에게 역할을 나눠 맡겼지."' }
      ] }
  ],
  clues:{
    c1:{ n:1, req:true, title:'실험 일정표', kind:'기록', cat:['시간','행동'],
      text:'사건 직전: 흙·식물 실험',
      doc:{ title:'실험 일정표', lines:['3교시','흙과 식물 관찰 실험','준비물: 화분, 흙, 모종','정리: 도윤(세척), 지민(정리)'] },
      ai:{ say:'흙을 쓴 활동이 있었어요.', next:'배수구 상태' } },
    c2:{ n:2, req:true, title:'배수구 거름망', kind:'흔적', cat:['물리적 흔적'],
      text:'거름망에 흙 알갱이 가득',
      ai:{ say:'흙이 물길을 막았을까요?', next:'흙이 들어온 경로' } },
    c3:{ n:3, req:true, title:'세면대 내부', kind:'흔적', cat:['물리적 흔적','장소'],
      text:'물이 빠지지 않고 고인 흔적',
      ai:{ say:'물이 많아서? 안 빠져서?', next:'수도꼭지 상태' } },
    c4:{ n:4, req:true, title:'수도꼭지 상태', kind:'사실', cat:['물리적 흔적'],
      text:'잠김 · 계속 흐른 흔적 없음',
      ai:{ say:'수도꼭지 문제는 아니에요.', next:'물이 빠지는 쪽' } },
    c5:{ n:5, req:true, title:'도윤의 진술', kind:'진술', cat:['인물','행동'],
      text:'"흙 묻은 화분을 바로 씻었어요"',
      ai:{ say:'그 흙은 어디로 갔을까요?', next:'세척 직후 기록' } },
    c6:{ n:6, req:true, title:'세척 작업 기록', kind:'기록', cat:['시간','행동'],
      text:'화분 세척 직후 → 배수 느려짐',
      doc:{ title:'세척 작업 기록', lines:['비커·시험관 세척 — 이상 없음','화분 세척 — 도윤','※ 화분 세척 직후','   물 빠짐이 느려짐'] },
      ai:{ say:'시간 순서가 원인을 알려 줘요.', next:'다른 도구 세척 때는?' } },
    c7:{ n:7, req:false, title:'준비실의 화분', kind:'흔적', cat:['물리적 흔적','장소'],
      text:'화분 바닥에 젖은 흙',
      ai:{ say:'흙 묻은 채 씻은 흔적!', next:'세척 방법' } },
    c8:{ n:8, req:false, title:'세척 안내표', kind:'기록', cat:['행동'],
      text:'① 흙 털기 ② 씻기 ③ 거름망 확인',
      ai:{ say:'안내와 실제 방법이 달라요.', next:'도윤의 세척 순서' } }
  },
  relations:[
    ['c1','c2','인과','흙 실험 → 거름망의 흙'],
    ['c5','c2','인과','화분을 바로 씻음 → 흙이 쌓임'],
    ['c2','c3','인과','거름망 막힘 → 물이 고임'],
    ['c4','c3','비교','수도꼭지 정상 → 계속 흐른 물이 아님'],
    ['c5','c6','시간','화분 세척 직후 배수가 느려짐'],
    ['c7','c5','장소','준비실 화분의 젖은 흙'],
    ['c8','c5','비교','안내 방법과 실제 세척 방법의 차이']
  ],
  hyps:[
    { id:'h1', title:'흙 묻은 화분을 씻어 배수구가 막혔다', desc:'흙을 털지 않은 화분을 세면대에서 씻어 흙이 거름망에 쌓였고, 물이 빠지지 못해 넘쳤다.', sup:['c1','c2','c3','c5','c6','c7','c8'], con:[], unk:[], best:true },
    { id:'h2', title:'수도꼭지가 고장 나 물이 계속 흘렀다', desc:'수도꼭지가 잠기지 않아 물이 계속 나와 넘쳤다.', sup:['c3'], con:['c4'], unk:['수도꼭지를 고친 기록은 없어요.'] },
    { id:'h3', title:'누군가 장난으로 배수구를 막았다', desc:'누군가 일부러 배수구에 물건을 넣어 막았다.', sup:['c2'], con:['c5','c6'], unk:['장난을 쳤다는 진술이나 흔적이 없어요.'] },
    { id:'h4', title:'비커를 씻다가 물을 너무 많이 틀었다', desc:'실험 도구(비커·시험관)를 씻으면서 물이 넘쳤다.', sup:['c3'], con:['c2','c6'], unk:['지민은 비커를 정리했지만, 흙과의 관련은 확인되지 않아요.'] }
  ],
  report:{
    place:{ options:['수도꼭지·배관','세면대 배수구','준비실 화분 받침대','실험대'], ok:1,
      hint:['c2','c3','c4'], explain:'수도꼭지 정상(단서 4) · 흙은 배수구에(단서 2, 3)' },
    person:{ ok:'doyun', hint:['c5','c6'], explain:'화분 세척(단서 5) → 직후 배수 느려짐(단서 6)' },
    coactor:{ ok:null, hint:['c6'], explain:'지민은 비커만 정리(단서 6)' },
    cause:{ options:['수도꼭지가 고장 나 물이 계속 나온 것','누가 장난으로 배수구를 막은 것','흙 묻은 화분을 바로 씻어 흙이 쌓인 것','천장에서 물이 샌 것'], ok:2,
      hint:['c2','c5','c8'], explain:'흙 안 털고 씻음(단서 5, 8) → 흙 쌓임(단서 2)' },
    seq:{ steps:['흙 묻은 화분 세척','거름망에 흙 쌓임','물이 안 빠짐','세면대에 물 고임','바닥으로 넘침'],
      hint:['c5','c2','c6','c3'], explain:'씻음 → 쌓임 → 막힘 → 고임 → 넘침' }
  },
  note:'서두르다 생긴 실수예요. "흙 먼저 털기"로 막을 수 있어요!',
  keyPoint:'흙이라는 물리적 흔적과 실험 활동 기록, 수도꼭지 상태를 비교해 원인을 구분했는지'
},

/* ───────────────────────── 사건 3 ───────────────────────── */
{
  id:'case3', no:3, title:'복도 게시판의 작품이 떨어졌어요', level:'중', levelLabel:'중 · 도전',
  core:'환경적 원인과 설치 상태의 복합 관계 추론',
  situation:'복도 게시판의 **작품 일부가 떨어졌어요.**',
  mission:'**떨어진 이유** 찾기! __원인이 여러 개__일 수도 있어요.',
  people:{
    jimin:{ name:'지민', role:'작품 전시를 맡은 학생', look:'girlB', img:'jimin' },
    hyunsu:{ name:'현수', role:'복도를 지나간 학생', look:'boyE', img:'hyunsu' },
    teacher:{ name:'담임 선생님', role:'게시 방법과 이전 점검 상황을 알려 주는 분', look:'teacherF', img:'homeroom_teacher' }
  },
  places:[
    { id:'hall', name:'2층 복도', bg:'hall',
      intro:'여기는 2층 복도예요. 게시판 주변을 살펴봐요.',
      objects:[
        { id:'window', name:'복도 창문', art:'window', o:{open:true, view:'sky'}, clue:'c3' },
        { id:'board', name:'게시판', art:'bulletin', clue:'c1' },
        { id:'magnet', name:'게시판 오른쪽 위 자석', art:false, clue:'c2' },
        { id:'papers', name:'바닥에 떨어진 작품', art:'floorPapers', clue:'c7' },
        { id:'plant', name:'복도 화분', art:'plant', comment:'복도 화분이에요. 잎이 바람에 살짝 흔들리고 있어요.' },
        { id:'hyunsu', name:'현수', art:'person', person:'hyunsu', clue:'c5' },
        { id:'door', name:'교실 문', art:'door', o:{label:'6학년 교실'}, exit:'classroom' }
      ] },
    { id:'classroom', name:'6학년 교실', bg:'classroom',
      intro:'여기는 6학년 교실이에요. 전시를 준비한 곳이에요.',
      objects:[
        { id:'door', name:'복도로 나가는 문', art:'door', o:{label:'2층 복도'}, exit:'hall' },
        { id:'board', name:'칠판', art:'board', o:{lines:['작품 전시 준비','두꺼운 작품 주의!']}, comment:'칠판에 "두꺼운 작품 주의!"라고 쓰여 있어요. 무엇을 주의하라는 걸까요?' },
        { id:'guide', name:'작품 부착 안내', art:'poster', o:{title:'부착 안내', lines:['작품 1장:','자석 2개 이상','두꺼운 작품:','자석 4개 이상'], tone:'#f5ecd6'}, comment:'"작품 한 장에 자석 2개 이상, 두꺼운 작품은 4개 이상"이라고 쓰여 있어요.' },
        { id:'log', name:'전시 준비 기록', art:'clipboard', clue:'c4' },
        { id:'desk', name:'자석이 놓인 책상', art:'desk', o:{items:'magnets'}, clue:'c8' },
        { id:'jimin', name:'지민', art:'person', person:'jimin', comment:'"작품을 붙이고 나서 볼 때는 괜찮았어. 왜 떨어졌는지 나도 궁금해."' },
        { id:'teacher', name:'담임 선생님', art:'person', person:'teacher', clue:'c6' }
      ] }
  ],
  clues:{
    c1:{ n:1, req:true, title:'게시판의 빈자리', kind:'흔적', cat:['장소','물리적 흔적'],
      text:'오른쪽 위 작품만 떨어짐',
      ai:{ say:'왜 그 자리만?', next:'그 자리의 자석' } },
    c2:{ n:2, req:true, title:'약한 고정 자석', kind:'흔적', cat:['물리적 흔적'],
      text:'오른쪽 위 자석 = 약하게 붙음',
      ai:{ say:'떨어진 자리 = 자석 약한 자리!', next:'언제부터 약했나' } },
    c3:{ n:3, req:true, title:'열려 있던 창문', kind:'사실', cat:['시간','장소'],
      text:'사건 시간에 창문 열림',
      ai:{ say:'바람이 들어올 수 있어요.', next:'흔들림을 본 사람' } },
    c4:{ n:4, req:true, title:'전시 준비 기록', kind:'기록', cat:['인물','행동'],
      text:'두꺼운 작품 + 자석 1~2개',
      doc:{ title:'전시 준비 기록', lines:['게시 담당: 지민','두꺼운 작품 6장','→ 자석 1~2개씩 부착','(자석이 부족해 보임)'] },
      ai:{ say:'무거운데 자석은 적었어요.', next:'남은 자석' } },
    c5:{ n:5, req:true, title:'현수의 진술', kind:'진술', cat:['인물','시간'],
      text:'"창문 열린 뒤 종이가 펄럭였어요"',
      ai:{ say:'창문 → 흔들림 순서!', next:'흔들린 자리' } },
    c6:{ n:6, req:true, title:'선생님의 진술', kind:'진술', cat:['인물','시간'],
      text:'"오른쪽 자석, 지난주부터 약했어요"',
      ai:{ say:'원래 있던 문제였어요.', next:'다른 원인도 있나' } },
    c7:{ n:7, req:false, title:'바닥에 떨어진 작품의 위치', kind:'흔적', cat:['물리적 흔적','장소'],
      text:'가벼운 작품 → 창문 쪽 바닥',
      ai:{ say:'무언가 작품을 날렸어요.', next:'창문 상태' } },
    c8:{ n:8, req:false, title:'교실의 여분 자석', kind:'사실', cat:['물리적 흔적'],
      text:'쓰지 않은 자석이 많이 남음',
      ai:{ say:'자석이 모자란 건 아니었어요.', next:'부착 안내' } }
  },
  relations:[
    ['c1','c2','장소','떨어진 위치 = 자석이 약한 위치'],
    ['c6','c2','시간','자석은 사건 전부터 약했음'],
    ['c3','c5','시간','창문이 열린 뒤 종이가 흔들림'],
    ['c4','c2','인과','두꺼운 작품 + 적은 자석 → 고정력 부족'],
    ['c3','c7','장소','창문 쪽 바닥에 가벼운 작품이 많음'],
    ['c8','c4','비교','남은 자석이 많았음 → 더 붙일 수 있었음'],
    ['c5','c1','인과','흔들림 + 약한 고정 → 그 자리부터 떨어짐']
  ],
  hyps:[
    { id:'h1', title:'약한 자석과 열린 창문의 바람이 함께 작용했다', desc:'두꺼운 작품이 약한 자석 몇 개로만 고정되어 있었고, 열린 창문으로 들어온 바람에 흔들려 떨어졌다.', sup:['c1','c2','c3','c4','c5','c6','c7','c8'], con:[], unk:[], best:true },
    { id:'h2', title:'지나가던 학생이 일부러 떼어 냈다', desc:'복도를 지나던 학생이 작품을 떼어 바닥에 두었다.', sup:[], con:['c7','c2'], unk:['작품을 떼는 모습을 본 사람이 없어요.'] },
    { id:'h3', title:'바람만으로 작품이 떨어졌다', desc:'창문에서 들어온 강한 바람 때문에 작품이 떨어졌다.', sup:['c3','c5'], con:['c1'], unk:['바람이 원인이라면 다른 자리 작품도 떨어졌어야 해요.'] },
    { id:'h4', title:'자석이 약해서 저절로 떨어졌다', desc:'바람과 관계없이 자석 힘이 약해서 시간이 지나자 떨어졌다.', sup:['c2','c4','c6'], con:['c5','c7'], unk:['창문을 열기 전에도 떨어지고 있었는지는 확인되지 않아요.'] }
  ],
  report:{
    place:{ options:['복도 게시판 왼쪽 아래','교실 뒤 게시판','복도 게시판 오른쪽 위','복도 창문 아래 바닥'], ok:2,
      hint:['c1','c2'], explain:'빈자리 = 약한 자석 자리(단서 1, 2)' },
    person:{ ok:'jimin', hint:['c4'], explain:'작품을 붙인 사람(단서 4) · 떨어뜨린 사람 아님!' },
    coactor:{ ok:null, hint:['c4','c5'], explain:'현수는 본 사람일 뿐(단서 5)' },
    cause:{ options:['지나가던 학생이 떼어 낸 것','바람만 분 것','자석만 약했던 것','약한 자석 + 창문 바람이 함께 작용한 것'], ok:3,
      hint:['c2','c3','c5','c6'], explain:'약한 자석(단서 2, 6) + 바람(단서 3, 5)' },
    seq:{ steps:['지민이 작품 게시','약한 자석으로 고정','창문으로 바람','약한 자리부터 떨어짐'],
      hint:['c4','c2','c3','c5'], explain:'게시(단서 4) → 약한 고정(단서 2) → 바람(단서 3, 5)' }
  },
  note:'원인은 한 사람이 아니라 설치 상태 + 환경! 원인이 여러 개일 수 있어요.',
  keyPoint:'자석의 상태, 창문 개방, 작품의 위치를 함께 고려해 복합 원인을 추론했는지'
},

/* ───────────────────────── 사건 4 ───────────────────────── */
{
  id:'case4', no:4, title:'비 오는 날 복도에 물기가 생겼어요', level:'상', levelLabel:'상 · 심화',
  core:'여러 장소의 흔적과 인물 행동을 시간 순서로 연결',
  situation:'__비 오는 날__ 현관~복도에 **물기가 길게 생겼어요.**',
  mission:'__세 장소__를 조사해 **물기가 생긴 순서** 밝히기!',
  people:{
    sua:{ name:'수아', role:'현관 매트를 옮긴 학생', look:'girlC', img:'sua' },
    hyunwoo:{ name:'현우', role:'체육 교구 카트를 운반한 학생', look:'boyC', img:'hyunwoo' },
    staff:{ name:'시설 주무관님', role:'안전 상황과 시설 상태를 알려 주는 분', look:'staff', img:'facility_staff' }
  },
  places:[
    { id:'entrance', name:'학교 현관', bg:'entrance',
      intro:'여기는 학교 현관이에요. 밖에 비가 세차게 와요.',
      objects:[
        { id:'glassdoor', name:'현관 출입문', art:false, comment:'출입문 밖으로 비가 세차게 내리고 있어요. 학생들이 젖은 신발로 들어오는 곳이에요.' },
        { id:'weather', name:'오늘의 날씨 안내판', art:'weatherBoard', clue:'c1' },
        { id:'matwall', name:'벽에 세워진 매트', art:'matLeaning', clue:'c10' },
        { id:'umbrella', name:'우산꽂이', art:'umbrellaStand', clue:'c9' },
        { id:'shoes', name:'신발장', art:'shoeLocker', comment:'신발장이에요. 실내화로 갈아 신는 곳이네요. 신발장 앞은 물기가 적어요.' },
        { id:'footprints', name:'젖은 신발 자국', art:'footprints', clue:'c2' },
        { id:'matspot', name:'매트가 있던 자리', art:'matSpot', clue:'c3' },
        { id:'toHall', name:'1층 복도 입구', art:'opening', o:{label:'1층 복도'}, exit:'hall1' }
      ] },
    { id:'hall1', name:'1층 복도', bg:'hall1',
      intro:'여기는 1층 복도예요. 물기 모양을 살펴봐요.',
      objects:[
        { id:'toEntrance', name:'현관 쪽 입구', art:'opening', o:{label:'현관'}, exit:'entrance' },
        { id:'ceiling', name:'천장 쪽 벽', art:false, comment:'천장과 맞닿은 벽 위쪽을 살펴봐요. 얼룩이나 물방울이 떨어지는 모습은 보이지 않아요.' },
        { id:'notice', name:'안전 게시물', art:'poster', o:{title:'안전 수칙', lines:['복도에서','뛰지 않기','젖은 바닥 주의'], tone:'#f3ead0'}, comment:'"젖은 바닥 주의" 안전 게시물이에요.' },
        { id:'wet', name:'복도 바닥의 물기', art:'wetFloor', clue:'c7' },
        { id:'tracks', name:'바퀴 자국', art:'tracks', clue:'c4' },
        { id:'sua', name:'수아', art:'person', person:'sua', clue:'c5' },
        { id:'staff', name:'시설 주무관님', art:'person', person:'staff', clue:'c8' },
        { id:'toGym', name:'체육 교구 보관실 문', art:'door', o:{label:'교구 보관실'}, exit:'gym' }
      ] },
    { id:'gym', name:'체육 교구 보관실', bg:'gym',
      intro:'여기는 체육 교구 보관실이에요. 카트가 있는 곳이에요.',
      objects:[
        { id:'door', name:'복도로 나가는 문', art:'door', o:{label:'1층 복도'}, exit:'hall1' },
        { id:'cart', name:'운반용 카트', art:'cart', comment:'운반용 카트예요. 바퀴 홈에 물기가 조금 남아 있어요. 비 오는 현관 쪽을 지나왔나 봐요.' },
        { id:'log', name:'교구 이동 기록', art:'clipboard', comment:'교구 이동 기록: "10:20 피구공·콘 운반 – 현우 / 매트 이동 도움 – 수아"라고 적혀 있어요.' },
        { id:'hyunwoo', name:'현우', art:'person', person:'hyunwoo', clue:'c6' },
        { id:'balls', name:'공 바구니', art:'ballBasket', comment:'피구공과 축구공이 담긴 바구니예요. 물기는 없어요.' }
      ] }
  ],
  clues:{
    c1:{ n:1, req:true, title:'기상 기록', kind:'기록', cat:['시간'],
      text:'09~11시 많은 비',
      doc:{ title:'오늘의 날씨', lines:['☂ 비 (많음)','09:00 ~ 11:00','강수량 많음','미끄럼 주의!'] },
      ai:{ say:'물기는 밖에서 왔을까요?', next:'물기가 들어온 길' } },
    c2:{ n:2, req:true, title:'젖은 신발 자국', kind:'흔적', cat:['물리적 흔적','장소'],
      text:'젖은 발자국: 현관 → 복도',
      ai:{ say:'신발이 빗물을 옮겼어요.', next:'물기를 막는 것' } },
    c3:{ n:3, req:true, title:'매트가 있던 자리', kind:'흔적', cat:['장소','물리적 흔적'],
      text:'현관 중앙 매트 → 옆으로 밀림',
      ai:{ say:'물기를 닦을 매트가 없었어요.', next:'매트를 옮긴 사람' } },
    c4:{ n:4, req:true, title:'카트 바퀴 자국', kind:'흔적', cat:['물리적 흔적','행동'],
      text:'카트 바퀴 자국 → 매트 자리 주변',
      ai:{ say:'카트와 매트, 관계 있을까요?', next:'카트 옮긴 사람' } },
    c5:{ n:5, req:true, title:'수아의 진술', kind:'진술', cat:['인물','행동'],
      text:'"카트 지나가게 매트를 옮겼어요"',
      ai:{ say:'옮긴 이유는 알았어요. 그다음은?', next:'매트를 되돌렸나' } },
    c6:{ n:6, req:true, title:'현우의 진술', kind:'진술', cat:['인물','시간'],
      text:'"카트를 옮기느라 매트는 확인 못 했어요"',
      ai:{ say:'둘 다 매트를 확인 못 했어요.', next:'매트 없던 곳의 물기' } },
    c7:{ n:7, req:true, title:'복도 물기의 분포', kind:'흔적', cat:['장소','물리적 흔적'],
      text:'물기 = 매트 없는 출입 동선',
      ai:{ say:'사람이 다닌 길에 물기!', next:'천장 누수는?' } },
    c8:{ n:8, req:true, title:'시설 점검 기록', kind:'진술', cat:['물리적 흔적'],
      text:'천장·벽 누수 없음',
      ai:{ say:'누수 가설은 지워요.', next:'물기가 들어온 경로' } },
    c9:{ n:9, req:false, title:'우산꽂이', kind:'사실', cat:['물리적 흔적'],
      text:'우산 물방울 = 꽂이 아래만',
      ai:{ say:'우산 물기는 그 자리에만!', next:'물기 위치 비교' } },
    c10:{ n:10, req:false, title:'벽에 세워진 매트', kind:'사실', cat:['장소'],
      text:'매트가 벽에 세워진 채',
      ai:{ say:'아직도 제자리가 아니에요.', next:'옮긴 사람' } }
  },
  relations:[
    ['c1','c2','인과','많은 비 → 젖은 신발 자국'],
    ['c5','c3','인물','수아가 매트를 옆으로 옮김'],
    ['c4','c3','장소','카트가 매트 자리 주변을 지남'],
    ['c5','c6','시간','매트 이동과 같은 시간에 카트 운반'],
    ['c3','c7','인과','매트 없는 동선에 물기 집중'],
    ['c2','c7','장소','신발 자국 방향 = 물기 방향'],
    ['c8','c7','비교','누수 없음 → 물기는 바깥에서 들어옴'],
    ['c10','c3','장소','매트가 벽에 세워진 채 남음'],
    ['c9','c7','비교','우산꽂이 위치와 물기 위치가 다름']
  ],
  hyps:[
    { id:'h1', title:'매트가 제자리에 없어 젖은 신발의 빗물이 들어왔다', desc:'카트 운반을 위해 옮긴 매트가 돌아오지 않아, 젖은 신발의 빗물이 걸러지지 않고 복도로 이어졌다.', sup:['c1','c2','c3','c4','c5','c6','c7','c8','c10'], con:[], unk:[], best:true },
    { id:'h2', title:'천장에서 빗물이 샜다', desc:'많은 비 때문에 복도 천장에서 물이 새어 떨어졌다.', sup:['c1'], con:['c8','c2'], unk:['천장에서 떨어진 물방울 자국은 발견되지 않았어요.'] },
    { id:'h3', title:'젖은 우산에서 떨어진 물 때문이다', desc:'학생들이 들고 다닌 젖은 우산의 물이 복도에 떨어졌다.', sup:['c9'], con:['c7'], unk:['우산을 들고 복도를 다닌 모습은 확인되지 않았어요.'] },
    { id:'h4', title:'카트 바퀴에 묻은 물이 퍼졌다', desc:'카트 바퀴가 물을 묻혀 복도에 물기를 남겼다.', sup:['c4'], con:['c2'], unk:['바퀴 자국은 좁은 두 줄인데, 물기는 넓게 퍼져 있어요.'] },
    { id:'h5', title:'누군가 장난으로 물을 뿌렸다', desc:'누군가 일부러 복도에 물을 뿌렸다.', sup:[], con:['c2','c5','c6'], unk:['물을 뿌린 도구나 목격 진술이 없어요.'] }
  ],
  report:{
    place:{ options:['체육 교구 보관실','현관과 이어진 1층 복도','2층 계단참','1층 복도 천장','운동장 출입구'], ok:1,
      hint:['c2','c3','c7'], explain:'매트 빈 현관(단서 3) → 발자국 따라 복도(단서 2, 7)' },
    person:{ ok:'sua', hint:['c3','c5'], explain:'매트를 옮긴 사람(단서 5) · 도우려던 행동' },
    coactor:{ ok:'hyunwoo', hint:['c4','c6'], explain:'같은 시간 카트 운반(단서 4, 6)' },
    cause:{ options:['천장에서 빗물이 샌 것','젖은 우산 물만 떨어진 것','매트를 옮기고 되돌려 놓지 않은 것','카트 바퀴 물이 퍼진 것','누가 장난으로 물을 뿌린 것'], ok:2,
      hint:['c3','c5','c6','c7','c8'], explain:'누수 없음(단서 8) · 매트 빈 길에 물기(단서 3, 7)' },
    seq:{ steps:['많은 비','수아가 매트 옮김','현우가 카트 운반','매트 제자리 안 옴','빗물이 복도까지'],
      hint:['c1','c5','c6','c10','c2'], explain:'비(단서 1) → 매트(단서 5) → 카트(단서 6) → 미복귀(단서 10)' }
  },
  note:'둘 다 돕다가 생긴 일이에요. "옮긴 물건은 제자리 확인!"',
  keyPoint:'세 장소의 단서를 연결하고, 두 인물의 행동과 물기 사이의 시간적·인과적 관계를 설명했는지'
},

/* ───────────────────────── 사건 5 ───────────────────────── */
{
  id:'case5', no:5, title:'학교 텃밭의 식물이 시들고 있어요', level:'상', levelLabel:'상 · 심화',
  core:'상반되는 관찰 자료와 복합 원인 검증',
  situation:'먼 구역 **식물이 시들어요.** 그런데 기록은 __매일 물 줌 ✔__',
  mission:'**기록과 실제가 다른 이유** 찾기!',
  people:{
    yujin:{ name:'유진', role:'텃밭 도구 정리를 맡은 학생', look:'girlD', img:'yujin' },
    seojun:{ name:'서준', role:'물주기 활동에 참여한 학생', look:'boyD', img:'seojun' },
    teacher:{ name:'텃밭 담당 선생님', role:'물주기 계획과 관리 기록을 알려 주는 분', look:'teacherG', img:'garden_teacher' }
  },
  places:[
    { id:'garden', name:'학교 텃밭', bg:'garden',
      intro:'여기는 학교 텃밭이에요. 구역마다 식물을 비교해 봐요.',
      objects:[
        { id:'obs', name:'텃밭 관찰 기록판', art:'signpost', o:{title:'관찰 기록'}, clue:'c1' },
        { id:'nearbed', name:'수도와 가까운 구역', art:'gardenBed', o:{moist:true}, comment:'수도와 가까운 구역이에요. 잎이 싱싱하고 초록색이에요.' },
        { id:'midbed', name:'가운데 구역', art:'gardenBed', o:{moist:true, mid:true}, comment:'가운데 구역이에요. 대체로 괜찮지만 끝쪽 잎이 조금 처져 있어요.' },
        { id:'farbed', name:'수도에서 먼 구역', art:'gardenBed', o:{moist:false}, clue:'c2' },
        { id:'waterlog', name:'물주기 기록표', art:'poster', o:{title:'물주기 기록', lines:['월 ✔ 전 구역','화 ✔ 전 구역','수 ✔ 전 구역','목 ✔ 전 구역'], tone:'#f2ecd4'}, clue:'c3' },
        { id:'sun', name:'햇빛', art:false, clue:'c9' },
        { id:'teacher', name:'텃밭 담당 선생님', art:'person', person:'teacher', comment:'"물주기 계획표대로라면 모든 구역에 물이 충분히 갔어야 하는데… 이상하구나."' },
        { id:'seojun', name:'서준', art:'person', person:'seojun', comment:'"나는 기록표대로 매일 수도를 틀고 호스로 물을 줬어. 먼 쪽 끝까지 가서 확인하지는 못했어."' },
        { id:'toTap', name:'수도 시설 쪽 표지판', art:'arrowSign', o:{label:'수도 시설'}, exit:'tap' }
      ] },
    { id:'tap', name:'텃밭 수도 시설', bg:'tap',
      intro:'여기는 수도 시설이에요. 물이 가는 길을 따라가 봐요.',
      objects:[
        { id:'tapbody', name:'수도꼭지', art:'tap', clue:'c6' },
        { id:'connect', name:'호스 연결 부분', art:false, clue:'c4' },
        { id:'toShed', name:'도구 보관장 쪽 표지판', art:'arrowSign', o:{label:'도구 보관장', left:true}, exit:'shed' },
        { id:'tracks', name:'손수레 바퀴 자국', art:'tracks', o:{single:true}, clue:'c7' },
        { id:'barrow', name:'손수레', art:'wheelbarrow', comment:'손수레가 서 있어요. 도구 보관장으로 가는 길 중간에 멈춰 있는 것 같아요.' },
        { id:'kink', name:'손수레 아래 호스', art:false, clue:'c5' },
        { id:'hoseEnd', name:'호스 끝 (먼 구역 쪽)', art:'hoseEnd', requires:'c5', locked:'호스 끝에서 물이 아주 약하게 졸졸 나와요. 호스 중간에 무슨 일이 있는지 먼저 살펴볼까요?', clue:'c10' },
        { id:'toGarden', name:'텃밭 쪽 표지판', art:'arrowSign', o:{label:'텃밭'}, exit:'garden' }
      ] },
    { id:'shed', name:'텃밭 도구 보관장', bg:'shed',
      intro:'여기는 도구 보관장이에요. 도구를 정리하는 곳이에요.',
      objects:[
        { id:'rack', name:'도구 걸이', art:'toolRack', comment:'갈퀴, 모종삽, 물뿌리개가 걸려 있어요. 모두 제자리에 있어요.' },
        { id:'log', name:'도구 정리 기록', art:'clipboard', comment:'도구 정리 기록에 "손수레 – 보관장으로 이동 중(유진)"이라고 적혀 있어요. 아직 도착 표시는 없어요.' },
        { id:'yujin', name:'유진', art:'person', person:'yujin', clue:'c8' },
        { id:'spot', name:'손수레 자리', art:'emptySpot', comment:'손수레를 세워 두는 자리가 비어 있어요. 손수레는 다른 곳에 있나 봐요.' },
        { id:'toTap', name:'수도 시설로 가는 문', art:'opening', o:{label:'수도 시설', outdoor:true}, exit:'tap' }
      ] }
  ],
  clues:{
    c1:{ n:1, req:true, title:'텃밭 관찰 기록', kind:'기록', cat:['장소','물리적 흔적'],
      text:'가까운 구역 촉촉 · 먼 구역 바싹',
      doc:{ title:'텃밭 관찰 기록', lines:['가까운 구역 — 흙 촉촉 ○','가운데 구역 — 조금 마름 △','먼 구역 — 바싹 마름 ✕','(손가락으로 흙 확인)'] },
      ai:{ say:'멀수록 말라 있어요.', next:'물주기 기록과 비교' } },
    c2:{ n:2, req:true, title:'시든 식물의 위치', kind:'사실', cat:['장소'],
      text:'시든 식물 = 먼 구역',
      ai:{ say:'먼 곳에만 뭔가 부족했어요.', next:'햇빛? 물?' } },
    c3:{ n:3, req:true, title:'물주기 기록', kind:'기록', cat:['시간','행동'],
      text:'매일 ✔ 전 구역',
      doc:{ title:'물주기 기록표', lines:['월 ✔ 전 구역 — 서준','화 ✔ 전 구역 — 서준','수 ✔ 전 구역 — 서준','목 ✔ 전 구역 — 서준'] },
      ai:{ say:'기록과 실제가 반대예요!', next:'물이 가는 길' } },
    c4:{ n:4, req:true, title:'호스 연결 부분', kind:'사실', cat:['물리적 흔적'],
      text:'수도-호스 연결 이상 없음',
      ai:{ say:'연결부는 정상!', next:'그 뒤의 호스' } },
    c5:{ n:5, req:true, title:'꺾인 호스', kind:'흔적', cat:['물리적 흔적','장소'],
      text:'손수레 바퀴 아래 호스 꺾임',
      ai:{ say:'꺾인 뒤로 물이 갈까요?', next:'손수레를 옮긴 사람' } },
    c6:{ n:6, req:true, title:'수도꼭지 물의 압력', kind:'사실', cat:['물리적 흔적'],
      text:'수돗물 세기 정상',
      ai:{ say:'수도 문제는 아니에요.', next:'호스' } },
    c7:{ n:7, req:true, title:'손수레 바퀴 자국', kind:'흔적', cat:['물리적 흔적','행동'],
      text:'보관장 쪽 → 꺾인 호스까지',
      ai:{ say:'손수레가 지나간 길!', next:'누가 옮겼나' } },
    c8:{ n:8, req:true, title:'유진의 진술', kind:'진술', cat:['인물','행동'],
      text:'"손수레 옮기다 중간에 세워 뒀어요"',
      ai:{ say:'일부러 한 일은 아니에요.', next:'호스를 펴면?' } },
    c9:{ n:9, req:false, title:'햇빛 관찰', kind:'사실', cat:['장소'],
      text:'구역별 햇빛 차이 없음',
      ai:{ say:'햇빛 가설은 약해요.', next:'물 공급' } },
    c10:{ n:10, req:false, title:'호스를 펴 본 결과', kind:'사실', cat:['물리적 흔적'],
      text:'호스 펴자 → 먼 구역까지 물!',
      ai:{ say:'원인 확인 실험 성공!', next:'다른 가설과 비교' } }
  },
  relations:[
    ['c1','c2','장소','마른 구역 = 시든 구역'],
    ['c3','c1','비교','기록은 완료, 실제 흙은 건조'],
    ['c6','c4','비교','수도·연결부 정상 → 문제는 그 뒤'],
    ['c5','c1','인과','호스 꺾임 → 먼 구역에 물 부족'],
    ['c7','c5','장소','손수레 자국이 꺾인 곳까지'],
    ['c8','c7','인물','유진이 손수레를 옮김'],
    ['c10','c5','인과','호스를 펴자 물이 흐름'],
    ['c9','c2','비교','햇빛 조건 차이 없음']
  ],
  hyps:[
    { id:'h1', title:'손수레에 눌린 호스가 꺾여 먼 구역에 물이 가지 못했다', desc:'물은 틀었지만 손수레 바퀴가 호스를 눌러 꺾었고, 먼 구역까지 물이 충분히 가지 못했다.', sup:['c1','c2','c4','c5','c6','c7','c8','c10'], con:[], unk:[], best:true },
    { id:'h2', title:'물을 주지 않고 기록만 했다', desc:'물주기를 하지 않고 기록표에 표시만 했다.', sup:['c2'], con:['c1'], unk:['가까운 구역 흙이 촉촉하다는 것은 물을 주었다는 뜻이에요.'] },
    { id:'h3', title:'수도의 물 압력이 약해졌다', desc:'수도 자체의 물이 약하게 나와 먼 곳까지 가지 못했다.', sup:['c1'], con:['c6'], unk:[] },
    { id:'h4', title:'햇빛이 부족해 시들었다', desc:'먼 구역이 그늘이 져서 식물이 자라지 못했다.', sup:['c2'], con:['c9'], unk:['흙이 마른 이유는 설명하지 못해요.'] },
    { id:'h5', title:'호스 연결 부분에서 물이 샜다', desc:'수도와 호스 사이에서 물이 새어 텃밭까지 가지 못했다.', sup:['c1'], con:['c4'], unk:[] }
  ],
  report:{
    place:{ options:['수도꼭지·호스 연결부','도구 보관장 안','먼 구역으로 가는 호스','텃밭 가운데 구역','지하 수도 배관'], ok:2,
      hint:['c4','c5','c6'], explain:'수도·연결부 정상(단서 4, 6) · 꺾인 호스(단서 5)' },
    person:{ ok:'yujin', hint:['c7','c8'], explain:'손수레를 옮긴 사람(단서 7, 8)' },
    coactor:{ ok:null, hint:['c8'], explain:'손수레는 유진 혼자 옮김(단서 8)' },
    cause:{ options:['물을 안 주고 기록만 한 것','수돗물이 약해진 것','햇빛이 부족한 것','손수레 바퀴가 호스를 꺾은 것','호스 연결부에서 물이 샌 것'], ok:3,
      hint:['c5','c7','c8','c10'], explain:'바퀴 자국(단서 7) · 진술(단서 8) · 펴 보니 물(단서 10)' },
    seq:{ steps:['유진이 손수레 이동','바퀴가 호스를 누름','호스 꺾여 물이 약해짐','기록은 ✔, 먼 구역은 물 부족','며칠 뒤 식물이 시듦'],
      hint:['c8','c5','c3','c1','c2'], explain:'손수레(단서 8) → 꺾임(단서 5) → 기록 vs 실제(단서 3, 1) → 시듦(단서 2)' }
  },
  note:'기록이 ✔여도 결과는 다를 수 있어요. "결과까지 확인하기"!',
  keyPoint:'물주기 기록과 실제 흙의 습도 차이를 확인하고, 수도·호스·손수레 흔적을 연결해 원인을 추론했는지'
}
];

const SCORE = { place:25, person:25, coactor:15, cause:35 };
const REL_COLORS = { '시간':'#4a6f8a', '장소':'#557a46', '인과':'#b5532d', '인물':'#7a4f86', '비교':'#9a7a2f' };
const POST_QUESTIONS = [
  'AI가 어떤 정보를 가장 중요하게 활용했나요?',
  '처음 생각했던 가설과 최종 결론은 어떻게 달라졌나요?',
  '단서가 하나 더 추가되었다면 결론이 달라질 수 있었을까요?',
  'AI의 판단이 타당한지 확인하려면 어떤 정보를 추가로 살펴봐야 할까요?',
  '실제 학교에서 비슷한 문제가 발생하면 어떤 절차로 확인하고 해결해야 할까요?'
];

// AI 분석 카드에 쓰는 짧은 가설 이름
const HYP_SHORT = {
  case1:{ h1:'정리하며 바구니로 옮김', h2:'사물함에 두고 잊음', h3:'다른 반 학생이 가져감' },
  case2:{ h1:'흙이 배수구를 막음', h2:'수도꼭지 고장', h3:'장난으로 배수구 막음', h4:'비커 씻다 물 넘침' },
  case3:{ h1:'약한 자석 + 바람', h2:'학생이 떼어 냄', h3:'바람만', h4:'자석만' },
  case4:{ h1:'매트 없어 빗물 들어옴', h2:'천장 누수', h3:'우산 물', h4:'카트 바퀴 물', h5:'장난으로 물 뿌림' },
  case5:{ h1:'손수레가 호스를 꺾음', h2:'물 안 주고 기록만', h3:'수돗물이 약함', h4:'햇빛 부족', h5:'호스 연결부 누수' }
};
for (const c of CASES) c.hyps.forEach(h => { h.short = (HYP_SHORT[c.id] || {})[h.id] || h.title; });

/* 인물과의 대화: [질문, 대답, 맞는 질문인가] — 맞는 질문을 해야 단서·정보를 들을 수 있어요 */
const TALKS = {
  case1:{
    minjun:{ hi:'혹시 제 파란 색연필통 봤어요?', qs:[['색연필통을 마지막으로 어디서 썼어요?','수업이 끝나기 직전까지 공동 책상에서 썼어요. 그다음은 기억이 안 나요.',true],['색연필통은 무슨 색이에요?','파란색이에요. 제가 제일 아끼는 거예요.',false],['지금 기분이 어때요?','많이 속상해요. 꼭 찾고 싶어요.',false]] },
    teacher:{ hi:'무엇이 궁금해요?', qs:[['미술 수업이 끝나고 무엇을 했나요?','바로 정리 활동을 했어요. 역할표대로 일을 나눴지요.',true],['오늘 점심 메뉴는 뭐예요?','하하, 그건 급식표를 보면 알 수 있어요.',false],['미술 시간 주제는 뭐였나요?','"내 꿈 그리기"였어요. 모두 열심히 그렸지요.',false]] },
    seoa:{ hi:'저는 미술 도구 정리를 맡았어요.', qs:[['정리할 때 무엇을 했어요?','공동 책상에 남은 도구를 공동 바구니로 옮겼어요. 누구 것인지는 확인하지 못했어요.',true],['미술 시간은 재미있었어요?','네! 제 꿈을 그려서 재미있었어요.',false],['민준이와 친해요?','네, 같은 반 친구예요.',false]] }
  },
  case2:{
    doyun:{ hi:'저는 실험 도구를 씻었어요.', qs:[['화분은 어떻게 씻었어요?','빨리 정리하고 싶어서, 흙 묻은 화분을 세면대에서 바로 씻었어요.',true],['실험은 재미있었어요?','네! 식물 관찰이 제일 재미있었어요.',false],['앞치마는 왜 입었어요?','옷이 젖을까 봐 입었어요.',false]] },
    jimin:{ hi:'저는 실험 도구 정리를 맡았어요.', qs:[['화분은 누가 씻었어요?','도윤이가 씻었어요. 저는 비커와 시험관만 정리했어요.',true],['물이 넘치는 걸 봤어요?','아니요, 준비실에 있어서 못 봤어요.',false],['어떤 과목을 좋아해요?','과학을 제일 좋아해요!',false]] },
    teacher:{ hi:'과학실 일을 조사하고 있군요.', qs:[['오늘 어떤 실험을 했나요?','3교시에 흙과 식물로 실험했어요. 정리는 학생들이 나눠서 했지요.',true],['세면대는 언제 생겼나요?','아주 오래전부터 있었어요.',false],['비커는 몇 개예요?','스무 개쯤 있어요.',false]] }
  },
  case3:{
    hyunsu:{ hi:'저는 그때 복도를 지나가고 있었어요.', qs:[['창문이 열린 뒤에 무엇을 봤어요?','창문이 열리고 나서 게시판 종이들이 펄럭펄럭 흔들렸어요.',true],['어디에 가는 길이었어요?','화장실에 가는 길이었어요.',false],['현수의 작품도 걸려 있어요?','네, 왼쪽에 걸려 있어요!',false]] },
    jimin:{ hi:'제가 게시판에 작품을 붙였어요.', qs:[['작품을 붙인 뒤에는 어땠어요?','그때는 잘 붙어 있었어요. 왜 떨어졌는지 저도 궁금해요.',true],['지민이의 작품은 어느 거예요?','왼쪽 아래에 있는 파란 그림이에요.',false],['그림 그리기를 좋아해요?','네, 정말 좋아해요!',false]] },
    teacher:{ hi:'작품이 떨어져서 모두 속상해해요.', qs:[['게시판 자석은 괜찮았나요?','오른쪽 자석은 지난주 점검 때부터 힘이 약했어요.',true],['작품은 누가 그렸나요?','우리 반 친구들이 다 함께 그렸어요.',false],['전시는 언제 끝나요?','다음 주까지 해요.',false]] }
  },
  case4:{
    sua:{ hi:'저는 아침에 현관에 있었어요.', qs:[['현관 매트는 왜 옮겼어요?','카트가 지나가게 옆으로 옮겼어요. 그런데 종이 쳐서 바로 교실로 갔어요.',true],['우산은 가져왔어요?','네, 노란 우산을 가져왔어요.',false],['비가 많이 왔어요?','네, 아침부터 많이 왔어요.',false]] },
    staff:{ hi:'안녕하세요! 학교 시설을 돌보고 있어요.', qs:[['천장이나 벽에서 물이 새나요?','모두 점검했는데, 물이 샌 흔적은 없었어요.',true],['복도 청소는 언제 해요?','매일 오후에 해요.',false],['매트는 언제 샀어요?','작년에 새로 샀어요.',false]] },
    hyunwoo:{ hi:'저는 체육 교구를 옮겼어요.', qs:[['카트가 지나간 뒤 매트는 어떻게 됐어요?','저는 카트를 옮기느라, 매트가 제자리로 돌아갔는지 확인하지 못했어요.',true],['카트로 무엇을 옮겼어요?','피구공과 콘을 옮겼어요.',false],['체육 시간을 좋아해요?','네, 제일 좋아해요!',false]] }
  },
  case5:{
    teacher:{ hi:'텃밭 식물이 시들어서 걱정이에요.', qs:[['물은 계획대로 주었나요?','네, 계획표대로라면 모든 구역에 물이 충분히 갔어야 해요. 그래서 이상해요.',true],['어떤 식물을 심었나요?','상추와 방울토마토를 심었어요.',false],['텃밭은 언제 만들었나요?','올봄에 만들었어요.',false]] },
    seojun:{ hi:'저는 텃밭 물주기를 맡았어요.', qs:[['물은 어떻게 줬어요?','기록표대로 매일 호스로 줬어요. 그런데 먼 구역 끝까지 가서 확인하지는 못했어요.',true],['모자는 어디서 샀어요?','할머니께서 사 주셨어요!',false],['식물 이름을 다 알아요?','상추는 알지만, 나머지는 잘 몰라요.',false]] },
    yujin:{ hi:'저는 텃밭 도구 정리를 맡았어요.', qs:[['손수레는 어디에 뒀어요?','보관장으로 옮기다가 중간에 세워 뒀어요. 바닥에 호스가 있는 줄은 몰랐어요.',true],['장갑은 왜 꼈어요?','손에 흙이 묻을까 봐 꼈어요.',false],['도구는 몇 개예요?','열 개쯤 있어요.',false]] }
  }
};
