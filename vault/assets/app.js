/* Vault:Don — 바닐라 JS, 외부 의존 없음. 데이터는 data/*.json에서만 읽음. */
'use strict';

var OWNER = 'coconut123456765-afk';
var REPO = 'coconut123456765-afk.github.io';
var BRANCH = 'main';
var OVERLAY_KEY = 'vault-overlay-v1';
var PAT_KEY = 'vault-pat';
var THEME_KEY = 'vault-theme';
var TILESIZE_KEY = 'vault-tilesize';
var CLOUD_NAME = 'x4eukv2d';
var UPLOAD_PRESET = 'Unsigned';
var PAGE = 96;
var FIRST_TABS = 7; // 기본 보기 개수(초기 tabs.json 기준). 이후 레일/더보기는 탭별 more 플래그로 정한다.

/* ---------- 시리즈 기준 (PLAN.md 기준값, 런타임에 prompt 괄호에서 파생) ---------- */
var SERIES = [
  { ko: '포켓몬', aliases: ['pokemon', 'pocket monsters'] },
  { ko: '페이트', aliases: ['fate', 'fate/grand order', 'fate/stay night', 'fate series', 'fate/apocrypha', 'fate/kaleid liner', 'fate/extra', 'fate/strange fake', 'fate/samurai remnant'] },
  { ko: '칸코레', aliases: ['kancolle', 'kantai collection'] },
  { ko: '아이돌마스터', aliases: ['idolmaster', 'the idolmaster', 'idolmaster cinderella girls', 'idolmaster million live', 'idolmaster shiny colors', 'idolmaster side m'] },
  { ko: '블루아카이브', aliases: ['blue archive'] },
  { ko: '명일방주', aliases: ['arknights'] },
  { ko: '동방 프로젝트', aliases: ['touhou', 'touhou project'] },
  { ko: '파이어 엠블렘', aliases: ['fire emblem'] },
  { ko: '벽람항로', aliases: ['azur lane'] },
  { ko: '원신', aliases: ['genshin impact', 'genshin'] },
  { ko: '우마무스메', aliases: ['umamusume', 'umamusume pretty derby'] },
  { ko: '소녀전선', aliases: ["girls' frontline", 'girls frontline', 'girlsfrontline'] },
  { ko: '케모노 프렌즈', aliases: ['kemono friends'] },
  { ko: '붕괴: 스타레일', aliases: ['honkai: star rail', 'honkai star rail'] },
  { ko: '그랑블루 판타지', aliases: ['granblue fantasy', 'granblue'] },
  { ko: '걸즈 앤 판처', aliases: ['girls und panzer', 'girls und panzer'] },
  { ko: '리그 오브 레전드', aliases: ['league of legends', 'lol'] },
  { ko: '원피스', aliases: ['one piece'] },
  { ko: '니케', aliases: ['nikke', 'goddess of victory: nikke'] },
  { ko: '프로젝트 문', aliases: ['project moon', 'limbus company', 'library of ruina', 'lobotomy corporation', 'lobcorp'] },
  { ko: '스플래툰', aliases: ['splatoon'] },
  { ko: '프린세스 커넥트', aliases: ['princess connect!', 'princess connect', 'priconne'] },
  { ko: '제노블레이드', aliases: ['xenoblade', 'xenoblade chronicles'] },
  { ko: '오버워치', aliases: ['overwatch'] },
  { ko: '명조', aliases: ['wuthering waves', 'wuthering', 'meichao'] },
  { ko: '헤타리아', aliases: ['hetalia'] },
  { ko: 'pgr', aliases: ['pgr', 'punishing: gray raven', 'punishing gray raven'] },
  { ko: 'mega man', aliases: ['mega man', 'megaman', 'rockman'] }
];
var NON_SERIES = { '1stcostume': 1, '2ndcostume': 1, '3rdcostume': 1, 'character': 1, '1st': 1, '2nd': 1, '3rd': 1, '1차의상': 1, '캐릭터': 1 };

/* 이름 교차 별칭 (한글 ↔ 영어) */
var NAME_ALIASES = [
  ['아나스타샤', ['anastasia']], ['돈키호테', ['donquixote', 'donki', 'donkihotede']],
  ['아니스', ['anis', 'anise']], ['아루', ['aru']], ['릴파', ['lilpa']], ['카린', ['karin']],
  ['포켓몬', ['pokemon']], ['페이트', ['fate']], ['칸코레', ['kancolle']],
  ['아이돌마스터', ['idolmaster']], ['블루아카이브', ['bluearchive']], ['명일방주', ['arknights']],
  ['동방', ['touhou']], ['원신', ['genshin']], ['우마무스메', ['umamusume']],
  ['소녀전선', ['girlsfrontline']], ['케모노프렌즈', ['kemonofriends']], ['니케', ['nikke']],
  ['스플래툰', ['splatoon']], ['오버워치', ['overwatch']], ['헤타리아', ['hetalia']],
  ['원피스', ['onepiece']], ['명조', ['wutheringwaves']]
];

/* ---------- 상태 ---------- */
var state = {
  tabs: [],            // tabs.json 순서 (repo 원본)
  tabOrder: [],        // 표시 순서 (오버레이 적용 후)
  dataVersion: 1,
  activeTabId: null,
  tiles: {},           // tabId -> 타일 배열
  loadedTabs: {},      // tabId -> true (fetch 완료, 404 포함)
  query: '',
  globalQuery: '',
  grpFilter: '',
  seriesFilter: '',
  shown: PAGE,
  globalShown: PAGE,
  globalResults: [],
  reorderMode: false,
  catEdit: false,      // 카테고리(그룹) 편집 모드 — 이름 변경·순서 변경
  overlay: null,       // {baseVersion, changedTabs, tabOrder, thumbs, groupOrder}
  editing: null,       // {tabId, id} 또는 {tabId, id:null} (추가)
  pendingThumb: null,  // {key, dataUrl, size, note}
  detailTile: null,
  trunkTiles: [],      // 트렁크 미러 타일 (의상 탭 표시용, 저장 대상 아님)
  trunkLoaded: false,  // 미러 파일 로드 완료 여부
  mirrorSource: 'none', // 미러 출처: live(직접 받음) · cache(저장본) · stale(오래된 저장본) · none(없음)
  mirrorCacheAt: 0,     // 저장본을 받은 시각 (ms)
  mirrorRefreshing: false // 미러 새로 받는 중인지
};

var $ = function (id) { return document.getElementById(id); };
// '+ 탭 추가' 버튼 노드 참조 — renderTabs가 strip을 innerHTML로 비울 때
// 버튼이 떨어지므로 참조를 들고 매 렌더링마다 레일 안에 다시 붙인다.
var addTabBtnEl = null;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function toast(msg) {
  var t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(t._tm); t._tm = setTimeout(function () { t.classList.add('hidden'); }, 1800);
}

/* ---------- 즐겨찾기 리모콘 ---------- */
/* 즐겨찾기는 이 브라우저 localStorage(vault-favorites-v1)에 저장.
   탭이 안 열린 상태에서도 리모콘에서 바로 복사할 수 있게 이름·프롬프트·탭 이름을 함께 저장한다.
   열린 탭에 있으면 최신 타일 데이터를 우선 쓰고, 아니면 저장된 스냅샷을 쓴다. */
var FAV_KEY = 'vault-favorites-v1';
var favs = []; // [{tabId, id, name, prompt, tabName}]
function loadFavs() {
  try {
    var raw = localStorage.getItem(FAV_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    favs = Array.isArray(arr) ? arr.filter(function (f) { return f && f.id != null; }) : [];
  } catch (e) { favs = []; }
}
function saveFavs() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {}
}
function favIndex(tabId, id) {
  for (var i = 0; i < favs.length; i++) if (favs[i].tabId === tabId && favs[i].id === id) return i;
  return -1;
}
function isFav(tabId, id) { return favIndex(tabId, id) >= 0; }
function tabNameOf(tabId) {
  var t = tabById(tabId);
  return t ? t.name : '';
}
function toggleFav(tile) {
  if (!tile) return;
  var tabId = tile.tabId;
  var idx = favIndex(tabId, tile.id);
  if (idx >= 0) {
    favs.splice(idx, 1);
    toast('즐겨찾기에서 뺐어요');
  } else {
    favs.push({ tabId: tabId, id: tile.id, name: tile.name || '', prompt: tile.prompt || '', tabName: tabNameOf(tabId) });
    toast('즐겨찾기에 추가했어요');
  }
  saveFavs();
  renderFavRemote();
  refreshFavStars(tile);
}
function refreshFavStars(tile) {
  // 해당 타일의 왼쪽 위 별 표시만 갱신 (격자 전체를 다시 그리지 않음)
  document.querySelectorAll('.tile[data-tile-id="' + tile.id + '"]').forEach(function (wrap) {
    var b = wrap.querySelector('.tile-fav');
    if (b) { b.textContent = isFav(tile.tabId, tile.id) ? '★' : '☆'; b.classList.toggle('on', isFav(tile.tabId, tile.id)); }
  });
  if (state.detailTile && state.detailTile.id === tile.id && state.detailTile.tabId === tile.tabId) {
    $('favDetailBtn').textContent = isFav(tile.tabId, tile.id) ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기';
  }
}
function favLiveTile(f) {
  var arr = state.tiles[f.tabId];
  if (arr) {
    for (var i = 0; i < arr.length; i++) if (arr[i].id === f.id) return arr[i];
  }
  if (f.tabId === MIRROR_TAB_ID) {
    var m = state.trunkTiles || [];
    for (var k = 0; k < m.length; k++) if (m[k].id === f.id) return m[k];
  }
  return { tabId: f.tabId, id: f.id, name: f.name, prompt: f.prompt };
}
function renderFavRemote() {
  var list = $('favRemoteList');
  if (!list) return;
  $('favRemoteEmpty').classList.toggle('hidden', favs.length > 0);
  // 탭별로 묶어서 보여준다 — 탭 상관없이 쌓이면 보기 힘들다 (도안대로)
  var groups = {}; // tabId -> {tabId, tabName, items}
  var order = [];
  favs.forEach(function (f) {
    var key = String(f.tabId);
    if (!groups[key]) {
      groups[key] = { tabId: f.tabId, tabName: f.tabName || tabNameOf(f.tabId) || '기타', items: [] };
      order.push(key);
    }
    groups[key].items.push(f);
  });
  // 탭 표시 순서대로 그룹 정렬 (없으면 추가된 순서)
  var tabOrder = state.tabOrder || [];
  order.sort(function (a, b) {
    var ia = tabOrder.indexOf(Number(a)), ib = tabOrder.indexOf(Number(b));
    if (ia < 0) ia = 999; if (ib < 0) ib = 999;
    return ia - ib;
  });
  var html = '';
  order.forEach(function (key) {
    var g = groups[key];
    html += '<div class="fav-remote-group"><div class="fav-remote-group-title">' + esc(g.tabName) + '</div>';
    g.items.forEach(function (f) {
      var t = favLiveTile(f);
      html += '<div class="fav-remote-row">' +
        '<button type="button" class="fav-remote-item" data-tab-id="' + f.tabId + '" data-tile-id="' + f.id + '">' +
        '<span class="fav-remote-item-name">' + esc(t.name || f.name || '') + '</span></button>' +
        '<button type="button" class="fav-remote-x" data-tab-id="' + f.tabId + '" data-tile-id="' + f.id + '" title="즐겨찾기에서 빼기">✕</button></div>';
    });
    html += '</div>';
  });
  list.innerHTML = html;
  list.querySelectorAll('.fav-remote-item').forEach(function (b) {
    b.addEventListener('click', function () {
      var tabId = Number(b.dataset.tabId) || null;
      var id = Number(b.dataset.tileId);
      var f = null;
      for (var i = 0; i < favs.length; i++) if (favs[i].tabId === tabId && favs[i].id === id) { f = favs[i]; break; }
      if (!f) return;
      var t = favLiveTile(f);
      copyText(t.prompt || f.prompt || '', '프롬프트를 복사했어요');
    });
  });
  list.querySelectorAll('.fav-remote-x').forEach(function (b) {
    b.addEventListener('click', function () {
      var tabId = Number(b.dataset.tabId) || null;
      var id = Number(b.dataset.tileId);
      var idx = favIndex(tabId, id);
      if (idx >= 0) {
        favs.splice(idx, 1);
        saveFavs();
        renderFavRemote();
        // 격자에 보이는 타일의 왼쪽 위 별도 갱신
        document.querySelectorAll('.tile[data-tile-id="' + id + '"]').forEach(function (wrap) {
          var s = wrap.querySelector('.tile-fav');
          if (s) { s.textContent = '☆'; s.classList.remove('on'); }
        });
        toast('즐겨찾기에서 뺐어요');
      }
    });
  });
}
function setFavRemoteOpen(open) {
  $('favRemote').classList.toggle('open', open);
  $('favRemoteBody').classList.toggle('hidden', !open);
  $('favRemoteToggle').setAttribute('aria-expanded', open ? 'true' : 'false');
  try { localStorage.setItem(FAV_OPEN_KEY, open ? '1' : '0'); } catch (e) {}
}
/* 리모콘 왼쪽/오른쪽 위치 — 기본은 오른쪽. 여백이 넓어서 기본은 펼친 상태. */
var FAV_OPEN_KEY = 'vault-fav-open';
var FAV_SIDE_KEY = 'vault-fav-side';
function setFavRemoteSide(side) {
  $('favRemote').classList.toggle('left', side === 'left');
  try { localStorage.setItem(FAV_SIDE_KEY, side); } catch (e) {}
}
function applyFavRemotePrefs() {
  var side = 'right';
  var open = true; // 기본은 펼친 상태
  try {
    if (localStorage.getItem(FAV_SIDE_KEY) === 'left') side = 'left';
    if (localStorage.getItem(FAV_OPEN_KEY) === '0') open = false;
  } catch (e) {}
  setFavRemoteSide(side);
  setFavRemoteOpen(open);
}

/* ---------- 한글 유틸 ---------- */
var CHOSEONG = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
function toChoseong(str) {
  var out = '';
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code >= 0xAC00 && code <= 0xD7A3) out += CHOSEONG[Math.floor((code - 0xAC00) / 588)];
    else if (code >= 0x3131 && code <= 0x314E) out += str[i];
    else out += str[i];
  }
  return out;
}
function isChoseongOnly(s) { return /^[ㄱ-ㅎ]+$/.test(s); }

var ROM_CHO = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
var ROM_JUNG = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
var ROM_JONG = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
function romanize(str) {
  var out = '';
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      var s = code - 0xAC00;
      out += ROM_CHO[Math.floor(s / 588)] + ROM_JUNG[Math.floor((s % 588) / 28)] + ROM_JONG[s % 28];
    } else out += str[i];
  }
  return out;
}

