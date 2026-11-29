import { useEffect, useRef, useState } from 'react';
import seoulMapImage from './assets/seoul-subway-map.jpg';
import subnoteLogo from './assets/subnote-logo.png';

type IconName = 'flower' | 'bolt' | 'user' | 'home' | 'map' | 'bookmark' | 'arrow' | 'search' | 'pin' | 'coffee' | 'train' | 'toilet' | 'exit' | 'chevron' | 'close' | 'check' | 'plus' | 'minus' | 'locate' | 'layers' | 'spark' | 'flag' | 'walk';
function Icon({ name, className = 'w-5 h-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    flower: <><path d="M12 9C3-2 1 11 9 12c-11 9 2 11 3 3 9 11 11-2 3-3 11-9-2-11-3-3Z" /><circle cx="12" cy="12" r="2" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7Z" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
    home: <><path d="m3 10 9-7 9 7v10H15v-7H9v7H3Z" /></>,
    map: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Z M9 3v16M15 5v16" /></>,
    bookmark: <path d="M6 3h12v18l-6-4-6 4Z" />,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    search: <><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></>,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    coffee: <><path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2M2 22h18" /></>,
    train: <><rect x="5" y="3" width="14" height="15" rx="4" /><path d="M5 10h14M12 3v7M8 21l2-3m6 3-2-3M8 14h1m6 0h1" /></>,
    toilet: <><circle cx="8" cy="5" r="2" /><circle cx="17" cy="5" r="2" /><path d="M5 20v-8a3 3 0 0 1 6 0v8M8 14v7m6-3 3-8 3 8Zm3 0v3" /></>,
    exit: <><path d="M12 3H4v18h8m1-9h9m-4-4 4 4-4 4" /></>,
    chevron: <path d="m9 5 7 7-7 7" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    locate: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="M12 1v4m0 14v4M1 12h4m14 0h4" /></>,
    layers: <><path d="m12 3 10 5-10 5L2 8Zm-9 10 9 5 9-5M3 18l9 5 9-5" /></>,
    spark: <><path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM20 2v4m-2-2h4" /></>,
    flag: <><path d="M5 22V3m0 1c5-5 9 5 15 0v11c-6 5-10-5-15 0" /></>,
    walk: <><circle cx="14" cy="4" r="2" /><path d="m7 11 5-4 4 5h4M12 7l-2 8-5 6m5-6 6 2 1 5" /></>,
  };
  return <svg className={`${className} shrink-0`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const places: { id: string; name: string; type: string; floor: string; detail: string; icon: IconName; x: number; y: number }[] = [
  { id: 'exit', name: '11번 출구', type: '출구', floor: 'B1', detail: '강남대로 · CGV 방면', icon: 'exit', x: 675, y: 179 },
  { id: 'coffee', name: '커피 한 잔', type: '카페', floor: 'B1', detail: '지하상가 A구역 · 경유지 예시', icon: 'coffee', x: 492, y: 282 },
  { id: 'toilet', name: '화장실', type: '편의시설', floor: 'B1', detail: '개찰구 밖 · 지하상가 B구역', icon: 'toilet', x: 296, y: 337 },
  { id: 'train', name: '2호선 타는 곳', type: '환승', floor: 'B2', detail: '잠실 · 성수 방면', icon: 'train', x: 551, y: 398 },
];
const cx = 'min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 cursor-pointer transition-colors';
function readLocal<T,>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}

function StationMap({ floor, selected, route, zoom, onSelect }: { floor: string; selected: string; route: boolean; zoom: number; onSelect: (id: string) => void }) {
  const blocks = [
    [160, 207, 65, 42], [236, 207, 72, 42], [320, 207, 51, 42], [383, 207, 60, 42], [455, 207, 57, 42], [524, 207, 72, 42], [608, 207, 62, 42],
    [175, 308, 61, 48], [248, 308, 59, 48], [320, 308, 63, 48], [395, 308, 49, 48], [457, 308, 56, 48], [526, 308, 72, 48], [610, 308, 60, 48],
    [396, 371, 48, 60], [396, 443, 48, 48], [506, 371, 49, 55], [506, 438, 49, 53],
  ];
  return <svg viewBox="90 90 680 510" className="h-full w-full" role="img" aria-label={`강남역 ${floor} 예시 실내 지도. ${route ? '현재 위치에서 목적지까지 추천 경로 표시.' : '출구, 카페, 화장실, 환승 시설 표시.'}`}>
    <defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="#c6cad8" /></pattern></defs>
    <rect width="850" height="610" fill="url(#dots)" />
    <g transform={`translate(425 305) scale(${zoom}) translate(-425 -305)`}>
      <path d="M-70 395 929 70M-40 475 939 150" stroke="#dfe1e8" strokeWidth="29" />
      <path d="M-70 435 939 110" stroke="#fff" strokeWidth="43" />
      <path d="m60 40 210 620M710-40 160 650" stroke="#e3e4eb" strokeWidth="22" />
      <path d="M120 192h563v181H571v145H380V373H148Z" fill="#fff" stroke="#cdd0dd" strokeWidth="2" />
      <path d="M158 257h519v43H493v204h-40V300H158Z" fill="#ecedf1" />
      {blocks.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="5" fill={i % 5 === 0 ? '#e0e2eb' : i % 3 === 0 ? '#e9e8de' : '#e9ecf5'} stroke="#d4d7e1" />)}
      <path d="M198 192v-54h-48m533 54v-67h56M153 353H95v45m475 117v45" fill="none" stroke="#cdd0dd" strokeWidth="18" />
      <path d="M198 192v-54h-48m533 54v-67h56M153 353H95v45m475 117v45" fill="none" stroke="white" strokeWidth="14" />
      <g fill="#596180" fontSize="12" fontFamily="inherit" textAnchor="middle">
        <text x="358" y="171">강남역 지하도상가</text><text x="205" y="284">A 구역</text><text x="610" y="284">B 구역</text>
        <text x="473" y="470" transform="rotate(-90 473 470)">2호선 연결 통로</text>
        <text x="175" y="121">10번 출구</text><text x="742" y="112">12번 출구</text>
        <text x="109" y="427">9번 출구</text><text x="575" y="585">신분당선 방면</text>
      </g>
      <rect x="385" y="360" width="175" height="7" rx="2" fill="#e6c98b" />
      <text x="577" y="371" fill="#806b3f" fontSize="12">개찰구</text>
      <path d="M180 545H715" stroke="#6c78aa" strokeWidth="7" strokeLinecap="round" />
      <rect x="355" y="528" width="133" height="33" rx="16" fill="#fff" stroke="#d1d4df" />
      <text x="421" y="550" fill="#344173" textAnchor="middle" fontSize="13">② 2호선</text>
      {route && <path d={selected === 'toilet' ? 'M350 280v20h-54v37' : selected === 'train' ? 'M350 280h123v118h78' : 'M350 280h142v-2h157q26 0 26-26v-73'} fill="none" stroke="#5365a5" strokeWidth="5" strokeLinecap="round" strokeDasharray="9 6" />}
      {places.filter(p => p.floor === floor).map(p => <g key={p.id} role="button" tabIndex={0} aria-label={`${p.name} 선택`} onClick={() => onSelect(p.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p.id); } }} className="cursor-pointer outline-none focus:stroke-teal-800">
        <circle cx={p.x} cy={p.y} r="24" fill="transparent" />
        <rect x={p.x - 17} y={p.y - 19} width="34" height="34" rx="11" fill={selected === p.id ? '#5365a5' : '#fff'} stroke={selected === p.id ? '#5365a5' : '#c9ccd9'} strokeWidth="1.5" />
        <text x={p.x} y={p.y + 3} textAnchor="middle" fill={selected === p.id ? '#fff' : '#384473'} fontSize="15" fontWeight="600">{p.id === 'exit' ? '11' : p.id === 'coffee' ? 'C' : p.id === 'train' ? '2' : 'WC'}</text>
        <text x={p.x} y={p.y + 36} textAnchor="middle" fill="#3b4054" fontSize="13" fontWeight="500">{p.name}</text>
      </g>)}
      <circle cx="350" cy="280" r="24" fill="#5365a5" fillOpacity=".1" /><circle cx="350" cy="280" r="10" fill="#5365a5" stroke="white" strokeWidth="4" />
      <rect x="311" y="301" width="78" height="27" rx="13" fill="white" stroke="#d6d8e2" /><text x="350" y="319" fontSize="12" textAnchor="middle" fill="#313b64">출발 위치</text>
    </g>
  </svg>;
}

