/* Vault:Don — 바닐라 JS + Firebase RTDB. 데이터는 Firebase(vault-don)에서 읽고 쓴다.
   깃헙 파일(data/*.json)은 백업으로만 남기고, 앱은 깃헙에 저장하지 않는다. */
'use strict';

/* ---------- Firebase (vault-don 프로젝트, RTDB asia-southeast1) ----------
   웹 클라이언트용 공개 구성 (브라우저 코드에 넣는 키 — 보안은 RTDB 규칙이 맡는다).
   RTDB는 테스트 모드(이관 중)이며, 이관 완료 후 Don만 쓸 수 있게 규칙을 잠근다. */
var FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCTiaaUC7OMdPlkqU__Fzm_c6yOZRn1ljQ',
  authDomain: 'vault-don.firebaseapp.com',
  databaseURL: 'https://vault-don-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'vault-don',
  storageBucket: 'vault-don.firebasestorage.app',
  messagingSenderId: '159008129928',
  appId: '1:159008129928:web:0c82409fc81e6ac7a3f03d'
};
var THEME_KEY = 'vault-theme';
var TILESIZE_KEY = 'vault-tilesize';
var CLOUD_NAME = 'x4eukv2d';
var UPLOAD_PRESET = 'Unsigned';
/* 이미지 표시 주소 베이스 — 2026-12-19 Cloudflare Pages로 이전(전송 무제한).
   Pages에 없는 새 썸네일은 tileThumbError가 Cloudinary로 한 번 폴백한다. */
var IMAGE_BASE = 'https://amber-shelf.pages.dev';
var IMAGE_FALLBACK_BASE = 'https://res.cloudinary.com/' + CLOUD_NAME + '/image/upload';
var THUMB_WORKER_BASE = 'https://amber-shelf-thumbs.amber-shelf.workers.dev';
var PAGE = 96;
var FIRST_TABS = 7; // 기본 보기 개수(초기 tabs.json 기준). 이후 레일/더보기는 탭별 more 플래그로 정한다.

/* ---------- 시리즈 기준 (PLAN.md 기준값, 런타임에 prompt 괄호에서 파생) ---------- */
var SERIES = [
  /* 영어 폴더 번역 (2026-12-16 t라운드): 한국어 정식명·나무위키 표기 근거, 정식 영어명은 유지 */
  /* 영어 폴더 번역 (2026-12-17 m라운드): 한국어 정식명·통용 표기 근거, 정식 영어 런칭명은 유지 */
  { ko: "어나더 에이도스", aliases: ["another eidos"] },
  { ko: "티어링 사가", aliases: ["tear ring saga"] },
  { ko: "타마콜레", aliases: ["tamacolle"] },
  { ko: "레전드 클로버", aliases: ["legend clover"] },
  { ko: "외톨이 이세계 공략", aliases: ["hitoribocchi no isekai kouryaku"] },
  { ko: "전국대전", aliases: ["sengoku taisen"] },
  { ko: "방치소녀", aliases: ["houchi shoujo"] },
  { ko: "전국희", aliases: ["sengoku hime"] },
  { ko: "아스터 타타리쿠스", aliases: ["aster tatariqus"] },
  { ko: "블랙 서지 나이트", aliases: ["black surge night"] },
  { ko: "쿨쿨툰", aliases: ["cool cool toon"] },
  { ko: "마도이야기", aliases: ["madou monogatari"] },
  { ko: "거유 판타지", aliases: ["kyonyuu fantasy"] },
  { ko: "착정병동", aliases: ["sakusei byoutou"] },
  { ko: "왕자영요", aliases: ["wangzhe rongyao"] },
  { ko: "물화미심", aliases: ["wuhua mixin"] },
  { ko: "일루전 커넥트", aliases: ["illusion connect"] },
  { ko: "경계의 린네", aliases: ["kyoukai no rinne"] },
  { ko: "용과 같이", aliases: ["ryuu ga gotoku"] },
  { ko: "네코가미 야오요로즈", aliases: ["nekogami yaoyorozu"] },
  { ko: "엔젤릭 링크", aliases: ["angelic link"] },
  { ko: "그랜드 서머너즈", aliases: ["grand summoners"] },
  { ko: "강남백경도", aliases: ["jiangnan baijingtu"] },
  { ko: "길티 드래곤", aliases: ["guilty dragon"] },
  { ko: "한계돌파 몬스터 몬피스", aliases: ["genkai tokki monster monpiece"] },
  { ko: "오토카도르", aliases: ["otoca d'or"] },
  { ko: "테리아 사가", aliases: ["teria saga"] },
  { ko: "던전 앤 드래곤", aliases: ["d&d"] },
  { ko: "로젠 가르텐 사가", aliases: ["rosen garten saga"] },
  { ko: "어메이징 월드 오브 검볼", aliases: ["tawog"] },
  { ko: "알터마그나", aliases: ["altermagna"] },
  { ko: "브레이브 걸 레이븐즈", aliases: ["brave girl ravens"] },
  { ko: "라그나도르", aliases: ["ragnador"] },
  { ko: "마이그리모어", aliases: ["mygrimoire"] },
  { ko: "방주지령", aliases: ["ark order"] },
  { ko: "드래곤빌리지", aliases: ["dragon village"] },
  { ko: "AFK 아레나", aliases: ["afk"] },
  { ko: "사커스피리츠", aliases: ["soccer spirits"] },
  { ko: "카오스 온라인", aliases: ["chaos online"] },
  { ko: "아터리 기어", aliases: ["artery gear"] },
  { ko: "브롤스타즈", aliases: ["brawl stars"] },
  { ko: "라테일", aliases: ["latale"] },
  { ko: "소드 오브 콘발라리아", aliases: ["sword of convallaria"] },
  { ko: "소울워커", aliases: ["soulworker"] },
  { ko: "메탈슬러그", aliases: ["metal slug"] },
  { ko: "방구석에 인어아가씨", aliases: ["boku no kanojo wa ningyohime!?"] },
  { ko: "언더 더 문", aliases: ["under the moon"] },
  { ko: "유적탐험대 팜&일", aliases: ["ruin explorers"] },
  { ko: "천하제일 일본최강무예가결정전", aliases: ["tenkaichi"] },
  { ko: "크루세이드 정벌기", aliases: ["shinkai no valkyrie"] },
  { ko: "열려라! 폰킷키", aliases: ["hirake! ponkikki"] },
  { ko: "신비한 마법 판판 파마시", aliases: ["fushigi mahou fun fun pharmacy"] },
  { ko: "쇼타 형아", aliases: ["shota oni"] },
  { ko: "팬텀 블레이드", aliases: ["phantom blade"] },
  { ko: "빵집소녀", aliases: ["bakery girl"] },
  { ko: "원더 페스티벌", aliases: ["wonder festival"] },
  { ko: "헤이베스트", aliases: ["haevest"] },
  { ko: "트러블 스피릿!", aliases: ["trouble spirit"] },
  { ko: "앨리스 걸즈", aliases: ["alice girls"] },
  { ko: "아오하다 보치", aliases: ["aohada bocchi"] },
  { ko: "고검기담", aliases: ["gujian qitan"] },
  { ko: "공주기사 올리비아", aliases: ["himekishi olivia"] },
  { ko: "호미사이퍼", aliases: ["homicipher"] },
  { ko: "별을 보는 사람", aliases: ["hoshi wo miru hito"] },
  { ko: "금색의 갓슈!!", aliases: ["konjiki no gash!!"] },
  { ko: "리틀 프린세스", aliases: ["little princess"] },
  { ko: "매일 키스해 줘 로리타", aliases: ["mainichi kiss shite lolita"] },
  { ko: "밀킹 클리닉", aliases: ["milking clinic"] },
  { ko: "파라디소 가디언", aliases: ["paradiso guardian"] },
  { ko: "퓨어퓨어", aliases: ["pure pure"] },
  { ko: "세일러 엘리먼트", aliases: ["sailor element"] },
  { ko: "시니시스타", aliases: ["sinisistar"] },
  { ko: "스노우 폭스", aliases: ["snow fox"] },
  { ko: "스위트헥스", aliases: ["sweethex"] },
  { ko: "토리키사!", aliases: ["torikissa!"] },
  { ko: "타입문", aliases: ["type-moon"] },
  { ko: "밤이 없는 나라", aliases: ["yoru no nai kuni"] },
  { ko: "호미사이퍼", aliases: ["Homicipher"] },
  { ko: "보이스로이드", aliases: ["VOICEROID"] },
  { ko: "워해머 40k", aliases: ["Warhammer 40k"] },
  { ko: "액셀 월드", aliases: ["accel world"] },
  { ko: "어드밴스 워즈", aliases: ["advance wars"] },
  { ko: "AI: 더 솜니엄 파일즈", aliases: ["ai the somnium files"] },
  { ko: "붉은 머리의 백설공주", aliases: ["akagami no shirayukihime"] },
  { ko: "아카츠키의 고이", aliases: ["akatsuki no goei"] },
  { ko: "알라딘", aliases: ["aladdin"] },
  { ko: "앨리스 패러드", aliases: ["alice parade"] },
  { ko: "앨리언 나인", aliases: ["alien nine"] },
  { ko: "얼라이브 뮤직스", aliases: ["alive musix"] },
  { ko: "올 세인츠 스트리트", aliases: ["all saints street"] },
  { ko: "알프스의 소녀 하이디", aliases: ["alps no shoujo heidi"] },
  { ko: "아메리칸 맥기의 앨리스", aliases: ["american mcgee's alice"] },
  { ko: "엔젤릭 레이어", aliases: ["angelic layer"] },
  { ko: "앵그리버드", aliases: ["angry birds"] },
  { ko: "그 여름에서 기다릴게", aliases: ["ano natsu de matteru"] },
  { ko: "아포칼립스 호텔", aliases: ["apocalypse hotel"] },
  { ko: "아리카", aliases: ["arika"] },
  { ko: "아소비 아소바세", aliases: ["asobi asobase"] },
  { ko: "아수라의 분노", aliases: ["asura's wrath"] },
  { ko: "괴물의 아이", aliases: ["bakemono no ko"] },
  { ko: "배틀 프로그래머 시라세", aliases: ["battle programmer shirase"] },
  { ko: "벨제붐", aliases: ["beelzebub"] },
  { ko: "비틀쥬스", aliases: ["beetlejuice"] },
  { ko: "비키니 워리어스", aliases: ["bikini warriors"] },
  { ko: "바이오니클", aliases: ["bionicle"] },
  { ko: "블랙 잭", aliases: ["black jack"] },
  { ko: "블레이드 & 소울", aliases: ["blade & soul"] },
  { ko: "블렌드·S", aliases: ["blend s"] },
  { ko: "블러드 더 라스트 뱀파이어", aliases: ["blood the last vampire"] },
  { ko: "블러드라인", aliases: ["bloodline"] },
  { ko: "블루 리볼버", aliases: ["blue revolver"] },
  { ko: "보더 브레이크", aliases: ["border break"] },
  { ko: "브레이블리 세컨드", aliases: ["bravely second"] },
  { ko: "브툼!", aliases: ["btooom!"] },
  { ko: "칸칸버니", aliases: ["can can bunny"] },
  { ko: "캡틴 어스", aliases: ["captain earth"] },
  { ko: "캐서린", aliases: ["catherine"] },
  { ko: "셀레스트", aliases: ["celeste"] },
  { ko: "카오스 코드", aliases: ["chaos code"] },
  { ko: "카오스;헤드", aliases: ["chaos;head"] },
  { ko: "치치나 유키츠카이 슈가", aliases: ["chicchana yukitsukai sugar"] },
  { ko: "초코토 시스터", aliases: ["chokotto sister"] },
  { ko: "크로노 아크", aliases: ["chrono ark"] },
  { ko: "쿠키 클리커", aliases: ["cookie clicker"] },
  { ko: "코렉터 유이", aliases: ["corrector yui"] },
  { ko: "크래시 피버", aliases: ["crash fever"] },
  { ko: "짱구는 못말려", aliases: ["crayon shin-chan"] },
  { ko: "크레이지 원스", aliases: ["crazy ones"] },
  { ko: "사이보그 009", aliases: ["cyborg 009"] },
  { ko: "사이터스", aliases: ["cytus"] },
  { ko: "디프래그!", aliases: ["d-frag!"] },
  { ko: "드래곤 퀘스트 다이의 대모험", aliases: ["dai no daibouken"] },
  { ko: "골판지 전기", aliases: ["danball senki"] },
  { ko: "단다단", aliases: ["dandandan"] },
  { ko: "단탈리안의 서가", aliases: ["dantalian no shoka"] },
  { ko: "데드맨 원더랜드", aliases: ["deadman wonderland"] },
  { ko: "데코보코 마조의 부모자녀 사정", aliases: ["dekoboko majo no oyako jijou"] },
  { ko: "델토라 퀘스트", aliases: ["deltora quest"] },
  { ko: "전파녀와 청춘남", aliases: ["denpa onna to seishun otoko"] },
  { ko: "디노 크라이시스", aliases: ["dino crisis"] },
  { ko: "디스라이트", aliases: ["dislyte"] },
  { ko: "도코데모 잇쇼", aliases: ["doko demo issyo"] },
  { ko: "돈파치", aliases: ["donpachi"] },
  { ko: "동굴 이야기", aliases: ["doukutsu monogatari"] },
  { ko: "드라코이", aliases: ["dra+koi"] },
  { ko: "드래곤 크라이시스!", aliases: ["dragon crisis!"] },
  { ko: "드래곤 하프", aliases: ["dragon half"] },
  { ko: "드래곤네스트", aliases: ["dragon nest"] },
  { ko: "더스트: 엘리시안 테일", aliases: ["dust: an elysian tail"] },
  { ko: "엘 카사도르 데 라 브루하", aliases: ["el cazador de la bruja"] },
  { ko: "에미나와 아키", aliases: ["emina&aki"] },
  { ko: "엔드 오브 에터니티", aliases: ["end of eternity"] },
  { ko: "엔드로~!", aliases: ["endro!"] },
  { ko: "엔게이지 키스", aliases: ["engage kiss"] },
  { ko: "에토레인저", aliases: ["eto ranger"] },
  { ko: "이븐클", aliases: ["evenicle"] },
  { ko: "판타지 라이프", aliases: ["fantasy life"] },
  { ko: "페이탈 프레임", aliases: ["fatal frame"] },
  { ko: "파이널 판타지 XV", aliases: ["ff15"] },
  { ko: "파이널 판타지 III", aliases: ["ff3"] },
  { ko: "피-탄 피규어", aliases: ["fii-tan the figure"] },
  { ko: "피시아이 플레이보", aliases: ["fisheye placebo"] },
  { ko: "포크스소울", aliases: ["folkssoul"] },
  { ko: "동방영나암", aliases: ["forbidden scrollery"] },
  { ko: "프레시 프리큐어!", aliases: ["fresh precure!"] },
  { ko: "프론트 이노센트", aliases: ["front innocent"] },
  { ko: "달빛천사", aliases: ["full moon wo sagashite"] },
  { ko: "후토탐정", aliases: ["fuuto tantei"] },
  { ko: "지.아이.조", aliases: ["g.i. joe"] },
  { ko: "가차쿠타", aliases: ["gachiakuta"] },
  { ko: "학교생활!", aliases: ["gakkou gurashi"] },
  { ko: "고스트블레이드", aliases: ["ghostblade"] },
  { ko: "자이언트 로보", aliases: ["giant robo"] },
  { ko: "걸리 에어포스", aliases: ["girly air force"] },
  { ko: "갓 오브 워", aliases: ["god of war"] },
  { ko: "고어 스크리밍 쇼", aliases: ["gore screaming show"] },
  { ko: "고릴라즈", aliases: ["gorillaz"] },
  { ko: "그라나도 에스파다", aliases: ["granado espada"] },
  { ko: "그랜드체이스", aliases: ["grand chase"] },
  { ko: "그래플러 바키", aliases: ["grappler baki"] },
  { ko: "그림라이트", aliases: ["grimlight"] },
  { ko: "건버드", aliases: ["gunbird"] },
  { ko: "건×소드", aliases: ["gunxsword"] },
  { ko: "가이노이드 토크", aliases: ["gynoid talk"] },
  { ko: "하이스쿨 플릿", aliases: ["haifuri"] },
  { ko: "꽃천사 루루", aliases: ["hana no ko lunlun"] },
  { ko: "하록 사가", aliases: ["harlock saga"] },
  { ko: "하루카나 리시브", aliases: ["harukana receive"] },
  { ko: "하스노소라 여학원 스쿨 아이돌 클럽", aliases: ["hasu no sora"] },
  { ko: "기동전사 건담 섬광의 하사웨이", aliases: ["hathaway's flash"] },
  { ko: "하야테처럼!", aliases: ["hayate no gotoku!"] },
  { ko: "하트나라의 앨리스", aliases: ["heart no kuni no alice"] },
  { ko: "헤이케 이야기", aliases: ["heike monogatari"] },
  { ko: "헬크", aliases: ["helck"] },
  { ko: "헬로키티", aliases: ["hello kitty"] },
  { ko: "피안화 피는 밤에", aliases: ["higanbana no saku yoru ni"] },
  { ko: "힐다", aliases: ["hilda"] },
  { ko: "건어물 여동생! 우마루짱", aliases: ["himouto! umaru-chan"] },
  { ko: "호리 씨와 미야무라 군", aliases: ["hori-san to miyamura-kun"] },
  { ko: "핫라인 마이애미", aliases: ["hotline miami"] },
  { ko: "학원묵시록 HIGHSCHOOL OF THE DEAD", aliases: ["hsotd"] },
  { ko: "헌드레드", aliases: ["hundred"] },
  { ko: "100미터", aliases: ["hyakuemu"] },
  { ko: "하이퍼 폴리스", aliases: ["hyper police"] },
  { ko: "가장 뒤의 대마왕", aliases: ["ichiban ushiro no daimaou"] },
  { ko: "딸기 마시마로", aliases: ["ichigo mashimaro"] },
  { ko: "이코", aliases: ["ico"] },
  { ko: "이국미로의 크루아제", aliases: ["ikoku meiro no croisee"] },
  { ko: "인사이즈 소울", aliases: ["incise soul"] },
  { ko: "인스펙터 가젯", aliases: ["inspector gadget"] },
  { ko: "인빈시블", aliases: ["invincible"] },
  { ko: "형형색색의 세계", aliases: ["irotoridori no sekai"] },
  { ko: "이세계 묵시록 마이노그라", aliases: ["isekai mokushiroku mynoghra"] },
  { ko: "지옥선생 누베", aliases: ["jigoku sensei nube"] },
  { ko: "정글대제", aliases: ["jungle taitei"] },
  { ko: "정글은 언제나 맑음 뒤 흐림", aliases: ["jungle wa itsumo"] },
  { ko: "주니퍼의 매듭", aliases: ["juniper's knot"] },
  { ko: "13기병방위권", aliases: ["juusan kihei bouei ken"] },
  { ko: "신이 된 날", aliases: ["kamisama ni natta hi"] },
  { ko: "마루 밑 아리에티", aliases: ["karigurashi no arrietty"] },
  { ko: "카타하네", aliases: ["katahane"] },
  { ko: "괴혼", aliases: ["katamari damacy"] },
  { ko: "카타나가타리", aliases: ["katanagatari"] },
  { ko: "활격 도검난무", aliases: ["katsugeki/touken ranbu"] },
  { ko: "괴물사변", aliases: ["kemono jihen"] },
  { ko: "케모노미치", aliases: ["kemonomichi"] },
  { ko: "키디 그레이드", aliases: ["kiddy grade"] },
  { ko: "메이드 씨는...? 너는 메이드님", aliases: ["kimi wa meido-sama"] },
  { ko: "금장의 베르메유", aliases: ["kinsou no vermeil"] },
  { ko: "기생수", aliases: ["kiseijuu"] },
  { ko: "나이츠 & 매직", aliases: ["knight's & magic"] },
  { ko: "사랑과 거짓말", aliases: ["koi to uso"] },
  { ko: "코미 양은 커뮤증입니다", aliases: ["komi-san wa komyushou desu"] },
  { ko: "이 미술부에는 문제가 있다!", aliases: ["kono bijutsubu niwa mondai ga aru!"] },
  { ko: "이 힐러, 귀찮아", aliases: ["kono healer mendokusai"] },
  { ko: "행복 그래피티", aliases: ["koufuku graffiti"] },
  { ko: "강철 지그", aliases: ["koutetsu jeeg"] },
  { ko: "흑신", aliases: ["kurokami"] },
  { ko: "천공의 성 라퓨타", aliases: ["laputa"] },
  { ko: "리아데일의 대지에서", aliases: ["leadale no daichi nite"] },
  { ko: "레옹", aliases: ["leon the professional"] },
  { ko: "폭주형제 렛츠&고!!", aliases: ["let's & go"] },
  { ko: "릴로 & 스티치", aliases: ["lilo & stitch"] },
  { ko: "린다 큐브", aliases: ["linda cube"] },
  { ko: "리틀 버스터즈!", aliases: ["little busters!"] },
  { ko: "리틀 노아", aliases: ["little noah"] },
  { ko: "라이브 유니온", aliases: ["live union"] },
  { ko: "로도스도 전기", aliases: ["lodoss"] },
  { ko: "러브히나", aliases: ["love hina"] },
  { ko: "러키☆스타", aliases: ["lucky star"] },
  { ko: "마크로스", aliases: ["macross"] },
  { ko: "마크로스 델타", aliases: ["macross delta"] },
  { ko: "매드 랫 데드", aliases: ["mad rat dead"] },
  { ko: "마법의 요정 페르시아", aliases: ["mahou no yousei persia"] },
  { ko: "메이드 인 헤븐", aliases: ["maid in heaven"] },
  { ko: "메이드 씨는 먹기만 할 뿐", aliases: ["maid-san wa taberu dake"] },
  { ko: "마녀와 백기병", aliases: ["majo to hyakkihei"] },
  { ko: "마카이신 트리리언", aliases: ["makai shin trillion"] },
  { ko: "마계천사 지브릴", aliases: ["makai tenshi djibril"] },
  { ko: "마계촌", aliases: ["makaimura"] },
  { ko: "마왕의 딸은 너무 상냥해!!", aliases: ["maou no musume wa yasashisugiru!!"] },
  { ko: "메르헤븐", aliases: ["marchen awakens romance"] },
  { ko: "마리 & 갈리", aliases: ["marie & gali"] },
  { ko: "머티리얼 스나이퍼", aliases: ["material sniper"] },
  { ko: "마도정병의 슬레이브", aliases: ["mato seihei no slave"] },
  { ko: "메다로트", aliases: ["medarot"] },
  { ko: "메가로복스", aliases: ["megalobox"] },
  { ko: "메가존 23", aliases: ["megazone 23"] },
  { ko: "메시마세 아이돌", aliases: ["meshimase idol"] },
  { ko: "밀키 서브웨이", aliases: ["milky subway"] },
  { ko: "귀를 기울이면", aliases: ["mimi wo sumaseba"] },
  { ko: "미라큘러스: 레이디버그와 블랙캣", aliases: ["miraculous ladybug"] },
  { ko: "미루모데폰!", aliases: ["mirumo de pon!"] },
  { ko: "미츠보시 컬러즈", aliases: ["mitsuboshi colors"] },
  { ko: "미츠도모에", aliases: ["mitsudomoe"] },
  { ko: "모아나", aliases: ["moana"] },
  { ko: "모브사이코 100", aliases: ["mob psycho 100"] },
  { ko: "모모타로 전설", aliases: ["momotarou densetsu"] },
  { ko: "문제아들이 이세계에서 온다는 모양인데요?", aliases: ["mondaiji"] },
  { ko: "모노베노", aliases: ["monobeno"] },
  { ko: "몬스터 월드", aliases: ["monster world"] },
  { ko: "몬스터 주식회사", aliases: ["monsters inc."] },
  { ko: "망상대리인", aliases: ["mousou dairinin"] },
  { ko: "마브러브", aliases: ["muv-luv"] },
  { ko: "마이오토메", aliases: ["my-otome"] },
  { ko: "나폴리의 남자들", aliases: ["napoli no otokotachi"] },
  { ko: "니어 리인카네이션", aliases: ["nier reincarnation"] },
  { ko: "노 모어 히어로즈", aliases: ["no more heroes"] },
  { ko: "노린", aliases: ["no-rin"] },
  { ko: "내 뇌 속의 선택지가 학원 러브코미디를 전력으로 방해하고 있다", aliases: ["noucome"] },
  { ko: "노월드", aliases: ["noworld"] },
  { ko: "누라리횬의 손자", aliases: ["nurarihyon no mago"] },
  { ko: "오보로 무라마사", aliases: ["oboro muramasa"] },
  { ko: "젤다의 전설 시간의 오카리나", aliases: ["ocarina of time"] },
  { ko: "오컬틱;나인", aliases: ["occultic;nine"] },
  { ko: "수호천사 히마리", aliases: ["omamori himari"] },
  { ko: "가면라이더 오즈", aliases: ["ooo"] },
  { ko: "내 여동생이 이렇게 귀여울 리가 없어", aliases: ["oreimo"] },
  { ko: "오사와리 탐정", aliases: ["osawari tantei"] },
  { ko: "옆집 천사님에게 어느샌가인가 인간적으로 타락한 사연", aliases: ["otonari no tenshi-sama"] },
  { ko: "아웃로 스타", aliases: ["outlaw star"] },
  { ko: "페르소나5 스크램블 더 팬텀 스트라이커즈", aliases: ["p5s"] },
  { ko: "파리피 공명", aliases: ["paripi koumei"] },
  { ko: "실황 파워풀 프로야구", aliases: ["pawapro"] },
  { ko: "팬텀 로즈", aliases: ["phantom rose"] },
  { ko: "플라스틱 메모리즈", aliases: ["plastic memories"] },
  { ko: "포피 더 퍼포머", aliases: ["popee the performer"] },
  { ko: "팝풀 메일", aliases: ["popful mail"] },
  { ko: "포털", aliases: ["portal"] },
  { ko: "포션 메이커", aliases: ["potion maker"] },
  { ko: "프리티 리듬", aliases: ["pretty rhythm"] },
  { ko: "프린세스 메이커 2", aliases: ["princess maker 2"] },
  { ko: "프리즘 아크", aliases: ["prism ark"] },
  { ko: "프로젝트 헤일메리", aliases: ["project hail mary"] },
  { ko: "장화신은 고양이", aliases: ["puss in boots"] },
  { ko: "퀸즈 게이트", aliases: ["queen's gate"] },
  { ko: "R타입", aliases: ["r-type"] },
  { ko: "라그나 크림슨", aliases: ["ragna crimson"] },
  { ko: "라그나록 시티", aliases: ["ragnarock city"] },
  { ko: "라그나로크 마스터즈", aliases: ["ragnarok masters"] },
  { ko: "초탐정사건부 레인코드", aliases: ["rain code"] },
  { ko: "라면 너무 좋아 코이즈미 씨", aliases: ["ramen daisuki koizumi-san"] },
  { ko: "래칫 & 클랭크", aliases: ["ratchet & clank"] },
  { ko: "레이븐", aliases: ["rave"] },
  { ko: "리:스테이지!", aliases: ["re:stage!"] },
  { ko: "레세타르", aliases: ["recettear"] },
  { ko: "레드 닌자", aliases: ["red ninja"] },
  { ko: "레조넌스 솔스티스", aliases: ["resonance solstice"] },
  { ko: "소녀☆가극 레뷰 스타라이트", aliases: ["revue starlight"] },
  { ko: "링드림", aliases: ["ring dream"] },
  { ko: "린네", aliases: ["rinrinne"] },
  { ko: "바람의 검심", aliases: ["rurouni kenshin"] },
  { ko: "리맨즈 클럽", aliases: ["ryman's club"] },
  { ko: "최종병기 그녀", aliases: ["saishuu heiki kanojo"] },
  { ko: "사쿠라 대전", aliases: ["sakura taisen"] },
  { ko: "샌드랜드", aliases: ["sand land"] },
  { ko: "사야의 노래", aliases: ["saya no uta"] },
  { ko: "스쿨데이즈", aliases: ["school days"] },
  { ko: "스쿨럼블", aliases: ["school rumble"] },
  { ko: "스크라이드", aliases: ["scryed"] },
  { ko: "정령의 수호자", aliases: ["seirei no moribito"] },
  { ko: "영웅전설 섬의 궤적", aliases: ["sen no kiseki"] },
  { ko: "전유", aliases: ["sen'yuu"] },
  { ko: "선배는 남자아이", aliases: ["senpai wa otokonoko"] },
  { ko: "천연＊만화", aliases: ["senren"] },
  { ko: "세서미 스트리트", aliases: ["sesame street"] },
  { ko: "섀도우 하츠", aliases: ["shadow hearts"] },
  { ko: "쉔무", aliases: ["shenmue"] },
  { ko: "사슴 아이 어슬렁어슬렁 호시탐탐", aliases: ["shikanoko"] },
  { ko: "시메지 시뮬레이션", aliases: ["shimeji simulation"] },
  { ko: "시모츠마", aliases: ["shimotsuma"] },
  { ko: "사신 도련님과 검은 메이드", aliases: ["shinigami bocchan to kuro maid"] },
  { ko: "사신의 발라드", aliases: ["shinigami no ballad"] },
  { ko: "샤이닝 블레이드", aliases: ["shining blade"] },
  { ko: "시노와 렌", aliases: ["shino to ren"] },
  { ko: "신세이 카맛테짱", aliases: ["shinsei kamattechan"] },
  { ko: "소녀혁명 우테나", aliases: ["shoujo kakumei utena"] },
  { ko: "축복의 캄파넬라", aliases: ["shukufuku no campanella"] },
  { ko: "시그널리스", aliases: ["signalis"] },
  { ko: "사일런트 위치", aliases: ["silent witch"] },
  { ko: "슬램덩크", aliases: ["slam dunk"] },
  { ko: "슈퍼 스매시브라더스", aliases: ["smash bros"] },
  { ko: "스마일 프리큐어!", aliases: ["smile precure!"] },
  { ko: "진 여신전생 V", aliases: ["smtv"] },
  { ko: "스낵 닐리", aliases: ["snack nili"] },
  { ko: "그래도 아유무는 다가온다", aliases: ["soredemo ayumu wa yosetekuru"] },
  { ko: "장갑악귀 무라마사", aliases: ["soukou akki muramasa"] },
  { ko: "소울 크레이들", aliases: ["soul cradle"] },
  { ko: "스페이스 어드벤처 코브라", aliases: ["space adventure cobra"] },
  { ko: "스폰", aliases: ["spawn"] },
  { ko: "스펙트럴 포스", aliases: ["spectral force"] },
  { ko: "늑대와 향신료", aliases: ["spice and wolf"] },
  { ko: "스플래터하우스", aliases: ["splatterhouse"] },
  { ko: "슈타인즈 게이트", aliases: ["steins;gate"] },
  { ko: "스트라이크 더 블러드", aliases: ["strike the blood"] },
  { ko: "슈가버니즈", aliases: ["sugarbunnies"] },
  { ko: "서머 레슨", aliases: ["summer lesson"] },
  { ko: "서머타임 렌더", aliases: ["summertime render"] },
  { ko: "슈퍼 단간론파 어나더 2", aliases: ["super danganronpa another 2"] },
  { ko: "스왑노트", aliases: ["swapnote"] },
  { ko: "심포닉 레인", aliases: ["symphonic rain"] },
  { ko: "라푼젤", aliases: ["tangled"] },
  { ko: "타유타마", aliases: ["tayutama"] },
  { ko: "젤다의 전설 티어스 오브 더 킹덤", aliases: ["tears of the kingdom"] },
  { ko: "테큐", aliases: ["teekyuu"] },
  { ko: "테가미바치", aliases: ["tegami bachi"] },
  { ko: "천공의 에스카플로네", aliases: ["tenkuu no escaflowne"] },
  { ko: "천수의 사쿠나히메", aliases: ["tensui no sakuna-hime"] },
  { ko: "테라리아", aliases: ["terraria"] },
  { ko: "아담스 패밀리", aliases: ["the addams family"] },
  { ko: "아이작의 번제", aliases: ["the binding of isaac"] },
  { ko: "더 시타델", aliases: ["the citadel"] },
  { ko: "고스트와 몰리 맥기", aliases: ["the ghost and molly mcgee"] },
  { ko: "더 헝그리 램", aliases: ["the hungry lamb"] },
  { ko: "라스트 가디언", aliases: ["the last guardian"] },
  { ko: "공주와 개구리", aliases: ["the princess and the frog"] },
  { ko: "엘도라도", aliases: ["the road to el dorado"] },
  { ko: "럼블피쉬", aliases: ["the rumble fish"] },
  { ko: "샤이닝", aliases: ["the shining"] },
  { ko: "더도진", aliases: ["thedoujin"] },
  { ko: "디스 커뮤니케이션", aliases: ["this communication"] },
  { ko: "썬더캣츠", aliases: ["thundercats"] },
  { ko: "천관사복", aliases: ["tianguan cifu"] },
  { ko: "틱! 택!", aliases: ["tick! tack!"] },
  { ko: "타임보칸", aliases: ["time bokan"] },
  { ko: "타임 걸", aliases: ["time gal"] },
  { ko: "어떤 과학의 초전자포", aliases: ["toaru kagaku no railgun"] },
  { ko: "도키메키 메모리얼 Girl's Side 2nd Kiss", aliases: ["tokimemo gs2"] },
  { ko: "도키메키 메모리얼 Girl's Side 3rd Story", aliases: ["tokimemo gs3"] },
  { ko: "도키메키 메모리얼 Girl's Side 4th Heart", aliases: ["tokimemo gs4"] },
  { ko: "도쿄 레이븐스", aliases: ["tokyo ravens"] },
  { ko: "도쿄 리벤저스", aliases: ["tokyo revengers"] },
  { ko: "도쿄 재너두", aliases: ["tokyo xanadu"] },
  { ko: "이웃집 흡혈귀 씨", aliases: ["tonari no kyuuketsuki-san"] },
  { ko: "톤 스피어", aliases: ["tone sphere"] },
  { ko: "토라도라!", aliases: ["toradora"] },
  { ko: "도시전설 해체센터", aliases: ["toshi densetsu kaitai center"] },
  { ko: "트랜지스터", aliases: ["transistor"] },
  { ko: "츠바사 크로니클", aliases: ["tsubasa chronicle"] },
  { ko: "월영", aliases: ["tsukuyomi"] },
  { ko: "쾌도천사 트윈엔젤", aliases: ["twin angel"] },
  { ko: "우리 딸을 위해서라면, 나는 마왕도 쓰러뜨릴 수 있을지도 몰라.", aliases: ["uchi no musume no tame naraba"] },
  { ko: "우주 패트롤 루루코", aliases: ["uchuu patrol luluco"] },
  { ko: "우주전사 발디오스", aliases: ["uchuu senshi baldios"] },
  { ko: "언홀리 생추어리", aliases: ["unholy sanctuary"] },
  { ko: "언리쉬드", aliases: ["unleashed"] },
  { ko: "언라이트", aliases: ["unlight"] },
  { ko: "언타이틀드 구스 게임", aliases: ["untitled goose game"] },
  { ko: "우라라 미로첩", aliases: ["urara meirochou"] },
  { ko: "이면세계 피크닉", aliases: ["urasekai picnic"] },
  { ko: "우시오와 토라", aliases: ["ushio to tora"] },
  { ko: "배가본드", aliases: ["vagabond"] },
  { ko: "발키리 드라이브 머메이드", aliases: ["valkyrie drive -mermaid-"] },
  { ko: "뱀피어즈", aliases: ["vampeerz"] },
  { ko: "뱀파이어 미유", aliases: ["vampire princess miyu"] },
  { ko: "바니타스의 수기", aliases: ["vanitas no carte"] },
  { ko: "비주얼 프리즌", aliases: ["vanpri"] },
  { ko: "비너스 블러드", aliases: ["venus blood"] },
  { ko: "엠마", aliases: ["victorian romance emma"] },
  { ko: "빌레너스", aliases: ["villainous"] },
  { ko: "버추어 파이터", aliases: ["virtua fighter"] },
  { ko: "비전 오브 마나", aliases: ["visions of mana"] },
  { ko: "비타민 퀘스트", aliases: ["vitamin quest"] },
  { ko: "비비드 스트라이크!", aliases: ["vivid strike!"] },
  { ko: "비비드레드 오퍼레이션", aliases: ["vividred operation"] },
  { ko: "보이스로이드", aliases: ["voiceroid"] },
  { ko: "우리집의 릴리아나 씨", aliases: ["wagaya no liliana-san"] },
  { ko: "월-E", aliases: ["wall-e"] },
  { ko: "워해머", aliases: ["warhammer"] },
  { ko: "월리를 찾아라", aliases: ["where's wally?"] },
  { ko: "어느 날 공주가 되어버렸다", aliases: ["who made me a princess"] },
  { ko: "동방자가선", aliases: ["wild and horned hermit"] },
  { ko: "윈드브레이커", aliases: ["wind breaker"] },
  { ko: "곰돌이 푸", aliases: ["winnie the pooh"] },
  { ko: "위치스 웨폰", aliases: ["witch's weapon"] },
  { ko: "원더 프로젝트", aliases: ["wonder project"] },
  { ko: "원더풀 프리큐어!", aliases: ["wonderful precure!"] },
  { ko: "원더랜드 워즈", aliases: ["wonderland wars"] },
  { ko: "무동건곤", aliases: ["wu dong qian kun"] },
  { ko: "엑스 블레이즈", aliases: ["x-blades"] },
  { ko: "샤란", aliases: ["xia lan"] },
  { ko: "선검기협전 7", aliases: ["xianjian qixia zhuan 7"] },
  { ko: "야마노스스메", aliases: ["yama no susume"] },
  { ko: "창 용사의 재시작", aliases: ["yari no yuusha no yarinaoshi"] },
  { ko: "밤의 해파리는 헤엄칠 수 없어", aliases: ["yoru no kurage wa oyogenai"] },
  { ko: "어서 오세요 실력지상주의 교실에", aliases: ["youjitsu"] },
  { ko: "요괴 백기단!", aliases: ["youkai hyakki-tan!"] },
  { ko: "유어 다이어리", aliases: ["your diary"] },
  { ko: "유메닛키", aliases: ["yume nikki"] },
  { ko: "유메리아", aliases: ["yumeria"] },
  { ko: "윤윤 전파 신드롬", aliases: ["yunyun denpa syndrome"] },
  { ko: "유라기장의 유우나 씨", aliases: ["yuragisou no yuuna-san"] },
  { ko: "유루캠△", aliases: ["yurucamp"] },
  { ko: "유루유리", aliases: ["yuruyuri"] },
  { ko: "용사 주제에 건방지다", aliases: ["yuunama"] },
  { ko: "자이유키", aliases: ["zaiyuki"] },
  { ko: "제그페인", aliases: ["zegapain"] },
  { ko: "제이람", aliases: ["zeiram"] },
  { ko: "절대방위 레비아탄", aliases: ["zettai bouei leviathan"] },
  { ko: "절대천사 쿠루미짱", aliases: ["zettai tenshi kurumi-chan"] },
  { ko: "지가", aliases: ["ziga"] },
  { ko: "붉은 광탄 질리온", aliases: ["zillion"] },
  { ko: "조이드", aliases: ["zoids"] },
  { ko: "젝스", aliases: ["z/x"] },
  { ko: "브이쇼조", aliases: ["vshojo"] },
  { ko: "발리스", aliases: ["valis"] },
  { ko: "팔선!", aliases: ["all wishes come true!"] },
  { ko: "에스엔케이", aliases: ["snk"] },
  { ko: "신월동행", aliases: ["xinyue tongxing"] },
  { ko: "닷라이브", aliases: [".live"] },
  { ko: "마법사 로제의 사도 라이프", aliases: ["mahoutsukai rose no sado life"] },
  { ko: "수상한메신저", aliases: ["susanghan messenger"] },
  { ko: "소드걸스", aliases: ["sword girls"] },
  { ko: "천국대마경", aliases: ["tengoku daimakyou"] },
  { ko: "오즈의 마법사", aliases: ["the wizard of oz"] },
  { ko: "도사의 무녀", aliases: ["toji no miko"] },
  { ko: "도쿄 구울", aliases: ["tokyo ghoul"] },
  { ko: "토리코", aliases: ["toriko"] },
  { ko: "츠구모모", aliases: ["tsugumomo"] },
  { ko: "우에노 선배는 서툴러", aliases: ["ueno-san wa bukiyou"] },
  { ko: "와일드 암즈", aliases: ["wild arms"] },
  { ko: "워즈 워스", aliases: ["words worth"] },
  { ko: "즛토마요", aliases: ["zutomayo"] },
  { ko: "닷플로우", aliases: [".flow"] },
  { ko: "어 서머스 엔드: 홍콩 1986", aliases: ["a summer's end: hong kong 1986"] },
  { ko: "어드벤처 타임", aliases: ["adventure time"] },
  { ko: "아가레스트 전기", aliases: ["agarest senki"] },
  { ko: "새벽의 연화", aliases: ["akatsuki no yona"] },
  { ko: "빨간망토 차차", aliases: ["akazukin chacha"] },
  { ko: "악다마 드라이브", aliases: ["akudama drive"] },
  { ko: "앨리스 or 앨리스", aliases: ["alice or alice"] },
  { ko: "앨리스소프트", aliases: ["alicesoft"] },
  { ko: "얼터 에고", aliases: ["alter ego"] },
  { ko: "아마츠츠미", aliases: ["amatsutsumi"] },
  { ko: "어나더 에덴", aliases: ["another eden"] },
  { ko: "청의 엑소시스트", aliases: ["ao no exorcist"] },
  { ko: "아오오니", aliases: ["ao oni"] },
  { ko: "아르카나 하트", aliases: ["arcana heart"] },
  { ko: "놀러 갈게!", aliases: ["asobi ni iku yo!"] },
  { ko: "아스트랄 파티", aliases: ["astral party"] },
  { ko: "부르잖아요, 아자젤 씨", aliases: ["azazel-san"] },
  { ko: "비마니", aliases: ["bemani"] },
  { ko: "바이오쇼크", aliases: ["bioshock"] },
  { ko: "블러드 플러스", aliases: ["blood+"] },
  { ko: "블루 드래곤", aliases: ["blue dragon"] },
  { ko: "목장이야기", aliases: ["bokujou monogatari"] },
  { ko: "보더랜드", aliases: ["borderlands"] },
  { ko: "보루토", aliases: ["boruto"] },
  { ko: "브레이블리 디폴트", aliases: ["bravely default"] },
  { ko: "문호와 알케미스트", aliases: ["bungou to alchemist"] },
  { ko: "카난", aliases: ["canaan"] },
  { ko: "센코롤", aliases: ["cencoroll"] },
  { ko: "지. -지구의 운동에 대하여-", aliases: ["chi."] },
  { ko: "미스타라 영웅전기", aliases: ["chronicles of mystara"] },
  { ko: "크로노 크루세이드", aliases: ["chrono crusade"] },
  { ko: "츄니즘", aliases: ["chunithm"] },
  { ko: "시나모롤", aliases: ["cinnamoroll"] },
  { ko: "클라우드 메도우", aliases: ["cloud meadow"] },
  { ko: "코에폰트", aliases: ["coefont"] },
  { ko: "코메트상", aliases: ["comet-san"] },
  { ko: "크리미널 걸즈", aliases: ["criminal girls"] },
  { ko: "크로스 앙쥬", aliases: ["cross ange"] },
  { ko: "데이트 어 라이브", aliases: ["date a live"] },
  { ko: "데드 바이 데이라이트", aliases: ["dead by daylight"] },
  { ko: "데카당스", aliases: ["decadence"] },
  { ko: "디모", aliases: ["deemo"] },
  { ko: "전자상가의 서점 아가씨", aliases: ["denki-gai"] },
  { ko: "전뇌 코일", aliases: ["dennou coil"] },
  { ko: "디트로이트: 비컴 휴먼", aliases: ["detroit"] },
  { ko: "데빌맨", aliases: ["devilman"] },
  { ko: "도그 데이즈", aliases: ["dog days"] },
  { ko: "돌핀 웨이브", aliases: ["dolphin wave"] },
  { ko: "둠", aliases: ["doom"] },
  { ko: "도로로", aliases: ["dororo"] },
  { ko: "동물전대 쥬오우저", aliases: ["doubutsu sentai zyuohger"] },
  { ko: "드래고너트", aliases: ["dragonaut"] },
  { ko: "드림 헌터 렘", aliases: ["dream hunter rem"] },
  { ko: "이스트워드", aliases: ["eastward"] },
  { ko: "에코칼립스", aliases: ["echocalypse"] },
  { ko: "영웅전기", aliases: ["eiyuu senki"] },
  { ko: "엘 샤다이", aliases: ["el shaddai"] },
  { ko: "엔텀", aliases: ["entum"] },
  { ko: "이터널 아카디아", aliases: ["eternal arcadia"] },
  { ko: "에버테일", aliases: ["evertale"] },
  { ko: "엑스 아스트리스", aliases: ["ex astris"] },
  { ko: "비인재", aliases: ["feiren zai"] },
  { ko: "포트나이트", aliases: ["fortnite"] },
  { ko: "프라가리아 메모리즈", aliases: ["fragaria memories"] },
  { ko: "프레임 암즈 걸", aliases: ["frame arms girl"] },
  { ko: "불멸의 그대에게", aliases: ["fumetsu no anata e"] },
  { ko: "풍래의 시렌", aliases: ["fuurai no shiren"] },
  { ko: "학원 아이돌마스터", aliases: ["gakuen idolmaster"] },
  { ko: "갤건", aliases: ["galgun"] },
  { ko: "암굴왕", aliases: ["gankutsuou"] },
  { ko: "은하철도의 밤", aliases: ["ginga tetsudou no yoru"] },
  { ko: "GJ부", aliases: ["gj-bu"] },
  { ko: "갓 이터", aliases: ["god eater"] },
  { ko: "기동전사 건담 GQuuuuuuX", aliases: ["gquuuuuux"] },
  { ko: "빌리와 맨디의 무시무시한 모험", aliases: ["grim adventures"] },
  { ko: "가디언 테일즈", aliases: ["guardian tales"] },
  { ko: "길티 크라운", aliases: ["guilty crown"] },
  { ko: '포켓몬', aliases: ['pokemon', 'pocket monsters', '포켓몬스터'] },
  { ko: '페이트', aliases: ['fate', 'fate/grand order', 'fate/stay night', 'fate series', 'fate/apocrypha', 'fate/kaleid liner', 'fate/extra', 'fate/strange fake', 'fate/samurai remnant'] },
  { ko: '칸코레', aliases: ['kancolle', 'kantai collection', '함대 컬렉션'] },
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
  { ko: '퍼니싱: 그레이 레이븐', aliases: ['pgr', 'punishing: gray raven', 'punishing gray raven'] },
  { ko: '록맨', aliases: ['mega man', 'megaman', 'rockman'] },
  { ko: '젠레스 존 제로', aliases: ['zenless zone zero', 'zzz'] },
  { ko: '유희왕', aliases: ['yu-gi-oh!', 'yu-gi-oh', 'yugioh'] },
  { ko: '홀로라이브', aliases: ['hololive'] },
  { ko: '보컬로이드', aliases: ['vocaloid'] },
  { ko: '클로저스', aliases: ['closers'] },
  { ko: '던전앤파이터', aliases: ['dungeon and fighter', 'dungeon fighter online', 'dnf'] },
  { ko: '디지몬', aliases: ['digimon'] },
  { ko: '프리큐어', aliases: ['precure', 'pretty cure'] },
  { ko: '러브라이브', aliases: ['love live!', 'love live'] },
  { ko: '뱅드림', aliases: ['bang dream!', 'bang dream', 'bandori'] },
  { ko: '나루토', aliases: ['naruto'] },
  { ko: '드래곤볼', aliases: ['dragon ball'] },
  { ko: '세일러문', aliases: ['sailor moon', 'bishoujo senshi sailor moon'] },
  { ko: '쿠키런', aliases: ['cookie run'] },
  { ko: '리버스: 1999', aliases: ['reverse:1999'] },
  { ko: '록맨', aliases: ['mega man'] },
  { ko: '퍼니싱: 그레이 레이븐', aliases: ['pgr'] },
  { ko: '섬란 카구라', aliases: ['senran kagura'] },
  { ko: '세계수의 미궁', aliases: ['sekaiju'] },
  { ko: '테일즈', aliases: ['tales'] },
  { ko: '라그나로크 온라인', aliases: ['ragnarok online'] },
  { ko: '도쿄 방과후 서모너즈', aliases: ['housamo'] },
  { ko: '체인소 맨', aliases: ['chainsaw man'] },
  { ko: '버튜버', aliases: ['vtuber', 'virtual youtuber', '버츄얼 유튜버', '버추얼 유튜버'] },
  { ko: '엘소드', aliases: ['elsword'] },
  { ko: '라스트 오리진', aliases: ['last origin'] },
  { ko: '붕괴3rd', aliases: ['honkai impact'] },
  { ko: '에이펙스 레전드', aliases: ['apex legends'] },
  { ko: '함선소녀 R', aliases: ['warship girls r'] },
  { ko: '퀸즈 블레이드', aliases: ['queen\'s blade'] },
  { ko: '스컬걸즈', aliases: ['skullgirls'] },
  { ko: '스트리트 파이터', aliases: ['street fighter'] },
  { ko: '별의 커비', aliases: ['kirby'] },
  { ko: '무기미도', aliases: ['path to nowhere'] },
  { ko: '장송의 프리렌', aliases: ['sousou no frieren'] },
  { ko: '엘든 링', aliases: ['elden ring'] },
  { ko: '우미네코 울 적에', aliases: ['umineko'] },
  { ko: '길티기어', aliases: ['guilty gear'] },
  { ko: '파이널 판타지', aliases: ['final fantasy'] },
  { ko: '디즈니', aliases: ['disney'] },
  { ko: '스텔라 소라', aliases: ['stella sora'] },
  { ko: '마법소녀 마도카☆마기카', aliases: ['madoka magica'] },
  { ko: '니지산지', aliases: ['nijisanji'] },
  { ko: '소드 아트 온라인', aliases: ['sao'] },
  { ko: '뿌요뿌요', aliases: ['puyopuyo'] },
  { ko: '퍼즐앤드래곤', aliases: ['p&d'] },
  { ko: '초차원게임 넵튠', aliases: ['neptunia'] },
  { ko: '헬테이커', aliases: ['helltaker'] },
  { ko: '마블', aliases: ['marvel'] },
  { ko: '마계전기 디스가이아', aliases: ['disgaea'] },
  { ko: '파이널 판타지 14', aliases: ['ff14'] },
  { ko: '프로젝트 디바', aliases: ['diva'] },
  { ko: '나의 히어로 아카데미아', aliases: ['boku no hero academia'] },
  { ko: '전국 바사라', aliases: ['sengoku basara'] },
  { ko: '페르소나', aliases: ['persona'] },
  { ko: '젤다의 전설', aliases: ['zelda'] },
  { ko: '스탠드 (죠죠)', aliases: ['stand'] },
  { ko: '트릭컬', aliases: ['trickcal'] },
  { ko: '동물의 숲', aliases: ['animal crossing'] },
  { ko: '보석의 나라', aliases: ['houseki no kuni'] },
  { ko: '죠죠의 기묘한 모험', aliases: ['jojo'] },
  { ko: '달링 인 더 프랑키스', aliases: ['darling in the franxx'] },
  { ko: '팬티 & 스타킹', aliases: ['psg'] },
  { ko: '도검난무', aliases: ['touken ranbu'] },
  { ko: '코노스바', aliases: ['konosuba'] },
  { ko: '귀멸의 칼날', aliases: ['kimetsu no yaiba'] },
  { ko: 'Re:제로', aliases: ['re:zero'] },
  { ko: '주술회전', aliases: ['jujutsu kaisen'] },
  { ko: '델타룬', aliases: ['deltarune'] },
  { ko: '엔젤 비트!', aliases: ['angel beats!'] },
  { ko: '어몽 어스', aliases: ['among us'] },
  { ko: '페르소나 5', aliases: ['persona 5'] },
  { ko: '팀 포트리스 2', aliases: ['tf2'] },
  { ko: '마물 소녀 도감', aliases: ['monster girl encyclopedia'] },
  { ko: '킹덤 하츠', aliases: ['kingdom hearts'] },
  { ko: '슈퍼 마리오', aliases: ['mario'] },
  { ko: '킹 오브 파이터즈', aliases: ['kof'] },
  { ko: '마법소녀 리리컬 나노하', aliases: ['nanoha'] },
  { ko: '도로헤도로', aliases: ['dorohedoro'] },
  { ko: '어메이징 디지털 서커스', aliases: ['the amazing digital circus'] },
  { ko: '엑스맨', aliases: ['x-men'] },
  { ko: '드래곤 퀘스트 3', aliases: ['dq3'] },
  { ko: '오모리', aliases: ['omori'] },
  { ko: '섀도우버스', aliases: ['shadowverse'] },
  { ko: '뉴 카니발', aliases: ['nu carnival'] },
  { ko: '뉴럴 클라우드', aliases: ['neural cloud'] },
  { ko: '인피니티 니키', aliases: ['infinity nikki'] },
  { ko: '프로젝트 도쿄 돌스', aliases: ['project tokyo dolls'] },
  { ko: '프로젝트 볼티지', aliases: ['project voltage'] },
  { ko: '신격의 바하무트', aliases: ['shingeki no bahamut'] },
  { ko: '히다마리 스케치', aliases: ['hidamari sketch'] },
  { ko: '쇼 바이 락!!', aliases: ['show by rock!!'] },
  { ko: '드래곤 퀘스트 11', aliases: ['dq11'] },
  { ko: '데드 오어 얼라이브', aliases: ['doa'] },
  { ko: '푸른 강철의 아르페지오', aliases: ['aoki hagane no arpeggio'] },
  { ko: '나소흑전기', aliases: ['the legend of luo xiaohei'] },
  { ko: '이환', aliases: ['nte'] },
  { ko: 'VRChat', aliases: ['vrchat'] },
  { ko: '베르세르크', aliases: ['berserk'] },
  { ko: '연희무쌍', aliases: ['koihime musou'] },
  { ko: '시노앨리스', aliases: ['sinoalice'] },
  { ko: '문호 스트레이독스', aliases: ['bungou stray dogs'] },
  { ko: '데빌 메이 크라이', aliases: ['devil may cry'] },
  { ko: '러브 앤 딥스페이스', aliases: ['love and deepspace'] },
  { ko: 'DC 코믹스', aliases: ['dc'] },
  { ko: '월희', aliases: ['tsukihime'] },
  { ko: '그노시아', aliases: ['gnosia'] },
  { ko: '이누야샤', aliases: ['inuyasha'] },
  { ko: '이상한 나라의 앨리스', aliases: ['alice in wonderland'] },
  { ko: '미사이드', aliases: ['miside'] },
  { ko: '라이브 어 히어로', aliases: ['live a hero'] },
  { ko: '여신전생', aliases: ['megami tensei'] },
  { ko: '아마레토의 여름', aliases: ['amaretto-no-natsu'] },
  { ko: '브라운더스트', aliases: ['brown dust'] },
  { ko: '시스터 프린세스', aliases: ['sister princess'] },
  { ko: '세븐스 드래곤', aliases: ['7th dragon'] },
  { ko: '스티븐 유니버스', aliases: ['steven universe'] },
  { ko: '블랙서바이벌', aliases: ['black survival'] },
  { ko: '후나무세아', aliases: ['funamusea'] },
  { ko: '니어: 오토마타', aliases: ['nier:automata'] },
  { ko: '메타포: 리판타지오', aliases: ['metaphor: refantazio'] },
  { ko: '크로노 트리거', aliases: ['chrono trigger'] },
  { ko: '던전밥', aliases: ['dungeon meshi'] },
  { ko: '피크민', aliases: ['pikmin'] },
  { ko: '메이드 인 어비스', aliases: ['made in abyss'] },
  { ko: '드래곤 퀘스트 5', aliases: ['dq5'] },
  { ko: '모빌슈트', aliases: ['mobile suit'] },
  { ko: '몬스터 아가씨가 있는 일상', aliases: ['monster musume'] },
  { ko: '파이널 판타지 7', aliases: ['ff7'] },
  { ko: '요도왕', aliases: ['aotu world'] },
  { ko: '에일리언 스테이지', aliases: ['alien stage'] },
  { ko: '코바야시네 메이드래곤', aliases: ['maidragon'] },
  { ko: '다크스토커즈', aliases: ['darkstalkers'] },
  { ko: '카미츠바키 스튜디오', aliases: ['kamitsubaki studio'] },
  { ko: '투하트', aliases: ['to heart'] },
  { ko: '네코파라', aliases: ['nekopara'] },
  { ko: '발로란트', aliases: ['valorant'] },
  { ko: '언더테일', aliases: ['undertale'] },
  { ko: '마인크래프트', aliases: ['minecraft'] },
  { ko: '요괴워치', aliases: ['youkai watch'] },
  { ko: '디그리즈 오브 루디티', aliases: ['degrees of lewdity'] },
  { ko: '고깔모자의 아틀리에', aliases: ['tongari boushi no atelier'] },
  { ko: '어둠의 실력자가 되고 싶어서!', aliases: ['kagejitsu'] },
  { ko: '클래시컬로이드', aliases: ['classicaloid'] },
  { ko: '일기당천', aliases: ['ikkitousen'] },
  { ko: '환상수호전', aliases: ['suikoden'] },
  { ko: '두근두근 문예부', aliases: ['doki doki literature club'] },
  { ko: '동기쨩', aliases: ['douki-chan'] },
  { ko: '블랙 라군', aliases: ['black lagoon'] },
  { ko: '철권', aliases: ['tekken'] },
  { ko: '타이거 & 버니', aliases: ['tiger & bunny'] },
  { ko: '해즈빈 호텔', aliases: ['hazbin hotel'] },
  { ko: '걸즈 밴드 크라이', aliases: ['girls band cry'] },
  { ko: '아크 더 래드', aliases: ['arc the lad'] },
  { ko: '브레스 오브 파이어', aliases: ['breath of fire'] },
  { ko: '언더 나이트 인버스', aliases: ['under night in-birth'] },
  { ko: '드래곤 퀘스트 4', aliases: ['dq4'] },
  { ko: '판타시 스타 온라인 2', aliases: ['pso2'] },
  { ko: '메이드 인 와리오', aliases: ['warioware'] },
  { ko: '사신짱 드롭킥', aliases: ['jashin-chan dropkick'] },
  { ko: '미해결사건부', aliases: ['tears of themis'] },
  { ko: '일하는 세포', aliases: ['hataraku saibou'] },
  { ko: '트랜스포머', aliases: ['transformers'] },
  { ko: '소울이터', aliases: ['soul eater'] },
  { ko: '원펀맨', aliases: ['one-punch man'] },
  { ko: '앙상블 스타즈!', aliases: ['ensemble stars!'] },
  { ko: '크로노 크로스', aliases: ['chrono cross'] },
  { ko: '소닉', aliases: ['sonic'] },
  { ko: '단다단', aliases: ['dandadan'] },
  { ko: '헤븐 번즈 레드', aliases: ['heaven burns red'] },
  { ko: '성검전설 3', aliases: ['seiken densetsu 3'] },
  { ko: '다커 댄 블랙', aliases: ['darker than black'] },
  { ko: '드래그 온 드라군', aliases: ['drag-on dragoon'] },
  { ko: '음양사', aliases: ['onmyoji'] },
  { ko: '아르케아', aliases: ['arcaea'] },
  { ko: '에즈월드', aliases: ['eddsworld'] },
  { ko: '페이즈 커넥트', aliases: ['Phase Connect'] },
  { ko: '블랙 소울즈', aliases: ['black souls'] },
  { ko: '유니콘 오버로드', aliases: ['unicorn overlord'] },
  { ko: '시끌별 녀석들', aliases: ['urusei yatsura'] },
  { ko: '닷핵', aliases: ['.hack//'] },
  { ko: '드림 C 클럽', aliases: ['dream c club'] },
  { ko: '데스노트', aliases: ['death note'] },
  { ko: 'Ib', aliases: ['ib'] },
  { ko: '발더스 게이트', aliases: ['baldur\'s gate'] },
  { ko: '페르소나 4', aliases: ['persona 4'] },
  { ko: '오딘 스피어', aliases: ['odin sphere'] },
  { ko: '프린세스 프린시펄', aliases: ['princess principal'] },
  { ko: '어떤 마술의 금서목록', aliases: ['toaru majutsu no index'] },
  { ko: '강철의 연금술사', aliases: ['fma'] },
  { ko: '사이버펑크', aliases: ['cyberpunk'] },
  { ko: '후타고히메', aliases: ['futagohime'] },
  { ko: '푸른 뇌정 건볼트', aliases: ['gunvolt'] },
  { ko: '파이널 판타지 10', aliases: ['ff10'] },
  { ko: '길모퉁이 마족', aliases: ['machikado mazoku'] },
  { ko: 'CeVIO', aliases: ['cevio'] },
  { ko: '단간론파', aliases: ['danganronpa'] },
  { ko: '암즈', aliases: ['arms'] },
  { ko: '시라카미 후부키', aliases: ['shirakami fubuki'] },
  { ko: '이나즈마 일레븐', aliases: ['inazuma eleven'] },
  { ko: '유유백서', aliases: ['yu yu hakusho'] },
  { ko: '천원돌파 그렌라간', aliases: ['ttgl'] },
  { ko: '블레이블루', aliases: ['blazblue'] },
  { ko: '아케인', aliases: ['arcane'] },
  { ko: '에반게리온', aliases: ['evangelion'] },
  { ko: '고블린 슬레이어', aliases: ['goblin slayer!'] },
  { ko: '두라대륙', aliases: ['douluo dalu'] },
  { ko: '아르 토네리코', aliases: ['ar tonelico'] },
  { ko: '아머드 코어 6', aliases: ['armored core vi'] },
  { ko: '진격의 거인', aliases: ['shingeki no kyojin'] },
  { ko: '마비노기', aliases: ['mabinogi'] },
  { ko: '마더 2', aliases: ['mother 2'] },
  { ko: 'RWBY', aliases: ['rwby'] },
  { ko: '약속의 네버랜드', aliases: ['yakusoku no neverland'] },
  { ko: '소녀 종말 여행', aliases: ['shoujo shuumatsu ryokou'] },
  { ko: '기어와라! 냐루코 양', aliases: ['nyaruko-san'] },
  { ko: '일곱 개의 대죄', aliases: ['nanatsu no taizai'] },
  { ko: '메탈 기어', aliases: ['metal gear'] },
  { ko: '헬루바 보스', aliases: ['helluva boss'] },
  { ko: '몬무스 퀘스트!', aliases: ['mon-musu quest!'] },
  { ko: '마오유우', aliases: ['maoyuu'] },
  { ko: '란마 1/2', aliases: ['ranma 1/2'] },
  { ko: '드래곤 퀘스트 6', aliases: ['dq6'] },
  { ko: '파워퍼프걸', aliases: ['ppg'] },
  { ko: '파이널 판타지 9', aliases: ['ff9'] },
  { ko: '페이퍼 마리오', aliases: ['paper mario'] },
  { ko: '아즈망가 대왕', aliases: ['azumanga daioh'] },
  { ko: '드래곤즈 크라운', aliases: ['dragon\'s crown'] },
  { ko: '하울의 움직이는 성', aliases: ['howl no ugoku shiro'] },
  { ko: '노 게임 노 라이프', aliases: ['no game no life'] },
  { ko: '로그 호라이즌', aliases: ['log horizon'] },
  { ko: '하트캐치 프리큐어!', aliases: ['heartcatch precure!'] },
  { ko: '건담 빌드 다이버즈', aliases: ['gundam build divers'] },
  { ko: '시문', aliases: ['simoun'] },
  { ko: '헬싱', aliases: ['hellsing'] },
  { ko: '프린세스 츄츄', aliases: ['princess tutu'] },
  { ko: '겨울왕국', aliases: ['frozen'] },
  { ko: '마기', aliases: ['magi'] },
  { ko: '캐슬바니아', aliases: ['castlevania'] },
  { ko: '오버로드', aliases: ['overlord'] },
  { ko: '파이널 판타지 택틱스', aliases: ['fft'] },
  { ko: '카게로우 프로젝트', aliases: ['kagerou project'] },
  { ko: '코드 기아스', aliases: ['code geass'] },
  { ko: '드래곤 퀘스트 8', aliases: ['dq8'] },
  { ko: '마녀 배달부 키키', aliases: ['majo no takkyuubin'] },
  { ko: '닥터 스톤', aliases: ['dr. stone'] },
  { ko: '칭송받는 자', aliases: ['utawarerumono'] },
  { ko: '그라비티 러쉬', aliases: ['gravity daze'] },
  { ko: '심포기어', aliases: ['symphogear'] },
  { ko: '초 가구야 공주!', aliases: ['cho kaguya-hime!'] },
  { ko: '동화', aliases: ['fairy tale character'] },
  { ko: '케이팝 데몬 헌터스', aliases: ['kpop demon hunters'] },
  { ko: '샤이닝 니키', aliases: ['shining nikki'] },
  { ko: '사카모토 데이즈', aliases: ['sakamoto days'] },
  { ko: '냥코 대전쟁', aliases: ['nyanko daisensou'] },
  { ko: '바이오하자드', aliases: ['resident evil'] },
  { ko: '프리파라', aliases: ['pripara'] },
  { ko: '사운드 볼텍스', aliases: ['sound voltex'] },
  { ko: '아틀리에', aliases: ['atelier'] },
  { ko: '드래곤 퀘스트 10', aliases: ['dq10'] },
  { ko: '마법소녀 육성계획', aliases: ['mahoiku'] },
  { ko: '마더', aliases: ['mother'] },
  { ko: '드라마티컬 머더', aliases: ['dramatical murder'] },
  { ko: '어설트 릴리', aliases: ['assault lily'] },
  { ko: '천년전쟁 아이기스', aliases: ['sennen sensou aigis'] },
  { ko: '룬 팩토리', aliases: ['rune factory'] },
  { ko: '투 비 히어로 X', aliases: ['to be hero x'] },
  { ko: '스즈미야 하루히', aliases: ['suzumiya haruhi'] },
  { ko: '뮤즈 대시', aliases: ['muse dash'] },
  { ko: '스트리노바', aliases: ['strinova'] },
  { ko: '쿠노이치 츠바키의 속마음', aliases: ['kunoichi tsubaki no mune no uchi'] },
  { ko: '명탐정 코난', aliases: ['meitantei conan'] },
  { ko: '월드 플리퍼', aliases: ['world flipper'] },
  { ko: '파이널 판타지 6', aliases: ['ff6'] },
  { ko: '전국무쌍', aliases: ['sengoku musou'] },
  { ko: '토탈리 스파이즈', aliases: ['totally spies!'] },
  { ko: '미나미가', aliases: ['minami-ke'] },
  { ko: '레인보우 식스 시즈', aliases: ['rainbow six siege'] },
  { ko: '성검전설 2', aliases: ['seiken densetsu 2'] },
  { ko: '캐릭캐릭 체인지', aliases: ['shugo chara!'] },
  { ko: '사가', aliases: ['saga'] },
  { ko: '하얀고양이 프로젝트', aliases: ['shironeko project'] },
  { ko: '오사마 랭킹', aliases: ['ousama ranking'] },
  { ko: '스파이 패밀리', aliases: ['spy x family'] },
  { ko: '은혼', aliases: ['gintama'] },
  { ko: '하데스', aliases: ['hades'] },
  { ko: '그란디아', aliases: ['grandia'] },
  { ko: '신화', aliases: ['mythology'] },
  { ko: '니키', aliases: ['nikki'] },
  { ko: '마우스워싱', aliases: ['mouthwashing'] },
  { ko: '취성의 가르간티아', aliases: ['suisei no gargantia'] },
  { ko: '스텔라이브', aliases: ['stellive'] },
  { ko: '브이스포', aliases: ['vspo', 'vspo!'] },
  { ko: '왁타버스', aliases: ['waktaverse'] },
  { ko: '아이돌 코프', aliases: ['idol corp'] },
  { ko: '홀로스타즈', aliases: ['holostars'] },
  { ko: 'KMNZ', aliases: ['kmnz'] },
  { ko: '네오포르테', aliases: ['neo-porte', 'neo porte'] },
  { ko: '프로덕션 카와이', aliases: ['production kawaii'] },
  { ko: "나나분노 니쥬니", aliases: ["22/7"] },
  { ko: "우타우", aliases: ["UTAU"] },
  { ko: "프리!", aliases: ["Free!"] },
  { ko: "에이전트 아이카", aliases: ["AIKa"] },
  { ko: "드래곤 퀘스트 빌더즈 2", aliases: ["dqb2"] },
  { ko: "신라만상", aliases: ["shinrabanshou"] },
  { ko: "월요일의 타와와", aliases: ["tawawa"] },
  { ko: "유감 여간부 블랙 제너럴 씨", aliases: ["zannen onna-kanbu black general-san"] },
  { ko: "에스파", aliases: ["aespa"] },
  { ko: "그림노츠", aliases: ["grimms notes"] },
  { ko: "옥토패스 트래블러", aliases: ["octopath traveler"] },
  { ko: "도망 잘 치는 도련님", aliases: ["nige jouzu no wakagimi"] },
  { ko: "치이카와", aliases: ["chiikawa"] },
  { ko: "슬레이 더 스파이어", aliases: ["slay the spire"] },
  { ko: "극한탈출", aliases: ["kyokugen dasshutsu"] },
  { ko: "닌자 거북이", aliases: ["tmnt"] },
  { ko: "아마기 브릴리언트 파크", aliases: ["amaburi"] },
  { ko: "케무리쿠사", aliases: ["kemurikusa"] },
  { ko: "백야극광", aliases: ["alchemy stars"] },
  { ko: "스토푸리", aliases: ["stpri"] },
  { ko: "작혼", aliases: ["mahjong soul"] },
  { ko: "제5인격", aliases: ["identity v"] },
  { ko: "두칠괴담", aliases: ["touqi guaitan"] },
  { ko: "SSSS.다이나제논", aliases: ["SSSS.DYNAZENON"] },
  { ko: "SSSS.그리드맨", aliases: ["SSSS.GRIDMAN"] },
  { ko: "국기무스메", aliases: ["kokkimusume"] },
  { ko: "프로젝트 세카이", aliases: ["project sekai"] },
  { ko: "프라이데이 나이트 펑킨", aliases: ["friday night funkin'"] },
  { ko: "콜 오브 듀티: 모던 워페어 2", aliases: ["modern warfare 2"] },
  { ko: "트위스티드 원더랜드", aliases: ["twisted wonderland"] },
  { ko: "할로우 나이트", aliases: ["hollow knight"] },
  { ko: "인류는 쇠퇴했습니다", aliases: ["jintai"] },
  { ko: "아이스 클라이머", aliases: ["ice climber"] },
  { ko: "랜달의 친구들", aliases: ["randal's friends"] },
  { ko: "하늘의 유실물", aliases: ["sora no otoshimono"] },
  { ko: "두근두근! 프리큐어", aliases: ["dokidoki! precure"] },
  { ko: "발할라", aliases: ["VA-11 HALL-A"] },
  { ko: "봉래인형", aliases: ["dipp"] },
  { ko: "마이 리틀 포니", aliases: ["my little pony"] },
  { ko: "영웅전설", aliases: ["eiyuu densetsu"] },
  { ko: "엘펜리트", aliases: ["elfen lied"] },
  { ko: "메이플스토리", aliases: ["maplestory"] },
  { ko: "최근 고용한 메이드가 수상하다", aliases: ["saikin yatotta maid ga ayashii"] },
  { ko: "피어 앤 헝거", aliases: ["fear & hunger"] },
  { ko: "벼랑 위의 포뇨", aliases: ["ponyo"] },
  { ko: "엔더 릴리즈", aliases: ["ender lilies"] },
  { ko: "드래곤 퀘스트 VII", aliases: ["dq7"] },
  { ko: "약사의 혼잣말", aliases: ["kusuriya no hitorigoto"] },
  { ko: "책벌레의 하극상", aliases: ["honzuki no gekokujou"] },
  { ko: "아픈 건 싫으니까 방어력에 올인하려고 합니다", aliases: ["bofuri"] },
  { ko: "링크! 라이크! 러브 라이브!", aliases: ["Link! Like! Love Live!"] },
  { ko: "샤이", aliases: ["SHY"] },
  { ko: "카논", aliases: ["Kanon"] },
  { ko: "아리아", aliases: ["ARIA"] },
  { ko: "Yes! 프리큐어 5", aliases: ["yes! precure 5"] },
  { ko: "파이널 판타지 XII", aliases: ["ff12"] },
  { ko: "호오즈키의 냉철", aliases: ["hoozuki no reitetsu"] },
  { ko: "주선", aliases: ["zhu xian"] },
  { ko: "메카니컬 버디 유니버스", aliases: ["mechanical buddy universe"] },
  { ko: "니디 걸 오버도즈", aliases: ["needy girl overdose"] },
  { ko: "워킹!!", aliases: ["WORKING!!"] },
  { ko: "모노노케 히메", aliases: ["mononoke hime"] },
  { ko: "백성녀와 흑목사", aliases: ["shiro seijo to kuro bokushi"] },
  { ko: "스위트 프리큐어♪", aliases: ["suite precure"] },
  { ko: "보살펴주는 여우 센코 씨", aliases: ["sewayaki kitsune no senko-san"] },
  { ko: "킬 미 베이비", aliases: ["kill me baby"] },
  { ko: "서머 포켓츠", aliases: ["Summer Pockets"] },
  { ko: "뉴 게임!", aliases: ["NEW GAME!"] },
  { ko: "오! 나의 여신님", aliases: ["aa megami-sama"] },
  { ko: "블랙★록 슈터", aliases: ["black rock shooter"] },
  { ko: "드래곤 퀘스트", aliases: ["dragon quest"] },
  { ko: "제로의 사역마", aliases: ["zero no tsukaima"] },
  { ko: "전생했더니 슬라임이었던 건에 대하여", aliases: ["tensura", "tensei shitara slime datta ken"] },
  { ko: "교향시편 에우레카 세븐", aliases: ["eureka seven"] },
  { ko: "오오카미", aliases: ["ookami"] },
  { ko: "블랙 클로버", aliases: ["black clover"] },
  { ko: "카우보이 비밥", aliases: ["cowboy bebop"] },
  { ko: "타이탄폴 2", aliases: ["titanfall 2"] },
  { ko: "제노기어스", aliases: ["xenogears"] },
  { ko: "섀도 하우스", aliases: ["shadows house"] },
  { ko: "스타 오션", aliases: ["star ocean"] },
  { ko: "엘프 씨는 살을 뺄 수 없어.", aliases: ["elf-san wa yaserarenai."] },
  { ko: "완다와 거상", aliases: ["shadow of the colossus"] },
  { ko: "환일의 요하네", aliases: ["genjitsu no yohane"] },
  { ko: "더티 페어", aliases: ["dirty pair"] },
  { ko: "좀비 랜드 사가", aliases: ["zombie land saga"] },
  { ko: "사무라이 스피리츠", aliases: ["samurai spirits"] },
  { ko: "스텔라 블레이드", aliases: ["stellar blade"] },
  { ko: "마녀의 여행", aliases: ["majo no tabitabi"] },
  { ko: "몬스터 헌터 와일즈", aliases: ["monster hunter wilds"] },
  { ko: "투파창궁", aliases: ["doupo cangqiong"] },
  { ko: "카드캡터 사쿠라", aliases: ["cardcaptor sakura"] },
  { ko: "블리치", aliases: ["bleach"] },
  { ko: "쿠니오군", aliases: ["kunio-kun"] },
  { ko: "리코리스 리코일", aliases: ["lycoris recoil"] },
  { ko: "멋진 징조들", aliases: ["good omens"] },
  { ko: "연연 프로젝트", aliases: ["len'en"] },
  { ko: "클레이모어", aliases: ["claymore"] },
  { ko: "키노의 여행", aliases: ["kino no tabi"] },
  { ko: "워킹!!", aliases: ["Working!!"] },
  { ko: "파이널 판타지 XVI", aliases: ["ff16"] },
  { ko: "주문은 토끼입니까?", aliases: ["gochiusa"] },
  { ko: "파이널 파이트", aliases: ["final fight"] },
  { ko: "키드 이카루스", aliases: ["kid icarus"] },
  { ko: "팡야", aliases: ["pangya"] },
  { ko: "스틸 볼 런", aliases: ["sbr"] },
  { ko: "던전에서 만남을 추구하면 안 되는 걸까", aliases: ["danmachi"] },
  { ko: "건슬링거 걸", aliases: ["gunslinger girl"] },
  { ko: "광익전희 엑스티아", aliases: ["exs-tia"] },
  { ko: "기억관리국", aliases: ["false memory"] },
  { ko: "크툴루 신화", aliases: ["cthulhu mythos"] },
  { ko: "사일런트 힐", aliases: ["silent hill"] },
  { ko: "니지우라 메이드", aliases: ["nijiura maids"] },
  { ko: "슈퍼 뒤에서 담배 피우는 두 사람", aliases: ["super no ura de yani suu futari"] },
  { ko: "데빌 서바이버", aliases: ["devil survivor"] },
  { ko: "무한도시 NO.6", aliases: ["no.6"] },
  { ko: "신비의 제왕", aliases: ["lord of the mysteries"] },
  { ko: "개구리 중사 케로로", aliases: ["keroro gunsou"] },
  { ko: "드라갈리아 로스트", aliases: ["dragalia lost"] },
  { ko: "식물 vs 좀비", aliases: ["plants vs. zombies", "plants vs zombies"] },
  { ko: "볼트론", aliases: ["voltron"] },
  { ko: "디제이맥스", aliases: ["djmax"] },
  { ko: "반조와 카주이의 대모험", aliases: ["banjo-kazooie"] },
  { ko: "아카메가 벤다!", aliases: ["akame ga kill!"] },
  { ko: "듀오링고", aliases: ["duolingo"] },
  { ko: "SK8 더 인피니티", aliases: ["sk8"] },
  { ko: "컬트 오브 더 램", aliases: ["cult of the lamb"] },
  { ko: "세계정복 ~모략의 즈베즈다~", aliases: ["sekai seifuku"] },
  { ko: "드래곤즈 도그마", aliases: ["dragon's dogma"] },
  { ko: "헌터×헌터", aliases: ["hunter x hunter"] },
  { ko: "드리프터즈", aliases: ["drifters"] },
  { ko: "북두의 권", aliases: ["hokuto no ken"] },
  { ko: "고양이와 치요", aliases: ["neko to chiyo"] },
  { ko: "덕 헌트", aliases: ["duck hunt"] },
  { ko: "마녀의 집", aliases: ["majo no ie"] },
  { ko: "진시명월", aliases: ["qinshi mingyue"] },
  { ko: "세이버 마리오넷 J", aliases: ["saber j"] },
  { ko: "톰과 제리", aliases: ["tom and jerry"] },
  { ko: "황천의 츠가이", aliases: ["yomi no tsugai"] },
  { ko: "버니 가든", aliases: ["bunny garden"] },
  { ko: "미뇽", aliases: ["mignon"] },
  { ko: "리틀 위치 노베타", aliases: ["little witch nobeta"] },
  { ko: "리틀 트윈 스타", aliases: ["little twin stars"] },
  { ko: "프레디의 피자가게", aliases: ["fnaf"] },
  { ko: "스타듀 밸리", aliases: ["stardew valley"] },
  { ko: "에픽세븐", aliases: ["epic seven"] },
  { ko: "해피 트리 프렌즈", aliases: ["happy tree friends"] },
  { ko: "파니포니", aliases: ["pani poni"] },
  { ko: "아이돌리쉬 세븐", aliases: ["idolish7"] },
  { ko: "택틱스", aliases: ["tactics"] },
  { ko: "에어", aliases: ["air"] },
  { ko: "아쿠아리온", aliases: ["aquarion"] },
  { ko: "몬스터 헌터", aliases: ["monster hunter"] },
  { ko: "이것은 좀비입니까?", aliases: ["korezom"] },
  { ko: "사운드 호라이즌", aliases: ["sound horizon"] },
  { ko: "하이랄 워리어스", aliases: ["hyrule warriors"] },
  { ko: "식물어", aliases: ["the tale of food"] },
  { ko: "기븐", aliases: ["given"] },
  { ko: "비스타즈", aliases: ["beastars"] },
  { ko: "8월의 신데렐라 나인", aliases: ["hachigatsu no cinderella nine"] },
  { ko: "고스트 트릭", aliases: ["ghost trick"] },
  { ko: "제로부터 시작하는 마법의 서", aliases: ["zero kara hajimeru mahou no sho"] },
  { ko: "마남 이치", aliases: ["madan no ichi"] },
  { ko: "나타지마동강세", aliases: ["nezha zhi motong jiangshi"] },
  { ko: "팬텀 오브 더 킬", aliases: ["phantom of the kill"] },
  { ko: "골든 카무이", aliases: ["golden kamuy"] },
  { ko: "푸드코트에서, 내일 또 봐.", aliases: ["food court"] },
  { ko: "엑스블레이즈", aliases: ["xblaze"] },
  { ko: "닌텐도", aliases: ["nintendo"] },
  { ko: "킬라킬", aliases: ["kill la kill"] },
  { ko: "충사", aliases: ["mushishi"] },
  { ko: "칸나기", aliases: ["kannagi"] },
  { ko: "프리!", aliases: ["free!"] },
  { ko: "철야의 노래", aliases: ["yofukashi no uta"] },
  { ko: "기동전사 건담 GQuuuuuuX", aliases: ["gundam gquuuuuux"] },
  { ko: "비와 너와", aliases: ["ame to kimi to"] },
  { ko: "톱을 노려라 2!", aliases: ["top wo nerae 2!"] },
  { ko: "천체의 메소드", aliases: ["sora no method"] },
  { ko: "흑마법 연구소", aliases: ["kuromahou kenkyuujo"] },
  { ko: "원샷", aliases: ["oneshot"] },
  { ko: "사이퍼즈", aliases: ["cyphers"] },
  { ko: "하이바네 연맹", aliases: ["haibane"] },
  { ko: "마법소녀를 동경해서", aliases: ["mahou shoujo ni akogarete"] },
  { ko: "얏타맨", aliases: ["yatterman"] },
  { ko: "천지무용!", aliases: ["tenchi muyou!"] },
  { ko: "용기폭발 뱅브레이번", aliases: ["bang bravern"] },
  { ko: "2025 희년", aliases: ["jubilee 2025"] },
  { ko: "나나시잉크", aliases: ["Nanashi Inc."] },
  { ko: "파이널 판타지 IV", aliases: ["ff4"] },
  { ko: "플라워 나이트 걸", aliases: ["flower knight girl"] },
  { ko: "퀸즈 블레이드", aliases: ["queen's blade"] },
  { ko: "마스터 오브 이터니티", aliases: ["master of eternity"] },
  { ko: "진삼국무쌍", aliases: ["shin sangoku musou", "dynasty warriors"] },
  { ko: "닷핵", aliases: [".hack"] },
  { ko: "몬스터 스트라이크", aliases: ["monster strike"] },
  { ko: "천화백검", aliases: ["tenka hyakken"] },
  { ko: "듀얼 마스터즈", aliases: ["duel masters"] },
  { ko: "위크로스", aliases: ["wixoss"] },
  { ko: "봄버걸", aliases: ["bombergirl"] },
  { ko: "킹스레이드", aliases: ["king's raid"] },
  { ko: "오소마츠상", aliases: ["osomatsu-san"] },
  { ko: "카오스 제로 나이트메어", aliases: ["chaos zero nightmare"] },
  { ko: "황금의 태양", aliases: ["golden sun"] },
  { ko: "메기도72", aliases: ["megido72"] },
  { ko: "전국오토메", aliases: ["sengoku otome"] },
  { ko: "드래곤즈 크라운", aliases: ["dragon's crown"] },
  { ko: "워크래프트", aliases: ["warcraft"] },
  { ko: "하이스쿨 DxD", aliases: ["high school dxd"] },
  { ko: "레프트 4 데드", aliases: ["left 4 dead"] },
  { ko: "팝픈뮤직", aliases: ["pop'n music"] },
  { ko: "남자 고교생의 일상", aliases: ["danshi koukousei"] },
  { ko: "타워 오브 판타지", aliases: ["tower of fantasy"] },
  { ko: "닌자라", aliases: ["ninjala"] },
  { ko: "소울칼리버", aliases: ["soulcalibur"] },
  { ko: "방과후의 플레이아데스", aliases: ["houkago no pleiades"] },
  { ko: "에이전트 아이카", aliases: ["agent aika"] },
  { ko: "가정교사 히트맨 리본", aliases: ["reborn"] },
  { ko: "천막의 자두가르", aliases: ["tenmaku no jaadugar"] },
  { ko: "도나도나", aliases: ["dohna dohna"] },
  { ko: "도타", aliases: ["dota"] },
  { ko: "신비한 바다의 나디아", aliases: ["nadia"] },
  { ko: "닌자고", aliases: ["ninjago"] },
  { ko: "이스", aliases: ["ys"] },
  { ko: "영원한 7일의 도시", aliases: ["forever 7th capital"] },
  { ko: "마법기사 레이어스", aliases: ["rayearth"] },
  { ko: "스노우 브레이크", aliases: ["snowbreak"] },
  { ko: "역전재판", aliases: ["ace attorney"] },
  { ko: "아라카와 언더 더 브리지", aliases: ["arakawa"] },
  { ko: "블러드본", aliases: ["bloodborne"] },
  { ko: "카운터사이드", aliases: ["counter:side"] },
  { ko: "듀엣 나이트 어비스", aliases: ["duet night abyss"] },
  { ko: "엘로나", aliases: ["elona"] },
  { ko: "파이널 판타지 11", aliases: ["ff11"] },
  { ko: "게게게의 키타로", aliases: ["gegege no kitarou"] },
  { ko: "걸카페건", aliases: ["girl cafe gun"] },
  { ko: "아이돌리 프라이드", aliases: ["idoly pride"] },
  { ko: "이종족 리뷰어스", aliases: ["ishuzoku reviewers"] },
  { ko: "카난 님은 초보 악마", aliases: ["kanan-sama"] },
  { ko: "랑그릿사", aliases: ["langrisser"] },
  { ko: "마법사의 약속", aliases: ["mahoutsukai no yakusoku"] },
  { ko: "마이마이", aliases: ["maimai"] },
  { ko: "머메이드 멜로디 피치피치핏치", aliases: ["mermaid melody pichi pichi pitch"] },
  { ko: "오다 노부나의 야망", aliases: ["oda nobuna no yabou"] },
  { ko: "프리티 시리즈", aliases: ["pretty series"] },
  { ko: "반짝이는 프리채널", aliases: ["pri chan"] },
  { ko: "퀴즈 매직 아카데미", aliases: ["quiz magic academy"] },
  { ko: "라비리비", aliases: ["rabi-ribi"] },
  { ko: "란스", aliases: ["rance"] },
  { ko: "리버스 블루×리버스 엔드", aliases: ["reverseblue"] },
  { ko: "리듬 천국", aliases: ["rhythm tengoku"] },
  { ko: "슬라임을 잡으면서 300년, 모르는 사이에 레벨 MAX가 되었습니다", aliases: ["slime taoshite 300 nen"] },
  { ko: "스페이스 댄디", aliases: ["space dandy"] },
  { ko: "서몬나이트", aliases: ["summon night"] },
  { ko: "방패 용사 성공담", aliases: ["tate no yuusha no nariagari"] },
  { ko: "테라", aliases: ["tera online"] },
  { ko: "트러스티 벨", aliases: ["trusty bell"] },
  { ko: "우폿테!!", aliases: ["upotte!!"] },
  { ko: "내가 인기 없는 건 아무리 생각해도 너희들 탓이야!", aliases: ["watamote"] },
  { ko: "에테르 게이저", aliases: ["aether gazer"] },
  { ko: "폭렬천사", aliases: ["bakuretsu tenshi"] },
  { ko: "벤10", aliases: ["ben 10"] },
  { ko: "판타지스타 돌", aliases: ["fantasista doll"] },
  { ko: "파이널 판타지 2", aliases: ["ff2"] },
  { ko: "파이널 판타지 5", aliases: ["ff5"] },
  { ko: "파이널 판타지 8", aliases: ["ff8"] },
  { ko: "방과후 플레이", aliases: ["houkago play"] },
  { ko: "백화요란", aliases: ["hyakka ryouran"] },
  { ko: "쥬얼펫", aliases: ["jewelpet"] },
  { ko: "젯 셋 라디오", aliases: ["jsr"] },
  { ko: "흡혈귀는 툭하면 죽는다", aliases: ["kyuuketsuki sugu shinu"] },
  { ko: "마다가스카", aliases: ["madagascar"] },
  { ko: "메트로이드", aliases: ["metroid"] },
  { ko: "아이러브니키", aliases: ["miracle nikki"] },
  { ko: "몬스터팜", aliases: ["monster farm"] },
  { ko: "무인행성 서바이브", aliases: ["mujin wakusei survive"] },
  { ko: "무직전생", aliases: ["mushoku tensei"] },
  { ko: "니들리스", aliases: ["needless"] },
  { ko: "오드 택시", aliases: ["odd taxi"] },
  { ko: "우리 집 메이드 씨", aliases: ["orenchi no maidosan"] },
  { ko: "오시로 프로젝트", aliases: ["oshiro project"] },
  { ko: "팩맨", aliases: ["pac-man"] },
  { ko: "팬텀 브레이브", aliases: ["phantom brave"] },
  { ko: "포포탄", aliases: ["popotan"] },
  { ko: "뿌이뿌이 모루카", aliases: ["pui pui molcar"] },
  { ko: "리비에라", aliases: ["riviera"] },
  { ko: "사사키와 피 짱", aliases: ["sasaki to p-chan"] },
  { ko: "세키레이", aliases: ["sekirei"] },
  { ko: "전국 컬렉션", aliases: ["sengoku collection"] },
  { ko: "실버 팰리스", aliases: ["silver palace"] },
  { ko: "스파이 교실", aliases: ["spy kyoushitsu"] },
  { ko: "스타워즈", aliases: ["star wars"] },
  { ko: "슈퍼 리얼 마작", aliases: ["super real mahjong"] },
  { ko: "언데드 언럭", aliases: ["undead unluck"] },
  { ko: "왁푸", aliases: ["wakfu"] },
  { ko: "워프레임", aliases: ["warframe"] },
  { ko: "울프스 레인", aliases: ["wolf's rain"] },
  { ko: "요마와리", aliases: ["yomawari"] },
  { ko: "꿈왕국과 잠자는 100명의 왕자님", aliases: ["yume-100"] },
  { ko: "#컴파스", aliases: ["#compass"] },
  { ko: "2.5차원의 유혹", aliases: ["2.5 jigen no ririsa"] },
  { ko: "에이스 컴뱃", aliases: ["ace combat"] },
  { ko: "아마가미", aliases: ["amagami"] },
  { ko: "암네시아", aliases: ["amnesia"] },
  { ko: "애쉬암즈", aliases: ["ash arms"] },
  { ko: "아바타: 아앙의 전설", aliases: ["avatar"] },
  { ko: "비트매니아", aliases: ["beatmania"] },
  { ko: "미소녀 만화경", aliases: ["bishoujo mangekyou"] },
  { ko: "내 마음의 위험한 녀석", aliases: ["bokuyaba"] },
  { ko: "무장신희", aliases: ["busou shinki"] },
  { ko: "케이브 스토리", aliases: ["cave story"] },
  { ko: "쵸비츠", aliases: ["chobits"] },
  { ko: "초인 X", aliases: ["choujin x"] },
  { ko: "클로버 시어터", aliases: ["clover theater"] },
  { ko: "코스믹 브레이크", aliases: ["cosmic break"] },
  { ko: "코요테 래그타임 쇼", aliases: ["coyote ragtime show"] },
  { ko: "크러셔 죠", aliases: ["crusher joe"] },
  { ko: "amagamido", aliases: ["amagamido"] },
  { ko: "clover", aliases: ["clover"] },
  { ko: "에트라의 황당한 극장!", aliases: ["etra-chan wa mita!"] },
  { ko: "버츄어리얼", aliases: ["virtuareal"] },
  { ko: "오렌지 주스", aliases: ["orange juice"] },
  { ko: "에이소울", aliases: ["a-soul"] },
  { ko: "카페짱과 브레이크 타임", aliases: ["cafe-chan to break time"] },
  { ko: "크레이지 라쿤", aliases: ["crazy raccoon"] },
  { ko: "로코 킹덤: 월드", aliases: ["roco kingdom: world"] },
  { ko: "산리오", aliases: ["sanrio"] },
  { ko: "sin 일곱 개의 대죄", aliases: ["the seven deadly sins"] },
  { ko: "트와이스", aliases: ["twice"] },
  { ko: "전국무장희 무라마사", aliases: ["sengoku bushouki muramasa"] },
  { ko: "바이퍼", aliases: ["viper"] },
  { ko: "메리웨더", aliases: ["merryweather"] },
  { ko: "다크 소울", aliases: ["dark souls"] },
  { ko: "다키스트 던전", aliases: ["darkest dungeon"] },
  { ko: "디지털 데빌 사가", aliases: ["dds"] },
  { ko: "데스스마일즈", aliases: ["deathsmiles"] },
  { ko: "데스티니 차일드", aliases: ["destiny child"] },
  { ko: "듀프리즘", aliases: ["dewprism"] },
  { ko: "닥터 후", aliases: ["doctor who"] },
  { ko: "드래곤 퀘스트 9", aliases: ["dq9"] },
  { ko: "불꽃 소방대", aliases: ["en'en no shouboutai"] },
  { ko: "에빌리오스 연대기", aliases: ["evillious nendaiki"] },
  { ko: "못말리는 수호천사", aliases: ["fairly oddparents"] },
  { ko: "페어리 펜서 F", aliases: ["fairy fencer f"] },
  { ko: "페어리 테일", aliases: ["fairy tail"] },
  { ko: "플립 플래퍼즈", aliases: ["flip flappers"] },
  { ko: "가르쳐줘! 갸루코짱", aliases: ["galko"] },
  { ko: "힘내라 고에몬", aliases: ["ganbare goemon"] },
  { ko: "공각기동대", aliases: ["gits"] },
  { ko: "재와 환상의 그림갈", aliases: ["grimgar"] },
  { ko: "건담 빌드 파이터즈", aliases: ["gundam bf"] },
  { ko: "하나마루 유치원", aliases: ["hanamaru youchien"] },
  { ko: "붕괴학원", aliases: ["honkai gakuen"] },
  { ko: "아너 오브 킹즈", aliases: ["honor of kings"] },
  { ko: "아이언 사가", aliases: ["iron saga"] },
  { ko: "이세계 마왕과 소환 소녀의 노예 마술", aliases: ["isekai maou"] },
  { ko: "사립 저스티스 학원", aliases: ["justice gakuen"] },
  { ko: "십이국기", aliases: ["juuni kokuki"] },
  { ko: "갑철성의 카바네리", aliases: ["kabaneri"] },
  { ko: "도박묵시록 카이지", aliases: ["kaiji"] },
  { ko: "신만이 아는 세계", aliases: ["kaminomi"] },
  { ko: "고서점가의 하시히메", aliases: ["koshotengai no hashihime"] },
  { ko: "경계선상의 호라이즌", aliases: ["kyoukaisenjou no horizon"] },
  { ko: "쿄소기가", aliases: ["kyousougiga"] },
  { ko: "라무네", aliases: ["lamune"] },
  { ko: "리니지 2", aliases: ["lineage 2"] },
  { ko: "마이티 넘버 나인", aliases: ["mighty no. 9"] },
  { ko: "밀그램", aliases: ["milgram"] },
  { ko: "탐정 오페라 밀키 홈즈", aliases: ["milky holmes"] },
  { ko: "모탈 컴뱃", aliases: ["mortal kombat"] },
  { ko: "나가사레테 에어란토", aliases: ["nagasarete airantou"] },
  { ko: "네코지시", aliases: ["nekojishi"] },
  { ko: "닌닌가 시노부전", aliases: ["ninin ga shinobuden"] },
  { ko: "노라가미", aliases: ["noragami"] },
  { ko: "오베이 미!", aliases: ["obey me!"] },
  { ko: "오메가 스트라이커즈", aliases: ["omega strikers"] },
  { ko: "소녀 요괴 자쿠로", aliases: ["otome youkai zakuro"] },
  { ko: "페르소나 5: 더 팬텀 X", aliases: ["p5x"] },
  { ko: "판도라 하츠", aliases: ["pandora hearts"] },
  { ko: "세포신곡", aliases: ["saibou shinkyoku"] },
  { ko: "세인트 세이야", aliases: ["saint seiya"] },
  { ko: "센과 치히로의 행방불명", aliases: ["sen to chihiro no kamikakushi"] },
  { ko: "작안의 샤나", aliases: ["shakugan no shana"] },
  { ko: "샹그릴라 프론티어", aliases: ["shangri-la frontier"] },
  { ko: "샨테", aliases: ["shantae"] },
  { ko: "스타워드", aliases: ["starward"] },
  { ko: "스텔라 글로우", aliases: ["stella glow"] },
  { ko: "가이", aliases: ["gyee"] },
  { ko: "조시 고세이 리치 소츠", aliases: ["joshi kousei rich thots"] },
  { ko: "트릭스터", aliases: ["trickster"] },
  { ko: "AKB0048", aliases: ["akb0048"] },
  { ko: "코드: 카이트", aliases: ["code: kite"] },
  { ko: "퍼시픽", aliases: ["pacific"] },
  { ko: "서머 메모리즈", aliases: ["summer memories"] },
  { ko: "소환용사와 F계 남자친구", aliases: ["f-kare"] },
  { ko: "타이니 이블", aliases: ["tiny evil"] },
  { ko: "서티 미니츠 시스터즈", aliases: ["30ms"] },
  { ko: "9-nine-", aliases: ["9-nine-"] },
  { ko: "팔큐레의 문장", aliases: ["falkyrie no monshou"] },
  { ko: "KRT 걸스", aliases: ["krt girls"] },
  { ko: "성검전설 레전드 오브 마나", aliases: ["lom"] },
  { ko: "미쿠 플러스", aliases: ["miku plus"] },
  { ko: "사요나라 라라", aliases: ["sayonara lara"] },
  { ko: "성전희 아이리스", aliases: ["seisenki iris"] },
  { ko: "시로츠메 소와", aliases: ["shirotsume souwa"] },
  { ko: "스마가", aliases: ["sumaga"] },
  { ko: "좀비 스테이지", aliases: ["zombie stage"] },
  { ko: "버니멀즈", aliases: ["bunnimals"] },
  { ko: "C 컨트롤", aliases: ["control"] },
  { ko: "레전드 오브 드래군", aliases: ["dragoon"] },
  { ko: "에밀 크로니클 온라인", aliases: ["eco"] },
  { ko: "포레스티아", aliases: ["forestia"] },
  { ko: "신세카이", aliases: ["sinsekai"] },
  { ko: "드래곤 마크드 포 데스", aliases: ["dmfd"] },
  { ko: "누구를 위한 알케미스트", aliases: ["ta ga tame no alchemist"] },
  { ko: "우치히메", aliases: ["uchihime"] },
  { ko: "호우텐게키", aliases: ["houtengeki"] },
  { ko: "마스터워크 아포칼립스", aliases: ["masterwork apocalypse"] },
  { ko: "메르크 스토리아", aliases: ["merc storia"] },
  { ko: "라피스 리라이츠", aliases: ["lapis re:lights"] },
  { ko: "스트레인지 에덴", aliases: ["strange eden"] },
  { ko: "푸른 맹세", aliases: ["blue oath"] },
  { ko: "타쿠노미", aliases: ["takunomi"] },
  { ko: "판타지 어스 제로", aliases: ["fantasy earth zero"] },
  { ko: "센티넬 걸스", aliases: ["sentinel girls"] },
  { ko: "몬무스 TD", aliases: ["monmusu td"] },
  { ko: "픽시브 판타지아", aliases: ["pixiv fantasia"] },
  { ko: "픽시브", aliases: ["pixiv"] },
  { ko: "부스타펠로우즈", aliases: ["bustafellows"] },
  { ko: "메리디안 프로젝트", aliases: ["meridian project"] },
  { ko: "샤이닝 하츠", aliases: ["shining hearts"] },
  { ko: "꼬마마법사 레미", aliases: ["ojamajo doremi"] },
  { ko: "아이리스 미스티리아!", aliases: ["iris mysteria!"] },
  { ko: "아주르 프로미리아", aliases: ["azur promilia"] },
  { ko: "일상", aliases: ["nichijou"] },
  { ko: "몬스터버스", aliases: ["monsterverse"] },
  { ko: "슬로우 데미지", aliases: ["slow damage"] },
  { ko: "이퀘스트리아 걸스", aliases: ["equestria girls"] },
  { ko: "보이소나", aliases: ["voisona"] },
  { ko: "가면라이더 제로원", aliases: ["kamen rider 01"] },
  { ko: "Sky: 빛의 아이들", aliases: ["sky: children of the light"] },
  { ko: "로맨싱 사가 2", aliases: ["romancing saga 2"] },
  { ko: "프리마 돌", aliases: ["prima doll"] },
  { ko: "무한제국", aliases: ["infinite empire"] },
  { ko: "카구라바치", aliases: ["kagurabachi"] },
  { ko: "종말의 발키리", aliases: ["shuumatsu no valkyrie"] },
  { ko: "걸스 레볼루션 프로젝트", aliases: ["girls revolution project"] },
  { ko: "다이블로스 코어", aliases: ["daiblos core"] },
  { ko: "투 러브 트러블", aliases: ["to love-ru"] },
  { ko: "팬텀 킹덤", aliases: ["phantom kingdom"] },
  { ko: "만화로 배우는! FGO", aliases: ["learning with manga! fgo"] },
  { ko: "마법전사", aliases: ["mahou senshi"] },
  { ko: "토라노아나", aliases: ["toranoana"] },
  { ko: "니트 쿠노이치", aliases: ["neet kunoichi"] },
  { ko: "혈계전선", aliases: ["kekkai sensen"] },
  { ko: "아카츠키 엔아인스", aliases: ["akatsuki en-eins"] },
  { ko: "박앵귀", aliases: ["hakuouki"] },
  { ko: "워리어 캣츠", aliases: ["warrior cats"] },
  { ko: "거미입니다만, 문제라도?", aliases: ["kumo desu ga nani ka?"] },
  { ko: "종언의 비르체", aliases: ["shuuen no virche"] },
  { ko: "토이 스토리", aliases: ["toy story"] },
  { ko: "울트라 시리즈", aliases: ["ultra series"] },
  { ko: "월드 트리거", aliases: ["world trigger"] },
  { ko: "라이브 어 라이브", aliases: ["live a live"] },
  { ko: "메가미 파라다이스", aliases: ["megami paradise"] },
  { ko: "쟈히 님은 기죽지 않아!", aliases: ["jahy"] },
  { ko: "비스트 테이머", aliases: ["beast tamer"] },
  { ko: "그림스 에코즈", aliases: ["grimms echoes"] },
  { ko: "이세계는 스마트폰과 함께.", aliases: ["isekai wa smartphone to tomo ni."] },
  { ko: "가면라이더 덴오", aliases: ["kamen rider den-o"] },
  { ko: "열차전대 토큐저", aliases: ["ressha sentai toqger"] },
  { ko: "서큐버스 프리즌", aliases: ["succubus prison"] },
  { ko: "푸드 판타지", aliases: ["food fantasy"] },
  { ko: "스쿨걸 스트라이커즈", aliases: ["school girl strikers"] },
  { ko: "마법소녀 프리큐어!", aliases: ["mahou girls precure!"] },
  { ko: "푸니르는 귀여운 슬라임", aliases: ["puniru wa kawaii slime"] },
  { ko: "삐뽀사루 겟츄", aliases: ["saru getchu"] },
  { ko: "데몬베인", aliases: ["demonbane"] },
  { ko: "지옥락", aliases: ["jigokuraku"] },
  { ko: "바람계곡의 나우시카", aliases: ["nausicaa"] },
  { ko: "철완 아톰", aliases: ["tetsuwan atom"] },
  { ko: "키미가 시네", aliases: ["kimi ga shine"] },
  { ko: "보이스복스", aliases: ["voicevox"] },
  { ko: "신디사이저 V", aliases: ["synthesizer v", "sv"] },
  { ko: "선배가 짜증나는 후배 이야기", aliases: ["senpai ga uzai"] },
  { ko: "기계장치 인형은 상처받지 않아", aliases: ["machine-doll"] },
  { ko: "프리즈마☆이리야", aliases: ["prisma illya"] },
  { ko: "닌자 가이덴", aliases: ["ninja gaiden"] },
  { ko: "전음부", aliases: ["denonbu"] },
  { ko: "인피니트 스트라토스", aliases: ["infinite stratos"] },
  { ko: "투신전", aliases: ["toushinden"] },
  { ko: "오징어 게임", aliases: ["squid game"] },
  { ko: "천주", aliases: ["tenchuu"] },
  { ko: "탁트 오퍼스", aliases: ["takt op."] },
  { ko: "아울 하우스", aliases: ["the owl house"] },
  { ko: "디에스 이레", aliases: ["dies irae"] },
  { ko: "괴롭히지 마, 나가토로 양", aliases: ["nagatoro"] },
  { ko: "발키리 프로파일", aliases: ["valkyrie profile"] },
  { ko: "판타시 스타", aliases: ["phantasy star"] },
  { ko: "토가이누의 피", aliases: ["togainu no chi"] },
  { ko: "완미세계", aliases: ["wanmei shijie"] },
  { ko: "워저드", aliases: ["warzard"] },
  { ko: "요츠바랑!", aliases: ["yotsubato!"] },
  { ko: "패널 드 폰", aliases: ["panel de pon"] },
  { ko: "오네찬바라", aliases: ["oneechanbara"] },
  { ko: "이시다와 아사쿠라", aliases: ["ishida to asakura"] },
  { ko: "프랙탈", aliases: ["fractale"] },
  { ko: "로드 오브 히어로즈", aliases: ["lord of heroes"] },
  { ko: "황야의 코토부키 비행대", aliases: ["kouya no kotobuki hikoutai"] },
  { ko: "조커 게임", aliases: ["joker game"] },
  { ko: "반딧불이의 일기", aliases: ["htol#niq"] },
  { ko: "세이호", aliases: ["seihou"] },
  { ko: "순결의 마리아", aliases: ["junketsu no maria"] },
  { ko: "칼리굴라", aliases: ["caligula"] },
  { ko: "어그레츠코", aliases: ["aggretsuko"] },
  { ko: "마왕님과 결혼하고 싶다", aliases: ["maou-sama to kekkonshitai"] },
  { ko: "소울 해커즈", aliases: ["soul hackers"] },
  { ko: "파로디우스", aliases: ["parodius"] },
  { ko: "막말낭만", aliases: ["bakumatsu rouman"] },
  { ko: "환상게임", aliases: ["fushigi yuugi"] },
  { ko: "고지라", aliases: ["godzilla"] },
  { ko: "세가 하드 걸즈", aliases: ["sega hard girls"] },
  { ko: "걸즈 크리에이션", aliases: ["girls creation"] },
  { ko: "요르문간드", aliases: ["jormungand"] },
  { ko: "도쿄 뮤우뮤우", aliases: ["tokyo mew mew"] },
  { ko: "술탄의 게임", aliases: ["sultan's game"] },
  { ko: "배틀 스피리츠", aliases: ["battle spirits"] },
  { ko: "회복술사의 재시작", aliases: ["kaiyari"] },
  { ko: "에리오스 라이징 히어로즈", aliases: ["helios rising heroes"] },
  { ko: "무시부교", aliases: ["mushibugyou"] },
  { ko: "고딕은 마법소녀", aliases: ["gothic wa mahou otome"] },
  { ko: "전투원, 파견합니다!", aliases: ["sentouin hakenshimasu!"] },
  { ko: "신카리온", aliases: ["shinkalion"] },
  { ko: "메리 스켈터", aliases: ["mary skelter"] },
  { ko: "살육의 천사", aliases: ["satsuriku no tenshi"] },
  { ko: "로드 오브 버밀리온", aliases: ["lord of vermilion"] },
  { ko: "신경 쓰이는 사람이 남자가 아니었다", aliases: ["kininatteru hito ga otoko ja nakatta"] },
  { ko: "암살귀족", aliases: ["ansatsu kizoku"] },
  { ko: "편리한 사이토 씨", aliases: ["benriya saitou-san"] },
  { ko: "아일릿", aliases: ["illit"] },
  { ko: "세토의 신부", aliases: ["seto no hanayome"] },
  { ko: "제7왕자", aliases: ["dai nana oji"] },
  { ko: "파이널 기어", aliases: ["final gear"] },
  { ko: "위치스 하트", aliases: ["witch's heart"] },
  { ko: "트윙클 스타 나이츠", aliases: ["twinkle star knights"] },
  { ko: "슈퍼 마리오 RPG", aliases: ["super mario rpg"] },
  { ko: "냥코 데이즈", aliases: ["nyanko days"] },
  { ko: "올레 타워", aliases: ["ole tower"] },
  { ko: "코하 에이스", aliases: ["koha-ace"] },
  { ko: "붕괴3rd", aliases: ["apho"] },
  { ko: "프래그마타", aliases: ["pragmata"] },
  { ko: "나에게 천사가 내려왔다!", aliases: ["wataten"] },
  { ko: "하이큐!!", aliases: ["haikyuu!!"] },
  { ko: "다시 그리는 시간", aliases: ["lovebrush chronicles"] },
  { ko: "지박소년 하나코 군", aliases: ["jibaku shounen hanako-kun"] },
  { ko: "날씨의 아이", aliases: ["tenki no ko"] },
  { ko: "마법진 구루구루", aliases: ["mahoujin guruguru"] },
  { ko: "베요네타", aliases: ["bayonetta"] },
  { ko: "블러드스테인드", aliases: ["bloodstained"] },
  { ko: "마이테츠", aliases: ["maitetsu"] },
  { ko: "리라이트", aliases: ["rewrite"] },
  { ko: "갤럭시 엔젤", aliases: ["galaxy angel"] },
  { ko: "슈퍼배드", aliases: ["despicable me"] },
  { ko: "이세계 삼촌", aliases: ["isekai ojisan"] },
  { ko: "서유기", aliases: ["journey to the west"] },
  { ko: "빛과 밤의 사랑", aliases: ["light and night love"] },
  { ko: "러브 앤 프로듀서", aliases: ["love and producer"] },
  { ko: "보이스피크", aliases: ["voicepeak"] },
  { ko: "대난투 스매시브라더스 얼티밋", aliases: ["smash ultimate"] },
  { ko: "더 라스트 오브 어스", aliases: ["the last of us"] },
  { ko: "클라나드", aliases: ["clannad"] },
  { ko: "슈퍼 커브", aliases: ["super cub"] },
  { ko: "가난뱅이 신이!", aliases: ["binbougami ga!"] },
  { ko: "가면라이더", aliases: ["kamen rider"] },
  { ko: "노래의☆왕자님", aliases: ["uta no prince-sama"] },
  { ko: "코드 베인", aliases: ["code vein"] },
  { ko: "트윈비", aliases: ["twinbee"] },
  { ko: "사무라이 참프루", aliases: ["samurai champloo"] },
  { ko: "전생했더니 검이었습니다", aliases: ["tensei shitara ken deshita"] },
  { ko: "괴물왕녀", aliases: ["kaibutsu oujo"] },
  { ko: "오늘부터 신령님", aliases: ["kamisama hajimemashita"] },
  { ko: "츠리타마", aliases: ["tsuritama"] },
  { ko: "랩소디", aliases: ["rhapsody"] },
  { ko: "항마영부전 이즈나", aliases: ["gouma reifuden izuna"] },
  { ko: "피타텐", aliases: ["pita ten"] },
  { ko: "너를 너무너무너무너무 좋아하는 100명의 그녀", aliases: ["hyakkano"] },
  { ko: "인디비저블", aliases: ["indivisible"] },
  { ko: "바다 이야기", aliases: ["umi monogatari"] },
  { ko: "추억의 마니", aliases: ["omoide no marnie"] },
  { ko: "링 피트 어드벤처", aliases: ["ring fit adventure"] },
  { ko: "이세계 미궁에서 하렘을", aliases: ["isekai meikyuu de harem wo"] },
  { ko: "공주님 고문의 시간입니다", aliases: ["himesama goumon"] },
  { ko: "화산귀환", aliases: ["return of the mount hua sect"] },
  { ko: "우주의 스텔비아", aliases: ["uchuu no stellvia"] },
  { ko: "온게키", aliases: ["ongeki"] },
  { ko: "월드 다이 스타", aliases: ["world dai star"] },
  { ko: "곰 곰 곰 베어", aliases: ["kuma kuma kuma bear"] },
  { ko: "돼지의 간은 가열해라", aliases: ["buta no liver wa kanetsu shiro"] },
  { ko: "프로메어", aliases: ["promare"] },
  { ko: "파라독스 라이브", aliases: ["paradox live"] },
  { ko: "라퓨셀", aliases: ["la pucelle"] },
  { ko: "다다미 넉 장 반 세계일주", aliases: ["yojouhan"] },
  { ko: "판타시 스타 II", aliases: ["phantasy star ii"] },
  { ko: "이 용사가 짱 센 주제에 너무 신중하다", aliases: ["kono yuusha ga ore tueee kuse ni shinchou sugiru"] },
  { ko: "리틀 나이트메어", aliases: ["little nightmares"] },
  { ko: "룩 백", aliases: ["look back"] },
  { ko: "파워 스톤", aliases: ["power stone"] },
  { ko: "팝팀에픽", aliases: ["poptepipic"] },
  { ko: "여성향 게임 세계는 모브에게 가혹한 세계입니다", aliases: ["mobseka"] },
  { ko: "팰월드", aliases: ["palworld"] },
  { ko: "쿵푸팬더", aliases: ["kung fu panda"] },
  { ko: "스타크래프트", aliases: ["starcraft"] },
  { ko: "성검의 블랙스미스", aliases: ["seiken no blacksmith"] },
  { ko: "진정한 동료", aliases: ["shin no nakama"] },
  { ko: "오소마츠 군", aliases: ["osomatsu-kun"] },
  { ko: "이누카미!", aliases: ["inukami"] },
  { ko: "악마에 입문했습니다! 이루마 군", aliases: ["iruma-kun"] },
  { ko: "팬텀 오브 인페르노", aliases: ["phantom of inferno"] },
  { ko: "감옥학원", aliases: ["prison school"] },
  { ko: "하쿠메이와 미코치", aliases: ["hakumei to mikochi"] },
  { ko: "코노하나 기담", aliases: ["konohana kitan"] },
  { ko: "그녀도 여친", aliases: ["kanojo mo kanojo"] },
  { ko: "헨젤과 그레텔", aliases: ["hansel and gretel"] },
  { ko: "시고후미", aliases: ["shigofumi"] },
  { ko: "하이파이 러시", aliases: ["hi-fi rush"] },
  { ko: "극락가", aliases: ["gokurakugai"] },
  { ko: "나의 피코", aliases: ["boku no pico"] },
  { ko: "풀봇코 히어로즈", aliases: ["fullbokko heroes"] },
  { ko: "자영의 소나닐", aliases: ["shiei no sona-nyl"] },
  { ko: "달이 이끄는 이세계 여행", aliases: ["tsuki ga michibiku isekai douchuu"] },
  { ko: "블래스터 마스터 제로", aliases: ["blaster master zero"] },
  { ko: "강철천사 쿠루미", aliases: ["koutetsu tenshi kurumi"] },
  { ko: "우사비치", aliases: ["usavich"] },
  { ko: "빈란드 사가", aliases: ["vinland saga"] },
  { ko: "슈퍼 마리오 갤럭시", aliases: ["super mario galaxy"] },
  { ko: "천지창조", aliases: ["tenchi souzou"] },
  { ko: "드래곤 에이지", aliases: ["dragon age"] },
  { ko: "케메코 디럭스!", aliases: ["kemeko deluxe"] },
  { ko: "카타나 제로", aliases: ["katana zero"] },
  { ko: "비트리스", aliases: ["beatless"] },
  { ko: "세인트☆오빠", aliases: ["saint onii-san"] },
  { ko: "라멘토", aliases: ["lamento"] },
  { ko: "뻐꾸기 커플", aliases: ["kakkou no iinazuke"] },
  { ko: "K 프로젝트", aliases: ["k-project"] },
  { ko: "빨간 모자", aliases: ["little red riding hood"] },
  { ko: "포토카노", aliases: ["photokano"] },
  { ko: "기기괴계", aliases: ["kiki kaikai"] },
  { ko: "디어즈", aliases: ["dears"] },
  { ko: "쓰르라미 울 적에", aliases: ["higurashi"] },
  { ko: "가면라이더 위자드", aliases: ["kamen rider wizard"] },
  { ko: "나츠메 우인장", aliases: ["natsume yuujinchou"] },
  { ko: "클로노아", aliases: ["klonoa"] },
  { ko: "유메닛키", aliases: ["yume 2kki"] },
  { ko: "엑셀 사가", aliases: ["excel saga"] },
  { ko: "최약 테이머", aliases: ["saijaku tamer"] },
  { ko: "관희 챠이카", aliases: ["hitsugi no chaika"] },
  { ko: "오토기총사 아카즈킨", aliases: ["otogi-juushi akazukin"] },
  { ko: "어플몬", aliases: ["appmon"] },
  { ko: "도라에몽", aliases: ["doraemon"] },
  { ko: "비탄의 아리아", aliases: ["hidan no aria"] },
  { ko: "럼블 로즈", aliases: ["rumble roses"] },
  { ko: "마지스카 학원", aliases: ["majisuka gakuen"] },
  { ko: "제노사가", aliases: ["xenosaga"] },
  { ko: "수호자 에린", aliases: ["kemono no souja erin"] },
  { ko: "비비", aliases: ["vivy"] },
  { ko: "시저 세븐", aliases: ["scissor seven"] },
  { ko: "처형소녀의 살아가는 길", aliases: ["virgin road"] },
  { ko: "비스트 워즈", aliases: ["beast wars"] },
  { ko: "히나마츠리", aliases: ["hinamatsuri"] },
  { ko: "반짝이는 프리채널", aliases: ["kiratto pri chan"] },
  { ko: "사무라이 잭", aliases: ["samurai jack"] },
  { ko: "검은 신화: 오공", aliases: ["black myth: wukong"] },
  { ko: "흑집사", aliases: ["kuroshitsuji"] },
  { ko: "모노가타리 시리즈", aliases: ["monogatari"] },
  { ko: "무쌍 오로치", aliases: ["musou orochi"] },
  { ko: "라스트 피리어드", aliases: ["last period"] },
  { ko: "마요나카 펀치", aliases: ["mayonaka punch"] },
  { ko: "속삭이듯 사랑을 노래해", aliases: ["sasakoi"] },
  { ko: "샤인 포스트", aliases: ["shine post"] },
  { ko: "아키바 메이드 전쟁", aliases: ["akiba maid sensou"] },
  { ko: "너와 나", aliases: ["kimi to boku"] },
  { ko: "벌레공주님", aliases: ["mushihime-sama"] },
  { ko: "마를 왕국", aliases: ["marl kingdom"] },
  { ko: "루니 툰즈", aliases: ["looney tunes"] },
  { ko: "가르쳐줘♡티처", aliases: ["oshiete teacher"] },
  { ko: "써니 보이", aliases: ["sonny boy"] },
  { ko: "서뱀프", aliases: ["servamp"] },
  { ko: "현시연", aliases: ["genshiken"] },
  { ko: "키라라 판타지아", aliases: ["kirara fantasia"] },
  { ko: "스타폭스", aliases: ["star fox"] },
  { ko: "종언의 서표", aliases: ["shuuen no shiori"] },
  { ko: "캐산 신즈", aliases: ["casshern sins"] },
  { ko: "샤이닝 티어즈", aliases: ["shining tears"] },
  { ko: "스타 드라이버", aliases: ["star driver"] },
  { ko: "루미너스 아크", aliases: ["luminous arc"] },
  { ko: "낙제닌자 란타로", aliases: ["rakudai ninja rantarou"] },
  { ko: "냥코이!", aliases: ["nyan koi"] },
  { ko: "펭귄 하이웨이", aliases: ["penguin highway"] },
  { ko: "데스 퍼레이드", aliases: ["death parade"] },
  { ko: "언네임드 메모리", aliases: ["unnamed memory"] },
  { ko: "뮤클드리미", aliases: ["mewkledreamy"] },
  { ko: "바질리스크", aliases: ["basilisk"] },
  { ko: "라이온 킹", aliases: ["the lion king"] },
  { ko: "네오펫츠", aliases: ["neopets"] },
  { ko: "스트레인지 저니", aliases: ["strange journey"] },
  { ko: "잔향의 테러", aliases: ["zankyou no terror"] },
  { ko: "바텐 카이토스", aliases: ["baten kaitos"] },
  { ko: "유비트", aliases: ["jubeat"] },
  { ko: "시로바코", aliases: ["shirobako"] },
  { ko: "신듀얼리티", aliases: ["synduality"] },
  { ko: "허구추리", aliases: ["kyokou suiri"] },
  { ko: "삼국지대전", aliases: ["sangokushi taisen"] },
  { ko: "은하 패트롤 자코", aliases: ["ginga patrol jaco"] },
  { ko: "리틀 위치 아카데미아", aliases: ["little witch academia"] },
  { ko: "미스트 트레인 걸즈", aliases: ["mist train girls"] },
  { ko: "대마인", aliases: ["taimanin", "taimanin series"] },
  { ko: "그라비온", aliases: ["gravion"] },
  { ko: "아이디:인베이디드", aliases: ["id:invaded"] },
  { ko: "전장의 발키리아", aliases: ["senjou no valkyria"] },
  { ko: "슈퍼전대", aliases: ["super sentai"] },
  { ko: "플란다스의 개", aliases: ["a dog of flanders"] },
  { ko: "아도", aliases: ["ado"] },
  { ko: "그대들은 어떻게 살 것인가", aliases: ["kimitachi wa dou ikiru ka"] },
  { ko: "혁염의 인가노크", aliases: ["sekien no inganock"] },
  { ko: "블레이드 & 바스타드", aliases: ["blade & bastard"] },
  { ko: "샤이닝 포스", aliases: ["shining force"] },
  { ko: "버블보블", aliases: ["bubble bobble"] },
  { ko: "차지맨 켄!", aliases: ["chargeman ken!"] },
  { ko: "어쌔신 크리드", aliases: ["assassin's creed"] },
  { ko: "스파이더맨", aliases: ["spider-man"] },
  { ko: "알바 뛰는 마왕님!", aliases: ["hataraku maou-sama!"] },
  { ko: "로젠 메이든", aliases: ["rozen maiden"] },
  { ko: "신부 이야기", aliases: ["otoyomegatari"] },
  { ko: "플루토", aliases: ["pluto"] },
  { ko: "카드파이트!! 뱅가드", aliases: ["cardfight!! vanguard"] },
  { ko: "우주전함 야마토", aliases: ["uchuu senkan yamato"] },
  { ko: "매드니스 컴뱃", aliases: ["madness combat"] },
  { ko: "뱀파이어 인 더 가든", aliases: ["vampire in the garden"] },
  { ko: "진지하게 나를 사랑해라!", aliases: ["majikoi"] },
  { ko: "은하철도 999", aliases: ["ginga tetsudou 999"] },
  { ko: "블레임!", aliases: ["blame!"] },
  { ko: "칼리굴라 2", aliases: ["caligula 2"] },
  { ko: "흑나비의 사이키델리카", aliases: ["kokuchou no psychedelica"] },
  { ko: "해피니스 차지 프리큐어!", aliases: ["happinesscharge precure!"] },
  { ko: "디지캐럿", aliases: ["di gi charat"] },
  { ko: "테크노로이드", aliases: ["technoroid"] },
  { ko: "닌코로", aliases: ["ninkoro"] },
  { ko: "비트캣츠", aliases: ["beatcats"] },
  { ko: "홋카이도 갸루는 사투리가 귀여워", aliases: ["dosanko gyaru wa namaramenkoi"] },
  { ko: "콜 오브 듀티: 모바일", aliases: ["call of duty: mobile"] },
  { ko: "울트라맨: 라이징", aliases: ["ultraman: rising"] },
  { ko: "에버소울", aliases: ["eversoul"] },
  { ko: "맹렬 아타로", aliases: ["mouretsu atarou"] },
  { ko: "천총사", aliases: ["senjuushi"] },
  /* 영어 폴더 번역 배치 2026-12-16: 나무위키·한국어 위키백과·공식 한국어 제목 확인분만 */
  { ko: "변태 엘프와 고지식한 오크", aliases: ["hentai elf to majime orc"] },
  { ko: "도돈파치 최대왕생", aliases: ["saidaioujou"] },
  { ko: "샤이닝 스타", aliases: ["shining star"] },
  { ko: "천사☆소동 RE-BOOT!", aliases: ["tenshi souzou re-boot!"] },
  { ko: "식용계소녀", aliases: ["you can eat the girl"] },
  { ko: "에이전트 미라이", aliases: ["agent mirai"] },
  { ko: "그 녀석의 여자친구", aliases: ["aitsu no kanojo"] },
  { ko: "아마카노", aliases: ["amakano"] },
  { ko: "무한대", aliases: ["ananta"] },
  { ko: "누이 되는 자", aliases: ["ane naru mono"] },
  { ko: "아쿠아리움은 춤추지 않아", aliases: ["aquarium wa odoranai"] },
  { ko: "흔해빠진 직업으로 세계최강", aliases: ["arifureta"] },
  { ko: "폭렬헌터", aliases: ["bakuretsu hunters"] },
  { ko: "비와 퍼피캣", aliases: ["bee and puppycat"] },
  { ko: "보보보보 보보보", aliases: ["bobobo-bo bo-bobo"] },
  { ko: "불알친구", aliases: ["bural chingu"] },
  { ko: "돼지 공작으로 전생했으니까, 이번엔 너에게 좋아한다고 말하고 싶어", aliases: ["buta koushaku"] },
  { ko: "캡틴 코만도", aliases: ["captain commando"] },
  { ko: "치트 약사의 슬로 라이프 ~이세계에 만들자 드러그 스토어~", aliases: ["cheat kusushi no slow life"] },
  { ko: "사탄의 인형", aliases: ["child's play"] },
  { ko: "조금 사랑이 무거운 다크엘프가 이세계에서 따라왔다", aliases: ["chotto dake ai ga omoi dark elf ga isekai kara oikakete kita"] },
  { ko: "초인 고교생들은 이세계에서도 여유롭게 살아가나 봅니다!", aliases: ["choyoyu"] },
  { ko: "크레이브 사가", aliases: ["crave saga"] },
  { ko: "도묘필기", aliases: ["daomu biji"] },
  { ko: "디어♥보컬리스트", aliases: ["dear vocalist"] },
  { ko: "전광초인 그리드맨", aliases: ["denkou choujin"] },
  { ko: "디시디아 파이널 판타지", aliases: ["dff"] },
  { ko: "노예와의 생활", aliases: ["dorei to no seikatsu"] },
  { ko: "드루아가의 탑", aliases: ["druaga"] },
  { ko: "엘리먼트 헌터", aliases: ["element hunters"] },
  { ko: "이세계 미소녀 수육 아저씨와", aliases: ["fabiniku"] },
  { ko: "파타 모르가나의 저택", aliases: ["fata morgana no yakata"] },
  { ko: "FRAGILE ~안녕 달의 폐허~", aliases: ["fragile"] },
  { ko: "신비한 고양이의 마을 메르티어", aliases: ["fushigi na neko no machi meltier"] },
  { ko: "월광의 카르네바레", aliases: ["gekkou no carnevale"] },
  { ko: "초인학원 고우카이저", aliases: ["gowcaizer"] },
  { ko: "백일몽의 청사진", aliases: ["hakuchuumu no aojashin"] },
  { ko: "모모세 아키라의 첫사랑 파탄 중.", aliases: ["hatsukoi"] },
  { ko: "히어로 씨와 전직 여간부 씨", aliases: ["hero-san to moto onna kanbu-san"] },
  { ko: "HG를 사랑하는 두 사람", aliases: ["hg ni koisuru futari"] },
  { ko: "피학의 노엘", aliases: ["higyaku no noel"] },
  { ko: "홈스턱", aliases: ["homestuck"] },
  { ko: "이마이즈미네 집은 아무래도 갸루의 아지트가 된 모양이다", aliases: ["imaizumin-chi"] },
  { ko: "여동생・타자・파라노이아", aliases: ["imouto tasha paranoia"] },
  { ko: "함께 트레이닝", aliases: ["issho ni training"] },
  { ko: "인랑기 윙블가", aliases: ["jinrouki winvurga"] },
  { ko: "정글로 가자!", aliases: ["jungle de ikou"] },
  { ko: "확산성 밀리언아서", aliases: ["kaku-san-sei million arthur"] },
  { ko: "사랑하는 마음과 마법의 말", aliases: ["koikoko"] },
  { ko: "쿄시로와 영원의 하늘", aliases: ["kyoushirou to towa no sora"] },
  { ko: "렛츠고 괴기조", aliases: ["let's go kaikigumi"] },
  { ko: "론리 걸에게 거역할 수 없어", aliases: ["lonely girl ni sakaraenai"] },
  { ko: "Lv1 마왕과 원룸 용사", aliases: ["lv1 maou to one room yuusha"] },
  { ko: "마두라의 날개", aliases: ["madura no tsubasa"] },
  { ko: "메르헨 메드헨", aliases: ["maerchen"] },
  { ko: "마탐정 로키", aliases: ["matantei loki ragnarok"] },
  { ko: "명탐정 마니", aliases: ["meitantei marnie"] },
  { ko: "미타마 ~시노비~", aliases: ["mitama ~shinobi~"] },
  { ko: "기갑창세기 모스피다", aliases: ["mospeada"] },
  { ko: "마블 VS 캡콤 2", aliases: ["mvc2"] },
  { ko: "네이비필드", aliases: ["navy field 152"] },
  { ko: "농민 관련 스킬만 올렸는데 어째서인지 강해졌다.", aliases: ["noukin"] },
  { ko: "누에의 음양사", aliases: ["nue no onmyouji"] },
  { ko: "소꿉친구에게 익숙해지고 싶어", aliases: ["osananajimi ni najimitai"] },
  { ko: "동화총사 아카즈킨", aliases: ["otogi-jushi akazukin"] },
  { ko: "페이퍼맨", aliases: ["paper man"] },
  { ko: "쁘띠 플래닛", aliases: ["petit planet"] },
  { ko: "무채한의 팬텀 월드", aliases: ["phantom world"] },
  { ko: "레드: 프라이드 오브 에덴", aliases: ["pride of eden"] },
  { ko: "프리마베일", aliases: ["primaveil zwei"] },
  { ko: "레이와의 다라 씨", aliases: ["reiwa no dara-san"] },
  { ko: "인사반파자구계통", aliases: ["renzha fanpai zijiu xitong"] },
  { ko: "가디언즈", aliases: ["rise of the guardians"] },
  { ko: "최종치한전차", aliases: ["saishu chikan densha"] },
  { ko: "사쿠라의 시", aliases: ["sakura no uta"] },
  { ko: "이별의 아침에 약속의 꽃을 장식하자", aliases: ["sayoasa"] },
  { ko: "사요나라를 가르쳐줘", aliases: ["sayonara wo oshiete"] },
  { ko: "사망 유희로 밥을 먹는다.", aliases: ["shibou yuugi"] },
  { ko: "시노비", aliases: ["shinobi"] },
  { ko: "스케치북", aliases: ["sketchbook full colors"] },
  { ko: "하늘색 유틸리티", aliases: ["sorairo utility"] },
  { ko: "원룸, 햇볕 보통, 천사 딸림.", aliases: ["tenshi-tsuki"] },
  { ko: "아이코노클라스트", aliases: ["the iconoclasts"] },
  { ko: "당신과 나의 존재불명", aliases: ["the noexistencen of you and me"] },
  { ko: "더 서드 ~푸른 눈동자의 소녀~", aliases: ["the third"] },
  { ko: "당신과 그녀와 그녀의 사랑", aliases: ["totono"] },
  { ko: "츠마시보리", aliases: ["tsuma shibori"] },
  { ko: "어둠과 모자와 책의 여행자", aliases: ["yamibou"] },
  { ko: "담배 고양이", aliases: ["yanineko"] },
  { ko: "꿈장인과 잊지 못할 검은 요정", aliases: ["yumekuro"] },
  { ko: "전부 부수고 지옥에서 사랑해줘", aliases: ["zenbu kowashite jigoku de aishite"] },
  { ko: "비와 너와", aliases: ["amekimi"] },
  { ko: "낯선 여고생에게 감금당한 만화가 이야기", aliases: ["kankin jk"] },
  { ko: "꿈의 결창", aliases: ["yumenokessho"] },
  { ko: "발키리의 전설", aliases: ["vnd"] },
  { ko: "똑 닮은 딸", aliases: ["like mother like daughter"] },
  { ko: "지금 남편이 무슨 말을 하는 거지?", aliases: ["danna ga"] },
  { ko: "어서 와! 오컬트 연구부", aliases: ["fushigi kenkyuubu"] },
  { ko: "망가지기 시작한 오르골", aliases: ["kowarekake"] },
  { ko: "짓궂은 안죠 양", aliases: ["yancha gal"] },
  { ko: "브레이브 펜서 무사시", aliases: ["musashiden"] },
  { ko: "관지기 쿠로", aliases: ["hitsugi katsugi no kuro"] },
  { ko: "다나카 ~나이=여친 없는 역사인 마법사~", aliases: ["tanaka the wizard"] },
  { ko: "조제, 호랑이 그리고 물고기들", aliases: ["joseetora"] },
  { ko: "갑룡전설 빌가스트", aliases: ["villgust"] },
  /* 영어 폴더 정리 (2026-12-16): 정식 한국어명 번역 + 영어 정식명 유지 */
  { ko: "RWBY", aliases: ["rwby"] },
  { ko: "D4DJ", aliases: ["d4dj"] },
  { ko: "VRChat", aliases: ["vrchat"] },
  { ko: "CeVIO", aliases: ["cevio"] },
  { ko: "나나시잉크", aliases: ["774inc"] },
  { ko: "Ib", aliases: ["ib"] },
  { ko: "AKB0048", aliases: ["akb0048"] },
  { ko: "KMNZ", aliases: ["kmnz"] },
  { ko: "9-nine-", aliases: ["9-nine-"] },
  { ko: "Re:CREATORS", aliases: ["re:creators"] },
  { ko: "Wii 피트", aliases: ["wii fit"] },
  { ko: "re:lief", aliases: ["re:lief"] },
  { ko: "hua jianghu zhi bei mo ting", aliases: ["hua jianghu zhi bei mo ting"] },
  { ko: "ME!ME!ME!", aliases: ["me!me!me!"] },
  { ko: "ef - a fairy tale of the two.", aliases: ["ef - a fairy tale of the two.", "ef"] },
  { ko: "GOSICK -고식-", aliases: ["gosick"] },
  { ko: "ATRI -My Dear Moments-", aliases: ["atri -my dear moments-"] },
  { ko: "BNA", aliases: ["bna"] },
  { ko: "에프제로", aliases: ["f-zero"] },
  { ko: "스도리카", aliases: ["sdorica"] },
  { ko: "셔플!", aliases: ["shuffle!"] },
  { ko: "OFF", aliases: ["off"] },
  { ko: "카오스 차일드", aliases: ["chaos;child"] },
  { ko: "osu!", aliases: ["osu!"] },
  { ko: "xxx홀릭", aliases: ["xxxholic"] },
  { ko: "프리크리", aliases: ["flcl"] },
  { ko: "게임오버스", aliases: ["gameoverse"] },
  { ko: "Perfume", aliases: ["perfume"] },
  { ko: "Haydee", aliases: ["haydee"] },
  { ko: "존 오브 디 엔더스", aliases: ["z.o.e."] },
  { ko: "B-PROJECT", aliases: ["b-project"] },
  { ko: "A3!", aliases: ["a3!"] },
  { ko: "007", aliases: ["007"] },
  { ko: "In Stars and Time", aliases: ["in stars and time"] },
  /* 영어 폴더 번역 배치 2026-12-17: 캐릭터 10명 이상 폴더부터, 공식 한국어 런칭명·한국어 위키백과·나무위키 표기 확인분만. 정식 영어명은 유지, 억지 번역 없음 */
  { ko: "파이어 엠블렘", aliases: ["fire emblem"] },
  { ko: "벽람항로", aliases: ["azur lane"] },
  { ko: "포켓몬스터", aliases: ["pokemon", "포켓몬"] },
  { ko: "명일방주", aliases: ["arknights"] },
  { ko: "페이트", aliases: ["fate"] },
  { ko: "케모노 프렌즈", aliases: ["kemono friends"] },
  { ko: "소녀전선", aliases: ["girls' frontline"] },
  { ko: "함대 컬렉션", aliases: ["kancolle", "칸코레"] },
  { ko: "원신", aliases: ["genshin impact"] },
  { ko: "그랑블루 판타지", aliases: ["granblue fantasy"] },
  { ko: "블루 아카이브", aliases: ["blue archive"] },
  { ko: "전함소녀 R", aliases: ["warship girls r"] },
  { ko: "라그나로크 온라인", aliases: ["ragnarok online"] },
  { ko: "프로젝트 문", aliases: ["project moon"] },
  { ko: "록맨", aliases: ["mega man", "메가맨"] },
  { ko: "천년전쟁 아이기스", aliases: ["sennen sensou aigis"] },
  { ko: "우마무스메 프리티 더비", aliases: ["umamusume", "우마무스메"] },
  { ko: "원피스", aliases: ["one piece"] },
  { ko: "세계수의 미궁", aliases: ["sekaiju", "세카이주"] },
  { ko: "엘소드", aliases: ["elsword"] },
  { ko: "마물소녀도감", aliases: ["monster girl encyclopedia"] },
  { ko: "승리의 여신: 니케", aliases: ["nikke", "니케"] },
  { ko: "퍼즐앤드래곤", aliases: ["p&d"] },
  { ko: "여신전생", aliases: ["megami tensei", "메가미 텐세이"] },
  { ko: "붕괴: 스타레일", aliases: ["honkai: star rail"] },
  { ko: "동물의 숲", aliases: ["animal crossing"] },
  { ko: "별의 커비", aliases: ["kirby", "커비"] },
  { ko: "라스트오리진", aliases: ["last origin"] },
  { ko: "환상수호전", aliases: ["suikoden", "수이코덴"] },
  { ko: "버튜버", aliases: ["vtuber"] },
  { ko: "인피니티 니키", aliases: ["infinity nikki"] },
  { ko: "리버스: 1999", aliases: ["reverse:1999"] },
  { ko: "테일즈", aliases: ["tales"] },
  { ko: "제노블레이드", aliases: ["xenoblade"] },
  { ko: "젠레스 존 제로", aliases: ["zenless zone zero"] },
  { ko: "리그 오브 레전드", aliases: ["league", "league of legends"] },
  { ko: "프리큐어", aliases: ["precure"] },
  { ko: "스플래툰", aliases: ["splatoon"] },
  { ko: "드래곤볼", aliases: ["dragon ball"] },
  { ko: "몬스터 아가씨가 있는 일상", aliases: ["monster musume"] },
  { ko: "디스가이아", aliases: ["disgaea"] },
  { ko: "유희왕", aliases: ["yu-gi-oh!"] },
  { ko: "퍼니싱: 그레이 레이븐", aliases: ["pgr"] },
  { ko: "프린세스 커넥트!", aliases: ["princess connect!"] },
  { ko: "트랜스포머", aliases: ["transformers"] },
  { ko: "명조: 워더링 웨이브", aliases: ["wuthering waves", "명조"] },
  { ko: "소녀전선: 뉴럴 클라우드", aliases: ["neural cloud", "뉴럴 클라우드"] },
  { ko: "섬란 카구라", aliases: ["senran kagura"] },
  { ko: "걸즈 앤 판처", aliases: ["girls und panzer"] },
  { ko: "샤이닝 니키", aliases: ["shining nikki"] },
  { ko: "섀도우버스", aliases: ["shadowverse"] },
  { ko: "음양사", aliases: ["onmyoji"] },
  { ko: "무기미도", aliases: ["path to nowhere"] },
  { ko: "마법소녀 마도카☆마기카", aliases: ["madoka magica", "마도카 마지카", "마도카 마기카"] },
  { ko: "파이널 판타지", aliases: ["final fantasy"] },
  { ko: "던전앤파이터", aliases: ["dungeon and fighter"] },
  { ko: "월드 플리퍼", aliases: ["world flipper"] },
  { ko: "나루토", aliases: ["naruto"] },
  { ko: "동방 프로젝트", aliases: ["touhou", "동방"] },
  { ko: "룬 팩토리", aliases: ["rune factory"] },
  { ko: "체인소 맨", aliases: ["chainsaw man"] },
  { ko: "젤다의 전설", aliases: ["zelda", "젤다"] },
  { ko: "디즈니", aliases: ["disney"] },
  { ko: "헤타리아", aliases: ["hetalia"] },
  { ko: "붕괴3rd", aliases: ["honkai impact"] },
  { ko: "소녀전선2: 망명", aliases: ["girls' frontline 2", "소녀전선 2", "걸즈 프론트라인 2"] },
  { ko: "몬무스 퀘스트!", aliases: ["mon-musu quest!"] },
  { ko: "엘든 링", aliases: ["elden ring"] },
  { ko: "트릭컬 리바이브", aliases: ["trickcal", "트릭컬"] },
  { ko: "쇼 바이 락!!", aliases: ["show by rock!!"] },
  { ko: "파이널 판타지 14", aliases: ["ff14"] },
  { ko: "뿌요뿌요", aliases: ["puyopuyo"] },
  { ko: "드래곤 퀘스트 X", aliases: ["dq10", "드래곤 퀘스트 10"] },
  { ko: "마블", aliases: ["marvel"] },
  { ko: "소드 아트 온라인", aliases: ["sao", "소아온"] },
  { ko: "전국 바사라", aliases: ["sengoku basara"] },
  { ko: "마리오", aliases: ["mario"] },
  { ko: "신격의 바하무트", aliases: ["shingeki no bahamut"] },
  { ko: "하얀고양이 프로젝트", aliases: ["shironeko project"] },
  { ko: "오버워치", aliases: ["overwatch"] },
  { ko: "요괴워치", aliases: ["youkai watch"] },
  { ko: "전국무쌍", aliases: ["sengoku musou"] },
  { ko: "연희무쌍", aliases: ["koihime musou", "코이히메 무쌍"] },
  { ko: "스텔라 소라", aliases: ["stella sora"] },
  { ko: "스트리트 파이터", aliases: ["street fighter"] },
  { ko: "나의 히어로 아카데미아", aliases: ["boku no hero academia"] },
  { ko: "델타룬", aliases: ["deltarune"] },
  { ko: "장송의 프리렌", aliases: ["sousou no frieren"] },
  { ko: "브라운더스트", aliases: ["brown dust"] },
  { ko: "보컬로이드", aliases: ["vocaloid"] },
  { ko: "세일러 문", aliases: ["sailor moon"] },
  { ko: "크로노 크로스", aliases: ["chrono cross"] },
  { ko: "스컬걸즈", aliases: ["skullgirls"] },
  { ko: "세븐스 드래곤", aliases: ["7th dragon"] },
  { ko: "문호 스트레이독스", aliases: ["bungou stray dogs"] },
  { ko: "아이돌마스터", aliases: ["idolmaster"] },
  { ko: "더 킹 오브 파이터즈", aliases: ["kof", "킹 오브 파이터즈"] },
  { ko: "Re:제로부터 시작하는 이세계 생활", aliases: ["re:zero", "리제로"] },
  { ko: "귀멸의 칼날", aliases: ["kimetsu no yaiba"] },
  { ko: "이 멋진 세계에 축복을!", aliases: ["konosuba", "코노스바"] },
  { ko: "죠죠의 기묘한 모험", aliases: ["jojo", "죠죠"] },
  { ko: "소닉", aliases: ["sonic"] },
  { ko: "킹덤 하츠", aliases: ["kingdom hearts"] },
  { ko: "라이브 어 히어로", aliases: ["live a hero"] },
  { ko: "초차원게임 넵튠", aliases: ["neptunia", "네프투니아"] },
  { ko: "마인크래프트", aliases: ["minecraft"] },
  { ko: "페르소나", aliases: ["persona"] },
  { ko: "도검난무", aliases: ["touken ranbu"] },
  { ko: "유니콘 오버로드", aliases: ["unicorn overlord"] },
  { ko: "주술회전", aliases: ["jujutsu kaisen"] },
  { ko: "마비노기", aliases: ["mabinogi"] },
  { ko: "그란디아", aliases: ["grandia"] },
  { ko: "러브 라이브!", aliases: ["love live!"] },
  { ko: "에이펙스 레전드", aliases: ["apex legends"] },
  { ko: "마법소녀 리리컬 나노하", aliases: ["nanoha", "나노하"] },
  { ko: "강철의 연금술사", aliases: ["fma"] },
  { ko: "길티기어", aliases: ["guilty gear"] },
  { ko: "디지몬", aliases: ["digimon"] },
  { ko: "데드 오어 얼라이브", aliases: ["doa"] },
  { ko: "일기당천", aliases: ["ikkitousen"] },
  { ko: "철권", aliases: ["tekken"] },
  { ko: "보석의 나라", aliases: ["houseki no kuni"] },
  { ko: "아이돌 코프", aliases: ["idol corp"] },
  { ko: "로그 호라이즌", aliases: ["log horizon"] },
  { ko: "블랙 소울즈", aliases: ["black souls"] },
  { ko: "레인보우 식스 시즈", aliases: ["rainbow six siege"] },
  { ko: "푸른 강철의 아르페지오", aliases: ["aoki hagane no arpeggio"] },
  { ko: "푸른 뇌정 건볼트", aliases: ["gunvolt", "건볼트"] },
  { ko: "이나즈마 일레븐", aliases: ["inazuma eleven"] },
  { ko: "어몽어스", aliases: ["among us"] },
  { ko: "붕괴학원 2", aliases: ["benghuai xueyuan"] },
  { ko: "파이널 판타지 택틱스", aliases: ["fft"] },
  { ko: "판타시 스타 온라인 2", aliases: ["pso2"] },
  { ko: "이환", aliases: ["nte"] },
  { ko: "냥코 대전쟁", aliases: ["nyanko daisensou"] },
  { ko: "원펀맨", aliases: ["one-punch man"] },
  { ko: "아르케아", aliases: ["arcaea"] },
  { ko: "아틀리에", aliases: ["atelier"] },
  { ko: "블랙서바이벌", aliases: ["black survival"] },
  { ko: "쿠노이치 츠바키의 속마음", aliases: ["kunoichi tsubaki no mune no uchi"] },
  { ko: "나소흑전기", aliases: ["the legend of luoxiaohei", "the legend of luo xiaohei", "루오샤오헤이의 전설"] },
  { ko: "언더테일", aliases: ["undertale"] },
  { ko: "발로란트", aliases: ["valorant"] },
  { ko: "베르세르크", aliases: ["berserk"] },
  { ko: "클로저스", aliases: ["closers"] },
  { ko: "괭이갈매기 울 적에", aliases: ["umineko", "우미네코"] },
  { ko: "도로헤도로", aliases: ["dorohedoro"] },
  { ko: "던전밥", aliases: ["dungeon meshi"] },
  { ko: "프리파라", aliases: ["pripara"] },
  { ko: "요철세계", aliases: ["aotu world", "아오투 월드"] },
  { ko: "이누야샤", aliases: ["inuyasha"] },
  { ko: "스티븐 유니버스", aliases: ["steven universe"] },
  { ko: "고깔모자의 아틀리에", aliases: ["tongari boushi no atelier"] },
  { ko: "칭송받는 자", aliases: ["utawarerumono", "우타와레모노"] },
  { ko: "알 토네리코", aliases: ["ar tonelico"] },
  { ko: "투라대륙", aliases: ["douluo dalu"] },
  { ko: "사가", aliases: ["saga"] },
  { ko: "언더 나이트 인버스", aliases: ["under night in-birth"] },
  { ko: "엑스맨", aliases: ["x-men"] },
  { ko: "약속의 네버랜드", aliases: ["yakusoku no neverland"] },
  { ko: "캐슬바니아", aliases: ["castlevania"] },
  { ko: "크로노 트리거", aliases: ["chrono trigger"] },
  { ko: "달링 인 더 프랑키스", aliases: ["darling in the franxx"] },
  { ko: "파이널 판타지 7", aliases: ["ff7"] },
  { ko: "팬티 & 스타킹 with 가터벨트", aliases: ["psg", "팬스가"] },
  { ko: "스트리노바", aliases: ["strinova"] },
  { ko: "코드 기어스", aliases: ["code geass"] },
  { ko: "메이드 인 어비스", aliases: ["made in abyss"] },
  { ko: "마법소녀 육성계획", aliases: ["mahoiku", "마호이쿠"] },
  { ko: "네코파라", aliases: ["nekopara"] },
  { ko: "페르소나 5", aliases: ["persona 5"] },
  { ko: "아크 더 래드", aliases: ["arc the lad"] },
  { ko: "브레스 오브 파이어", aliases: ["breath of fire"] },
  { ko: "단다단", aliases: ["dandadan"] },
  { ko: "드래곤 퀘스트 XI", aliases: ["dq11", "드래곤 퀘스트 11"] },
  { ko: "신세기 에반게리온", aliases: ["evangelion", "에반게리온"] },
  { ko: "신비한 별의 쌍둥이 공주", aliases: ["futagohime", "후타고히메"] },
  { ko: "일하는 세포", aliases: ["hataraku saibou"] },
  { ko: "니어:오토마타", aliases: ["nier:automata"] },
  { ko: "시노앨리스", aliases: ["sinoalice"] },
  { ko: "데빌 메이 크라이", aliases: ["devil may cry"] },
  { ko: "메타포: 리판타지오", aliases: ["metaphor: refantazio"] },
  { ko: "NU: 카니발", aliases: ["nu carnival", "누 카니발"] },
  { ko: "엔젤 비트!", aliases: ["angel beats!"] },
  { ko: "뱅드림!", aliases: ["bang dream!"] },
  { ko: "다커 댄 블랙", aliases: ["darker than black"] },
  { ko: "파이널 판타지 9", aliases: ["ff9"] },
  { ko: "하데스", aliases: ["hades"] },
  { ko: "헬테이커", aliases: ["helltaker"] },
  { ko: "히다마리 스케치", aliases: ["hidamari sketch"] },
  { ko: "어둠의 실력자가 되고 싶어서!", aliases: ["kagejitsu", "카게지츠"] },
  { ko: "명탐정 코난", aliases: ["meitantei conan"] },
  { ko: "프로젝트 볼티지", aliases: ["project voltage"] },
  { ko: "스마이트", aliases: ["smite"] },
  { ko: "스파이 패밀리", aliases: ["spy x family"] },
  { ko: "어메이징 디지털 서커스", aliases: ["the amazing digital circus"] },
  { ko: "시끌별 녀석들", aliases: ["urusei yatsura"] },
  { ko: "유유백서", aliases: ["yu yu hakusho"] },
  { ko: "드래곤 퀘스트 V", aliases: ["dq5", "드래곤 퀘스트 5"] },
  { ko: "고블린 슬레이어!", aliases: ["goblin slayer!"] },
  { ko: "미사이드", aliases: ["miside"] },
  { ko: "마더", aliases: ["mother"] },
  { ko: "페르소나 4", aliases: ["persona 4"] },
  { ko: "사가 프론티어", aliases: ["saga frontier"] },
  { ko: "진격의 거인", aliases: ["shingeki no kyojin"] },
  { ko: "수호캐릭터!", aliases: ["shugo chara!"] },
  { ko: "어떤 마술의 금서목록", aliases: ["toaru majutsu no index"] },
  { ko: "단간론파", aliases: ["danganronpa"] },
  { ko: "드래곤 퀘스트 III", aliases: ["dq3", "드래곤 퀘스트 3"] },
  { ko: "닥터 스톤", aliases: ["dr. stone"] },
  { ko: "은혼", aliases: ["gintama"] },
  { ko: "그노시아", aliases: ["gnosia"] },
  { ko: "사신짱 드롭킥", aliases: ["jashin-chan dropkick"] },
  { ko: "메탈기어", aliases: ["metal gear"] },
  { ko: "프로젝트 도쿄 돌즈", aliases: ["project tokyo dolls"] },
  { ko: "시드 이야기", aliases: ["sid story"] },
  { ko: "시스터 프린세스", aliases: ["sister princess"] },
  { ko: "팀 포트리스 2", aliases: ["tf2"] },
  { ko: "투 비 히어로 X", aliases: ["to be hero x"] },
  { ko: "이상한 나라의 앨리스", aliases: ["alice in wonderland"] },
  { ko: "에일리언 스테이지", aliases: ["alien stage"] },
  { ko: "다크스토커즈", aliases: ["darkstalkers"] },
  { ko: "드래그 온 드라군", aliases: ["drag-on dragoon"] },
  { ko: "노 게임 노 라이프", aliases: ["no game no life"] },
  { ko: "오버로드", aliases: ["overlord"] },
  { ko: "피크민", aliases: ["pikmin", "픽민"] },
  { ko: "프린세스 프린서플", aliases: ["princess principal"] },
  { ko: "성검전설 3", aliases: ["seiken densetsu 3"] },
  { ko: "취성의 가르간티아", aliases: ["suisei no gargantia"] },
  { ko: "스즈미야 하루히의 우울", aliases: ["suzumiya haruhi", "스즈미야 하루히"] },
  { ko: "전희절창 심포기어", aliases: ["symphogear", "심포기어"] },
  { ko: "타이거 & 버니", aliases: ["tiger & bunny"] },
  { ko: "메이드 인 와리오", aliases: ["warioware", "와리오웨어"] },
  { ko: "어설트 릴리", aliases: ["assault lily"] },
  { ko: "블랙 라군", aliases: ["black lagoon"] },
  { ko: "블레이블루", aliases: ["blazblue"] },
  { ko: "클래시컬로이드", aliases: ["classicaloid"] },
  { ko: "사이버펑크", aliases: ["cyberpunk"] },
  { ko: "드래곤 퀘스트 IV", aliases: ["dq4", "드래곤 퀘스트 4"] },
  { ko: "드림 C 클럽", aliases: ["dream c club"] },
  { ko: "에즈월드", aliases: ["eddsworld"] },
  { ko: "파이널 판타지 6", aliases: ["ff6"] },
  { ko: "킹덤", aliases: ["kingdom"] },
  { ko: "마기", aliases: ["magi"] },
  { ko: "마더 2", aliases: ["mother 2"] },
  { ko: "오딘 스피어", aliases: ["odin sphere"] },
  { ko: "프린세스 츄츄", aliases: ["princess tutu"] },
  { ko: "섀도우버스 플레임", aliases: ["shadowverse flame"] },
  { ko: "소울 이터", aliases: ["soul eater"] },
  { ko: "유그드라 유니온", aliases: ["yggdra union"] },
  /* 정식 영어명 유지 (대소문자 정규화만) */
  { ko: "OMORI", aliases: ["omori"] },
  { ko: "DC", aliases: ["dc"] },
  { ko: "포스 오브 윌", aliases: ["force of will"] },
  /* 접두사 오인 방지: 짧은 별칭(magi·persona 등)에 끌려가지 않게 정확히 일치하는 항목을 둔다 */
  { ko: "퍼스널아미", aliases: ["personal ami"] },
  { ko: "마지스터", aliases: ["magister"] },
  { ko: "마지포카", aliases: ["magipoka"] },
  { ko: "매지스피어", aliases: ["magisphere"] },
  { ko: "매지컬 디스트로이어즈", aliases: ["magical destroyers"] },
  { ko: "매직 더 개더링", aliases: ["magic: the gathering"] },
  { ko: "테일즈위버", aliases: ["tales weaver"] },
  { ko: "테일즈런너", aliases: ["tales runner"] },
  { ko: "매지컬 드롭", aliases: ["magical drop"] },
  { ko: "마기아 레코드", aliases: ["magia record game", "magia record anime"] },
  { ko: "매직 카이토", aliases: ["magic kaito"] },
  { ko: "Shing!", aliases: ["shing!"] },
  { ko: "magical tale", aliases: ["magical tale"] },
  { ko: "nanohana spirit", aliases: ["nanohana spirit"] },
  { ko: "nanohana linestamp", aliases: ["nanohana linestamp"] },
  { ko: "shirone", aliases: ["shirone"] },
  { ko: "magiace", aliases: ["magiace"] },
  { ko: "magical girl dandelion", aliases: ["magical girl dandelion"] },
  { ko: "magical emi", aliases: ["magical emi"] },
  { ko: "magical cannon wars", aliases: ["magical cannon wars"] },
  { ko: "magical canan", aliases: ["magical canan"] },
  { ko: "magi stop", aliases: ["magi stop"] },
  { ko: "berserker install", aliases: ["berserker install"] },
  { ko: "aliens", aliases: ["aliens"] },
  { ko: "yu-yu", aliases: ["yu-yu"] },
  { ko: "ina", aliases: ["ina"] },
  { ko: "sekai juurin inbina doukutsu no sono oku de", aliases: ["sekai juurin inbina doukutsu no sono oku de"] },
  /* 접두사 오인 방지 (2026-12-17 n라운드): 짧은 별칭이 다른 작품을 끌어오지 않도록 정확 일치 항목으로 고정 */
  { ko: "로맨싱 사가 2", aliases: ["romancing saga (series)"] },
  { ko: "폴아웃: 뉴 베가스", aliases: ["fallout new vegas (series)"] },
  { ko: "폴아웃 3", aliases: ["fallout 3 (series)"] },
  { ko: "인왕 2", aliases: ["nioh 2 (series)"] },
  { ko: "디아블로", aliases: ["diablo (series)"] },
  { ko: "himegoto union", aliases: ["himegoto union (series)"] },
  { ko: "ashi", aliases: ["ashi (series)"] },
  { ko: "pizza", aliases: ["pizza (series)"] },
  { ko: "halogenkn", aliases: ["halogenkn (series)"] },
  { ko: "shama", aliases: ["shama (series)"] },
  { ko: "re:in", aliases: ["re:in (series)"] },
  { ko: "네모바지 스폰지밥", aliases: ["spongebob"] },
  /* 영어 폴더 번역 (2026-12-17 n라운드): 한국어 정식명·한국어 위키백과 표기 근거, 정식 영어 런칭명은 유지 */
  { ko: "용의 전설 레전더", aliases: ["legendz"] },
  { ko: "인스크립션", aliases: ["inscryption"] },
  { ko: "에이지 오브 엠파이어 2", aliases: ["age of empires ii"] },
  { ko: "마요이가", aliases: ["mayoiga"] },
  { ko: "림월드", aliases: ["rimworld"] },
  { ko: "슬레이어즈", aliases: ["slayers"] },
  { ko: "근육맨", aliases: ["kinnikuman"] },
  { ko: "패스파인더", aliases: ["pathfinder"] },
  { ko: "로맨싱 사가 3", aliases: ["romancing saga 3"] },
  { ko: "봄버맨", aliases: ["bomberman"] },
  { ko: "피자 타워", aliases: ["pizza tower"] },
  { ko: "탑블레이드", aliases: ["beyblade"] },
  { ko: "디 그레이맨", aliases: ["d.gray-man"] },
  { ko: "디 그레이맨", aliases: ["D.Gray-man"] },
  { ko: "데드락", aliases: ["deadlock"] },
  { ko: "팔라딘스", aliases: ["paladins"] },
  { ko: "로블록스", aliases: ["roblox"] },
  { ko: "스카이림", aliases: ["skyrim"] },
  { ko: "포 아너", aliases: ["for honor"] },
  { ko: "매스 이펙트", aliases: ["mass effect"] },
  { ko: "피너츠", aliases: ["peanuts"] },
  { ko: "디아블로 3", aliases: ["diablo 3"] },
  { ko: "용자왕 가오가이가", aliases: ["gaogaigar"] },
  { ko: "샤먼킹", aliases: ["shaman king"] },
  { ko: "위저드리", aliases: ["wizardry"] },
  { ko: "아우터 와일즈", aliases: ["outer wilds"] },
  { ko: "카운터-스트라이크", aliases: ["counter-strike"] },
  { ko: "인왕", aliases: ["nioh"] },
  { ko: "퍼피 구조대", aliases: ["paw patrol"] },
  { ko: "꾸러기 상상여행", aliases: ["backyardigans"] },
  { ko: "인터스텔라 5555", aliases: ["interstella 5555"] },
  { ko: "아랑전설", aliases: ["fatal fury"] },
  { ko: "호빗", aliases: ["the hobbit"] },
  { ko: "바람돌이 소닉", aliases: ["adventures of sonic the hedgehog"] },
  { ko: "아카기", aliases: ["akagi"] },
  { ko: "내일의 나쟈", aliases: ["ashita no nadja"] },
  { ko: "바카노!", aliases: ["baccano"] },
  { ko: "바카노!", aliases: ["baccano!"] },
  { ko: "배트맨", aliases: ["batman"] },
  { ko: "배틀테크", aliases: ["battletech"] },
  { ko: "브롤할라", aliases: ["brawlhalla"] },
  { ko: "샤를로트", aliases: ["charlotte"] },
  { ko: "치타맨", aliases: ["cheetahmen"] },
  { ko: "칙칙폭폭 처깅턴", aliases: ["chuggington"] },
  { ko: "콩코드", aliases: ["concord"] },
  { ko: "아바타로전대 돈브라더즈", aliases: ["donbrothers"] },
  { ko: "동키콩", aliases: ["donkey kong"] },
  { ko: "니모를 찾아서", aliases: ["finding nemo"] },
  { ko: "대공마룡 가이킹", aliases: ["gaiking"] },
  { ko: "골든 보이", aliases: ["golden boy"] },
  { ko: "총몽", aliases: ["gunnm"] },
  { ko: "헤일로", aliases: ["halo"] },
  { ko: "헬다이버즈", aliases: ["helldivers"] },
  { ko: "히메고토", aliases: ["himegoto"] },
  { ko: "해파리 공주", aliases: ["kuragehime"] },
  { ko: "라스트 엑자일", aliases: ["last exile"] },
  { ko: "이달의 소녀", aliases: ["loona"] },
  { ko: "마블 시네마틱 유니버스", aliases: ["mcu"] },
  { ko: "메트로폴리스", aliases: ["metropolis"] },
  { ko: "몬티 파이튼", aliases: ["monty python"] },
  { ko: "고양이의 보은", aliases: ["neko no ongaeshi"] },
  { ko: "이환", aliases: ["neverness to everness"] },
  { ko: "니코니코 동화", aliases: ["niconico"] },
  { ko: "오빠는 끝!", aliases: ["onimai"] },
  { ko: "귀무자", aliases: ["onimusha"] },
  { ko: "사무라이 7", aliases: ["samurai 7"] },
  { ko: "세키로", aliases: ["sekiro"] },
  { ko: "슬라이 쿠퍼", aliases: ["sly cooper"] },
  { ko: "스니퍼클립스", aliases: ["snipperclips"] },
  { ko: "네모바지 스폰지밥", aliases: ["spongebob squarepants"] },
  { ko: "스타바운드", aliases: ["starbound"] },
  { ko: "윙스 클럽", aliases: ["winx club"] },
  { ko: "요시 아일랜드", aliases: ["yoshi's island"] },
  { ko: "주토피아", aliases: ["zootopia"] },
  { ko: "폴아웃", aliases: ["fallout"] },
  { ko: "앙쥬 비에르쥬", aliases: ["ange vierge"] },
  { ko: "젤다의 전설 꿈꾸는 섬", aliases: ["link's awakening"] },
  { ko: "버드맨", aliases: ["birdmen"] },
  { ko: "사이버보츠", aliases: ["cyberbots"] },
  { ko: "붕괴 시리즈", aliases: ["honkai (series)"] },
  { ko: "마마유유", aliases: ["mamayuyu"] },
  { ko: "비밀의 아이프리", aliases: ["aipri"] },
  { ko: "버블검 크라이시스", aliases: ["bubblegum crisis"] },
  { ko: "돌아가는 펭귄드럼", aliases: ["mawaru penguindrum"] },
  { ko: "알고리듬 프로젝트", aliases: ["algorhythm project"] },
  { ko: "블레이징 소울즈", aliases: ["blazing souls"] },
  { ko: "크로스코어", aliases: ["crosscore"] },
  { ko: "우주전대 큐레인저", aliases: ["uchuu sentai kyuuranger"] },
  { ko: "원반황녀 왈큐레", aliases: ["ufo princess valkyrie"] },
  { ko: "토와츠가이", aliases: ["towa tsugai"] },
  { ko: "레인 데 플뢰르", aliases: ["reine des fleurs"] },
  { ko: "옥도사변", aliases: ["gokuto jihen"] },
  { ko: "캣 버스터스", aliases: ["cat busters"] },
];
/* 시리즈가 아닌 괄호 한정자 (성별·형태·코스튬 등) — 폴더로 만들지 않는다 */
var NON_SERIES = {
  /* 영어 폴더 정리 (2026-12-16): 작가명·일반개념 제외 (정규화 키) */
  /* 영어 폴더 번역 배치 2026-12-17: 일반개념·성별 한정자·작가명 제외 (정규화 키) */
  "character": 1, "person": 1, "female": 1, "male": 1, "voiceactor": 1, "reallife": 1, "funamusea": 1, "sagamijon": 1, "futa": 1, "magicmoonsarts": 1, "goblin": 1, "young": 1,
  "konoshige": 1, "nilsunna": 1, "fellatrix": 1, "suizilla": 1, "yaigi": 1,
  "usaginagomu": 1, "sakuragiren": 1, "artwhirl": 1, "modernmogal": 1,
  "1업(솔리드2)": 1,
  "31violence": 1,
  "404no2929": 1,
  "404notfound": 1,
  "akagyogun": 1,
  "alb": 1,
  "amagamido": 1,
  "angelo": 1,
  "ash": 1,
  "atluscharacter": 1,
  "bestsammy": 1,
  "bunnygif": 1,
  "caguya": 1,
  "cert": 1,
  "choukou": 1,
  "cieluscian": 1,
  "claris": 1,
  "clover": 1,
  "crystalplanet00": 1,
  "deriku4": 1,
  "diddms1999": 1,
  "dodomayo": 1,
  "dumbxaela": 1,
  "dwaynejohnson": 1,
  "ebs": 1,
  "eirgallant": 1,
  "elderprince": 1,
  "elh": 1,
  "encielrena": 1,
  "fiwivt": 1,
  "fizrot": 1,
  "flyingpiggles": 1,
  "fujisakura": 1,
  "fukairyousuke": 1,
  "g(genesis1556)": 1,
  "gargoylewolf": 1,
  "geenymous": 1,
  "gesogeso": 1,
  "gigantform": 1,
  "gloggy": 1,
  "gomibako(gomibakoprice)": 1,
  "gremlin": 1,
  "haitaiumita": 1,
  "hammerform": 1,
  "hitotose": 1,
  "hiyokosetto": 1,
  "hoshisan3": 1,
  "hoshishiro": 1,
  "hurukku": 1,
  "illusory": 1,
  "infighter821": 1,
  "inubouzaki": 1,
  "ironbunz": 1,
  "irukamairuiru": 1,
  "jaekun": 1,
  "jiangqianxiao": 1,
  "jikongmingxisuliuguang": 1,
  "jiminishijimi": 1,
  "jjjjmmnerr": 1,
  "judgemint": 1,
  "kaeru314": 1,
  "kaju4": 1,
  "kamikimi": 1,
  "katsumatahiroki": 1,
  "kazukoto": 1,
  "keisuke309": 1,
  "kendeshi": 1,
  "kia098": 1,
  "kirsten": 1,
  "kitagawasuigetsu": 1,
  "kizaru": 1,
  "kkmomo67": 1,
  "komadobooth": 1,
  "krr": 1,
  "kurisustinah": 1,
  "kuronell": 1,
  "kurosakaoekaki": 1,
  "lemyawn": 1,
  "lilycious": 1,
  "lustyfox": 1,
  "makimaki": 1,
  "maorisuhenkyohaku": 1,
  "markfolks": 1,
  "mchai": 1,
  "miya(miyaruta)": 1,
  "momokyun": 1,
  "myon/tokipi": 1,
  "m차이": 1,
  "namin": 1,
  "nankai": 1,
  "nanosheep": 1,
  "narane": 1,
  "netsuki": 1,
  "nilan": 1,
  "nox": 1,
  "nyaromeron": 1,
  "omurice(roza4957)": 1,
  "ordinaryuzu": 1,
  "osakano": 1,
  "ozka": 1,
  "pan(mimi)": 1,
  "peachtea": 1,
  "rall": 1,
  "rao": 1,
  "respawn": 1,
  "rggr": 1,
  "rikuya": 1,
  "rinechun": 1,
  "runeocarina": 1,
  "ryeoubi": 1,
  "sa9no": 1,
  "saku3": 1,
  "samuraibird414": 1,
  "sapphicneko": 1,
  "schan": 1,
  "sdustz": 1,
  "silo9": 1,
  "silverfox442": 1,
  "sketchmenot": 1,
  "smc": 1,
  "solid2": 1,
  "sorakake": 1,
  "staygarden": 1,
  "syakoba": 1,
  "tagdream": 1,
  "theinfernaltemptress": 1,
  "togutogu": 1,
  "tougetsuhajime": 1,
  "towaakqj10": 1,
  "true": 1,
  "tsukasamimizuku": 1,
  "usonatsu": 1,
  "xipuria": 1,
  "xoldrek": 1,
  "xrabbit": 1,
  "yatogmitohka": 1,
  "youngerprince": 1,
  "youyumekun": 1,
  "yozakurasouki": 1,
  "ysphere": 1,
  "yuitaiwan": 1,
  "yukimotoshuuji(gurigura)": 1,
  "yukinoshiratama": 1,
  "yuureidoushi(yuurei6214)": 1,
  "zana": 1,
  "zeddaru": 1,
  "zenosakis": 1,
  "가르고일울프": 1,
  "게소게소": 1,
  "글로기": 1,
  "기니머스": 1,
  "나라네": 1,
  "나민": 1,
  "난카이": 1,
  "냐로메론": 1,
  "네츠키": 1,
  "녹스": 1,
  "덤제일라": 1,
  "데리쿠4": 1,
  "드웨인존슨": 1,
  "디드엠즈1999": 1,
  "레미언": 1,
  "료우비": 1,
  "릴리셔스": 1,
  "마시로(리쿠야)": 1,
  "마오리수헨쿄하쿠": 1,
  "마크의사람들": 1,
  "마키마키": 1,
  "모모큐": 1,
  "미온/토키피": 1,
  "버니gif": 1,
  "베스트사미": 1,
  "사쿠3": 1,
  "샤코바": 1,
  "소라카케": 1,
  "스케치메노트": 1,
  "스테이가든": 1,
  "시푸리아": 1,
  "실로9": 1,
  "아마가미도": 1,
  "아카기요군": 1,
  "안젤로": 1,
  "알브": 1,
  "에어갈란트": 1,
  "엑스래빗": 1,
  "엘": 1,
  "오디너리우즈": 1,
  "오즈카": 1,
  "요자쿠라소키": 1,
  "유이대만": 1,
  "유키노시라타마": 1,
  "이누보우자키": 1,
  "인파이터821": 1,
  "장로왕자": 1,
  "장첸샤오": 1,
  "재": 1,
  "제군": 1,
  "제다루": 1,
  "지간트폼": 1,
  "지니무스": 1,
  "지니미우스": 1,
  "지쿵밍시수리광": 1,
  "초우": 1,
  "카미카미": 1,
  "카에루314": 1,
  "카즈코토": 1,
  "코마도부스": 1,
  "쿠로(쿠로넬)": 1,
  "클로버": 1,
  "키타가와수이게츠": 1,
  "태그드림": 1,
  "토와akqj10": 1,
  "투게츠하지메": 1,
  "피치티": 1,
  "호시시로": 1,
  "환각": 1,
  "후카이류스케": 1,
  "히요코세트": 1,
  "히토토세": 1,
  "enmusrecruits": 1,
  "princessanping": 1,
  "the infernal temptress": 1,
  "e.g.o": 1,
  "kutsugaeru": 1,
  "jimini shijimi": 1,
  "fuji sakura": 1,
  "kitagawa suigetsu": 1,
  "kurosaka oekaki": 1,
  "morikura": 1,
  "tougetsu hajime": 1,
  "kazu-koto": 1,
  "hoshi san 3": 1,
  "31 violence": 1,
  "ramchi": 1,
  "ishiyumi": 1,
  "mdfan": 1,
  "ogamikazuki": 1,
  "rariatto": 1,
  "kuromiya": 1,
  "zoza": 1,
  "ac8231": 1,
  "acerailgun": 1,
  "iyowa": 1,
  "mazohaha": 1,
  "mimi": 1,
  "ooe": 1,
  "porforever": 1,
  "utaite": 1,
  "yumenoowari": 1,
  "ayanepuna": 1,
  "chihuri": 1,
  "doitsuken": 1,
  "genesis1556": 1,
  "jonsun": 1,
  "kamisimo90": 1,
  "konkichi": 1,
  "okamenin": 1,
  "yashirosousaku": 1,
  "yuurei6214": 1,
  "92m": 1,
  "asteroidill": 1,
  "fkey": 1,
  "gogalking": 1,
  "ikeuchitanuma": 1,
  "irohamatsurika": 1,
  "ittla": 1,
  "kanabun": 1,
  "kuzuyu": 1,
  "nekomataokayu": 1,
  "niliuchahui": 1,
  "oginoatsuki": 1,
  "ohisashiburi": 1,
  "otosuki": 1,
  "pageratta": 1,
  "peach88": 1,
  "robot": 1,
  "shashaki": 1,
  "shichigatsu": 1,
  "siirakannu": 1,
  "tsukumosana": 1,
  "tsuruse": 1,
  "wolrero": 1,
  "yakoblabo": 1,
  "2ch": 1,
  "40hara": 1,
  "akitsutaira": 1,
  "aldehyde": 1,
  "aoitori": 1,
  "babalilo": 1,
  "cyancapsule": 1,
  "eroe": 1,
  "fizintine": 1,
  "gentsuki": 1,
  "gindoro": 1,
  "gurigura": 1,
  "haguhagu": 1,
  "hayabusa": 1,
  "hazakurahinata": 1,
  "hijiri": 1,
  "hiruno": 1,
  "ichiri": 1,
  "idaten93": 1,
  "jackdempa": 1,
  "jasdavi": 1,
  "kakitama": 1,
  "kantoku": 1,
  "karory": 1,
  "lvi": 1,
  "mafuyu": 1,
  "matildafiship": 1,
  "nakiriayame": 1,
  "nanashimumei": 1,
  "natsukazeshigure": 1,
  "navigavi": 1,
  "ojimashu": 1,
  "otokuyou": 1,
  "ourokronii": 1,
  "personification": 1,
  "popopoka": 1,
  "quilt": 1,
  "rangu": 1,
  "reku": 1,
  "ryou": 1,
  "ryuseihashida": 1,
  "sakuramiko": 1,
  "sorobochi": 1,
  "sunabasuzume": 1,
  "surio": 1,
  "suzutsukikurara": 1,
  "takanelui": 1,
  "tateha": 1,
  "tonpuu": 1,
  "toosakaasagi": 1,
  "tukikagerou": 1,
  "twrlare": 1,
  "wokada": 1,
  "yakitomato": 1,
  "yamai": 1,
  "yua": 1,
  "yukataro": 1,
  "yukitouko": 1,
  "zankuro": 1,
  "0201": 1,
  "2023": 1,
  "23": 1,
  "2bro.": 1,
  "3366s": 1,
  "voms": 1,
  "abubu": 1,
  "admiralbahroo": 1,
  "afrobull": 1,
  "akairiot": 1,
  "akchu": 1,
  "akitsukikarasu": 1,
  "amagishino": 1,
  "amam": 1,
  "amane": 1,
  "ametoyuki": 1,
  "andersen": 1,
  "asicah": 1,
  "at2.": 1,
  "atlanta": 1,
  "baalbuddy": 1,
  "baffu": 1,
  "belko": 1,
  "bigrbear": 1,
  "bird": 1,
  "boogbogex": 1,
  "bosshi": 1,
  "bubukka": 1,
  "caroldanvers": 1,
  "cccpo": 1,
  "ceresfauna": 1,
  "cherizao": 1,
  "chiruto": 1,
  "cloba": 1,
  "comodox": 1,
  "dickfish": 1,
  "domo": 1,
  "dross": 1,
  "entity": 1,
  "eogks": 1,
  "erubo": 1,
  "eurasia": 1,
  "fatalbug896": 1,
  "fujiwaragacho": 1,
  "fuku1028": 1,
  "gawrgura": 1,
  "geewhy": 1,
  "gibagiba": 1,
  "goma": 1,
  "gorgeousmushroom": 1,
  "grizz": 1,
  "gugukoku": 1,
  "guinguin": 1,
  "gurande": 1,
  "hagurumac": 1,
  "hakuikoyori": 1,
  "hakuyagen": 1,
  "hamsterfragment": 1,
  "hanekoto": 1,
  "haozz": 1,
  "harrishero": 1,
  "hasubatake39": 1,
  "hetza": 1,
  "hizukiyayoi": 1,
  "homunculus": 1,
  "ichiyoumoka": 1,
  "iku": 1,
  "inakon": 1,
  "infinote": 1,
  "inuarashi": 1,
  "iriam": 1,
  "irys": 1,
  "ishikei": 1,
  "jaco": 1,
  "kamizakihibana": 1,
  "kaptivate": 1,
  "kari": 1,
  "kkamja": 1,
  "komoneushio": 1,
  "kotoba": 1,
  "kounoiketsuyoshi": 1,
  "koyashaka": 1,
  "kso": 1,
  "kureijiollie": 1,
  "kurokosyou": 1,
  "kutan": 1,
  "kuzuha": 1,
  "kyuritizu": 1,
  "lee": 1,
  "less": 1,
  "lightsource": 1,
  "lower": 1,
  "mk": 1,
  "m.m": 1,
  "makigai": 1,
  "marchen": 1,
  "maritan": 1,
  "matataku": 1,
  "megechan": 1,
  "meme": 1,
  "mg": 1,
  "misskey.io": 1,
  "mixflavor": 1,
  "mleth": 1,
  "momoko": 1,
  "moricalliope": 1,
  "muku": 1,
  "muninshiki": 1,
  "mvv": 1,
  "nagioka": 1,
  "nameo": 1,
  "naomi": 1,
  "naraka": 1,
  "narumiarata": 1,
  "nekoshotaten": 1,
  "nemurinemu": 1,
  "nerissaravencroft": 1,
  "ngetyan": 1,
  "niiya": 1,
  "ninomaeinanis": 1,
  "nogitakayoshi": 1,
  "norasuko": 1,
  "novelcharacter": 1,
  "nozomitsubame": 1,
  "nyantcha": 1,
  "nyori": 1,
  "oekakizuki": 1,
  "ohasi": 1,
  "okpriko": 1,
  "oouso": 1,
  "osiimi": 1,
  "pepekekeko": 1,
  "pochincoff": 1,
  "projektmelody": 1,
  "qys3": 1,
  "rainprophet": 1,
  "rakurakuteiramen": 1,
  "robishi": 1,
  "ryou@ryou": 1,
  "sakurayuki": 1,
  "shiki": 1,
  "shimmer": 1,
  "shinnotenpii": 1,
  "shinen": 1,
  "shiranuiflare": 1,
  "slugbox": 1,
  "sohin": 1,
  "spacezin": 1,
  "sparrowl": 1,
  "squeezable": 1,
  "streamer": 1,
  "subres": 1,
  "suimya": 1,
  "suterii": 1,
  "swd3e2": 1,
  "tachiinu": 1,
  "taishi": 1,
  "takanashikei": 1,
  "tama": 1,
  "tetto": 1,
  "theroyalfamily": 1,
  "tokinosora": 1,
  "tonaero": 1,
  "tonytaka": 1,
  "treeplanting": 1,
  "trigger": 1,
  "tsuchikure": 1,
  "tsurunoka": 1,
  "twinbox": 1,
  "unomiki": 1,
  "uruharushia": 1,
  "urushiushiru": 1,
  "usadapekora": 1,
  "vesperbell": 1,
  "w4rabimochi": 1,
  "wanko": 1,
  "wataame27": 1,
  "white": 1,
  "yagi": 1,
  "yagisakaseto": 1,
  "yugaa": 1,
  "yukihanalamy": 1,
  "yuyuki000": 1,
  "zakusi": 1,
  "zkstxxx": 1,
  "0324": 1,
  "05112423": 1,
  "1024": 1,
  "159cm": 1,
  "1ssakawaguchi": 1,
  "1wkdgusdn": 1,
  "20": 1,
  "2020winter": 1,
  "2025": 1,
  "2099": 1,
  "2htkz": 1,
  "2rzmcaizerails6": 1,
  "4chan": 1,
  "4shi": 1,
  "786113654": 1,
  "7name": 1,
  "9654784": 1,
  "96nokimihito": 1,
  "clamp": 1,
  "tokyo6entertainment": 1,
  "vlast": 1,
  "a2556349": 1,
  "ababxiaxia": 1,
  "accio": 1,
  "acefish": 1,
  "acke2445": 1,
  "aestheticcmeme": 1,
  "aetherion": 1,
  "afunai": 1,
  "ago550421": 1,
  "agu": 1,
  "ahute": 1,
  "ain": 1,
  "ajin": 1,
  "akagiasahito": 1,
  "akaihaato": 1,
  "akatsukiusagi": 1,
  "akatyann": 1,
  "akiamare": 1,
  "akira": 1,
  "akito": 1,
  "akizone": 1,
  "amamitsuki": 1,
  "amamiyakokoro": 1,
  "amanekanata": 1,
  "amanodon": 1,
  "amazu": 1,
  "amewaagada": 1,
  "aminodopple": 1,
  "anagasaki": 1,
  "anakoluth": 1,
  "animare": 1,
  "animeflux": 1,
  "aor3507": 1,
  "aoshima": 1,
  "aosky9077": 1,
  "aousa0328": 1,
  "araidokagiri": 1,
  "argaoffroad": 1,
  "arisumeria": 1,
  "arium047": 1,
  "arizuka": 1,
  "as109": 1,
  "atnya5": 1,
  "atarayo": 1,
  "aurahack": 1,
  "author": 1,
  "avogado6": 1,
  "awononanaumi": 1,
  "ayanamirei": 1,
  "aymusk": 1,
  "ayumasayu": 1,
  "azki": 1,
  "azukiakizuki": 1,
  "azumashino": 1,
  "azumiinori": 1,
  "azuumori": 1,
  "b10a3123m": 1,
  "baallore": 1,
  "bachera": 1,
  "bachumaro": 1,
  "bae.c": 1,
  "batrobink": 1,
  "bebebe": 1,
  "beedoushi": 1,
  "been0328": 1,
  "beijuu": 1,
  "blackcat": 1,
  "blackelf": 1,
  "bloodrayne": 1,
  "bluethebone": 1,
  "bluetom1": 1,
  "bokustarfox": 1,
  "bravern": 1,
  "brother": 1,
  "buzhuen444": 1,
  "calmmashiro": 1,
  "calpish": 1,
  "campuslife": 1,
  "capcom": 1,
  "cat": 1,
  "cat7evy": 1,
  "catbox230123": 1,
  "centimnkt": 1,
  "centuriichan": 1,
  "cessa": 1,
  "chaesu": 1,
  "chatnoir86": 1,
  "cheerpuppy14": 1,
  "cherryjelly": 1,
  "chikaretsu": 1,
  "chinesewifediary": 1,
  "chrysa": 1,
  "chuckni1": 1,
  "city": 1,
  "clowcard": 1,
  "cluseller": 1,
  "coat": 1,
  "coene65": 1,
  "coffeechicken": 1,
  "colonbr": 1,
  "conancomy": 1,
  "conto": 1,
  "cosmikaizer": 1,
  "cotton": 1,
  "cougar1404": 1,
  "crazyoton46": 1,
  "cream": 1,
  "creator": 1,
  "cripine111": 1,
  "crunchyroll": 1,
  "cryingrobot": 1,
  "cuphead": 1,
  "cyclone": 1,
  "dfloe": 1,
  "drex": 1,
  "dagasi": 1,
  "dailybloopy": 1,
  "daipunch": 1,
  "damegane": 1,
  "dbskakeru": 1,
  "ddks2923": 1,
  "debris": 1,
  "deco27": 1,
  "deel": 1,
  "deishirou": 1,
  "deino": 1,
  "deluxe<<<": 1,
  "demitasse": 1,
  "dfrgty12": 1,
  "dileto": 1,
  "difman": 1,
  "dinoartforame": 1,
  "director": 1,
  "doge": 1,
  "donkey": 1,
  "dontsugel": 1,
  "doppel": 1,
  "doronbo": 1,
  "drasdr7513": 1,
  "drawingchisanne": 1,
  "drw01": 1,
  "dusti1": 1,
  "dytm": 1,
  "eanv5385": 1,
  "ebisujimamisato": 1,
  "ebonyxh": 1,
  "ecc128": 1,
  "eckzahn": 1,
  "effj7473": 1,
  "eha7y": 1,
  "eiji": 1,
  "ejami": 1,
  "eleven": 1,
  "elirapendora": 1,
  "emilio": 1,
  "emurin": 1,
  "enaic31": 1,
  "enarane": 1,
  "enemy": 1,
  "enkyoyuuichirou": 1,
  "ennaalouette": 1,
  "enuni": 1,
  "ergot": 1,
  "eru": 1,
  "etan14": 1,
  "eu03": 1,
  "ex150": 1,
  "explosionpsycho": 1,
  "expuella": 1,
  "fallxalice": 1,
  "fanfic": 1,
  "fangqiao": 1,
  "fanloid": 1,
  "fantasysky7": 1,
  "farywhite": 1,
  "father": 1,
  "feguimel": 1,
  "fhnngririko": 1,
  "finanaryugu": 1,
  "finesoda": 1,
  "firstaid0": 1,
  "fl0werspace": 1,
  "flasherura": 1,
  "flou": 1,
  "flowerbird3830": 1,
  "flowerclasse": 1,
  "flowerlanguage": 1,
  "foifoi": 1,
  "forachieve": 1,
  "found1093": 1,
  "fr39": 1,
  "fromsoftware": 1,
  "fukahire": 1,
  "fukuokakatsumi": 1,
  "fukutchi": 1,
  "fullhighkick": 1,
  "futabachannel": 1,
  "fuwamoco": 1,
  "gos": 1,
  "gachigachi": 1,
  "gameclubproject": 1,
  "ganesagi": 1,
  "gaoyuejixiang": 1,
  "gashigashi": 1,
  "gassyumaron": 1,
  "gate": 1,
  "gauna": 1,
  "gavisbettel": 1,
  "geistbox": 1,
  "gengoroumaru": 1,
  "gino": 1,
  "ginseng": 1,
  "glassy0302": 1,
  "gogoking": 1,
  "gomibakoprice": 1,
  "gomio": 1,
  "gomtang": 1,
  "gondom": 1,
  "goumonsha": 1,
  "green": 1,
  "greenopi": 1,
  "guluco": 1,
  "gumi710": 1,
  "h2o": 1,
  "hachinukitessei": 1,
  "hadaparuka": 1,
  "haiba09": 1,
  "haikome": 1,
  "hakosbaelz": 1,
  "hamju94": 1,
  "hamtaro": 1,
  "hanauna": 1,
  "handlinke": 1,
  "hanny": 1,
  "harakenshi": 1,
  "harfmoondark": 1,
  "harutuki3": 1,
  "hashi": 1,
  "hayashicustom": 1,
  "hazukiruu": 1,
  "hcnone": 1,
  "henken": 1,
  "herayoshi": 1,
  "hershe": 1,
  "hibanaztlv": 1,
  "hiememiko": 1,
  "hikinito0902": 1,
  "himemoriluna": 1,
  "himitsu": 1,
  "himurakiseki": 1,
  "hinokidou": 1,
  "hinosaki": 1,
  "hisaecollect": 1,
  "hitokuirou": 1,
  "hitomio": 1,
  "hitomiz": 1,
  "hitoriothello": 1,
  "homare": 1,
  "honashi": 1,
  "honchu": 1,
  "hopstep": 1,
  "horiko1525": 1,
  "horizon": 1,
  "horokusa": 1,
  "hoshimachisuisei": 1,
  "hoshirubesho": 1,
  "hotel01": 1,
  "hotondo": 1,
  "houshoumarine": 1,
  "hssh6": 1,
  "humaple": 1,
  "huajiuhuajiu": 1,
  "hubdump": 1,
  "hundredburger": 1,
  "hunyan": 1,
  "huzakenna": 1,
  "hyplus": 1,
  "iahfy": 1,
  "ibukinotsu": 1,
  "icetea": 1,
  "ichiroku": 1,
  "idolwars": 1,
  "igarashikyouhei": 1,
  "igarashirika": 1,
  "iiiichimaru03": 1,
  "ikemeru19": 1,
  "ikumika": 1,
  "ilconte": 1,
  "imamiyapinoko": 1,
  "imazawa": 1,
  "inka": 1,
  "inmu": 1,
  "inudaimyou": 1,
  "inugamikorone": 1,
  "irasutoya": 1,
  "ironika": 1,
  "ishigaminozomi": 1,
  "itou": 1,
  "iuciferic": 1,
  "ixtlolton": 1,
  "j7w": 1,
  "jakqbigone": 1,
  "jamesx": 1,
  "japanesevtuber": 1,
  "jdart": 1,
  "jesterwii": 1,
  "jjw00123": 1,
  "jotti": 1,
  "jourd4n": 1,
  "junerabitts": 1,
  "junkpuyo": 1,
  "kpring": 1,
  "kaamin": 1,
  "kadouhani": 1,
  "kaetzchen": 1,
  "kagawayuusaku": 1,
  "kageshio": 1,
  "kaihimo": 1,
  "kameko227": 1,
  "kamenokoueki": 1,
  "kamiokashunya": 1,
  "kamiyamasumu": 1,
  "kamiyoshirika": 1,
  "kamonabe44": 1,
  "kamuo": 1,
  "kanachirou": 1,
  "kanel": 1,
  "kanniiepan": 1,
  "kanzumequality": 1,
  "kapatarou": 1,
  "karasuraven": 1,
  "kardanui": 1,
  "karutamo": 1,
  "kawakamirokkaku": 1,
  "kawazu": 1,
  "kayyu": 1,
  "kazana": 1,
  "kazu": 1,
  "kazukiseihou": 1,
  "kedamamilk": 1,
  "keinelove": 1,
  "kemomimioukokukokueihousou": 1,
  "kemurihaku": 1,
  "kenshin187": 1,
  "kentairui": 1,
  "kevbot": 1,
  "kidakuromu": 1,
  "kienbiu": 1,
  "kiman": 1,
  "kinbakuman": 1,
  "kindatsu": 1,
  "kingdukeee": 1,
  "kirome": 1,
  "kisaragiyuu": 1,
  "kishibe": 1,
  "kite": 1,
  "kiyomin": 1,
  "kiyonagi": 1,
  "klimspree": 1,
  "koba": 1,
  "koiiroharemoyou": 1,
  "kokakimumose": 1,
  "kokuya28": 1,
  "komeshirokasu": 1,
  "komugi": 1,
  "konachiu": 1,
  "kosekibijou": 1,
  "kosobin": 1,
  "kotatsu358": 1,
  "kotobanoriaki": 1,
  "koudasuzu": 1,
  "koyanagirou": 1,
  "kozato": 1,
  "kprtnr": 1,
  "kson": 1,
  "kuavera": 1,
  "kumadan": 1,
  "kureha": 1,
  "kuroinu": 1,
  "kurokamishain": 1,
  "kuromasu": 1,
  "kuronekohadokoheiku": 1,
  "kuroonehalf": 1,
  "kusakashi": 1,
  "kusanagitonbo": 1,
  "kuttuki": 1,
  "kyatati666": 1,
  "kyouno": 1,
  "kyuutou": 1,
  "l33l3b": 1,
  "la+darknesss": 1,
  "lack": 1,
  "lainpaterson": 1,
  "lansane": 1,
  "ldollitk": 1,
  "leaf98k": 1,
  "lessons": 1,
  "lihuowang": 1,
  "liangzitaihongcha": 1,
  "liarplayer": 1,
  "littlecrime": 1,
  "liuliaoliao": 1,
  "liujinzy9854": 1,
  "lk": 1,
  "llcbluckgc004": 1,
  "loalo": 1,
  "lokulonomawashimono": 1,
  "lovesick1964": 1,
  "lucadia": 1,
  "lunar": 1,
  "luupechi": 1,
  "lynus": 1,
  "maa": 1,
  "machitachima": 1,
  "madana": 1,
  "maenoo": 1,
  "makuro": 1,
  "makuran": 1,
  "mamamamave": 1,
  "mamamoo": 1,
  "mameimema": 1,
  "man190": 1,
  "mannack": 1,
  "manomura": 1,
  "mansu": 1,
  "mantafriend": 1,
  "maolian": 1,
  "mariarose753": 1,
  "marota": 1,
  "marse": 1,
  "maruaru00": 1,
  "maruishiro": 1,
  "masayo": 1,
  "mascot": 1,
  "mashimashi": 1,
  "mashirokta": 1,
  "matotsuyoi": 1,
  "mawaru": 1,
  "mawarusushi": 1,
  "mazume": 1,
  "mcdonalds": 1,
  "meago": 1,
  "mechiru": 1,
  "megurunn": 1,
  "melkormancin": 1,
  "melm": 1,
  "meltyhip": 1,
  "menbow": 1,
  "menggongfang": 1,
  "merunyaa": 1,
  "mesushi": 1,
  "metae": 1,
  "micchanmeido": 1,
  "michihasu": 1,
  "michiking": 1,
  "migihidari": 1,
  "mikeneko": 1,
  "mildmild1311": 1,
  "milesmorales": 1,
  "millieparfait": 1,
  "minamiaomori": 1,
  "minasemahoro": 1,
  "minatoaqua": 1,
  "minatoojitan": 1,
  "mino": 1,
  "miotanntann": 1,
  "miraichizu": 1,
  "mirolive": 1,
  "mistlakefront": 1,
  "mitakarawa": 1,
  "mitosansan": 1,
  "miyako": 1,
  "miyaruta": 1,
  "miyayoki": 1,
  "mizuharayuu": 1,
  "mizukikotora": 1,
  "mizumiyasu": 1,
  "mk001black": 1,
  "mmkeyy": 1,
  "mmocc123": 1,
  "mobhwan": 1,
  "mochiyuki": 1,
  "modeseven": 1,
  "mofuaki": 1,
  "mokufuu": 1,
  "momikyo": 1,
  "momokumo": 1,
  "momosuzunene": 1,
  "monakacurl": 1,
  "monorirogue": 1,
  "moonsky": 1,
  "morianosu": 1,
  "morihito": 1,
  "morikuraen": 1,
  "morinodonguri": 1,
  "morinosuke": 1,
  "moriyanaoki": 1,
  "morros": 1,
  "mosoukeito": 1,
  "moyori": 1,
  "muchuuparadigm": 1,
  "mugen": 1,
  "munashimujou": 1,
  "munmusan": 1,
  "murakamisuigun": 1,
  "muroku": 1,
  "muromisan": 1,
  "mutton": 1,
  "myakuro": 1,
  "myomyomyo22": 1,
  "nfns17": 1,
  "nagau": 1,
  "nagareboshi": 1,
  "nagaseharuhito": 1,
  "nakajimaseiki": 1,
  "nakajou28": 1,
  "namagomenegi": 1,
  "namco": 1,
  "nanahira": 1,
  "nananaiz": 1,
  "nanawoakari": 1,
  "nanjubami": 1,
  "nanostar": 1,
  "nao": 1,
  "nashi": 1,
  "natthelich": 1,
  "natsuiromatsuri": 1,
  "natsukiteru": 1,
  "nazekun": 1,
  "neald.anderson": 1,
  "neco": 1,
  "negima": 1,
  "nejikirio": 1,
  "nekonooyashiro": 1,
  "nekoarashi": 1,
  "nekojira": 1,
  "nhaliz": 1,
  "nihilego": 1,
  "niimanabu": 1,
  "nimu": 1,
  "nine": 1,
  "niroazarashi": 1,
  "nitrounknown": 1,
  "niwarhythm": 1,
  "noill": 1,
  "noir": 1,
  "nokoppa": 1,
  "nonakaritsu": 1,
  "nori31291404": 1,
  "notonshana": 1,
  "nottytiffy": 1,
  "nounknown": 1,
  "nsfwolf": 1,
  "nukoleg": 1,
  "nukunukunigirimeshi": 1,
  "null": 1,
  "nyaa": 1,
  "nyakelap": 1,
  "nyanmeowzer": 1,
  "objectdump": 1,
  "ofutonat5": 1,
  "ogata": 1,
  "oggyoggy": 1,
  "ohds101": 1,
  "ohw8g": 1,
  "okbnkn": 1,
  "olmahonanoka": 1,
  "omaenomeinichi": 1,
  "ominaeshi": 1,
  "oojicha": 1,
  "oopartzyang": 1,
  "ordures": 1,
  "orizen": 1,
  "ormille": 1,
  "osakana": 1,
  "osaru": 1,
  "oshiruko": 1,
  "otussger": 1,
  "ouaughikepdvrsf": 1,
  "ourboy83": 1,
  "outoeguchi": 1,
  "owler": 1,
  "oxygen": 1,
  "pairan": 1,
  "panapana": 1,
  "panda": 1,
  "paprikashikiso": 1,
  "pastelwhite": 1,
  "pc98": 1,
  "peach": 1,
  "pear8ll": 1,
  "peiiriya": 1,
  "petragurin": 1,
  "picarto.tv": 1,
  "piromizu": 1,
  "piyokopiyop": 1,
  "pk19981234": 1,
  "planhaplalan": 1,
  "playstation": 1,
  "pocketkey": 1,
  "poco": 1,
  "poetto": 1,
  "pomurainpuff": 1,
  "poruserin": 1,
  "pppompon": 1,
  "puka0507": 1,
  "purinpurin": 1,
  "purrlucii": 1,
  "puuzakipuuna": 1,
  "puwako": 1,
  "racer": 1,
  "rade552": 1,
  "raigou": 1,
  "raiupika": 1,
  "rakeemspoon": 1,
  "ramuneko": 1,
  "raorapanthera": 1,
  "rarestone": 1,
  "rasecasdjh": 1,
  "rayk": 1,
  "rayman": 1,
  "recolors": 1,
  "recycllamo": 1,
  "redhood": 1,
  "redvelvet": 1,
  "reiga": 1,
  "reimuendou": 1,
  "rgrayt": 1,
  "rinet": 1,
  "ricegnat": 1,
  "rihenaradoll": 1,
  "riki": 1,
  "rindou66": 1,
  "ringosui": 1,
  "ringoanu": 1,
  "rirenern": 1,
  "ritovoyage": 1,
  "ritsmeg": 1,
  "rnd.jpg": 1,
  "roboco": 1,
  "robosquat": 1,
  "roro": 1,
  "roshiakoujichan": 1,
  "roshin": 1,
  "royalmilk": 1,
  "roza4957": 1,
  "rsyaooooo": 1,
  "rucchiifu": 1,
  "rumiechen": 1,
  "rurudo": 1,
  "rurumagi": 1,
  "rythae": 1,
  "ryosios": 1,
  "ryugo": 1,
  "sachito": 1,
  "saishosaisekojo": 1,
  "sak101": 1,
  "sakamatachloe": 1,
  "sakana": 1,
  "sakifox": 1,
  "sakiyocake": 1,
  "sakuno2911": 1,
  "samyang": 1,
  "samegami": 1,
  "sanemichihajime": 1,
  "saraki": 1,
  "sasaame": 1,
  "satosi": 1,
  "satoumogumogu": 1,
  "saya": 1,
  "sciamano240": 1,
  "scottmalin": 1,
  "seal": 1,
  "seigetsu": 1,
  "selentatsuki": 1,
  "sentrythe2310": 1,
  "shadeh": 1,
  "shappydude": 1,
  "shera": 1,
  "shelter": 1,
  "shemika98425261": 1,
  "shikisokuzeku76": 1,
  "shimizu1996": 1,
  "shino": 1,
  "shinshia": 1,
  "shiofeifei": 1,
  "shiomachi": 1,
  "shiorinovella": 1,
  "shiranamiramune": 1,
  "shirokumashake": 1,
  "shiromaru": 1,
  "shiroganenoel": 1,
  "shiromanta": 1,
  "shiroshironix": 1,
  "shisanli934": 1,
  "shishirobotan": 1,
  "showei": 1,
  "shrek": 1,
  "shunao": 1,
  "shuz": 1,
  "singer": 1,
  "sinohirarin": 1,
  "sionori": 1,
  "siranui": 1,
  "sirokumashake": 1,
  "sironora": 1,
  "sirumeria": 1,
  "sk0127aho": 1,
  "skchkko": 1,
  "skeledirge": 1,
  "skyguyart": 1,
  "skyfreedom": 1,
  "smell": 1,
  "snail": 1,
  "snake": 1,
  "snowcanvas": 1,
  "snowcie": 1,
  "snz0": 1,
  "sollyz": 1,
  "solopipb": 1,
  "soraishinya": 1,
  "spiderpunk": 1,
  "srgrafo": 1,
  "srmmkmce": 1,
  "ss5087": 1,
  "ssambatea": 1,
  "st.takuma": 1,
  "stardustalone": 1,
  "stdionameraka": 1,
  "suchiepai": 1,
  "sugar": 1,
  "sugarwhite1046": 1,
  "sumisakiyuzuna": 1,
  "sumiyao": 1,
  "suoupatra": 1,
  "suzume": 1,
  "tabakko": 1,
  "tabao": 1,
  "takagisan": 1,
  "takaharu": 1,
  "takanashikiara": 1,
  "takanotomohiro": 1,
  "takatousora": 1,
  "takayamatoshinori": 1,
  "tamagohan": 1,
  "tamawo222": 1,
  "tanabata": 1,
  "tandohark": 1,
  "tanikot1218": 1,
  "tanin050": 1,
  "tansuke": 1,
  "tantanmen72": 1,
  "tasutekete": 1,
  "tatajd": 1,
  "tatsuki": 1,
  "tellu0120": 1,
  "tenmiyakiyo": 1,
  "tentacles": 1,
  "teranen": 1,
  "terupancake": 1,
  "tetsupag": 1,
  "tettsuisole": 1,
  "tezukaosamu": 1,
  "theatko": 1,
  "theblackcanvas": 1,
  "theunko": 1,
  "thirdkureko": 1,
  "tianqijiang": 1,
  "tise00": 1,
  "tk": 1,
  "tkfm": 1,
  "tmtmmfmf": 1,
  "tnpn2yw": 1,
  "tofuubear": 1,
  "toietmoi": 1,
  "tokiwatasoul": 1,
  "tokoyamitowa": 1,
  "tokusatsucharacter": 1,
  "tokyoblade": 1,
  "tomas21": 1,
  "tomoshibihidekazu": 1,
  "torga": 1,
  "torotei": 1,
  "torriet": 1,
  "totomono": 1,
  "tsgororin": 1,
  "tsukigi": 1,
  "tsukiman": 1,
  "tsukudani": 1,
  "tsumazukanai": 1,
  "ttlsh": 1,
  "turuyasann": 1,
  "tylwing": 1,
  "ub1mo": 1,
  "udon": 1,
  "uenomigi": 1,
  "uirusuchan": 1,
  "ukagaka": 1,
  "ulrich": 1,
  "umaiyopuyoman": 1,
  "unadare": 1,
  "unbalance": 1,
  "unexistarts": 1,
  "uni520": 1,
  "unxi": 1,
  "urabanasimati": 1,
  "uramakaron": 1,
  "usashiromani": 1,
  "userrjkt4745": 1,
  "vanillaklein": 1,
  "vashperado": 1,
  "veil8801": 1,
  "volfuji": 1,
  "vuta": 1,
  "waka": 1,
  "wakanahanabi": 1,
  "wakatanka4": 1,
  "wakiko": 1,
  "wangphing": 1,
  "watarui": 1,
  "watsonamelia": 1,
  "wendys": 1,
  "whoopsatro": 1,
  "woofycakes": 1,
  "wow": 1,
  "wv0102": 1,
  "xai": 1,
  "xing": 1,
  "xter": 1,
  "xxxbibit": 1,
  "y.ssanoha": 1,
  "y0u0ri": 1,
  "y2toj2": 1,
  "yaguo": 1,
  "yakihebi": 1,
  "yamanasimikage": 1,
  "yamihealer": 1,
  "yanagiyuu": 1,
  "yappen": 1,
  "yatagarasu": 1,
  "yawa0w0": 1,
  "yellow": 1,
  "yeun": 1,
  "yk": 1,
  "yoako": 1,
  "yoclesh": 1,
  "yokajie": 1,
  "yokochou": 1,
  "yonab": 1,
  "yooncook": 1,
  "yotaro": 1,
  "youtuber": 1,
  "yozoramel": 1,
  "yuasan": 1,
  "yuio58ok": 1,
  "yuizakikazuya": 1,
  "yukimaru217": 1,
  "yukinagi": 1,
  "yultutari": 1,
  "yumoran": 1,
  "yunekoko": 1,
  "yunichannel": 1,
  "yutozin": 1,
  "yuukisakuna": 1,
  "yuushakeinishosu": 1,
  "yuyuyu": 1,
  "yuzulemon": 1,
  "yzpyn": 1,
  "zcune": 1,
  "zeatto": 1,
  "zebrasmise": 1,
  "zekkyon": 1,
  "zenkou": 1,
  "zerocat": 1,
  "ziziniisan": 1,
  "zumt3548": 1,
  '1stcostume': 1, '2ndcostume': 1, '3rdcostume': 1, 'character': 1,
  '1st': 1, '2nd': 1, '3rd': 1, '1차의상': 1, '캐릭터': 1,
  'female': 1, 'male': 1, 'creature': 1, 'cosplay': 1, 'young': 1, 'old': 1,
  'adult': 1, 'child': 1, 'chibi': 1, 'animal': 1, 'human': 1,
  'girl': 1, 'boy': 1, 'woman': 1, 'man': 1, 'form': 1, 'costume': 1,
  'schooluniform': 1, 'swimsuit': 1, 'bunnysuit': 1, 'maid': 1,
  '피메일': 1, '여성': 1, '남성': 1, '어린시절': 1,
  'racehorse': 1, 'voiceactor': 1, 'reallife': 1, '경주마': 1, '성우': 1
};

/* 이름 교차 별칭 (한글 ↔ 영어) */
var NAME_ALIASES = [
  ['아나스타샤', ['anastasia']], ['돈키호테', ['donquixote', 'donki', 'donkihotede']],
  ['아니스', ['anis', 'anise']], ['아루', ['aru']], ['릴파', ['lilpa']], ['카린', ['karin']],
  ['포켓몬', ['pokemon']], ['페이트', ['fate']], ['칸코레', ['kancolle']],
  ['아이돌마스터', ['idolmaster']], ['블루아카이브', ['bluearchive']], ['명일방주', ['arknights']],
  ['동방', ['touhou', 'touhouproject']], ['원신', ['genshin', 'genshinimpact']],
  ['쿠키런', ['cookierun']], ['우마무스메', ['umamusume']],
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
  charFolder: null, // 캐릭터 탭(18) 시리즈 폴더: null=폴더 목록, '__all__'=전체, 그 외=시리즈 이름('기타' 포함)
  outfitSub: 'all', // 의상 탭 서브탭 (트렁크 규칙) — 전체/유니폼/사복/랜덤존/판타지/기타, 세션 전용
  shown: PAGE,
  globalShown: PAGE,
  globalResults: [],
  globalFolded: {},    // 전체 검색 탭 그룹 접힘 (세션 전용) — tabId -> true
  _globalFoldQuery: '',
  reorderMode: false,
  catEdit: false,      // 카테고리(그룹) 편집 모드 — 이름 변경·순서 변경
  editing: null,       // {tabId, id} 또는 {tabId, id:null} (추가)
  pendingThumb: null,  // {key, dataUrl, size, note}
  detailTile: null,
  variantSel: {},      // 바리에이션 선택 (세션 전용, 저장 안 함) — 'tabId:tileId' -> variant 인덱스
  varOpen: {},         // 캐릭터 바리에이션 펼침 (세션 전용, 저장 안 함) — 'tabId:tileId' -> true
  _tabChunks: {},      // tabId -> {chunkKey: 타일 배열} (RTDB 청크 병합용)
  _tabLoading: {},     // tabId -> Promise (최초 로드 진행 중)
  _tabListening: {},   // tabId -> true (RTDB 리스너 연결됨)
  _tabsReady: false,   // tabs 스냅샷 초기 로드 완료
  trunkTiles: [],      // 트렁크 미러 타일 (의상 탭 표시용, 저장 대상 아님)
  trunkLoaded: false,  // 미러 파일 로드 완료 여부
  mirrorSource: 'none', // 미러 출처: live(직접 받음) · cache(저장본) · stale(오래된 저장본) · none(없음)
  mirrorCacheAt: 0,     // 저장본을 받은 시각 (ms)
  mirrorRefreshing: false, // 미러 새로 받는 중인지
  charIndex: null,     // 캐릭터 시리즈 인덱스 (폴더 목록·개수만, 타일 본문 없음)
  _charIndexLoading: null,
  _charLegacy: false,  // charIndex가 없을 때만 옛 18a/18b 전체 로드로 폴백
  _charPartCache: {},  // 시리즈 파트 키 -> 타일 배열 (열어본 폴더만)
  _charPartLoading: {},
  _charFolderLoading: null,
  _charSearchCache: {}, // 검색 샤드 번호 -> 의사 타일 배열
  _charSearchSeq: 0,
  _charSearchQuery: '',
  _charSearchProgress: '',
  _charAll: null       // 전체보기: {nextShard, entries}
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
  /* 서버에도 저장 — 브라우저 데이터가 지워져도 초기화되지 않게 (2026-12-19) */
  if (isSignedIn() && !_favFromServer) {
    try { fbRef('vault/favorites').set(favs); } catch (e) {}
  }
}
var _favFromServer = false;
var _favSyncStarted = false;
function syncFavsFromServer() {
  if (_favSyncStarted) return;
  _favSyncStarted = true;
  try {
    fbRef('vault/favorites').on('value', function (snap) {
      var val = snap.val();
      if (val == null) {
        /* 서버에 아직 없으면 이 브라우저 즐겨찾기를 올려둔다 */
        if (favs.length && isSignedIn()) { try { fbRef('vault/favorites').set(favs); } catch (e) {} }
        return;
      }
      var arr = Array.isArray(val) ? val : Object.keys(val).sort(function (a, b) { return Number(a) - Number(b); }).map(function (k) { return val[k]; });
      _favFromServer = true;
      favs = arr.filter(function (f) { return f && f.id != null; });
      try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {}
      renderFavRemote();
      _favFromServer = false;
    });
  } catch (e) {}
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
/* ---------- 바리에이션 ----------
   타일 하나에 색·종류별 프롬프트를 여러 개 담는다 (트렁크와 같은 방식).
   데이터: tile.variants = [{label, prompt}] — label은 버튼에 보이는 이름(예: '핑크색'),
   prompt는 그 색의 프롬프트(예: 'pink babydoll'). 미러 타일에는 variants가 없다.
   선택은 세션 전용(state.variantSel)이고 저장하지 않는다 — 타일을 누르면 선택한
   바리에이션의 프롬프트가 복사되고, 고르지 않으면 기본 프롬프트가 복사된다. */
function tileVariants(tile) {
  if (!tile || !Array.isArray(tile.variants)) return [];
  return tile.variants.filter(function (v) {
    return v && typeof v.prompt === 'string' && v.prompt.trim() !== '';
  });
}
function variantKey(tile) { return (tile.tabId != null ? tile.tabId : '') + ':' + tile.id; }
/* 현재 선택된 바리에이션 인덱스 (-1 = 기본 프롬프트). */
function activeVariantIdx(tile) {
  var vs = tileVariants(tile);
  if (!vs.length) return -1;
  var i = state.variantSel[variantKey(tile)];
  return (typeof i === 'number' && i >= 0 && i < vs.length) ? i : -1;
}
/* 지금 복사해야 할 프롬프트 — 선택한 바리에이션이 있으면 그 프롬프트, 없으면 기본. */
function activePrompt(tile) {
  var vs = tileVariants(tile);
  var i = activeVariantIdx(tile);
  return i >= 0 ? vs[i].prompt : (tile.prompt || '');
}
/* 지금 보여야 할 썸네일 키 — 선택한 바리에이션에 썸네일이 있으면 그걸, 없으면 기본 썸네일.
   (합칠 때 지워지는 타일의 수동 썸네일을 바리에이션에 붙여서 살리는 용도) */
function displayThumb(tile) {
  var vs = tileVariants(tile);
  var i = activeVariantIdx(tile);
  if (i >= 0 && vs[i].thumb) return vs[i].thumb;
  return tile.thumb || '';
}
function setActiveVariant(tile, idx) {
  var k = variantKey(tile);
  if (idx < 0) delete state.variantSel[k];
  else state.variantSel[k] = idx;
}
/* 검색용 바리에이션 텍스트 (라벨 + 프롬프트) — 합친 타일도 색으로 찾을 수 있게. */
function variantSearchText(tile) {
  return tileVariants(tile).map(function (v) { return (v.label || '') + ' ' + v.prompt; }).join(' ');
}
/* ---------- 바리에이션 버튼 색상 ----------
   라벨이 색 이름이면 버튼 배경을 그 색으로 칠한다 (예: '검은색' 버튼은 검은색).
   색이 아닌 바리에이션(프릴·비치는 등)은 기본 건메탈/황동 스타일 그대로.
   글자색은 WCAG 상대 휘도로 자동 선택 (밝은 색은 검은 글자, 어두운 색은 흰 글자),
   테두리도 명도에 맞춰 넣어 흰색·베이지 같은 밝은 버튼이 배경과 구분되게 한다. */
var VARIANT_COLORS = {
  '검은색': '#1a1a1a', '검정': '#1a1a1a', '검정색': '#1a1a1a',
  '흰색': '#f5f5f5', '흰': '#f5f5f5', '하얀색': '#f5f5f5', '하얀': '#f5f5f5',
  '빨간색': '#c0392b', '빨간': '#c0392b', '빨강': '#c0392b', '빨강색': '#c0392b',
  '파란색': '#2e6fb0', '파란': '#2e6fb0', '파랑': '#2e6fb0', '파랑색': '#2e6fb0',
  '보라색': '#7d3c98', '보라': '#7d3c98',
  '핑크색': '#e75480', '핑크': '#e75480', '분홍색': '#e75480', '분홍': '#e75480',
  '노란색': '#f1c40f', '노란': '#f1c40f', '노랑': '#f1c40f', '노랑색': '#f1c40f',
  '초록색': '#27ae60', '초록': '#27ae60', '녹색': '#27ae60', '그린': '#27ae60',
  '주황색': '#e67e22', '주황': '#e67e22', '오렌지': '#e67e22',
  '갈색': '#8b5a2b', '브라운': '#8b5a2b',
  '회색': '#808080', '그레이': '#808080',
  '금색': '#d4af37', '금': '#d4af37', '골드': '#d4af37',
  '은색': '#c0c0c0', '은': '#c0c0c0', '실버': '#c0c0c0',
  '베이지': '#e6d7b8',
  '민트': '#a8e6cf',
  '라벤더': '#b39ddb',
  '청색': '#1f618d', '청': '#1f618d',
  '하늘색': '#87ceeb', '하늘': '#87ceeb',
  '남색': '#1b2a6b'
};
/* 라벨이 색이면 그 색의 hex, 아니면 null. */
function variantColor(label) {
  if (!label) return null;
  return VARIANT_COLORS[String(label).trim()] || null;
}
/* WCAG 상대 휘도 (0 = 검정, 1 = 흰색). */
function relLuminance(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return 1;
  function lin(c) { c = c / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  return 0.2126 * lin(parseInt(m[1].slice(0, 2), 16)) +
         0.7152 * lin(parseInt(m[1].slice(2, 4), 16)) +
         0.0722 * lin(parseInt(m[1].slice(4, 6), 16));
}
/* 바리에이션 버튼의 class + style 속성. 색이면 배경·글자·테두리를 인라인으로,
   아니면 빈 문자열(기본 스타일). */
function variantBtnAttrs(v, i, active) {
  var cls = 'tile-var' + (i === active ? ' on' : '');
  var bg = variantColor(v.label);
  if (!bg) return ' class="' + cls + '"';
  var light = relLuminance(bg) > 0.179;
  var fg = light ? '#16130a' : '#ffffff';
  var bd = light ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.45)';
  return ' class="' + cls + ' var-color" style="background-color:' + bg +
    ';color:' + fg + ';border-color:' + bd + '"';
}
/* ---------- 캐릭터 바리에이션 접기/펼치기 ----------
   variants가 있고 그 라벨이 전부 색이 아닌 타일만 접는다 (색 타일은 그대로 전부 표시).
   판정은 기존 variantColor(label) 사용: variant 중 하나라도 색이면 색 타일.
   펼친/접힌 상태는 타일별 세션 전용(state.varOpen, 'tabId:tileId' -> true)이고 저장하지 않는다. */
function isCharVarTile(tile) {
  var vs = tileVariants(tile);
  if (!vs.length) return false;
  for (var i = 0; i < vs.length; i++) if (variantColor(vs[i].label)) return false;
  return true;
}
function isVarOpen(tile) { return !!state.varOpen[variantKey(tile)]; }
function setVarOpen(tile, open) {
  var k = variantKey(tile);
  if (open) state.varOpen[k] = true; else delete state.varOpen[k];
}
function varToggleLabel(tile, open) {
  return '바리에이션 ' + tileVariants(tile).length + '개 ' + (open ? '▾' : '▸');
}
/* ---------- 바리에이션 썸네일 미리 로딩 ----------
   타일 이미지는 loading="lazy"라 바리에이션 선택으로 src만 바꾸면 브라우저가
   로딩을 뒤로 미뤄 한참 뒤에야 뜨고, 상세 보기에서 같은 URL이 캐시에 들어간
   뒤에야 보였다. 그래서 (1) 버튼에 닿으면(pointerenter/down·focus) 그
   썸네일을 높은 우선순위로 당기고, (2) 선택하면 eager+high로 즉시 교체한다.
   기본 썸네일이 없거나 깨져 이미지 요소 자체가 없는 타일도 선택 시 요소를
   다시 만든다.
   화면 근처 타일의 바리에이션 썸네일을 전부 미리 받던 방식은 2026-12-18에
   뺐다 — 안 누를 썸네일까지 받아 Cloudinary 전송 크레딧을 먹었다
   (무료 25크레딧, 1크레딧=전송 1GB). 패널/상세를 열 때만 앞쪽 몇 개를
   낮은 우선순위로 받는다. */
var _thumbPreloads = {};   // url -> Image (중복 요청 방지 + 캐시 유지)
var _thumbQueue = [];      // 낮은 우선순위 대기열
var _thumbActive = 0;
function pumpThumbQueue() {
  while (_thumbActive < 4 && _thumbQueue.length) {
    var img = _thumbQueue.shift();
    if (img.getAttribute('src')) continue;   // 이미 높은 우선순위로 시작됨
    _thumbActive++;
    var done = function () { _thumbActive--; pumpThumbQueue(); };
    img.addEventListener('load', done);
    img.addEventListener('error', done);
    img.src = img._url;
  }
}
function preloadThumbUrl(url, priority) {
  if (!url) return null;
  var ex = _thumbPreloads[url];
  if (ex) {
    if (priority === 'high' && !ex.getAttribute('src')) {
      try { ex.fetchPriority = 'high'; } catch (e) {}
      ex.src = url;
    }
    return ex;
  }
  var img = new Image();
  img.decoding = 'async';
  try { img.fetchPriority = priority || 'low'; } catch (e) {}
  img._url = url;
  _thumbPreloads[url] = img;
  /* Image 객체를 무한히 들고 있지 않는다 — HTTP 캐시(max-age 30일)가
     재방문 전송을 막아주므로 오래된 항목은 버려도 다시 받지 않는다. */
  var keys = Object.keys(_thumbPreloads);
  if (keys.length > 240) keys.slice(0, keys.length - 240).forEach(function (k) { delete _thumbPreloads[k]; });
  img.addEventListener('error', function () {
    if (_thumbPreloads[url] === img) delete _thumbPreloads[url];   // 다음에 다시 시도
  });
  if (priority === 'high') img.src = url;
  else { _thumbQueue.push(img); pumpThumbQueue(); }
  return img;
}
/* 패널/상세를 열 때만 앞쪽 8개까지 미리 받기 (전부 받으면 전송 크레딧 낭비).
   나머지는 버튼에 닿을 때 높은 우선순위로 당긴다. */
function preloadVariantThumbs(tile) {
  var n = 0;
  tileVariants(tile).forEach(function (v) {
    if (v.thumb && n < 8) { preloadThumbUrl(thumbUrl(v.thumb, 400), 'low'); n++; }
  });
}
/* 특정 바리에이션(-1=기본) 썸네일만 높은 우선순위로 당기기. */
function preloadVariantThumb(tile, idx) {
  var vs = tileVariants(tile);
  var key = (idx >= 0 && vs[idx] && vs[idx].thumb) ? vs[idx].thumb : (tile.thumb || '');
  if (key) preloadThumbUrl(thumbUrl(key, 400), 'high');
}
/* 화면 근처 타일 바리에이션을 전부 미리 받던 관찰자는 뺐다 (전송 크레딧).
   버튼 hover/pointerdown/focus 시점의 당기기가 즉시 표시를 담당한다. */
/* 썸네일 없는 타일 본문 (tileHtml과 같은 모양). */
function tileNoimgHtml(tile) {
  var showPrompt = activePrompt(tile);
  if (tile.tabId === 19) {
    return '<span class="tile-media"><span class="tile-noimg">' +
      (tile.grp ? '<span class="tile-grp">' + esc(tile.grp) + '</span>' : '') +
      '<span class="tile-cho">' + esc((tile.grp || '').charAt(0) || firstChoseong(tile.name)) + '</span>' +
      '<span class="tile-title">' + esc(tile.name) + '</span>' +
      (showPrompt ? '<span class="tile-prompt">' + esc(showPrompt) + '</span>' : '') +
      '</span></span>';
  }
  return '<span class="tile-media"><span class="tile-noimg">' +
    '<span class="tile-cho">' + esc(firstChoseong(tile.name)) + '</span>' +
    '<span class="tile-title">' + esc(tile.name) + '</span>' +
    (showPrompt ? '<span class="tile-prompt">' + esc(showPrompt) + '</span>' : '') +
    '</span></span>';
}
/* 타일 한 장의 썸네일을 현재 선택에 맞춘다. 미리 받은 이미지가 준비되면
   교체하므로 빈 화면이 안 생기고, 이미지 요소가 없으면 새로 만든다. */
function setTileThumb(wrap, tile) {
  var body = wrap.querySelector('.tile-body');
  if (!body || tile.imgData) return;
  var dt = displayThumb(tile);
  var url = dt ? thumbUrl(dt, 400) : '';
  if (!url) {
    if (wrap.querySelector('.tile-thumb')) {
      delete wrap.dataset.broken;
      body.innerHTML = tileNoimgHtml(tile);
    }
    return;
  }
  var img = wrap.querySelector('.tile-thumb');
  if (img && img.getAttribute('src') === url && !wrap.dataset.broken) return;
  var apply = function () {
    if (thumbUrl(displayThumb(tile), 400) !== url) return;   // 그새 다른 선택
    delete wrap.dataset.broken;
    var cur = wrap.querySelector('.tile-thumb');
    if (!cur) {
      body.innerHTML = '<span class="tile-media"><img class="tile-thumb" alt="" loading="eager" decoding="async" onerror="tileThumbError(this)"></span>' +
        '<span class="tile-name">' + esc(tile.name) + '</span>';
      cur = wrap.querySelector('.tile-thumb');
    }
    cur.loading = 'eager';
    try { cur.fetchPriority = 'high'; } catch (e) {}
    if (cur.getAttribute('src') !== url) cur.src = url;
  };
  var pre = preloadThumbUrl(url, 'high');
  if (pre.complete && pre.naturalWidth) apply();
  else {
    pre.addEventListener('load', apply);
    pre.addEventListener('error', function () {
      if (!wrap.querySelector('.tile-thumb')) apply();   // 깨진 URL이면 자리표시로
    });
  }
}
/* 타일과 상세 모달의 바리에이션 표시를 현재 선택에 맞춘다 (전체 다시 그리기 없이). */
function syncVariantUI(tile) {
  var active = activeVariantIdx(tile);
  document.querySelectorAll('.tile[data-tile-id="' + tile.id + '"][data-tab-id="' + (tile.tabId != null ? tile.tabId : '') + '"]').forEach(function (wrap) {
    wrap.querySelectorAll('.tile-var').forEach(function (b) {
      b.classList.toggle('on', Number(b.dataset.vi) === active);
    });
    setTileThumb(wrap, tile);
    var p = wrap.querySelector('.tile-prompt');
    if (p) p.textContent = activePrompt(tile);
  });
  if (state.detailTile && state.detailTile.tabId === tile.tabId && state.detailTile.id === tile.id) {
    renderDetailVariants(tile);
    $('detailPrompt').value = activePrompt(tile);
    setThumbInto($('detailThumb'), $('detailThumbWrap'), tile);
  }
}
/* 상세 모달의 바리에이션 버튼을 그린다. */
function renderDetailVariants(tile) {
  var box = $('detailVariants');
  if (!box) return;
  var vs = tileVariants(tile);
  var active = activeVariantIdx(tile);
  /* 맨 앞의 '기본' 버튼 — 베이스 프롬프트로 돌아간다 (data-vi="-1"). */
  box.innerHTML = '<button type="button"' + variantBtnAttrs({ label: '기본' }, -1, active) + ' data-vi="-1">기본</button>' +
    vs.map(function (v, i) {
    return '<button type="button"' + variantBtnAttrs(v, i, active) + ' data-vi="' + i + '">' +
      (v.thumb ? '<img class="var-btn-thumb" src="' + esc(thumbUrl(v.thumb, 100)) + '" alt="" onerror="tileThumbError(this)">' : '') +
      esc(v.label || v.prompt) + '</button>';
  }).join('');
  box.querySelectorAll('.tile-var').forEach(function (b) {
    var warm = function () { preloadVariantThumb(tile, Number(b.dataset.vi)); };
    b.addEventListener('pointerenter', warm);
    b.addEventListener('pointerdown', warm);
    b.addEventListener('focus', warm);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      setActiveVariant(tile, Number(b.dataset.vi));
      syncVariantUI(tile);
    });
  });
}
function getSearchIndex(tile) {
  var idx = searchCache.get(tile);
  if (idx) return idx;
  var fields = [tile.name, tile.prompt, tile.keyword, tile.description, tile.series, deriveSeries(tile), variantSearchText(tile)];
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
  // 공유 바이그램이 하나도 없으면 dice ≥ 0.7이 될 수 없음
  // — 이 조건만으로 거름. 길이 bound는 집합 크기와 달라 거짓 음성을 낼 수 있어 쓰지 않음.
  var shared = false;
  for (var i = 0; i < tokBigrams.length; i++) if (word.indexOf(tokBigrams[i]) !== -1) { shared = true; break; }
  if (!shared) return 0;
  return dice(tok, word);
}
/* 편집 거리 1 이내인지 (한 글자 교체·삽입·삭제) — '밀키웨이맛'→'밀크웨이맛' 같은 오타용.
   dice로는 0.5라 못 잡지만 한 글자만 다른 경우는 오타로 본다. */
function editDistance1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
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
  /* 별칭 확장(동방→touhou 등)은 정확히 들어 있을 때만 맞힌다.
     별칭까지 퍼지로 풀면 긴 바리에이션 텍스트에 글자가 순서대로 흩어져
     있다는 이유만으로 연관 없는 타일이 걸린다 (동방 검색에 최애 타일이
     나오던 원인). */
  if (v.alias) return false;
  // 부분 문자열(subsequence) + 가벼운 오타 허용(단어 단위 바이그램 유사도)
  // subsequence는 한 단어 안에서만, 첫 글자가 같고 그 단어가 토큰보다
  // 2자 넘게 길지 않을 때만 본다 — 느슨하면 'touhou'가 'toushirou'에 걸린다.
  // dice는 0.8 이상 + 첫 글자 일치만 — 0.55면 '쿠키런'이 '쿠키'(쿠키 클리커
  // 163명), '레이무'가 '레이', 'anastasia'가 'fantasia'(픽시브 판타지아
  // 398명), 'genshin'이 'shingeki'·'genshiken'에 걸려 연관 없는 결과가
  // 쏟아졌다. 편집 거리 1은 한글 토큰만 — 영어 로마자 이름은 한 글자 차이
  // ('touhou'/'toudou')가 흔한 별개 이름이라 오타로 보면 안 된다.
  if (tok.length >= 3) {
    var anyBigram = false;
    for (var b = 0; b < v.bigrams.length; b++) if (idx.norm.indexOf(v.bigrams[b]) !== -1) { anyBigram = true; break; }
    if (anyBigram) {
      var hangulTok = /[가-힣]/.test(tok);
      for (var j = 0; j < idx.words.length; j++) {
        var w = idx.words[j];
        if (w[0] !== tok[0]) continue;
        if (w.length >= tok.length && w.length <= tok.length + (hangulTok ? 2 : 1) &&
            isSubsequence(tok, w)) return true;
        if (Math.abs(w.length - tok.length) <= 2 &&
            diceWithPrefilter(tok, v.bigrams, w) >= 0.8) return true;
        if (hangulTok && tok.length >= 4 && editDistance1(tok, w)) return true;
      }
      // 짧은 필드 전체와의 유사도 (예: 이름이 토큰과 살짝 다른 경우)
      for (var m = 0; m < idx.norms.length; m++) {
        var f = idx.norms[m];
        if (f && f[0] === tok[0] && f.length <= tok.length * 1.5 + 2 && dice(tok, f) >= 0.8) return true;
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
  var rawToks = String(query || '').trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
  /* 'cookie run'·'genshin impact'·'blue archive'처럼 붙이면 별칭이 되는
     두 단어 시리즈명은 한 토큰으로 합친다 — 안 그러면 'run'·'impact'까지
     따로 맞아야 해서 시리즈 캐릭터 대부분이 빠진다 (쿠키런 22명만 나오던 원인). */
  if (rawToks.length > 1 && EXPAND_MAP[norm(rawToks.join(''))]) {
    rawToks = [rawToks.join('')];
  }
  return rawToks.map(function (tokRaw) {
    var tok = norm(tokRaw);
    function variantOf(t, alias) {
      var v = { t: t, hang: null, rom: null, chars: [], bigrams: [], alias: !!alias };
      if (/^[a-z]+$/.test(t)) { v.hang = norm(qwertyToHangul(t)); if (v.hang === t) v.hang = null; }
      if (/[가-힣]/.test(t)) { v.rom = norm(romanize(t)); if (v.rom === t) v.rom = null; }
      var seen = {};
      for (var i = 0; i < t.length; i++) { if (!seen[t[i]]) { seen[t[i]] = 1; v.chars.push(t[i]); } }
      for (var j = 0; j < t.length - 1; j++) v.bigrams.push(t.slice(j, j + 2));
      return v;
    }
    var variants = [variantOf(tok)];
    (EXPAND_MAP[tok] || []).forEach(function (e) { variants.push(variantOf(e, true)); });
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
function scoreTile(tile, query, prepared) {
  if (!query) return 1;
  var preps = prepared || prepareQuery(query);
  var name = norm(tile.name), keyword = norm(tile.keyword),
      series = norm(tile.series) + '|' + norm(deriveSeries(tile)),
      prompt = norm(tile.prompt), vars = null;
  /* 이름 단어 단위 — 공백을 지운 이름에서 단어 경계를 넘어 생긴 부분 문자열
     ('하쿠레이 무녀' 속 '레이무')이 진짜 이름 단어와 같은 점수를 받으면 안 된다. */
  var nameWords = String(tile.name || '').toLowerCase()
    .split(/[^0-9a-z가-힣]+/).filter(Boolean).map(norm);
  var score = 0;
  preps.forEach(function (p) {
    var best = 1;
    p.variants.forEach(function (v) {
      var s = 1;
      if (name === v.t) s = 14;
      else if (nameWords.indexOf(v.t) !== -1) s = 12;
      else if (name.indexOf(v.t) === 0) s = 11;
      else if (nameWords.some(function (w) { return w.indexOf(v.t) !== -1; })) s = 10;
      else if (series.split('|').indexOf(v.t) !== -1) s = 9;
      else if (series.indexOf(v.t) !== -1) s = 8;
      else if (keyword.indexOf(v.t) !== -1) s = 6;
      else if (prompt.indexOf(v.t) !== -1) s = 4;
      else {
        if (vars === null) vars = norm(variantSearchText(tile));
        if (vars.indexOf(v.t) !== -1) s = 3;
        /* 줄임말·오타로 이름에 닿은 경우 ('아나샤'→아나스타샤) — 점수 1로
           동률이면 샤드 순서대로 밀려나므로 이름 퍼지 일치는 위로 올린다. */
        else if (v.t.length >= 3 && nameWords.some(function (w) {
          return w[0] === v.t[0] && w.length >= v.t.length && w.length <= v.t.length + 2 &&
            isSubsequence(v.t, w);
        })) s = 7;
      }
      if (v.alias) s -= 2.5;   // 원래 검색어로 맞은 쪽이 별칭보다 위 ('아나스타샤' 검색 시 영어 이름 타일이 본가보다 위에 오지 않게)
      if (s > best) best = s;
    });
    score += best;
  });
  /* 여러 단어 검색어가 프롬프트에 구(phrase) 그대로 있으면 가산
     ('hakurei reimu' — 본가 타일이 토큰별 점수만으로 밀리지 않게). */
  if (preps.length > 1) {
    var phrase = preps.map(function (p) { return p.tok; }).join('');
    if (prompt.indexOf(phrase) !== -1) score += 6;
    if (name.indexOf(phrase) !== -1) score += 6;
  }
  return score;
}

/* ---------- 시리즈 파생 ---------- */
function normSeriesKey(s) { return String(s || '').toLowerCase().replace(/[\s_\-:'’!]+/g, ''); }
/* 시리즈 표는 수천 개라 타일마다 전체를 훑으면 브라우저가 멈춘다 (캐릭터 12만 명).
   정확 일치는 미리 만든 표로, 접두사 검사는 정규화된 별칭 목록으로, 결과는 캐시한다.
   판정 순서·결과는 기존 전체 스캔과 동일하다 (먼저 나온 항목이 이긴다). */
var _seriesExact = null;
var _seriesPrefix = null;
var _seriesMatchCache = {};
function seriesTables() {
  if (_seriesExact) return;
  _seriesExact = {};
  _seriesPrefix = [];
  SERIES.forEach(function (s) {
    var koKey = normSeriesKey(s.ko);
    if (koKey && !_seriesExact[koKey]) _seriesExact[koKey] = s.ko;
    (s.aliases || []).forEach(function (al) {
      var a = normSeriesKey(al);
      if (!a) return;
      if (!_seriesExact[a]) _seriesExact[a] = s.ko;
      if (a.length >= 3) _seriesPrefix.push([a, s.ko]);
    });
  });
}
function matchSeriesKey(raw) {
  var n = normSeriesKey(raw);
  if (!n || NON_SERIES[n]) return null;
  if (Object.prototype.hasOwnProperty.call(_seriesMatchCache, n)) return _seriesMatchCache[n];
  seriesTables();
  var result = _seriesExact[n] || null;
  if (!result) {
    for (var i = 0; i < _seriesPrefix.length; i++) {
      var a = _seriesPrefix[i][0];
      if (n.indexOf(a) === 0 || a.indexOf(n) === 0) { result = _seriesPrefix[i][1]; break; }
    }
  }
  _seriesMatchCache[n] = result;
  return result;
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
/* 캐릭터 탭 시리즈 폴더.
   시리즈 판정: 프롬 첫 줄 괄호 한정자 -> 한국어 매핑(SERIES) -> series 필드 -> '기타'.
   (괄호 없는 타일이 많아 series 필드를 함께 봐야 '기타'가 절반을 넘지 않는다) */
var _folderCache = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
function folderSeriesOf(tile) {
  if (_folderCache && _folderCache.has(tile)) return _folderCache.get(tile);
  var result = '기타';
  var firstLine = String(tile.prompt || '').split('\n')[0];
  var parens = (firstLine.match(/\(([^()]*)\)/g) || [])
    .map(function (p) { return p.slice(1, -1).trim(); })
    .filter(function (p) { return p && !NON_SERIES[normSeriesKey(p)]; });
  var seriesField = (tile.series && !NON_SERIES[normSeriesKey(tile.series)])
    ? (matchSeriesKey(tile.series) || tile.series) : '';
  /* 버튜버는 소속사(series 필드) 기준으로 나눈다.
     괄호가 (vtuber)뿐이거나 series 필드가 소속사면 소속사 폴더로 간다. */
  var AGENCIES = ['홀로라이브', '홀로스타즈', '니지산지', '스텔라이브', '왁타버스',
    '페이즈 커넥트', '브이스포', '아이돌 코프', 'KMNZ', '네오포르테', '프로덕션 카와이'];
  var parenHit = null;
  for (var i = 0; i < parens.length; i++) {
    var hit = matchSeriesKey(parens[i]);
    if (hit) { parenHit = hit; break; }
  }
  if (AGENCIES.indexOf(seriesField) !== -1 &&
      (!parenHit || parenHit === '버튜버' || AGENCIES.indexOf(parenHit) !== -1)) {
    result = seriesField;
  } else if (parenHit) {
    result = parenHit;
  } else if (parens.length) {
    result = parens[parens.length - 1];
  } else if (seriesField) {
    result = seriesField;
  }
  if (_folderCache) _folderCache.set(tile, result);
  return result;
}
function charFolders(tiles) {
  var map = {};
  tiles.forEach(function (t) {
    var s = folderSeriesOf(t);
    if (!map[s]) map[s] = { name: s, count: 0, thumbTile: null };
    map[s].count++;
    if (!map[s].thumbTile && displayThumb(t)) map[s].thumbTile = t;
  });
  return Object.keys(map).map(function (k) { return map[k]; })
    .sort(function (a, b) {
      if (a.name === '기타') return 1;
      if (b.name === '기타') return -1;
      return b.count - a.count || a.name.localeCompare(b.name, 'ko');
    });
}
function inCharFolderMode() {
  return state.activeTabId === 18 && !state.query.trim();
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
/* ---------- Firebase 데이터 계층 ---------- */
/* RTDB가 유일한 저장소다. 오버레이(localStorage 스테이징)는 깃헙 시절의 우회책이라
   없앴다 — RTDB 값이 곧 진실이며, 낡은 오버레이가 새 데이터를 덮지 않는다.
   모든 편집은 RTDB에 바로 쓴다 (도시처럼). */
var fbApp = null;
var fbDb = null;
function fbInit() {
  if (fbDb) return fbDb;
  if (!window.firebase) throw new Error('Firebase SDK를 불러오지 못했어요');
  if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
  fbApp = firebase.app();
  fbDb = firebase.database();
  return fbDb;
}
function fbRef(path) { return fbInit().ref(path); }

/* ---------- 로그인 (Firebase Auth) ----------
   편집은 Don만: 로그인한 사용자만 RTDB에 쓸 수 있다 (규칙 잠금 후).
   보기는 로그인 없이도 된다 (읽기는 공개).
   세션은 Firebase Auth 기본 저장 방식을 쓴다 — 브라우저마다 한 번만 로그인하면 된다.
   이메일·비밀번호는 어디에도 저장하지 않는다 (기억하기 없음). */
var fbAuth = null;
function fbAuthInit() {
  if (fbAuth) return fbAuth;
  fbInit();
  if (!firebase.auth) throw new Error('Firebase Auth SDK를 불러오지 못했어요');
  fbAuth = firebase.auth();
  return fbAuth;
}
function isSignedIn() { return !!(fbAuth && fbAuth.currentUser); }
/* 편집 진입 가드: 로그인 안 했으면 로그인 안내 후 false. */
function requireAuth() {
  if (isSignedIn()) return true;
  toast('로그인해야 편집할 수 있어요');
  openModal('authModal');
  return false;
}
/* Firebase Auth 오류를 짧은 한국어로 바꾼다. */
function authErrMsg(err) {
  var c = (err && err.code) || '';
  if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' ||
      c === 'auth/user-not-found' || c === 'auth/invalid-email') return '이메일이나 비밀번호가 달라요. 다시 확인해 주세요.';
  if (c === 'auth/too-many-requests') return '로그인 시도가 너무 많아요. 잠시 뒤에 다시 해요.';
  if (c === 'auth/network-request-failed') return '네트워크 문제로 로그인에 실패했어요.';
  if (c === 'auth/operation-not-allowed') return '이메일 로그인이 켜져 있지 않아요. Firebase 콘솔에서 확인해 주세요.';
  return '로그인에 실패했어요. (' + (err && err.message || err) + ')';
}
function authShowError(msg) {
  var el = $('authError');
  if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  toast(msg);
}
/* 헤더 로그인 버튼 표시를 로그인 상태에 맞춘다. */
function renderAuthBtn() {
  var b = $('authBtn');
  if (!b) return;
  if (isSignedIn()) {
    b.textContent = '로그아웃';
    b.title = (fbAuth.currentUser.email || '') + ' 로 로그인됨';
  } else {
    b.textContent = '로그인';
    b.title = '편집하려면 로그인해요';
  }
}
/* 로그인 상태에 따라 편집 버튼을 보이거나 숨긴다.
   타일 하단 수정/삭제 버튼은 tileHtml에서 아예 안 그린다 (다시 그려도 유지됨).
   로그아웃하면서 순서 변경 모드였으면 모드를 끈다. */
function updateEditVisibility() {
  var on = isSignedIn();
  ['addTileBtn', 'addTabBtn', 'renameTabBtn', 'deleteTabBtn', 'catEditBtn', 'reorderBtn'].forEach(function (id) {
    var el = $(id); if (el) el.style.display = on ? '' : 'none';
  });
  var d = $('editTileBtn'); if (d) d.style.display = on ? '' : 'none';
  var dd = $('deleteTileBtn'); if (dd) dd.style.display = on ? '' : 'none';
  var ad = $('adoptDetailBtn');
  if (ad && state.detailTile) {
    ad.style.display = (on && !state.detailTile.mirror && state.detailTile.tabId !== 19) ? '' : 'none';
  }
  if (!on && state.reorderMode) {
    state.reorderMode = false;
    $('tabStrip').classList.remove('reorder-on');
    $('reorderBtn').setAttribute('aria-pressed', 'false');
    $('reorderBtn').textContent = '↕ 탭 순서';
    renderTabs();
  }
  if (!on && state.catEdit) {
    state.catEdit = false;
    $('catEditBtn').textContent = '카테고리 편집';
    renderChips();
  }
}

/* RTDB 스냅샷 값을 타일 배열로 정규화한다 (없음·객체 → 배열). */
function fbTilesArray(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') {
    return Object.keys(val).sort(function (a, b) { return Number(a) - Number(b); })
      .map(function (k) { return val[k]; }).filter(function (t) { return t != null; });
  }
  return [];
}
/* tabs 메타를 RTDB에 쓸 형태({dataVersion, tabs})로 만든다.
   tileCount는 로드된 타일 수로 다시 계산한다 (못 불러온 탭은 기존 값 유지). */
function buildTabsMeta() {
  var tabs = state.tabOrder.map(function (id) { return tabById(id); }).filter(Boolean)
    .map(function (t) {
      var cnt;
      if (t.id === 18) cnt = state.charIndex ? state.charIndex.total : (t.tileCount || 0);
      else if (state.loadedTabs[t.id]) cnt = (state.tiles[t.id] || []).length;
      else cnt = t.tileCount || 0;
      var entry = { id: t.id, name: t.name, tileCount: cnt };
      if (t.more) entry.more = true;
      if (Array.isArray(t.groupOrder) && t.groupOrder.length) entry.groupOrder = t.groupOrder;
      return entry;
    });
  return { dataVersion: state.dataVersion + 1, tabs: tabs };
}
/* 빈 필드는 저장하지 않는다 (타일 수만 개면 빈 문자열도 용량이 된다). */
function stripTile(t) {
  var o = {};
  Object.keys(t || {}).forEach(function (k) {
    if (k.charAt(0) === '_') return;
    var v = t[k];
    if (v === '' || v === 0 || v === null || v === undefined) return;
    if (k === 'variants' && Array.isArray(v)) {
      o[k] = v.map(function (x) {
        var y = {};
        Object.keys(x || {}).forEach(function (kk) { if (x[kk] !== '' && x[kk] != null) y[kk] = x[kk]; });
        return y;
      });
      return;
    }
    o[k] = v;
  });
  return o;
}
/* 한 탭의 타일 배열을 updates 객체에 넣는다.
   캐릭터 탭(18)은 시리즈 샤드(vault/charSeries)로만 쓴다 — 옛 18a/18b는
   백업으로 남겨두고 다시 쓰지 않는다 (한 번에 25MB를 올리던 원인). */
function fbTileWrites(tabId, updates) {
  if (tabId === 18) return;
  updates['vault/tiles/' + tabId] = (state.tiles[tabId] || []).map(stripTile);
}
function fbTileRemovals(tabId, updates) {
  if (tabId === 18) {
    updates['vault/tiles/18a'] = null;
    updates['vault/tiles/18b'] = null;
    updates['vault/charIndex'] = null;
    updates['vault/charSeries'] = null;
    updates['vault/charSearch'] = null;
  } else {
    updates['vault/tiles/' + tabId] = null;
  }
}
/* 변경을 RTDB에 한 번의 원자적 업데이트로 쓴다.
   changedTabIds: 타일 배열도 함께 쓸 탭 id 목록 (메타만 바꿀 땐 []).
   removedTabIds: RTDB에서 지울 탭 id 목록 (타일 노드 삭제).
   dataVersion은 모든 변경마다 +1 한다 (깃헙 시절과 동일한 규칙).
   쓰기는 직렬화한다 — 빠른 연속 편집에도 dataVersion이 꼬이지 않는다.
   실패하면 2초 뒤 한 번 다시 시도하고, 그래도 안 되면 알린다. */
var _persistChain = Promise.resolve();
function persistToFirebase(changedTabIds, removedTabIds, extraUpdates) {
  var task = function () { return persistOnce(changedTabIds, removedTabIds, extraUpdates); };
  var p = _persistChain.then(task, task);
  _persistChain = p.catch(function () {});
  return p;
}
function persistOnce(changedTabIds, removedTabIds, extraUpdates) {
  var meta = buildTabsMeta();
  var updates = { 'vault/tabs': meta };
  if (extraUpdates) Object.keys(extraUpdates).forEach(function (k) { updates[k] = extraUpdates[k]; });
  (changedTabIds || []).forEach(function (tabId) { fbTileWrites(tabId, updates); });
  (removedTabIds || []).forEach(function (tabId) { fbTileRemovals(tabId, updates); });
  function attempt() { return fbRef().update(updates); }
  return attempt().catch(function () {
    return new Promise(function (res) { setTimeout(res, 2000); }).then(attempt);
  }).then(function () {
    state.dataVersion = meta.dataVersion;
  }).catch(function (err) {
    if (err && err.code === 'PERMISSION_DENIED') {
      toast('로그인해야 저장할 수 있어요. 로그인하고 다시 시도해 주세요.');
    } else {
      toast('Firebase 저장에 실패했어요. 네트워크를 확인하고 다시 시도해 주세요. (' + (err && err.message || err) + ')');
    }
    throw err;
  });
}
/* 타일 내용 변경 시 호출: 해당 탭 타일 + tabs 메타를 바로 RTDB에 쓴다.
   캐릭터 탭은 바뀐 시리즈 파트 하나만, 최애 탭은 저장 뒤 연결 캐릭터만 동기화한다. */
function saveTabTiles(tabId, charChange) {
  globalCache.clear();
  if (tabId === 18) return persistCharChange(charChange);
  if (tabId === 19) {
    return persistToFirebase([19], []).then(function () { return syncFavToChar(); });
  }
  return persistToFirebase([tabId], []).then(function () { return syncTabToFav(tabId); });
}
/* 캐릭터 외 탭 타일을 수정하면 채택 복사본(최애 탭)에도 썸네일·바리에이션·프롬을 맞춘다. */
function syncTabToFav(tabId) {
  return loadTabTiles(19).then(function () {
    var favs19 = state.tiles[19] || [];
    var src = state.tiles[tabId] || [];
    var byId = {};
    src.forEach(function (t) { byId[t.id] = t; });
    var changed = false;
    favs19.forEach(function (fav) {
      if (!fav.linkId || (fav.linkTabId || 18) !== tabId || !byId[fav.linkId]) return;
      var s = byId[fav.linkId];
      ['thumb', 'variants', 'prompt'].forEach(function (k) {
        var a = JSON.stringify(s[k] || null), b = JSON.stringify(fav[k] || null);
        if (a !== b) { if (s[k]) fav[k] = JSON.parse(a); else delete fav[k]; changed = true; }
      });
    });
    if (changed) return persistToFirebase([19], []);
    return null;
  }).catch(function () { return null; });
}
/* 최애 탭(19)과 캐릭터 탭(18) 연결 타일 동기화.
   linkId(최애->캐릭터)/favId(캐릭터->최애)가 있으면 썸네일·바리에이션·프롬을 양쪽에 맞춘다. */
function syncLinkedTiles(tabId) {
  if (tabId !== 18) return []; // 19->18은 syncFavToChar가 샤드 단위로 처리
  var src = (state.tiles[tabId] || []);
  var dstTab = tabId === 19 ? 18 : 19;
  var dst = (state.tiles[dstTab] || []);
  if (!dst.length) return [];
  var byId = {};
  dst.forEach(function (t) { byId[t.id] = t; });
  var changed = false;
  src.forEach(function (t) {
    var pairId = tabId === 19 ? t.linkId : t.favId;
    if (!pairId || !byId[pairId]) return;
    var p = byId[pairId];
    ['thumb', 'variants', 'prompt'].forEach(function (k) {
      var a = JSON.stringify(t[k] || null), b = JSON.stringify(p[k] || null);
      if (a !== b) { p[k] = t[k] ? JSON.parse(a) : t[k]; changed = true; }
    });
  });
  return changed ? [dstTab] : [];
}
/* 탭 메타(이름·순서·더보기·그룹 순서)만 바꿨을 때 호출. */
function saveTabsMeta() {
  return persistToFirebase([], []);
}
/* 탭이 사라졌을 때 로컬 상태·리스너를 정리한다. */
function detachTabListeners(tabId) {
  fbTileKeys(tabId).forEach(function (key) {
    try { fbRef('vault/tiles/' + key).off('value'); } catch (e) {}
  });
  state._tabListening[tabId] = false;
}
function cleanupTabState(tabId) {
  detachTabListeners(tabId);
  delete state.tiles[tabId];
  delete state.loadedTabs[tabId];
  delete state._tabLoading[tabId];
  delete state._tabChunks[tabId];
}
/* RTDB tabs 스냅샷을 로컬 상태에 반영한다 (초기 로드 + 다른 기기 변경 실시간 반영).
   사라진 탭은 로컬에서도 정리한다. 초기화가 끝난 뒤의 변경이면 화면을 다시 그린다. */
function applyTabsSnapshot(meta) {
  var tabs = (meta && Array.isArray(meta.tabs)) ? meta.tabs : [];
  var prevActive = state.activeTabId;
  var prevIds = {};
  state.tabs.forEach(function (t) { prevIds[t.id] = 1; });
  state.dataVersion = (meta && meta.dataVersion) || 1;
  state.tabs = tabs;
  state.tabOrder = tabs.map(function (t) { return t.id; });
  Object.keys(prevIds).forEach(function (id) {
    if (!tabById(Number(id))) cleanupTabState(Number(id));
  });
  if (prevActive != null && !tabById(prevActive)) {
    state.activeTabId = state.tabOrder[0] != null ? state.tabOrder[0] : null;
    state.query = ''; state.grpFilter = ''; state.seriesFilter = ''; state.shown = PAGE;
    var ts = $('tabSearch'); if (ts) ts.value = '';
  }
  if (state._tabsReady) {
    renderAll();
    refreshGlobalIfVisible();
  }
}

/* ---------- 데이터 로드 (Firebase RTDB) ---------- */
/* 18번 탭(캐릭터 10,217개)은 RTDB에 18a/18b 두 노드로 나눠 저장한다.
   로드·저장 모두 이 표를 따른다. 청크 경계는 앞쪽 절반(ceil)이다. */
var TILE_CHUNKS = { 18: ['18a', '18b'] };
/* 탭의 RTDB 타일 노드 키 목록. */
function fbTileKeys(tabId) {
  return TILE_CHUNKS[tabId] ? TILE_CHUNKS[tabId].slice() : [String(tabId)];
}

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
function fsArr(fields, key) {
  // Firestore arrayValue: {arrayValue: {values: [{stringValue: 'x'}, ...]}}
  var v = fields && fields[key];
  var vals = v && v.arrayValue && v.arrayValue.values;
  if (!Array.isArray(vals)) return [];
  var out = [];
  vals.forEach(function (e) {
    if (e && typeof e.stringValue === 'string') out.push(e.stringValue);
  });
  return out;
}
/* 트렁크 태그 규칙 (트렁크 코드와 동일): staff→franchise, sports→athletic,
   jirai→lolita, cat/bunny는 버림, TAGS 목록에 있는 것만 인정. themes는 무시. */
var TRUNK_TAGS = ['casual','uniform','athletic','costume','dress','swim','underwear','pajamas','special','maid','school','nun','military','hanbok','china','japan','fantasy','party','specialday','lolita','pervert','franchise'];
var UNIFORM_TAGS = ['uniform','maid','school','nun','military','franchise'];
function mapTrunkTag(v) {
  if (v === 'staff') return 'franchise';
  if (v === 'sports') return 'athletic';
  if (v === 'jirai') return 'lolita';
  if (v === 'cat' || v === 'bunny') return null;
  return TRUNK_TAGS.indexOf(v) >= 0 ? v : null;
}
function normalizeTrunkTags(tags, sub) {
  var out = [];
  var push = function (v) {
    var m = mapTrunkTag(v);
    if (m && out.indexOf(m) < 0) out.push(m);
  };
  if (Array.isArray(tags) && tags.length) { tags.forEach(push); return out; }
  if (sub) push(sub);
  return out;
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
    tags: normalizeTrunkTags(fsArr(f, 'tags'), fsStr(f, 'sub')),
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
// v2: 미러 타일에 tags를 추가하면서 예전 저장본(태그 없음)을 버린다
var MIRROR_CACHE_KEY = 'trunkMirrorV2';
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
/* 한 청크의 RTDB 값을 받아 state.tiles[tabId]에 병합한다. */
function setTabChunk(tabId, key, arr) {
  if (!state._tabChunks[tabId]) state._tabChunks[tabId] = {};
  state._tabChunks[tabId][key] = arr;
  var out = [];
  fbTileKeys(tabId).forEach(function (k) { out = out.concat(state._tabChunks[tabId][k] || []); });
  state.tiles[tabId] = out;
}
/* 다른 기기에서 바뀐 타일이 실시간으로 들어왔을 때 화면을 갱신한다.
   RTDB가 진실이므로 로컬에 있던 값은 그대로 교체한다. */
function onRemoteTilesChanged(tabId) {
  globalCache.clear();
  if (tabId === state.activeTabId) { renderChips(); renderGrid(); }
  updateHeaderCounts();
  updateTabInfo();
  refreshGlobalIfVisible();
}
/* ---------- 캐릭터 탭 지연 로딩 ----------
   캐릭터 126,886명을 한 번에 받으면 약 25MB라 브라우저가 죽는다.
   그래서 나눠 둔다:
   - vault/charIndex: 시리즈 폴더 목록·개수만 (약 423KB). 캐릭터 탭에 들어올 때 한 번.
   - vault/charSeries/<키>[_파트]: 시리즈별 타일 본문 (파트당 1,000명).
     폴더를 눌렀을 때 그 시리즈만, 파트가 여럿이면 순서대로 받아 먼저 받은 것부터 보여준다.
   - vault/charSearch/<0..63>/<id>: [이름, 폴더번호, 프롬 첫 줄, 썸네일, 파트]
     검색할 때만 샤드를 순서대로 받아 결과가 차는 대로 보여준다 (샤드당 약 117KB).
     받은 샤드는 IndexedDB에 보관해 다음 방문 검색은 다시 받지 않는다.
   옛 vault/tiles/18a·18b는 백업으로 남겨두고 읽지도 쓰지도 않는다.
   charIndex가 없으면(마이그레이션 전) 옛 방식으로 폴백한다. */
function charEntry(name) {
  if (!state.charIndex) return null;
  var folders = state.charIndex.folders || [];
  for (var i = 0; i < folders.length; i++) if (folders[i][0] === name) return folders[i];
  return null;
}
function charEntryIndex(name) {
  if (!state.charIndex) return -1;
  var folders = state.charIndex.folders || [];
  for (var i = 0; i < folders.length; i++) if (folders[i][0] === name) return i;
  return -1;
}
function charPartKey(entry, part) {
  return entry[3] > 1 ? entry[2] + '_' + part : entry[2];
}
function loadCharIndex() {
  if (state.charIndex) return Promise.resolve(state.charIndex);
  if (state._charIndexLoading) return state._charIndexLoading;
  state._charIndexLoading = fbRef('vault/charIndex').once('value').then(function (snap) {
    var val = snap.val();
    if (!val || !Array.isArray(val.folders)) {
      state._charLegacy = true;
      return loadLegacyCharTiles().then(function () { return null; });
    }
    state.charIndex = val;
    state.loadedTabs[18] = true;
    if (!state.tiles[18]) state.tiles[18] = [];
    updateHeaderCounts(); updateTabInfo(); renderTabs();
    return val;
  }).catch(function () {
    state._charLegacy = true;
    return loadLegacyCharTiles().then(function () { return null; });
  });
  return state._charIndexLoading;
}
function loadLegacyCharTiles() {
  if (state.loadedTabs[18]) return Promise.resolve(state.tiles[18] || []);
  return Promise.all(['18a', '18b'].map(function (k) {
    return fbRef('vault/tiles/' + k).once('value').then(function (snap) { return fbTilesArray(snap.val()); });
  })).then(function (parts) {
    state.tiles[18] = parts[0].concat(parts[1]);
    state.loadedTabs[18] = true;
    return state.tiles[18];
  });
}
function loadCharPart(entry, part) {
  var key = charPartKey(entry, part);
  if (state._charPartCache[key]) return Promise.resolve(state._charPartCache[key]);
  if (state._charPartLoading[key]) return state._charPartLoading[key];
  state._charPartLoading[key] = fbRef('vault/charSeries/' + key).once('value').then(function (snap) {
    var arr = fbTilesArray(snap.val());
    arr.forEach(function (t) { t.tabId = 18; t._charFolder = entry[0]; t._charPart = part; });
    state._charPartCache[key] = arr;
    delete state._charPartLoading[key];
    // 캐시가 무한히 크지 않게 오래된 파트부터 버린다 (지금 보는 폴더는 유지)
    var keys = Object.keys(state._charPartCache);
    if (keys.length > 40) {
      var keep = {};
      var cur = state.charFolder && charEntry(state.charFolder);
      if (cur) for (var p = 0; p < cur[3]; p++) keep[charPartKey(cur, p)] = 1;
      for (var i = 0; i < keys.length && Object.keys(state._charPartCache).length > 40; i++) {
        if (!keep[keys[i]]) delete state._charPartCache[keys[i]];
      }
    }
    return arr;
  });
  return state._charPartLoading[key];
}
/* 시리즈 폴더 하나를 연다. 파트가 여럿이면 순서대로 받아 먼저 받은 것부터 보여준다. */
function loadCharFolder(name) {
  return loadCharIndex().then(function () {
    if (state._charLegacy) return state.tiles[18] || [];
    var entry = charEntry(name);
    if (!entry) { state.tiles[18] = []; return []; }
    if (state._charFolderLoading === name) return state.tiles[18] || [];
    state._charFolderLoading = name;
    var acc = [];
    var chain = Promise.resolve();
    var parts = entry[3] || 1;
    for (var p = 0; p < parts; p++) {
      (function (part) {
        chain = chain.then(function () {
          return loadCharPart(entry, part).then(function (arr) {
            acc = acc.concat(arr);
            if (state.activeTabId === 18 && state.charFolder === name && !state.query.trim()) {
              state.tiles[18] = acc;
              state._charTilesFolder = name;
              renderChips(); renderGrid();
            }
          });
        });
      })(p);
    }
    return chain.then(function () {
      if (state._charFolderLoading === name) state._charFolderLoading = null;
      if (state.activeTabId === 18 && state.charFolder === name && !state.query.trim()) {
        state.tiles[18] = acc;
        state._charTilesFolder = name;
        renderChips(); renderGrid(); updateTabInfo();
      }
      return acc;
    });
  });
}
function openCharFolder(name) {
  if (state.charFolder !== name) { state.tiles[18] = []; state._charTilesFolder = null; }
  state.charFolder = name;
  state.shown = PAGE;
  state._charAll = null;
  renderChips(); renderGrid();
  if (name && name !== '__all__') loadCharFolder(name);
  if (name === '__all__') loadCharAllNext();
}
/* 검색 인덱스의 의사 타일 — 이름·프롬 첫 줄만 있다. 본문(바리에이션·설명)은
   클릭할 때 해당 시리즈 파트에서 진짜 타일을 가져와 바꾼다. */
function charPseudo(id, e) {
  var folders = (state.charIndex && state.charIndex.folders) || [];
  var entry = folders[e[1]] || [];
  return {
    id: Number(id), tabId: 18, name: e[0] || '', prompt: e[2] || '',
    series: entry[0] || '', grp: '캐릭터', thumb: e[3] || '',
    _pseudo: true, _charFolder: entry[0] || '', _charPart: e[4] || 0
  };
}
function idbGet(key) {
  return mirrorDb().then(function (db) {
    return new Promise(function (resolve) {
      var req = db.transaction('kv', 'readonly').objectStore('kv').get(key);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function () { resolve(null); };
    });
  }).catch(function () { return null; });
}
function idbPut(key, val) {
  return mirrorDb().then(function (db) {
    return new Promise(function (resolve) {
      var tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { resolve(false); };
    });
  }).catch(function () { return false; });
}
function loadCharSearchShard(i) {
  if (state._charSearchCache[i]) return Promise.resolve(state._charSearchCache[i]);
  var cacheKey = 'charSearch:' + (state.charIndex && state.charIndex.builtAt || '') + ':' + i;
  return idbGet(cacheKey).then(function (cached) {
    if (cached && typeof cached === 'object') return cached;
    return fbRef('vault/charSearch/' + i).once('value').then(function (snap) {
      var val = snap.val() || {};
      idbPut(cacheKey, val);
      return val;
    });
  }).then(function (obj) {
    var arr = Object.keys(obj).map(function (id) { return charPseudo(id, obj[id]); });
    state._charSearchCache[i] = arr;
    return arr;
  });
}
/* 캐릭터 전체에서 검색 — 샤드를 순서대로 받으며 맞는 것만 모은다.
   onProgress(results, doneShards, totalShards)로 중간 결과를 흘려보낸다. */
function collectCharMatches(q, seq, onProgress) {
  return loadCharIndex().then(function () {
    if (state._charLegacy) {
      var prepared0 = prepareQuery(q);
      var all = (state.tiles[18] || []).filter(function (t) { return tileMatchesPrepared(t, prepared0); });
      if (onProgress) onProgress(all, 1, 1);
      return all;
    }
    var total = (state.charIndex && state.charIndex.searchShards) || 64;
    var prepared = prepareQuery(q);
    var results = [];
    var chain = Promise.resolve();
    for (var i = 0; i < total; i++) {
      (function (shard) {
        chain = chain.then(function () {
          if (seq !== state._charSearchSeq) return;
          return loadCharSearchShard(shard).then(function (arr) {
            if (seq !== state._charSearchSeq) return;
            arr.forEach(function (t) { if (tileMatchesPrepared(t, prepared)) results.push(t); });
            if (onProgress) onProgress(results.slice(), shard + 1, total);
            if (shard % 4 === 3) return new Promise(function (r) { setTimeout(r, 0); });
          });
        });
      })(i);
    }
    return chain.then(function () { return results; });
  });
}
/* 캐릭터 탭 안 검색 시작 (renderGrid가 부른다). */
function runCharTabSearch(q) {
  var seq = ++state._charSearchSeq;
  state._charSearchQuery = q;
  state._charSearchProgress = '검색 인덱스 받는 중…';
  state.tiles[18] = [];
  state._charTilesFolder = '__search__';
  collectCharMatches(q, seq, function (results, done, total) {
    if (seq !== state._charSearchSeq) return;
    state.tiles[18] = results;
    state._charSearchProgress = done < total ? ('검색 중… ' + done + '/' + total) : '';
    if (state.activeTabId === 18 && state.query.trim() === q) renderGrid();
  });
}
/* 전체보기 — 검색 샤드를 한 덩어리씩 이어 붙인다 (전체를 한 번에 받지 않음). */
function loadCharAllNext() {
  return loadCharIndex().then(function () {
    if (state._charLegacy) return state.tiles[18] || [];
    if (!state._charAll) state._charAll = { nextShard: 0, entries: [], loading: false };
    var all = state._charAll;
    var total = (state.charIndex && state.charIndex.searchShards) || 64;
    if (all.loading || all.nextShard >= total) return all.entries;
    all.loading = true;
    return loadCharSearchShard(all.nextShard).then(function (arr) {
      all.nextShard++;
      all.loading = false;
      var sorted = arr.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ko'); });
      all.entries = all.entries.concat(sorted);
      if (state.activeTabId === 18 && state.charFolder === '__all__' && !state.query.trim()) {
        state.tiles[18] = all.entries;
        state._charTilesFolder = '__all__';
        renderGrid();
      }
      return all.entries;
    });
  });
}
/* 의사 타일을 진짜 타일로 바꾼다 (해당 시리즈 파트만 받는다). */
function resolveCharTile(tile) {
  if (!tile || !tile._pseudo) return Promise.resolve(tile);
  return loadCharIndex().then(function () {
    var entry = charEntry(tile._charFolder);
    if (!entry) return tile;
    var parts = entry[3] || 1;
    var order = [tile._charPart || 0];
    for (var p = 0; p < parts; p++) if (p !== order[0]) order.push(p);
    var chain = Promise.resolve(null);
    order.forEach(function (part) {
      chain = chain.then(function (found) {
        if (found) return found;
        return loadCharPart(entry, part).then(function (arr) {
          for (var i = 0; i < arr.length; i++) if (arr[i].id === tile.id) return arr[i];
          return null;
        });
      });
    });
    return chain.then(function (full) {
      if (!full) return tile;
      var list = state.tiles[18] || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === tile.id && list[i]._pseudo) list[i] = full;
      state.globalResults.forEach(function (r) { if (r.tile && r.tile.id === tile.id && r.tile._pseudo) r.tile = full; });
      return full;
    });
  });
}
function charSearchEntryOf(tile, folderName) {
  return [tile.name || '', charEntryIndex(folderName),
    String(tile.prompt || '').split('\n')[0], displayThumb(tile) || '', tile._charPart || 0];
}
function charSearchShardOf(id) {
  var total = (state.charIndex && state.charIndex.searchShards) || 64;
  return ((id % total) + total) % total;
}
/* 캐릭터 타일 한 장의 변경(추가·수정·삭제·시리즈 이동)을 샤드 단위로 저장한다. */
function persistCharChange(change) {
  if (!change || !change.tile) return persistToFirebase([], []);
  var tile = change.tile;
  return loadCharIndex().then(function () {
    if (state._charLegacy) {
      // 폴백: 옛 방식 그대로 (인덱스가 없을 때만)
      var half = Math.ceil((state.tiles[18] || []).length / 2);
      var legacy = {};
      legacy['vault/tiles/18a'] = (state.tiles[18] || []).slice(0, half).map(stripTile);
      legacy['vault/tiles/18b'] = (state.tiles[18] || []).slice(half).map(stripTile);
      return persistToFirebase([], [], legacy);
    }
    var idx = state.charIndex;
    var prevFolder = change.prevFolder || null;
    var deleted = !!change.deleted;
    var isNew = !!change.isNew;
    var newFolder = deleted ? null : folderSeriesOf(tile);
    var updates = {};
    var indexChanged = false;
    var jobs = [];
    function writePart(entry, part) {
      var key = charPartKey(entry, part);
      var arr = state._charPartCache[key] || [];
      updates['vault/charSeries/' + key] = arr.map(stripTile);
    }
    function removeFromPrev() {
      var entry = charEntry(prevFolder);
      if (!entry) return Promise.resolve();
      var parts = entry[3] || 1;
      var chain = Promise.resolve(false);
      for (var p = 0; p < parts; p++) {
        (function (part) {
          chain = chain.then(function (done) {
            if (done) return true;
            return loadCharPart(entry, part).then(function (arr) {
              var at = -1;
              for (var i = 0; i < arr.length; i++) if (arr[i].id === tile.id) { at = i; break; }
              if (at === -1) return false;
              arr.splice(at, 1);
              writePart(entry, part);
              return true;
            });
          });
        })(p);
      }
      return chain.then(function () {
        entry[1] = Math.max(0, entry[1] - 1);
        indexChanged = true;
      });
    }
    function addToTarget() {
      var entry = charEntry(newFolder);
      if (!entry) {
        entry = [newFolder, 0, 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), 1];
        idx.folders.push(entry);
        indexChanged = true;
      }
      var part = (entry[3] || 1) - 1;
      return loadCharPart(entry, part).then(function (arr) {
        if (arr.length >= (idx.partSize || 1000)) {
          entry[3] = (entry[3] || 1) + 1;
          part = entry[3] - 1;
          state._charPartCache[charPartKey(entry, part)] = [];
          arr = state._charPartCache[charPartKey(entry, part)];
          indexChanged = true;
        }
        tile._charFolder = newFolder;
        tile._charPart = part;
        arr.push(tile);
        writePart(entry, part);
        entry[1]++;
        indexChanged = true;
      });
    }
    if (deleted || (prevFolder && prevFolder !== newFolder)) jobs.push(removeFromPrev());
    var seq = Promise.all(jobs).then(function () {
      if (deleted) {
        idx.total = Math.max(0, idx.total - 1);
        indexChanged = true;
        updates['vault/charSearch/' + charSearchShardOf(tile.id) + '/' + tile.id] = null;
        return null;
      }
      if (isNew || (prevFolder && prevFolder !== newFolder)) {
        if (isNew) {
          idx.total++;
          if (tile.id > (idx.maxId || 0)) idx.maxId = tile.id;
          indexChanged = true;
        }
        return addToTarget();
      }
      // 같은 시리즈 안 수정 — 그 파트만 다시 쓴다
      var entry = charEntry(newFolder);
      if (!entry) return addToTarget();
      var part = tile._charPart || 0;
      return loadCharPart(entry, part).then(function (arr) {
        var found = false;
        for (var i = 0; i < arr.length; i++) if (arr[i].id === tile.id) { arr[i] = tile; found = true; break; }
        if (!found) { arr.push(tile); entry[1]++; indexChanged = true; }
        writePart(entry, part);
      });
    });
    return seq.then(function () {
      /* 검색 샤드 캐시(메모리·IndexedDB)도 새 값으로 맞춘다 — 안 그러면
         추가한 캐릭터가 다음 방문 검색에 안 나오고, 지운 캐릭터가 남는다. */
      var shardNo = charSearchShardOf(tile.id);
      var shardArr = state._charSearchCache[shardNo];
      if (shardArr) {
        var at = -1;
        for (var i = 0; i < shardArr.length; i++) if (shardArr[i].id === tile.id) { at = i; break; }
        if (deleted) { if (at !== -1) shardArr.splice(at, 1); }
        else if (at !== -1) shardArr[at] = charPseudo(tile.id, charSearchEntryOf(tile, newFolder));
        else shardArr.push(charPseudo(tile.id, charSearchEntryOf(tile, newFolder)));
      }
      idbPut('charSearch:' + (idx.builtAt || '') + ':' + shardNo, null);
      if (!deleted) {
        updates['vault/charSearch/' + shardNo + '/' + tile.id] =
          charSearchEntryOf(tile, newFolder);
      }
      if (indexChanged) updates['vault/charIndex'] = idx;
      // 최애 연결 동기화 (캐릭터 -> 최애)
      var favJob = Promise.resolve();
      if (tile.favId) {
        favJob = loadTabTiles(19).then(function () {
          var favs19 = state.tiles[19] || [];
          for (var i = 0; i < favs19.length; i++) {
            if (favs19[i].id === tile.favId) {
              ['thumb', 'variants', 'prompt'].forEach(function (k) {
                if (tile[k]) favs19[i][k] = JSON.parse(JSON.stringify(tile[k]));
                else delete favs19[i][k];
              });
              updates['vault/tiles/19'] = favs19.map(stripTile);
              break;
            }
          }
        });
      }
      return favJob.then(function () { return persistToFirebase([], [], updates); });
    });
  });
}
/* 최애 탭 저장 뒤 연결 캐릭터 샤드만 동기화한다 (최애 -> 캐릭터). */
function syncFavToChar() {
  var favs19 = state.tiles[19] || [];
  var linked = favs19.filter(function (t) { return t.linkId; });
  if (!linked.length) return Promise.resolve();
  return loadCharIndex().then(function () {
    if (state._charLegacy) {
      var extra = syncLinkedTiles(19);
      return extra.length ? persistToFirebase([], []) : null;
    }
    var updates = {};
    var chain = Promise.resolve();
    linked.forEach(function (fav) {
      chain = chain.then(function () {
        if ((fav.linkTabId || 18) !== 18) {
          // 캐릭터 외 탭에서 채택한 복사본 — 그 탭 타일에 맞춘다
          return loadTabTiles(fav.linkTabId).then(function () {
            var arr = state.tiles[fav.linkTabId] || [];
            for (var i = 0; i < arr.length; i++) {
              if (arr[i].id !== fav.linkId) continue;
              var changed = false;
              ['thumb', 'variants', 'prompt'].forEach(function (k) {
                var a = JSON.stringify(fav[k] || null), b = JSON.stringify(arr[i][k] || null);
                if (a !== b) { if (fav[k]) arr[i][k] = JSON.parse(a); else delete arr[i][k]; changed = true; }
              });
              if (changed) updates['vault/tiles/' + fav.linkTabId] = arr.map(stripTile);
              break;
            }
          });
        }
        var shard = charSearchShardOf(fav.linkId);
        return fbRef('vault/charSearch/' + shard + '/' + fav.linkId).once('value').then(function (snap) {
          var e = snap.val();
          if (!e) return null;
          var folders = state.charIndex.folders || [];
          var entry = folders[e[1]];
          if (!entry) return null;
          var part = e[4] || 0;
          return loadCharPart(entry, part).then(function (arr) {
            for (var i = 0; i < arr.length; i++) {
              if (arr[i].id !== fav.linkId) continue;
              var changed = false;
              ['thumb', 'variants', 'prompt'].forEach(function (k) {
                var a = JSON.stringify(fav[k] || null), b = JSON.stringify(arr[i][k] || null);
                if (a !== b) {
                  if (fav[k]) arr[i][k] = JSON.parse(a); else delete arr[i][k];
                  changed = true;
                }
              });
              if (changed) {
                updates['vault/charSeries/' + charPartKey(entry, part)] = arr.map(stripTile);
                updates['vault/charSearch/' + shard + '/' + fav.linkId] =
                  charSearchEntryOf(arr[i], entry[0]);
              }
              break;
            }
          });
        });
      });
    });
    return chain.then(function () {
      if (Object.keys(updates).length) return persistToFirebase([], [], updates);
      return null;
    });
  });
}

function loadTabTiles(tabId) {
  if (tabId === 18) return loadCharIndex().then(function () { return state.tiles[18] || []; });
  if (state.loadedTabs[tabId]) return Promise.resolve(state.tiles[tabId] || []);
  if (state._tabLoading[tabId]) return state._tabLoading[tabId];
  var keys = fbTileKeys(tabId);
  var firstSeen = {};
  var got = 0;
  var p = new Promise(function (resolve) {
    function onChunk(key, arr) {
      setTabChunk(tabId, key, arr);
      if (!firstSeen[key]) {
        firstSeen[key] = true;
        got++;
        if (got === keys.length) {
          state.loadedTabs[tabId] = true;
          resolve(state.tiles[tabId]);
        }
      } else {
        onRemoteTilesChanged(tabId);
      }
    }
    keys.forEach(function (key) {
      fbRef('vault/tiles/' + key).on('value',
        function (snap) { onChunk(key, fbTilesArray(snap.val())); },
        function () { onChunk(key, []); });
    });
    state._tabListening[tabId] = true;
  });
  state._tabLoading[tabId] = p;
  if (tabId === MIRROR_TAB_ID) {
    // 의상 탭은 Vault 타일에 트렁크 미러를 합쳐서 보여준다.
    // 미러가 늦게 도착해도 개수·칩·격자·전체 검색에 바로 반영한다.
    p = p.then(function () {
      return loadTrunkMirror().then(function () {
        renderAll();
        refreshGlobalIfVisible();
      });
    }).then(function () { return state.tiles[tabId]; });
    state._tabLoading[tabId] = p;
  }
  return p;
}
function preloadAll() {
  /* 시작할 때 전부 받지 않는다. 캐릭터 탭(18)은 인덱스조차 들어갈 때 받고,
     큰 탭은 전체 검색을 할 때 받는다. 작은 탭만 뒤에서 천천히 준비한다. */
  var queue = state.tabs.filter(function (t) {
    return t.id !== 18 && !state.loadedTabs[t.id] && (t.tileCount || 0) <= 1200;
  }).map(function (t) { return t.id; });
  var done = 0;
  function tick() {
    done++;
    var el = $('preloadState');
    if (el) el.textContent = done >= queue.length
      ? '가벼운 탭 준비 완료 · 큰 탭과 캐릭터는 열 때 받아요'
      : '탭 준비 중 ' + done + '/' + queue.length;
    updateTabbarTop();
  }
  if (!queue.length) { tick(); return; }
  var i = 0;
  function next() {
    var slice = queue.slice(i, i + 2); i += 2;
    if (!slice.length) return;
    Promise.all(slice.map(function (id) { return loadTabTiles(id).then(tick, tick); })).then(next);
  }
  if (window.requestIdleCallback) requestIdleCallback(next, { timeout: 3000 });
  else setTimeout(next, 800);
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
  if (tab.id === 18) return state.charIndex ? state.charIndex.total : (tab.tileCount || 0);
  var loaded = state.loadedTabs[tab.id] ? state.tiles[tab.id] : null;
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
/* 의상 탭 서브탭 (트렁크 규칙과 동일):
   전체 = '||' 없는 일반 타일 전부, 유니폼 = 일반 타일 중 UNIFORM_TAGS,
   사복 = 일반 타일 중 casual, 판타지 = 일반 타일 중 fantasy,
   기타 = 일반 타일 중 태그 없음, 랜덤존 = '||' 있는 타일.
   볼트 자체 타일은 tags가 없어서 태그 없는 걸로 취급한다. */
function isRandomTile(t) { return (t.prompt || '').indexOf('||') >= 0; }
function outfitTileTags(t) { return Array.isArray(t.tags) ? t.tags : []; }
function outfitSubMatch(t, sub) {
  if (sub === 'random') return isRandomTile(t);
  if (isRandomTile(t)) return false;
  var tags = outfitTileTags(t);
  if (sub === 'uniform') return UNIFORM_TAGS.some(function (tag) { return tags.indexOf(tag) >= 0; });
  if (sub === 'casual') return tags.indexOf('casual') >= 0;
  if (sub === 'fantasy') return tags.indexOf('fantasy') >= 0;
  if (sub === 'other') return tags.length === 0;
  return true; // 'all'
}
function filteredTiles() {
  var tiles = currentTiles();
  var q = state.query.trim();
  var prepared = prepareQuery(q);
  var out = tiles.filter(function (t) {
    // 그룹 칩과 같은 정규화 — 칩은 빈 그룹을 '(그룹 없음)'으로 보여준다.
    // (기존: 빈 그룹 타일은 '(그룹 없음)' 칩을 눌러도 0건이 나왔음 — 의상 탭 42개 전부 해당)
    if (state.activeTabId !== 18 && state.grpFilter && (t.grp || '(그룹 없음)') !== state.grpFilter) return false;
    if (state.seriesFilter && deriveSeries(t) !== state.seriesFilter) return false;
    // 캐릭터 탭은 이미 해당 시리즈/검색 결과만 받아 둔 상태라 폴더 필터를 다시 걸지 않는다
    // 의상 탭 서브탭 필터 (트렁크 규칙) — 'all'도 랜덤 타일은 제외
    if (state.activeTabId === MIRROR_TAB_ID && state.grpFilter === 'costume-general' && !outfitSubMatch(t, state.outfitSub)) return false;
    if (state.activeTabId === MIRROR_TAB_ID && state.grpFilter === '의상' && state.outfitSub !== 'all' && (t.sub || '') !== state.outfitSub) return false;
    return tileMatchesPrepared(t, prepared);
  });
  if (q) {
    var scores = new Map();
    out.forEach(function (t) { scores.set(t, scoreTile(t, q, prepared)); });
    out.sort(function (a, b) { return scores.get(b) - scores.get(a); });
  }
  return out;
}

/* 이미지 표시 URL. 규칙: <IMAGE_BASE>/vault/<thumb키>.jpg (키 그대로, 변환 없음) */
function thumbUrl(key, w) {
  return IMAGE_BASE + '/vault/' + encodeURIComponent(key) + '.jpg';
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
  /* Pages에 아직 없는 썸네일(신규 등록분)은 Worker(KV), 그다음 Cloudinary 순으로 찾는다 */
  if (img.src && img.src.indexOf(IMAGE_BASE + '/vault/') === 0 && !img.dataset.fellBack) {
    img.dataset.fellBack = '1';
    img.src = THUMB_WORKER_BASE + img.src.slice(IMAGE_BASE.length);
    return;
  }
  if (img.src && img.src.indexOf(THUMB_WORKER_BASE + '/vault/') === 0 && img.dataset.fellBack === '1') {
    img.dataset.fellBack = '2';
    img.src = IMAGE_FALLBACK_BASE + img.src.slice(THUMB_WORKER_BASE.length);
    return;
  }
  var tileEl = img.closest('.tile');
  if (!tileEl || tileEl.dataset.broken) return;
  tileEl.dataset.broken = '1';
  /* 깨진 URL은 미리 로딩 캐시에서도 빼서, 바리에이션을 다시 고르면 재시도한다.
     (자리표시로 바뀐 뒤에도 setTileThumb이 이미지 요소를 다시 만든다) */
  if (img.src && _thumbPreloads[img.src]) delete _thumbPreloads[img.src];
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
  var imgData = tile.imgData || '';
  // 바리에이션: 선택된 색의 프롬프트를 미리보기·복사에 쓴다 (기본은 기본 프롬프트)
  var vs = tileVariants(tile);
  var active = activeVariantIdx(tile);
  var showPrompt = activePrompt(tile);
  // 선택된 바리에이션에 썸네일이 있으면 그걸 보여준다 (없으면 기본 썸네일)
  var key = displayThumb(tile);
  var body = '';
  if (imgData) {
    body = '<span class="tile-media"><img class="tile-thumb" src="' + esc(imgData) + '" alt="" loading="lazy" decoding="async" onerror="tileThumbError(this)"></span>' +
      '<span class="tile-name">' + esc(tile.name) + '</span>';
  } else if (key) {
    /* 이미 고른 바리에이션 썸네일은 lazy로 미루지 않는다 */
    var eager = (active >= 0 && vs[active].thumb) ? ' loading="eager" fetchpriority="high"' : ' loading="lazy" fetchpriority="low"';
    body = '<span class="tile-media"><img class="tile-thumb" src="' + thumbUrl(key, 400) + '" alt=""' + eager + ' decoding="async" onerror="tileThumbError(this)"></span>' +
      '<span class="tile-name">' + esc(tile.name) + '</span>';
  } else {
    body = tileNoimgHtml(tile);
  }
  // 하단 버튼 행: 보기 / 네거(UC 있을 때만) / 수정 / 삭제 — 탭 격자와 전체 검색 결과 동일
  // 미러 타일(트렁크)은 보기만 — 수정·삭제는 트렁크에서 한다
  // 로그인 전에는 수정·삭제 버튼을 아예 안 그린다 (편집은 Don만)
  // 즐겨찾기 별은 하단 툴바가 길어져서 왼쪽 위 오버레이로 둔다 (tile-fav)
  var canEdit = isSignedIn();
  /* 채택은 하단 버튼이 아니라 즐겨찾기 별 반대쪽(오른쪽 위) 왕관 마크.
     채택돼 있으면 황동으로 차고 그룹 첫 글자(최/단/장)가 붙는다. */
  var adopted = (canEdit && !tile.mirror && tile.tabId !== 19) ? adoptMarkOf(tile) : null;
  var adoptMark = (canEdit && !tile.mirror && tile.tabId !== 19)
    ? '<button type="button" class="tile-adopt' + (adopted ? ' on' : '') + '"' +
      ' title="' + (adopted ? '채택·' + esc(adopted.grp || '최애 탭') + ' (눌러서 그룹 변경·해제)' : '최애 탭에 채택') + '"' +
      ' aria-label="' + (adopted ? '채택됨 ' + esc(adopted.grp || '') : '채택') + '">♛' +
      (adopted && adopted.grp ? '<span class="tile-adopt-grp">' + esc(adopted.grp.charAt(0)) + '</span>' : '') +
      '</button>'
    : '';
  var foot = '<button type="button" class="tile-act" data-act="view">보기</button>' +
    (tile.mirror ? '' :
      (tile.uc && tile.uc.trim() ? '<button type="button" class="tile-act" data-act="neg">네거</button>' : '') +
      (canEdit ? '<button type="button" class="tile-act" data-act="edit">수정</button>' +
      '<button type="button" class="tile-act danger" data-act="del">삭제</button>' : ''));
  var favStar = isFav(tile.tabId, tile.id) ? '★' : '☆';
  var favOn = isFav(tile.tabId, tile.id) ? ' on' : '';
  // 미러 타일(트렁크)은 이름 바로 아래에 TRUNK 배지를 크게 — 볼트 자체 타일과 구별
  var mirrorBadge = tile.mirror ? '<div class="tile-mirror-badge">TRUNK</div>' : '';
  // 바리에이션 버튼 행 — 맨 앞의 '기본' 버튼은 베이스 프롬프트로 돌아가는 버튼
  // (data-vi="-1" → setActiveVariant가 선택을 지워 기본으로). 누르면 그 색이
  // 선택되고 타일 클릭 시 그 프롬프트가 복사된다
  var varsHtml = '';
  if (vs.length) {
    var baseBtn = '<button type="button"' + variantBtnAttrs({ label: '기본' }, -1, active) + ' data-vi="-1" title="' + esc(tile.prompt || '') + '">기본</button>';
    var varBtns = vs.map(function (v, i) {
      return '<button type="button"' + variantBtnAttrs(v, i, active) + ' data-vi="' + i + '" title="' + esc(v.prompt) + '">' + esc(v.label || v.prompt) + '</button>';
    }).join('');
    if (isCharVarTile(tile)) {
      // 캐릭터 바리에이션은 기본 접힌 상태 — '기본' + 토글만 보이고 variant 버튼은 숨김
      var varOpen = isVarOpen(tile);
      varsHtml = '<div class="tile-vars">' + baseBtn +
        '<button type="button" class="tile-var-toggle" title="바리에이션 펼치기/접기">' + esc(varToggleLabel(tile, varOpen)) + '</button>' +
        '<span class="tile-vars-more' + (varOpen ? '' : ' hidden') + '">' + varBtns + '</span></div>';
    } else {
      // 색 타일은 지금처럼 버튼 전부 그대로 보여줌
      varsHtml = '<div class="tile-vars">' + baseBtn + varBtns + '</div>';
    }
  }
  return '<div class="tile" data-tile-id="' + tile.id + '" data-tab-id="' + (tile.tabId || '') + '">' +
    '<div class="tile-lid"></div>' +
    '<button type="button" class="tile-fav' + favOn + '" title="즐겨찾기">' + favStar + '</button>' +
    adoptMark +
    (tile.mirror ? '<span class="tile-mirror-mark" title="트렁크 미러">TRUNK</span>' : '') +
    '<button type="button" class="tile-body">' + body + '</button>' +
    mirrorBadge +
    varsHtml +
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
      resolveCharTile(tile).then(function (full) {
        tile = full;
        copyText(activePrompt(full), '프롬프트를 복사했어요');
        flashCopy(wrap);
      });
    });
    // 바리에이션 버튼 — 타일 본문 복사(프롬프트 복사)와 겹치지 않게 전파를 막는다.
    // 누르면 그 색이 선택되고, 미리보기·복사 프롬프트가 그 색으로 바뀐다.
    wrap.querySelectorAll('.tile-var').forEach(function (b) {
      var warm = function () { preloadVariantThumb(tile, Number(b.dataset.vi)); };
      b.addEventListener('pointerenter', warm);
      b.addEventListener('pointerdown', warm);
      b.addEventListener('focus', warm);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        setActiveVariant(tile, Number(b.dataset.vi));
        syncVariantUI(tile);
      });
    });
    // 바리에이션 접기/펼치기 토글 (캐릭터 바리에이션 타일만) — 타일 본문 복사와 겹치지 않게 전파를 막는다.
    // 상태는 state.varOpen(세션 전용)에 저장하고, 다시 그려져도 tileHtml이 같은 상태를 읽는다.
    var varToggle = wrap.querySelector('.tile-var-toggle');
    if (varToggle) varToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !isVarOpen(tile);
      setVarOpen(tile, open);
      if (open) preloadVariantThumbs(tile);
      varToggle.textContent = varToggleLabel(tile, open);
      var more = wrap.querySelector('.tile-vars-more');
      if (more) more.classList.toggle('hidden', !open);
    });
    // 왼쪽 위 즐겨찾기 별 — 타일 본문 복사(프롬프트 복사)와 겹치지 않게 전파를 막는다
    var favBtn = wrap.querySelector('.tile-fav');
    if (favBtn) favBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      resolveCharTile(tile).then(function (full) { tile = full; toggleFav(full); });
    });
    // 오른쪽 위 채택 왕관 마크 — 즐겨찾기 별과 같은 오버레이 방식
    var adoptBtn = wrap.querySelector('.tile-adopt');
    if (adoptBtn) adoptBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      resolveCharTile(tile).then(function (full) { tile = full; openAdopt(full); });
    });
    wrap.querySelectorAll('.tile-act').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var act = b.dataset.act;
        resolveCharTile(tile).then(function (full) {
          tile = full;
          if (act === 'view') openDetail(full);
          else if (act === 'adopt') openAdopt(full);
          else if (act === 'neg') copyText(full.uc || '', '네거티브를 복사했어요');
          else if (act === 'edit') openEdit(full);
          else if (act === 'del') deleteTile(full);
        });
      });
    });
  });
}

var SERIES_LOGO = {
  "시드 이야기": "series-sid-story-logo",
  "사가 프론티어": "series-saga-frontier",
  "누에의 음양사": "series-nue-no-onmyouji",
  "매직 더 개더링": "series-magic-the-gathering",
  "비탄의 아리아": "series-hidan-no-aria",
  "스트레인지 에덴": "series-strange-eden",
  "chasing kaleidorider": "series-chasing-kaleidorider",
  "wwe": "series-wwe",
  "보이소나": "series-voisona",
  "앙쥬 비에르쥬": "series-ange-vierge",
  "젤다의 전설 꿈꾸는 섬": "series-link-s-awakening",
  "니트 쿠노이치": "series-neet-kunoichi",
  "라멘토": "series-lamento",
  "아오오니": "series-ao-oni",
  "타입문": "series-type-moon",
  "버드맨": "series-birdmen",
  "samidare": "series-samidare",
  "Shing!": "series-shing",
  "W.I.T.C.H.": "series-w-i-t-c-h",
  "xg": "series-xg",
  "기계장치 인형은 상처받지 않아": "series-machine-doll",
  "리틀 노아": "series-little-noah",
  "마요나카 펀치": "series-mayonaka-punch",
  "시문": "series-simoun",
  "퓨처라마": "series-futurama",
  "붕괴 시리즈": "series-honkai-series",
  "인터스텔라 5555": "series-interstella-5555",
  "마마유유": "series-mamayuyu",
  "닌코로": "series-ninkoro",
  "닌텐도": "series-nintendo",
  "디어♥보컬리스트": "series-dear-vocalist",
  "몬스터 월드": "series-monster-world",
  "반딧불이의 일기": "series-htol-niq",
  "별을 보는 사람": "series-hoshi-wo-miru-hito",
  "블레이드 & 바스타드": "series-blade-bastard",
  "우타이테": "series-utaite",
  "위치스 하트": "series-witch-s-heart",
  "의매생활": "series-days-with-my-stepsister",
  "잔향의 테러": "series-zankyou-no-terror",
  "철야의 노래": "series-yofukashi-no-uta",
  "허구추리": "series-kyokou-suiri",
  "비밀의 아이프리": "series-aipri",
  "버블검 크라이시스": "series-bubblegum-crisis",
  "jsdf": "series-jsdf",
  "한계돌파 몬스터 몬피스": "series-genkai-tokki-monster-monpiece",
  "용의 전설 레전더": "series-legendz",
  "인스크립션": "series-inscryption",
  "에이지 오브 엠파이어 2": "series-age-of-empires-ii",
  "마요이가": "series-mayoiga",
  "림월드": "series-rimworld",
  "패스파인더": "series-pathfinder",
  "로맨싱 사가 3": "series-romancing-saga-3",
  "디 그레이맨": "series-d-gray-man",
  "데드락": "series-deadlock",
  "팔라딘스": "series-paladins",
  "로블록스": "series-roblox",
  "스카이림": "series-the-elder-scrolls-v-skyrim-logo",
  "포 아너": "series-for-honor",
  "디아블로 3": "series-diablo-3",
  "용자왕 가오가이가": "series-gaogaigar",
  "위저드리": "series-wizardry",
  "아우터 와일즈": "series-outer-wilds",
  "카운터-스트라이크": "series-counter-strike",
  "인왕": "series-nioh",
  "퍼피 구조대": "series-paw-patrol",
  "꾸러기 상상여행": "series-backyardigans",
  "호빗": "series-the-hobbit",
  "바람돌이 소닉": "series-adventures-of-sonic-the-hedgehog",
  "배틀테크": "series-battletech",
  "브롤할라": "series-brawlhalla",
  "칙칙폭폭 처깅턴": "series-chuggington",
  "아바타로전대 돈브라더즈": "series-donbrothers",
  "니모를 찾아서": "series-finding-nemo",
  "골든 보이": "series-golden-boy-logo",
  "헬다이버즈": "series-helldivers",
  "이달의 소녀": "series-loona",
  "몬티 파이튼": "series-monty-python",
  "니코니코 동화": "series-niconico",
  "귀무자": "series-onimusha",
  "사무라이 7": "series-samurai-7",
  "스니퍼클립스": "series-snipperclips",
  "스타바운드": "series-starbound",
  "윙스 클럽": "series-winx-club",
  "누구를 위한 알케미스트": "series-ta-ga-tame-no-alchemist",
  "스마이트": "series-smite-logo",
  "킹덤": "series-kingdom",
  "에밀 크로니클 온라인": "series-eco",
  "유그드라 유니온": "series-yggdra-union-logo",
  "꿈장인과 잊지 못할 검은 요정": "series-yumekuro",
  "phighting!": "series-phighting",
  "그랜드 서머너즈": "series-grand-summoners",
  "아주르 프로미리아": "series-azur-promilia",
  "에스엔케이": "series-snk",
  "adventurequest worlds": "series-adventurequest-worlds",
  "워즈 워스": "series-words-worth",
  "트윙클 스타 나이츠": "series-twinkle-star-knights",
  "하쿠메이와 미코치": "series-hakumei-to-mikochi",
  "경계의 린네": "series-kyoukai-no-rinne",
  "로젠 가르텐 사가": "series-rosen-garten-saga",
  "사신 도련님과 검은 메이드": "series-shinigami-bocchan-to-kuro-maid",
  "전투원, 파견합니다!": "series-sentouin-hakenshimasu",
  "sengoku asuka zero": "series-sengoku-asuka-zero",
  "ena": "series-ena",
  "센티넬 걸스": "series-sentinel-girls",
  "소녀전선2: 망명": "series-girls-frontline",
  "붕괴학원 2": "series-honkai-gakuen-logo",
  "섀도우버스 플레임": "series-shadowverse",
  "워해머": "series-warhammer-40-000",
  "포스 오브 윌": "series-force-of-will",
  "기억관리국": "series-false-memory",
  "선배가 짜증나는 후배 이야기": "series-senpai-is-annoying",
  "액셀 월드": "series-accel-world",
  "마법과고교의 열등생": "series-irregular-at-magic-high-school",
  "우리는 공부를 못해": "series-we-never-learn",
  "시원찮은 그녀를 위한 육성방법": "series-saekano",
  "기어와라! 냐루코 양": "series-nyaruko",
  "꿈왕국과 잠자는 100명의 왕자님": "series-yume-100",
  "노래의☆왕자님♪": "series-uta-no-prince-sama",
  "살육의 천사": "series-angels-of-death",
  "이세계 마왕과 소환 소녀의 노예 마술": "series-isekai-maou",
  "평범한 경음부": "series-futsuu-no-keionbu",
  "흡혈귀는 툭하면 죽는다": "series-vampire-dies-in-no-time",
  "sin 일곱 개의 대죄": "series-sin-nanatsu-no-taizai",
  "백화요란": "series-hyakka-ryouran",
  "테일즈 오브 엑실리아": "series-tales",
  "기동전사 건담 UC": "series-mobile-suit-gundam-unicorn",
  "다카포": "series-da-capo",
  "리니지 2": "series-lineage-2",
  "마남 이치": "series-madan-no-ichi",
  "마법사 프리큐어!": "series-maho-girls-precure",
  "멋진 나날들 ~불연속 존재~": "series-subarashiki-hibi",
  "바쿠만": "series-bakuman",
  "박앵귀": "series-hakuoki-logo",
  "암네시아": "series-amnesia-visual-novel",
  "애쉬암즈": "series-ash-arms",
  "지박소년 하나코 군": "series-hanako-kun",
  "칸나기": "series-kannagi",
  "테일즈위버": "series-talesweaver",
  "학원묵시록 HIGHSCHOOL OF THE DEAD": "series-highschool-of-the-dead",
  "낙제 기사의 영웅담": "series-chivalry-of-a-failed-knight",
  "네가 바라는 영원": "series-kimi-ga-nozomu-eien",
  "붕괴학원": "series-honkai-gakuen-logo",
  "소드걸스": "series-sword-girls-logo",
  "아이언 사가": "series-iron-saga",
  "어나더 에덴": "series-another-eden",
  "오메가 스트라이커즈": "series-omega-strikers-logo",
  "유녀전기": "series-youjo-senki",
  "하이스쿨 플릿": "series-high-school-fleet-logo",
  "사키 아치가편": "series-saki",
  "두근두근! 프리큐어": "series-precure",
  "심쿵! 프리큐어": "series-precure",
  "드래곤 퀘스트 9": "series-dragon-quest",
  "스틸 볼 런": "series-jojo",
  "페르소나 5: 더 팬텀 X": "series-persona5",
  "테일즈 오브 그레이세스": "series-tales",
  "테일즈 오브 데스티니아": "series-tales",
  "겟타로보": "series-getter-robo-arc",
  "그리자이아": "series-the-fruit-of-grisaia",
  "놀러 갈게!": "series-cat-planet-cuties",
  "누라리횬의 손자": "series-nura-rise-of-the-yokai-clan",
  "달이 이끄는 이세계 여행": "series-tsuki-ga-michibiku-isekai-douchuu",
  "더티 페어": "series-dirty-pair",
  "두 사람은 프리큐어": "series-pretty-cure",
  "드래고너트": "series-dragonaut-the-resonance",
  "라퓨셀": "series-la-pucelle",
  "로큐브!": "series-ro-kyu-bu",
  "료": "series-ryo",
  "마를 왕국": "series-marl-kingdom",
  "마이테츠": "series-maitetsu",
  "마지스카 학원": "series-majisuka-gakuen",
  "만화로 배우는! FGO": "series-learning-with-manga-fgo",
  "메다카 박스": "series-medaka-box",
  "모아나": "series-moana",
  "무쌍 오로치": "series-musou-orochi",
  "무한도시 NO.6": "series-no-6",
  "미스타라 영웅전기": "series-chronicles-of-mystara",
  "벌레공주님": "series-mushihimesama",
  "벨제붐": "series-beelzebub",
  "블렌드·S": "series-blend-s",
  "사이퍼즈": "series-cyphers",
  "세가 하드 걸즈": "series-sega-hard-girls",
  "세토의 신부": "series-my-bride-is-a-mermaid",
  "수호천사 히마리": "series-omamori-himari",
  "술탄의 게임": "series-sultan-s-game",
  "슈타인즈;게이트": "series-steins-gate-the-movie-load-region-of-d-j-vu",
  "스쿨데이즈": "series-school-days",
  "시나모롤": "series-cinnamoroll",
  "시니시스타": "series-sinisistar",
  "아가레스트 전기": "series-record-of-agarest-war",
  "아다치와 시마무라": "series-adachi-and-shimamura",
  "아스트랄 파티": "series-astral-party",
  "아오이 토리": "series-aoi-tori",
  "아이스 클라이머": "series-ice-climber",
  "아이실드 21": "series-eyeshield-21",
  "악다마 드라이브": "series-akudama-drive",
  "얼터 에고": "series-alter-ego",
  "에코칼립스": "series-echocalypse",
  "오늘부터 신령님": "series-kamisama-kiss",
  "오컬틱 나인": "series-occultic-nine",
  "요르문간드": "series-j-rmungandr",
  "은하영웅전설": "series-legend-of-the-galactic-heroes",
  "인빈시블": "series-invincible",
  "종말의 발키리": "series-record-of-ragnarok",
  "종언의 서표": "series-shuuen-no-shiori",
  "주선": "series-zhu-xian",
  "천수의 사쿠나히메": "series-sakuna-of-rice-and-ruin",
  "충사": "series-mushishi",
  "칼 이야기": "series-katanagatari",
  "케메코 디럭스!": "series-kemeko-deluxe",
  "코노하나 기담": "series-konohana-kitan",
  "코튼": "series-cotton",
  "쿠니오군": "series-river-city",
  "클라우드 메도우": "series-cloud-meadow",
  "파라디소 가디언": "series-paradiso-guardian",
  "포토카노": "series-photo-kano",
  "프라가리아 메모리즈": "series-fragaria-memories",
  "프레임 암즈 걸": "series-frame-arms-girl",
  "프리마 돌": "series-prima-doll",
  "피어 앤 헝거": "series-fear-hunger",
  "화산귀환": "series-return-of-the-blossoming-blade",
  "환상게임": "series-fushigi-y-gi",
  "히지리": "series-hijiri",
  "hua jianghu zhi bei mo ting": "series-hua-jianghu-zhi-bei-mo-ting",
  "IS 인피니트 스트라토스": "series-infinite-stratos-logo",
  "re:lief": "series-re-lief",
  "Sky: 빛의 아이들": "series-sky-children-of-the-light",
  "헤일로": "series-halo",
  "노래의 왕자님": "series-uta-no-prince-sama",
  "노래의☆왕자님": "series-uta-no-prince-sama",
  "오컬틱;나인": "series-occultic-nine",
  "학원묵시록": "series-highschool-of-the-dead",
  "마크로스 7": "series-super-dimension-fortress-macross",
  "유루캠프": "series-yuru-camp",
  "오소마츠 6쌍둥이": "series-osomatsu-kun",
  "풀 메탈 패닉!": "series-full-metal-panic",
  "키미가 시네": "series-kimi-ga-shine",
  "코요테 래그타임 쇼": "series-coyote-ragtime-show",
  "코스믹 브레이크": "series-cosmic-break",
  "카미이나 보탄, 취한 모습은 백합의 꽃": "series-kamiina-botan",
  "츠구모모": "series-tsugumomo",
  "초인 X": "series-choujin-x",
  "좀비 스테이지": "series-alien-stage",
  "전음부": "series-denonbu",
  "재와 환상의 그림갈": "series-grimgar-of-fantasy-and-ash",
  "인사반파자구계통": "series-scum-villain",
  "이코": "series-ico",
  "이윽고 네가 된다": "series-bloom-into-you",
  "영웅전설 여의 궤적": "series-trails-through-daybreak",
  "어쌔신 크리드": "series-assassins-creed",
  "어메이징 월드 오브 검볼": "series-the-amazing-world-of-gumball",
  "앤디와 레일리의 관": "series-the-coffin-of-andy-and-leyley",
  "알드노아. 제로": "series-aldnoah-zero",
  "악마의 리들": "series-riddle-story-of-devil",
  "스텔라 글로우": "series-stella-glow",
  "스타듀 밸리": "series-stardew-valley",
  "슈퍼 뒤에서 담배 피우는 두 사람": "series-super-no-ura-de-yani-suu-futari",
  "성검전설 레전드 오브 마나": "series-legend-of-mana",
  "사이코패스": "series-psycho-pass",
  "사슴 아이 어슬렁어슬렁 호시탐탐": "series-my-deer-friend-nokotan",
  "사립 저스티스 학원": "series-justice-gakuen",
  "빅 히어로": "series-big-hero-6",
  "브레이킹 배드": "series-breaking-bad",
  "변태왕자와 웃지 않는 고양이": "series-henneko",
  "배트맨": "series-batman",
  "바라카몬": "series-barakamon",
  "밀그램": "series-milgram",
  "뮤즈 대시": "series-muse-dash",
  "모노가타리": "series-monogatari",
  "마법사의 밤": "series-mahoutsukai-no-yoru",
  "리틀 위치 노베타": "series-little-witch-nobeta",
  "리들 조커": "series-riddle-joker",
  "루미너스 아크": "series-luminous-arc",
  "로보틱스 노츠": "series-robotics-notes",
  "러브 앤 프로듀서": "series-love-and-producer",
  "디지털 데빌 사가": "series-digital-devil-saga",
  "디모": "series-deemo",
  "듀프리즘": "series-dewprism",
  "도시전설 해체센터": "series-urban-myth-dissolution-center",
  "데스스마일즈": "series-deathsmiles",
  "다키스트 던전": "series-darkest-dungeon",
  "니디 걸 오버도즈": "series-needy-girl-overdose",
  "네코지시": "series-nekojishi",
  "내가 연인이 될 수 있을 리 없잖아, 무리무리! (※무리가 아니었다?!)": "series-watanare",
  "나가사레테 에어란토": "series-nagasarete-airantou",
  "금색의 갓슈!!": "series-zatch-bell",
  "그 여름에서 기다릴게": "series-waiting-in-the-summer",
  "게터로보": "series-getter-robo",
  "게이트": "series-gate-jieitai",
  "가디언 테일즈": "series-guardian-tales",
  "13기병방위권": "series-13-sentinels-aegis-rim",
  "월희·멜티 블러드": "series-melty-blood",
  "궤적 시리즈": "series-the-legend-of-heroes",
  "포포탄": "series-popotan",
  "파라독스 라이브": "series-paradox-live",
  "파니포니": "series-pani-poni",
  "투파창궁": "series-battle-through-the-heavens",
  "토리코": "series-toriko",
  "테일즈 오브 디 어비스": "series-tales-of-the-abyss",
  "초 가구야 공주!": "series-cho-kaguya-hime",
  "천관사복": "series-heaven-officials-blessing",
  "종말의 세라프": "series-seraph-of-the-end",
  "전국 컬렉션": "series-sengoku-collection",
  "요마와리": "series-yomawari",
  "온게키": "series-ongeki",
  "오즈의 마법사": "series-the-wizard-of-oz",
  "에테르 게이저": "series-aether-gazer",
  "야마노스스메": "series-yama-no-susume",
  "아이러브니키": "series-miracle-nikki",
  "스파이 교실": "series-spy-classroom",
  "셔플!": "series-shuffle",
  "샤이": "series-shy-manga",
  "뿌이뿌이 모루카": "series-pui-pui-molcar",
  "보이스로이드": "series-voiceroid",
  "버니 가든": "series-bunny-garden",
  "뱀파이어": "series-darkstalkers",
  "무장신희": "series-busou-shinki",
  "리비에라": "series-riviera-promised-land",
  "드래곤 퀘스트 VII": "series-dragon-quest-vii",
  "니어": "series-nier",
  "바이퍼": "series-viper-sogna",
  "동기쨩": "series-ganbare-douki-chan",
  "호리미야": "series-horimiya",
  "소울워커": "series-soulworker",
  "바보와 시험과 소환수": "series-baka-and-test",
  "카구라바치": "series-kagurabachi",
  "이상한 나라의 앨리스": "series-alice-in-wonderland",
  "아오기리 고교": "series-aogiri-high-school",
  "너를 너무너무너무너무 좋아하는 100명의 그녀": "series-100-girlfriends",
  "모빌슈트": "series-gundam",
  "유리 온 아이스": "series-yuri-on-ice",
  "닷라이브": "series-dot-live",
  "니지우라 메이드": "series-nijiura-maids",
  "D4DJ": "series-d4dj",
  "역시 내 청춘 러브코메디는 잘못됐다.": "series-oregairu",
  "약속의 네버랜드": "series-the-promised-neverland",
  "Ib": "series-ib-sports",
  "몬스터팜": "series-monster-rancher",
  "괴짜가족 괴담일기": "series-gravity-falls",
  "모탈 컴뱃": "series-mortal-kombat",
  "소녀혁명 우테나": "series-revolutionary-girl-utena",
  "네모바지 스폰지밥": "series-spongebob-squarepants",
  "스쿠비 두": "series-scooby-doo",
  "메탈슬러그": "series-metal-slug",
  "에스파": "series-aespa",
  "즛토마요": "series-zutomayo",
  "나는 친구가 적다": "series-haganai",
  "패밀리 가이": "series-family-guy",
  "트와이스": "series-twice",
  "파워퍼프걸Z": "series-powerpuff-girls-z",
  "겨울왕국": "series-frozen",
  "해피 트리 프렌즈": "series-happy-tree-friends",
  "파이널 판타지 XII": "series-final-fantasy-xii",
  "킬 미 베이비": "series-kill-me-baby",
  "암살교실": "series-assassination-classroom",
  "파이널 판타지 10": "series-final-fantasy-x",
  "【최애의 아이】": "series-oshi-no-ko",
  "워프레임": "series-warframe",
  "크로노 크루세이드": "series-chrono-crusade",
  "스쿨럼블": "series-school-rumble",
  "가브릴 드롭아웃": "series-gabriel-dropout",
  "그날 본 꽃의 이름을 우리는 아직 모른다": "series-anohana",
  "프리크리": "series-flcl",
  "마다가스카": "series-madagascar",
  "유리!!! on ICE": "series-yuri-on-ice",
  "유우키 유우나는 용사다": "series-yuki-yuna-is-a-hero",
  "헌드레드": "series-hundred",
  "가르쳐줘! 갸루코짱": "series-galko",
  "둠": "series-doom",
  "바람계곡의 나우시카": "series-nausicaa",
  "사이보그 009": "series-cyborg-009",
  "이웃집 토토로": "series-my-neighbor-totoro",
  "전뇌 코일": "series-dennou-coil",
  "오드 택시": "series-odd-taxi",
  "아케인": "series-arcane",
  "프린세스 프린시펄": "series-princess-principal",
  "벼랑 위의 포뇨": "series-ponyo",
  "여친, 빌리겠습니다": "series-rent-a-girlfriend",
  "테일즈 오브 베스페리아": "series-tales-of-vesperia",
  "스텔라 블레이드": "series-stellar-blade",
  "헬루바 보스": "series-helluva-boss",
  "후레쉬 프리큐어!": "series-fresh-pretty-cure",
  "팬텀 브레이브": "series-phantom-brave",
  "언데드 언럭": "series-undead-unluck",
  "힐링굿♡프리큐어": "series-healin-good-pretty-cure",
  "왁푸": "series-wakfu",
  "가끔씩 툭하고 러시아어로 부끄러워하는 옆자리의 아랴 양": "series-alya-sometimes-hides-her-feelings-in-russian",
  "하늘의 유실물": "series-heaven-s-lost-property",
  "포탈": "series-portal",
  "매스 이펙트": "series-mass-effect",
  "카케구루이": "series-kakegurui",
  "파이널 판타지 VI": "series-final-fantasy-vi",
  "유루캠△": "series-yuru-camp",
  "오란고교 호스트부": "series-ouran-high-school-host-club",
  "로자리오와 뱀파이어": "series-rosario-vampire",
  "트라이건": "series-trigun",
  "파이널 판타지 5": "series-final-fantasy-v",
  "울프스 레인": "series-wolfs-rain",
  "파이널 판타지 XVI": "series-final-fantasy-xvi",
  "데빌맨": "series-devilman",
  "젯 셋 라디오": "series-jet-set-radio",
  "닌자 가이덴": "series-ninja-gaiden",
  "대난투 스매시브라더스": "series-super-smash-bros",
  "드래곤 길들이기": "series-how-to-train-your-dragon",
  "수상한메신저": "series-mystic-messenger",
  "링컨의 집에서 살아남기": "series-the-loud-house",
  "맥도날드": "series-mcdonald-s",
  "버추어 파이터": "series-virtua-fighter",
  "비트매니아": "series-beatmania",
  "신비한 개구리 나라, 앰피비아": "series-amphibia",
  "못말리는 수호천사": "series-the-fairly-oddparents",
  "에이스 컴뱃": "series-ace-combat",
  "길티 크라운": "series-guilty-crown",
  "학원 아이돌마스터": "series-gakuen-idolmaster",
  "디 이블 위딘": "series-the-evil-within",
  "나츠메 우인장": "series-natsume-s-book-of-friends",
  "즌다몬": "series-zundamon",
  "토탈리 스파이즈": "series-totally-spies",
  "러브 플러스": "series-loveplus",
  "빈란드 사가": "series-vinland-saga",
  "에로망가 선생": "series-eromanga-sensei",
  "피너츠": "series-peanuts",
  "스트라이크 더 블러드": "series-strike-the-blood",
  "파이널 판타지 IV": "series-final-fantasy-iv",
  "팝팀에픽": "series-pop-team-epic",
  "할로우 나이트": "series-hollow-knight",
  "건어물 여동생! 우마루짱": "series-himouto-umaru-chan",
  "기동무투전 G건담": "series-mobile-fighter-g-gundam",
  "닥터 후": "series-doctor-who",
  "십이국기": "series-the-twelve-kingdoms",
  "크러셔 죠": "series-crusher-joe",
  "영상연에는 손대지 마!": "series-keep-your-hands-off-eizouken",
  "쿵푸팬더": "series-kung-fu-panda",
  "크로스 앙쥬": "series-cross-ange",
  "Re:CREATORS": "series-re-creators",
  "도로로": "series-dororo",
  "보살펴주는 여우 센코 씨": "series-sewayaki-kitsune-no-senko-san",
  "얏타맨": "series-yatterman",
  "세키로": "series-sekiro-shadows-die-twice",
  "바카노!": "series-baccano",
  "샹그릴라 프론티어": "series-shangri-la-frontier",
  "카난": "series-canaan",
  "성검전설 2": "series-secret-of-mana",
  "그라비티 러쉬": "series-gravity-daze",
  "닌닌가 시노부전": "series-ninin-ga-shinobuden",
  "늑대와 향신료": "series-spice-and-wolf",
  "기동전사 건담 GQuuuuuuX": "series-mobile-suit-gundam-gquuuuuux",
  "괭이갈매기 울 적에": "series-umineko-when-they-cry",
  "마녀 배달부 키키": "series-kiki-s-delivery-service",
  "기동전사 건담 ZZ": "series-mobile-suit-gundam-zz",
  "보루토": "series-boruto",
  "바이오쇼크": "series-bioshock",
  "소녀 종말 여행": "series-shoujo-shuumatsu-ryokou",
  "마이티 넘버 나인": "series-mighty-no-9",
  "위쳐": "series-the-witcher",
  "오베이 미!": "series-obey-me",
  "케이팝 데몬 헌터스": "series-kpop-demon-hunters",
  "초탐정사건부 레인코드": "series-master-detective-archives-rain-code",
  "힘내라 고에몬": "series-ganbare-goemon",
  "페어리 펜서 F": "series-fairy-fencer-f",
  "아너 오브 킹즈": "series-honor-of-kings",
  "천국대마경": "series-heavenly-delusion",
  "유희왕 ARC-V": "series-yu-gi-oh-arc-v",
  "여성향 게임 세계는 모브에게 가혹한 세계입니다": "series-trapped-in-a-dating-sim-the-world-of-otome-games-is-tough-fo",
  "퀼트": "series-quilt",
  "알바 뛰는 마왕님!": "series-the-devil-is-a-part-timer",
  "미래일기": "series-future-diary",
  "로도스도 전기": "series-record-of-lodoss-war",
  "아픈 건 싫으니까 방어력에 올인하려고 합니다": "series-bofuri",
  "2.5차원의 유혹": "series-2-5-dimensional-seduction",
  "거미입니다만, 문제라도?": "series-so-i-m-a-spider-so-what",
  "성검의 블랙스미스": "series-the-sacred-blacksmith",
  "앨리스 기어 아이기스": "series-alice-gear-aegis",
  "갑철성의 카바네리": "series-kabaneri-of-the-iron-fortress",
  "인류는 쇠퇴했습니다": "series-humanity-has-declined",
  "현시연": "series-genshiken",
  "날씨의 아이": "series-weathering-with-you",
  "더 라스트 오브 어스": "series-the-last-of-us",
  "듀오링고": "series-duolingo",
  "레이튼 교수": "series-professor-layton",
  "동물전대 쥬오우저": "series-doubutsu-sentai-zyuohger",
  "목장이야기": "series-story-of-seasons",
  "링크! 라이크! 러브 라이브!": "series-love-live-hasunosora-girls-high-school-idol-club",
  "몬스터버스": "series-monsterverse",
  "메르크 스토리아": "series-merc-storia",
  "몬스터 주식회사": "series-monsters-inc",
  "비마니": "series-bemani",
  "베요네타": "series-bayonetta",
  "루니 툰": "series-looney-tunes",
  "반조와 카주이의 대모험": "series-banjo-kazooie",
  "빌리빌리": "series-bilibili",
  "인크레더블": "series-the-incredibles",
  "용호의 권": "series-art-of-fighting",
  "완미세계": "series-perfect-world",
  "사무라이 잭": "series-samurai-jack",
  "오징어 게임": "series-squid-game",
  "오네찬바라": "series-onechanbara",
  "조이드 제네시스": "series-zoids-genesis",
  "전장의 발큐리아": "series-valkyria-chronicles",
  "아담스 패밀리": "series-the-addams-family",
  "츄니즘": "series-chunithm",
  "클로노아": "series-klonoa",
  "코라의 전설": "series-the-legend-of-korra",
  "토라노아나": "series-comic-toranoana",
  "톰과 제리": "series-tom-and-jerry",
  "판타시 스타": "series-phantasy-star",
  "페르소나 2": "series-persona-2",
  "포트나이트": "series-fortnite",
  "데몬즈 소울": "series-demon-s-souls",
  "SK∞ 에스케이 에이트": "series-sk8-the-infinity",
  "홈스턱": "series-homestuck",
  "감옥학원": "series-prison-school",
  "프라이데이 나이트 펑킨": "series-friday-night-funkin",
  "데드 바이 데이라이트": "series-dead-by-daylight",
  "동굴 이야기": "series-cave-story",
  "사무라이 참프루": "series-samurai-champloo",
  "마이히메": "series-my-hime",
  "바이올렛 에버가든": "series-violet-evergarden",
  "블레임!": "series-blame",
  "사이버펑크 2077": "series-cyberpunk-2077",
  "룩 백": "series-look-back",
  "사일런트 힐 f": "series-silent-hill-f",
  "브레이블리 세컨드": "series-bravely-second",
  "사쿠라 트릭": "series-sakura-trick",
  "월-E": "series-wall-e",
  "순결의 마리아": "series-maria-the-virgin-witch",
  "아이들의 시간": "series-kodomo-no-jikan",
  "우주 패트롤 루루코": "series-space-patrol-luluco",
  "카타나 제로": "series-katana-zero",
  "새벽의 연화": "series-yona-of-the-dawn",
  "스타크래프트": "series-starcraft",
  "기동전사 건담 섬광의 하사웨이": "series-mobile-suit-gundam-hathaway-s-flash",
  "건담 빌드 파이터즈 트라이": "series-gundam-build-fighters-try",
  "Wii Fit": "series-wii-fit",
  "기동전사 건담 SEED": "series-mobile-suit-gundam-seed",
  "기동전사 건담 SEED DESTINY": "series-mobile-suit-gundam-seed-destiny",
  "꽃이 피는 첫걸음": "series-hanasaku-iroha",
  "너의 이름은.": "series-your-name",
  "베리베리 뮤우뮤우": "series-tokyo-mew-mew-new",
  "슈렉": "series-shrek",
  "쓰리몬": "series-mitsudomoe",
  "신기동전기 건담 W": "series-mobile-suit-gundam-wing",
  "다이아몬드 에이스": "series-ace-of-diamond",
  "다가시카시": "series-dagashi-kashi",
  "너에게 닿기를": "series-kimi-ni-todoke",
  "제로부터 시작하는 마법의 서": "series-grimoire-of-zero",
  "장난을 잘 치는 타카기 양": "series-teasing-master-takagi-san",
  "추억의 마니": "series-when-marnie-was-there",
  "엔칸토": "series-encanto",
  "이누×보쿠 SS": "series-inu-boku-ss",
  "주토피아": "series-zootopia",
  "히카루가 죽은 여름": "series-the-summer-hikaru-died",
  "그래도 아유무는 다가온다": "series-soredemo-ayumu-wa-yosetekuru",
  "괴롭히지 마, 나가토로 양": "series-nagatoro",
  "단간론파 V3": "series-danganronpa-v3-killing-harmony",
  "닥터 슬럼프": "series-dr-slump",
  "너와 나": "series-kimi-to-boku",
  "고마": "series-goma",
  "드래곤즈 도그마": "series-dragon-s-dogma",
  "기동전사 건담 철혈의 오펀스": "series-mobile-suit-gundam-iron-blooded-orphans",
  "드래곤 에이지": "series-dragon-age",
  "담배 고양이": "series-chainsmoker-cat",
  "라푼젤": "series-rapunzel",
  "리틀 나이트메어": "series-little-nightmares",
  "마루 밑 아리에티": "series-arrietty",
  "비비": "series-vivy",
  "보더랜드": "series-borderland",
  "베르사유의 장미": "series-the-rose-of-versailles",
  "아리카": "series-arica",
  "시트러스": "series-citrus",
  "반지의 제왕": "series-the-lord-of-the-rings",
  "빌리와 맨디의 무시무시한 모험": "series-the-grim-adventures-of-billy-mandy",
  "이스트워드": "series-eastward",
  "이 용사가 짱 센 주제에 너무 신중하다": "series-kono-yuusha-ga-ore-tueee-kuse-ni-shinchou-sugiru",
  "봉래인형": "series-dipp",
  "아쿠아리온": "series-aquarion",
  "이세계 삼촌": "series-isekai-ojisan",
  "엘 샤다이": "series-el-shaddai",
  "암굴왕": "series-gankutsuou-the-count-of-monte-cristo",
  "인물": "series-human",
  "주먹왕 랄프": "series-wreck-it-ralph",
  "탁트 오퍼스": "series-takt-op",
  "폴아웃": "series-fallout",
  "컬트 오브 더 램": "series-cult-of-the-lamb",
  "퍼시픽 림": "series-pacific-rim",
  "힘내라! 나카무라 군!!": "series-go-for-it-nakamura",
  "하이파이 러시": "series-hi-fi-rush",
  "호빵맨": "series-anpanman",
  "곰돌이 푸": "series-winnie-the-pooh",
  "나만이 없는 거리": "series-erased",
  "로맨싱 사가 2": "series-romancing-saga-2",
  "로미오와 줄리엣": "series-romeo-and-juliet",
  "메달리스트": "series-medalist",
  "멋진 징조들": "series-good-omens",
  "몬스터 헌터 와일즈": "series-monster-hunter-wilds",
  "비인재": "series-feiren-zai",
  "빨간망토 차차": "series-akazukin-chacha",
  "블루 드래곤": "series-blue-dragon",
  "삐뽀사루 겟츄": "series-saru-getchu",
  "서머타임 렌더": "series-summer-time-rendering",
  "아르카나 하트": "series-arcana-heart",
  "역전검사": "series-ace-attorney-investigations-miles-edgeworth",
  "우주전함 야마토": "series-space-battleship-yamato",
  "아이카츠 스타즈!": "series-aikatsu-stars",
  "인디비저블": "series-indivisible",
  "캡틴 코만도": "series-captain-commando",
  "윈드브레이커": "series-windbreaker",
  "판타지 어스 제로": "series-fantasy-earth-zero",
  "파워 스톤": "series-power-stone",
  "풍래의 시렌": "series-mystery-dungeon-shiren-the-wanderer",
  "하이랄 워리어스": "series-hyrule-warriors",
  "이웃집 흡혈귀 씨": "series-tonari-no-kyuuketsuki-san",
  "푸른 저편의 포리듬": "series-aokana-four-rhythms-across-the-blue",
  "쿠키런: 킹덤": "series-cookie-run-kingdom",
  "마녀의 집": "series-majo-no-ie",
  "문호와 알케미스트": "series-bungo-and-alchemist",
  "엔더 릴리즈": "series-ender-lilies-quietus-of-the-knights",
  "가면라이더 제로원": "series-kamen-rider-zero-one",
  "다다미 넉 장 반 세계일주": "series-the-tatami-galaxy",
  "미라큘러스": "series-miraculous-tales-of-ladybug-cat-noir",
  "관희 챠이카": "series-chaika-the-coffin-princess",
  "내가 연인이 될 수 있을 리 없잖아, 무리무리!": "series-there-s-no-freaking-way-i-ll-be-your-lover-unless",
  "불멸의 그대에게": "series-to-your-eternity",
  "사상최강의 제자 켄이치": "series-kenichi-the-mightiest-disciple",
  "속삭이듯 사랑을 노래하다": "series-whisper-me-a-love-song",
  "신무월의 무녀": "series-kannazuki-no-miko",
  "오빠는 끝": "series-onimai-2",
  "쟈히 님은 기죽지 않아!": "series-the-great-jahy-will-not-be-defeated",
  "전생했더니 검이었습니다": "series-reincarnated-as-a-sword",
  "지금 남편이 무슨 말을 하는 거지?": "series-i-can-t-understand-what-my-husband-is-saying",
  "지옥락": "series-hell-s-paradise-jigokuraku",
  "최근 고용한 메이드가 수상하다": "series-the-maid-i-hired-recently-is-mysterious",
  "토가이누의 피": "series-togainu-no-chi",
  "진정한 동료": "series-banished-from-the-hero-s-party",
  "flcl": "series-flcl-1",
  "haydee": "series-haydee",
  "gameoverse": "series-gameoverse",
  "ef - a fairy tale of the two.": "series-ef-a-fairy-tale-of-the-two",
  "re:creators": "series-re-creators-1",
  "GOSICK": "series-gosick",
  "가디언즈": "series-rise-of-the-guardians",
  "true blue": "series-true-blue",
  "가차쿠타": "series-gachiakuta",
  "고릴라즈": "series-gorillaz",
  "갓 오브 워": "series-god-of-war",
  "데스 퍼레이드": "series-death-parade",
  "네오펫츠": "series-neopets",
  "라스트 가디언": "series-the-last-guardian",
  "귀를 기울이면": "series-mimi-wo-sumaseba",
  "리맨즈 클럽": "series-ryman-s-club",
  "렛츠고 괴기조": "series-let-s-go-kaikigumi",
  "리:스테이지!": "series-re-stage",
  "디프래그!": "series-d-frag",
  "릴로 & 스티치": "series-lilo-stitch",
  "osu!": "series-osu",
  "미츠보시 컬러즈": "series-mitsuboshi-colors",
  "리아데일의 대지에서": "series-leadale-no-daichi-nite",
  "바니타스의 수기": "series-vanitas-no-carte",
  "붉은 머리의 백설공주": "series-akagami-no-shirayukihime",
  "밀키 서브웨이": "series-milky-subway",
  "배가본드": "series-vagabond",
  "바이오니클": "series-bionicle",
  "블러드스테인드": "series-bloodstained",
  "붉은 광탄 질리온": "series-zillion",
  "빌레너스": "series-villainous",
  "서뱀프": "series-servamp",
  "세서미 스트리트": "series-sesame-street",
  "슈퍼배드": "series-despicable-me",
  "사탄의 인형": "series-child-s-play",
  "비트리스": "series-beatless",
  "스트레인지 저니": "series-strange-journey",
  "신듀얼리티": "series-synduality",
  "알라딘": "series-aladdin",
  "시노비": "series-shinobi",
  "언라이트": "series-unlight",
  "어느 날 공주가 되어버렸다": "series-who-made-me-a-princess",
  "언네임드 메모리": "series-unnamed-memory",
  "어그레츠코": "series-aggretsuko",
  "엔게이지 키스": "series-engage-kiss",
  "지.아이.조": "series-g-i-joe",
  "천체의 메소드": "series-sora-no-method",
  "츠바사 크로니클": "series-tsubasa-chronicle",
  "이면세계 피크닉": "series-urasekai-picnic",
  "지옥선생 누베": "series-jigoku-sensei-nube",
  "조이드": "series-zoids",
  "트랜지스터": "series-transistor",
  "캐서린": "series-catherine",
  "트윈비": "series-twinbee",
  "스파이더맨": "series-spider-man",
  "코렉터 유이": "series-corrector-yui",
  "루니 툰즈": "series-looney-tunes-1",
  "타임보칸": "series-time-bokan",
  "플라스틱 메모리즈": "series-plastic-memories",
  "페이탈 프레임": "series-fatal-frame",
  "파로디우스": "series-parodius",
  "하늘색 유틸리티": "series-sorairo-utility",
  "하루카나 리시브": "series-harukana-receive",
  "하이퍼 폴리스": "series-hyper-police",
  "흔해빠진 직업으로 세계최강": "series-arifureta",
  "프래그마타": "series-pragmata",
  "스플래터하우스": "series-splatterhouse",
  "쉔무": "series-shenmue",
  "힐다": "series-hilda",
  "Re: 제로부터 시작하는 이세계 생활": "series-re-zero",
  "SK8 더 인피니티": "series-sk8-the-infinity",
  "건담 시리즈": "series-gundam",
  "고질라": "series-godzilla",
  "그래비티 폴즈": "series-gravity-falls",
  "니키": "series-shining-nikki",
  "딜리셔스 파티 프리큐어": "series-delicious-party-pretty-cure",
  "럭키☆스타": "series-lucky-star",
  "마기아 레코드 마법소녀 마도카☆마기카 외전": "series-magia-record",
  "마리오": "series-mario",
  "미라큘러스: 레이디버그와 블랙캣": "series-miraculous-tales-of-ladybug-cat-noir",
  "블랙 록 슈터": "series-black-rock-shooter",
  "블루록": "series-blue-lock",
  "사무라이 쇼다운": "series-samurai-shodown",
  "슈퍼 스매시브라더스": "series-super-smash-bros",
  "썬더일레븐": "series-inazuma-eleven",
  "아이엠스타": "series-aikatsu",
  "아이카츠": "series-aikatsu",
  "안녕, 절망선생": "series-sayonara-zetsubou-sensei",
  "역시 내 청춘 러브코메디는 잘못됐다": "series-oregairu",
  "이 멋진 세계에 축복을!": "series-konosuba",
  "최애의 아이": "series-oshi-no-ko",
  "케이브 스토리": "series-cave-story",
  "파이널 판타지 IX": "series-final-fantasy-ix",
  "포털": "series-portal",
  "피치피치핏치": "series-mermaid-melody-pichi-pichi-pitch",
  "세인트 세이야": "series-saint-seiya",
  "마크로스": "series-super-dimension-fortress-macross",
  "메탈 기어": "series-metal-gear",
  "소울칼리버": "series-soulcalibur",
  "파이널 판타지 XIV": "series-final-fantasy-xiv",
  "소울이터": "series-soul-eater",
  "마법선생 네기마!": "series-negima-magister-negi-magi",
  "더 킹 오브 파이터즈": "series-the-king-of-fighters",
  "해리 포터": "series-harry-potter",
  "헬싱": "series-hellsing",
  "블랙 클로버": "series-black-clover",
  "메트로이드": "series-metroid",
  "워크래프트": "series-warcraft",
  "소녀☆가극 레뷰 스타라이트": "series-revue-starlight",
  "듀라라라!!": "series-durarara",
  "유유백서": "series-yuyu-hakusho",
  "블러드본": "series-bloodborne",
  "마법소녀 육성계획": "series-magical-girl-raising-project",
  "어드벤처 타임": "series-adventure-time",
  "도쿄 구울": "series-tokyo-ghoul",
  "도쿄 리벤저스": "series-tokyo-revengers",
  "마법소녀를 동경해서": "series-gushing-over-magical-girls",
  "방패 용사 성공담": "series-the-rising-of-the-shield-hero",
  "일곱 개의 대죄": "series-seven-deadly-sins",
  "카드캡터 사쿠라": "series-cardcaptor-sakura",
  "메이드 인 와리오": "series-warioware",
  "고블린 슬레이어": "series-goblin-slayer",
  "유메닛키": "series-yume-nikki",
  "아카메가 벤다!": "series-akame-ga-kill",
  "케무리쿠사": "series-kemurikusa",
  "워킹!!": "series-working",
  "프리!": "series-free",
  "좀비 랜드 사가": "series-zombie-land-saga",
  "봇치 더 록!": "series-bocchi-the-rock",
  "메타포: 리판타지오": "series-metaphor-refantazio",
  "사이버펑크": "series-cyberpunk",
  "슈퍼로봇대전": "series-super-robot-wars",
  "원더풀 프리큐어!": "series-wonderful-pretty-cure",
  "푸른 뇌정 건볼트": "series-azure-striker-gunvolt",
  "테일즈 오브 심포니아": "series-tales-of-symphonia",
  "마법기사 레이어스": "series-magic-knight-rayearth",
  "제노기어스": "series-xenogears",
  "Yes! 프리큐어 5": "series-yes-precure-5",
  "키라키라☆프리큐어 아라모드": "series-kirakira-pretty-cure-a-la-mode",
  "히프노시스 마이크": "series-hypnosis-mic-division-rap-battle",
  "워해머 40,000": "series-warhammer-40-000",
  "클래시컬로이드": "series-classicaloid",
  "천막의 자두가르": "series-a-witch-s-life-in-mongol",
  "제노사가": "series-xenosaga",
  "스타 오션": "series-star-ocean",
  "해즈빈 호텔": "series-hazbin-hotel",
  "아즈망가 대왕": "series-azumanga-daioh",
  "울트라 시리즈": "series-ultraman-8",
  "황금의 태양": "series-golden-sun",
  "닌자고": "series-lego-ninjago",
  "극한탈출": "series-zero-escape",
  "블랙★록 슈터": "series-black-rock-shooter",
  "옥토패스 트래블러": "series-octopath-traveler",
  "개구리 중사 케로로": "series-sgt-frog",
  "데스노트": "series-death-note",
  "서머 포켓츠": "series-summer-pockets",
  "블루 록": "series-blue-lock",
  "도쿄 뮤우뮤우": "series-tokyo-mew-mew",
  "리제로": "series-re-zero",
  "명탐정 프리큐어!": "series-star-detective-precure",
  "고깔모자의 아틀리에": "series-witch-hat-atelier",
  "드래곤 퀘스트 5": "series-dragon-quest-v",
  "사우스 파크": "series-south-park",
  "클레이모어": "series-claymore",
  "아랑전설": "series-fatal-fury",
  "신비한 바다의 나디아": "series-nadia-the-secret-of-blue-water",
  "식극의 소마": "series-food-wars-shokugeki-no-soma",
  "펼쳐지는 스카이! 프리큐어": "series-soaring-sky-pretty-cure",
  "하트캐치 프리큐어!": "series-heartcatch-precure",
  "인피니트 스트라토스": "series-infinite-stratos",
  "블랙 라군": "series-black-lagoon",
  "와일드 암즈": "series-wild-arms",
  "마브러브": "series-muv-luv",
  "오! 나의 여신님": "series-oh-my-goddess",
  "어떤 과학의 초전자포": "series-a-certain-scientific-railgun",
  "쿠로코의 농구": "series-kuroko-s-basketball",
  "취성의 가르간티아": "series-gargantia-on-the-verdurous-planet",
  "신만이 아는 세계": "series-the-world-god-only-knows",
  "스마일 프리큐어!": "series-smile-precure",
  "캐릭캐릭 체인지": "series-shugo-chara",
  "카오스 헤드": "series-chaos-head",
  "벤10": "series-ben-10",
  "샨테": "series-shantae",
  "스타폭스": "series-star-fox",
  "키드 이카루스": "series-kid-icarus",
  "에즈월드": "series-eddsworld",
  "도라에몽": "series-doraemon",
  "아마기 브릴리언트 파크": "series-amagi-brilliant-park",
  "갤럭시 엔젤": "series-galaxy-angel",
  "메이플스토리": "series-maplestory",
  "제로의 사역마": "series-the-familiar-of-zero",
  "도사의 무녀": "series-katana-maidens-toji-no-miko",
  "모노노케 히메": "series-princess-mononoke",
  "페르소나 3": "series-persona-3",
  "타이탄폴 2": "series-titanfall-2",
  "타워 오브 판타지": "series-tower-of-fantasy",
  "마더 2": "series-earthbound",
  "건담 빌드 파이터즈": "series-gundam-build-fighters",
  "뉴 게임!": "series-new-game",
  "카구야 님은 고백받고 싶어": "series-kaguya-sama-love-is-war",
  "스콧 필그림": "series-scott-pilgrim",
  "하데스": "series-hades",
  "레프트 4 데드": "series-left-4-dead",
  "오딘 스피어": "series-odin-sphere",
  "중2병이라도 사랑이 하고 싶어!": "series-love-chunibyo-other-delusions",
  "대마인": "series-action-taimanin",
  "러브 앤 딥스페이스": "series-love-and-deepspace",
  "마크로스 델타": "series-macross-delta",
  "사운드 볼텍스": "series-sound-voltex",
  "가정교사 히트맨 REBORN!": "series-katekyo-hitman-reborn",
  "꼬마마법사 레미": "series-ojamajo-doremi",
  "네코파라": "series-nekopara",
  "청의 엑소시스트": "series-blue-exorcist",
  "반짝이는 프리채널": "series-kiratto-pri-chan",
  "오빠는 끝!": "series-onimai",
  "미나미가": "series-minami-ke",
  "작안의 샤나": "series-shakugan-no-shana",
  "스위트 프리큐어♪": "series-suite-precure",
  "드래곤즈 크라운": "series-dragon-s-crown",
  "Re:제로부터 시작하는 이세계 생활": "series-re-zero-starting-life",
  "드라갈리아 로스트": "series-dragalia-lost",
  "도타": "series-defense-of-the-ancients",
  "팝픈뮤직": "series-pop-n-music",
  "남자 고교생의 일상": "series-daily-lives-of-high-school-boys",
  "닌자라": "series-ninjala",
  "영웅전설 궤적 시리즈": "series-the-legend-of-heroes",
  "아울 하우스": "series-the-owl-house",
  "페이퍼 마리오": "series-paper-mario",
  "디지몬 어드벤처": "series-digimon-adventure",
  "사운드 호라이즌": "series-sound-horizon",
  "닌자 거북이": "series-teenage-mutant-ninja-turtles",
  "디제이맥스": "series-djmax",
  "파이널 파이트": "series-final-fight",
  "머메이드 멜로디 피치피치핏치": "series-mermaid-melody-pichi-pichi-pitch",
  "투하트 2": "series-to-heart-2",
  "노 게임 노 라이프": "series-no-game-no-life",
  "기동전사 건담 00": "series-mobile-suit-gundam-00",
  "내 여동생이 이렇게 귀여울 리가 없어": "series-oreimo",
  "잔잔한 내일로부터": "series-nagi-asu-a-lull-in-the-sea",
  "시로바코": "series-shirobako",
  "5등분의 신부": "series-the-quintessential-quintuplets",
  "돌아가는 펭귄드럼": "series-penguindrum",
  "쿠노이치 츠바키의 속마음": "series-in-the-heart-of-kunoichi-tsubaki",
  "패배 히로인이 너무 많아!": "series-too-many-losing-heroines",
  "이종족 리뷰어스": "series-interspecies-reviewers",
  "불꽃 소방대": "series-fire-force",
  "슈타인즈 게이트": "series-steins-gate",
  "기븐": "series-given",
  "카우보이 비밥": "series-cowboy-bebop",
  "완다와 거상": "series-shadow-of-the-colossus",
  "허긋토! 프리큐어": "series-hug-precure",
  "디그레이맨": "series-d-gray-man",
  "세키레이": "series-sekirei",
  "청춘 돼지": "series-rascal-does-not-dream",
  "월드 트리거": "series-world-trigger",
  "금빛 모자이크": "series-kin-iro-mosaic",
  "프린세스 츄츄": "series-princess-tutu",
  "딜리셔스 파티♡프리큐어": "series-delicious-party-pretty-cure",
  "드리프터즈": "series-the-drifters",
  "방과후의 플레이아데스": "series-wish-upon-the-pleiades",
  "이것은 좀비입니까?": "series-is-this-a-zombie",
  "오렌지 주스": "series-orange-juice",
  "트릭스터": "series-trickster",
  "발리스": "series-valis",
  "아머드 코어 6": "series-armored-core",
  "발더스 게이트": "series-baldur-s-gate",
  "타마코 마켓": "series-tamako-market",
  "동키콩": "series-donkey-kong",
  "발키리 프로파일": "series-valkyrie-profile",
  "용과 같이": "series-yakuza",
  "루팡 3세": "series-lupin-the-third",
  "미해결사건부": "series-tears-of-themis",
  "파워퍼프걸": "series-the-powerpuff-girls",
  "러브 라이브! 슈퍼스타!!": "series-love-live-superstar",
  "사일런트 힐": "series-silent-hill",
  "8월의 신데렐라 나인": "series-cinderella-nine",
  "팩맨": "series-pac-man",
  "랑그릿사": "series-langrisser",
  "프로메어": "series-promare",
  "헌터x헌터": "series-hunter-hunter-phantom-rouge",
  "엘펜리트": "series-elfen-lied",
  "교향시편 에우레카 세븐": "series-eureka-seven",
  "공각기동대": "series-ghost-in-the-shell",
  "파이널 판타지 2": "series-final-fantasy-ii",
  "슬레이 더 스파이어": "series-slay-the-spire",
  "디지캐럿": "series-di-gi-charat",
  "모브사이코 100": "series-mob-psycho-100",
  "아이돌리쉬 세븐": "series-idolish7",
  "기동전사 건담 수성의 마녀": "series-mobile-suit-gundam-the-witch-from-mercury",
  "장애소녀": "series-katawa-shoujo",
  "리코리스 리코일": "series-lycoris-recoil",
  "요츠바랑!": "series-yotsuba",
  "니세코이": "series-nisekoi",
  "코미 양은 커뮤증입니다": "series-komi-can-t-communicate",
  "너랑 아이돌 프리큐어♪": "series-you-and-idol-pretty-cure",
  "짱구는 못말려": "series-crayon-shin-chan",
  "하울의 움직이는 성": "series-howl-s-moving-castle",
  "갓 이터": "series-god-eater",
  "센과 치히로의 행방불명": "series-spirited-away",
  "그 비스크 돌은 사랑을 한다": "series-my-dress-up-darling",
  "파이널 판타지 XV": "series-final-fantasy-xv",
  "썬더일레븐 GO": "series-inazuma-eleven-go",
  "마비노기": "series-mabinogi",
  "학교생활!": "series-school-live",
  "두근두근 문예부": "series-doki-doki-literature-club",
  "발할라": "series-valhalla",
  "발더스 게이트 3": "series-baldur-s-gate-3",
  "트로피컬 루즈! 프리큐어": "series-tropical-rouge-pretty-cure",
  "공의 경계": "series-the-garden-of-sinners",
  "멜티 블러드": "series-melty-blood",
  "유희왕 GX": "series-yu-gi-oh-gx",
  "책벌레의 하극상": "series-ascendance-of-a-bookworm",
  "대역전재판": "series-the-great-ace-attorney-adventures",
  "시라카미 후부키": "series-shirakami-fubuki",
  "드래곤 퀘스트 6": "series-dragon-quest-vi",
  "호오즈키의 냉철": "series-hozuki-s-coolheadedness",
  "하야테처럼!": "series-hayate-the-combat-butler",
  "흑집사": "series-black-butler",
  "Go! 프린세스 프리큐어": "series-go-princess-pretty-cure",
  "스타☆트윙클 프리큐어": "series-star-twinkle-precure",
  "영웅전설 섬의 궤적": "series-the-legend-of-heroes-trails-of-cold-steel",
  "내 마음의 위험한 녀석": "series-the-dangers-in-my-heart",
  "타이거 앤 버니": "series-tiger-bunny",
  "오소마츠 군": "series-osomatsu-kun",
  "브레이블리 디폴트": "series-bravely-default",
  "사무라이 스피리츠": "series-samurai-shodown",
  "도박묵시록 카이지": "series-kaiji",
  "마녀의 여행": "series-wandering-witch-the-journey-of-elaina",
  "키노의 여행": "series-kino-s-journey",
  "건슬링거 걸": "series-gunslinger-girl",
  "마법사의 약속": "series-promise-of-wizard",
  "스탠드 (죠죠)": "series-jojo",
  "울트라맨": "series-ultraman",
  "메가맨": "series-megaman",
  "광익전희 엑스티아": "series-exs-tia",
  "다크 소울": "series-dark-souls",
  "후나무세아": "series-funamusea",
  "세포신곡": "series-saibou-shinkyoku",
  "내가 인기 없는 건 아무리 생각해도 너희들 탓이야!": "series-watamote",
  "프로젝트 디바": "series-project-diva",
  "슈퍼전대": "series-super-sentai",
  "원펀맨": "series-one-punch-man",
  "RWBY": "series-rwby",
  "나나시잉크": "series-nanashi-inc",
  "니어: 오토마타": "series-nier-automata",
  "듀얼 마스터즈": "series-duel-masters",
  "식물어": "series-tale-of-food",
  "월희": "series-tsukihime",
  "킬라킬": "series-kill-la-kill",
  "트위스티드 원더랜드": "series-twisted-wonderland",
  "페이즈 커넥트": "series-phase-connect",
  "프로젝트 볼티지": "series-project-voltage",
  "골든 카무이": "series-golden-kamuy",
  "그노시아": "series-gnosia",
  "다크스토커즈": "series-darkstalkers",
  "단다단": "series-dandadan",
  "도로헤도로": "series-dorohedoro",
  "드래곤 퀘스트 11": "series-dragon-quest-11",
  "드래곤 퀘스트 3": "series-dragon-quest-3",
  "드래곤 퀘스트 빌더즈 2": "series-dragon-quest-builders-2",
  "로그 호라이즌": "series-log-horizon",
  "리틀 버스터즈!": "series-little-busters",
  "마이 리틀 포니": "series-my-little-pony",
  "메이드 인 어비스": "series-made-in-abyss",
  "명탐정 코난": "series-detective-conan",
  "모노가타리 시리즈": "series-monogatari",
  "몬스터 스트라이크": "series-monster-strike",
  "발로란트": "series-valorant",
  "스즈미야 하루히": "series-haruhi-suzumiya",
  "아르케아": "series-arcaea",
  "아마가미": "series-amagami",
  "에트라의 황당한 극장!": "series-etra-chan",
  "오오카미": "series-okami",
  "월요일의 타와와": "series-tawawa-on-monday",
  "은혼": "series-gintama",
  "주문은 토끼입니까?": "series-gochiusa",
  "천화백검": "series-tenka-hyakken",
  "판타시 스타 온라인 2": "series-phantasy-star-online-2",
  "팬티 & 스타킹": "series-panty-and-stocking",
  "다커 댄 블랙": "series-darker-than-black",
  "드래곤 퀘스트 10": "series-dragon-quest-10",
  "마더": "series-mother",
  "사신짱 드롭킥": "series-jashin-chan-dropkick",
  "스타워즈": "series-star-wars",
  "스티븐 유니버스": "series-steven-universe",
  "시스터 프린세스": "series-sister-princess",
  "신비의 제왕": "series-lord-of-the-mysteries",
  '포켓몬': 'series-pokemon', '페이트': 'series-fate', '칸코레': 'series-kancolle',
  '아이돌마스터': 'series-idolmaster', '블루아카이브': 'series-blue-archive',
  '명일방주': 'series-arknights', '원신': 'series-genshin', '우마무스메': 'series-umamusume',
  '동방 프로젝트': 'series-touhou', '벽람항로': 'series-azur-lane', '파이어 엠블렘': 'series-fire-emblem',
  '니케': 'series-nikke', '소녀전선': 'series-girls-frontline', '케모노 프렌즈': 'series-kemono-friends',
  '프로젝트 문': 'series-project-moon', '붕괴: 스타레일': 'series-star-rail',
  '그랑블루 판타지': 'series-granblue', '리그 오브 레전드': 'series-lol',
  '젠레스 존 제로': 'series-zzz', '걸즈 앤 판처': 'series-girls-und-panzer',
  '유희왕': 'series-yugioh', '원피스': 'series-one-piece', '프린세스 커넥트': 'series-priconne',
  '명조': 'series-wuthering-waves', '제노블레이드': 'series-xenoblade', '오버워치': 'series-overwatch',
  'pgr': 'series-pgr', '헤타리아': 'series-hetalia', '리버스:1999': 'series-reverse1999',
  'reverse:1999': 'series-reverse1999', '스플래툰': 'series-splatoon', 'mega man': 'series-megaman',
  'senran kagura': 'series-senran-kagura', 'chainsaw man': 'series-chainsaw-man',
  '홀로라이브': 'series-hololive', '보컬로이드': 'series-vocaloid', '클로저스': 'series-closers',
  '던전앤파이터': 'series-dnf', '디지몬': 'series-digimon', '쿠키런': 'series-cookierun',
  'helltaker': 'series-helltaker', 'apex legends': 'series-apex', 'tales': 'series-tales',
  'umineko': 'series-umineko', 'neptunia': 'series-neptunia', 'guilty gear': 'series-guilty-gear',
  'skullgirls': 'series-skullgirls', 'housamo': 'series-housamo', 'honkai impact': 'series-honkai-impact',
  'street fighter': 'series-street-fighter', '나루토': 'series-naruto',
  'sousou no frieren': 'series-frieren', 'sao': 'series-sao', 'omori': 'series-omori',
  'nijisanji': 'series-nijisanji', 'dragon ball': 'series-dragon-ball', '드래곤볼': 'series-dragon-ball',
  '퍼니싱: 그레이 레이븐': 'series-pgr', '록맨': 'series-megaman', '섬란 카구라': 'series-senran-kagura',
  '체인소 맨': 'series-chainsaw-man', '헬테이커': 'series-helltaker', '에이펙스 레전드': 'series-apex',
  '테일즈': 'series-tales', '우미네코 울 적에': 'series-umineko', '초차원게임 넵튠': 'series-neptunia',
  '길티기어': 'series-guilty-gear', '스컬걸즈': 'series-skullgirls', '도쿄 방과후 서모너즈': 'series-housamo',
  '붕괴3rd': 'series-honkai-impact', '스트리트 파이터': 'series-street-fighter', '장송의 프리렌': 'series-frieren',
  '소드 아트 온라인': 'series-sao', '오모리': 'series-omori', '니지산지': 'series-nijisanji',
  '리버스: 1999': 'series-reverse1999',
  '죠죠의 기묘한 모험': 'series-jojo',
  '프리큐어': 'series-precure',
  '단간론파': 'series-danganronpa',
  '도검난무': 'series-touken-ranbu',
  '뱅드림': 'series-bandori',
  '러브라이브': 'series-love-live',
  '파이널 판타지': 'series-final-fantasy',
  '라그나로크 온라인': 'series-ragnarok',
  '나의 히어로 아카데미아': 'series-mha',
  '세계수의 미궁': 'series-etrian',
  '앙상블 스타즈!': 'series-enstars',
  '귀멸의 칼날': 'series-kimetsu',
  '별의 커비': 'series-kirby',
  '엘소드': 'series-elsword',
  '젤다의 전설': 'series-zelda',
  '페르소나': 'series-persona',
  '마법소녀 마도카☆마기카': 'series-madoka',
  '라스트 오리진': 'series-last-origin',
  '세일러문': 'series-sailor-moon',
  '마법소녀 리리컬 나노하': 'series-nanoha',
  '퀸즈 블레이드': 'series-queens-blade',
  '엘든 링': 'series-elden-ring',
  '주술회전': 'series-jujutsu-kaisen',
  '블리치': 'series-bleach',
  '건담': 'series-gundam',
  '어설트 릴리': 'series-assault-lily',
  '헤븐 번즈 레드': 'series-heaven-burns-red',
  '스트라이크 위치스': 'series-strike-witches',
  '블레이블루': 'series-blazblue',
  '홀로스타즈': 'series-holostars',
  'DC 코믹스': 'series-dc',
  '디즈니': 'series-disney',
  '함선소녀 R': 'series-warship-girls',
  '에반게리온': 'series-evangelion',
  '마블': 'series-marvel',
  '마블 코믹스': 'series-marvel',
  '파이널 판타지 14': 'series-ff14',
  '프로젝트 세카이': 'series-proseka',
  '동물의 숲': 'series-animal-crossing',
  '인피니티 니키': 'series-infinity-nikki',
  '퍼즐앤드래곤': 'series-pad',
  '마계전기 디스가이아': 'series-disgaea',
  '트릭컬': 'series-trickcal',
  '스텔라 소라': 'series-stella-sora',
  '무기미도': 'series-path-to-nowhere',
  '여신전생': 'series-megami-tensei',
  '뉴럴 클라우드': 'series-neural-cloud',
  '슈퍼 마리오': 'series-mario',
  '뿌요뿌요': 'series-puyopuyo',
  '음양사': 'series-onmyoji',
  '소닉': 'series-sonic',
  '룬 팩토리': 'series-rune-factory',
  '코노스바': 'series-konosuba',
  '섀도우버스': 'series-shadowverse',
  '던전밥': 'series-dungeon-meshi',
  'Re:제로': 'series-rezero',
  '트랜스포머': 'series-transformers',
  '프리파라': 'series-pripara',
  '어떤 마술의 금서목록': 'series-index',
  '마인크래프트': 'series-minecraft',
  '코드 기아스': 'series-code-geass',
  '아틀리에': 'series-atelier',
  '킹덤 하츠': 'series-kingdom-hearts',
  '진격의 거인': 'series-attack-on-titan',
  '페르소나 5': 'series-persona5',
  '강철의 연금술사': 'series-fma',
  '요괴워치': 'series-youkai-watch',
  '전국 바사라': 'series-sengoku-basara',
  '킹 오브 파이터즈': 'series-kof',
  '제5인격': 'series-identity-v',
  '보석의 나라': 'series-houseki',
  '샤이닝 니키': 'series-shining-nikki',
  '백야극광': 'series-alchemy-stars',
  '드래곤 퀘스트': 'series-dragon-quest',
  '마물 소녀 도감': 'series-monster-girl-encyclopedia',
  '플라워 나이트 걸': 'series-flower-knight-girl',
  '연희무쌍': 'series-koihime-musou',
  '천년전쟁 아이기스': 'series-aigis',
  '파이널 판타지 택틱스': 'series-final-fantasy-tactics',
  '쇼 바이 락!!': 'series-show-by-rock',
  '그림노츠': 'series-grimms-notes',
  '브라운더스트': 'series-browndust',
  '메카니컬 버디 유니버스': 'series-mechanical-buddy-universe',
  '마스터 오브 이터니티': 'series-master-of-eternity',
  '세븐스 드래곤': 'series-seventh-dragon',
  '이나즈마 일레븐': 'series-inazuma-eleven',
  '나소흑전기': 'series-legend-of-hei',
  '일기당천': 'series-ikkitousen',
  '이환': 'series-neverness-to-everness',
  '진삼국무쌍': 'series-dynasty-warriors',
  'VRChat': 'series-vrchat',
  '신격의 바하무트': 'series-rage-of-bahamut',
  '엔젤 비트!': 'series-angel-beats',
  "가면라이더": 'series-kamen-rider',
  "바이오하자드": 'series-biohazard',
  "건담 빌드 다이버즈": 'series-gundam-build-divers',
  "마기": 'series-magi',
  "브이스포": 'series-vspo',
  "역전재판": 'series-ace-attorney',
  "데드 오어 얼라이브": 'series-dead-or-alive',
  "브레스 오브 파이어": 'series-breath-of-fire',
  "어몽 어스": 'series-among-us',
  "작혼": 'series-mahjong-soul',
  "철권": 'series-tekken',
  "타이거 & 버니": 'series-tiger-and-bunny',
  "페르소나 4": 'series-persona-4',
  "피크민": 'series-pikmin',
  "닷핵": 'series-dot-hack',
  "델타룬": 'series-deltarune',
  "몬무스 퀘스트!": 'series-monster-girl-quest',
  "블랙서바이벌": 'series-black-survival',
  "신라만상": 'series-shinrabanshou',
  "에픽세븐": 'series-epic-seven',
  "천원돌파 그렌라간": 'series-gurren-lagann',
  "팬텀 오브 더 킬": 'series-phantom-of-the-kill',
  "가이": 'series-gyee',
  "그란디아": 'series-grandia',
  "달링 인 더 프랑키스": 'series-darling-in-the-franxx',
  "라이브 어 히어로": 'series-live-a-hero',
  "마법소녀의 마녀재판": 'series-mahou-shoujo-no-majo-saiban',
  "몬스터 아가씨가 있는 일상": 'series-monster-musume',
  "몬스터 헌터": 'series-monster-hunter',
  "문호 스트레이독스": 'series-bungou-stray-dogs',
  "사가": 'series-saga',
  "식물 vs 좀비": 'series-plants-vs-zombies',
  "언더테일": 'series-undertale',
  "에이전트 아이카": 'series-agent-aika',
  "오소마츠상": 'series-osomatsu-san',
  "이누야샤": 'series-inuyasha',
  "카게로우 프로젝트": 'series-kagerou-project',
  "하이스쿨 DxD": 'series-high-school-dxd',
  "환상수호전": 'series-suikoden',
  "뉴 카니발": 'series-nu-carnival',
  "마기아 레코드": 'series-magia-record',
  "베르세르크": 'series-berserk',
  "시노앨리스": 'series-sinoalice',
  "언더 나이트 인버스": 'series-under-night-in-birth',
  "엑스맨": 'series-x-men',
  "전국무쌍": 'series-sengoku-musou',
  "칭송받는 자": 'series-utawarerumono',
  "푸른 강철의 아르페지오": 'series-arpeggio',
  "하얀고양이 프로젝트": 'series-shironeko-project',
  "하이큐!!": "series-haikyuu",
  "캐슬바니아": "series-castlevania",
  "데이트 어 라이브": "series-date-a-live",
  "아크 더 래드": "series-arc-the-lad",
  "우타우": "series-utau",
  "위크로스": "series-wixoss",
  "젝스": "series-zx",
  "크로노 크로스": "series-chrono-cross",
  "투하트": "series-toheart",
  "파이널 판타지 VII": "series-final-fantasy-vii",
  "란마 1/2": "series-ranma",
  "레인보우 식스 시즈": "series-rainbow-six-siege",
  "봄버걸": "series-bombergirl",
  "사키": "series-saki",
  "성검전설 3": "series-seiken-densetsu-3",
  "스텔라이브": "series-stellive",
  "울려라! 유포니엄": "series-hibike-euphonium",
  "유니콘 오버로드": "series-unicorn-overlord",
  "전생했더니 슬라임이었던 건에 대하여": "series-tensura",
  "케이온!": "series-k-on",
  "크로노 트리거": "series-chrono-trigger",
  "투 비 히어로 X": "series-to-be-hero-x",
  "페어리 테일": "series-fairy-tail",
  "헌터×헌터": "series-hunter-x-hunter",
  "환일의 요하네": "series-yohane",
  "CeVIO": "series-cevio",
  "걸즈 밴드 크라이": "series-girls-band-cry",
  "게게게의 키타로": "series-gegege-no-kitaro",
  "기동전사 건담": "series-mobile-suit-gundam",
  "길모퉁이 마족": "series-machikado-mazoku",
  "나나분노 니쥬니": "series-nanabun-no-nijyuuni",
  "닥터 스톤": "series-dr-stone",
  "던전에서 만남을 추구하면 안 되는 걸까": "series-danmachi",
  "데빌 메이 크라이": "series-devil-may-cry",
  "드래그 온 드라군": "series-drakengard",
  "로젠 메이든": "series-rozen-maiden",
  "무직전생": "series-mushoku-tensei",
  "미사이드": "series-miside",
  "북두의 권": "series-hokuto-no-ken",
  "브이쇼조": "series-vshojo",
  "스파이 패밀리": "series-spy-x-family",
  "산리오": "series-sanrio",
  "연연 프로젝트": "series-lenen-project",
  "오버로드": "series-overlord",
  "요도왕": "series-aotu-world",
  "두칠괴담": "series-touqi-guaitan",
  "섀도 하우스": "series-shadows-house",
  "스트리노바": "series-strinova",
  "시끌별 녀석들": "series-urusei-yatsura",
  "아르 토네리코": "series-ar-tonelico",
  "아바타: 아앙의 전설": "series-avatar-the-last-airbender",
  "안녕 절망선생": "series-sayonara-zetsubou-sensei",
  "약사의 혼잣말": "series-kusuriya-no-hitorigoto",
  "어둠의 실력자가 되고 싶어서!": "series-eminence-in-shadow",
  "어메이징 디지털 서커스": "series-amazing-digital-circus",
  "영웅전설": "series-legend-of-heroes",
  "유루유리": "series-yuruyuri",
  "일하는 세포": "series-cells-at-work",
  "치이카와": "series-chiikawa",
  "카미츠바키 스튜디오": "series-kamitsubaki-studio",
  "코바야시네 메이드래곤": "series-maidragon",
  "클라나드": "series-clannad",
  "킹스레이드": "series-kings-raid",
  "팀 포트리스 2": "series-team-fortress-2",
  "파이널 판타지 9": "series-final-fantasy-ix",
  "팡야": "series-pangya",
  "헌드레드 라인 -최종방위학원-": "series-hundred-line",
  "후타고히메": "series-futagohime",
  "히다마리 스케치": "series-hidamari-sketch",
  "ado": "series-ado",
  "아도": "series-ado",
  "쓰르라미 울 적에": "series-higurashi",
  "투 러브 트러블": "series-to-love-ru",
  "리틀 위치 아카데미아": "series-little-witch-academia",
  "스즈미야 하루히의 우울": "series-haruhi-suzumiya",
  "파이널 판타지 7": "series-final-fantasy-vii",
  "프레디의 피자가게": "series-five-nights-at-freddys",
  "러키☆스타": "series-lucky-star",
  "전희절창 심포기어": "series-symphogear",
  "천지무용!": "series-tenchi-muyo",
  "심포기어": "series-symphogear",
  "퀴즈 매직 아카데미": "series-quiz-magic-academy",
  "드림 C 클럽": "series-dream-c-club",
  "월드 플리퍼": "series-world-flipper",
  "테니스의 왕자": "series-the-prince-of-tennis",
  "카오스 제로 나이트메어": "series-chaos-zero-nightmare",
  "디그리즈 오브 루디티": "series-degrees-of-lewdity",
  "프로젝트 도쿄 돌스": "series-project-tokyo-dolls",
  "SSSS.그리드맨": "series-ssss-gridman",
  "바람의 검심": "series-rurouni-kenshin",
  "냥코 대전쟁": "series-the-battle-cats",
  "란스": "series-rance",
  "이스": "series-ys",
  "버츄어리얼": "series-virtuareal",
  "호우텐게키": "series-houtengeki",
  "메기도72": "series-megido-72",
  "전국오토메": "series-sengoku-otome",
  "카논": "series-kanon",
  "암즈": "series-arms",
  "아리아": "series-aria",
  "드라마티컬 머더": "series-dramatical-murder",
  "괴수 8호": "series-kaiju-no-8",
  "일상": "series-nichijou",
  "드래곤 퀘스트 4": "series-dragon-quest-iv",
  "마오유우": "series-maoyu",
  "파이널 판타지 6": "series-final-fantasy-vi",
  "아이카츠!": "series-aikatsu",
  "아이돌리 프라이드": "series-idoly-pride",
  "샤먼킹": "series-shaman-king",
  "사카모토 데이즈": "series-sakamoto-days",
  "고지라": "series-godzilla",
  "마이오토메": "series-my-otome",
  "리라이트": "series-rewrite",
  "월간순정 노자키 군": "series-monthly-girls-nozaki-kun",
  "다시 그리는 시간": "series-lovebrush-chronicles",
  "도그 데이즈": "series-dog-days",
  "에일리언 스테이지": "series-alien-stage",
  "슬레이어즈": "series-slayers",
  "딸기 마시마로": "series-strawberry-marshmallow",
  "논논비요리": "series-non-non-biyori",
  "세계정복 ~모략의 즈베즈다~": "series-world-conquest-zvezda-plot",
  "토라도라!": "series-toradora",
  "니어 리인카네이션": "series-nier-reincarnation",
  "영원한 7일의 도시": "series-forever-seven-days",
  "스노우 브레이크": "series-snowbreak-containment-zone",
  "오다 노부나의 야망": "series-the-ambition-of-oda-nobuna",
  "황천의 츠가이": "series-daemons-of-the-shadow-realm",
  "스토푸리": "series-strawberry-prince",
  "드래곤 퀘스트 8": "series-dragon-quest-viii",
  "에어": "series-air",
  "파이널 판타지 8": "series-final-fantasy-viii",
  "나에게 천사가 내려왔다!": "series-wataten",
  "하이바네 연맹": "series-haibane-renmei",
  "SSSS.다이나제논": "series-ssss-dynazenon",
  "러브히나": "series-love-hina",
  "블랙 잭": "series-black-jack",
  "비비드레드 오퍼레이션": "series-vividred-operation",
  "러브라이브! 선샤인!!": "series-love-live-sunshine",
  "해피니스 프리큐어!": "series-happinesscharge-precure",
  "천공의 성 라퓨타": "series-castle-in-the-sky",
  "사쿠라 대전": "series-sakura-wars",
  "마우스워싱": "series-mouthwashing",
  "아이엠스타!": "series-aikatsu",
  "러브라이브! 니지가사키": "series-love-live-nijigasaki",
  "어서 오세요 실력지상주의 교실에": "series-classroom-of-the-elite",
  "마이마이": "series-maimai",
  "SCP 재단": "series-scp-foundation",
  "비스타즈": "series-beastars",
  "파이널 판타지 11": "series-final-fantasy-xi",
  "노라가미": "series-noragami",
  "스페이스 댄디": "series-space-dandy",
  "듀엣 나이트 어비스": "series-duet-night-abyss",
  "고스트 트릭": "series-ghost-trick",
  "후르츠 바스켓": "series-fruits-basket",
  "초(超) 가구야 공주!": "series-cosmic-princess-kaguya",
  "AKB0048": "series-akb0048",
  "시광대리인": "series-link-click",
  "호미사이퍼": "series-homicipher",
  "두라대륙": "series-soul-land",
  "탐정 오페라 밀키 홈즈": "series-tantei-opera-milky-holmes",
  "플립 플래퍼즈": "series-flip-flappers",
  "빙과": "series-hyouka",
  "신월동행": "series-xinyue-tongxing",
  "에이소울": "series-a-soul",
  "카운터사이드": "series-counterside",
  "웨딩피치": "series-wedding-peach",
  "라비리비": "series-rabi-ribi",
  "오사마 랭킹": "series-ranking-of-kings",
  "혈계전선": "series-blood-blockade-battlefront",
  "전국무장희 무라마사": "series-sengoku-bushouki-muramasa",
  "악마에 입문했습니다! 이루마 군": "series-welcome-to-demon-school-iruma-kun",
  "트러스티 벨": "series-eternal-sonata",
  "토이 스토리": "series-toy-story",
  "아라카와 언더 더 브리지": "series-arakawa-under-the-bridge",
  "걸카페건": "series-girl-cafe-gun",
  "도망 잘 치는 도련님": "series-the-elusive-samurai",
  "카오스 차일드": "series-chaos-child",
  "판도라 하츠": "series-pandora-hearts",
  "쵸비츠": "series-chobits",
  "쥬얼펫": "series-jewelpet",
  "리듬 천국": "series-rhythm-heaven",
  "심슨 가족": "series-the-simpsons",
  "엘로나": "series-elona",
  "서몬나이트": "series-summon-night",
  "노리프로": "series-noripro",
  "볼트론": "series-voltron",
  "서머 메모리즈": "series-summer-memories",
  "슬램덩크": "series-slam-dunk",
  "경계선상의 호라이즌": "series-horizon-in-the-middle-of-nowhere",
  "우폿테!!": "series-upotte",
  "리버스 블루×리버스 엔드": "series-reverse-blue-x-reverse-end",
  "카난 님은 초보 악마": "series-mistress-kanan-is-devilishly-easy",
  "미뇽": "series-mignon",
  "테라": "series-tera",
  "슬라임을 잡으면서 300년, 모르는 사이에 레벨 MAX가 되었습니다": "series-slime-taoshite-300",
  "프리티 시리즈": "series-pretty-series",
  "영웅전설 궤적": "series-the-legend-of-heroes",
  "가정교사 히트맨 리본": "series-katekyo-hitman-reborn",
  "붕괴": "series-honkai-impact",
  "디즈니 트위스티드 원더랜드": "series-twisted-wonderland",
  "마리오 시리즈": "series-mario",
  "사키 -Saki-": "series-saki",
  "하이 스쿨 플리트": "series-high-school-fleet-logo",
  "치하야후루": "series-chihayafuru",
  "3월의 라이온": "series-march-comes-in-like-a-lion",
  "팔선!": "series-all-wishes-come-true",
  "지. -지구의 운동에 대하여-": "series-chi-chikyu-no-undo-ni-tsuite",
  "겁쟁이 페달": "series-yowamushi-pedal",
  "괴롭히지 말아요, 나가토로 양": "series-nagatoro-logo",
  "마슐": "series-mashle",
  "덕 헌트": "series-duck-hunt",
  "코드네임: 이웃집 아이들": "series-codename-kids-next-door",
  "프로젝트 헤일메리": "series-project-hail-mary",
  "가치가쿠타": "series-gachiakuta-logo",
  "게이머즈!": "series-gamers-anime",
  "그리자이아 시리즈": "series-the-fruit-of-grisaia-logo",
  "드로스": "series-dross",
  "디스코 엘리시움": "series-disco-elysium",
  "라이브 어 라이브": "series-live-a-live",
  "라이프 이즈 스트레인지": "series-life-is-strange",
  "레전드 오브 드래군": "series-dragoon",
  "로보토미 코퍼레이션": "series-lobotomy-corporation",
  "릭 앤 모티": "series-rick-and-morty",
  "마르헨": "series-marchen",
  "마법사의 신부": "series-ancient-magus-bride",
  "매직 카이토·명탐정 코난": "series-magic-kaito",
  "밀키 홈즈": "series-milky-holmes",
  "바다 이야기": "series-umi-monogatari",
  "바케모노가타리": "series-bakemonogatari",
  "비와 너와": "series-with-you-and-the-rain",
  "사이하테역": "series-saihate-station",
  "신디사이저 V": "series-synthesizer-v",
  "어떤 시리즈": "series-railgun",
  "우자키 양은 놀고 싶어!": "series-uzaki-chan",
  "제로 ~붉은 나비~": "series-fatal-frame-2",
  "카타와 쇼죠": "series-katawa-shoujo-logo",
  "파니포니 대쉬": "series-pani-poni-dash",
  "프리큐어 Max Heart": "series-precure-max-heart",
  "게임오버스": "series-gameoverse-logo",
  "러브 라이브! 선샤인!!": "series-love-live-sunshine",
  "유루캠": "series-yuru-camp",
  "우마무스메 프리티 더비": "series-umamusume",
  "테일즈 오브 엑실리아 2": "series-tales",
  "007": "series-james-bond",
  "13일의 금요일": "series-friday-the-13th",
  "2025 희년": "series-jubilee-2025",
  "AI: 더 솜니엄 파일즈": "series-ai-the-somnium-files",
  "ATRI -My Dear Moments-": "series-atri-my-dear-moments",
  "BNA": "series-bna",
  "에프제로": "series-f-zero",
  "R타입": "series-r-type",
  "To LOVE -트러블-": "series-to-love-ru-logo",
  "Yes! 프리큐어5 GoGo!": "series-yes-precure-5-logo",
  "angel tear": "series-angel-tear",
  "eden's ritter": "series-eden-s-ritter",
  "In Stars and Time": "series-in-stars-and-time",
  "lacey games": "series-lacey-games",
  "스도리카": "series-sdorica",
  "the prey": "series-the-prey",
  "xxx홀릭": "series-xxxholic",
  "가메라": "series-gamera",
  "가면라이더 555": "series-kamen-rider-555",
  "가면라이더 덴오": "series-kamen-rider-den-o",
  "가면라이더 오즈": "series-kamen-rider-ooo",
  "가면라이더 위자드": "series-kamen-rider-wizard",
  "가필드": "series-garfield",
  "건담 G의 레콘기스타": "series-gundam-reconguista-in-g",
  "건버드": "series-gunbird",
  "검은 신화: 오공": "series-black-myth-wukong",
  "겁쟁이 강아지 커리지": "series-courage-the-cowardly-dog",
  "게게게의 기타로": "series-gegege-no-kitar",
  "고어 스크리밍 쇼": "series-gore-screaming-show",
  "골판지 전기": "series-little-battlers-experience",
  "공주와 개구리": "series-the-princess-and-the-frog",
  "괴도 세인트 테일": "series-saint-tail",
  "괴물사변": "series-kemono-jihen",
  "괴물의 아이": "series-the-boy-and-the-beast",
  "괴혼": "series-katamari-damacy",
  "교향시편 유레카 세븐": "series-eureka-seven-logo",
  "그라나도 에스파다": "series-granado-espada",
  "그랜드체이스": "series-grand-chase",
  "그렌라간": "series-gurren-lagann-logo",
  "그리자이아의 과실": "series-the-fruit-of-grisaia-logo",
  "근육맨": "series-kinnikuman",
  "금장의 베르메유": "series-kinsou-no-vermeil",
  "기갑창세기 모스피다": "series-mospeada",
  "기동전사 Z건담": "series-mobile-suit-zeta-gundam",
  "기동전함 나데시코": "series-martian-successor-nadesico",
  "꽃이 피는 이로하": "series-hanasaku-iroha-logo",
  "나라카": "series-naraka",
  "나이츠 & 매직": "series-knight-s-magic",
  "내 뇌 속의 선택지가 학원 러브코미디를 전력으로 방해하고 있다": "series-noucome",
  "냥코이!": "series-nyan-koi",
  "네코마타 오카유": "series-nekomata-okayu",
  "누가 로저 래빗을 모함했나": "series-who-framed-roger-rabbit",
  "단간론파 2": "series-danganronpa-2-goodbye-despair",
  "당신과 나의 존재불명": "series-the-noexistencen-of-you-and-me",
  "던만추": "series-is-it-wrong-to-try-to-pick-up-girls-in-a-dungeon",
  "데드 스페이스": "series-dead-space",
  "데드맨 원더랜드": "series-deadman-wonderland",
  "데미는 이야기하고 싶어": "series-interviews-with-monster-girls",
  "데브리스": "series-debris",
  "데스 스트랜딩": "series-death-stranding",
  "도쿄 레이븐스": "series-tokyo-ravens",
  "도쿄 재너두": "series-tokyo-xanadu",
  "도타 2": "series-dota-2",
  "동화총사 아카즈킨": "series-otogi-jushi-akazukin",
  "두 사람은 프리큐어 Splash Star": "series-precure-splash-star",
  "드라큐리옷!": "series-dracu-riot",
  "드래곤네스트": "series-dragon-nest",
  "디노 크라이시스": "series-dino-crisis",
  "디스가이아": "series-disgaea-logo",
  "디스라이트": "series-dislyte",
  "디시디아 파이널 판타지": "series-dissidia-final-fantasy",
  "디지몬 프론티어": "series-digimon-frontier",
  "라그나 크림슨": "series-ragna-crimson",
  "라이온 킹": "series-the-lion-king",
  "래칫 & 클랭크": "series-ratchet-clank",
  "레고 무비": "series-the-lego-movie",
  "레드 데드 리뎀션": "series-red-dead-redemption",
  "레드 소냐": "series-red-sonja",
  "레세타르": "series-recettear",
  "레옹": "series-l-on-the-professional",
  "로드 오브 히어로즈": "series-lord-of-heroes",
  "로보캅": "series-robocop",
  "루리드래곤": "series-ruridragon",
  "리락쿠마": "series-rilakkuma",
  "링 피트 어드벤처": "series-ring-fit-adventure",
  "마계전기 디스가이아 2": "series-disgaea-2",
  "마더 3": "series-mother-3",
  "마리아 홀릭": "series-maria-holic",
  "마마무": "series-mamamoo",
  "마블 시네마틱 유니버스": "series-marvel-cinematic-universe",
  "마술사 오펜": "series-sorcerous-stabber-orphen",
  "마이 리틀 포니: 우정은 마법": "series-my-little-pony-friendship-is-magic",
  "마징가 Z": "series-mazinger-z",
  "망상대리인": "series-paranoia-agent",
  "매드 랫 데드": "series-mad-rat-dead",
  "매직 카이토": "series-magic-kaito",
  "머펫 쇼": "series-the-muppet-show",
  "먼작귀": "series-chiikawa-logo",
  "메가로복스": "series-megalobox",
  "메가존 23": "series-megazone-23",
  "메다로트": "series-medabots",
  "메리 스켈터": "series-mary-skelter",
  "메이드 씨는...? 너는 메이드님": "series-kimi-wa-meido-sama",
  "메종일각": "series-maison-ikkoku",
  "메탈 기어 솔리드 V: 팬텀 페인": "series-metal-gear-solid-v-the-phantom-pain",
  "모모쿠리": "series-momokuri",
  "목소리의 형태": "series-a-silent-voice",
  "몬스터 하이": "series-monster-high",
  "몬스터 헌터 라이즈": "series-monster-hunter-rise",
  "무겐": "series-mugen",
  "무장연금": "series-buso-renkin",
  "무적초인 점보트3": "series-invincible-super-man-zambot-3",
  "미라큘러스 레이디버그": "series-miraculous-tales-of-ladybug-cat-noir-logo",
  "미츠도모에": "series-mitsudomoe-logo",
  "미피": "series-miffy",
  "바람의 크로노아": "series-klonoa-logo",
  "바비": "series-barbie",
  "바질리스크": "series-basilisk",
  "방가방가 햄토리": "series-hamtaro",
  "백 투 더 퓨처": "series-back-to-the-future",
  "백설공주": "series-snow-white",
  "변변찮은 마술강사와 금기교전": "series-akashic-records-of-bastard-magic-instructor",
  "별하늘의 메모리아": "series-hoshizora-no-memoria",
  "보노보노": "series-bonobono",
  "보보보보 보보보": "series-bobobo-bo-bo-bobo",
  "붉은 돼지": "series-porco-rosso",
  "브툼!": "series-btooom",
  "블래스터 마스터 제로": "series-blaster-master-zero",
  "블랙캣": "series-black-cat",
  "블러드-C": "series-blood-c",
  "비와 퍼피캣": "series-bee-and-puppycat",
  "비전 오브 마나": "series-visions-of-mana",
  "비주얼 프리즌": "series-visual-prison",
  "비키니 워리어스": "series-bikini-warriors",
  "비틀쥬스": "series-beetlejuice",
  "사가 프론티어 2": "series-saga-frontier-2",
  "사망 유희로 밥을 먹는다.": "series-playing-death-games-to-put-food-on-the-table",
  "사이버펑크: 엣지러너": "series-cyberpunk-edgerunners",
  "사이터스": "series-cytus",
  "사일런트 위치": "series-silent-witch",
  "사일런트 힐 2": "series-silent-hill-2",
  "상상 속 친구들의 모험": "series-foster-s-home-for-imaginary-friends",
  "샌드랜드": "series-sand-land",
  "샤인 포스트": "series-shine-post",
  "섬의 궤적": "series-the-legend-of-heroes-trails-of-cold-steel-logo",
  "성전사 단바인": "series-aura-battler-dunbine",
  "셀레스트": "series-celeste",
  "셔블 나이트": "series-shovel-knight",
  "슈가버니즈": "series-sugarbunnies",
  "스즈메의 문단속": "series-suzume",
  "스크림": "series-scream",
  "스트로베리 패닉": "series-strawberry-panic",
  "스페이스 어드벤처 코브라": "series-space-adventure-cobra",
  "스폰": "series-spawn",
  "슬로우 데미지": "series-slow-damage",
  "시티헌터": "series-city-hunter",
  "신세기 에반게리온": "series-neon-genesis-evangelion",
  "신의 탑": "series-tower-of-god",
  "신조인간 캐산": "series-casshan",
  "실황 파워풀 프로야구": "series-power-pros",
  "심포닉 레인": "series-symphonic-rain",
  "썬더캣츠": "series-thundercats",
  "썸머워즈": "series-summer-wars",
  "아메리칸 맥기의 앨리스": "series-american-mcgee-s-alice",
  "아소비 아소바세": "series-asobi-asobase",
  "아수라의 분노": "series-asura-s-wrath",
  "아스트로봇": "series-astro-bot",
  "아이돌마스터 SideM": "series-the-idolmaster-sidem",
  "아이작의 번제": "series-the-binding-of-isaac",
  "아케비의 세일러복": "series-akebi-s-sailor-uniform",
  "아키바 메이드 전쟁": "series-akiba-maid-war",
  "아테나": "series-athena",
  "아포칼립스 호텔": "series-apocalypse-hotel",
  "악마성 드라큘라": "series-castlevania-logo",
  "안녕, 라라": "series-goodbye-lara",
  "앵그리버드": "series-angry-birds",
  "야타가라스": "series-yatagarasu",
  "얀데레 시뮬레이터": "series-yandere-simulator",
  "어 햇 인 타임": "series-a-hat-in-time",
  "어드밴스 워즈": "series-advance-wars",
  "언타이틀드 구스 게임": "series-untitled-goose-game",
  "에덴즈 제로": "series-edens-zero",
  "엑셀 사가": "series-excel-saga",
  "엑스블레이즈": "series-xblaze",
  "엔드로~!": "series-endro",
  "엔젤릭 레이어": "series-angelic-layer",
  "엘더 스크롤 V: 스카이림": "series-the-elder-scrolls-v-skyrim",
  "엘더스크롤": "series-the-elder-scrolls",
  "오로 크로니": "series-ouro-kronii",
  "왓치맨": "series-watchmen",
  "왕좌의 게임": "series-a-game-of-thrones",
  "요스가노소라": "series-yosuga-no-sora",
  "우라라 미로첩": "series-urara-meirochou",
  "우시오와 토라": "series-ushio-to-tora",
  "우주보다 먼 곳": "series-a-place-further-than-the-universe",
  "우주의 전사 쉬라": "series-she-ra-and-the-princesses-of-power",
  "워리어 캣츠": "series-warrior-cats",
  "위치블레이드": "series-witchblade",
  "유유유": "series-yuki-yuna-is-a-hero-logo",
  "유희왕 5D's": "series-yu-gi-oh-5d-s",
  "이나즈마 일레븐 GO": "series-inazuma-eleven-go-logo",
  "이나즈마 일레븐 GO 갤럭시": "series-inazuma-eleven-go-galaxy",
  "이누x보쿠 SS": "series-inu-boku-ss-logo",
  "이니셜 D": "series-initial-d",
  "이븐클": "series-evenicle",
  "이세계 피크닉": "series-otherside-picnic",
  "이세계는 스마트폰과 함께.": "series-in-another-world-with-my-smartphone",
  "이퀘스트리아 걸스": "series-my-little-pony-equestria-girls",
  "인디아나 존스": "series-indiana-jones",
  "인스펙터 가젯": "series-inspector-gadget",
  "일하는 세포 BLACK": "series-cells-at-work-code-black",
  "자이언트 로보": "series-giant-robo",
  "작혼: 리치 마작": "series-mahjong-soul-logo",
  "장갑기병 보톰즈": "series-armored-trooper-votoms",
  "장화신은 고양이": "series-puss-in-boots",
  "절대절망소녀 단간론파 Another Episode": "series-danganronpa-another-episode-ultra-despair-girls",
  "정글로 가자!": "series-jungle-de-ikou",
  "조제, 호랑이 그리고 물고기들": "series-josee-the-tiger-and-the-fish",
  "존 윅": "series-john-wick",
  "지옥소녀": "series-hell-girl",
  "진 여신전생 V": "series-shin-megami-tensei-v",
  "처형소녀의 살아가는 길": "series-virgin-road",
  "천연＊만화": "series-senren",
  "초시공요새 마크로스": "series-super-dimension-fortress-macross-logo",
  "최약 테이머": "series-saijaku-tamer",
  "최종병기 그녀": "series-saikano",
  "카노콘": "series-kanokon",
  "카드캡터 체리": "series-cardcaptor-sakura-logo",
  "카오스 코드": "series-chaos-code",
  "카타나가타리": "series-katanagatari-logo",
  "카페 알파": "series-yokohama-kaidashi-kikou",
  "캐리비안의 해적": "series-pirates-of-the-caribbean",
  "캐산 신즈": "series-casshern-sins",
  "캡틴 어스": "series-captain-earth",
  "컵헤드": "series-cuphead",
  "코드 베인": "series-code-vein",
  "콜 오브 듀티": "series-call-of-duty",
  "콥스파티": "series-corpse-party",
  "쿠마미코": "series-kuma-miko-girl-meets-bear",
  "크래쉬 밴디쿠트": "series-crash-bandicoot",
  "크로노 아크": "series-chrono-ark",
  "크리스마스 악몽": "series-the-nightmare-before-christmas",
  "키디 그레이드": "series-kiddy-grade",
  "킥애스": "series-kick-ass",
  "킴파서블": "series-kim-possible",
  "타유타마": "series-tayutama-kiss-on-my-deity",
  "탑블레이드": "series-beyblade",
  "터미네이터": "series-terminator",
  "테가미바치": "series-tegami-bachi",
  "테라리아": "series-terraria",
  "토모 짱은 여자아이!": "series-tomo-chan-is-a-girl",
  "토키노 소라": "series-tokino-sora",
  "톤 스피어": "series-tone-sphere",
  "톱을 노려라!": "series-gunbuster",
  "툼 레이더": "series-tomb-raider",
  "틱! 택!": "series-tick-tack",
  "파워 디지몬": "series-digimon-adventure-02",
  "파이널 판타지 III": "series-final-fantasy-iii",
  "파이널 판타지 VIII": "series-final-fantasy-viii-logo",
  "파이널 판타지 X": "series-final-fantasy-x-logo",
  "파이널 판타지 XI": "series-final-fantasy-xi-logo",
  "파이널 판타지 XIII": "series-final-fantasy-xiii",
  "파타 모르가나의 저택": "series-fata-morgana-no-yakata",
  "파피 플레이타임": "series-poppy-playtime",
  "팬텀 블레이드": "series-phantom-blade",
  "펀치 아웃!!": "series-punch-out",
  "페르소나5 스크램블 더 팬텀 스트라이커즈": "series-p5s",
  "페파피그": "series-peppa-pig",
  "펩시맨": "series-pepsiman",
  "포션 메이커": "series-potion-maker",
  "폴가이즈": "series-fall-guys",
  "프레시 프리큐어!": "series-fresh-pretty-cure-logo",
  "프리즘 아크": "series-prism-ark",
  "프리징": "series-freezing",
  "프리티 리듬": "series-pretty-rhythm",
  "프린세스 스타의 모험일기": "series-star-vs-the-forces-of-evil",
  "플라네타리안": "series-planetarian-the-reverie-of-a-little-planet",
  "피니와 퍼브": "series-phineas-and-ferb",
  "피자 타워": "series-pizza-tower",
  "피카르토.tv": "series-picarto-tv",
  "피터 팬": "series-peter-pan",
  "핀과 제이크의 어드벤처 타임": "series-adventure-time-logo",
  "하이스쿨 D×D": "series-high-school-dxd-logo",
  "하츠네 미쿠": "series-hatsune-miku",
  "하쿠이 코요리": "series-hakui-koyori",
  "하트나라의 앨리스": "series-heart-no-kuni-no-alice",
  "하프라이프": "series-half-life",
  "학생회에도 구멍은 있다!": "series-even-the-student-council-has-its-holes",
  "학원 앨리스": "series-gakuen-alice",
  "핫라인 마이애미": "series-hotline-miami",
  "해피 슈가 라이프": "series-happy-sugar-life",
  "헬보이": "series-hellboy",
  "헬크": "series-helck",
  "형형색색의 세계": "series-irotoridori-no-sekai",
  "호문쿨루스": "series-homunculus",
  "호텔 트란실바니아": "series-hotel-transylvania",
  "확산성 밀리언아서": "series-million-arthur",
  "히나마츠리": "series-hinamatsuri",
  "히미츠": "series-himitsu",
  "기동전사 건담 SEED Destiny": "series-mobile-suit-gundam-seed-destiny",
  "마법소녀 마도카 마기카": "series-madoka",
  "마이 히메": "series-my-hime",
  "블렌드 S": "series-blend-s",
  "블렌드・S": "series-blend-s",
  "스타 트윙클 프리큐어": "series-star-twinkle-precure",
  "월간순정 노자키군": "series-monthly-girls-nozaki-kun",
  "유리!!! 온 아이스": "series-yuri-on-ice",
  "주문은 토끼입니까": "series-gochiusa",
  "카오스;헤드": "series-chaos-head",
  "투하트2": "series-to-heart-2",
  "파워퍼프걸 Z": "series-powerpuff-girls-z",
  "푸른 저편의 포리듬(蒼の彼方のフォーリズム)": "series-aokana-four-rhythms-across-the-blue",
  "헌터X헌터": "series-hunter-hunter-phantom-rouge",
  "힐링굿 프리큐어": "series-healin-good-pretty-cure",
  "Go! 프린세스 프리큐어!": "series-go-princess-pretty-cure"
,
  "걸 프렌드(베타)": "series-girl-friend-beta",
  "돌핀 웨이브": "series-dolphin-wave-logo",
  "도키메키 메모리얼": "series-tokimeki-memorial",
  "무채한의 팬텀 월드": "series-phantom-world",
  "사쿠라의 세계": "series-sakura-no-sekai",
  "모노베노": "series-monobeno",
  "보이스복스": "series-voicevox",
  "사랑과 선거와 초콜릿": "series-koi-choco",
  "사요나라 라라": "series-sayonara-lara",
  "천사☆소동 RE-BOOT!": "series-tenshi-souzou-re-boot",
  "쿠라노 군네의 쌍둥이 사정": "series-kurano-kun",
  "혁명기 발브레이브": "series-valvrave",
  "미확인으로 진행형": "series-mikakunin-de-shinkoukei",
  "슈퍼 리얼 마작": "series-super-real-mahjong",
  "용기폭발 뱅브레이번": "series-bang-bravern",
  "사사키와 피 짱": "series-sasaki-and-peeps",
  "밤의 해파리는 헤엄칠 수 없어": "series-yoru-no-kurage",
  "엘프 씨는 살을 뺄 수 없어.": "series-plus-sized-elf",
  "츠요키스": "series-tsuyokiss",
  "판타지스타 돌": "series-fantasista-doll",
  "DRACU-RIOT!": "series-dracu-riot-logo",
  "그대가 주인이고 집사가 나": "series-kimi-ga-aruji",
  "누키게 같은 섬에 살고 있는 빈유(나)는 어떻게 하면 되나요?": "series-nukitashi",
  "대도서관의 양치기": "series-daitoshokan",
  "샤를로트": "series-charlotte-anime",
  "드림 헌터 렘": "series-dream-hunter-rem",
  "소녀 요괴 자쿠로": "series-zakuro",
  "오보로 무라마사": "series-muramasa-demon-blade",
  "용왕이 하는 일!": "series-ryuou-no-oshigoto",
  "윤회의 라그랑제": "series-lagrange-rin-ne",
  "9-nine-": "series-9-nine",
  "백성녀와 흑목사": "series-shiro-seijo",
  "우에노 선배는 서툴러": "series-ueno-san",
  "쿄소기가": "series-kyousougiga",
  "화이트 앨범 2": "series-white-album-2",
  "데스티니 차일드": "series-destiny-child",
  "마도조사": "series-mo-dao-zu-shi",
  "천연*만화": "series-senren",
  "스트로베리 패닉!": "series-strawberry-panic",
  "엑스 블레이즈": "series-xblaze",
  "천연만화": "series-senren",
  "킴 파서블": "series-kim-possible",
  "Haydee": "series-haydee",
  "Yes! 프리큐어 5 GoGo!": "series-yes-precure-5-logo",
  "사쿠라의 각": "series-sakura-no-toki",
  "유유시키": "series-yuyushiki",
  "카페짱과 브레이크 타임": "series-cafe-chan-break-time",
  "크레이지 라쿤": "series-crazy-raccoon-logo",
  "고서점가의 하시히메": "series-hashihime",
  "86 -에이티식스-": "series-86",
  "A채널": "series-a-channel",
  "GJ부": "series-gj-club",
  "Wii 피트": "series-wii-fit-logo",
  "그녀도 여친": "series-kanojo-mo-kanojo",
  "기동전사 Gundam GQuuuuuuX": "series-gundam-gquuuuuux",
  "기동전사 건담 지쿠악스": "series-gundam-gquuuuuux",
  "내 최애는 악역 영애": "series-villainess",
  "노을빛으로 물드는 언덕": "series-akaneiro-ni-somaru-saka",
  "누아르": "series-noir",
  "디트로이트: 비컴 휴먼": "series-detroit",
  "럼블 로즈": "series-rumble-roses",
  "록맨 에그제": "series-megaman-battle-network",
  "마법진 구루구루": "series-magical-circle-guru-guru",
  "무민": "series-moomins",
  "슈퍼 커브": "series-honda-super-cub",
  "시그널리스": "series-signalis",
  "시저 세븐": "series-scissor-seven",
  "신 광신화 파르테나의 거울": "series-kid-icarus-uprising",
  "어 서머스 엔드: 홍콩 1986": "series-a-summer-s-end-hong-kong-1986-logo",
  "우사비치": "series-usavich",
  "워저드": "series-red-earth",
  "원샷": "series-one-shot",
  "유희왕 VRAINS": "series-yu-gi-oh-vrains",
  "카드파이트!! 뱅가드": "series-cardfight-vanguard",
  "콜 오브 듀티: 모던 워페어 2": "series-call-of-duty-modern-warfare-2",
  "크리미널 걸즈": "series-criminal-girls",
  "팰월드": "series-palworld-logo",
  "소울 해커즈": "series-soul-hackers-2",
  "메모리즈 오프": "series-memories-off",
  "오토메*도메인": "series-otome-domain",
  "철완 아톰": "series-astro-boy",
  "언더테일·델타룬": "series-undertale",
  "A3!": "series-a3",
  "B-PROJECT": "series-b-project",
  "FRAGILE ~안녕 달의 폐허~": "series-fragile",
  "GOSICK -고식-": "series-gosick-logo",
  "OFF": "series-off",
  "걸리 에어포스": "series-girly-air-force",
  "고스트와 몰리 맥기": "series-the-ghost-and-molly-mcgee",
  "골든보이": "series-golden-boy",
  "곰 곰 곰 베어": "series-kuma-kuma-kuma-bear",
  "그래플러 바키": "series-baki-the-grappler",
  "극락가": "series-gokurakugai",
  "기기괴계": "series-pocky-rocky",
  "노 모어 히어로즈": "series-no-more-heroes",
  "노린": "series-no-rin",
  "농민 관련 스킬만 올렸는데 어째서인지 강해졌다.": "series-i-ve-somehow-gotten-stronger-when-i-improved-my-farm-related",
  "더 시타델": "series-the-citadel",
  "더 위쳐": "series-the-witcher-logo",
  "데멘토": "series-haunting-ground",
  "드래곤볼 슈퍼": "series-dragon-ball-super",
  "드루아가의 탑": "series-the-tower-of-druaga",
  "디스패치": "series-dispatch",
  "디아볼릭 러버즈": "series-diabolik-lovers",
  "디지몬 테이머즈": "series-digimon-tamers",
  "라스트 피리어드": "series-last-period",
  "라이벌 스쿨": "series-rival-schools-united-by-fate",
  "러브 라이브! 니지가사키 학원 스쿨 아이돌 동호회": "series-love-live-nijigasaki-high-school-idol-club",
  "마도정병의 슬레이브": "series-mato-seihei-no-slave",
  "마브러브 얼터너티브 토탈 이클립스": "series-muv-luv-logo",
  "매드 파더": "series-mad-father",
  "무동건곤": "series-wu-dong-qian-kun",
  "바이오하자드 6": "series-resident-evil-6",
  "배틀 스피리츠": "series-battle-spirits",
  "보이는 여고생": "series-mieruko-chan",
  "봄버맨": "series-bomberman",
  "부기팝": "series-boogiepop",
  "부스타펠로우즈": "series-bustafellows",
  "뷰티풀 조": "series-viewtiful-joe",
  "브레이브 펜서 무사시": "series-brave-fencer-musashi",
  "블랙 불릿": "series-black-bullet",
  "블루 리볼버": "series-blue-revolver",
  "뻐꾸기 커플": "series-a-couple-of-cuckoos",
  "사이버보츠": "series-cyberbots-fullmetal-madness",
  "사이키 쿠스오의 재난": "series-the-disastrous-life-of-saiki-k",
  "선검기협전 7": "series-the-legend-of-sword-and-fairy-7",
  "소닉 더 헤지혹": "series-sonic-the-hedgehog",
  "슈가슈가 룬": "series-sugar-sugar-rune",
  "슈퍼 단간론파 어나더 2": "series-super-danganronpa-another-2",
  "슈퍼 마리오 갤럭시": "series-super-mario-galaxy",
  "걸프렌드 베타": "series-girl-friend-beta",
  "아마카노": "series-amakano",
  "란스 시리즈": "series-rance-logo",
  "장갑악귀 무라마사": "series-soukou-akki-muramasa",
  "왈큐레 로만체": "series-walkure-romanze",
  "카페 스텔라와 사신의 나비": "series-cafe-stella",
  "라임라이트 레모네이드 잼": "series-lime-light-lemonade-jam",
  "아이츄": "series-i-chu",
  "우리들에게 날개는 없다": "series-we-without-wings",
  "하미다시 크리에이티브": "series-hamidashi-creative",
  "학전도시 애스터리스크": "series-asterisk-war",
  "#컴파스": "series-compass-video-game",
  "갤건": "series-galgun",
  "바키": "series-baki-the-grappler-logo",
  "멋진 이 세계": "series-the-world-ends-with-you",
  "디지몬 세이버즈": "series-digimon-data-squad",
  "슈타인즈 게이트 제로": "series-steins-gate-0",
  "스왑노트": "series-swapnote",
  "스타 오션: 더 세컨드 스토리": "series-star-ocean-the-second-story",
  "아이돌마스터 신데렐라 걸즈": "series-the-idolmaster-cinderella-girls",
  "아이카츠 프렌즈!": "series-aikatsu-friends",
  "앙상블 걸즈": "series-ensemble-girls",
  "언더 더 문": "series-under-the-moon",
  "에이리언": "series-alien",
  "열차전대 토큐저": "series-ressha-sentai-toqger",
  "옥토패스 트래블러 II": "series-octopath-traveler-ii",
  "워해머 40k": "series-warhammer-40-000-logo",
  "원룸, 햇볕 보통, 천사 딸림.": "series-studio-apartment-good-lighting-angel-included",
  "유어 다이어리": "series-your-diary",
  "유희왕 SEVENS": "series-yu-gi-oh-sevens",
  "제멋대로 하이스펙": "series-wagamama-high-spec",
  "젤다의 전설 브레스 오브 더 와일드": "series-the-legend-of-zelda-breath-of-the-wild",
  "젤다의 전설 시간의 오카리나": "series-the-legend-of-zelda-ocarina-of-time",
  "조커": "series-joker",
  "조커 게임": "series-joker-game",
  "축복의 캄파넬라": "series-shukufuku-no-campanella",
  "크래시 밴디쿳": "series-crash-bandicoot-logo",
  "크래시 피버": "series-crash-fever",
  "크런치롤": "series-crunchyroll",
  "테일즈 오브 판타지아": "series-tales-of-phantasia",
  "파리피 공명": "series-ya-boy-kongming",
  "판타지 라이프": "series-fantasy-life",
  "퍼비": "series-furby",
  "포켓몬 포코피아": "series-pok-mon-pokopia",
  "포피 더 퍼포머": "series-popee-the-performer",
  "폴아웃 4": "series-fallout-4",
  "플레이스테이션": "series-playstation",
  "피시아이 플레이보": "series-fisheye-placebo",
  "헬로키티": "series-hello-kitty",
  "에일리언": "series-alien",
  "파티피플 공명": "series-ya-boy-kongming",
  "86 에이티식스": "series-86",
  "내 최애는 악역 영애.": "series-villainess",
  "슈가슈가룬": "series-sugar-sugar-rune",
  "스페이스 채널 5": "series-space-channel-5",
  "어나더": "series-another",
  "페르소나 5 더 로열": "series-persona-5",
  "프리즈마☆이리야": "series-fate-kaleid-liner-prisma-illya",
  "새여동생 마왕의 계약자": "series-testament-of-sister-new-devil",
  "경계의 저편": "series-beyond-the-boundary",
  "마요치키!": "series-mayo-chiki",
  "에버17": "series-ever17",
  "마왕학원의 부적합자": "series-the-misfit-of-demon-king-academy",
  "여동생만 있으면 돼": "series-imouto-sae-ireba-ii",
  "하트 커넥트": "series-kokoro-connect",
  "내 여자친구와 소꿉친구가 완전 수라장": "series-oreshura",
  "이능배틀은 일상계 속에서": "series-inou-battle",
  "정령사의 검무": "series-seirei-tsukai-no-blade-dance",
  "샤이닝 스타": "series-shining-star",
  "가난뱅이 신이!": "series-binbougami-ga",
  "가면라이더 W": "series-kamen-rider-w",
  "그리드맨": "series-gridman",
  "꿈을 먹는 메리": "series-yumekui-merry",
  "나이츠": "series-nights",
  "남코": "series-namco",
  "더 보이즈": "series-the-boys",
  "도코데모 잇쇼": "series-doko-demo-issyo",
  "돼지의 간은 가열해라": "series-butareba",
  "디플로": "series-diplo",
  "라피스 리라이츠": "series-lapis-relights",
  "럼블피쉬": "series-the-rumble-fish",
  "마계촌": "series-makaimura",
  "미쉐린": "series-michelin",
  "미스키": "series-misskey",
  "바텐 카이토스": "series-baten-kaitos",
  "별의 커비 스타 얼라이즈": "series-kirby-star-allies",
  "보보보보 보보보보": "series-bobobo-bo-bo-bobo-logo",
  "블레이드 & 소울": "series-blade-and-soul",
  "비엔에이": "series-bna-logo",
  "산엑스": "series-san-x",
  "섀도우 하츠": "series-shadow-hearts",
  "성녀의 마력은 만능입니다": "series-seijo-no-maryoku",
  "쇼벨 나이트": "series-shovel-knight-logo",
  "그록": "series-grok",
  "nbc": "series-nbc",
  "델토라 퀘스트": "series-deltora-quest",
  "슈타인즈 게이트 0": "series-steins-gate-0",
  "천총사": "series-senjuushi",
  "smite": "series-smite",
  "미스트 트레인 걸즈": "series-mist-train-girls",
  "소환용사와 F계 남자친구": "series-f-kare",
  "브롤스타즈": "series-brawl-stars",
  "yggdra union": "series-yggdra-union",
  "그림라이트": "series-grimlight",
  "growlanser": "series-growlanser",
  "slay the princess": "series-slay-the-princess",
  "테크노로이드": "series-technoroid",
  "소드 오브 콘발라리아": "series-sword-of-convallaria",
  "라테일": "series-latale",
  "rain world": "series-rain-world",
  "barbie": "series-barbie-logo",
  "crymachina": "series-crymachina",
  "ender magnolia": "series-ender-magnolia",
  "isekai nonbiri nouka": "series-isekai-nonbiri-nouka",
  "kinnikuman": "series-kinnikuman-logo",
  "legend of korra": "series-legend-of-korra",
  "nine sols": "series-nine-sols",
  "wizardry": "series-wizardry",
  "슈퍼 마리오 RPG": "series-super-mario-rpg",
  "칼리굴라": "series-caligula",
  "girls' generation": "series-girls-generation",
  "8eyes": "series-8eyes",
  "age of empires ii": "series-age-of-empires-ii",
  "beyblade": "series-beyblade-logo",
  "bomberman": "series-bomberman-logo",
  "clair obscur: expedition 33": "series-clair-obscur-expedition-33",
  "damn reincarnation": "series-damn-reincarnation",
  "eternal senia": "series-eternal-senia",
  "for honor": "series-for-honor",
  "go! princess precure": "series-go-princess-precure",
  "gregory horror show": "series-gregory-horror-show",
  "mobile legends": "series-mobile-legends",
  "phantom siita": "series-phantom-siita",
  "roblox": "series-roblox",
  "south park": "series-south-park-logo",
  "비스트 테이머": "series-beast-tamer",
  "신카리온": "series-shinkansen-henkei-robo-shinkalion",
  "콜 오브 듀티: 모바일": "series-call-of-duty-mobile",
  "castle crashers": "series-castle-crashers",
  "fields of mistria": "series-fields-of-mistria",
  "inscryption": "series-inscryption",
  "kage no jitsuryokusha ni naritakute!": "series-kage-no-jitsuryokusha-ni-naritakute",
  "lethal company": "series-lethal-company",
  "rimworld": "series-rimworld",
  "total drama": "series-total-drama",
  "냥코 데이즈": "series-nyanko-days",
  "마시로이로심포니": "series-mashiroiro-symphony",
  "서큐버스 프리즌": "series-succubus-prison",
  "전장의 발키리아": "series-valkyria-chronicles-logo",
  "backyardigans": "series-backyardigans",
  "baldi's basics": "series-baldi-s-basics",
  "carole & tuesday": "series-carole-tuesday",
  "counter-strike": "series-counter-strike",
  "critical role": "series-critical-role",
  "dynazenon": "series-dynazenon",
  "fatal fury": "series-fatal-fury-logo",
  "fossil fighters": "series-fossil-fighters",
  "luck & logic": "series-luck-logic",
  "mass effect": "series-mass-effect-logo",
  "mayoiga": "series-mayoiga",
  "ni no kuni": "series-ni-no-kuni",
  "ninnindays": "series-ninnindays",
  "nmixx": "series-nmixx",
  "nyakori's rabbit doll": "series-nyakori-s-rabbit-doll",
  "paw patrol": "series-paw-patrol",
  "sakura succubus": "series-sakura-succubus",
  "skyrim": "series-the-elder-scrolls-v-skyrim-logo",
  "threefold recital": "series-threefold-recital",
  "what in hell is bad": "series-what-in-hell-is-bad",
  "yaiba": "series-yaiba-samurai-legend",
  "버블보블": "series-bubble-bobble",
  "슈퍼내추럴": "series-supernatural",
  "활격 도검난무": "series-touken-ranbu-logo",
  "lkyt.": "series-lkyt",
  "오시로 프로젝트": "series-oshiro-project",
  "AFK 아레나": "series-afk",
  "드래곤빌리지": "series-dragon-village",
  "benghuai xueyuan": "series-honkai-gakuen-logo",
  "사커스피리츠": "series-soccer-spirits",
  "푸드 판타지": "series-food-fantasy",
  "크루세이드 정벌기": "series-shinkai-no-valkyrie",
  "force of will": "series-force-of-will",
  "sid story": "series-sid-story",
  "terra battle": "series-terra-battle",
  "황야의 코토부키 비행대": "series-kouya-no-kotobuki-hikoutai",
  "rail romanesque": "series-rail-romanesque",
  "샤이닝 포스": "series-shining-force",
  "d.gray-man": "series-d-gray-man",
  "animator vs. animation": "series-animator-vs-animation",
  "kamihime project": "series-kamihime-project",
  "진심으로 날 사랑해라!": "series-majikoi",
  "마법소녀 프리큐어!": "series-maho-girls-precure",
  "seven knights": "series-seven-knights",
  "legendz": "series-legendz",
  "million arthur": "series-million-arthur-logo",
  "공주님 고문의 시간입니다": "series-tis-time-for-torture-princess",
  "신부 이야기": "series-a-bride-s-story",
  "전파녀와 청춘남": "series-ground-control-to-psychoelectric-girl",
  "프린세스 메이커 2": "series-princess-maker-2",
  "slayers": "series-slayers",
  "arena of valor": "series-arena-of-valor",
  "aura kingdom": "series-aura-kingdom",
  "ayakashi rumble!": "series-ayakashi-rumble",
  "chain chronicle": "series-chain-chronicle",
  "fairilu": "series-fairilu",
  "freaked fleapit": "series-freaked-fleapit",
  "garo": "series-garo",
  "heart gear": "series-heart-gear",
  "no straight roads": "series-no-straight-roads",
  "nuclear throne": "series-nuclear-throne",
  "onigiri": "series-onigiri",
  "paladins": "series-paladins",
  "pathfinder": "series-pathfinder",
  "pizza tower": "series-pizza-tower-logo",
  "poppy playtime": "series-poppy-playtime-logo",
  "scp": "series-scp",
  "shaman king": "series-shaman-king-logo",
  "them's fightin' herds": "series-them-s-fightin-herds",
  "tree of savior": "series-tree-of-savior",
  "world heroes": "series-world-heroes",
  "써니 보이": "series-sonny-boy",
  "츠리타마": "series-tsuritama",
  "치토세 군은 라무네 병 속에": "series-chitose-is-in-the-ramune-bottle",
  "회복술사의 재시작": "series-redo-of-healer",
  "makemon!": "series-makemon",
  "maximum ride": "series-maximum-ride",
  "world witches series": "series-world-witches-series",
  "rainbow bubblegem": "series-rainbow-bubblegem",
  "D.Gray-man": "series-d-gray-man",
  "peanuts": "series-peanuts",
  "absolum": "series-absolum",
  "are you alice?": "series-are-you-alice",
  "black torch": "series-black-torch",
  "caramella girls": "series-caramella-girls",
  "crush crush": "series-crush-crush",
  "dandy's world": "series-dandy-s-world",
  "deadlock": "series-deadlock",
  "demonsroots": "series-demonsroots",
  "dhmis": "series-dhmis",
  "diablo 3": "series-diablo-3",
  "divine gate": "series-divine-gate",
  "dr. mario": "series-dr-mario",
  "dragon knight": "series-dragon-knight",
  "fitness boxing": "series-fitness-boxing",
  "gaogaigar": "series-gaogaigar",
  "ginga nagareboshi gin": "series-ginga-nagareboshi-gin",
  "harvestella": "series-harvestella",
  "heybot!": "series-heybot",
  "koori zokusei danshi": "series-koori-zokusei-danshi",
  "kyoukai senki": "series-kyoukai-senki",
  "lady jewelpet": "series-lady-jewelpet",
  "lost ark": "series-lost-ark",
  "negligee": "series-negligee",
  "nioh": "series-nioh",
  "outer wilds": "series-outer-wilds",
  "romancing saga 3": "series-romancing-saga-3",
  "sugar sugar rune": "series-sugar-sugar-rune-logo",
  "the hobbit": "series-the-hobbit",
  "waku waku 7": "series-waku-waku-7",
  "wjsn": "series-wjsn",
  "world of horror": "series-world-of-horror",
  "마카이신 트리리언": "series-makai-shin-trillion",
  "매드니스 컴뱃": "series-madness-combat",
  "뮤클드리미": "series-mewkledreamy",
  "스타 드라이버": "series-star-driver",
  "올 세인츠 스트리트": "series-all-saints-street",
  "차지맨 켄!": "series-chargeman-ken",
  "편리한 사이토 씨": "series-benriya-saitou-san",
  "프랙탈": "series-fractal",
  "the last story": "series-the-last-story",
  "발키리 드라이브 머메이드": "series-valkyrie-drive-mermaid",
  "은하철도 999": "series-galaxy-express-999",
  "치트 약사의 슬로 라이프 ~이세계에 만들자 드러그 스토어~": "series-drugstore-in-another-world",
  "futari wa precure": "series-pretty-cure",
  "해피니스 차지 프리큐어!": "series-happinesscharge-precure",
  "armored core 6": "series-armored-core",
  "demon's souls": "series-demon-s-souls",
  "gabriel dropout": "series-gabriel-dropout",
  "adventures of sonic the hedgehog": "series-adventures-of-sonic-the-hedgehog",
  "battletech": "series-battletech",
  "boktai": "series-boktai",
  "brawlhalla": "series-brawlhalla",
  "chuggington": "series-chuggington",
  "dofus": "series-dofus",
  "donbrothers": "series-donbrothers",
  "donkey kong": "series-donkey-kong-logo",
  "finding nemo": "series-finding-nemo",
  "game grumps": "series-game-grumps",
  "loona": "series-loona",
  "mcu": "series-marvel-cinematic-universe-logo",
  "neverness to everness": "series-neverness-to-everness-logo",
  "onimusha": "series-onimusha",
  "spongebob squarepants": "series-spongebob-squarepants-logo",
  "starbound": "series-starbound",
  "xabungle": "series-xabungle",
  "winx club": "series-winx-club",
  "아일릿": "series-illit",
  "크레이지 원스": "series-the-crazy-ones",
  "fallout": "series-fallout-logo",
  "fallout new vegas": "series-fallout-new-vegas",
  "fire punch": "series-fire-punch",
  "flying witch": "series-flying-witch",
  "ftl": "series-ftl",
  "gasaraki": "series-gasaraki",
  "girls bravo": "series-girls-bravo",
  "gitaroo man": "series-gitaroo-man",
  "golden boy": "series-golden-boy-logo",
  "gta v": "series-gta-v",
  "hatsuyuki sakura": "series-hatsuyuki-sakura",
  "helldivers": "series-helldivers",
  "ice age": "series-ice-age",
  "infinity train": "series-infinity-train",
  "isekai shikkaku": "series-isekai-shikkaku",
  "ishtaria": "series-ishtaria",
  "jump king": "series-jump-king",
  "kaiba": "series-kaiba",
  "cris tales": "series-cris-tales",
  "cross edge": "series-cross-edge",
  "darksiders": "series-darksiders",
  "deep rock galactic": "series-deep-rock-galactic",
  "disventure camp": "series-disventure-camp",
  "dlsite": "series-dlsite",
  "kemo coliseum": "series-kemo-coliseum",
  "kizuna ai": "series-kizuna-ai",
  "last of us": "series-last-of-us",
  "last remnant": "series-last-remnant",
  "legacy of kain": "series-legacy-of-kain",
  "lore olympus": "series-lore-olympus",
  "luna sanctus": "series-luna-sanctus",
  "m&m's": "series-m-m-s",
  "majin bone": "series-majin-bone",
  "mangaka": "series-mangaka",
  "mars red": "series-mars-red",
  "meiji tokyo renka": "series-meiji-tokyo-renka",
  "monster prom": "series-monster-prom",
  "monty python": "series-monty-python",
  "mugen souls": "series-mugen-souls",
  "munou na nana": "series-munou-na-nana",
  "my time at sandrock": "series-my-time-at-sandrock",
  "nanairo reincarnation": "series-nanairo-reincarnation",
  "niconico": "series-niconico",
  "no i'm not a human": "series-no-i-m-not-a-human",
  "one step from eden": "series-one-step-from-eden",
  "only sense online": "series-only-sense-online",
  "pause": "series-pose",
  "payday": "series-payday",
  "peripeteia": "series-peripeteia",
  "prison princess": "series-prison-princess",
  "project wingman": "series-project-wingman",
  "pumpkin scissors": "series-pumpkin-scissors",
  "punch punch forever!": "series-punch-punch-forever",
  "rebuild world": "series-rebuild-world",
  "reincarnation no kaben": "series-reincarnation-no-kaben",
  "river city girls": "series-river-city-girls",
  "sakura cupid": "series-sakura-cupid",
  "sakura dungeon": "series-sakura-dungeon",
  "sakura fantasy": "series-sakura-fantasy",
  "samurai 7": "series-samurai-7",
  "seabed": "series-seabed",
  "sekiro": "series-sekiro",
  "seraphim slum": "series-seraphim-slum",
  "sexy mystic survivors": "series-sexy-mystic-survivors",
  "shuten order": "series-shuten-order",
  "snipperclips": "series-snipperclips",
  "sr pelo": "series-sr-pelo",
  "technictix": "series-technictix",
  "teen titans": "series-teen-titans",
  "tevi": "series-tevi",
  "the ninja warriors": "series-the-ninja-warriors",
  "trese": "series-trese",
  "unordinary": "series-unordinary",
  "valkyrie connect": "series-valkyrie-connect",
  "viewtiful joe": "series-viewtiful-joe-logo",
  "waifu fighter": "series-waifu-fighter",
  "wandersong": "series-wandersong",
  "witcher": "series-witcher",
  "world's end club": "series-world-s-end-club",
  "youjo senki": "series-youjo-senki-logo",
  "zeroranger": "series-zeroranger",
  "zootopia": "series-zootopia-logo",
  "걸프렌드 (카리)": "series-kari",
  "그대들은 어떻게 살 것인가": "series-the-boy-and-the-heron",
  "사야의 노래": "series-saya-no-uta-the-song-of-saya",
  "스쿨걸 스트라이커즈": "series-schoolgirl-strikers",
  "아웃로 스타": "series-outlaw-star",
  "아이돌마스터 샤이니 컬러즈": "series-the-idolmaster-shiny-colors",
  "아이디:인베이디드": "series-id-invaded",
  "약캐 토모자키 군": "series-bottom-tier-character-tomozaki",
  "유비트": "series-jubeat",
  "크리피파스타": "series-creepypasta",
  "팬텀 로즈": "series-phantom-rose",
  "픽시브": "series-pixiv",
  "헨젤과 그레텔": "series-hansel-and-gretel",
  "bastard!!": "series-bastard",
  "batman": "series-batman-logo",
  "butterfly soup": "series-butterfly-soup",
  "card-en-ciel": "series-card-en-ciel",
  "charlotte": "series-charlotte",
  "clock tower": "series-clock-tower",
  "american dad": "series-american-dad",
  "atlyss": "series-atlyss",
  "back to the future": "series-back-to-the-future-logo",
  "battlerite": "series-battlerite",
  "battletoads": "series-battletoads",
  "caillou": "series-caillou",
  "clash royale": "series-clash-royale",
  "clockwork planet": "series-clockwork-planet",
  "club penguin": "series-club-penguin",
  "condorito": "series-condorito",
  "dora the explorer": "series-dora-the-explorer",
  "double dragon": "series-double-dragon",
  "eve online": "series-eve-online",
  "friends": "series-friends",
  "gravity falls": "series-gravity-falls-logo",
  "guild wars": "series-guild-wars",
  "initial d": "series-initial-d-logo",
  "itzy": "series-itzy",
  "kartrider": "series-kartrider",
  "king-ohger": "series-king-ohger",
  "l'arc~en~ciel": "series-l-arc-en-ciel",
  "megas xlr": "series-megas-xlr",
  "momodora": "series-momodora",
  "newgrounds": "series-newgrounds",
  "nukitashi": "series-nukitashi-logo",
  "oddworld": "series-oddworld",
  "panzer dragoon": "series-panzer-dragoon",
  "professor layton": "series-professor-layton-logo",
  "rugrats": "series-rugrats",
  "scribblenauts": "series-scribblenauts",
  "snapchat": "series-snapchat",
  "spyro": "series-spyro",
  "stranger things": "series-stranger-things",
  "subnautica": "series-subnautica",
  "super monkey ball": "series-super-monkey-ball",
  "super wings": "series-super-wings",
  "superjail": "series-superjail",
  "zenkaiger": "series-zenkaiger",
  "덱스터의 실험실": "series-dexter-s-laboratory",
  "듄": "series-dune",
  "비스트 워즈": "series-beast-wars-transformers",
  "스타워즈 반란군": "series-star-wars-rebels",
  "시간의 수레바퀴": "series-the-wheel-of-time",
  "앰피비아": "series-amphibia-logo",
  "앱솔루트 듀오": "series-absolute-duo",
  "헤비 오브젝트": "series-heavy-object",
  "gamers!": "series-gamers",
  "jak and daxter": "series-jak-and-daxter",
  "lazytown": "series-lazytown",
  "mad max": "series-mad-max",
  "malice mizer": "series-malice-mizer",
  "spongebob": "series-spongebob",
  "star trek": "series-star-trek",
  "tamagotchi": "series-tamagotchi",
  "zorro": "series-zorro",
  "아메리칸 대드": "series-american-dad-kr",
  "파워레인저": "series-power-rangers"

};
function folderTileHtml(f) {
  var key = SERIES_LOGO[f.name] || f.thumbKey || (f.thumbTile ? displayThumb(f.thumbTile) : '');
  var body = key
    ? '<span class="tile-media"><img class="tile-thumb" src="' + thumbUrl(key, 400) + '" alt="" loading="lazy" decoding="async" fetchpriority="low" onerror="tileThumbError(this)"></span>' +
      '<span class="tile-name">' + esc(f.name) + '</span>'
    : '<span class="tile-media"><span class="tile-noimg">' +
      '<span class="tile-cho">' + esc(firstChoseong(f.name)) + '</span>' +
      '<span class="tile-title">' + esc(f.name) + '</span></span></span>';
  return '<article class="tile folder-tile"><div class="tile-lid"></div>' +
    '<button type="button" class="tile-body" data-folder="' + esc(f.name) + '" aria-label="' + esc(f.name) + ' 폴더 열기">' +
    body + '<span class="folder-count">' + f.count + '명</span></button></article>';
}
function renderFolderBar() {
  var bar = $('folderBar');
  if (!bar) return;
  if (state.activeTabId !== 18) { bar.classList.add('hidden'); bar.innerHTML = ''; return; }
  bar.classList.remove('hidden');
  var q = state.query.trim();
  var html = '';
  if (q) {
    html = '<span class="folder-bar-title">전체 캐릭터에서 검색 중</span>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-folder-nav="folders">← 시리즈 폴더</button>';
  } else if (state.charFolder === null) {
    html = '<span class="folder-bar-title">시리즈 폴더</span>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-folder-nav="__all__">전체보기</button>';
  } else {
    html = '<button type="button" class="btn btn-ghost btn-sm" data-folder-nav="folders">← 시리즈 폴더</button>' +
      '<span class="folder-bar-title">' + esc(state.charFolder === '__all__' ? '전체 캐릭터' : state.charFolder) + '</span>' +
      (state.charFolder !== '__all__'
        ? '<button type="button" class="btn btn-ghost btn-sm" data-folder-nav="__all__">전체보기</button>' : '');
  }
  bar.innerHTML = html;
  bar.querySelectorAll('[data-folder-nav]').forEach(function (b) {
    b.addEventListener('click', function () {
      var nav = b.getAttribute('data-folder-nav');
      if (nav === 'folders' && state.query) { state.query = ''; $('tabSearch').value = ''; state._charSearchSeq++; }
      openCharFolder(nav === 'folders' ? null : nav);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}
function renderGrid() {
  renderFolderBar();
  var grid = $('tileGrid');
  // 캐릭터 탭: 검색이면 검색 샤드를, 폴더면 그 시리즈만 지연 로딩한다
  if (state.activeTabId === 18 && state.query.trim()) {
    if (state._charSearchQuery !== state.query.trim()) runCharTabSearch(state.query.trim());
  } else if (state.activeTabId === 18 && state.charFolder && state.charFolder !== '__all__') {
    if (!state._charFolderLoading && state._charTilesFolder !== state.charFolder) {
      loadCharFolder(state.charFolder);
    }
  } else if (state.activeTabId === 18 && state.charFolder === '__all__') {
    if (!state._charAll) loadCharAllNext();
  }
  // 캐릭터 탭 폴더 목록: 검색 중이 아니고 폴더를 안 골랐으면 시리즈 폴더부터
  if (inCharFolderMode() && state.charFolder === null) {
    var folders;
    if (state.charIndex) {
      folders = state.charIndex.folders.map(function (e) {
        return { name: e[0], count: e[1], thumbKey: e[4] || '' };
      });
    } else {
      loadCharIndex().then(function () { if (state.activeTabId === 18) { renderChips(); renderGrid(); } });
      folders = state._charLegacy ? charFolders(currentTiles()) : [];
    }
    var fshow = folders.slice(0, state.shown);
    grid.innerHTML = fshow.map(folderTileHtml).join('');
    grid.querySelectorAll('[data-folder]').forEach(function (b) {
      b.addEventListener('click', function () {
        openCharFolder(b.getAttribute('data-folder'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    var fremain = folders.length - state.shown;
    $('tabMoreBtn').style.display = fremain > 0 ? '' : 'none';
    $('tabMoreBtn').textContent = fremain > 0 ? ('더 보기 · 폴더 ' + fremain + '개 남음') : '더 보기';
    $('emptyState').classList.toggle('hidden', folders.length > 0);
    if (!folders.length) $('emptyState').textContent = '빈 칸';
    var ftab = tabById(state.activeTabId);
    $('statusLine').textContent = ftab
      ? ftab.name + ' · 총 ' + tileCountOf(ftab).toLocaleString('ko-KR') + '개 · 시리즈 폴더 ' + folders.length.toLocaleString('ko-KR') + '개 · 표시 ' + fshow.length + '개' +
        (folders.length ? '' : ' · 폴더 목록 받는 중…')
      : '';
    return;
  }
  var list = filteredTiles();
  var show = list.slice(0, state.shown);
  grid.innerHTML = show.map(function (t) { return tileHtml(t); }).join('');
  var shownById = {};
  show.forEach(function (t) { shownById[t.tabId + ':' + t.id] = t; });
  wireTiles(grid, function (tabId, id) { return shownById[tabId + ':' + id] || findTile(tabId, id); });
  var remain = list.length - state.shown;
  var charAllMore = state.activeTabId === 18 && state.charFolder === '__all__' && !state.query.trim() &&
    state.charIndex && state._charAll && state._charAll.nextShard < (state.charIndex.searchShards || 64);
  $('tabMoreBtn').style.display = (remain > 0 || charAllMore) ? '' : 'none';
  $('tabMoreBtn').textContent = remain > 0 ? ('더 보기 · ' + remain + '개 남음') : '더 보기';
  var tab = tabById(state.activeTabId);
  var empty = $('emptyState');
  var hasFilter = state.query || state.grpFilter || state.seriesFilter ||
    (state.activeTabId === 18 && state.charFolder && state.charFolder !== '__all__') ||
    (state.activeTabId === MIRROR_TAB_ID && state.outfitSub !== 'all');
  if (list.length === 0) {
    if (!tab) empty.textContent = '텅 빈 금고 — 탭을 추가해서 첫 타일을 넣어보세요.';
    else if (tab.id === 18 && (state._charSearchProgress || state._charFolderLoading || !state.charIndex)) empty.textContent = '받는 중…';
    else if (hasFilter) empty.textContent = '검색 결과 없음';
    else empty.textContent = '빈 칸';
    empty.classList.remove('hidden');
  } else empty.classList.add('hidden');
  var mirrorNote = '';
  if (tab && tab.id === MIRROR_TAB_ID && state.trunkTiles && state.trunkTiles.length) {
    if (state.mirrorSource === 'cache') mirrorNote = ' · 미러 저장본 ' + mirrorCacheAgeText(state.mirrorCacheAt);
    else if (state.mirrorSource === 'stale') mirrorNote = ' · 미러 저장본 ' + mirrorCacheAgeText(state.mirrorCacheAt) + ' (최신본 받는 중)';
    else if (state.mirrorSource === 'live') mirrorNote = ' · 미러 실시간';
  }
  var totalText = tab ? tileCountOf(tab).toLocaleString('ko-KR') : '0';
  var charNote = '';
  if (tab && tab.id === 18) {
    if (state.query.trim()) charNote = state._charSearchProgress ? ' · ' + state._charSearchProgress : '';
    else if (state.charFolder === '__all__' && state._charAll) {
      charNote = ' · 전체보기 ' + state._charAll.entries.length.toLocaleString('ko-KR') + '개 받음';
    } else if (state.charFolder) {
      var ce = charEntry(state.charFolder);
      charNote = ' · ' + state.charFolder + ' ' + (ce ? ce[1].toLocaleString('ko-KR') : list.length) + '명' +
        (state._charFolderLoading ? ' · 받는 중…' : '');
    }
  }
  $('statusLine').textContent = tab
    ? tab.name + ' · 총 ' + totalText + '개' +
      (hasFilter ? ' · 검색 결과 ' + list.length + '개' : '') +
      ' · 표시 ' + show.length + '개' + mirrorNote + charNote
    : '';
}

/* ---------- 카테고리(그룹) 이름 변경·순서 변경 ---------- */
/* 그룹 순서는 탭 객체의 groupOrder(배열)에 저장하고 tabs.json에 함께 저장한다.
   (그룹 없음)은 저장된 그룹이 아니라서 이름 변경은 안 되고 순서 이동만 된다.
   의상 탭의 미러 그룹(costume-general)은 트렁크에서 오는 보기 전용이라 이름 변경·이동이 안 된다. */
function groupOrderOf(tabId) {
  if (tabId === 18) return ['캐릭터'];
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
  if (!requireAuth()) return;
  var tab = tabById(tabId);
  if (tab) tab.groupOrder = order.slice();
  saveTabsMeta();
}
function renameGroup(oldName, newName) {
  if (!requireAuth()) return;
  var tabId = state.activeTabId;
  if (!newName || newName === oldName) return;
  if (oldName === '(그룹 없음)') { toast('그룹 없음은 이름을 바꿀 수 없어요'); return; }
  if (oldName === 'costume-general') { toast('트렁크 미러 그룹은 볼트에서 바꿀 수 없어요'); return; }
  if (tabId === 18) { toast('캐릭터 탭 그룹은 시리즈 폴더로 나눠져 있어요'); return; }
  var tiles = state.tiles[tabId] || [];
  var changed = false;
  tiles.forEach(function (t) {
    if ((t.grp || '') === oldName) { t.grp = newName; changed = true; }
  });
  if (!changed) { toast('해당 그룹의 타일이 없어요'); return; }
  var order = groupOrderOf(tabId);
  var idx = order.indexOf(oldName);
  if (idx >= 0) order[idx] = newName;
  var tab = tabById(tabId);
  if (tab) tab.groupOrder = order.slice();
  saveTabTiles(tabId); // 타일 grp + 그룹 순서(tabs 메타)를 한 번에 저장
  renderChips(); renderGrid();
  toast('카테고리 이름을 바꿨어요');
}
function moveGroup(name, dir) {
  if (!requireAuth()) return;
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
  if (state.activeTabId === 18) {
    var total = state.charIndex ? state.charIndex.total : (tabById(18) || {}).tileCount || 0;
    var c18 = document.createElement('button');
    c18.type = 'button'; c18.className = 'chip';
    c18.setAttribute('aria-pressed', 'true');
    c18.innerHTML = '캐릭터 <span class="chip-count">' + total.toLocaleString('ko-KR') + '</span>';
    row.appendChild(c18);
    return;
  }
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
        '<span class="chip-name">' + esc(g === 'costume-general' ? '트렁크 옷장' : g) + '</span> <span class="chip-count">' + counts[g] + '</span>' +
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
    c.innerHTML = esc(g === 'costume-general' ? '트렁크 옷장' : g) + ' <span class="chip-count">' + counts[g] + '</span>';
    c.addEventListener('click', function () {
      state.grpFilter = state.grpFilter === g ? '' : g;
      state.outfitSub = 'all';
      state.shown = PAGE; renderChips(); renderOutfitSubs(); renderGrid();
    });
    row.appendChild(c);
  });
  // 시리즈 칩 — 캐릭터 탭은 폴더 화면이 대신하므로 표시하지 않는다
  if (false) {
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

function renderAll() { renderTabs(); renderChips(); renderOutfitSubs(); renderGrid(); updateHeaderCounts(); updateTabInfo(); }

/* 의상 탭 서브탭 (트렁크와 동일): 전체/유니폼/사복/랜덤존/판타지/기타.
   의상 탭에서만 보이고, 다른 탭에서는 숨긴다. 선택은 세션 전용. */
var OUTFIT_SUBS = [
  ['all', '전체'], ['uniform', '유니폼'], ['casual', '사복'],
  ['random', '랜덤존'], ['fantasy', '판타지'], ['other', '기타']
];
function renderOutfitSubs() {
  var row = $('outfitSubRow');
  if (!row) return;
  if (state.activeTabId !== MIRROR_TAB_ID || (state.grpFilter !== 'costume-general' && state.grpFilter !== '의상')) { row.style.display = 'none'; row.innerHTML = ''; return; }
  row.style.display = '';
  row.innerHTML = '';
  var subs = OUTFIT_SUBS;
  if (state.grpFilter === '의상') {
    var seen = [], counts = {};
    currentTiles().forEach(function (t) { if (t.grp === '의상' && t.sub) { if (!counts[t.sub]) { counts[t.sub] = 0; seen.push(t.sub); } counts[t.sub]++; } });
    subs = [['all', '전체']].concat(seen.map(function (k) { return [k, k + ' ' + counts[k]]; }));
  }
  subs.forEach(function (pair) {
    var key = pair[0], label = pair[1];
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'outfit-sub';
    b.setAttribute('aria-pressed', String(state.outfitSub === key));
    b.textContent = label;
    b.addEventListener('click', function () {
      state.outfitSub = key;
      state.shown = PAGE; renderOutfitSubs(); renderGrid();
    });
    row.appendChild(b);
  });
}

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
  state.charFolder = null; // 캐릭터 탭에 들어오면 시리즈 폴더부터
  state._charAll = null;
  state._charSearchQuery = '';
  state._charSearchSeq++;
  state.outfitSub = 'all'; // 탭을 바꾸면 의상 서브탭을 전체로 초기화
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

/* 탭 추가 (프로토타입의 탭 줄 + 버튼과 동일). 새 탭은 RTDB에 바로 저장된다. */
function addTab(name) {
  if (!requireAuth()) return;
  name = (name || '').trim();
  if (!name) return;
  var maxId = state.tabs.reduce(function (m, t) { return Math.max(m, t.id); }, 0);
  var id = maxId + 1;
  state.tabs.push({ id: id, name: name, tileCount: 0 });
  state.tabOrder.push(id);
  state.tiles[id] = [];
  persistToFirebase([id], []);
  selectTab(id, true);
  toast('탭을 추가했어요');
}

/* 탭 이름 변경 (프로토타입의 탭 정보 행과 동일). 이름은 tabs 메타로 바로 저장된다. */
function renameTab(tabId) {
  if (!requireAuth()) return;
  var tab = tabById(tabId);
  if (!tab) return;
  var name = window.prompt('탭 이름 변경', tab.name);
  if (name == null) return;
  name = name.trim();
  if (!name || name === tab.name) return;
  tab.name = name;
  saveTabsMeta();
  renderAll();
  toast('탭 이름을 바꿨어요');
}

/* 탭별 보기/더보기 전환 (탭 순서 편집 화면에서 탭 옆 버튼으로 바꾼다).
   더보기 소속은 tabs 메타의 more 플래그로 바로 저장된다. */
function toggleTabMore(tabId) {
  if (!requireAuth()) return;
  var tab = tabById(tabId);
  if (!tab) return;
  tab.more = !tab.more;
  saveTabsMeta();
  renderTabs();
  toast('“' + tab.name + '”을(를) ' + (tab.more ? '더보기로 보냈어요' : '보기에 남겼어요'));
}

/* 탭 삭제 (프로토타입의 탭 정보 행과 동일).
   RTDB에서 탭 메타와 타일 노드를 함께 지운다 (청크 탭은 두 청크 모두). */
function deleteTab(tabId) {
  if (!requireAuth()) return;
  var tab = tabById(tabId);
  if (!tab) return;
  var count = tileCountOf(tab);
  if (!confirm('“' + tab.name + '” 탭을 삭제할까요? 타일 ' + count + '개가 함께 사라져요.\n바로 Firebase에 반영됩니다.')) return;
  state.tabs = state.tabs.filter(function (t) { return t.id !== tabId; });
  state.tabOrder = state.tabOrder.filter(function (id) { return id !== tabId; });
  cleanupTabState(tabId);
  persistToFirebase([], [tabId]);
  if (state.activeTabId === tabId) state.activeTabId = state.tabOrder[0] != null ? state.tabOrder[0] : null;
  state.query = ''; state.grpFilter = ''; state.seriesFilter = ''; state.charFolder = null; state.shown = PAGE;
  $('tabSearch').value = '';
  renderAll();
  toast('탭을 삭제했어요');
}

/* ---------- 전체 검색 ---------- */
var globalCache = new Map();
function runGlobalSearch() {
  var q = state.globalQuery.trim();
  if (!q) {
    state._charSearchSeq++;
    $('globalResults').classList.add('hidden');
    $('tabView').classList.remove('hidden');
    return;
  }
  var key = q.toLowerCase();
  if (globalCache.has(key)) {
    state.globalResults = globalCache.get(key);
    state.globalShown = PAGE;
    state._globalProgress = '';
    renderGlobal();
    return;
  }
  var seq = ++state._charSearchSeq;
  var prepared = prepareQuery(q);
  var charTab = tabById(18);
  var charResults = [];
  state._globalProgress = '검색 중…';
  function compute() {
    if (seq !== state._charSearchSeq || state.globalQuery.trim() !== q) return;
    var results = [];
    state.tabs.forEach(function (tab) {
      if (tab.id === 18) return; // 캐릭터는 검색 샤드 결과로 합친다
      var list = (state.tiles[tab.id] || []);
      if (tab.id === MIRROR_TAB_ID) list = list.concat(state.trunkTiles || []);
      list.forEach(function (t) {
        if (tileMatchesPrepared(t, prepared)) results.push({ tile: t, tab: tab, score: scoreTile(t, q, prepared) });
      });
    });
    charResults.forEach(function (t) {
      results.push({ tile: t, tab: charTab, score: scoreTile(t, q, prepared) });
    });
    results.sort(function (a, b) { return b.score - a.score; });
    state.globalResults = results;
    renderGlobal();
    return results;
  }
  state.globalShown = PAGE;
  compute();
  // 큰 탭은 전체 검색을 할 때만 받는다
  var bigTabs = state.tabs.filter(function (t) { return t.id !== 18 && !state.loadedTabs[t.id]; });
  Promise.all(bigTabs.map(function (t) { return loadTabTiles(t.id).catch(function () {}); }))
    .then(function () { compute(); });
  collectCharMatches(q, seq, function (results, done, total) {
    charResults = results;
    state._globalProgress = done < total ? ('캐릭터 검색 중… ' + done + '/' + total) : '';
    compute();
  }).then(function (results) {
    if (seq !== state._charSearchSeq) return;
    charResults = results;
    state._globalProgress = '';
    var finalResults = compute();
    if (finalResults) {
      if (globalCache.size > 20) globalCache.delete(globalCache.keys().next().value);
      globalCache.set(key, finalResults);
    }
  });
}
function renderGlobal() {
  var q = state.globalQuery.trim();
  $('tabView').classList.add('hidden');
  $('globalResults').classList.remove('hidden');
  var loadedCount = state.tabs.filter(function (t) { return state.loadedTabs[t.id]; }).length;
  $('globalTitle').textContent = '전체 검색: “' + q + '” — ' + state.globalResults.length + '개' +
    (state._globalProgress ? ' (' + state._globalProgress + ')' :
      (loadedCount < state.tabs.length - 1 ? ' (아직 ' + loadedCount + '/' + state.tabs.length + '개 탭만 검색됨)' : ''));
  /* 검색 결과는 탭별로 묶어 보여준다 — 탭 순서대로, 탭 안에서는 점수순 유지.
     그룹 머리를 누르면 접었다 폈다 할 수 있고, '더 보기'는 그룹마다
     같은 개수씩 늘린다 (한 탭 결과가 많아도 다른 탭 그룹이 바로 보인다). */
  if (state._globalFoldQuery !== q) { state.globalFolded = {}; state._globalFoldQuery = q; }
  var tabRank = {};
  (state.tabOrder || []).forEach(function (id, i) { tabRank[id] = i; });
  var grouped = state.globalResults.slice().sort(function (a, b) {
    var ra = tabRank[a.tab.id] != null ? tabRank[a.tab.id] : 9999;
    var rb = tabRank[b.tab.id] != null ? tabRank[b.tab.id] : 9999;
    return ra !== rb ? ra - rb : b.score - a.score;
  });
  var groups = [], byTab = {};
  grouped.forEach(function (r) {
    if (!byTab[r.tab.id]) { byTab[r.tab.id] = { tab: r.tab, items: [] }; groups.push(byTab[r.tab.id]); }
    byTab[r.tab.id].items.push(r);
  });
  var html = '', show = [], remain = 0;
  groups.forEach(function (g) {
    var folded = !!state.globalFolded[g.tab.id];
    var shownItems = g.items.slice(0, state.globalShown);
    remain += g.items.length - shownItems.length;
    html += '<section class="global-tab-group' + (folded ? ' folded' : '') + '" data-tab-id="' + g.tab.id + '">' +
      '<h3 class="global-tab-head-wrap"><button type="button" class="global-tab-head" aria-expanded="' + (folded ? 'false' : 'true') + '">' +
      '<span class="global-tab-arrow">' + (folded ? '▸' : '▾') + '</span> ' + esc(g.tab.name) +
      ' <span class="global-tab-count">' + g.items.length + '개' +
      (shownItems.length < g.items.length ? ' 중 ' + shownItems.length + '개 표시' : '') + '</span>' +
      '</button></h3>';
    if (!folded) {
      html += '<div class="tile-grid">' + shownItems.map(function (r) { return tileHtml(r.tile); }).join('') + '</div>';
      show = show.concat(shownItems);
    }
    html += '</section>';
  });
  $('globalGrid').innerHTML = html;
  $('globalGrid').querySelectorAll('.global-tab-head').forEach(function (head) {
    head.addEventListener('click', function () {
      var section = head.closest('.global-tab-group');
      var tabId = Number(section.dataset.tabId);
      var folded = !state.globalFolded[tabId];
      if (folded) state.globalFolded[tabId] = true; else delete state.globalFolded[tabId];
      renderGlobal();
    });
  });
  var gById = {};
  show.forEach(function (r) { gById[r.tile.tabId + ':' + r.tile.id] = r.tile; });
  wireTiles($('globalGrid'), function (tabId, id) { return gById[tabId + ':' + id] || findTile(tabId, id); });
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
  var key = displayThumb(tile);
  if (!imgData && !key) { wrapEl.classList.add('hidden'); return; }
  wrapEl.classList.remove('hidden');
  var url = imgData || thumbUrl(key, 800);
  imgEl.onerror = function () {
    if (imgEl.src.indexOf(IMAGE_BASE + '/vault/') === 0 && !imgEl.dataset.fellBack) { imgEl.dataset.fellBack = '1'; imgEl.src = THUMB_WORKER_BASE + imgEl.src.slice(IMAGE_BASE.length); return; }
    if (imgEl.src.indexOf(THUMB_WORKER_BASE + '/vault/') === 0 && imgEl.dataset.fellBack === '1') { imgEl.dataset.fellBack = '2'; imgEl.src = IMAGE_FALLBACK_BASE + imgEl.src.slice(THUMB_WORKER_BASE.length); return; }
    wrapEl.classList.add('hidden');
  };
  imgEl.classList.remove('hidden');
  imgEl.loading = 'eager';
  try { imgEl.fetchPriority = 'high'; } catch (e) {}
  imgEl.src = url;
  var pre = new Image();
  try { pre.fetchPriority = 'high'; } catch (e) {}
  pre.onload = function () {
    // 보이는 img가 아직 빈 상태면(이전 로딩 실패 등) src를 다시 걸어 재시도한다.
    if (!imgEl.naturalWidth) { imgEl.removeAttribute('src'); imgEl.src = url; }
    imgEl.classList.remove('hidden');
  };
  pre.onerror = function () { /* 본 img의 폴백 체인이 처리한다 */ };
  pre.src = url;
}
/* ---------- 채택 (최애 탭에 넣기) ----------
   타일/상세의 '채택' 버튼 → 최애·단골·장난감 중 골라 최애 탭(19)에
   동기화 링크(linkId/linkTabId ↔ favId)로 복사본을 넣는다.
   이미 채택돼 있으면 그룹 변경·해제할 수 있다. */
var ADOPT_GROUPS = ['최애', '단골', '장난감'];
function adoptLinkOf(tile) {
  var favs19 = state.tiles[19] || [];
  for (var i = 0; i < favs19.length; i++) {
    var f = favs19[i];
    if (tile.favId && f.id === tile.favId) return f;
    if (f.linkId === tile.id && (f.linkTabId || 18) === tile.tabId) return f;
  }
  return null;
}
function adoptBtnLabel(tile) {
  var f = adoptLinkOf(tile);
  return f ? '채택·' + (f.grp || '') : '채택';
}
/* 타일 마크 표시용 — 최애 탭이 아직 안 받아졌어도 favId가 있으면 채택된
   것으로 보인다 (그룹 글자는 최애 탭을 받은 뒤에야 붙는다). */
function adoptMarkOf(tile) {
  var f = adoptLinkOf(tile);
  if (f) return f;
  return tile.favId ? { grp: '' } : null;
}
function refreshAdoptDetail() {
  var t = state.detailTile;
  if (t) $('adoptDetailBtn').textContent = adoptBtnLabel(t);
}
function openAdopt(tile) {
  if (!requireAuth()) return;
  if (!tile || tile.mirror || tile.tabId === 19) return;
  resolveCharTile(tile).then(function (full) {
    return loadTabTiles(19).then(function () {
      state.adoptTile = full;
      var cur = adoptLinkOf(full);
      $('adoptName').textContent = full.name || '';
      $('adoptState').textContent = cur
        ? '지금: ' + (cur.grp || '')
        : '최애 탭 어디에 넣을까요?';
      document.querySelectorAll('[data-adopt-group]').forEach(function (b) {
        b.classList.toggle('on', !!cur && b.dataset.adoptGroup === cur.grp);
      });
      $('adoptReleaseBtn').classList.toggle('hidden', !cur);
      openModal('adoptModal');
    });
  });
}
function persistAdoptSource(tile) {
  if (tile.tabId === 18) {
    return saveTabTiles(18, { tile: tile, prevFolder: tile._charFolder || folderSeriesOf(tile) });
  }
  return persistToFirebase([tile.tabId], []);
}
function applyAdopt(group) {
  var tile = state.adoptTile;
  if (!tile || !requireAuth()) return;
  var favs19 = state.tiles[19] || (state.tiles[19] = []);
  var cur = adoptLinkOf(tile);
  closeModal('adoptModal');
  if (!group) {
    // 해제
    if (!cur) return;
    favs19.splice(favs19.indexOf(cur), 1);
    delete tile.favId;
    persistAdoptSource(tile).then(function () { return persistToFirebase([19], []); }).then(function () {
      renderChips(); renderGrid(); renderTabs(); refreshGlobalIfVisible(); refreshAdoptDetail();
      toast('채택을 해제했어요');
    });
    return;
  }
  if (cur) {
    cur.grp = group;
    tile.favId = cur.id;
    persistAdoptSource(tile).then(function () { return saveTabTiles(19); }).then(function () {
      renderChips(); renderGrid(); renderTabs(); refreshGlobalIfVisible(); refreshAdoptDetail();
      toast('「' + group + '」으로 옮겼어요');
    });
    return;
  }
  var newId = favs19.reduce(function (m, x) { return Math.max(m, x.id || 0); }, 37662) + 1;
  var copy = {
    id: newId, tabId: 19, grp: group, name: tile.name || '',
    prompt: tile.prompt || '', linkId: tile.id, linkTabId: tile.tabId
  };
  ['uc', 'thumb', 'description', 'keyword', 'series', 'postCount'].forEach(function (k) {
    if (tile[k]) copy[k] = tile[k];
  });
  if (Array.isArray(tile.variants) && tile.variants.length) {
    copy.variants = JSON.parse(JSON.stringify(tile.variants));
  }
  tile.favId = newId;
  favs19.push(copy);
  persistAdoptSource(tile).then(function () { return saveTabTiles(19); }).then(function () {
    renderChips(); renderGrid(); renderTabs(); refreshGlobalIfVisible(); refreshAdoptDetail();
    toast('「' + group + '」에 채택했어요');
  });
}
function openDetail(tile) {
  state.detailTile = tile;
  // 미러 타일은 상세에서도 수정·삭제를 안 보여준다 — TRUNK 미러 표시로 이유를 알린다
  $('editTileBtn').style.display = tile.mirror ? 'none' : '';
  $('deleteTileBtn').style.display = tile.mirror ? 'none' : '';
  $('adoptDetailBtn').style.display = (tile.mirror || tile.tabId === 19 || !isSignedIn()) ? 'none' : '';
  $('adoptDetailBtn').textContent = adoptBtnLabel(tile);
  if (!tile.mirror && tile.tabId !== 19) {
    loadTabTiles(19).then(function () {
      if (state.detailTile && state.detailTile.id === tile.id) {
        $('adoptDetailBtn').textContent = adoptBtnLabel(tile);
      }
    }).catch(function () {});
  }
  $('detailMirror').classList.toggle('hidden', !tile.mirror);
  $('detailName').textContent = tile.name || '';
  $('favDetailBtn').textContent = isFav(tile.tabId, tile.id) ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기';
  $('detailGrp').textContent = tile.grp || '—';
  $('detailSeries').textContent = deriveSeries(tile) || tile.series || '—';
  $('detailKeyword').textContent = tile.keyword || '—';
  $('detailDesc').textContent = tile.description || '—';
  $('detailPost').textContent = tile.postCount ? tile.postCount.toLocaleString() + '개' : '—';
  $('detailPrompt').value = activePrompt(tile);
  renderDetailVariants(tile);
  var hasUc = !!(tile.uc && tile.uc.trim());
  $('copyUcBtn').classList.toggle('hidden', !hasUc);
  $('detailUc').classList.toggle('hidden', !hasUc);
  $('detailUcLabel').classList.toggle('hidden', !hasUc);
  $('detailUc').value = tile.uc || '';
  setThumbInto($('detailThumb'), $('detailThumbWrap'), tile);
  preloadVariantThumbs(tile);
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

/* ---------- 편집: 바리에이션 ---------- */
/* 바리에이션 입력 행 하나 — 라벨(버튼 이름) + 프롬프트 + 삭제 버튼.
   썸네일이 붙은 바리에이션은 data-thumb으로 간직한다 (편집해도 안 사라지게).
   썸네일 업로드 UI는 아직 없음 — 합칠 때 붙인 썸네일만 유지한다. */
function variantRowHtml(v) {
  var thumb = (v && v.thumb) ? String(v.thumb) : '';
  return '<div class="var-row"' + (thumb ? ' data-thumb="' + esc(thumb) + '"' : '') + '>' +
    '<input type="text" class="var-label" maxlength="40" placeholder="이름 (예: 핑크색)" value="' + esc(v && v.label || '') + '">' +
    '<textarea class="var-prompt" rows="2" maxlength="1000" placeholder="프롬프트 (예: pink babydoll)">' + esc(v && v.prompt || '') + '</textarea>' +
    (thumb ? '<img class="var-thumb-img" src="' + esc(thumbUrl(thumb, 100)) + '" alt="" title="' + esc(thumb) + '" onerror="tileThumbError(this)">' : '<img class="var-thumb-img hidden" alt="">') +
    '<button type="button" class="btn btn-plate btn-sm var-thumb-btn" title="이 바리에이션 썸네일 등록/교체">' + (thumb ? '썸네일 교체' : '썸네일 등록') + '</button>' +
    '<button type="button" class="btn btn-plate btn-sm var-thumb-del' + (thumb ? '' : ' hidden') + '" title="썸네일만 삭제 (바리에이션은 유지)">썸네일 삭제</button>' +
    '<input type="file" class="var-thumb-file hidden" accept="image/*">' +
    '<button type="button" class="btn btn-plate btn-sm var-del" title="이 바리에이션 지우기">✕</button></div>';
}
function addVariantRow(label, prompt, thumb) {
  var list = $('variantsList');
  if (!list) return;
  var tmp = document.createElement('div');
  tmp.innerHTML = variantRowHtml({ label: label || '', prompt: prompt || '', thumb: thumb || '' });
  var row = tmp.firstChild;
  row.querySelector('.var-del').addEventListener('click', function () { row.remove(); });
  var fileInput = row.querySelector('.var-thumb-file');
  var thumbBtn = row.querySelector('.var-thumb-btn');
  thumbBtn.addEventListener('click', function () { fileInput.click(); });
  var thumbDelBtn = row.querySelector('.var-thumb-del');
  thumbDelBtn.addEventListener('click', function () {
    delete row.dataset.thumb;
    var img = row.querySelector('.var-thumb-img');
    img.removeAttribute('src'); img.title = ''; img.classList.add('hidden');
    thumbBtn.textContent = '썸네일 등록';
    thumbDelBtn.classList.add('hidden');
    toast('썸네일만 지웠어요. 저장하면 반영돼요');
  });
  fileInput.addEventListener('change', function () {
    var file = fileInput.files[0];
    if (!file) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll('.var-row'));
    var vi = rows.indexOf(row);
    var tileId = state.editing && state.editing.id != null ? state.editing.id : 'new-' + Date.now();
    var tabId = state.editing && state.editing.tabId != null ? state.editing.tabId : state.activeTabId;
    var key = 'thumb-' + tabId + '-' + tileId + '-v' + vi + '-m' + Date.now();
    thumbBtn.disabled = true;
    thumbBtn.textContent = '올리는 중…';
    processThumb(file, key).then(function (r) {
      return uploadThumb(r).then(function () { return r; });
    }).then(function (r) {
      row.dataset.thumb = r.key;
      var img = row.querySelector('.var-thumb-img');
      img.src = r.dataUrl;
      img.title = r.key;
      img.classList.remove('hidden');
      thumbBtn.disabled = false;
      thumbBtn.textContent = '썸네일 교체';
      thumbDelBtn.classList.remove('hidden');
      toast('바리에이션 썸네일을 올렸어요. 저장하면 반영돼요');
    }).catch(function (err) {
      thumbBtn.disabled = false;
      thumbBtn.textContent = row.dataset.thumb ? '썸네일 교체' : '썸네일 등록';
      toast('썸네일 업로드 실패: ' + err.message);
    });
    fileInput.value = '';
  });
  list.appendChild(row);
}
function setVariantsSection(variants) {
  var on = $('fVariantsOn');
  var list = $('variantsList');
  var addBtn = $('variantsAddBtn');
  if (!on || !list || !addBtn) return;
  on.checked = Array.isArray(variants) && variants.length > 0;
  list.innerHTML = '';
  (Array.isArray(variants) ? variants : []).forEach(function (v) { addVariantRow(v.label, v.prompt, v.thumb); });
  list.classList.toggle('hidden', !on.checked);
  addBtn.classList.toggle('hidden', !on.checked);
}
/* 편집 모달에서 바리에이션을 읽는다. 토글이 꺼져 있으면 null.
   프롬프트가 빈 행은 버리고, 라벨이 비면 프롬프트를 라벨로 쓴다.
   행에 붙은 썸네일(data-thumb)은 그대로 간직한다. */
function collectVariants() {
  var on = $('fVariantsOn');
  if (!on || !on.checked) return null;
  var out = [];
  document.querySelectorAll('#variantsList .var-row').forEach(function (row) {
    var label = row.querySelector('.var-label').value.trim();
    var prompt = row.querySelector('.var-prompt').value.trim();
    if (!prompt) return;
    var v = { label: label || prompt, prompt: prompt };
    if (row.dataset.thumb) v.thumb = row.dataset.thumb;
    out.push(v);
  });
  return out;
}
/* ---------- 편집 ---------- */
function openEdit(tile) {
  if (!requireAuth()) return;
  if (!tile && state.activeTabId === 18 && !state.charIndex && !state._charLegacy) {
    loadCharIndex().then(function () { openEdit(null); });
    toast('캐릭터 목록을 받는 중이에요');
    return;
  }
  if (tile && tile.mirror) { toast('트렁크에서 가져온 타일은 트렁크에서 수정해요'); return; }
  state.editing = tile ? { tabId: tile.tabId, id: tile.id, tile: tile } : { tabId: state.activeTabId, id: null };
  state.pendingThumb = null;
  $('editTitle').textContent = tile ? '타일 수정' : '타일 추가';
  $('fName').value = tile ? tile.name || '' : '';
  $('fGrp').value = tile ? tile.grp || '' : '';
  $('fPrompt').value = tile ? tile.prompt || '' : '';
  $('fUc').value = tile ? tile.uc || '' : '';
  setVariantsSection(tile && Array.isArray(tile.variants) ? tile.variants : []);
  $('fThumbFile').value = '';
  $('thumbInfo').textContent = tile && tile.thumb ? '현재 썸네일: vault/' + tile.thumb : '';
  $('thumbPreview').classList.add('hidden');
  $('thumbPreview').src = '';
  $('thumbRetryBtn').classList.add('hidden');
  openModal('editModal');
  closeModal('detailModal');
}
function saveEdit(e) {
  e.preventDefault();
  if (!requireAuth()) { closeModal('editModal'); return; }
  var name = $('fName').value.trim();
  var prompt = $('fPrompt').value.trim();
  if (!name || !prompt) { toast('이름과 프롬프트는 필수예요'); return; }
  var tabId = state.editing.tabId;
  var tiles = state.tiles[tabId] || (state.tiles[tabId] = []);
  var tile;
  var isNew = state.editing.id == null;
  var prevFolder = null;
  if (!isNew) {
    tile = state.editing.tile || tiles.find(function (x) { return x.id === state.editing.id; });
    if (!tile) { toast('타일을 찾지 못했어요'); return; }
    if (tabId === 18) prevFolder = tile._charFolder || folderSeriesOf(tile);
  } else {
    var maxId = (tabId === 18 && state.charIndex)
      ? (state.charIndex.maxId || 0)
      : tiles.reduce(function (m, x) { return Math.max(m, x.id || 0); }, 0);
    tile = { id: maxId + 1, tabId: tabId, grp: tabId === 18 ? '캐릭터' : '' };
    if (tabId !== 18) tiles.push(tile);
  }
  tile.name = name;
  tile.grp = $('fGrp').value.trim();
  tile.prompt = prompt;
  tile.uc = $('fUc').value.trim();
  // 바리에이션: 켜져 있고 유효한 행이 있으면 저장, 아니면 타일에서 뺀다.
  // 기본 프롬프트는 그대로 둔다 (비우지 않는다).
  var _variants = collectVariants();
  if (_variants && _variants.length) tile.variants = _variants;
  else delete tile.variants;
  // 설명·키워드·시리즈는 모달에서 빼되, 타일 데이터의 기존 값은 그대로 둔다
  // (상세 표시·검색용으로 계속 쓰인다 — 여기서 덮어쓰지 않는다)
  if (state.pendingThumb) {
    if (!state.pendingThumb.uploaded) {
      toast('썸네일 업로드가 아직 안 됐어요. “업로드 다시 시도”를 눌러요.');
      return;
    }
    tile.thumb = state.pendingThumb.key;
  }
  if (tabId === 18) {
    var nf = folderSeriesOf(tile);
    var at = tiles.indexOf(tile);
    if (state.charFolder === nf && at === -1 && !state.query.trim()) tiles.push(tile);
    if (state.charFolder && state.charFolder !== '__all__' && state.charFolder !== nf && at !== -1) tiles.splice(at, 1);
    state._charSearchQuery = '';
  }
  saveTabTiles(tabId, { tile: tile, prevFolder: prevFolder, isNew: isNew });
  closeModal('editModal');
  renderChips(); renderGrid(); renderTabs();
  refreshGlobalIfVisible();
  toast(state.editing.id != null ? '수정했어요' : '추가했어요');
}
function deleteTile(tile) {
  if (!requireAuth()) return;
  tile = tile || state.detailTile;
  if (!tile) return;
  if (tile.mirror) { toast('트렁크에서 가져온 타일은 여기서 삭제할 수 없어요'); return; }
  if (!confirm('“' + tile.name + '” 타일을 삭제할까요?\n이미지 파일은 저장소에 남아 있습니다.')) return;
  var tiles = state.tiles[tile.tabId] || [];
  var idx = tiles.findIndex(function (x) { return x.id === tile.id; });
  if (idx !== -1) tiles.splice(idx, 1);
  if (state.detailTile && state.detailTile.id === tile.id) state.detailTile = null;
  var prevFolder = tile.tabId === 18 ? (tile._charFolder || folderSeriesOf(tile)) : null;
  if (tile.tabId === 18) state._charSearchQuery = '';
  saveTabTiles(tile.tabId, { tile: tile, prevFolder: prevFolder, deleted: true });
  closeModal('detailModal');
  renderChips(); renderGrid(); renderTabs();
  refreshGlobalIfVisible();
  toast('삭제했어요');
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
/* 새 썸네일 업로드 — Worker가 볼트 로그인 토큰을 검증하고 KV에 저장한다(즉시 표시).
   하루 한 번 Pages로 합쳐지면 그 뒤로는 전송 무제한으로만 나간다. */
function uploadThumb(entry) {
  if (!fbAuth || !fbAuth.currentUser) return Promise.reject(new Error('로그인이 필요해요'));
  return fbAuth.currentUser.getIdToken().then(function (token) {
    return fetch(THUMB_WORKER_BASE + '/vault/' + encodeURIComponent(entry.key) + '.jpg', {
      method: 'PUT',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'image/jpeg' },
      body: entry.blob
    });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (t) {
      throw new Error('썸네일 업로드 실패: HTTP ' + r.status + ' ' + t.slice(0, 120));
    });
    return { public_id: 'vault/' + entry.key };
  });
}

/* ---------- 썸네일 유틸 ---------- */
function dataUrlToBlob(dataUrl) {
  var parts = dataUrl.split(','), mime = parts[0].match(/:(.*?);/)[1];
  var bin = atob(parts[1]), len = bin.length, arr = new Uint8Array(len);
  for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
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
      if (!isSignedIn()) { renderTabs(); return; }
      var order = state.tabOrder.slice();
      order.splice(order.indexOf(d.id), 1);
      var at = order.indexOf(d.targetId);
      order.splice(d.before ? at : at + 1, 0, d.id);
      state.tabOrder = order;
      saveTabsMeta();
      renderTabs();
      toast('탭 순서를 바꿨어요');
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
/* 탭 줄 고정 위치: 헤더 높이 + 구도·앵글 바(접힌 높이) 높이를 재서 sticky top으로 쓴다
   (헤더는 줄바꿈으로 높이가 바뀐다). 가이드가 스티키로 맨 위에 붙어 있어 탭이 그 바로 아래에 오게 한다. */
function updateTabbarTop() {
  var h = document.querySelector('.topbar');
  var g = document.getElementById('guideToggle');
  var top = (h ? h.offsetHeight : 90) + (g ? g.offsetHeight : 42);
  document.documentElement.style.setProperty('--tabbar-top', top + 'px');
}

/* ---------- 초기화 ---------- */
function init() {
  addTabBtnEl = $('addTabBtn');
  loadFavs(); // 즐겨찾기 리모콘 — 타일 그리기 전에 불러둔다
  renderFavRemote();
  syncFavsFromServer();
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
    openModal('settingsModal');
  });
  // 로그인 (Firebase Auth) — 편집은 Don만. 보기는 로그인 없이도 된다.
  try {
    var _auth = fbAuthInit();
    renderAuthBtn();
    updateEditVisibility();
    _auth.onAuthStateChanged(function () {
      renderAuthBtn();
      updateEditVisibility();
      renderGrid();
      refreshGlobalIfVisible();
    });
  } catch (e) {
    renderAuthBtn();
    updateEditVisibility();
  }
  $('authBtn').addEventListener('click', function () {
    try {
      if (isSignedIn()) {
        fbAuthInit().signOut();
        toast('로그아웃했어요');
      } else {
        openModal('authModal');
        var em = $('authEmail'); if (em) em.focus();
      }
    } catch (e) {
      toast('Firebase Auth를 불러오지 못했어요. 네트워크를 확인하고 다시 열어 주세요.');
    }
  });
  $('authForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('authEmail').value.trim();
    var pass = $('authPass').value;
    if (!email || !pass) { authShowError('이메일과 비밀번호를 입력해요'); return; }
    $('authError').classList.add('hidden');
    try {
      fbAuthInit().signInWithEmailAndPassword(email, pass).then(function () {
        $('authPass').value = '';
        closeModal('authModal');
        toast('로그인했어요');
      }).catch(function (err) {
        $('authPass').value = '';
        authShowError(authErrMsg(err));
      });
    } catch (err2) {
      $('authPass').value = '';
      authShowError('Firebase Auth를 불러오지 못했어요. 네트워크를 확인하고 다시 열어 주세요.');
    }
  });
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
    if (!state.reorderMode && !requireAuth()) return;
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
  $('tabMoreBtn').addEventListener('click', function () {
    state.shown += PAGE;
    if (state.activeTabId === 18 && state.charFolder === '__all__' && !state.query.trim() &&
        state._charAll && state.shown >= state._charAll.entries.length) {
      loadCharAllNext().then(function () { renderGrid(); });
    }
    renderGrid();
  });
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
  $('adoptDetailBtn').addEventListener('click', function () { if (state.detailTile) openAdopt(state.detailTile); });
  document.querySelectorAll('[data-adopt-group]').forEach(function (b) {
    b.addEventListener('click', function () { applyAdopt(b.dataset.adoptGroup); });
  });
  $('adoptReleaseBtn').addEventListener('click', function () { applyAdopt(null); });
  $('favRemoteToggle').addEventListener('click', function () { setFavRemoteOpen(true); renderFavRemote(); });
  $('favRemoteFold').addEventListener('click', function () { setFavRemoteOpen(false); });
  $('favRemoteSide').addEventListener('click', function () {
    var isLeft = $('favRemote').classList.contains('left');
    setFavRemoteSide(isLeft ? 'right' : 'left');
  });
  $('deleteTileBtn').addEventListener('click', deleteTile);
  $('editForm').addEventListener('submit', saveEdit);
  // 바리에이션 편집 — 토글을 켜면 입력 행이 보이고, 끄면 숨긴다 (값은 저장 때만 읽는다)
  $('fVariantsOn').addEventListener('change', function () {
    var on = $('fVariantsOn').checked;
    $('variantsList').classList.toggle('hidden', !on);
    $('variantsAddBtn').classList.toggle('hidden', !on);
    if (on && !$('variantsList').querySelector('.var-row')) addVariantRow('', '');
  });
  $('variantsAddBtn').addEventListener('click', function () { addVariantRow('', ''); });
  function tryThumbUpload() {
    var entry = state.pendingThumb;
    if (!entry || entry.uploaded) return;
    $('thumbInfo').textContent = '썸네일 업로드 중… (vault/' + entry.key + ')';
    $('thumbRetryBtn').classList.add('hidden');
    uploadThumb(entry).then(function (j) {
      entry.uploaded = true;
      entry.secureUrl = j.secure_url;
      $('thumbInfo').textContent = '올렸어요: ' + j.public_id + ' · ' + entry.note + ' (원본은 올리지 않았어요)';
      $('thumbPreview').src = entry.dataUrl || thumbUrl(entry.key, 400);
      $('thumbPreview').classList.remove('hidden');
    }).catch(function (err) {
      $('thumbInfo').textContent = '썸네일 업로드 실패: ' + err.message + ' — “업로드 다시 시도”를 눌러요.';
      $('thumbRetryBtn').classList.remove('hidden');
    });
  }
  $('thumbRetryBtn').addEventListener('click', tryThumbUpload);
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
      tryThumbUpload();
    }).catch(function (err) {
      state.pendingThumb = null;
      $('thumbInfo').textContent = '썸네일 처리 실패: ' + err.message;
    });
  });
  // 상세 이미지 클릭 → 라이트박스 (w_1600)
  $('detailThumb').addEventListener('click', function () {
    if (!state.detailTile || !state.detailTile.thumb) return;
    $('lightboxImg').loading = 'eager';
    $('lightboxImg').src = thumbUrl(state.detailTile.thumb, 1600);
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

  // 데이터 로드 (Firebase RTDB — 실시간 동기화)
  // tabs에 리스너를 걸어 다른 기기에서의 탭 변경(이름·순서·추가·삭제)도 바로 반영한다.
  try {
    fbInit();
  } catch (e) {
    $('statusLine').textContent = 'Firebase SDK를 불러오지 못했어요. 네트워크를 확인하고 다시 열어 주세요. (' + (e && e.message || e) + ')';
    return;
  }
  fbRef('vault/tabs').on('value', function (snap) {
    applyTabsSnapshot(snap.val() || {});
  }, function (err) {
    $('statusLine').textContent = 'Firebase에서 탭 목록을 불러오지 못했어요: ' + (err && err.message || err);
  });
  fbRef('vault/tabs').once('value').then(function (snap) {
    applyTabsSnapshot(snap.val() || {});
    if (!state.tabs.length) {
      $('statusLine').textContent = '탭 목록이 비어 있어요';
      state._tabsReady = true;
      renderAll();
      return;
    }
    state.activeTabId = state.tabOrder[0];
    state._tabsReady = true;
    return loadTabTiles(state.activeTabId);
  }).catch(function (err) {
    $('statusLine').textContent = 'Firebase에서 탭 목록을 불러오지 못했어요: ' + (err && err.message || err);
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

/* Focus on — 신체 부위만 보이는 프레이밍 (2026-12-09 Don 요청: 하체만·발만·가슴만·허리만 + 얼굴만·손만·다리만).
   일반 샷과 달리 band(위~아래 구간)이다: yTop~yBottom 구간만 보인다.
   일반 샷의 정렬·yBounds 규칙이 band에는 안 맞아서 별도 배열로 관리한다. */
var GUIDE_FOCUS_LS_KEY = 'vault-framing-focus-v2';
var GUIDE_DEFAULT_FOCUS = [
  { ko:"얼굴만", tag:"face",         cut:"얼굴",     desc:"얼굴만 크게 보이는 샷",        yTop:45,  yBottom:108, xHalf:45, color:"#e67e22", width:2.5 },
  { ko:"가슴만", tag:"breast_focus", cut:"가슴",     desc:"가슴만 보이는 샷",            yTop:130, yBottom:240, xHalf:75, color:"#af7ac5", width:2.5 },
  { ko:"허리만", tag:"midriff",      cut:"허리",     desc:"허리만 보이는 샷",            yTop:240, yBottom:340, xHalf:70, color:"#48c9b0", width:2.5 },
  { ko:"하체만", tag:"lower_body",   cut:"허리~발끝", desc:"허리 아래 하체만 보이는 샷",   yTop:300, yBottom:658, xHalf:90, color:"#2e86c1", width:2.5 },
  { ko:"손만",   tag:"hand_focus",   cut:"손",       desc:"손만 보이는 샷",              yTop:318, yBottom:340, xHalf:85, color:"#e74c3c", width:2.5 },
  { ko:"다리만", tag:"leg_focus",    cut:"다리",     desc:"다리만 보이는 샷",            yTop:342, yBottom:658, xHalf:70, color:"#27ae60", width:2.5 },
  { ko:"발만",   tag:"foot_focus",   cut:"발",       desc:"발만 크게 보이는 샷",          yTop:615, yBottom:658, xHalf:70, color:"#8e44ad", width:2.5 },
];
var GUIDE_FOCUS_PALETTE = ["#e67e22","#af7ac5","#48c9b0","#2e86c1","#e74c3c","#27ae60","#8e44ad","#d35400","#7d3c98","#16a085"];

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

function guideLoadFocus(){
  try{
    var raw = localStorage.getItem(GUIDE_FOCUS_LS_KEY);
    if(!raw) return guideClone(GUIDE_DEFAULT_FOCUS);
    var arr = JSON.parse(raw);
    if(!Array.isArray(arr) || arr.length === 0 || arr.length > 30) return guideClone(GUIDE_DEFAULT_FOCUS);
    var ok = arr.every(function(s){
      return s && typeof s.ko === "string" && typeof s.tag === "string" && s.tag.length > 0
        && typeof s.cut === "string" && typeof s.desc === "string"
        && isFinite(+s.yTop) && isFinite(+s.yBottom) && isFinite(+s.xHalf) && typeof s.color === "string";
    });
    if(!ok) return guideClone(GUIDE_DEFAULT_FOCUS);
    return arr.map(function(s){
      var yT = Math.max(GUIDE_FRAME_TOP, Math.min(GUIDE_Y_MAX, +s.yTop));
      var yB = Math.max(GUIDE_Y_MIN, Math.min(GUIDE_Y_MAX, +s.yBottom));
      if(yT >= yB) yB = Math.min(GUIDE_Y_MAX, yT + 20);
      return { ko:String(s.ko), tag:String(s.tag), cut:String(s.cut), desc:String(s.desc),
        yTop: yT, yBottom: yB,
        xHalf: Math.max(20, Math.min(200, +s.xHalf)),
        color: s.color, width: (isFinite(+s.width) ? +s.width : 2.5) };
    });
  }catch(e){ return guideClone(GUIDE_DEFAULT_FOCUS); }
}

var guideFocus = guideLoadFocus();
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

function guideSelectFocus(i){
  var row = guideTB.querySelector('tr[data-fidx="' + i + '"]');
  if(!row) return;
  row.scrollIntoView({behavior:"smooth", block:"center"});
  guideFlashClass(row, "guide-row-flash", 900);
  var inp = row.querySelector('input[data-field="ko"]');
  if(inp) inp.focus({preventScroll:true});
}

/* Focus on band — 도면에 그 부위 구간만 band(위~아래)로 표시한다.
   기존 프레임과 같은 rect 형태(색 테두리)이고, 위·아래 모서리와 양옆을 누르면 태그가 복사된다. */
function guideRenderFocusFrames(){
  guideFocus.forEach(function(s, i){
    var r = guideEl("rect", {
      x: GUIDE_CX - s.xHalf, y: s.yTop,
      width: s.xHalf * 2, height: s.yBottom - s.yTop,
      fill: s.color, "fill-opacity": 0, stroke: s.color, "stroke-width": s.width, rx: 3
    });
    guideGF.appendChild(r);
    var x0 = GUIDE_CX - s.xHalf, x1 = GUIDE_CX + s.xHalf;
    function bindHit(elm){
      elm.setAttribute("class", "guide-copyable");
      elm.addEventListener("click", function(){
        if(guideEditMode){ guideSelectFocus(i); return; }
        copyText(guideFocus[i].tag, "복사됨: " + guideFocus[i].tag);
        guideFlashClass(r, "guide-frame-flash", 600);
      });
      guideGF.appendChild(elm);
    }
    bindHit(guideEl("line", {
      x1: x0, y1: s.yTop, x2: x1, y2: s.yTop,
      stroke: "#000", "stroke-opacity": 0, "stroke-width": 24,
      "pointer-events": "stroke"
    }));
    bindHit(guideEl("line", {
      x1: x0, y1: s.yBottom, x2: x1, y2: s.yBottom,
      stroke: "#000", "stroke-opacity": 0, "stroke-width": 32,
      "pointer-events": "stroke"
    }));
    bindHit(guideEl("path", {
      d: "M " + x0 + " " + s.yTop + " L " + x0 + " " + s.yBottom +
         " M " + x1 + " " + s.yTop + " L " + x1 + " " + s.yBottom,
      fill: "none", stroke: "#000", "stroke-opacity": 0, "stroke-width": 4,
      "pointer-events": "stroke"
    }));
  });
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
  /* Focus on band — 위·아래 경계에만 색 눈금 (글자는 표에 있어서 겹침 방지) */
  guideFocus.forEach(function(s){
    guideGR.appendChild(guideEl("line", {x1:262, y1:s.yTop, x2:279, y2:s.yTop, stroke:s.color, "stroke-width":2.5}));
    guideGR.appendChild(guideEl("line", {x1:262, y1:s.yBottom, x2:279, y2:s.yBottom, stroke:s.color, "stroke-width":2.5}));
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
    guideRenderFocusRows(false);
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
  guideRenderFocusRows(true);
}

/* Focus on 표 — 일반 샷 뒤에 섹션으로 붙인다. 보기 모드에서는 클릭 시 태그 복사,
   편집 모드에서는 이름·태그·위치·설명 + 위/아래 경계 조절 + 순서·삭제. */
function guideRenderFocusRows(edit){
  if(!guideFocus.length) return;
  var cols = edit ? 8 : 5;
  var sec = document.createElement("tr");
  sec.setAttribute("class", "guide-section-row");
  sec.innerHTML = '<td colspan="' + cols + '">Focus on — 신체 부위만 보이는 샷</td>';
  guideTB.appendChild(sec);
  guideFocus.forEach(function(s, i){
    var tr = document.createElement("tr");
    tr.setAttribute("data-fidx", i);
    if(!edit){
      tr.setAttribute("class", "guide-copyable");
      tr.innerHTML =
        '<td><span class="guide-sw" style="background:' + esc(s.color) + '"></span></td>' +
        '<td class="guide-ko">' + esc(s.ko) + '</td>' +
        '<td><span class="guide-tag">' + esc(s.tag) + '</span></td>' +
        '<td class="guide-cut">' + esc(s.cut) + '</td>' +
        '<td>' + esc(s.desc) + '</td>';
      tr.addEventListener("click", function(){
        copyText(guideFocus[i].tag, "복사됨: " + guideFocus[i].tag);
        guideFlashClass(tr, "guide-row-flash", 600);
      });
    }else{
      tr.innerHTML =
        '<td><span class="guide-sw" style="background:' + esc(s.color) + '"></span></td>' +
        '<td><input class="guide-cell-input" data-field="ko" value="' + esc(s.ko) + '"></td>' +
        '<td><input class="guide-cell-input guide-tag-input" data-field="tag" value="' + esc(s.tag) + '"></td>' +
        '<td><input class="guide-cell-input" data-field="cut" value="' + esc(s.cut) + '"></td>' +
        '<td><input class="guide-cell-input" data-field="desc" value="' + esc(s.desc) + '"></td>' +
        '<td><div class="guide-yctl">' +
          '<div class="guide-yctl-row"><span class="guide-yctl-label">위</span>' +
          '<input type="number" class="guide-num-input" data-field="yTop" value="' + s.yTop + '" min="' + GUIDE_FRAME_TOP + '" max="' + GUIDE_Y_MAX + '">' +
          '<input type="range" data-field="yTopSlider" min="' + GUIDE_FRAME_TOP + '" max="' + GUIDE_Y_MAX + '" step="1" value="' + s.yTop + '"></div>' +
          '<div class="guide-yctl-row"><span class="guide-yctl-label">아래</span>' +
          '<input type="number" class="guide-num-input" data-field="yBottom" value="' + s.yBottom + '" min="' + GUIDE_FRAME_TOP + '" max="' + GUIDE_Y_MAX + '">' +
          '<input type="range" data-field="yBottomSlider" min="' + GUIDE_FRAME_TOP + '" max="' + GUIDE_Y_MAX + '" step="1" value="' + s.yBottom + '"></div>' +
        '</div></td>' +
        '<td style="white-space:nowrap">' +
          '<button class="guide-mini-btn" data-act="up" title="위로"' + (i === 0 ? ' disabled' : '') + '>↑</button> ' +
          '<button class="guide-mini-btn" data-act="down" title="아래로"' + (i === guideFocus.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '</td>' +
        '<td><button class="guide-mini-btn danger" data-act="del" title="삭제">✕</button></td>';
      tr.querySelectorAll('input[data-field="ko"], input[data-field="tag"], input[data-field="cut"], input[data-field="desc"]').forEach(function(inp){
        inp.addEventListener("input", function(){
          guideFocus[i][inp.getAttribute("data-field")] = inp.value;
          guideMarkDirty();
          guideRenderDiagram();
        });
      });
      var numT = tr.querySelector('input[data-field="yTop"]');
      var sldT = tr.querySelector('input[data-field="yTopSlider"]');
      var numB = tr.querySelector('input[data-field="yBottom"]');
      var sldB = tr.querySelector('input[data-field="yBottomSlider"]');
      numT.addEventListener("change", function(){ guideSetFocusTop(i, parseFloat(numT.value)); numT.value = guideFocus[i].yTop; });
      sldT.addEventListener("input", function(){ guideSetFocusTop(i, parseFloat(sldT.value)); });
      numB.addEventListener("change", function(){ guideSetFocusBottom(i, parseFloat(numB.value)); numB.value = guideFocus[i].yBottom; });
      sldB.addEventListener("input", function(){ guideSetFocusBottom(i, parseFloat(sldB.value)); });
      tr.querySelector('[data-act="up"]').addEventListener("click", function(){ guideMoveFocus(i, -1); });
      tr.querySelector('[data-act="down"]').addEventListener("click", function(){ guideMoveFocus(i, 1); });
      tr.querySelector('[data-act="del"]').addEventListener("click", function(){ guideDeleteFocus(i); });
    }
    guideTB.appendChild(tr);
  });
}

function guideSetFocusTop(i, v){
  if(!isFinite(v)) v = guideFocus[i].yTop;
  v = Math.max(GUIDE_FRAME_TOP, Math.min(guideFocus[i].yBottom - 10, Math.round(v)));
  guideFocus[i].yTop = v;
  guideMarkDirty();
  guideRenderDiagram();
  guideSyncFocusControls();
}
function guideSetFocusBottom(i, v){
  if(!isFinite(v)) v = guideFocus[i].yBottom;
  v = Math.max(guideFocus[i].yTop + 10, Math.min(GUIDE_Y_MAX, Math.round(v)));
  guideFocus[i].yBottom = v;
  guideMarkDirty();
  guideRenderDiagram();
  guideSyncFocusControls();
}
function guideSyncFocusControls(){
  var active = document.activeElement;
  guideTB.querySelectorAll("tr[data-fidx]").forEach(function(tr){
    var j = parseInt(tr.getAttribute("data-fidx"), 10);
    var numT = tr.querySelector('input[data-field="yTop"]');
    var sldT = tr.querySelector('input[data-field="yTopSlider"]');
    var numB = tr.querySelector('input[data-field="yBottom"]');
    var sldB = tr.querySelector('input[data-field="yBottomSlider"]');
    if(!numT || !sldT || !numB || !sldB) return;
    sldT.value = guideFocus[j].yTop; sldB.value = guideFocus[j].yBottom;
    if(numT !== active) numT.value = guideFocus[j].yTop;
    if(numB !== active) numB.value = guideFocus[j].yBottom;
  });
}
function guideNextFocusColor(){
  for(var k = 0; k < GUIDE_FOCUS_PALETTE.length; k++){
    if(!guideFocus.some(function(s){ return s.color === GUIDE_FOCUS_PALETTE[k]; })) return GUIDE_FOCUS_PALETTE[k];
  }
  return GUIDE_FOCUS_PALETTE[guideFocus.length % GUIDE_FOCUS_PALETTE.length];
}
function guideAddFocus(){
  guideFocus.push({ ko:"새 Focus on", tag:"new focus", cut:"—", desc:"새 Focus on 설명", yTop:200, yBottom:300, xHalf:70, color:guideNextFocusColor(), width:2.5 });
  guideMarkDirty();
  guideRenderAll();
  var i = guideFocus.length - 1;
  var row = guideTB.querySelector('tr[data-fidx="' + i + '"]');
  if(row){
    row.scrollIntoView({behavior:"smooth", block:"center"});
    guideFlashClass(row, "guide-row-flash", 900);
    var inp = row.querySelector('input[data-field="ko"]');
    if(inp){ inp.focus(); inp.select(); }
  }
}
function guideDeleteFocus(i){
  if(!confirm("“" + guideFocus[i].ko + "” Focus on 항목을 삭제할까요?")) return;
  guideFocus.splice(i, 1);
  guideMarkDirty();
  guideRenderAll();
}
function guideMoveFocus(i, dir){
  var j = i + dir;
  if(j < 0 || j >= guideFocus.length) return;
  var t = guideFocus[i]; guideFocus[i] = guideFocus[j]; guideFocus[j] = t;
  guideMarkDirty();
  guideRenderAll();
  var row = guideTB.querySelector('tr[data-fidx="' + j + '"]');
  if(row){ row.scrollIntoView({behavior:"smooth", block:"center"}); guideFlashClass(row, "guide-row-flash", 600); }
}

function guideRenderDiagram(){ guideRenderFrames(); guideRenderFocusFrames(); guideRenderRuler(); guideRenderCallouts(); }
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
    localStorage.setItem(GUIDE_FOCUS_LS_KEY, JSON.stringify(guideFocus));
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
    toast("한 번 더 누르면 기본값으로 되돌립니다");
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
  try{ localStorage.removeItem(GUIDE_LS_KEY); localStorage.removeItem(GUIDE_FOCUS_LS_KEY); }catch(e){}
  guideShots = guideClone(GUIDE_DEFAULT_SHOTS);
  guideFocus = guideClone(GUIDE_DEFAULT_FOCUS);
  guideDirty = false;
  guideRenderAll();
  toast("기본값으로 되돌렸습니다");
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
  $('guideAddBtn').hidden = !guideEditMode;
  $('guideAddFocusBtn').hidden = !guideEditMode;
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

/* 접기/펼치기 — 상태는 localStorage(vault-guide-open)에 저장, 접힌 상태가 기본.
   guideApplyTopVisual은 화면 표시만 바꾸고, guideSetOpen은 표시 + 저장까지 한다. */
function guideApplyTopVisual(open){
  $('guideBody').hidden = !open;
  $('guideToggle').setAttribute('aria-expanded', String(open));
  $('guideToggleArrow').textContent = open ? '▾' : '▸';
}
function guideSetOpen(open){
  guideApplyTopVisual(open);
  try{ localStorage.setItem(GUIDE_OPEN_KEY, open ? '1' : '0'); }catch(e){}
}
function guideStoredTopOpen(){
  try{ return localStorage.getItem(GUIDE_OPEN_KEY) === '1'; }catch(e){ return false; }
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
  $('guideAddFocusBtn').addEventListener('click', guideAddFocus);
  var open = guideStoredTopOpen();
  guideSetOpen(open);
  guideRenderAll();
}

document.addEventListener('DOMContentLoaded', init);