/* QWERTY(두벌식) 입력 → 한글 변환: 잘못된 키보드 레이아웃으로 친 검색어 교차 */
var Q_CHO = { r: 'ㄱ', R: 'ㄲ', s: 'ㄴ', e: 'ㄷ', E: 'ㄸ', f: 'ㄹ', a: 'ㅁ', q: 'ㅂ', Q: 'ㅃ', t: 'ㅅ', T: 'ㅆ', d: 'ㅇ', w: 'ㅈ', W: 'ㅉ', c: 'ㅊ', z: 'ㅋ', x: 'ㅌ', v: 'ㅍ', g: 'ㅎ' };
var Q_JUNG = { k: 'ㅏ', o: 'ㅐ', i: 'ㅑ', O: 'ㅒ', j: 'ㅓ', p: 'ㅔ', u: 'ㅕ', P: 'ㅖ', h: 'ㅗ', hk: 'ㅘ', ho: 'ㅙ', hl: 'ㅚ', y: 'ㅛ', n: 'ㅜ', nj: 'ㅝ', np: 'ㅞ', nl: 'ㅟ', b: 'ㅠ', m: 'ㅡ', ml: 'ㅢ', l: 'ㅣ' };
var Q_JONG = { r: 'ㄱ', R: 'ㄲ', rt: 'ㄳ', s: 'ㄴ', sw: 'ㄵ', sg: 'ㄶ', e: 'ㄷ', f: 'ㄹ', fr: 'ㄺ', fa: 'ㄻ', fq: 'ㄼ', ft: 'ㄽ', fx: 'ㄾ', fv: 'ㄿ', fg: 'ㅀ', a: 'ㅁ', q: 'ㅂ', qt: 'ㅄ', t: 'ㅅ', T: 'ㅆ', d: 'ㅇ', w: 'ㅈ', c: 'ㅊ', z: 'ㅋ', x: 'ㅌ', v: 'ㅍ', g: 'ㅎ' };
var JAMO_CHO = { 'ㄱ': 0, 'ㄲ': 1, 'ㄴ': 2, 'ㄷ': 3, 'ㄸ': 4, 'ㄹ': 5, 'ㅁ': 6, 'ㅂ': 7, 'ㅃ': 8, 'ㅅ': 9, 'ㅆ': 10, 'ㅇ': 11, 'ㅈ': 12, 'ㅉ': 13, 'ㅊ': 14, 'ㅋ': 15, 'ㅌ': 16, 'ㅍ': 17, 'ㅎ': 18 };
var JAMO_JUNG = { 'ㅏ': 0, 'ㅐ': 1, 'ㅑ': 2, 'ㅒ': 3, 'ㅓ': 4, 'ㅔ': 5, 'ㅕ': 6, 'ㅖ': 7, 'ㅗ': 8, 'ㅘ': 9, 'ㅙ': 10, 'ㅚ': 11, 'ㅛ': 12, 'ㅜ': 13, 'ㅝ': 14, 'ㅞ': 15, 'ㅟ': 16, 'ㅠ': 17, 'ㅡ': 18, 'ㅢ': 19, 'ㅣ': 20 };
var JAMO_JONG = { '': 0, 'ㄱ': 1, 'ㄲ': 2, 'ㄳ': 3, 'ㄴ': 4, 'ㄵ': 5, 'ㄶ': 6, 'ㄷ': 7, 'ㄹ': 8, 'ㄺ': 9, 'ㄻ': 10, 'ㄼ': 11, 'ㄽ': 12, 'ㄾ': 13, 'ㄿ': 14, 'ㅀ': 15, 'ㅁ': 16, 'ㅂ': 17, 'ㅄ': 18, 'ㅅ': 19, 'ㅆ': 20, 'ㅇ': 21, 'ㅈ': 22, 'ㅊ': 23, 'ㅋ': 24, 'ㅌ': 25, 'ㅍ': 26, 'ㅎ': 27 };
function qwertyToHangul(input) {
  var jamos = []; // {t:'c'|'v', j:string}
  for (var i = 0; i < input.length; i++) {
    var ch = input[i];
    var two = input.slice(i, i + 2);
    if (Q_JUNG[two]) { jamos.push({ t: 'v', j: Q_JUNG[two] }); i++; continue; }
    if (Q_CHO[ch]) { jamos.push({ t: 'c', j: Q_CHO[ch] }); continue; }
    if (Q_JUNG[ch]) { jamos.push({ t: 'v', j: Q_JUNG[ch] }); continue; }
    jamos.push({ t: 'x', j: ch });
  }
  var out = '', idx = 0;
  while (idx < jamos.length) {
    var a = jamos[idx];
    if (a.t !== 'c' || idx + 1 >= jamos.length || jamos[idx + 1].t !== 'v') { out += a.j; idx++; continue; }
    var cho = a.j, jung = jamos[idx + 1].j, jong = '', consumed = 2;
    if (idx + 2 < jamos.length && jamos[idx + 2].t === 'c') {
      var c2 = jamos[idx + 2].j;
      var nextIsVowel = idx + 3 < jamos.length && jamos[idx + 3].t === 'v';
      if (!nextIsVowel) {
        // 겹받침 시도 (자모 두 개 → 겹받침 자모)
        var DOUBLE_JONG = { 'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ', 'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ' };
        if (idx + 3 < jamos.length && jamos[idx + 3].t === 'c' && DOUBLE_JONG[c2 + jamos[idx + 3].j]) {
          jong = DOUBLE_JONG[c2 + jamos[idx + 3].j]; consumed = 4;
        } else if (JAMO_JONG[c2] != null) { jong = c2; consumed = 3; }
      }
    }
    if (JAMO_CHO[cho] == null || JAMO_JUNG[jung] == null || JAMO_JONG[jong] == null) { out += cho + jung; idx += 2; continue; }
    out += String.fromCharCode(0xAC00 + JAMO_CHO[cho] * 588 + JAMO_JUNG[jung] * 28 + JAMO_JONG[jong]);
    idx += consumed;
  }
  return out;
}

/* ---------- 정규화 · 퍼지 ---------- */
function norm(s) { return String(s || '').toLowerCase().replace(/[\s_\-]+/g, ''); }
function normLoose(s) { return String(s || '').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''); }

function bigrams(s) {
  var set = {};
  for (var i = 0; i < s.length - 1; i++) set[s.slice(i, i + 2)] = 1;
  return set;
}
function dice(a, b) {
  if (!a || !b) return 0;
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  var A = bigrams(a), B = bigrams(b), inter = 0, sizeA = 0, sizeB = 0, k;
  for (k in A) sizeA++;
  for (k in B) sizeB++;
  for (k in A) if (B[k]) inter++;
  return sizeA + sizeB === 0 ? 0 : (2 * inter) / (sizeA + sizeB);
}
function isSubsequence(needle, hay) {
  var j = 0;
  for (var i = 0; i < hay.length && j < needle.length; i++) if (hay[i] === needle[j]) j++;
  return j === needle.length;
}
/* 한 토큰이 한 필드 텍스트에 닿는지 — 타일별 검색 인덱스(WeakMap 캐시)로 반복 계산 방지.
   필드를 '|'로 이어붙인 단일 문자열로 검사해 indexOf 횟수를 줄인다. */
var searchCache = new WeakMap();
function getSearchIndex(tile) {
  var idx = searchCache.get(tile);
  if (idx) return idx;
  var fields = [tile.name, tile.prompt, tile.keyword, tile.description, tile.series, deriveSeries(tile)];
  idx = {
    norm: fields.map(function (f) { return norm(f); }).join('|'),
    norms: fields.map(function (f) { return norm(f); }),
    cho: fields.map(function (f) { return toChoseong(String(f || '')).replace(/[\s_\-]+/g, ''); }).join('|'),
    rom: fields.map(function (f) { return norm(romanize(String(f || ''))); }).join('|'),
    words: []
  };
  fields.forEach(function (f) {
    String(f || '').toLowerCase().split(/[^0-9a-z가-힣]+/).filter(Boolean).forEach(function (w) {
      var nw = norm(w);
      if (nw) idx.words.push(nw);
    });
  });
  searchCache.set(tile, idx);
  return idx;
}
function diceWithPrefilter(tok, tokBigrams, word) {
  // 공유 바이그램이 하나도 없으면 dice ≥ 0.55가 될 수 없음
  // (dice = 2*inter/(sA+sB) ≥ 0.55이면 inter ≥ 1이 반드시 필요)
  // — 이 조건만으로 거름. 길이 bound는 집합 크기와 달라 거짓 음성을 낼 수 있어 쓰지 않음.
  var shared = false;
  for (var i = 0; i < tokBigrams.length; i++) if (word.indexOf(tokBigrams[i]) !== -1) { shared = true; break; }
  if (!shared) return 0;
  return dice(tok, word);
}
function tokenMatchesIndex(v, idx) {
  var tok = v.t;
  if (idx.norm.indexOf(tok) !== -1) return true;
  // 한글 초성
  if (isChoseongOnly(tok) && idx.cho.indexOf(tok) !== -1) return true;
  if (/^[a-z]+$/.test(tok)) {
    // QWERTY → 한글 교차
    if (v.hang && idx.norm.indexOf(v.hang) !== -1) return true;
    // 한글 → 로마자 교차
    if (idx.rom.indexOf(tok) !== -1) return true;
  }
  if (/[가-힣]/.test(tok) && v.rom && idx.rom.indexOf(v.rom) !== -1) return true;
  // 부분 문자열(subsequence) + 가벼운 오타 허용(단어 단위 바이그램 유사도)
  // subsequence는 필드 경계를 넘지 않도록 필드별로 검사한다.
  // 비싼 검사는 이어붙인 문자열에서의 값싼 필요조건으로 먼저 거른다.
  if (tok.length >= 3) {
    var allChars = true;
    for (var c = 0; c < v.chars.length; c++) if (idx.norm.indexOf(v.chars[c]) === -1) { allChars = false; break; }
    if (allChars) {
      for (var k = 0; k < idx.norms.length; k++) {
        var f = idx.norms[k];
        var first = f.indexOf(tok[0]);
        if (first !== -1 && f.lastIndexOf(tok[tok.length - 1]) > first && isSubsequence(tok, f)) return true;
      }
    }
    var anyBigram = false;
    for (var b = 0; b < v.bigrams.length; b++) if (idx.norm.indexOf(v.bigrams[b]) !== -1) { anyBigram = true; break; }
    if (anyBigram) {
      for (var j = 0; j < idx.words.length; j++) {
        if (diceWithPrefilter(tok, v.bigrams, idx.words[j]) >= 0.55) return true;
      }
      // 짧은 필드 전체와의 유사도 (예: 이름이 토큰과 살짝 다른 경우)
      for (var m = 0; m < idx.norms.length; m++) {
        if (idx.norms[m].length <= 40 && dice(tok, idx.norms[m]) >= 0.6) return true;
      }
    }
  }
  return false;
}
/* 쿼리 전처리 — 타일마다 반복하지 않도록 한 번만 계산 */
var EXPAND_MAP = {};
NAME_ALIASES.forEach(function (pair) {
  var ko = norm(pair[0]);
  pair[1].forEach(function (e) {
    var en = norm(e);
    (EXPAND_MAP[ko] = EXPAND_MAP[ko] || []).push(en);
    (EXPAND_MAP[en] = EXPAND_MAP[en] || []).push(ko);
  });
});
function prepareQuery(query) {
  return String(query || '').trim().toLowerCase().split(/[\s,]+/).filter(Boolean).map(function (tokRaw) {
    var tok = norm(tokRaw);
    function variantOf(t) {
      var v = { t: t, hang: null, rom: null, chars: [], bigrams: [] };
      if (/^[a-z]+$/.test(t)) { v.hang = norm(qwertyToHangul(t)); if (v.hang === t) v.hang = null; }
      if (/[가-힣]/.test(t)) { v.rom = norm(romanize(t)); if (v.rom === t) v.rom = null; }
      var seen = {};
      for (var i = 0; i < t.length; i++) { if (!seen[t[i]]) { seen[t[i]] = 1; v.chars.push(t[i]); } }
      for (var j = 0; j < t.length - 1; j++) v.bigrams.push(t.slice(j, j + 2));
      return v;
    }
    var variants = [variantOf(tok)];
    (EXPAND_MAP[tok] || []).forEach(function (e) { variants.push(variantOf(e)); });
    return { tok: tok, variants: variants };
  });
}
function tileMatchesPrepared(tile, prepared) {
  if (!prepared.length) return true;
  var idx = getSearchIndex(tile);
  return prepared.every(function (p) {
    return p.variants.some(function (v) { return tokenMatchesIndex(v, idx); });
  });
}
function tileMatches(tile, query) {
  if (!query) return true;
  return tileMatchesPrepared(tile, prepareQuery(query));
}
function scoreTile(tile, query) {
  if (!query) return 1;
  var tokens = String(query).trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
  var score = 0;
  tokens.forEach(function (tokRaw) {
    var tok = norm(tokRaw);
    if (norm(tile.name).indexOf(tok) !== -1) score += 10;
    else if (norm(tile.keyword).indexOf(tok) !== -1) score += 6;
    else if (norm(tile.prompt).indexOf(tok) !== -1) score += 4;
    else score += 1;
  });
  return score;
}

/* ---------- 시리즈 파생 ---------- */
function normSeriesKey(s) { return String(s || '').toLowerCase().replace(/[\s_\-:'’!]+/g, ''); }
function matchSeriesKey(raw) {
  var n = normSeriesKey(raw);
  if (!n || NON_SERIES[n]) return null;
  for (var i = 0; i < SERIES.length; i++) {
    var s = SERIES[i];
    if (normSeriesKey(s.ko) === n) return s.ko;
    for (var j = 0; j < s.aliases.length; j++) {
      var a = normSeriesKey(s.aliases[j]);
      if (n === a || n.indexOf(a) === 0 || a.indexOf(n) === 0) return s.ko;
    }
  }
  return null;
}
/* 시리즈 파생.
   실데이터 기준: series 필드가 이미 정식 라벨(한글 표기)이며, PLAN 기준값과 정확히 일치한다.
   따라서 series 필드를 그대로 쓰고, 비어 있을 때만 prompt 괄호에서 파생한다.
   '1차 의상'·'캐릭터'('1st costume'·'character')는 시리즈가 아니므로 제외한다.
   (참고: prompt에 괄호가 없는 타일이 많아 괄호만으로는 기준값을 재현할 수 없다.
   예: 'pikachu' — 괄호 없음, series='포켓몬' 514개) */
function deriveSeries(tile) {
  if (tile.series) {
    if (NON_SERIES[normSeriesKey(tile.series)]) return '';
    return tile.series;
  }
  var parens = String(tile.prompt || '').match(/\(([^()]*)\)/g) || [];
  for (var i = 0; i < parens.length; i++) {
    var inner = parens[i].slice(1, -1);
    var hit = matchSeriesKey(inner);
    if (hit) return hit;
  }
  return '';
}
function seriesChips(tiles) {
  var counts = {};
  tiles.forEach(function (t) {
    var s = deriveSeries(t);
    if (s) counts[s] = (counts[s] || 0) + 1;
  });
  return Object.keys(counts)
    .map(function (k) { return { name: k, count: counts[k] }; })
    .sort(function (a, b) { return b.count - a.count; })
    .slice(0, 28);
}

/* ---------- 오버레이 ---------- */
function loadOverlay() {
  try {
    var raw = localStorage.getItem(OVERLAY_KEY);
    if (!raw) return null;
    var o = JSON.parse(raw);
    if (!o || typeof o !== 'object') return null;
    o.changedTabs = o.changedTabs || {};
    o.thumbs = o.thumbs || {};
    return o;
  } catch (e) { return null; }
}
function saveOverlay() {
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {}, groupOrder: {} };
  localStorage.setItem(OVERLAY_KEY, JSON.stringify(state.overlay));
  if (overlayChangedCount() > 0) scheduleAutoSave();
}
function markTabChanged(tabId) {
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {}, groupOrder: {} };
  state.overlay.changedTabs[String(tabId)] = JSON.parse(JSON.stringify(state.tiles[tabId] || []));
  saveOverlay();
  globalCache.clear();
  updateSaveBtn();
}
function overlayChangedCount() {
  if (!state.overlay) return 0;
  var n = Object.keys(state.overlay.changedTabs || {}).length;
  if (state.overlay.tabOrder) n += 1;
  if (state.overlay.moreTabIds) n += 1;
  if (state.overlay.deletedTabs) n += state.overlay.deletedTabs.length;
  if (state.overlay.tabsMetaChanged) n += 1;
  if (state.overlay.groupOrder && Object.keys(state.overlay.groupOrder).length) n += 1;
  return n;
}
function updateSaveBtn() {
  var n = overlayChangedCount();
  $('saveBtn').classList.toggle('hidden', n === 0);
  $('saveCount').textContent = n ? '(' + n + ')' : '';
}
/* ---------- GitHub 자동 저장 ---------- */
/* 편집이 생기면 잠시 뒤 GitHub에 자동 저장한다 (도시처럼).
   PAT이 없으면 자동 저장을 안 하고 저장 버튼만 보여준다.
   저장 중에 새 편집이 생기면 오버레이를 비우지 않고 다시 예약한다. */
var autoSaveTimer = null;
var autoSaving = false;
function scheduleAutoSave() {
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(function () { autoSaveTimer = null; autoSaveToGitHub(); }, 5000);
}
function autoSaveToGitHub() {
  if (autoSaving) return;
  if (!overlayChangedCount()) return;
  var pat = localStorage.getItem(PAT_KEY) || '';
  if (!pat) return; // PAT 없으면 수동 저장 버튼으로
  var files = changedFiles();
  if (!files.length) return;
  autoSaving = true;
  // 저장 시작 시점의 오버레이 지문 (저장 중 바뀐 게 있는지 나중에 비교)
  var snapOverlay = state.overlay;
  var snapChanged = {};
  Object.keys((state.overlay && state.overlay.changedTabs) || {}).forEach(function (k) { snapChanged[k] = state.overlay.changedTabs[k]; });
  var snapTabOrder = state.overlay && state.overlay.tabOrder;
  var snapNewTabs = state.overlay && state.overlay.newTabs;
  var snapDeleted = state.overlay && state.overlay.deletedTabs;
  var snapMeta = state.overlay && state.overlay.tabsMetaChanged;
  var snapGroupOrder = state.overlay && state.overlay.groupOrder;
  var chain = Promise.resolve();
  var done = [];
  files.forEach(function (f) {
    chain = chain.then(function () { return f.delete ? githubDeleteFile(pat, f) : githubPutFile(pat, f); }).then(function () { done.push(f.label); });
  });
  chain.then(function () {
    autoSaving = false;
    var unchanged = state.overlay === snapOverlay;
    if (unchanged) {
      var keys = Object.keys((state.overlay && state.overlay.changedTabs) || {});
      var snapKeys = Object.keys(snapChanged);
      if (keys.length !== snapKeys.length) unchanged = false;
      else {
        for (var i = 0; i < snapKeys.length; i++) {
          if (state.overlay.changedTabs[snapKeys[i]] !== snapChanged[snapKeys[i]]) { unchanged = false; break; }
        }
      }
      if (unchanged && (state.overlay.tabOrder !== snapTabOrder || state.overlay.newTabs !== snapNewTabs || state.overlay.deletedTabs !== snapDeleted || state.overlay.tabsMetaChanged !== snapMeta || state.overlay.groupOrder !== snapGroupOrder)) unchanged = false;
    }
    if (unchanged) {
      state.dataVersion = state.dataVersion + 1;
      state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {}, groupOrder: {} };
      saveOverlay();
      updateSaveBtn();
      toast('자동으로 GitHub에 저장했어요');
      renderTabs();
    } else {
      // 저장 중에 새 편집이 생겼으니 그걸 다시 저장
      updateSaveBtn();
      scheduleAutoSave();
    }
  }).catch(function (err) {
    autoSaving = false;
    toast('자동 저장에 실패했어요. GitHub에 저장 버튼을 눌러요. (' + (err.message || err) + ')');
  });
}
function applyOverlay() {
  var o = state.overlay;
  if (!o) return;
  // 삭제한 탭은 목록에서 뺀다 (저장 전 다시 열어도 반영되게)
  (o.deletedTabs || []).forEach(function (id) {
    state.tabs = state.tabs.filter(function (t) { return t.id !== id; });
    state.tabOrder = state.tabOrder.filter(function (x) { return x !== id; });
    delete state.tiles[id];
    state.loadedTabs[id] = true; // 다시 받아오지 않음
  });
  // 탭 추가로 생긴 탭 복원
  (o.newTabs || []).forEach(function (nt) {
    if (!tabById(nt.id)) state.tabs.push({ id: nt.id, name: nt.name, tileCount: 0 });
  });
  Object.keys(o.changedTabs || {}).forEach(function (tabId) {
    state.tiles[tabId] = o.changedTabs[tabId];
    state.loadedTabs[tabId] = true;
  });
  if (o.tabOrder && o.tabOrder.length) {
    var known = {};
    state.tabs.forEach(function (t) { known[t.id] = 1; });
    var ordered = o.tabOrder.filter(function (id) { return known[id]; });
    state.tabs.forEach(function (t) { if (ordered.indexOf(t.id) === -1) ordered.push(t.id); });
    state.tabOrder = ordered;
  }
  // 더보기 소속 오버레이 적용 (토글한 뒤 저장 전 다시 열어도 반영되게)
  if (Array.isArray(o.moreTabIds)) {
    var moreSet = {};
    o.moreTabIds.forEach(function (id) { moreSet[id] = 1; });
    state.tabs.forEach(function (t) { t.more = !!moreSet[t.id]; });
  }
  // 카테고리 순서 오버레이 적용 (저장 전 다시 열어도 반영되게)
  Object.keys(o.groupOrder || {}).forEach(function (tabId) {
    var t = tabById(Number(tabId));
    if (t) t.groupOrder = o.groupOrder[tabId].slice();
  });
}