const seoulStations = [
  { name: '강남', lat: 37.4979, lon: 127.0276, lines: '2호선 · 신분당선', area: '강남구 역삼동', indoor: true },
  { name: '서울', lat: 37.5547, lon: 126.9707, lines: '1·4호선 · 공항철도 · 경의중앙선', area: '용산구 동자동' },
  { name: '홍대입구', lat: 37.5572, lon: 126.9254, lines: '2호선 · 공항철도 · 경의중앙선', area: '마포구 동교동' },
  { name: '합정', lat: 37.5495, lon: 126.9137, lines: '2·6호선', area: '마포구 합정동' },
  { name: '여의도', lat: 37.5216, lon: 126.9243, lines: '5·9호선', area: '영등포구 여의도동' },
  { name: '신도림', lat: 37.5089, lon: 126.8913, lines: '1·2호선', area: '구로구 신도림동' },
  { name: '사당', lat: 37.4765, lon: 126.9816, lines: '2·4호선', area: '동작구 사당동' },
  { name: '고속터미널', lat: 37.5049, lon: 127.0049, lines: '3·7·9호선', area: '서초구 반포동' },
  { name: '잠실', lat: 37.5133, lon: 127.1002, lines: '2·8호선', area: '송파구 신천동' },
  { name: '삼성', lat: 37.5088, lon: 127.0632, lines: '2호선', area: '강남구 삼성동' },
  { name: '왕십리', lat: 37.5615, lon: 127.0377, lines: '2·5호선 · 경의중앙선 · 수인분당선', area: '성동구 행당동' },
  { name: '성수', lat: 37.5446, lon: 127.0559, lines: '2호선', area: '성동구 성수동' },
  { name: '건대입구', lat: 37.5404, lon: 127.0692, lines: '2·7호선', area: '광진구 화양동' },
  { name: '종로3가', lat: 37.5716, lon: 126.9918, lines: '1·3·5호선', area: '종로구 종로3가' },
  { name: '동대문', lat: 37.5717, lon: 127.0109, lines: '1·4호선', area: '종로구 창신동' },
  { name: '청량리', lat: 37.5802, lon: 127.0468, lines: '1호선 · 경의중앙선 · 수인분당선 · 경춘선', area: '동대문구 전농동' },
  { name: '노원', lat: 37.6552, lon: 127.0613, lines: '4·7호선', area: '노원구 상계동' },
  { name: '도봉산', lat: 37.6893, lon: 127.0461, lines: '1·7호선', area: '도봉구 도봉동' },
  { name: '연신내', lat: 37.619, lon: 126.921, lines: '3·6호선 · GTX-A', area: '은평구 불광동' },
  { name: '디지털미디어시티', lat: 37.577, lon: 126.9004, lines: '6호선 · 공항철도 · 경의중앙선', area: '은평구 증산동' },
  { name: '김포공항', lat: 37.5624, lon: 126.8013, lines: '5·9호선 · 공항철도 · 김포골드라인 · 서해선', area: '강서구 방화동' },
  { name: '마곡나루', lat: 37.5668, lon: 126.8273, lines: '9호선 · 공항철도', area: '강서구 마곡동' },
  { name: '가산디지털단지', lat: 37.4813, lon: 126.8826, lines: '1·7호선', area: '금천구 가산동' },
  { name: '수서', lat: 37.4875, lon: 127.1019, lines: '3호선 · 수인분당선 · GTX-A', area: '강남구 수서동' },
  { name: '천호', lat: 37.5384, lon: 127.1236, lines: '5·8호선', area: '강동구 천호동' },
  { name: '상일동', lat: 37.5567, lon: 127.1664, lines: '5호선', area: '강동구 상일동' },
  { name: '이태원', lat: 37.5345, lon: 126.9946, lines: '6호선', area: '용산구 이태원동' },
  { name: '신림', lat: 37.4842, lon: 126.9297, lines: '2호선 · 신림선', area: '관악구 신림동' },
];
type SeoulStation = typeof seoulStations[number];
// Pixel anchors on the supplied 582 × 471 image; these are visual demo placements.
const stationAnchors: Record<string, [number, number]> = {
  '강남': [390, 378], '서울': [269, 288], '홍대입구': [184, 263],
  '합정': [173, 280], '여의도': [207, 316], '신도림': [145, 351],
  '사당': [285, 400], '고속터미널': [352, 363], '잠실': [469, 326],
  '삼성': [447, 347], '왕십리': [362, 242], '성수': [409, 278],
  '건대입구': [433, 287], '종로3가': [311, 229], '동대문': [335, 226],
  '청량리': [373, 202], '노원': [408, 133], '도봉산': [386, 45],
  '연신내': [207, 144], '디지털미디어시티': [159, 217],
  '김포공항': [35, 235], '마곡나루': [68, 234],
  '가산디지털단지': [140, 391], '수서': [479, 382],
  '천호': [491, 287], '상일동': [559, 252], '이태원': [315, 315],
  '신림': [226, 387],
};
function SeoulMap({ onSelect }: { onSelect: (s: SeoulStation) => void }) {
  const [scale, setScale] = useState(1);
  const [list, setList] = useState(false);
  const [filter, setFilter] = useState('');
  const [imageError, setImageError] = useState(false);
  return <div className="relative h-full min-h-[440px] overflow-hidden bg-white">
    <div className="absolute inset-0 flex items-center overflow-auto">
      <div className="relative shrink-0 aspect-[582/471]" style={{ width: `${scale * 100}%` }}>
        {imageError ? <svg viewBox="0 0 582 471" className="absolute h-full w-full" role="img" aria-label="지도 이미지 로드 실패. 역 목록을 이용해 주세요."><rect width="582" height="471" fill="#eeeff5" /><path d="M0 240Q180 180 290 300T582 270" fill="none" stroke="#b8dce7" strokeWidth="28" /><text x="291" y="160" textAnchor="middle" fontSize="18" fill="#363e5c">지도를 불러오지 못했어요. 역 목록을 이용해 주세요.</text></svg> : <img src={seoulMapImage} alt="첨부한 서울 지하철 노선 지도" draggable={false} onError={() => setImageError(true)} className="pointer-events-none absolute h-full w-full select-none" />}
        {seoulStations.map((s, i) => <button key={s.name} aria-label={`${s.name}역 상세보기, ${s.lines}`} onClick={() => onSelect(s)} style={{ left: `${stationAnchors[s.name][0] / 582 * 100}%`, top: `${stationAnchors[s.name][1] / 471 * 100}%`, zIndex: s.indoor ? 3 : 2 }} className={`${cx} absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full`}>
          <span className={`h-3 w-3 rounded-full border-2 border-white shadow-[0_0_0_1px_#a4aac0] ${s.indoor ? 'bg-[#5365a5] ring-4 ring-[#5365a520]' : 'bg-[#697297]'}`} />
          {(s.indoor || [1, 2, 8, 16, 18, 20].includes(i)) && <span className="pointer-events-none absolute top-8 whitespace-nowrap rounded bg-white px-1 text-xs font-medium text-[#353d5b]">{s.name}</span>}
        </button>)}
      </div>
    </div>
    <div className="absolute left-5 top-4 rounded-full border border-[#d7dae5] bg-white px-3 py-2 text-xs text-[#414863]">서울 전역 · 주요 역 {seoulStations.length}곳</div>
    <div className="absolute bottom-5 right-4 flex flex-col rounded-xl border border-[#d7dae5] bg-white shadow-sm">
      <button aria-label="서울 지도 확대" onClick={() => setScale(Math.min(3, scale + .5))} className={`${cx} flex w-11 items-center justify-center`}><Icon name="plus" className="h-4 w-4" /></button>
      <button aria-label="서울 지도 축소" onClick={() => setScale(Math.max(1, scale - .5))} className={`${cx} flex w-11 items-center justify-center border-t border-[#dee0ea]`}><Icon name="minus" className="h-4 w-4" /></button>
    </div>
    <button onClick={() => setList(!list)} aria-expanded={list} className={`${cx} absolute bottom-5 left-4 flex items-center gap-2 rounded-full border border-[#d7dae5] bg-white px-4 text-sm font-medium`}><Icon name="train" className="h-4 w-4" />{list ? '목록 닫기' : '역 목록 보기'}</button>
    {list && <div className="absolute inset-x-4 bottom-20 top-16 z-10 flex flex-col rounded-2xl border border-[#d7dae5] bg-white p-4 shadow-lg"><input aria-label="서울 역 이름 검색" placeholder="역 이름 검색" value={filter} onChange={e => setFilter(e.target.value)} className="mb-2 min-h-11 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-700" /><div className="overflow-y-auto">{seoulStations.filter(s => s.name.includes(filter)).map(s => <button key={s.name} onClick={() => onSelect(s)} className={`${cx} flex w-full items-center justify-between border-b border-slate-100 py-3 text-left text-sm`}><span>{s.name}역<span className="mt-1 block text-xs text-slate-600">{s.lines}</span></span><Icon name="chevron" className="h-4 w-4" /></button>)}</div></div>}
  </div>;
}