/* ---------- 데이터 로드 ---------- */
function fetchJson(path) {
  return fetch(path).then(function (r) {
    if (!r.ok) throw new Error(r.status + ' ' + path);
    return r.json();
  });
}
/* tiles-18.json(캐릭터 10,217개)은 깃헙 MCP 전송 상한을 넘겨서 2개 청크로 나눠 저장한다.
   로드·저장 모두 이 표를 따른다. 청크 경계는 앞쪽 절반(ceil)이다. */
var TILE_CHUNKS = { 18: ['tiles-18a.json', 'tiles-18b.json'] };

/* ---------- 트렁크 미러 (의상 탭) ----------
   트렁크 복장을 Vault 타일로 복사해서 넣는 게 아니라, 트렁크 Firestore
   (flying-archive 프로젝트, atelierTiles 컬렉션)에서 직접 읽어 보여준다.
   미러 타일은 state.trunkTiles에만 두고 state.tiles[5]에는 안 넣는다 —
   그래야 편집·저장(overlay·tabs.json)이 Vault 타일 42개만 건드린다.
   속옷(sub === 'underwear')은 미러링하지 않는다 (Don 결정 대기).
   트렁크에서 지우면 다음 로드 때 볼트에서도 사라진다 (실시간 미러). */
var MIRROR_TAB_ID = 5;               // 의상 탭
var TRUNK_MIRROR_ID_BASE = 900000;   // 미러 타일 id 범위 (Vault 타일 390~431과 겹치지 않음)
var TRUNK_FIREBASE_PROJECT = 'flying-archive';
var TRUNK_FIREBASE_API_KEY = 'AIzaSyBuX6Ea9YiXwluzetmbhUC0RJ_h8UHk4Og';
var TRUNK_FIRESTORE_URL = 'https://firestore.googleapis.com/v1/projects/' + TRUNK_FIREBASE_PROJECT + '/databases/(default)/documents/atelierTiles';
function fsStr(fields, key) {
  var v = fields && fields[key];
  return (v && typeof v.stringValue === 'string') ? v.stringValue : '';
}
function fsTs(fields, key) {
  var v = fields && fields[key];
  return (v && typeof v.timestampValue === 'string') ? v.timestampValue : '';
}
function trunkDocToTile(doc, i) {
  var f = doc.fields || {};
  var docId = (doc.name || '').split('/').pop() || ('doc' + i);
  return {
    id: TRUNK_MIRROR_ID_BASE + i + 1,
    tabId: MIRROR_TAB_ID,
    name: fsStr(f, 'name') || docId,
    prompt: fsStr(f, 'prompt') || '',
    uc: '',
    keyword: '',
    description: '',
    grp: 'costume-general',
    series: '',
    postCount: 0,
    thumb: '',
    imgData: fsStr(f, 'img') || '',
    mirror: true,
    trunkDocId: docId
  };
}
/* ---------- 트렁크 미러 캐시 (IndexedDB) ----------
   의상 탭을 열 때마다 Firestore 전체(1,245개 문서)를 다시 받으면
   하루 읽기 할당량(무료 5만 회)을 금방 쓴다 — 2026-12-08 429로 미러 중단.
   그래서 미러 타일을 IndexedDB에 저장해두고 6시간 안에는 저장본을 쓴다.
   localStorage는 5MB 상한이라 10MB짜리 미러를 못 담는다. */
var MIRROR_CACHE_TTL = 6 * 3600 * 1000; // 6시간
var MIRROR_CACHE_DB = 'vault-mirror-cache';
var MIRROR_CACHE_KEY = 'trunkMirror';
function mirrorDb() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) { reject(new Error('IndexedDB 없음')); return; }
    var req = window.indexedDB.open(MIRROR_CACHE_DB, 1);
    req.onupgradeneeded = function () {
      if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv');
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error || new Error('IndexedDB 열기 실패')); };
  });
}
function mirrorCacheGet() {
  return mirrorDb().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction('kv', 'readonly');
      var req = tx.objectStore('kv').get(MIRROR_CACHE_KEY);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function () { resolve(null); };
    });
  }).catch(function () { return null; });
}
function mirrorCachePut(tiles) {
  return mirrorDb().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put({ savedAt: Date.now(), tiles: tiles }, MIRROR_CACHE_KEY);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { resolve(false); };
    });
  }).catch(function () { return false; });
}
function mirrorCacheAgeText(savedAt) {
  var m = Math.max(0, Math.round((Date.now() - savedAt) / 60000));
  if (m < 1) return '방금';
  if (m < 60) return m + '분 전';
  var h = Math.round(m / 60);
  if (h < 24) return h + '시간 전';
  return Math.round(h / 24) + '일 전';
}
/* Firestore에서 미러 타일을 직접 받는다 (429 등 일시적 오류면 최대 3번 재시도: 5초, 15초, 45초). */
function fetchTrunkTiles() {
  var all = [];
  var url = TRUNK_FIRESTORE_URL + '?pageSize=1000&key=' + TRUNK_FIREBASE_API_KEY;
  function fetchPage(u) {
    return fetch(u).then(function (r) {
      if (!r.ok) throw new Error('Firestore HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      (d.documents || []).forEach(function (doc) { all.push(doc); });
      if (d.nextPageToken) return fetchPage(TRUNK_FIRESTORE_URL + '?pageSize=1000&pageToken=' + encodeURIComponent(d.nextPageToken) + '&key=' + TRUNK_FIREBASE_API_KEY);
    });
  }
  var delays = [5000, 15000, 45000];
  var attempt = 0;
  function tryLoad() {
    all = [];
    return fetchPage(url).catch(function (err) {
      if (attempt < delays.length) {
        var d = delays[attempt++];
        if (window.console && console.warn) console.warn('트렁크 미러 로드 실패, ' + (d / 1000) + '초 뒤 재시도:', err);
        return new Promise(function (res) { setTimeout(res, d); }).then(tryLoad);
      }
      throw err;
    });
  }
  return tryLoad().then(function () {
    // 의상(cat=outfit) 중 속옷(sub=underwear) 제외
    // 만든 순서(createdAt)대로 — 문서 ID로 정렬하면 뒤죽박죽이 된다
    all.sort(function (a, b) {
      var ta = fsTs((a.fields || {}), 'createdAt') || '9999';
      var tb = fsTs((b.fields || {}), 'createdAt') || '9999';
      if (ta === tb) return (a.name || '').localeCompare(b.name || '');
      return ta < tb ? -1 : 1;
    });
    var general = all.filter(function (doc) {
      var f = doc.fields || {};
      return fsStr(f, 'cat') === 'outfit' && fsStr(f, 'sub') !== 'underwear';
    });
    return general.map(trunkDocToTile);
  });
}
/* 뒤에서 미러를 새로 받는다 (오래된 저장본을 보여주는 동안). 동시에 한 번만. */
function refreshTrunkInBackground() {
  if (state.mirrorRefreshing) return Promise.resolve(state.trunkTiles || []);
  state.mirrorRefreshing = true;
  return fetchTrunkTiles().then(function (tiles) {
    state.trunkTiles = tiles;
    state.mirrorSource = 'live';
    state.mirrorCacheAt = Date.now();
    mirrorCachePut(tiles);
    renderAll();
    return tiles;
  }).catch(function (err) {
    if (window.console && console.warn) console.warn('트렁크 미러 새로고침 실패, 저장본 유지:', err);
    toast('미러 최신본을 못 받아서 저장된 복사본을 보여요');
    return state.trunkTiles || [];
  }).then(function (r) { state.mirrorRefreshing = false; return r; });
}
/* "미러 새로고침" 버튼 — 저장본을 무시하고 Firestore에서 직접 다시 받는다. */
function refreshTrunkMirror() {
  if (state.mirrorRefreshing) { toast('미러를 받는 중이에요'); return; }
  state.mirrorRefreshing = true;
  var btn = $('mirrorRefreshBtn');
  if (btn) btn.disabled = true;
  fetchTrunkTiles().then(function (tiles) {
    state.trunkTiles = tiles;
    state.mirrorSource = 'live';
    state.mirrorCacheAt = Date.now();
    state.trunkLoaded = true;
    mirrorCachePut(tiles);
    renderAll();
    toast('미러를 새로고침했어요 · ' + tiles.length + '개');
  }).catch(function (err) {
    if (window.console && console.warn) console.warn('트렁크 미러 새로고침 실패:', err);
    toast('미러를 새로고침하지 못했어요 — 잠시 뒤 다시 해보세요');
  }).then(function () {
    state.mirrorRefreshing = false;
    if (btn) btn.disabled = false;
  });
}
function loadTrunkMirror() {
  if (state.trunkLoaded) return Promise.resolve(state.trunkTiles || []);
  return mirrorCacheGet().then(function (cached) {
    var hasCache = cached && Array.isArray(cached.tiles) && cached.tiles.length > 0;
    if (hasCache && (Date.now() - cached.savedAt) < MIRROR_CACHE_TTL) {
      // 저장본이 6시간 안이면 Firestore를 안 건드린다 (할당량 절약).
      state.trunkTiles = cached.tiles;
      state.mirrorSource = 'cache';
      state.mirrorCacheAt = cached.savedAt;
      state.trunkLoaded = true;
      return state.trunkTiles;
    }
    if (hasCache) {
      // 오래된 저장본이라도 일단 보여주고, 뒤에서 새로 받는다.
      state.trunkTiles = cached.tiles;
      state.mirrorSource = 'stale';
      state.mirrorCacheAt = cached.savedAt;
      state.trunkLoaded = true;
      renderAll();
      return refreshTrunkInBackground();
    }
    // 저장본 없음 — 직접 받는다.
    return fetchTrunkTiles().then(function (tiles) {
      state.trunkTiles = tiles;
      state.mirrorSource = 'live';
      state.mirrorCacheAt = Date.now();
      state.trunkLoaded = true;
      mirrorCachePut(tiles);
      return state.trunkTiles;
    }).catch(function (err) {
      state.trunkTiles = [];
      state.mirrorSource = 'none';
      state.trunkLoaded = true; // 재시도 3번까지 다 실패한 뒤에는 포기 (새로고침하면 다시 시도)
      if (window.console && console.warn) console.warn('트렁크 미러 로드 실패:', err);
      toast('트렁크 미러를 불러오지 못했어요 — 잠시 뒤 새로고침해 보세요 (의상 42개만 보여요)');
      return [];
    });
  });
}
function loadTabTiles(tabId) {
  if (state.loadedTabs[tabId]) return Promise.resolve(state.tiles[tabId] || []);
  var chunks = TILE_CHUNKS[tabId];
  var p = chunks
    ? Promise.all(chunks.map(function (f) { return fetchJson('data/' + f); })).then(function (parts) {
        var out = [];
        parts.forEach(function (a) { if (Array.isArray(a)) out = out.concat(a); });
        return out;
      })
    : fetchJson('data/tiles-' + tabId + '.json');
  var vaultDone = p.then(function (arr) {
    state.tiles[tabId] = Array.isArray(arr) ? arr : [];
  }).catch(function () {
    state.tiles[tabId] = [];
  });
  var all = vaultDone;
  if (tabId === MIRROR_TAB_ID) {
    // 의상 탭은 Vault 타일에 트렁크 미러를 합쳐서 보여준다.
    // 미러가 늦게 도착해도 개수·칩·격자·전체 검색에 바로 반영한다.
    all = vaultDone.then(function () {
      return loadTrunkMirror().then(function () {
        renderAll();
        refreshGlobalIfVisible();
      });
    });
  }
  return all.then(function () {
    state.loadedTabs[tabId] = true;
    return state.tiles[tabId];
  });
}
function preloadAll() {
  var ids = state.tabs.map(function (t) { return t.id; });
  // 이미 불러온 탭(첫 탭 등)도 개수에 포함해야 19/19가 된다.
  var done = ids.filter(function (id) { return state.loadedTabs[id]; }).length;
  function tick() {
    done++;
    $('preloadState').textContent = done >= ids.length
      ? '전체 데이터 준비 완료 (' + done + '/' + ids.length + ')'
      : '전체 데이터 ' + done + '/' + ids.length + '개 탭 준비됨';
    updateTabbarTop();
    if (state.globalQuery) runGlobalSearch();
  }
  var queue = ids.filter(function (id) { return !state.loadedTabs[id]; });
  if (!queue.length) { tick(); return; }
  var i = 0, batch = 6;
  function next() {
    var slice = queue.slice(i, i + batch); i += batch;
    if (!slice.length) return;
    Promise.all(slice.map(function (id) { return loadTabTiles(id).then(tick, tick); })).then(next);
  }
  next();
}

/* ---------- 렌더링 ---------- */
function tabById(id) {
  for (var i = 0; i < state.tabs.length; i++) if (state.tabs[i].id === id) return state.tabs[i];
  return null;
}
function orderedTabs() {
  return state.tabOrder.map(function (id) { return tabById(id); }).filter(Boolean);
}
/* 레일/더보기는 탭별 more 플래그로 정한다 (tabs.json의 more: true = 더보기).
   순서는 전체 순서(tabOrder)를 그대로 따른다. */
function railTabList() {
  return orderedTabs().filter(function (t) { return !t.more; });
}
function moreTabList() {
  return orderedTabs().filter(function (t) { return !!t.more; });
}
function tileCountOf(tab) {
  var loaded = state.tiles[tab.id];
  var n = loaded ? loaded.length : (tab.tileCount || 0);
  // 의상 탭은 미러 타일 984개를 더한 개수를 표시한다 (저장되는 tileCount는 42 그대로)
  if (tab.id === MIRROR_TAB_ID) n += (state.trunkTiles || []).length;
  return n;
}

function renderTabs() {
  var strip = $('tabStrip');
  strip.innerHTML = '';
  // 탭 줄에는 more 플래그가 없는 탭만 순서대로 (보기).
  // 더보기 소속 활성 탭은 레일에도 추가된다 (프로토타입 구조).
  // 순서 변경 모드에서는 전부 렌더링해 드래그할 수 있게 한다.
  var list = orderedTabs();
  var visible = railTabList();
  if (!state.reorderMode && state.activeTabId != null && visible.every(function (t) { return t.id !== state.activeTabId; })) {
    var active = tabById(state.activeTabId);
    if (active) visible.push(active);
  }
  if (state.reorderMode) visible = list;
  visible.forEach(function (tab) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(tab.id === state.activeTabId));
    b.dataset.tabId = tab.id;
    var num = String(list.indexOf(tab) + 1).padStart(2, '0');
    b.innerHTML = '<span class="tab-num">' + num + '</span>' + esc(tab.name) + ' <span class="tab-count">' + tileCountOf(tab) + '</span>';
    b.addEventListener('click', function () { if (!state._dragged) selectTab(tab.id, true); });
    if (!state.reorderMode) { strip.appendChild(b); return; }
    // 순서 변경 모드: 탭 옆에 보기/더보기 토글을 붙인다 (버튼 안에 버튼을 넣을 수 없어서 래퍼로 묶는다).
    var wrap = document.createElement('span');
    wrap.className = 'tab-item';
    wrap.appendChild(b);
    var tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'rail-toggle' + (tab.more ? ' is-more' : ' is-rail');
    tg.setAttribute('aria-pressed', String(!tab.more));
    tg.title = tab.more ? '누르면 보기에 남깁니다' : '누르면 더보기로 보냅니다';
    tg.textContent = tab.more ? '더보기' : '보기';
    tg.addEventListener('click', function (e) { e.stopPropagation(); toggleTabMore(tab.id); });
    wrap.appendChild(tg);
    strip.appendChild(wrap);
  });
  // '+ 탭 추가' 버튼은 레일 안, 마지막 탭 뒤에 둔다 (프로토타입 구조).
  // 그래야 탭 줄 밖 고정 버튼이 레일을 좁혀 7번째 탭을 가리는 일이 없다.
  if (addTabBtnEl) strip.appendChild(addTabBtnEl);
  // 활성 탭이 더보기 소속이면 더보기 버튼도 황동으로 표시한다 (프로토타입과 동일).
  var activeTab = state.activeTabId != null ? tabById(state.activeTabId) : null;
  var inMore = !!activeTab && !!activeTab.more && !state.reorderMode;
  $('moreBtn').classList.toggle('more-active', inMore);
  renderMoreMenu();
  var active = strip.querySelector('[data-tab-id="' + state.activeTabId + '"]');
  if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function renderMoreMenu() {
  var menu = $('moreMenu');
  menu.innerHTML = '';
  var list = orderedTabs();
  moreTabList().forEach(function (tab) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'menuitem');
    if (tab.id === state.activeTabId) b.className = 'active';
    var num = String(list.indexOf(tab) + 1).padStart(2, '0');
    b.innerHTML = '<span class="more-num">' + num + '</span><span class="more-name">' + esc(tab.name) + '</span><span class="tab-count">' + tileCountOf(tab) + '</span>';
    b.addEventListener('click', function () {
      menu.classList.add('hidden');
      $('moreBtn').setAttribute('aria-expanded', 'false');
      selectTab(tab.id, true);
      var el = $('tabStrip').querySelector('[data-tab-id="' + tab.id + '"]');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    menu.appendChild(b);
  });
}

function currentTiles() {
  var base = state.tiles[state.activeTabId] || [];
  // 의상 탭은 Vault 타일 + 트렁크 미러를 합쳐서 보여준다
  if (state.activeTabId === MIRROR_TAB_ID && state.trunkTiles && state.trunkTiles.length) return base.concat(state.trunkTiles);
  return base;
}
function filteredTiles() {
  var tiles = currentTiles();
  var q = state.query.trim();
  var prepared = prepareQuery(q);
  var out = tiles.filter(function (t) {
    // 그룹 칩과 같은 정규화 — 칩은 빈 그룹을 '(그룹 없음)'으로 보여준다.
    // (기존: 빈 그룹 타일은 '(그룹 없음)' 칩을 눌러도 0건이 나왔음 — 의상 탭 42개 전부 해당)
    if (state.grpFilter && (t.grp || '(그룹 없음)') !== state.grpFilter) return false;
    if (state.seriesFilter && deriveSeries(t) !== state.seriesFilter) return false;
    return tileMatchesPrepared(t, prepared);
  });
  if (q) {
    var scores = new Map();
    out.forEach(function (t) { scores.set(t, scoreTile(t, q)); });
    out.sort(function (a, b) { return scores.get(b) - scores.get(a); });
  }
  return out;
}

/* Cloudinary 표시 URL. public_id 규칙: vault/<thumb키>.
   이미지는 저장소가 아니라 Cloudinary에 둔다. 로컬 vault/thumbs/는 쓰지 않는다. */
function cloudinaryUrl(key, w) {
  return 'https://res.cloudinary.com/' + CLOUD_NAME + '/image/upload/w_' + w + ',q_auto,f_auto/vault/' + encodeURIComponent(key) + '.jpg';
}
function firstChoseong(name) {
  var s = String(name || '');
  for (var i = 0; i < s.length; i++) {
    var code = s.charCodeAt(i);
    if (code >= 0xAC00 && code <= 0xD7A3) return CHOSEONG[Math.floor((code - 0xAC00) / 588)];
    if (code >= 0x3131 && code <= 0x314E) return s[i];
  }
  return s.charAt(0) || '?';
}
function tileThumbError(img) {
  var tileEl = img.closest('.tile');
  if (!tileEl || tileEl.dataset.broken) return;
  tileEl.dataset.broken = '1';
  var nameEl = tileEl.querySelector('.tile-name');
  var name = nameEl ? nameEl.textContent : '';
  var media = tileEl.querySelector('.tile-media');
  if (nameEl) nameEl.remove();
  img.remove();
  if (media) media.innerHTML = '<span class="tile-noimg"><span class="tile-cho">' + esc(firstChoseong(name)) + '</span>' +
    '<span class="tile-title">' + esc(name) + '</span></span>';
}
/* 타일 한 장 (프로토타입과 동일):
   본문 클릭 = 프롬프트 복사(플래시 + '복사됨' 배지), 하단 행 = 보기/네거/수정/삭제.
   전체 검색 결과는 보기/네거만.
   썸네일 있음 — 이미지 가득 + 하단 3/4 검은 그라데이션 + 흰색 이름
   썸네일 없음 — 46px 큰 글자 + 이름 18px + 프롬프트 mono 11px 미리보기 (NO IMAGE 문구 없음)
   최애 탭(19)만 예외: 프로토타입과 동일하게 그룹 칩 + 그룹 첫 글자(최/장/단)를 쓴다.
   다른 탭은 이름 초성 규칙을 유지한다 (프로토타입 증거가 최애 타일에만 있음). */
function tileHtml(tile) {
  var key = tile.thumb || '';
  var imgData = tile.imgData || '';
  var body = '';
  if (imgData) {
    body = '<span class="tile-media"><img class="tile-thumb" src="' + esc(imgData) + '" alt="" loading="lazy" onerror="tileThumbError(this)"></span>' +
      '<span class="tile-name">' + esc(tile.name) + '</span>';
  } else if (key) {
    body = '<span class="tile-media"><img class="tile-thumb" src="' + cloudinaryUrl(key, 400) + '" alt="" loading="lazy" onerror="tileThumbError(this)"></span>' +
      '<span class="tile-name">' + esc(tile.name) + '</span>';
  } else if (tile.tabId === 19) {
    body = '<span class="tile-media"><span class="tile-noimg">' +
      (tile.grp ? '<span class="tile-grp">' + esc(tile.grp) + '</span>' : '') +
      '<span class="tile-cho">' + esc((tile.grp || '').charAt(0) || firstChoseong(tile.name)) + '</span>' +
      '<span class="tile-title">' + esc(tile.name) + '</span>' +
      (tile.prompt ? '<span class="tile-prompt">' + esc(tile.prompt) + '</span>' : '') +
      '</span></span>';
  } else {
    body = '<span class="tile-media"><span class="tile-noimg">' +
      '<span class="tile-cho">' + esc(firstChoseong(tile.name)) + '</span>' +
      '<span class="tile-title">' + esc(tile.name) + '</span>' +
      (tile.prompt ? '<span class="tile-prompt">' + esc(tile.prompt) + '</span>' : '') +
      '</span></span>';
  }
  // 하단 버튼 행: 보기 / 네거(UC 있을 때만) / 수정 / 삭제 — 탭 격자와 전체 검색 결과 동일
  // 미러 타일(트렁크)은 보기만 — 수정·삭제는 트렁크에서 한다
  // 즐겨찾기 별은 하단 툴바가 길어져서 왼쪽 위 오버레이로 둔다 (tile-fav)
  var foot = '<button type="button" class="tile-act" data-act="view">보기</button>' +
    (tile.mirror ? '' :
      (tile.uc && tile.uc.trim() ? '<button type="button" class="tile-act" data-act="neg">네거</button>' : '') +
      '<button type="button" class="tile-act" data-act="edit">수정</button>' +
      '<button type="button" class="tile-act danger" data-act="del">삭제</button>');
  var favStar = isFav(tile.tabId, tile.id) ? '★' : '☆';
  var favOn = isFav(tile.tabId, tile.id) ? ' on' : '';
  return '<div class="tile" data-tile-id="' + tile.id + '" data-tab-id="' + (tile.tabId || '') + '">' +
    '<div class="tile-lid"></div>' +
    '<button type="button" class="tile-fav' + favOn + '" title="즐겨찾기">' + favStar + '</button>' +
    '<button type="button" class="tile-body">' + body + '</button>' +
    '<div class="tile-foot">' + foot + '</div>' +
    '<span class="copy-badge hidden">복사됨</span></div>';
}
/* 타일 찾기: 탭 id가 있으면 그 탭에서, 없으면 현재 탭에서 찾는다. */
function findTile(tabId, id) {
  var arr = (tabId != null && state.tiles[tabId]) ? state.tiles[tabId] : currentTiles();
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
  if (tabId === MIRROR_TAB_ID) {
    var m = state.trunkTiles || [];
    for (var k = 0; k < m.length; k++) if (m[k].id === id) return m[k];
  }
  if (tabId != null) {
    var cur = currentTiles();
    for (var j = 0; j < cur.length; j++) if (cur[j].id === id) return cur[j];
  }
  return null;
}
/* 복사 플래시: 황동 테두리 + '복사됨' 배지를 0.7초 보여준다 (프로토타입 copy-flash). */
function flashCopy(wrap) {
  wrap.classList.add('copy-flash');
  var badge = wrap.querySelector('.copy-badge');
  if (badge) badge.classList.remove('hidden');
  clearTimeout(wrap._flashTm);
  wrap._flashTm = setTimeout(function () {
    wrap.classList.remove('copy-flash');
    if (badge) badge.classList.add('hidden');
  }, 700);
}
/* 타일 한 장의 클릭 동작을 묶는다: 본문=복사, 하단 버튼=보기/네거/수정/삭제. */
function wireTiles(gridEl, tilesOf) {
  gridEl.querySelectorAll('.tile').forEach(function (wrap) {
    var tabId = Number(wrap.dataset.tabId) || null;
    var id = Number(wrap.dataset.tileId);
    var tile = tilesOf(tabId, id);
    if (!tile) return;
    var body = wrap.querySelector('.tile-body');
    if (body) body.addEventListener('click', function () {
      copyText(tile.prompt || '', '프롬프트를 복사했어요');
      flashCopy(wrap);
    });
    // 왼쪽 위 즐겨찾기 별 — 타일 본문 복사(프롬프트 복사)와 겹치지 않게 전파를 막는다
    var favBtn = wrap.querySelector('.tile-fav');
    if (favBtn) favBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleFav(tile);
    });
    wrap.querySelectorAll('.tile-act').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var act = b.dataset.act;
        if (act === 'view') openDetail(tile);
        else if (act === 'neg') copyText(tile.uc || '', '네거티브를 복사했어요');
        else if (act === 'edit') openEdit(tile);
        else if (act === 'del') deleteTile(tile);
      });
    });
  });
}

function renderGrid() {
  var list = filteredTiles();
  var grid = $('tileGrid');
  var show = list.slice(0, state.shown);
  grid.innerHTML = show.map(function (t) { return tileHtml(t); }).join('');
  wireTiles(grid, function (tabId, id) { return findTile(tabId, id); });
  var remain = list.length - state.shown;
  $('tabMoreBtn').style.display = remain > 0 ? '' : 'none';
  $('tabMoreBtn').textContent = remain > 0 ? ('더 보기 · ' + remain + '개 남음') : '더 보기';
  var tab = tabById(state.activeTabId);
  var empty = $('emptyState');
  if (list.length === 0) {
    if (!tab) empty.textContent = '텅 빈 금고 — 탭을 추가해서 첫 타일을 넣어보세요.';
    else if (state.query || state.grpFilter || state.seriesFilter) empty.textContent = '검색 결과 없음';
    else empty.textContent = '빈 칸 — 이 탭에는 아직 타일이 없습니다.';
    empty.classList.remove('hidden');
  } else empty.classList.add('hidden');
  var mirrorNote = '';
  if (tab && tab.id === MIRROR_TAB_ID && state.trunkTiles && state.trunkTiles.length) {
    if (state.mirrorSource === 'cache') mirrorNote = ' · 미러 저장본 ' + mirrorCacheAgeText(state.mirrorCacheAt);
    else if (state.mirrorSource === 'stale') mirrorNote = ' · 미러 저장본 ' + mirrorCacheAgeText(state.mirrorCacheAt) + ' (최신본 받는 중)';
    else if (state.mirrorSource === 'live') mirrorNote = ' · 미러 실시간';
  }
  $('statusLine').textContent = tab
    ? tab.name + ' · 총 ' + currentTiles().length + '개' +
      (state.query || state.grpFilter || state.seriesFilter ? ' · 검색 결과 ' + list.length + '개' : '') +
      ' · 표시 ' + show.length + '개' + mirrorNote
    : '';
}

/* ---------- 카테고리(그룹) 이름 변경·순서 변경 ---------- */
/* 그룹 순서는 탭 객체의 groupOrder(배열)에 저장하고 tabs.json에 함께 저장한다.
   (그룹 없음)은 저장된 그룹이 아니라서 이름 변경은 안 되고 순서 이동만 된다.
   의상 탭의 미러 그룹(costume-general)은 트렁크에서 오는 보기 전용이라 이름 변경·이동이 안 된다. */