export default function App() {
  const [logoError, setLogoError] = useState(false);
  const [tab, setTab] = useState('home');
  const [floor, setFloor] = useState('B1');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('exit');
  const [stage, setStage] = useState<'idle' | 'detail' | 'route' | 'guide' | 'report'>('idle');
  const [saved, setSaved] = useState<string[]>(() => readLocal('subnote-saved', []));
  const [notice, setNotice] = useState('');
  const profilePreviousTab = useRef('home');
  const [locationOpen, setLocationOpen] = useState(false);
  const [origin, setOrigin] = useState('10번 출구 앞');
  const [step, setStep] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [avoidStairs, setAvoidStairs] = useState(false);
  const [report, setReport] = useState('위치가 달라요');
  const [station, setStation] = useState<SeoulStation | null>(null);
  const homeScroll = useRef<HTMLDivElement>(null);
  const returnToMap = useRef(false);
  const handleDrag = useRef<{ y: number; scroll: number; moved: boolean } | null>(null);
  const ignoreHandleClick = useRef(false);
  useEffect(() => {
    if (tab === 'home' && !station && homeScroll.current) {
      homeScroll.current.scrollTop = returnToMap.current ? homeScroll.current.clientHeight : 0;
    }
  }, [tab, station]);
  const scrollHome = (map: boolean) => {
    const el = homeScroll.current;
    el?.scrollTo({ top: map ? el.clientHeight : 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const mapHandle = (map: boolean) => <button
    aria-label={map ? '바를 아래로 내려 AI 홈으로 돌아가기' : '바를 잡고 위로 올려 서울 지도 보기'}
    onPointerDown={e => {
      handleDrag.current = { y: e.clientY, scroll: homeScroll.current?.scrollTop || 0, moved: false };
      ignoreHandleClick.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => {
      const start = handleDrag.current;
      if (!start || !homeScroll.current) return;
      const delta = start.y - e.clientY;
      if (Math.abs(delta) > 5) start.moved = true;
      homeScroll.current.scrollTop = start.scroll + delta;
    }}
    onPointerUp={e => {
      const start = handleDrag.current;
      if (!start) return;
      const delta = start.y - e.clientY;
      ignoreHandleClick.current = start.moved;
      if (start.moved) scrollHome(Math.abs(delta) > 45 ? delta > 0 : map);
      handleDrag.current = null;
    }}
    onPointerCancel={() => { handleDrag.current = null; ignoreHandleClick.current = true; scrollHome(map); }}
    onClick={() => { if (!ignoreHandleClick.current) scrollHome(!map); }}
    onWheel={e => { if (Math.abs(e.deltaY) > 10) scrollHome(e.deltaY > 0); }}
    onKeyDown={e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); scrollHome(e.key === 'ArrowUp'); } }}
    className={`${cx} group mt-1 flex min-h-16 w-full touch-none shrink-0 cursor-grab flex-col items-center justify-center gap-2 rounded-[22px] border border-white bg-white/70 py-2 text-xs text-[#4b526d] shadow-[0_3px_18px_#535b8810] backdrop-blur-md active:cursor-grabbing`}>
    <span className="h-1 w-10 rounded-full bg-[#8d97c7] transition-all group-hover:w-14" />
    <span className="flex items-center gap-2"><Icon name={map ? 'spark' : 'map'} className="h-3.5 w-3.5" />{map ? '바를 아래로 내려 AI에게 질문하기' : '바를 잡고 위로 올려 서울 지도 보기'}</span>
  </button>;
  const openStation = (s: SeoulStation) => {
    returnToMap.current = true;
    setStation(s);
    setFloor('B1');
    setStage('idle');
    if (s.indoor) setTab('map');
  };
  const place = places.find(p => p.id === selected)!;
  const selectPlace = (id: string, next: 'detail' | 'route' = 'detail') => { setSelected(id); setFloor(places.find(p => p.id === id)!.floor); setStage(next); setTab('map'); setNotice(''); setStep(0); };
  const request = () => {
    if (!query.trim()) { setNotice('목적지나 필요한 시설을 입력해 주세요.'); return; }
    const id = /화장실/.test(query) ? 'toilet' : /환승|2호선|잠실/.test(query) ? 'train' : /커피|카페/.test(query) && !/출구/.test(query) ? 'coffee' : 'exit';
    selectPlace(id, 'route');
  };
  const toggleSave = () => {
    const next = saved.includes(selected) ? saved.filter(id => id !== selected) : [...saved, selected];
    setSaved(next);
    try { localStorage.setItem('subnote-saved', JSON.stringify(next)); setNotice(next.includes(selected) ? '이 기기에 장소를 저장했어요.' : '저장을 해제했어요.'); } catch { setNotice('브라우저에서 저장을 허용하지 않아 이번 방문에만 유지됩니다.'); }
  };
  const submitReport = () => {
    try {
      const reports = readLocal<unknown[]>('subnote-reports', []);
      localStorage.setItem('subnote-reports', JSON.stringify([...reports, { place: place.name, reason: report, date: new Date().toISOString() }]));
      setNotice('제보를 이 기기에 보관했어요. 운영 서버로 전송되지는 않습니다.');
    } catch { setNotice('저장 공간에 접근할 수 없어 제보를 보관하지 못했어요.'); }
    setStage('detail');
  };
  const navs: { id: string; label: string; icon: IconName }[] = [
    { id: 'home', label: '홈', icon: 'home' },
    { id: 'map', label: '실내 지도', icon: 'map' },
    { id: 'saved', label: '저장', icon: 'bookmark' },
  ];
  const quickLinks = [
    { id: 'exit', label: '출구 찾기', icon: 'exit', color: 'bg-[#e5e8f3] text-[#263675]' },
    { id: 'train', label: '빠른 환승', icon: 'train', color: 'bg-[#edf0fa] text-[#566b9e]' },
    { id: 'toilet', label: '화장실', icon: 'toilet', color: 'bg-[#f2edfa] text-[#7a6095]' },
    { id: 'coffee', label: '커피', icon: 'coffee', color: 'bg-[#f8efdf] text-[#936c35]' },
  ] as const;
  const primary = `${cx} flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-[#4b64ad] to-[#7266af] px-4 text-base font-semibold text-white shadow-[0_6px_16px_#5365a529] active:brightness-95`;
  const locationPicker = <div className="rounded-2xl border border-[#e0e2e9] bg-white p-4">
    <button onClick={() => setLocationOpen(!locationOpen)} aria-expanded={locationOpen} className={`${cx} flex w-full items-center gap-3 text-left`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaecf5] text-teal-800"><Icon name="locate" /></span>
      <span className="min-w-0 flex-1"><span className="block text-xs text-slate-600">설정한 출발 위치</span><span className="mt-1 block text-sm font-semibold">{origin}</span></span>
      <span className="text-xs text-slate-600">변경</span><Icon name="chevron" className="h-4 w-4" />
    </button>
    {locationOpen && <div className="mt-3 border-t border-[#e7e8ee] pt-2">{['10번 출구 앞', '지하상가 A구역', '2호선 개찰구 앞'].map(o =>
      <button key={o} onClick={() => { setOrigin(o); setLocationOpen(false); setNotice('출발 위치를 변경했어요. 지도 좌표는 예시입니다.'); }} className={`${cx} flex w-full items-center justify-between rounded-lg px-2 text-left text-sm hover:bg-teal-50`}>{o}{origin === o && <Icon name="check" className="h-4 w-4 text-teal-800" />}</button>
    )}</div>}
  </div>;
  const advance = () => {
    if (stage === 'guide') {
      if (step < 2) setStep(step + 1);
      else { setStage('idle'); setNotice('안내 체험을 마쳤어요. 실제 이동 안내가 아닙니다.'); }
    } else setStage(stage === 'route' ? 'guide' : 'route');
  };

  return <div className="min-h-dvh overflow-x-hidden bg-[#e9ecf5] font-sans text-[#28324c] selection:bg-teal-100 [&_*]:[scrollbar-width:none] [&_*::-webkit-scrollbar]:hidden md:py-8">
    <div className="relative mx-auto flex h-[874px] w-full max-w-[402px] flex-col overflow-hidden bg-[#fafbff] md:rounded-[32px] md:ring-[6px] md:ring-[#303952] md:shadow-[0_24px_80px_#262b3e26]">
      <header className="z-20 flex shrink-0 items-center justify-between border-b border-[#e6e9f3] bg-[#f8faff] px-6 pb-3 pt-[max(18px,env(safe-area-inset-top))]">
        <button aria-label="Subnote 홈" onClick={() => { returnToMap.current = false; setTab('home'); setStage('idle'); setStation(null); scrollHome(false); }} className={`${cx} flex items-center gap-2`}>
          {logoError ? <svg viewBox="0 0 144 60" className="h-[42px] w-[100px] shrink-0" role="img" aria-label="Subnote"><path d="M3 55V20Q3 5 18 5h28M15 55V25Q15 17 23 17h23M27 55V36q0-7 7-7h12" fill="none" stroke="#7dcbee" strokeWidth="8" /><text x="53" y="29" fontSize="25" fontWeight="700" fill="#111827">Sub</text><text x="43" y="54" fontSize="25" fontWeight="700" fill="#111827">note</text></svg> : <img src={subnoteLogo} alt="Subnote" width={100} height={43} onError={() => setLogoError(true)} className="h-[43px] w-[100px] object-contain" />}
        </button>
        <button aria-label="마이페이지" aria-pressed={tab === 'profile'} onClick={() => { if (tab !== 'profile') { profilePreviousTab.current = tab; setTab('profile'); setNotice(''); } }} className={`${cx} flex h-11 w-11 items-center justify-center rounded-full border border-[#ced6ec] bg-white text-[#536194] shadow-[0_3px_10px_#4d5f9010] hover:bg-[#eaf0ff]`}><Icon name="user" className="h-5 w-5" /></button>
      </header>

      <main key={tab} className={`relative min-h-0 flex-1 overscroll-contain ${tab === 'home' ? 'flex flex-col overflow-hidden' : 'overflow-y-auto'}`}>
        {notice && <div role="status" className="sticky top-0 z-30 mx-4 mb-2 flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-2 text-sm text-teal-900 shadow-sm"><span className="flex-1 leading-6">{notice}</span><button aria-label="알림 닫기" onClick={() => setNotice('')} className={`${cx} flex w-11 shrink-0 items-center justify-center`}><Icon name="close" className="h-4 w-4" /></button></div>}

        {tab === 'home' && (station ? <section className="flex-1 overflow-y-auto bg-[#f5f6fa] px-6 pb-6">
          <button onClick={() => setStation(null)} className={`${cx} mb-5 flex items-center gap-2 text-sm text-teal-900`}><Icon name="arrow" className="h-4 w-4 rotate-180" />서울 지도로 돌아가기</button>
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#e3e6f0] text-teal-800"><Icon name="train" className="h-7 w-7" /></span>
          <p className="mb-2 mt-6 text-xs tracking-widest text-[#525a77]">STATION DETAILS</p>
          <h1 className="text-[32px] font-semibold tracking-tight">{station.name}역</h1>
          <p className="mb-6 mt-2 text-sm text-slate-600">서울특별시 {station.area}</p>
          <div className="space-y-5 rounded-3xl border border-[#dbdde7] bg-white p-5">
            <div><h2 className="mb-2 text-sm text-slate-600">연결 노선</h2><p className="text-base font-semibold leading-7 text-teal-900">{station.lines}</p></div>
            <div className="border-t border-[#e2e4ec] pt-4"><h2 className="mb-2 text-sm text-slate-600">실내 지도</h2><p className="text-base font-medium">{station.indoor ? '지하상가 · 출구 · 편의시설 데모 지원' : '상세 실내 안내 준비 중'}</p><p className="mt-2 text-sm leading-6 text-slate-600">{station.indoor ? '강남역 B1·B2의 예시 실내 지도를 둘러보세요.' : '현재는 역 위치와 노선 기본 정보만 제공해요. 실내 데이터는 순차적으로 준비할 예정이에요.'}</p></div>
            <div className="border-t border-[#e2e4ec] pt-4 text-sm text-slate-600">위치 좌표<br /><span className="mt-2 block font-medium text-[#353b54]">{station.lat.toFixed(4)}, {station.lon.toFixed(4)}</span></div>
          </div>
          {station.indoor ? <button onClick={() => { setStation(null); setTab('map'); setStage('idle'); }} className={`${primary} mt-6`}>강남역 실내 지도 보기<Icon name="arrow" className="h-4 w-4" /></button> : <button onClick={() => setStation(null)} className={`${primary} mt-6`}>다른 역 둘러보기</button>}
          <p className="mt-4 text-xs leading-5 text-slate-600">프로토타입 기본 정보 · 실시간 운행 정보 미연결</p>
        </section> : <div ref={homeScroll} onScroll={e => { returnToMap.current = e.currentTarget.scrollTop > e.currentTarget.clientHeight / 2; }} className="min-h-0 flex-1 overflow-hidden overscroll-contain">
          <section aria-label="AI 질문 홈" className="relative isolate flex h-full min-h-[620px] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top_right,#cfe6ff_0%,transparent_48%),linear-gradient(155deg,#f7faff_12%,#f0edfc_65%,#f7faff_100%)] px-6 pb-4 pt-6">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-[-70px] -z-10 h-64 w-64 rounded-full border border-white/80 p-8"><div className="h-full w-full rounded-full border border-white/80 p-8"><div className="h-full w-full rounded-full bg-white/40" /></div></div>
            <div className="mb-5 flex shrink-0 items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 py-2 pl-2 pr-3 text-xs font-semibold text-[#46588a]"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5365a5] text-white"><Icon name="pin" className="h-3 w-3" /></span>강남역 <span className="h-3 w-px bg-[#d0d8eb]" />실내 지도 지원</span>
              <span className="flex h-10 w-10 rotate-[-8deg] items-center justify-center rounded-[14px] border border-white bg-linear-to-br from-[#c0e5ff] to-[#c7bdec] text-[#435c96] shadow-[0_5px_16px_#6476ad18]"><Icon name="spark" className="h-5 w-5" /></span>
            </div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-wide text-[#525976]"><span className="h-px w-5 bg-[#8998c2]" />지하에서도, 당신의 방향으로</div>
            <h1 className="text-[26px] font-semibold leading-[1.5] tracking-[-1.3px]">현재 위치는 <span className="text-[#4e66ac]">강남역</span>이에요.<br /><span className="text-[32px] font-bold tracking-[-1.5px]">어디로 갈까요?</span></h1>
            <p className="mb-5 mt-2 text-sm leading-6 text-[#4d5470]">강남역은 실내 지도를 지원하는 위치에요.</p>
              <form onSubmit={e => { e.preventDefault(); request(); }} className="shrink-0 rounded-[24px] border border-[#c5cfeb] bg-white p-4 shadow-[0_8px_28px_#596ba51a,0_2px_4px_#596ba508] focus-within:ring-2 focus-within:ring-teal-700">
                <label htmlFor="request" className="sr-only">AI에게 목적지나 필요한 시설 질문하기</label>
                <textarea id="request" rows={2} value={query} onChange={e => setQuery(e.target.value)} className="w-full resize-none bg-transparent text-base leading-7 outline-none" />
                <div className="mt-2 flex items-center justify-between border-t border-[#eff1f8] pt-2"><span className="flex items-center gap-1.5 text-xs font-medium text-[#505772]"><Icon name="spark" className="h-3.5 w-3.5 text-[#6077b9]" />gpt - 6<span className="ml-1 rounded-full bg-[#f0f3fc] px-2 py-1 text-xs" title="실제 모델 연결이 아닌 UI 데모입니다">데모</span></span><button aria-label="경로 찾기" className={`${cx} flex h-11 w-11 items-center justify-center rounded-[15px] bg-linear-to-br from-[#4f72b9] to-[#7664b0] text-white shadow-[0_4px_10px_#6176b436] transition-transform active:scale-95`}><Icon name="arrow" /></button></div>
              </form>
              <div className="mb-2 mt-5 flex shrink-0 items-center justify-between"><h2 className="text-sm font-semibold text-[#3f4b70]">이렇게 물어보세요</h2><span className="text-xs tracking-wide text-[#626b88]">QUICK ASK</span></div>
              <div aria-label="질문 예시" className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pb-3">
                {[
                  { title: '개찰구 밖으로 나가지 않고', icon: 'toilet' as IconName, color: 'bg-[#e7efff] text-[#4c67a4]', text: '홍대역까지 가는데 도중에 화장실을 들리고 싶어 개찰구 안에 화장실이 있는 역을 찾아줘' },
                  { title: '가는 길에 꽃 한 송이', icon: 'flower' as IconName, color: 'bg-[#f2e9fa] text-[#87609d]', text: '홍대역까지 가는 도중에 꽃을 사고 싶어 역 안에 꽃집이 있는 역을 찾아줘' },
                  { title: '배터리가 부족할 때', icon: 'bolt' as IconName, color: 'bg-[#fff3db] text-[#88652f]', text: '홍대역까지 가는 도중에 휴대폰을 충전하고 싶어 충전할 수 있는 장소가 있는 역을 알려줘' },
                ].map(example => <button key={example.text} onClick={() => { setQuery(example.text); document.getElementById('request')?.focus(); }} className={`${cx} group flex w-full items-start gap-3 rounded-[20px] border border-white bg-white/85 px-3.5 py-3 text-left shadow-[0_2px_8px_#5b608008] hover:border-[#bac8e7] hover:bg-white`}>
                  <span className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${example.color}`}><Icon name={example.icon} className="h-[18px] w-[18px]" /></span>
                  <span className="min-w-0 flex-1"><span className="mb-1 block text-xs font-semibold text-[#555f80]">{example.title}</span><span className="block text-sm leading-6 text-[#414a64]">{example.text}</span></span><Icon name="arrow" className="mt-2 h-3.5 w-3.5 -rotate-45 text-[#586a98] transition-transform group-hover:translate-x-0.5" />
                </button>)}
              </div>
              {mapHandle(false)}
          </section>
          <section aria-label="서울 전체 지도 탐색" className="flex h-full min-h-[620px] flex-col bg-white">
            {mapHandle(true)}
            <div className="flex shrink-0 items-center justify-between border-b border-[#d7dae5] bg-[#f4f5fa] px-5 py-3"><div><h2 className="text-lg font-semibold">서울, 어디로 갈까요?</h2><p className="mt-1 text-xs text-slate-600">역 포인트를 누르면 실내 상세로 이동해요.</p></div><button aria-label="AI 질문 홈으로 돌아가기" onClick={() => scrollHome(false)} className={`${cx} flex w-11 items-center justify-center rounded-full bg-white text-teal-800`}><Icon name="spark" /></button></div>
            <div className="min-h-0 flex-1"><SeoulMap onSelect={openStation} /></div>
            <p className="shrink-0 px-5 py-3 text-xs leading-5 text-slate-600">첨부 지도 위 주요 28개 역 · 포인트 위치는 근사치<br />강남역 실내 데모 지원 · AI·측위 미연결</p>
          </section>
        </div>)}

        {tab === 'profile' && <section className="px-6 pb-8 pt-2">
          <button onClick={() => setTab(profilePreviousTab.current)} className={`${cx} mb-5 flex items-center gap-2 text-sm text-teal-900`}><Icon name="arrow" className="h-4 w-4 rotate-180" />돌아가기</button>
          <h1 className="text-[28px] font-semibold tracking-tight">마이페이지</h1>
          <p className="mb-6 mt-2 text-sm text-slate-600">나만의 지하 여행을 한눈에 모아보세요.</p>
          <div className="flex items-center gap-4 rounded-[24px] border border-[#dce3f6] bg-linear-to-br from-[#e0efff] to-[#ebe3f8] p-5 shadow-[0_6px_20px_#6875ac12]">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-teal-800"><Icon name="user" className="h-7 w-7" /></span>
            <div><h2 className="text-lg font-semibold">반가워요, 여행자님</h2><p className="mt-1 text-sm text-[#4f5671]">로그인 없이 이용하는 게스트 모드</p></div>
          </div>
          <button onClick={() => setTab('saved')} className={`${cx} mt-6 flex w-full items-center gap-3 rounded-2xl border border-[#dcdee8] bg-white p-5 text-left`}>
            <Icon name="bookmark" className="h-5 w-5 text-teal-800" /><span className="flex-1 text-base font-medium">저장한 장소</span><span className="text-base font-semibold text-teal-800">{saved.length}</span><Icon name="chevron" className="h-4 w-4 text-slate-600" />
          </button>
          <section className="mt-7 rounded-[24px] border border-[#dcdee8] bg-white p-5">
            <h2 className="mb-4 text-base font-semibold">앱 정보</h2>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-600">버전</dt><dd className="font-medium">Subnote 프리뷰 1.0</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-600">실내 지도 지원</dt><dd className="font-medium">강남역 · 데모</dd></div>
              <div className="border-t border-[#e0e2eb] pt-4"><dt className="mb-2 font-medium">내 데이터 안내</dt><dd className="leading-6 text-slate-600">저장한 장소와 제보는 현재 브라우저에만 보관돼요. 계정 동기화와 서버 전송은 지원하지 않습니다.</dd></div>
            </dl>
          </section>
          <p className="mt-5 text-xs leading-5 text-slate-600">예시 데이터 기반 프로토타입입니다.<br />실시간 AI와 실내 위치 추적은 연결되지 않았습니다.</p>
        </section>}

        {tab === 'saved' && <section className="px-6 pb-8 pt-4">
          <span className="text-xs font-medium tracking-wider text-[#565d7b]">MY PLACES</span>
          <h1 className="mb-2 mt-3 text-[28px] font-semibold tracking-tight">다음에도, 헤매지 않도록.</h1>
          <p className="text-sm leading-6 text-slate-600">자주 찾는 장소를 가까이 두세요.<br />저장한 장소는 이 브라우저에만 보관돼요.</p>
          <div className="mb-2 mt-8 flex items-center gap-2 text-base font-semibold">저장한 장소<span className="text-teal-700">{saved.length}</span></div>
          {saved.length ? saved.map(id => {
            const p = places.find(v => v.id === id);
            if (!p) return null;
            return <button key={id} onClick={() => selectPlace(id)} className={`${cx} flex w-full items-center gap-3 border-b border-[#e2e4eb] py-5 text-left`}><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eceef4] text-teal-800"><Icon name={p.icon} /></span><span className="min-w-0 flex-1"><span className="font-semibold">{p.name}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{p.floor} · {p.detail}</span></span><Icon name="chevron" className="h-4 w-4" /></button>;
          }) : <div className="mt-6 rounded-[24px] bg-[#edeff5] px-6 py-12 text-center"><span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-teal-800"><Icon name="bookmark" className="h-7 w-7" /></span><h2 className="font-semibold">나만의 장소를 모아보세요</h2><p className="mb-6 mt-2 text-sm leading-6 text-slate-600">지도에서 장소를 선택하고<br />저장 버튼을 눌러주세요.</p><button onClick={() => setTab('map')} className={primary}>지도에서 찾아보기<Icon name="arrow" className="h-4 w-4" /></button></div>}
        </section>}

        {tab === 'map' && <div className="flex min-h-full flex-col bg-[#ecedf3]">
          <div className="flex items-center justify-between border-b border-[#dbdde7] bg-[#fcfcff] px-5 py-2"><button onClick={() => { returnToMap.current = true; setStation(null); setTab('home'); }} className={`${cx} flex items-center gap-2 text-sm font-medium text-teal-900`}><Icon name="arrow" className="h-4 w-4 rotate-180" />서울 지도로</button><span className="text-sm font-semibold">강남역 실내 상세</span></div>
          <section aria-label="강남역 실내 지도" className="relative min-h-[310px] flex-1">
            <div className="absolute inset-x-5 top-3 z-10 flex items-center justify-between">
              <span className="rounded-full border border-[#d8dbe5] bg-white px-3 py-2 text-xs text-[#4b526d]">강남역 실내 · 예시 지도</span>
              <div className="flex rounded-xl border border-[#d8dbe5] bg-white p-1">{['B1', 'B2'].map(f => <button key={f} aria-pressed={floor === f} onClick={() => setFloor(f)} className={`${cx} rounded-lg px-3 text-sm font-semibold ${floor === f ? 'bg-[#5365a5] text-white' : 'text-slate-600'}`}>{f}</button>)}</div>
            </div>
            <div className="h-[355px] pt-9"><StationMap floor={floor} selected={selected} route={stage === 'route' || stage === 'guide'} zoom={zoom} onSelect={selectPlace} /></div>
            <div className="absolute bottom-5 right-5 flex overflow-hidden rounded-xl border border-[#d7dae4] bg-white shadow-sm">
              <button aria-label="지도 축소" onClick={() => setZoom(Math.max(.7, zoom - .15))} className={`${cx} flex w-11 items-center justify-center border-r border-[#dbdee8]`}><Icon name="minus" className="h-4 w-4" /></button>
              <button aria-label="지도 확대" onClick={() => setZoom(Math.min(1.6, zoom + .15))} className={`${cx} flex w-11 items-center justify-center`}><Icon name="plus" className="h-4 w-4" /></button>
            </div>
          </section>
          <section aria-label="장소 및 경로 안내" className="relative z-10 rounded-t-[30px] bg-[#fcfcff] px-6 pb-6 pt-3 shadow-[0_-8px_30px_#353a4e08]">
            <div className="mx-auto mb-5 h-1 w-9 rounded-full bg-[#c9cdda]" />
            {stage === 'idle' ? <>
              <h1 className="text-[22px] font-semibold tracking-tight">어디를 찾고 계세요?</h1>
              <p className="mb-4 mt-2 text-sm text-slate-600">필요한 장소를 선택하면 안내해 드릴게요.</p>
              <div className="mb-4 grid grid-cols-2 gap-2">{quickLinks.map(p => <button key={p.id} onClick={() => selectPlace(p.id)} className={`${cx} flex items-center gap-2 rounded-2xl bg-[#edeff5] px-4 py-3 text-sm font-medium`}><Icon name={p.icon} className="h-4 w-4 text-teal-800" />{p.label}</button>)}</div>
              {locationPicker}
            </> : <>
              <div className="flex items-start gap-2"><div className="min-w-0 flex-1">
                <p className="mb-2 text-xs font-medium text-teal-800">{stage === 'route' ? '당신을 위한 추천 경로' : stage === 'guide' ? `안내 체험 · ${step + 1} / 3` : stage === 'report' ? '더 정확한 안내를 위해' : `${place.floor} · ${place.type} · 개찰구 ${selected === 'train' ? '안' : '밖'}`}</p>
                <h1 className="text-[23px] font-semibold leading-snug tracking-tight">{stage === 'guide' ? ['앞쪽 통로로 직진하세요', '표지판을 따라 이동하세요', `${place.name}에 도착했어요`][step] : stage === 'report' ? '어떤 정보가 다른가요?' : stage === 'route' && selected === 'exit' ? '커피 한 잔, 그리고 11번 출구' : place.name}</h1>
              </div><button aria-label="안내 카드 닫기" onClick={() => setStage('idle')} className={`${cx} -mr-2 -mt-1 flex w-11 shrink-0 items-center justify-center text-slate-600`}><Icon name="close" /></button></div>
              {stage === 'report' ? <>
                <p className="my-3 text-sm leading-6 text-slate-600">{place.name}에 대한 제보예요.<br />제보는 서버 전송 없이 이 기기에만 보관됩니다.</p>
                <div className="my-4 space-y-2">{['위치가 달라요', '이용할 수 없어요', '통로가 막혔어요'].map(r => <button key={r} aria-pressed={report === r} onClick={() => setReport(r)} className={`${cx} flex w-full items-center justify-between rounded-xl border px-4 py-2 text-sm ${r === report ? 'border-teal-700 bg-teal-50 text-teal-900' : 'border-[#dbdde7] text-slate-600'}`}>{r}{r === report && <Icon name="check" className="h-4 w-4" />}</button>)}</div>
                <button onClick={submitReport} className={primary}>제보 보관하기</button>
              </> : <>
                <p className="mb-4 mt-3 text-sm leading-6 text-slate-600">{stage === 'guide' ? `${origin}에서 ${place.name}까지 · 실제 위치 추적이 아닌 안내 체험입니다.` : stage === 'route' ? `${origin} 출발 · ${selected === 'exit' ? '커피 경유 포함' : place.detail}` : place.detail}</p>
                {stage === 'route' && <div className="mb-4 rounded-2xl bg-[#edeff5] p-4"><div className="flex items-center gap-2 text-sm"><Icon name="pin" className="h-4 w-4 text-teal-800" /><span className="flex-1">{origin}</span><span className="text-xs text-slate-600">출발</span></div>{selected === 'exit' && <div className="ml-2 border-l border-dashed border-[#babecf] py-3 pl-6 text-sm text-[#555d7b]">커피 한 잔 · 경유</div>}<div className={`flex items-center gap-2 text-sm font-semibold ${selected === 'exit' ? '' : 'mt-4'}`}><Icon name={place.icon} className="h-4 w-4 text-teal-800" />{place.name}</div><button aria-pressed={avoidStairs} onClick={() => setAvoidStairs(!avoidStairs)} className={`${cx} mt-3 flex items-center gap-2 text-sm text-teal-900`}><span className={`flex h-5 w-5 items-center justify-center rounded border ${avoidStairs ? 'border-teal-700 bg-teal-700 text-white' : 'border-[#838aa8] bg-white'}`}>{avoidStairs && <Icon name="check" className="h-3 w-3" />}</span>계단 피하기 요청</button><p className="text-xs leading-5 text-slate-600">{avoidStairs ? '접근성 경로는 실측 검증 전입니다.' : '실제 이동 시간·경로는 실측 전입니다.'}</p></div>}
                {stage === 'guide' && <div className="mb-5 flex gap-2">{[0, 1, 2].map(s => <div key={s} className={`h-1.5 flex-1 rounded-full ${s <= step ? 'bg-teal-700' : 'bg-[#dde0ea]'}`} />)}</div>}
                <div className="flex gap-2"><button onClick={advance} className={`${primary} flex-1`}>{stage === 'guide' ? step === 2 ? '안내 마치기' : '다음 안내' : stage === 'route' ? '안내 시작하기' : '여기로 안내'}<Icon name="arrow" className="h-4 w-4" /></button><button aria-label={saved.includes(selected) ? '장소 저장 해제' : '장소 저장'} aria-pressed={saved.includes(selected)} onClick={toggleSave} className={`${cx} flex w-14 shrink-0 items-center justify-center rounded-2xl border border-[#d6d9e5] ${saved.includes(selected) ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}><Icon name={saved.includes(selected) ? 'check' : 'bookmark'} /></button></div>
                {stage === 'detail' && <button onClick={() => setStage('report')} className={`${cx} mt-2 flex w-full items-center justify-center gap-1.5 text-sm text-slate-600`}><Icon name="flag" className="h-4 w-4" />정보가 달라요</button>}
              </>}
            </>}
          </section>
        </div>}
        {tab === 'saved' && <p className="px-6 pb-6 pt-1 text-xs leading-5 text-[#575f7d]">강남역 한 곳부터, 더 세심하게.<br />예시 데이터 기반 프리뷰 · AI·실내 측위 미연결</p>}
      </main>

      <nav aria-label="주요 메뉴" className="z-30 flex shrink-0 border-t border-[#e1e3eb] bg-[#fcfcff] px-6 pb-[max(10px,env(safe-area-inset-bottom))] pt-3">
        {navs.map(n => <button key={n.id} onClick={() => { setTab(n.id); setStage('idle'); setNotice(''); setStation(null); }} aria-pressed={tab === n.id} className={`${cx} flex flex-1 flex-col items-center gap-1.5 rounded-2xl pb-1 text-xs ${tab === n.id ? 'font-semibold text-[#3e5088]' : 'text-[#585f7e]'}`}><span className={`flex h-9 w-14 items-center justify-center rounded-[14px] transition-all ${tab === n.id ? 'bg-[#34446e] text-white shadow-[0_3px_8px_#34446e26]' : ''}`}><Icon name={n.icon} className="h-5 w-5" /></span>{n.label}</button>)}
      </nav>
    </div>
  </div>;
}