function groupOrderOf(tabId) {
  var tab = tabById(tabId);
  if (tab && Array.isArray(tab.groupOrder) && tab.groupOrder.length) return tab.groupOrder.slice();
  var tiles = state.tiles[tabId] || [];
  var groups = [], seen = {};
  tiles.forEach(function (t) {
    var g = t.grp || '(그룹 없음)';
    if (!seen[g]) { seen[g] = 1; groups.push(g); }
  });
  return groups;
}
function saveGroupOrder(tabId, order) {
  var tab = tabById(tabId);
  if (tab) tab.groupOrder = order.slice();
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {}, groupOrder: {} };
  if (!state.overlay.groupOrder) state.overlay.groupOrder = {};
  state.overlay.groupOrder[String(tabId)] = order.slice();
  state.overlay.tabsMetaChanged = true;
  saveOverlay();
}
function renameGroup(oldName, newName) {
  var tabId = state.activeTabId;
  if (!newName || newName === oldName) return;
  if (oldName === '(그룹 없음)') { toast('그룹 없음은 이름을 바꿀 수 없어요'); return; }
  if (oldName === 'costume-general') { toast('트렁크 미러 그룹은 볼트에서 바꿀 수 없어요'); return; }
  var tiles = state.tiles[tabId] || [];
  var changed = false;
  tiles.forEach(function (t) {
    if ((t.grp || '') === oldName) { t.grp = newName; changed = true; }
  });
  if (!changed) { toast('해당 그룹의 타일이 없어요'); return; }
  var order = groupOrderOf(tabId);
  var idx = order.indexOf(oldName);
  if (idx >= 0) order[idx] = newName;
  saveGroupOrder(tabId, order);
  markTabChanged(tabId);
  renderChips(); renderGrid();
  toast('카테고리 이름을 바꿨어요');
}
function moveGroup(name, dir) {
  var tabId = state.activeTabId;
  var order = groupOrderOf(tabId);
  var idx = order.indexOf(name);
  if (idx < 0) return;
  var ni = idx + dir;
  if (ni < 0 || ni >= order.length) return;
  var tmp = order[idx]; order[idx] = order[ni]; order[ni] = tmp;
  saveGroupOrder(tabId, order);
  renderChips();
}
function renderChips() {
  var row = $('chipRow');
  row.innerHTML = '';
  var tiles = currentTiles();
  if (!tiles.length) return;
  // 그룹 칩 (최애 탭 포함 전 탭) — 저장된 groupOrder 순으로, 없으면 첫 등장 순
  var groups = [], counts = {};
  tiles.forEach(function (t) {
    var g = t.grp || '(그룹 없음)';
    if (!counts[g]) { counts[g] = 0; groups.push(g); }
    counts[g]++;
  });
  var order = groupOrderOf(state.activeTabId);
  groups.sort(function (a, b) {
    var ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia < 0) ia = 999; if (ib < 0) ib = 999;
    return ia - ib;
  });
  if (state.catEdit) {
    // 편집 모드: 칩마다 ◀ ▶ 이동 + ✎ 이름 변경 (그룹 없음·미러 그룹은 ✎ 없음)
    groups.forEach(function (g, i) {
      var wrap = document.createElement('span');
      wrap.className = 'chip-edit';
      var canRename = g !== '(그룹 없음)' && g !== 'costume-general';
      wrap.innerHTML = '<button type="button" class="chip-mini" data-mv="-1" title="앞으로"' + (i === 0 ? ' disabled' : '') + '>◀</button>' +
        '<span class="chip-name">' + esc(g) + '</span> <span class="chip-count">' + counts[g] + '</span>' +
        '<button type="button" class="chip-mini" data-mv="1" title="뒤로"' + (i === groups.length - 1 ? ' disabled' : '') + '>▶</button>' +
        (canRename ? '<button type="button" class="chip-mini" data-rn="1" title="이름 변경">✎</button>' : '');
      wrap.querySelectorAll('[data-mv]').forEach(function (b) {
        b.addEventListener('click', function () { moveGroup(g, Number(b.dataset.mv)); });
      });
      var rn = wrap.querySelector('[data-rn]');
      if (rn) rn.addEventListener('click', function () {
        var nn = window.prompt('카테고리 새 이름', g);
        if (nn == null) return;
        nn = nn.trim();
        if (!nn) { toast('이름을 입력해 주세요'); return; }
        renameGroup(g, nn);
      });
      row.appendChild(wrap);
    });
    var done = document.createElement('button');
    done.type = 'button'; done.className = 'btn btn-brass btn-sm chip-edit-done'; done.textContent = '완료';
    done.addEventListener('click', function () { state.catEdit = false; renderChips(); $('catEditBtn').textContent = '카테고리 편집'; });
    row.appendChild(done);
    return;
  }
  groups.forEach(function (g) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'chip';
    c.setAttribute('aria-pressed', String(state.grpFilter === g));
    c.innerHTML = esc(g) + ' <span class="chip-count">' + counts[g] + '</span>';
    c.addEventListener('click', function () {
      state.grpFilter = state.grpFilter === g ? '' : g;
      state.shown = PAGE; renderChips(); renderGrid();
    });
    row.appendChild(c);
  });
  // 시리즈 칩 — 캐릭터 탭(id 18)
  if (state.activeTabId === 18) {
    var chips = seriesChips(tiles);
    if (chips.length) {
      var sep = document.createElement('span');
      sep.className = 'chip-sep'; sep.textContent = '시리즈';
      row.appendChild(sep);
      chips.forEach(function (s) {
        var c = document.createElement('button');
        c.type = 'button'; c.className = 'chip';
        c.setAttribute('aria-pressed', String(state.seriesFilter === s.name));
        c.innerHTML = esc(s.name) + ' <span class="chip-count">' + s.count + '</span>';
        c.addEventListener('click', function () {
          state.seriesFilter = state.seriesFilter === s.name ? '' : s.name;
          state.shown = PAGE; renderChips(); renderGrid();
        });
        row.appendChild(c);
      });
    }
  }
}

function renderAll() { renderTabs(); renderChips(); renderGrid(); updateHeaderCounts(); updateTabInfo(); }

/* 헤더·푸터 개수 표시: '탭 {n}개 · 타일 {n}개' (프로토타입 헤더와 동일) */
function updateHeaderCounts() {
  var total = 0;
  state.tabs.forEach(function (t) { total += tileCountOf(t); });
  var text = state.tabs.length ? ('탭 ' + state.tabs.length + '개 · 타일 ' + total.toLocaleString('ko-KR') + '개') : '';
  $('headerCounts').textContent = text;
  applySearchPlaceholders();
  var fc = $('footerCounts');
  if (fc) fc.textContent = text;
}

/* 검색 안내 문구: 프로토타입과 같은 짧은 문구로 고정한다 (긴 문구는 사족).
   matchMedia 변경(회전·창 크기 변경)에도 따라간다. */
var _narrowMQ = (window.matchMedia) ? window.matchMedia('(max-width: 640px)') : null;
function applySearchPlaceholders() {
  $('globalSearch').placeholder = '전체 탭에서 검색';
  $('tabSearch').placeholder = '이름·태그 검색';
}

/* 탭 정보 행: '01번 탭 — {이름} · 타일 {n}개' (프로토타입과 동일) */
function updateTabInfo() {
  var tab = tabById(state.activeTabId);
  $('renameTabBtn').disabled = !tab;
  $('deleteTabBtn').disabled = !tab;
  if (!tab) {
    $('tabInfoText').textContent = '텅 빈 금고 — 탭을 추가해서 첫 타일을 넣어보세요.';
    return;
  }
  var idx = state.tabOrder.indexOf(tab.id);
  $('tabInfoText').textContent = String(idx + 1).padStart(2, '0') + '번 탭 — ' + tab.name + ' · 타일 ' + tileCountOf(tab) + '개';
  // 미러 새로고침 버튼은 의상 탭에서만 보인다
  var mr = $('mirrorRefreshBtn');
  if (mr) mr.style.display = (tab.id === MIRROR_TAB_ID) ? '' : 'none';
}

/* ---------- 탭 선택 ---------- */
function selectTab(tabId, focusSearch) {
  state.activeTabId = tabId;
  state.query = '';
  state.grpFilter = '';
  state.seriesFilter = '';
  state.shown = PAGE;
  state.catEdit = false; // 탭을 바꾸면 카테고리 편집 모드를 끈다
  var ce = $('catEditBtn'); if (ce) ce.textContent = '카테고리 편집';
  $('tabSearch').value = '';
  $('globalSearch').value = '';
  state.globalQuery = '';
  $('globalResults').classList.add('hidden');
  $('tabView').classList.remove('hidden');
  loadTabTiles(tabId).then(function () { renderAll(); });
  renderAll();
}

/* 탭 추가 (프로토타입의 탭 줄 + 버튼과 동일). 새 탭은 오버레이에 저장되고
   GitHub 저장 시 data/tiles-<id>.json(빈 배열)과 tabs.json으로 나간다. */
function addTab(name) {
  name = (name || '').trim();
  if (!name) return;
  var maxId = state.tabs.reduce(function (m, t) { return Math.max(m, t.id); }, 0);
  var id = maxId + 1;
  state.tabs.push({ id: id, name: name, tileCount: 0 });
  state.tabOrder.push(id);
  state.tiles[id] = [];
  state.loadedTabs[id] = true;
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {} };
  state.overlay.newTabs = state.overlay.newTabs || [];
  state.overlay.newTabs.push({ id: id, name: name });
  state.overlay.changedTabs[String(id)] = [];
  state.overlay.tabOrder = state.tabOrder.slice();
  saveOverlay();
  updateSaveBtn();
  selectTab(id, true);
  toast('탭을 추가했어요 (저장 대기 중)');
}

/* 탭 이름 변경 (프로토타입의 탭 정보 행과 동일). 이름은 tabs.json으로 저장된다. */
function renameTab(tabId) {
  var tab = tabById(tabId);
  if (!tab) return;
  var name = window.prompt('탭 이름 변경', tab.name);
  if (name == null) return;
  name = name.trim();
  if (!name || name === tab.name) return;
  tab.name = name;
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {} };
  state.overlay.tabsMetaChanged = true;
  state.overlay.tabOrder = state.tabOrder.slice();
  saveOverlay();
  updateSaveBtn();
  renderAll();
  toast('탭 이름을 바꿨어요 (저장 대기 중)');
}

/* 탭별 보기/더보기 전환 (탭 순서 편집 화면에서 탭 옆 버튼으로 바꾼다).
   더보기 소속은 tabs.json의 more 플래그로 저장되고, 저장 전에는 오버레이의
   moreTabIds로 스테이징된다. GitHub 저장 시 tabs.json에 함께 나간다. */
function toggleTabMore(tabId) {
  var tab = tabById(tabId);
  if (!tab) return;
  tab.more = !tab.more;
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {} };
  state.overlay.moreTabIds = moreTabList().map(function (t) { return t.id; });
  state.overlay.tabsMetaChanged = true;
  saveOverlay();
  updateSaveBtn();
  renderTabs();
  toast('“' + tab.name + '”을(를) ' + (tab.more ? '더보기로 보냈어요' : '보기에 남겼어요') + ' (저장 대기 중)');
}

/* 탭 삭제 (프로토타입의 탭 정보 행과 동일).
   오버레이에서만 만든 탭이면 저장소 파일이 없으니 삭제 항목 없이 버리고,
   깃헙에 있는 탭이면 data/tiles-<id>.json 삭제 항목을 남긴다 (청크 탭은 두 청크 모두). */
function deleteTab(tabId) {
  var tab = tabById(tabId);
  if (!tab) return;
  var count = tileCountOf(tab);
  if (!confirm('“' + tab.name + '” 탭을 삭제할까요? 타일 ' + count + '개가 함께 사라져요.\n깃헙에 저장해야 완전히 반영됩니다.')) return;
  if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {} };
  var ni = (state.overlay.newTabs || []).findIndex(function (nt) { return nt.id === tabId; });
  if (ni !== -1) {
    state.overlay.newTabs.splice(ni, 1);
    delete state.overlay.changedTabs[String(tabId)];
  } else {
    state.overlay.deletedTabs = state.overlay.deletedTabs || [];
    if (state.overlay.deletedTabs.indexOf(tabId) === -1) state.overlay.deletedTabs.push(tabId);
    delete state.overlay.changedTabs[String(tabId)];
  }
  state.tabs = state.tabs.filter(function (t) { return t.id !== tabId; });
  state.tabOrder = state.tabOrder.filter(function (id) { return id !== tabId; });
  delete state.tiles[tabId];
  delete state.loadedTabs[tabId];
  state.overlay.tabOrder = state.tabOrder.slice();
  state.overlay.tabsMetaChanged = true;
  saveOverlay();
  if (state.activeTabId === tabId) state.activeTabId = state.tabOrder[0] != null ? state.tabOrder[0] : null;
  state.query = ''; state.grpFilter = ''; state.seriesFilter = ''; state.shown = PAGE;
  $('tabSearch').value = '';
  updateSaveBtn();
  renderAll();
  toast('탭을 삭제했어요 (저장 대기 중)');
}

/* ---------- 전체 검색 ---------- */
var globalCache = new Map();
function runGlobalSearch() {
  var q = state.globalQuery.trim();
  if (!q) {
    $('globalResults').classList.add('hidden');
    $('tabView').classList.remove('hidden');
    return;
  }
  var key = q.toLowerCase();
  if (globalCache.has(key)) {
    state.globalResults = globalCache.get(key);
    state.globalShown = PAGE;
    renderGlobal();
    return;
  }
  var prepared = prepareQuery(q);
  var results = [];
  state.tabs.forEach(function (tab) {
    // 의상 탭은 미러 타일도 전체 검색에 포함한다
    var list = (state.tiles[tab.id] || []);
    if (tab.id === MIRROR_TAB_ID) list = list.concat(state.trunkTiles || []);
    list.forEach(function (t) {
      if (tileMatchesPrepared(t, prepared)) results.push({ tile: t, tab: tab, score: scoreTile(t, q) });
    });
  });
  results.sort(function (a, b) { return b.score - a.score; });
  if (globalCache.size > 20) globalCache.delete(globalCache.keys().next().value);
  globalCache.set(key, results);
  state.globalResults = results;
  state.globalShown = PAGE;
  renderGlobal();
}
function renderGlobal() {
  var q = state.globalQuery.trim();
  $('tabView').classList.add('hidden');
  $('globalResults').classList.remove('hidden');
  var loadedCount = state.tabs.filter(function (t) { return state.loadedTabs[t.id]; }).length;
  $('globalTitle').textContent = '전체 검색: “' + q + '” — ' + state.globalResults.length + '개' +
    (loadedCount < state.tabs.length ? ' (아직 ' + loadedCount + '/' + state.tabs.length + '개 탭만 검색됨)' : '');
  var show = state.globalResults.slice(0, state.globalShown);
  $('globalGrid').innerHTML = show.map(function (r) {
    return tileHtml(r.tile);
  }).join('');
  wireTiles($('globalGrid'), function (tabId, id) { return findTile(tabId, id); });
  var remain = state.globalResults.length - state.globalShown;
  $('globalMoreBtn').style.display = remain > 0 ? '' : 'none';
  $('globalMoreBtn').textContent = remain > 0 ? ('더 보기 · ' + remain + '개 남음') : '더 보기';
}
/* 전체 검색 화면이 떠 있으면 검색 캐시를 비우고 다시 검색해 반영한다
   (검색 결과에서 수정·삭제했을 때 결과가 바로 바뀌게) */
function refreshGlobalIfVisible() {
  globalCache.clear();
  if (!$('globalResults').classList.contains('hidden')) runGlobalSearch();
}

/* ---------- 상세 모달 ---------- */
/* 상세 보기: w_800 변환 */
/* 상세 모달 썸네일: 썸네일이 없으면 이미지 영역 자체가 없다 (프로토타입과 동일).
   교착 주의: img에 hidden(display:none)을 건 채로 src를 걸고 onload를 기다리면,
   렌더링되지 않은 img는 로딩이 시작되지 않아 onload가 오지 않고 영원히 안 보인다
   (이전 eager 수정이 라이브에서 안 먹힌 원인).
   그래서 (1) 보이는 img는 즉시 hidden을 벗겨 렌더링되게 하고 src를 걸고,
   (2) detached Image로도 미리 로딩해 어느 경로로든 뜨게 한다.
   둘 중 어느 쪽이 먼저 와도 이미지가 보인다. 실패하면 영역을 숨긴다. */
function setThumbInto(imgEl, wrapEl, tile) {
  var imgData = tile.imgData || '';
  var key = tile.thumb || '';
  if (!imgData && !key) { wrapEl.classList.add('hidden'); return; }
  wrapEl.classList.remove('hidden');
  var url = imgData || cloudinaryUrl(key, 800);
  imgEl.onerror = function () { wrapEl.classList.add('hidden'); };
  imgEl.classList.remove('hidden');
  imgEl.src = url;
  var pre = new Image();
  pre.onload = function () {
    // 보이는 img가 아직 빈 상태면(이전 로딩 실패 등) src를 다시 걸어 재시도한다.
    if (!imgEl.naturalWidth) { imgEl.removeAttribute('src'); imgEl.src = url; }
    imgEl.classList.remove('hidden');
  };
  pre.onerror = function () { wrapEl.classList.add('hidden'); };
  pre.src = url;
}
function openDetail(tile) {
  state.detailTile = tile;
  // 미러 타일은 상세에서도 수정·삭제를 안 보여준다
  $('editTileBtn').style.display = tile.mirror ? 'none' : '';
  $('deleteTileBtn').style.display = tile.mirror ? 'none' : '';
  $('detailName').textContent = tile.name || '';
  $('favDetailBtn').textContent = isFav(tile.tabId, tile.id) ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기';
  $('detailGrp').textContent = tile.grp || '—';
  $('detailSeries').textContent = deriveSeries(tile) || tile.series || '—';
  $('detailKeyword').textContent = tile.keyword || '—';
  $('detailDesc').textContent = tile.description || '—';
  $('detailPost').textContent = tile.postCount ? tile.postCount.toLocaleString() + '개' : '—';
  $('detailPrompt').value = tile.prompt || '';
  var hasUc = !!(tile.uc && tile.uc.trim());
  $('copyUcBtn').classList.toggle('hidden', !hasUc);
  $('detailUc').classList.toggle('hidden', !hasUc);
  $('detailUcLabel').classList.toggle('hidden', !hasUc);
  $('detailUc').value = tile.uc || '';
  setThumbInto($('detailThumb'), $('detailThumbWrap'), tile);
  openModal('detailModal');
}
function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) { $(id).classList.add('hidden'); }
function copyText(text, msg) {
  function done() { toast(msg || '복사했어요'); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
  } else { fallbackCopy(text); done(); }
}
function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}

/* ---------- 편집 ---------- */
function openEdit(tile) {
  if (tile && tile.mirror) { toast('트렁크에서 가져온 타일은 트렁크에서 수정해요'); return; }
  state.editing = tile ? { tabId: tile.tabId, id: tile.id } : { tabId: state.activeTabId, id: null };
  state.pendingThumb = null;
  $('editTitle').textContent = tile ? '타일 수정' : '타일 추가';
  $('fName').value = tile ? tile.name || '' : '';
  $('fGrp').value = tile ? tile.grp || '' : '';
  $('fPrompt').value = tile ? tile.prompt || '' : '';
  $('fUc').value = tile ? tile.uc || '' : '';
  $('fThumbFile').value = '';
  $('thumbInfo').textContent = tile && tile.thumb ? '현재 썸네일: vault/' + tile.thumb + ' (Cloudinary, 새 파일을 고르면 교체됩니다)' : '';
  $('thumbPreview').classList.add('hidden');
  $('thumbPreview').src = '';
  $('thumbRetryBtn').classList.add('hidden');
  openModal('editModal');
  closeModal('detailModal');
}
function saveEdit(e) {
  e.preventDefault();
  var name = $('fName').value.trim();
  var prompt = $('fPrompt').value.trim();
  if (!name || !prompt) { toast('이름과 프롬프트는 필수예요'); return; }
  var tabId = state.editing.tabId;
  var tiles = state.tiles[tabId] || [];
  var tile;
  if (state.editing.id != null) {
    tile = tiles.find(function (x) { return x.id === state.editing.id; });
    if (!tile) { toast('타일을 찾지 못했어요'); return; }
  } else {
    var maxId = tiles.reduce(function (m, x) { return Math.max(m, x.id || 0); }, 0);
    tile = { id: maxId + 1, tabId: tabId, postCount: 0, thumb: '' };
    tiles.push(tile);
  }
  tile.name = name;
  tile.grp = $('fGrp').value.trim();
  tile.prompt = prompt;
  tile.uc = $('fUc').value.trim();
  // 설명·키워드·시리즈는 모달에서 빼되, 타일 데이터의 기존 값은 그대로 둔다
  // (상세 표시·검색용으로 계속 쓰인다 — 여기서 덮어쓰지 않는다)
  if (state.pendingThumb) {
    if (!state.pendingThumb.uploaded) {
      toast('썸네일 Cloudinary 업로드가 아직 안 됐어요. “업로드 다시 시도”를 눌러요.');
      return;
    }
    tile.thumb = state.pendingThumb.key;
  }
  markTabChanged(tabId);
  saveOverlay();
  closeModal('editModal');
  renderChips(); renderGrid(); renderTabs();
  refreshGlobalIfVisible();
  toast(state.editing.id != null ? '수정했어요 (저장 대기 중)' : '추가했어요 (저장 대기 중)');
}
function deleteTile(tile) {
  tile = tile || state.detailTile;
  if (!tile) return;
  if (tile.mirror) { toast('트렁크에서 가져온 타일은 여기서 삭제할 수 없어요'); return; }
  if (!confirm('“' + tile.name + '” 타일을 삭제할까요?\n이미지는 Cloudinary에 남아 있습니다. 지우려면 Cloudinary 대시보드에서 직접 정리해야 해요.')) return;
  var tiles = state.tiles[tile.tabId] || [];
  var idx = tiles.findIndex(function (x) { return x.id === tile.id; });
  if (idx !== -1) tiles.splice(idx, 1);
  if (state.detailTile && state.detailTile.id === tile.id) state.detailTile = null;
  markTabChanged(tile.tabId);
  closeModal('detailModal');
  renderChips(); renderGrid(); renderTabs();
  refreshGlobalIfVisible();
  toast('삭제했어요 (저장 대기 중)');
}

/* ---------- 썸네일 처리 (IMAGE_SPEC.md 규격) ---------- */
function canvasToBlob(canvas, mime, q) {
  return new Promise(function (res) {
    canvas.toBlob(function (b) { res(b); }, mime, q);
  });
}
function blobToDataUrl(blob) {
  return new Promise(function (res, rej) {
    var r = new FileReader();
    r.onload = function () { res(r.result); };
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}
/* ---------- 썸네일 처리 (IMAGE_SPEC.md 규격 — Don 확정) ----------
   타일 썸네일: 384×384 JPEG 품질 85, 메타데이터 제거 (실측 21,699~32,307바이트/장)
   저장은 Cloudinary(public_id vault/<키>). 목록 표시는 w_400, 상세는 w_800,
   라이트박스는 w_1600 변환을 쓴다. 로컬 vault/thumbs/는 쓰지 않는다.
   원본은 절대 저장·업로드하지 않음. 캔버스 출력에는 EXIF 등 메타데이터가 들어가지 않음.
   저장 전 바이트 크기 + SHA-256을 검증한 뒤 업로드한다. */
function sha256Hex(blob) {
  if (!window.crypto || !crypto.subtle || !blob.arrayBuffer) return Promise.resolve('');
  return blob.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf); })
    .then(function (hash) {
      return Array.from(new Uint8Array(hash)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }).catch(function () { return ''; });
}
function makeThumbEntry(key, blob) {
  return blobToDataUrl(blob).then(function (dataUrl) {
    return sha256Hex(blob).then(function (sha) {
      return { key: key, dataUrl: dataUrl, size: blob.size, sha256: sha };
    });
  });
}
function verifyThumbEntry(entry) {
  var blob = dataUrlToBlob(entry.dataUrl);
  if (blob.size !== entry.size) return Promise.reject(new Error('썸네일 바이트 크기 검증 실패 (' + entry.key + ')'));
  if (!entry.sha256) return Promise.resolve(); // SHA-256 미지원 환경(비보안 컨텍스트)에서는 크기 검증만
  return sha256Hex(blob).then(function (sha) {
    if (sha !== entry.sha256) throw new Error('썸네일 SHA-256 검증 실패 (' + entry.key + ')');
  });
}
function processThumb(file, key) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      URL.revokeObjectURL(url);
      var size = Math.min(img.naturalWidth, img.naturalHeight);
      if (!size) { reject(new Error('이미지를 읽지 못했어요')); return; }
      var sx = (img.naturalWidth - size) / 2, sy = (img.naturalHeight - size) / 2;
      var canvas = document.createElement('canvas');
      canvas.width = 384; canvas.height = 384;
      canvas.getContext('2d').drawImage(img, sx, sy, size, size, 0, 0, 384, 384);
      canvasToBlob(canvas, 'image/jpeg', 0.85).then(function (blob) {
        if (!blob) throw new Error('JPEG 인코딩에 실패했어요');
        return makeThumbEntry(key, blob);
      }).then(function (entry) {
        // 바이트 크기 + SHA-256 검증: 스테이징할 바이트가 처리한 바이트와 같은지 재확인
        return verifyThumbEntry(entry).then(function () {
          resolve({ key: key, blob: dataUrlToBlob(entry.dataUrl), dataUrl: entry.dataUrl,
            size: entry.size, sha256: entry.sha256, uploaded: false, secureUrl: '',
            note: '384×384 JPEG q85 · ' + (entry.size / 1024).toFixed(1) + 'KB' +
              (entry.sha256 ? ' · SHA-256 ' + entry.sha256.slice(0, 12) + '…' : ' · SHA-256 미지원 환경') });
        });
      }).catch(reject);
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('이미지 파일을 읽지 못했어요')); };
    img.src = url;
  });
}
/* Cloudinary Unsigned 업로드 (도시 방식과 동일). 원본이 아닌 처리본(384 q85)만 올린다.
   public_id: vault/<키>. 반환된 secure_url의 public_id를 타일 thumb 키로 저장한다. */
function uploadToCloudinary(entry) {
  var fd = new FormData();
  fd.append('file', entry.blob, entry.key + '.jpg');
  fd.append('upload_preset', UPLOAD_PRESET);
  fd.append('public_id', 'vault/' + entry.key);
  return fetch('https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/image/upload', { method: 'POST', body: fd })
    .then(function (r) {
      if (!r.ok) return r.json().then(function (j) {
        throw new Error('Cloudinary 업로드 실패: HTTP ' + r.status + ' ' + ((j && j.error && j.error.message) || ''));
      }).catch(function (e) {
        if (e && e.message && e.message.indexOf('Cloudinary 업로드 실패') === 0) throw e;
        throw new Error('Cloudinary 업로드 실패: HTTP ' + r.status);
      });
      return r.json();
    }).then(function (j) {
      if (!j.secure_url || !j.public_id) throw new Error('Cloudinary 응답에 secure_url이 없어요');
      return j;
    });
}

/* ---------- GitHub 저장 ---------- */
function b64encodeUtf8(s) {
  var bytes = new TextEncoder().encode(s), bin = '';
  var CHUNK = 8192;
  for (var i = 0; i < bytes.length; i += CHUNK) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  return btoa(bin);
}
function downloadFile(name, content, mime) {
  var blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'application/octet-stream' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function dataUrlToBlob(dataUrl) {
  var parts = dataUrl.split(','), mime = parts[0].match(/:(.*?);/)[1];
  var bin = atob(parts[1]), len = bin.length, arr = new Uint8Array(len);
  for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
function changedFiles() {
  var files = [];
  var o = state.overlay;
  if (!o) return files;
  Object.keys(o.changedTabs || {}).forEach(function (tabId) {
    var arr = o.changedTabs[tabId];
    var chunks = TILE_CHUNKS[tabId];
    if (chunks) {
      // 청크 탭은 쪼개서 저장한다 (로더의 경계와 동일: 앞쪽 절반).
      var half = Math.ceil(arr.length / 2);
      files.push({ path: 'vault/data/tiles-18a.json', content: JSON.stringify(arr.slice(0, half)), label: 'tiles-18a.json' });
      files.push({ path: 'vault/data/tiles-18b.json', content: JSON.stringify(arr.slice(half)), label: 'tiles-18b.json' });
    } else {
      files.push({ path: 'vault/data/tiles-' + tabId + '.json', content: JSON.stringify(arr), label: 'tiles-' + tabId + '.json' });
    }
  });
  // 삭제된 탭: JSON 파일 삭제 항목 (청크 탭은 두 청크 모두)
  (o.deletedTabs || []).forEach(function (tabId) {
    var chunks = TILE_CHUNKS[tabId];
    if (chunks) {
      files.push({ path: 'vault/data/tiles-18a.json', delete: true, label: 'tiles-18a.json (삭제)' });
      files.push({ path: 'vault/data/tiles-18b.json', delete: true, label: 'tiles-18b.json (삭제)' });
    } else {
      files.push({ path: 'vault/data/tiles-' + tabId + '.json', delete: true, label: 'tiles-' + tabId + '.json (삭제)' });
    }
  });
  // tabs.json은 변경이 있을 때마다 dataVersion+1과 함께 커밋한다.
  // (타일만 바꿔도 버전을 올려야 다른 기기의 낡은 오버레이가 버려진다.
  //  순서 변경·이름 변경·탭 삭제만 한 경우에도 tabs.json은 나가야 한다.)
  var hasMeta = !!(o.tabOrder || (o.newTabs && o.newTabs.length) || o.tabsMetaChanged || (o.deletedTabs && o.deletedTabs.length) || (o.groupOrder && Object.keys(o.groupOrder).length));
  if (files.length || hasMeta) {
    var order = o.tabOrder || state.tabOrder;
    var tabs = order.map(function (id) { return tabById(id); }).filter(Boolean)
      .map(function (t) {
        var entry = { id: t.id, name: t.name, tileCount: (state.tiles[t.id] || []).length || t.tileCount };
        if (t.more) entry.more = true;
        if (Array.isArray(t.groupOrder) && t.groupOrder.length) entry.groupOrder = t.groupOrder;
        return entry;
      });
    files.push({ path: 'vault/data/tabs.json', content: JSON.stringify({ dataVersion: state.dataVersion + 1, tabs: tabs }), label: 'tabs.json' });
  }
  // 썸네일은 Cloudinary에 있으므로 GitHub 커밋 대상이 아니다 (JSON만 저장).
  return files;
}
function githubPutFile(pat, file) {
  var url = 'https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + file.path;
  var headers = { 'Authorization': 'Bearer ' + pat, 'Accept': 'application/vnd.github+json' };
  return fetch(url + '?ref=' + BRANCH, { headers: headers }).then(function (r) {
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('SHA 조회 실패: HTTP ' + r.status);
    return r.json();
  }).then(function (meta) {
    var body = {
      message: 'Vault: ' + file.label + ' 업데이트',
      content: file.blob ? '' : b64encodeUtf8(file.content),
      branch: BRANCH
    };
    if (file.blob) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { body.content = String(fr.result).split(',')[1]; res(); };
        fr.onerror = rej;
        fr.readAsDataURL(file.blob);
      }).then(function () { return put(); });
    }
    return put();
    function put() {
      if (meta && meta.sha) body.sha = meta.sha;
      return fetch(url, { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, headers), body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) return r.json().then(function (j) { throw new Error('HTTP ' + r.status + ': ' + (j.message || '')); }); return r.json(); });
    }
  });
}
function githubDeleteFile(pat, file) {
  var url = 'https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + file.path;
  var headers = { 'Authorization': 'Bearer ' + pat, 'Accept': 'application/vnd.github+json' };
  return fetch(url + '?ref=' + BRANCH, { headers: headers }).then(function (r) {
    if (r.status === 404) return null; // 이미 없음
    if (!r.ok) throw new Error('SHA 조회 실패: HTTP ' + r.status);
    return r.json();
  }).then(function (meta) {
    if (!meta) return null;
    return fetch(url, {
      method: 'DELETE',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
      body: JSON.stringify({ message: 'Vault: ' + file.label + ' 삭제', sha: meta.sha, branch: BRANCH })
    }).then(function (r) {
      if (!r.ok) return r.json().then(function (j) { throw new Error('HTTP ' + r.status + ': ' + (j.message || '')); });
      return r.json();
    });
  });
}
function doSave() {
  var files = changedFiles();
  if (!files.length) { toast('저장할 변경이 없어요'); return; }
  var pat = localStorage.getItem(PAT_KEY) || '';
  var body = $('saveBody');
  var dels = files.filter(function (f) { return f.delete; });
  var ups = files.filter(function (f) { return !f.delete; });
  if (!pat) {
    ups.forEach(function (f) {
      downloadFile(f.label, f.content, 'application/json');
    });
    if (dels.length) {
      downloadFile('vault-삭제할-파일.txt',
        '다음 파일을 깃헙 저장소에서 삭제해 주세요:\n' + dels.map(function (f) { return f.path; }).join('\n') + '\n',
        'text/plain');
    }
    body.innerHTML = '<p>바뀐 파일 ' + files.length + '개를 다운로드로 내보냈어요.</p>' +
      '<ul class="save-list">' + files.map(function (f) { return '<li>' + esc(f.path) + (f.delete ? ' (삭제)' : '') + '</li>'; }).join('') + '</ul>' +
      '<p>받은 파일을 아냐에게 주면 깃헙에 올려둘게요. (오버레이는 그대로 두었어요 — 깃헙 반영이 확인되면 비워집니다.)</p>';
    openModal('saveModal');
    return;
  }
  body.innerHTML = '<p>GitHub에 커밋하는 중… (' + files.length + '개 파일)</p>';
  openModal('saveModal');
  var chain = Promise.resolve();
  var done = [];
  files.forEach(function (f) {
    chain = chain.then(function () { return f.delete ? githubDeleteFile(pat, f) : githubPutFile(pat, f); }).then(function () { done.push(f.label); });
  });
  chain.then(function () {
    state.dataVersion = state.dataVersion + 1;
    state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {} };
    saveOverlay();
    updateSaveBtn();
    body.innerHTML = '<p>저장했어요. 커밋된 파일:</p><ul class="save-list">' +
      done.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
      '<p>dataVersion이 ' + state.dataVersion + '로 갱신됐어요.</p>';
    renderTabs();
  }).catch(function (err) {
    body.innerHTML = '<p>저장에 실패했어요. 오버레이는 그대로 두었으니 다시 시도할 수 있어요.</p>' +
      '<p>오류: ' + esc(err.message || err) + '</p>';
  });
}

/* ---------- 탭 순서 드래그 (마우스·터치, Pointer Events) ---------- */
function setupReorder() {
  var strip = $('tabStrip');
  var drag = null;
  strip.addEventListener('pointerdown', function (e) {
    if (!state.reorderMode) return;
    var tabEl = e.target.closest('.tab');
    if (!tabEl) return;
    drag = { el: tabEl, id: Number(tabEl.dataset.tabId), startX: e.clientX, startY: e.clientY, active: false };
    tabEl.setPointerCapture(e.pointerId);
  });
  strip.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (!drag.active && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      drag.active = true; state._dragged = true;
      drag.el.classList.add('drag-src');
      strip.classList.add('dragging');
    }
    if (!drag.active) return;
    // 끝 자동 스크롤
    var rect = strip.getBoundingClientRect();
    if (e.clientX < rect.left + 48) strip.scrollLeft -= 14;
    else if (e.clientX > rect.right - 48) strip.scrollLeft += 14;
    // 드롭 위치 표시
    strip.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('drop-before', 'drop-after'); });
    var over = document.elementFromPoint(e.clientX, e.clientY);
    var target = over && over.closest ? over.closest('.tab') : null;
    if (target && target !== drag.el) {
      var r = target.getBoundingClientRect();
      target.classList.add(e.clientX < r.left + r.width / 2 ? 'drop-before' : 'drop-after');
      drag.targetId = Number(target.dataset.tabId);
      drag.before = e.clientX < r.left + r.width / 2;
    } else { drag.targetId = null; }
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag; drag = null;
    strip.classList.remove('dragging');
    d.el.classList.remove('drag-src');
    strip.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('drop-before', 'drop-after'); });
    if (d.active && d.targetId != null && d.targetId !== d.id) {
      var order = state.tabOrder.slice();
      order.splice(order.indexOf(d.id), 1);
      var at = order.indexOf(d.targetId);
      order.splice(d.before ? at : at + 1, 0, d.id);
      state.tabOrder = order;
      if (!state.overlay) state.overlay = { baseVersion: state.dataVersion, changedTabs: {}, tabOrder: null, thumbs: {} };
      state.overlay.tabOrder = order.slice();
      saveOverlay();
      updateSaveBtn();
      renderTabs();
      toast('탭 순서를 바꿨어요 (저장 대기 중)');
    }
    setTimeout(function () { state._dragged = false; }, 50);
  }
  strip.addEventListener('pointerup', endDrag);
  strip.addEventListener('pointercancel', endDrag);
}

/* ---------- 테마 ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  $('themeBtn').textContent = theme === 'dark' ? '☀ 라이트' : '☾ 다크';
}

/* ---------- 타일 크기 ---------- */
/* 설정에서 변경. 작게/보통/크게 → 격자 열 수와 타일 안 글자 크기.
   html data-tilesize로 CSS만 바꾸므로 탭 격자·전체 검색 격자 모두에 바로 적용되고,
   localStorage에 저장돼 다시 열어도 유지된다. */
function applyTileSize(size) {
  if (size !== 'small' && size !== 'medium' && size !== 'large') size = 'small';
  document.documentElement.setAttribute('data-tilesize', size);
  try { localStorage.setItem(TILESIZE_KEY, size); } catch (e) {}
  ['small', 'medium', 'large'].forEach(function (s) {
    var b = $('size' + s.charAt(0).toUpperCase() + s.slice(1) + 'Btn');
    if (b) b.setAttribute('aria-pressed', String(s === size));
  });
}
/* 탭 줄 고정 위치: 헤더 높이를 재서 sticky top으로 쓴다 (헤더는 줄바꿈으로 높이가 바뀐다). */
function updateTabbarTop() {
  var h = document.querySelector('.topbar');
  if (h) document.documentElement.style.setProperty('--tabbar-top', h.offsetHeight + 'px');
}

/* ---------- 초기화 ---------- */
function init() {
  addTabBtnEl = $('addTabBtn');
  loadFavs(); // 즐겨찾기 리모콘 — 타일 그리기 전에 불러둔다
  renderFavRemote();
  applyFavRemotePrefs(); // 리모콘 펼침/위치(왼쪽·오른쪽) 저장값 적용 (기본: 펼침·오른쪽)
  initGuide(); // 구도·앵글 안내 패널 (접이식, 탭 데이터와 무관하게 바로 초기화)
  var theme = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(theme === 'light' ? 'light' : 'dark');
  try { applyTileSize(localStorage.getItem(TILESIZE_KEY) || 'small'); } catch (e) { applyTileSize('small'); }
  updateTabbarTop();
  window.addEventListener('resize', updateTabbarTop);
  window.addEventListener('load', updateTabbarTop);
  setTimeout(updateTabbarTop, 600);
  /* 헤더 높이가 바뀌면(폰트 로드·상태 문구 변경·저장 버튼 표시 등) 탭 줄 고정 위치도 다시 잰다.
     안 그러면 헤더와 탭 줄 사이에 틈이 생겨 스크롤되는 타일이 그 틈으로 비쳐 보일 수 있다. */
  if ('ResizeObserver' in window) {
    try { new ResizeObserver(updateTabbarTop).observe(document.querySelector('.topbar')); } catch (e) {}
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateTabbarTop);
  if (_narrowMQ && _narrowMQ.addEventListener) _narrowMQ.addEventListener('change', applySearchPlaceholders);
  applySearchPlaceholders();
  $('statusLine').textContent = '금고 여는 중…';

  $('themeBtn').addEventListener('click', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
  ['small', 'medium', 'large'].forEach(function (s) {
    var b = $('size' + s.charAt(0).toUpperCase() + s.slice(1) + 'Btn');
    if (b) b.addEventListener('click', function () {
      applyTileSize(s);
      toast(s === 'small' ? '타일을 작게 바꿨어요' : s === 'large' ? '타일을 크게 바꿨어요' : '타일을 보통 크기로 바꿨어요');
    });
  });
  $('settingsBtn').addEventListener('click', function () {
    $('patState').textContent = localStorage.getItem(PAT_KEY) ? '토큰이 저장되어 있어요.' : '토큰이 아직 없어요. PAT가 없으면 다운로드로 내보내기가 됩니다.';
    openModal('settingsModal');
  });
  $('patSaveBtn').addEventListener('click', function () {
    var v = $('patInput').value.trim();
    if (!v) { $('patState').textContent = '토큰을 입력해 주세요.'; return; }
    localStorage.setItem(PAT_KEY, v);
    $('patInput').value = '';
    $('patState').textContent = '토큰을 저장했어요. (이 브라우저에만 저장됩니다)';
  });
  $('patClearBtn').addEventListener('click', function () {
    localStorage.removeItem(PAT_KEY);
    $('patState').textContent = '토큰을 지웠어요.';
  });
  $('discardOverlayBtn').addEventListener('click', function () {
    if (!confirm('스테이징된 변경(오버레이)을 모두 버릴까요? 깃헙에 아직 안 올라간 편집이 사라져요.')) return;
    localStorage.removeItem(OVERLAY_KEY);
    location.reload();
  });
  $('saveBtn').addEventListener('click', doSave);
  $('moreBtn').addEventListener('click', function () {
    var m = $('moreMenu');
    var open = m.classList.toggle('hidden');
    $('moreBtn').setAttribute('aria-expanded', String(!open));
  });
  document.addEventListener('click', function (e) {
    if (!$('moreMenu').classList.contains('hidden') && !e.target.closest('.tabbar')) {
      $('moreMenu').classList.add('hidden');
      $('moreBtn').setAttribute('aria-expanded', 'false');
    }
  });
  $('reorderBtn').addEventListener('click', function () {
    state.reorderMode = !state.reorderMode;
    $('reorderBtn').setAttribute('aria-pressed', String(state.reorderMode));
    $('tabStrip').classList.toggle('reorder-on', state.reorderMode);
    $('reorderBtn').textContent = state.reorderMode ? '✓ 순서 변경 중…' : '↕ 탭 순서';
    // 순서 변경 모드 진입/종료 시 탭 줄을 다시 그려야 토글 버튼이 생긴다.
    // (이전에는 renderTabs() 호출이 없어서 모드만 바뀌고 버튼이 DOM에 안 생겼음 — 2026-12-06 화면 확인에서 토글 없음으로 확인됨)
    renderTabs();
    if (state.reorderMode) toast('탭을 드래그해서 순서를 바꿔요. 탭 옆 보기/더보기 버튼으로 레일 표시도 바꿀 수 있어요.');
  });
  setupReorder();

  var debounce;
  $('tabSearch').addEventListener('input', function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      state.query = $('tabSearch').value;
      state.shown = PAGE;
      renderGrid();
    }, 150);
  });
  $('globalSearch').addEventListener('input', function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      state.globalQuery = $('globalSearch').value;
      if (!state.globalQuery.trim()) {
        $('globalResults').classList.add('hidden');
        $('tabView').classList.remove('hidden');
        return;
      }
      runGlobalSearch();
    }, 200);
  });
  $('tabMoreBtn').addEventListener('click', function () { state.shown += PAGE; renderGrid(); });
  $('globalMoreBtn').addEventListener('click', function () { state.globalShown += PAGE; renderGlobal(); });
  $('addTileBtn').addEventListener('click', function () { openEdit(null); });
  $('catEditBtn').addEventListener('click', function () {
    state.catEdit = !state.catEdit;
    $('catEditBtn').textContent = state.catEdit ? '편집 중…' : '카테고리 편집';
    renderChips();
  });
  $('addTabBtn').addEventListener('click', function () {
    var name = window.prompt('새 탭 이름');
    if (name) addTab(name);
  });
  $('renameTabBtn').addEventListener('click', function () { if (state.activeTabId != null) renameTab(state.activeTabId); });
  $('deleteTabBtn').addEventListener('click', function () { if (state.activeTabId != null) deleteTab(state.activeTabId); });
  $('mirrorRefreshBtn').addEventListener('click', refreshTrunkMirror);
  $('copyPromptBtn').addEventListener('click', function () { copyText($('detailPrompt').value, '프롬프트를 복사했어요'); });
  $('copyUcBtn').addEventListener('click', function () { copyText($('detailUc').value, '네거티브를 복사했어요'); });
  $('editTileBtn').addEventListener('click', function () { if (state.detailTile) openEdit(state.detailTile); });
  $('favDetailBtn').addEventListener('click', function () { if (state.detailTile) toggleFav(state.detailTile); });
  $('favRemoteToggle').addEventListener('click', function () { setFavRemoteOpen(true); renderFavRemote(); });
  $('favRemoteFold').addEventListener('click', function () { setFavRemoteOpen(false); });
  $('favRemoteSide').addEventListener('click', function () {
    var isLeft = $('favRemote').classList.contains('left');
    setFavRemoteSide(isLeft ? 'right' : 'left');
  });
  $('deleteTileBtn').addEventListener('click', deleteTile);
  $('editForm').addEventListener('submit', saveEdit);
  function tryCloudinaryUpload() {
    var entry = state.pendingThumb;
    if (!entry || entry.uploaded) return;
    $('thumbInfo').textContent = 'Cloudinary에 업로드 중… (vault/' + entry.key + ')';
    $('thumbRetryBtn').classList.add('hidden');
    uploadToCloudinary(entry).then(function (j) {
      entry.uploaded = true;
      entry.secureUrl = j.secure_url;
      $('thumbInfo').textContent = 'Cloudinary에 올렸어요: ' + j.public_id + ' · ' + entry.note + ' (원본은 올리지 않았어요)';
      $('thumbPreview').src = cloudinaryUrl(entry.key, 400);
      $('thumbPreview').classList.remove('hidden');
    }).catch(function (err) {
      $('thumbInfo').textContent = 'Cloudinary 업로드 실패: ' + err.message + ' — “업로드 다시 시도”를 눌러요.';
      $('thumbRetryBtn').classList.remove('hidden');
    });
  }
  $('thumbRetryBtn').addEventListener('click', tryCloudinaryUpload);
  $('fThumbFile').addEventListener('change', function () {
    var file = $('fThumbFile').files[0];
    if (!file) return;
    var tileId = state.editing && state.editing.id != null ? state.editing.id : 'new-' + Date.now();
    /* 수동 업로드는 고유 키를 쓴다. Cloudinary Unsigned 프리셋은 같은 public_id를
       덮어쓰지 않고 성공처럼 응답만 해서, 자동 생성 썸네일과 같은 키를 쓰면 옛 이미지가
       그대로 남는다. 타임스탬프를 붙여 충돌을 피한다. */
    var key = 'thumb-' + state.activeTabId + '-' + tileId + '-m' + Date.now();
    $('thumbInfo').textContent = '처리 중… (384×384 JPEG q85로 줄이는 중)';
    $('thumbRetryBtn').classList.add('hidden');
    processThumb(file, key).then(function (r) {
      state.pendingThumb = r;
      $('thumbPreview').src = r.dataUrl;
      $('thumbPreview').classList.remove('hidden');
      tryCloudinaryUpload();
    }).catch(function (err) {
      state.pendingThumb = null;
      $('thumbInfo').textContent = '썸네일 처리 실패: ' + err.message;
    });
  });
  // 상세 이미지 클릭 → 라이트박스 (w_1600)
  $('detailThumb').addEventListener('click', function () {
    if (!state.detailTile || !state.detailTile.thumb) return;
    $('lightboxImg').loading = 'eager';
    $('lightboxImg').src = cloudinaryUrl(state.detailTile.thumb, 1600);
    openModal('lightboxModal');
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closeModal(b.dataset.close); });
  });
  document.querySelectorAll('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) m.classList.add('hidden'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.modal').forEach(function (m) { m.classList.add('hidden'); });
  });

  // 데이터 로드
  state.overlay = loadOverlay();
  fetchJson('data/tabs.json').then(function (meta) {
    state.dataVersion = meta.dataVersion || 1;
    state.tabs = meta.tabs || [];
    state.tabOrder = state.tabs.map(function (t) { return t.id; });
    if (state.overlay && state.overlay.baseVersion != null && state.overlay.baseVersion < state.dataVersion) {
      // repo가 더 새 버전이면 오버레이 버림
      localStorage.removeItem(OVERLAY_KEY);
      state.overlay = null;
      toast('깃헙 데이터가 더 새로워서 스테이징된 변경을 버렸어요');
    }
    applyOverlay();
    state.activeTabId = state.tabOrder[0];
    updateSaveBtn();
    return loadTabTiles(state.activeTabId);
  }).catch(function (err) {
    $('statusLine').textContent = 'tabs.json을 불러오지 못했어요: ' + err.message;
    state.tabs = [];
  }).then(function () {
    renderAll();
    preloadAll();
  });
}

/* ---------- 구도·앵글 안내 패널 (숏컷) — 2026-12-07 Don 결정: 사이트 맨 위 접이식 패널.
   guide-framing-draft.html 원본 그대로 (SHOTS 7개, 터치 복사, 편집 모드, localStorage 프리셋).
   사이트의 esc()/copyText()/toast()를 재사용하고, ID·클래스는 guide- 접두사로 충돌 방지. */
var GUIDE_FRAME_TOP = 32, GUIDE_CX = 400;
var GUIDE_LS_KEY = 'vault-framing-preset';
var GUIDE_OPEN_KEY = 'vault-guide-open';
var GUIDE_Y_MIN = 60, GUIDE_Y_MAX = 680, GUIDE_Y_GAP = 20;
var GUIDE_DEFAULT_SHOTS = [
  { ko:"전신",             tag:"full body",        cut:"발끝",   desc:"머리부터 발끝까지 전체가 보이는 샷",   yBottom:658, xHalf:95, color:"#d9a514", width:3   },
  { ko:"미디엄 풀샷",      tag:"medium full shot", cut:"정강이", desc:"정강이 위부터 보이는 샷",             yBottom:560, xHalf:92, color:"#deb51f", width:2.5 },
  { ko:"카우보이샷",       tag:"cowboy shot",      cut:"무릎",   desc:"무릎 위부터 보이는 샷",               yBottom:490, xHalf:88, color:"#e3b62c", width:2.5 },
  { ko:"어퍼바디",         tag:"upper body",       cut:"허리",   desc:"허리 위부터 보이는 샷",               yBottom:300, xHalf:80, color:"#eccb4a", width:2.5 },
  { ko:"미디엄샷",         tag:"medium shot",      cut:"명치",   desc:"명치 위부터 보이는 샷",               yBottom:240, xHalf:75, color:"#eed250", width:2   },
  { ko:"클로즈업",         tag:"close-up",         cut:"어깨",   desc:"얼굴과 어깨가 보이는 샷",             yBottom:180, xHalf:70, color:"#f2d96e", width:2   },
  { ko:"익스트림 클로즈업", tag:"extreme close-up", cut:"턱",     desc:"얼굴 일부(눈·입 등)를 크게 보이는 샷", yBottom:112, xHalf:40, color:"#f7e58e", width:2   },
];
var GUIDE_PALETTE = ["#d9a514","#deb51f","#e3b62c","#eccb4a","#eed250","#f2d96e","#f7e58e","#c9971a","#e8c33a","#f0d060"];

function guideClone(o){ return JSON.parse(JSON.stringify(o)); }

function guideLoadPreset(){
  try{
    var raw = localStorage.getItem(GUIDE_LS_KEY);
    if(!raw) return guideClone(GUIDE_DEFAULT_SHOTS);
    var arr = JSON.parse(raw);
    if(!Array.isArray(arr) || arr.length === 0 || arr.length > 30) return guideClone(GUIDE_DEFAULT_SHOTS);
    var ok = arr.every(function(s){
      return s && typeof s.ko === "string" && typeof s.tag === "string" && s.tag.length > 0
        && typeof s.cut === "string" && typeof s.desc === "string"
        && isFinite(+s.yBottom) && isFinite(+s.xHalf) && typeof s.color === "string";
    });
    if(!ok) return guideClone(GUIDE_DEFAULT_SHOTS);
    var out = arr.map(function(s){
      return { ko:String(s.ko), tag:String(s.tag), cut:String(s.cut), desc:String(s.desc),
        yBottom: Math.max(GUIDE_Y_MIN, Math.min(GUIDE_Y_MAX, +s.yBottom)),
        xHalf: Math.max(20, Math.min(120, +s.xHalf)),
        color: s.color, width: (isFinite(+s.width) ? +s.width : 2.5) };
    });
    out.sort(function(a,b){ return b.yBottom - a.yBottom; });
    return out;
  }catch(e){ return guideClone(GUIDE_DEFAULT_SHOTS); }
}

var guideShots = guideLoadPreset();
var guideEditMode = false;
var guideDirty = false;

var guideSvgNS = "http://www.w3.org/2000/svg";
function guideEl(tag, attrs){
  var e = document.createElementNS(guideSvgNS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function guideText(x, y, attrs){
  return guideEl("text", Object.assign({x:x, y:y}, attrs || {}));
}
function guideClearChildren(node){ while(node.firstChild) node.removeChild(node.firstChild); }
function guideFlashClass(elm, cls, ms){
  elm.classList.add(cls);
  setTimeout(function(){ elm.classList.remove(cls); }, ms || 600);
}

function guideYBounds(i){
  var lo = (i + 1 < guideShots.length) ? guideShots[i+1].yBottom + GUIDE_Y_GAP : GUIDE_Y_MIN;
  var hi = (i - 1 >= 0) ? guideShots[i-1].yBottom - GUIDE_Y_GAP : GUIDE_Y_MAX;
  if(lo > hi) lo = hi;
  return { min: lo, max: hi };
}

var guideGF = null, guideGR = null, guideGC = null, guideTB = null, guideTH = null;

function guideSelectShot(i){
  var row = guideTB.querySelector('tr[data-idx="' + i + '"]');
  if(!row) return;
  row.scrollIntoView({behavior:"smooth", block:"center"});
  guideFlashClass(row, "guide-row-flash", 900);
  var inp = row.querySelector('input[data-field="ko"]');
  if(inp) inp.focus({preventScroll:true});
}

function guideRenderFrames(){
  guideClearChildren(guideGF);
  guideShots.forEach(function(s, i){
    var r = guideEl("rect", {
      x: GUIDE_CX - s.xHalf, y: GUIDE_FRAME_TOP,
      width: s.xHalf * 2, height: s.yBottom - GUIDE_FRAME_TOP,
      fill: s.color, "fill-opacity": 0, stroke: s.color, "stroke-width": s.width, rx: 3
    });
    guideGF.appendChild(r);
    var x0 = GUIDE_CX - s.xHalf, x1 = GUIDE_CX + s.xHalf, yB = s.yBottom;
    function bindHit(elm){
      elm.setAttribute("class", "guide-copyable");
      elm.addEventListener("click", function(){
        if(guideEditMode){ guideSelectShot(i); return; }
        copyText(guideShots[i].tag, "복사됨: " + guideShots[i].tag);
        guideFlashClass(r, "guide-frame-flash", 600);
      });
      guideGF.appendChild(elm);
    }
    bindHit(guideEl("path", {
      d: "M " + x0 + " " + GUIDE_FRAME_TOP + " L " + x0 + " " + yB +
         " M " + x1 + " " + GUIDE_FRAME_TOP + " L " + x1 + " " + yB,
      fill: "none", stroke: "#000", "stroke-opacity": 0, "stroke-width": 4,
      "pointer-events": "stroke"
    }));
    bindHit(guideEl("line", {
      x1: x0, y1: yB, x2: x1, y2: yB,
      stroke: "#000", "stroke-opacity": 0, "stroke-width": 32,
      "pointer-events": "stroke"
    }));
  });
}

function guideRenderRuler(){
  guideClearChildren(guideGR);
  guideGR.appendChild(guideEl("line", {x1:270, y1:GUIDE_FRAME_TOP, x2:270, y2:GUIDE_Y_MAX, stroke:"#4a4f57", "stroke-width":1.5}));
  guideShots.forEach(function(s){
    guideGR.appendChild(guideEl("line", {x1:262, y1:s.yBottom, x2:279, y2:s.yBottom, stroke:s.color, "stroke-width":2.5}));
    var t = guideText(254, s.yBottom + 5, {"text-anchor":"end", "font-size":15, "class":"guide-ruler-label"});
    t.textContent = s.cut;
    guideGR.appendChild(t);
  });
}

function guideRenderCallouts(){
  guideClearChildren(guideGC);
  guideShots.forEach(function(s, i){
    var x0 = GUIDE_CX + s.xHalf, y = s.yBottom;
    var g = guideEl("g", {"class": "guide-copyable"});
    g.appendChild(guideEl("rect", {
      x: 545, y: y - 18, width: 445, height: 30,
      fill: s.color, "fill-opacity": 0, "class": "guide-callout-bg",
      "pointer-events": "all"
    }));
    g.appendChild(guideEl("line", {x1:x0, y1:y, x2:545, y2:y, stroke:"#4a4f57", "stroke-width":1, "stroke-dasharray":"3 3"}));
    g.appendChild(guideEl("circle", {cx:x0, cy:y, r:3.5, fill:s.color}));
    var t = guideText(555, y + 6, {"font-size":19, "font-weight":700, "class":"guide-callout-name"});
    var a = document.createElementNS(guideSvgNS, "tspan");
    a.textContent = s.ko;
    var b = document.createElementNS(guideSvgNS, "tspan");
    b.setAttribute("fill", s.color);
    b.setAttribute("font-size", 15);
    b.setAttribute("font-family", "Consolas, Menlo, monospace");
    b.setAttribute("font-weight", 400);
    b.textContent = "  (" + s.tag + ")";
    t.appendChild(a);
    t.appendChild(b);
    g.appendChild(t);
    g.addEventListener("click", function(){
      if(guideEditMode){ guideSelectShot(i); return; }
      copyText(guideShots[i].tag, "복사됨: " + guideShots[i].tag);
      guideFlashClass(g, "guide-callout-flash", 600);
    });
    guideGC.appendChild(g);
  });
}

function guideRenderTable(){
  guideClearChildren(guideTH);
  guideClearChildren(guideTB);
  if(!guideEditMode){
    guideTH.innerHTML = '<tr><th style="width:44px">색</th><th>샷</th><th>Danbooru 태그</th><th>자르는 위치</th><th>설명</th></tr>';
    guideShots.forEach(function(s, i){
      var tr = document.createElement("tr");
      tr.setAttribute("class", "guide-copyable");
      tr.setAttribute("data-idx", i);
      tr.innerHTML =
        '<td><span class="guide-sw" style="background:' + esc(s.color) + '"></span></td>' +
        '<td class="guide-ko">' + esc(s.ko) + '</td>' +
        '<td><span class="guide-tag">' + esc(s.tag) + '</span></td>' +
        '<td class="guide-cut">' + esc(s.cut) + '</td>' +
        '<td>' + esc(s.desc) + '</td>';
      tr.addEventListener("click", function(){
        copyText(guideShots[i].tag, "복사됨: " + guideShots[i].tag);
        guideFlashClass(tr, "guide-row-flash", 600);
      });
      guideTB.appendChild(tr);
    });
    return;
  }
  guideTH.innerHTML = '<tr><th style="width:44px">색</th><th>샷</th><th>Danbooru 태그</th><th>자르는 위치</th><th>설명</th><th>자르는 높이</th><th>순서</th><th>삭제</th></tr>';
  guideShots.forEach(function(s, i){
    var b = guideYBounds(i);
    var tr = document.createElement("tr");
    tr.setAttribute("data-idx", i);
    tr.innerHTML =
      '<td><span class="guide-sw" style="background:' + esc(s.color) + '"></span></td>' +
      '<td><input class="guide-cell-input" data-field="ko" value="' + esc(s.ko) + '"></td>' +
      '<td><input class="guide-cell-input guide-tag-input" data-field="tag" value="' + esc(s.tag) + '"></td>' +
      '<td><input class="guide-cell-input" data-field="cut" value="' + esc(s.cut) + '"></td>' +
      '<td><input class="guide-cell-input" data-field="desc" value="' + esc(s.desc) + '"></td>' +
      '<td><div class="guide-yctl">' +
        '<input type="number" class="guide-num-input" data-field="yBottom" value="' + s.yBottom + '" min="' + b.min + '" max="' + b.max + '">' +
        '<input type="range" data-field="ySlider" min="' + b.min + '" max="' + b.max + '" step="1" value="' + s.yBottom + '">' +
      '</div></td>' +
      '<td style="white-space:nowrap">' +
        '<button class="guide-mini-btn" data-act="up" title="위로 (한 단계 크게)"' + (i === 0 ? ' disabled' : '') + '>↑</button> ' +
        '<button class="guide-mini-btn" data-act="down" title="아래로 (한 단계 작게)"' + (i === guideShots.length - 1 ? ' disabled' : '') + '>↓</button>' +
      '</td>' +
      '<td><button class="guide-mini-btn danger" data-act="del" title="삭제">✕</button></td>';
    tr.querySelectorAll('input[data-field="ko"], input[data-field="tag"], input[data-field="cut"], input[data-field="desc"]').forEach(function(inp){
      inp.addEventListener("input", function(){
        guideShots[i][inp.getAttribute("data-field")] = inp.value;
        guideMarkDirty();
        guideRenderDiagram();
      });
    });
    var num = tr.querySelector('input[data-field="yBottom"]');
    var slider = tr.querySelector('input[data-field="ySlider"]');
    num.addEventListener("change", function(){
      guideSetYBottom(i, parseFloat(num.value));
      num.value = guideShots[i].yBottom;
    });
    slider.addEventListener("input", function(){
      guideSetYBottom(i, parseFloat(slider.value));
    });
    tr.querySelector('[data-act="up"]').addEventListener("click", function(){ guideMoveShot(i, -1); });
    tr.querySelector('[data-act="down"]').addEventListener("click", function(){ guideMoveShot(i, 1); });
    tr.querySelector('[data-act="del"]').addEventListener("click", function(){ guideDeleteShot(i); });
    guideTB.appendChild(tr);
  });
}

function guideRenderDiagram(){ guideRenderFrames(); guideRenderRuler(); guideRenderCallouts(); }
function guideRenderAll(){ guideRenderDiagram(); guideRenderTable(); guideUpdateToolbar(); }

function guideSetYBottom(i, v){
  var b = guideYBounds(i);
  if(!isFinite(v)) v = guideShots[i].yBottom;
  v = Math.max(b.min, Math.min(b.max, Math.round(v)));
  guideShots[i].yBottom = v;
  guideMarkDirty();
  guideRenderDiagram();
  guideSyncYControls();
}
function guideSyncYControls(){
  var active = document.activeElement;
  guideTB.querySelectorAll("tr[data-idx]").forEach(function(tr){
    var j = parseInt(tr.getAttribute("data-idx"), 10);
    var b = guideYBounds(j);
    var num = tr.querySelector('input[data-field="yBottom"]');
    var slider = tr.querySelector('input[data-field="ySlider"]');
    if(!num || !slider) return;
    slider.min = b.min; slider.max = b.max;
    num.min = b.min; num.max = b.max;
    slider.value = guideShots[j].yBottom;
    if(num !== active) num.value = guideShots[j].yBottom;
  });
}

function guideMarkDirty(){
  if(!guideDirty){ guideDirty = true; guideUpdateToolbar(); }
}
function guideSavePreset(){
  try{
    localStorage.setItem(GUIDE_LS_KEY, JSON.stringify(guideShots));
    guideDirty = false;
    guideUpdateToolbar();
    toast("저장됨");
  }catch(e){ toast("저장 실패"); }
}
/* 원래대로 — 브라우저 confirm()은 자동화 환경에서 자동 취소돼 무반응으로 보이는 문제가 있어, 버튼 자체를 두 번 눌러 확인하는 방식으로 바꿈 */
var guideResetArmed = false;
var guideResetTimer = null;
function guideResetPreset(){
  var btn = $('guideResetBtn');
  if(!guideResetArmed){
    guideResetArmed = true;
    if(btn){ btn.textContent = "정말 되돌릴까요?"; btn.classList.remove("btn-ghost"); btn.classList.add("btn-danger"); }
    toast("한 번 더 누르면 기본 7개로 되돌립니다");
    clearTimeout(guideResetTimer);
    guideResetTimer = setTimeout(function(){
      guideResetArmed = false;
      var b = $('guideResetBtn');
      if(b){ b.textContent = "원래대로"; b.classList.add("btn-ghost"); b.classList.remove("btn-danger"); }
    }, 4000);
    return;
  }
  clearTimeout(guideResetTimer);
  guideResetArmed = false;
  if(btn){ btn.textContent = "원래대로"; btn.classList.add("btn-ghost"); btn.classList.remove("btn-danger"); }
  try{ localStorage.removeItem(GUIDE_LS_KEY); }catch(e){}
  guideShots = guideClone(GUIDE_DEFAULT_SHOTS);
  guideDirty = false;
  guideRenderAll();
  toast("기본 7개로 되돌렸습니다");
}
function guideNextColor(){
  for(var k = 0; k < GUIDE_PALETTE.length; k++){
    if(!guideShots.some(function(s){ return s.color === GUIDE_PALETTE[k]; })) return GUIDE_PALETTE[k];
  }
  return GUIDE_PALETTE[guideShots.length % GUIDE_PALETTE.length];
}
function guideAddShot(){
  var last = guideShots[guideShots.length - 1];
  var yB = last ? Math.max(GUIDE_Y_MIN, last.yBottom - 40) : 400;
  guideShots.push({ ko:"새 프레이밍", tag:"new shot", cut:"—", desc:"새 프레이밍 설명", yBottom:yB, xHalf:60, color:guideNextColor(), width:2.5 });
  guideMarkDirty();
  guideRenderAll();
  var i = guideShots.length - 1;
  var row = guideTB.querySelector('tr[data-idx="' + i + '"]');
  if(row){
    row.scrollIntoView({behavior:"smooth", block:"center"});
    guideFlashClass(row, "guide-row-flash", 900);
    var inp = row.querySelector('input[data-field="ko"]');
    if(inp){ inp.focus(); inp.select(); }
  }
}
function guideDeleteShot(i){
  if(guideShots.length <= 1){ toast("프레이밍은 최소 1개가 필요합니다"); return; }
  if(!confirm("“" + guideShots[i].ko + "” 프레이밍을 삭제할까요?")) return;
  guideShots.splice(i, 1);
  guideMarkDirty();
  guideRenderAll();
}
function guideMoveShot(i, dir){
  var j = i + dir;
  if(j < 0 || j >= guideShots.length) return;
  var a = guideShots[i], b = guideShots[j];
  ["yBottom","xHalf","width","cut","desc"].forEach(function(f){
    var t = a[f]; a[f] = b[f]; b[f] = t;
  });
  guideShots[i] = b; guideShots[j] = a;
  guideMarkDirty();
  guideRenderAll();
  var row = guideTB.querySelector('tr[data-idx="' + j + '"]');
  if(row){ row.scrollIntoView({behavior:"smooth", block:"center"}); guideFlashClass(row, "guide-row-flash", 600); }
}

function guideUpdateToolbar(){
  $('guideEditToggle').hidden = guideEditMode;
  $('guideSaveBtn').hidden = !guideEditMode;
  $('guideResetBtn').hidden = !guideEditMode;
  $('guideDoneBtn').hidden = !guideEditMode;
  $('guideDirtyMark').hidden = !(guideEditMode && guideDirty);
  $('guideEditHint').hidden = !guideEditMode;
  $('guideAddBtn').hidden = !guideEditMode;
}
function guideSetEditMode(m){
  guideEditMode = m;
  if(!m && guideResetArmed){
    guideResetArmed = false;
    clearTimeout(guideResetTimer);
    var b = $('guideResetBtn');
    if(b){ b.textContent = "원래대로"; b.classList.add("btn-ghost"); b.classList.remove("btn-danger"); }
  }
  guideRenderAll();
}

/* 접기/펼치기 — 상태는 localStorage(vault-guide-open)에 저장, 접힌 상태가 기본 */
function guideSetOpen(open){
  $('guideBody').hidden = !open;
  $('guideToggle').setAttribute('aria-expanded', String(open));
  $('guideToggleArrow').textContent = open ? '▾' : '▸';
  try{ localStorage.setItem(GUIDE_OPEN_KEY, open ? '1' : '0'); }catch(e){}
}

function initGuide(){
  guideGF = $('guideFrames'); guideGR = $('guideRuler'); guideGC = $('guideCallouts');
  guideTB = $('guideLegendBody'); guideTH = $('guideLegendHead');
  if(!guideGF || !guideTB) return;
  $('guideToggle').addEventListener('click', function(){
    guideSetOpen($('guideBody').hidden);
  });
  $('guideEditToggle').addEventListener('click', function(){ guideSetEditMode(true); });
  $('guideDoneBtn').addEventListener('click', function(){
    if(guideDirty) guideSavePreset();
    guideSetEditMode(false);
  });
  $('guideSaveBtn').addEventListener('click', guideSavePreset);
  $('guideResetBtn').addEventListener('click', guideResetPreset);
  $('guideAddBtn').addEventListener('click', guideAddShot);
  var open = false;
  try{ open = localStorage.getItem(GUIDE_OPEN_KEY) === '1'; }catch(e){}
  guideSetOpen(open);
  guideRenderAll();
}

document.addEventListener('DOMContentLoaded', init);
