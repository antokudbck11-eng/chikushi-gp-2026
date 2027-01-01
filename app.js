const cfg = window.GP_CONFIG || {
  tournament: {
    name: "筑紫グランプリ2026",
    dateText: "2027.01.16 SAT",
    venue: "とびうめアリーナ",
    organizer: "",
    feeNote: "",
    lunchNote: ""
  },
  teams: [],
  rules: { pointsWin: 2, pointsDraw: 1, pointsLoss: 0 },
  sponsors: [],
  adminPin: ""
};

const titleEl = document.getElementById("site-title");
if (titleEl) titleEl.textContent = "筑紫グランプリ2026";
const metaEl = document.getElementById("site-meta");
if (metaEl) {
  const dateSpan = document.createElement("span");
  dateSpan.className = "meta-date";
  dateSpan.textContent = cfg.tournament.dateText;
  const venueSpan = document.createElement("span");
  venueSpan.className = "meta-venue";
  venueSpan.textContent = cfg.tournament.venue;
  metaEl.replaceChildren(dateSpan, venueSpan);
}

// Theme
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("cgp-theme", next); } catch (e) {}
});

// 画像読み込み（二重拡張子 banner.jpg.jpg / venue.jpg.jpg にも対応）
function applyImageWithFallback(imgEl, candidates, onExhaust) {
  if (!imgEl) return;
  let i = 0;
  const next = () => {
    if (i >= candidates.length) {
      imgEl.style.display = "none";
      if (onExhaust) onExhaust();
      return;
    }
    imgEl.src = candidates[i++];
  };
  imgEl.addEventListener("error", next);
  next();
}

const bannerCandidates = [
  "./banner.jpg",
  "./banner.jpg.jpg",
  `./${encodeURIComponent("グランプリ幕.jpg")}`
];
applyImageWithFallback(document.getElementById("hero-img"), bannerCandidates, () => {
  document.getElementById("hero-banner")?.classList.add("hidden");
});

const introCandidates = [
  "./top.jpg",
  ...bannerCandidates
];
applyImageWithFallback(document.getElementById("intro-img"), introCandidates, () => {
  const introImg = document.getElementById("intro-img");
  if (introImg) introImg.style.display = "none";
});

  // Intro is managed by index.html to avoid competing timers.

// チーム所属（県名）マップ＆県別メタリックバッジ
const prefMap = new Map((cfg.teams || []).map((t) => [t.name, t.pref || ""]));
const KNOWN_PREFS = new Set([
  "福岡県", "長崎県", "山口県", "宮崎県",
  "大分県", "佐賀県", "島根県", "広島県"
]);
const prefBadge = (name) => {
  const p = prefMap.get(name);
  if (!p) return "";
  const attr = KNOWN_PREFS.has(p) ? ` data-pref="${p}"` : "";
  return `<span class="pref-badge"${attr}>${p.replace(/県$/, "")}</span>`;
};
const TOURNAMENT_PREF_STYLES = {
  "福岡県": { id: "fukuoka", colors: ["#ff6b81", "#c81e3a", "#7f1d1d"], stroke: "rgba(255,205,210,.75)", text: "#fff" },
  "長崎県": { id: "nagasaki", colors: ["#60a5fa", "#1d4ed8", "#1e3a8a"], stroke: "rgba(191,219,254,.75)", text: "#fff" },
  "山口県": { id: "yamaguchi", colors: ["#4ade80", "#15803d", "#14532d"], stroke: "rgba(187,247,208,.75)", text: "#fff" },
  "宮崎県": { id: "miyazaki", colors: ["#fdba74", "#ea580c", "#7c2d12"], stroke: "rgba(254,215,170,.75)", text: "#fff" },
  "大分県": { id: "oita", colors: ["#f9a8d4", "#db2777", "#831843"], stroke: "rgba(251,207,232,.75)", text: "#fff" },
  "佐賀県": { id: "saga", colors: ["#fef08a", "#eab308", "#854d0e"], stroke: "rgba(254,249,195,.85)", text: "#fff" },
  "島根県": { id: "shimane", colors: ["#f1f5f9", "#94a3b8", "#475569"], stroke: "rgba(255,255,255,.85)", text: "#fff" },
  "広島県": { id: "hiroshima", colors: ["#fde68a", "#d97706", "#78350f"], stroke: "rgba(254,243,199,.85)", text: "#fff" },
  default: { id: "default", colors: ["#64748b", "#334155", "#64748b"], stroke: "rgba(255,255,255,.38)", text: "#fff" }
};

// Supabase
const sb = (window.supabase && cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey)
  ? window.supabase.createClient(cfg.supabase.url, cfg.supabase.anonKey)
  : null;

const HEADER_STATUS_OPTIONS = {
  before: { label: "LIVE速報前", cssClass: "status-before" },
  live: { label: "LIVE 速報中", cssClass: "status-live" },
  final: { label: "結果確定", cssClass: "status-final" }
};
let headerStatusMode = "live";
function applyHeaderStatus(mode = headerStatusMode) {
  const pill = document.getElementById("live-status");
  const label = document.getElementById("live-status-label");
  if (!pill || !label) return;
  const status = HEADER_STATUS_OPTIONS[mode];
  if (!status) throw new Error(`Invalid header status: ${mode}`);
  headerStatusMode = mode;
  pill.classList.remove(...Object.values(HEADER_STATUS_OPTIONS).map((option) => option.cssClass));
  pill.classList.add(status.cssClass);
  pill.setAttribute("aria-label", status.label);
  pill.title = status.label;
  label.textContent = status.label;
  const dot = pill.querySelector(".live-dot");
  if (dot) dot.hidden = false;
  document.querySelectorAll("[data-header-status]").forEach((button) => {
    const selected = button.dataset.headerStatus === mode;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}
async function refreshHeaderStatus() {
  if (!sb) return;
  try {
    const { data, error } = await sb.from("site_status").select("mode").eq("id", "header").maybeSingle();
    if (error) throw error;
    if (!data || !HEADER_STATUS_OPTIONS[data.mode]) throw new Error("Header status is missing or invalid");
    applyHeaderStatus(data.mode);
  } catch (error) {
    console.error("ヘッダー表示状態を読み込めませんでした", error);
  }
}

async function loadVisitorCount() {
  const counter = document.getElementById("visitor-counter");
  const countEl = document.getElementById("visitor-count");
  if (!counter || !countEl) return;

  const showError = (error) => {
    countEl.textContent = "—";
    counter.title = "訪問者数を取得できません";
    console.warn("訪問者カウンターを読み込めませんでした", error);
  };

  if (!sb) {
    showError(new Error("Supabase is not configured"));
    return;
  }

  let visitorId;
  try {
    visitorId = localStorage.getItem("cgp-visitor-id");
    if (!visitorId) {
      if (!window.crypto?.randomUUID) throw new Error("Secure UUID generation is unavailable");
      visitorId = window.crypto.randomUUID();
      localStorage.setItem("cgp-visitor-id", visitorId);
    }
  } catch (error) {
    showError(error);
    return;
  }

  try {
    const { data, error } = await sb.rpc("register_site_visitor", { p_visitor_id: visitorId });
    if (error) throw error;
    const count = Number(data);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid visitor count returned");
    countEl.textContent = count.toLocaleString("ja-JP");
    counter.title = "このブラウザーを含む累計訪問者数";
  } catch (error) {
    showError(error);
  }
}
loadVisitorCount();

// Excel「ｽｹｼﾞｭｰﾙ」準拠：大会・アップ・休憩イベント
const CEREMONY_SCHEDULE = [
  { time: "08:00", label: "開場", courtA: "", courtB: "" },
  {
    time: "08:20",
    label: "アップ（第1部）",
    courtA: "RISING / 周船寺 / あいあい / 高取 / リトル",
    courtB: "香住丘 / 福津 / 飯倉 / 添田 / 安徳"
  },
  {
    time: "08:30",
    label: "アップ（第2部）",
    courtA: "大村 / 富任 / 勝山 / 三股 / 高蔵",
    courtB: "オオハタ / シュネル / 亀山南 / ADVANCE / 八雲"
  },
  { time: "08:40", label: "監督会議", courtA: "", courtB: "" },
  { time: "08:45", label: "開会式", courtA: "", courtB: "" },
  { time: "12:00", label: "昼食（1次リーグ結果）", courtA: "", courtB: "" },
  { time: "15:05", label: "休憩（トーナメント確認）", courtA: "", courtB: "" },
  { time: "17:30", label: "閉会式", courtA: "", courtB: "" }
];

// Excel「ｽｹｼﾞｭｰﾙ」準拠：Aコート50試合・Bコート50試合（時刻完全一致）
const SCHEDULE_BY_COURT = {
  A: [
    { no: 1, time: "09:00", stage: "league1", group: "A", a: "RISING SUN", b: "大村BLAZE" },
    { no: 2, time: "09:09", stage: "league1", group: "A", a: "富任ドッジボールクラブ", b: "周船寺エンジェルス" },
    { no: 3, time: "09:18", stage: "league1", group: "A", a: "オオハタブレイカーズ", b: "シュネル鍋島" },
    { no: 4, time: "09:27", stage: "league1", group: "A", a: "ゴールデンファイターズ亀山南", b: "香住丘" },
    { no: 5, time: "09:36", stage: "league1", group: "A", a: "RISING SUN", b: "あいあいモンキーズ" },
    { no: 6, time: "09:45", stage: "league1", group: "A", a: "大村BLAZE", b: "富任ドッジボールクラブ" },
    { no: 7, time: "09:54", stage: "league1", group: "A", a: "オオハタブレイカーズ", b: "福津フェニックス" },
    { no: 8, time: "10:03", stage: "league1", group: "A", a: "シュネル鍋島", b: "ゴールデンファイターズ亀山南" },
    { no: 9, time: "10:12", stage: "league1", group: "A", a: "周船寺エンジェルス", b: "あいあいモンキーズ" },
    { no: 10, time: "10:21", stage: "league1", group: "A", a: "RISING SUN", b: "富任ドッジボールクラブ" },
    { no: 11, time: "10:30", stage: "league1", group: "A", a: "香住丘", b: "福津フェニックス" },
    { no: 12, time: "10:39", stage: "league1", group: "A", a: "オオハタブレイカーズ", b: "ゴールデンファイターズ亀山南" },
    { no: 13, time: "10:48", stage: "league1", group: "A", a: "大村BLAZE", b: "周船寺エンジェルス" },
    { no: 14, time: "10:57", stage: "league1", group: "A", a: "富任ドッジボールクラブ", b: "あいあいモンキーズ" },
    { no: 15, time: "11:06", stage: "league1", group: "A", a: "シュネル鍋島", b: "香住丘" },
    { no: 16, time: "11:15", stage: "league1", group: "A", a: "ゴールデンファイターズ亀山南", b: "福津フェニックス" },
    { no: 17, time: "11:24", stage: "league1", group: "A", a: "RISING SUN", b: "周船寺エンジェルス" },
    { no: 18, time: "11:33", stage: "league1", group: "A", a: "大村BLAZE", b: "あいあいモンキーズ" },
    { no: 19, time: "11:42", stage: "league1", group: "A", a: "オオハタブレイカーズ", b: "香住丘" },
    { no: 20, time: "11:51", stage: "league1", group: "A", a: "シュネル鍋島", b: "福津フェニックス" },
    { no: 21, time: "12:50", stage: "league2", group: "1位", a: "A1位", b: "B1位" },
    { no: 22, time: "12:59", stage: "league2", group: "1位", a: "C1位", b: "D1位" },
    { no: 23, time: "13:08", stage: "league2", group: "2位", a: "A2位", b: "B2位" },
    { no: 24, time: "13:17", stage: "league2", group: "2位", a: "C2位", b: "D2位" },
    { no: 25, time: "13:26", stage: "league2", group: "3位", a: "A3位", b: "B3位" },
    { no: 26, time: "13:35", stage: "league2", group: "1位", a: "A1位", b: "C1位" },
    { no: 27, time: "13:44", stage: "league2", group: "1位", a: "B1位", b: "D1位" },
    { no: 28, time: "13:53", stage: "league2", group: "2位", a: "A2位", b: "C2位" },
    { no: 29, time: "14:02", stage: "league2", group: "2位", a: "B2位", b: "D2位" },
    { no: 30, time: "14:11", stage: "league2", group: "3位", a: "A3位", b: "C3位" },
    { no: 31, time: "14:20", stage: "league2", group: "1位", a: "A1位", b: "D1位" },
    { no: 32, time: "14:29", stage: "league2", group: "1位", a: "B1位", b: "C1位" },
    { no: 33, time: "14:38", stage: "league2", group: "2位", a: "A2位", b: "D2位" },
    { no: 34, time: "14:47", stage: "league2", group: "2位", a: "B2位", b: "C2位" },
    { no: 35, time: "14:56", stage: "league2", group: "3位", a: "A3位", b: "D3位" },
    { no: 36, time: "15:15", stage: "tournament", group: "T1", a: "3位ー2", b: "4位ー1" },
    { no: 37, time: "15:24", stage: "tournament", group: "T1", a: "3位ー1", b: "2位ー3" },
    { no: 38, time: "15:33", stage: "tournament", group: "T1", a: "2位ー1", b: "1位ー4" },
    { no: 39, time: "15:42", stage: "tournament", group: "T1", a: "1位ー3", b: "2位ー2" },
    { no: 40, time: "15:51", stage: "tournament", group: "T2", a: "1位ー1", b: "A36勝者" },
    { no: 41, time: "16:00", stage: "tournament", group: "T2", a: "A37勝者", b: "1位ー2" },
    { no: 42, time: "16:09", stage: "tournament", group: "T2", a: "A40敗者", b: "A38敗者" },
    { no: 43, time: "16:18", stage: "tournament", group: "T2", a: "A39敗者", b: "A41敗者" },
    { no: 44, time: "16:27", stage: "tournament", group: "T3", a: "A40勝者", b: "A38勝者" },
    { no: 45, time: "16:36", stage: "tournament", group: "T3", a: "A39勝者", b: "A41勝者" },
    { no: 46, time: "16:45", stage: "tournament", group: "T3", a: "A36敗者", b: "A37敗者" },
    { no: 47, time: "16:54", stage: "tournament", group: "T3", a: "A42敗者", b: "A43敗者" },
    { no: 48, time: "17:03", stage: "tournament", group: "FINAL", a: "A42勝者", b: "A43勝者" },
    { no: 49, time: "17:12", stage: "tournament", group: "FINAL", a: "A44敗者", b: "A45敗者" },
    { no: 50, time: "17:21", stage: "tournament", group: "FINAL", a: "A44勝者", b: "A45勝者" }
  ],
  B: [
    { no: 1, time: "09:00", stage: "league1", group: "B", a: "高蔵パワードリーム", b: "勝山ドッジファイターズ" },
    { no: 2, time: "09:09", stage: "league1", group: "B", a: "三股ファイターズ", b: "高取ファイターズ" },
    { no: 3, time: "09:18", stage: "league1", group: "B", a: "飯倉シャイニングキッズ", b: "ADVANCE☆西大村" },
    { no: 4, time: "09:27", stage: "league1", group: "B", a: "八雲スターウォーカーズ", b: "添田フレンズ" },
    { no: 5, time: "09:36", stage: "league1", group: "B", a: "高蔵パワードリーム", b: "リトルWink" },
    { no: 6, time: "09:45", stage: "league1", group: "B", a: "勝山ドッジファイターズ", b: "三股ファイターズ" },
    { no: 7, time: "09:54", stage: "league1", group: "B", a: "飯倉シャイニングキッズ", b: "安徳フェニックス" },
    { no: 8, time: "10:03", stage: "league1", group: "B", a: "ADVANCE☆西大村", b: "八雲スターウォーカーズ" },
    { no: 9, time: "10:12", stage: "league1", group: "B", a: "高取ファイターズ", b: "リトルWink" },
    { no: 10, time: "10:21", stage: "league1", group: "B", a: "高蔵パワードリーム", b: "三股ファイターズ" },
    { no: 11, time: "10:30", stage: "league1", group: "B", a: "添田フレンズ", b: "安徳フェニックス" },
    { no: 12, time: "10:39", stage: "league1", group: "B", a: "飯倉シャイニングキッズ", b: "八雲スターウォーカーズ" },
    { no: 13, time: "10:48", stage: "league1", group: "B", a: "勝山ドッジファイターズ", b: "高取ファイターズ" },
    { no: 14, time: "10:57", stage: "league1", group: "B", a: "三股ファイターズ", b: "リトルWink" },
    { no: 15, time: "11:06", stage: "league1", group: "B", a: "ADVANCE☆西大村", b: "添田フレンズ" },
    { no: 16, time: "11:15", stage: "league1", group: "B", a: "八雲スターウォーカーズ", b: "安徳フェニックス" },
    { no: 17, time: "11:24", stage: "league1", group: "B", a: "高蔵パワードリーム", b: "高取ファイターズ" },
    { no: 18, time: "11:33", stage: "league1", group: "B", a: "勝山ドッジファイターズ", b: "リトルWink" },
    { no: 19, time: "11:42", stage: "league1", group: "B", a: "飯倉シャイニングキッズ", b: "添田フレンズ" },
    { no: 20, time: "11:51", stage: "league1", group: "B", a: "ADVANCE☆西大村", b: "安徳フェニックス" },
    { no: 21, time: "12:50", stage: "league2", group: "4位", a: "A４位", b: "B４位" },
    { no: 22, time: "12:59", stage: "league2", group: "4位", a: "C４位", b: "D４位" },
    { no: 23, time: "13:08", stage: "league2", group: "5位", a: "A５位", b: "B５位" },
    { no: 24, time: "13:17", stage: "league2", group: "5位", a: "C５位", b: "D５位" },
    { no: 25, time: "13:26", stage: "league2", group: "3位", a: "C３位", b: "D３位" },
    { no: 26, time: "13:35", stage: "league2", group: "4位", a: "A４位", b: "C４位" },
    { no: 27, time: "13:44", stage: "league2", group: "4位", a: "B４位", b: "D４位" },
    { no: 28, time: "13:53", stage: "league2", group: "5位", a: "A５位", b: "C５位" },
    { no: 29, time: "14:02", stage: "league2", group: "5位", a: "B５位", b: "D５位" },
    { no: 30, time: "14:11", stage: "league2", group: "3位", a: "B３位", b: "D３位" },
    { no: 31, time: "14:20", stage: "league2", group: "4位", a: "A４位", b: "D４位" },
    { no: 32, time: "14:29", stage: "league2", group: "4位", a: "B４位", b: "C４位" },
    { no: 33, time: "14:38", stage: "league2", group: "5位", a: "A５位", b: "D５位" },
    { no: 34, time: "14:47", stage: "league2", group: "5位", a: "B５位", b: "C５位" },
    { no: 35, time: "14:56", stage: "league2", group: "3位", a: "B３位", b: "C３位" },
    { no: 36, time: "15:15", stage: "tournament", group: "T1", a: "5位ー2", b: "5位ー3" },
    { no: 37, time: "15:24", stage: "tournament", group: "T1", a: "5位ー4", b: "5位ー1" },
    { no: 38, time: "15:33", stage: "tournament", group: "T1", a: "4位ー4", b: "4位ー2" },
    { no: 39, time: "15:42", stage: "tournament", group: "T1", a: "3位ー4", b: "4位ー3" },
    { no: 40, time: "15:51", stage: "tournament", group: "T2", a: "2位ー4", b: "B36勝者" },
    { no: 41, time: "16:00", stage: "tournament", group: "T2", a: "B37勝者", b: "3位ー3" },
    { no: 42, time: "16:09", stage: "tournament", group: "T2", a: "B40敗者", b: "B38敗者" },
    { no: 43, time: "16:18", stage: "tournament", group: "T2", a: "B39敗者", b: "B41敗者" },
    { no: 44, time: "16:27", stage: "tournament", group: "T3", a: "B40勝者", b: "B38勝者" },
    { no: 45, time: "16:36", stage: "tournament", group: "T3", a: "B39勝者", b: "B41勝者" },
    { no: 46, time: "16:45", stage: "tournament", group: "T3", a: "B36敗者", b: "B37敗者" },
    { no: 47, time: "16:54", stage: "tournament", group: "T3", a: "B42敗者", b: "B43敗者" },
    { no: 48, time: "17:03", stage: "tournament", group: "FINAL", a: "B42勝者", b: "B43勝者" },
    { no: 49, time: "17:12", stage: "tournament", group: "FINAL", a: "B44敗者", b: "B45敗者" },
    { no: 50, time: "17:21", stage: "tournament", group: "FINAL", a: "B44勝者", b: "B45勝者" }
  ]
};

  // First-round group is determined by the two participating teams, not by court.
  const teamGroupMap = new Map((cfg.teams || []).map(t => [t.name, t.group]));
  function actualLeagueGroup(m) {
    if (m.stage !== "league1") return m.group_name;
    const ga = teamGroupMap.get(m.team_a);
    const gb = teamGroupMap.get(m.team_b);
    return ga && ga === gb ? ga : m.group_name;
  }
const initialMatches = (["A", "B"]).flatMap((court) =>
  SCHEDULE_BY_COURT[court].map((d) => ({
    id: `M-${court}-${d.no}`,
    match_no: d.no,
    time: d.time,
    stage: d.stage,
    group_name: d.group,
    court,
    team_a: d.a,
    team_b: d.b,
    score_a: null,
    score_b: null,
    score_5m_a: null,
    score_5m_b: null,
    is_vpoint: false,
    status: "scheduled"
  }))
);

let matches = initialMatches.map((m) => ({ ...m }));
let testMode = false;
let realMatchesSnapshot = null;
// 画面内のみの仮データ。Supabaseには書き込まない。
function testScore(m) {
  const k = m.match_no + (m.court === "B" ? 13 : 0);
  return [8 + k % 5, 3 + (k * 3) % 5];
}
function testFinish(m) {
  const [a,b] = testScore(m);
  m.score_a = a; m.score_b = b;
  m.score_5m_a = a; m.score_5m_b = b;
  m.is_vpoint = false; m.status = "done";
}
function testFinishVpoint(m) {
  const [simulatedA, simulatedB] = testScore(m);
  const regulation = 6 + (m.match_no + (m.court === "B" ? 13 : 0)) % 5;
  const winner = simulatedA > simulatedB ? 0 : 1;
  m.score_5m_a = regulation; m.score_5m_b = regulation;
  m.score_a = regulation + (winner === 0 ? 1 : 0);
  m.score_b = regulation + (winner === 1 ? 1 : 0);
  m.is_vpoint = true; m.status = "done";
}
function testRanking(group, rank) {
  const names = (cfg.teams || []).filter(t => t.group === group).map(t => t.name);
  return computeStandingsForTeams(names, "league1", group)[rank-1]?.team || "";
}
function testSecondRank(group, rank) {
  const ms = matches.filter(m => m.stage === "league2" && m.group_name === group);
  const names = [...new Set(ms.flatMap(m => [m.team_a,m.team_b]))];
  return computeStandingsForTeams(names,"league2",group)[rank-1]?.team || "";
}
function simulateAllMatches() {
  matches = initialMatches.map(m => ({...m, group_name: m.stage === "league1" ? actualLeagueGroup(m) : m.group_name}));
  matches.filter(m => m.stage === "league1").forEach(testFinish);
  const first = {};
  for (const g of ["A","B","C","D"]) for(let r=1;r<=5;r++) first[g+r]=testRanking(g,r);
  const normalize = s => s.replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));
  for(const m of matches.filter(m=>m.stage==="league2")) {
    const resolve = s => { const k=normalize(s).match(/^([ABCD])([1-5])位$/);return k?first[k[1]+k[2]]:s; };
    m.team_a=resolve(m.team_a);m.team_b=resolve(m.team_b);testFinishVpoint(m);
  }
  const second = {};
  for(let r=1;r<=5;r++)for(let n=1;n<=4;n++)second[r+"位ー"+n]=testSecondRank(r+"位",n);
  for(const court of ["A","B"]){
    const completed = new Map();
    for(let n=36;n<=50;n++){
      const m=matches.find(x=>x.court===court&&x.match_no===n);
      const resolve=s=>{
        const ref=s.match(/^[AB](\d+)(勝者|敗者)$/);
        if(ref){const p=completed.get(+ref[1]);if(!p)return s;return ref[2]==="勝者"?p.winner:p.loser;}
        return second[s]||s;
      };
      m.team_a=resolve(m.team_a);m.team_b=resolve(m.team_b);testFinishVpoint(m);
      completed.set(n,{winner:m.score_a>m.score_b?m.team_a:m.team_b,loser:m.score_a>m.score_b?m.team_b:m.team_a});
    }
  }
}
function toggleTestMode(on){
  if(on===testMode)return;
  if(on){realMatchesSnapshot=matches.map(m=>({...m}));testMode=true;simulateAllMatches();}
  else{matches=realMatchesSnapshot||initialMatches.map(m=>({...m}));realMatchesSnapshot=null;testMode=false;}
  window.GP_TEST_MATCHES = testMode ? matches.filter(m=>m.stage==='tournament').map(m=>({...m})) : null;
  renderAll();
  document.querySelector('[data-tab="tournament"]')?.click();
  const banner=document.getElementById("gp-test-banner");
  if(banner)banner.hidden=!testMode;
}

let teamFilter = "";
let courtFilter = "";
let adminUnlocked = false;
let adminStageFilter = "league1";
let adminCourtFilter = "A";
let adminGroupFilter = "";
let adminStatusFilter = "incomplete";
let adminEditMatchId = null;
let adminStatusNotice = "";
let adminBusy = false;

const tabs = ["results", "rules", "teams", "schedule", "league1", "league2", "tournament", "game", "admin"];
function switchTab(tab) {
  if (tab === "tournament") window.scrollTo(0, 0);
  document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  tabs.forEach((t) => document.getElementById(`panel-${t}`)?.classList.toggle("hidden", t !== tab));
  scheduleFitNames();
}
document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

function computeStandingsForTeams(teamNames, stageKey, groupFilter = null, courtOnly = null) {
  const uniqueNames = [...new Set(teamNames.filter(Boolean))];
  const map = new Map();
  uniqueNames.forEach((name, idx) => {
    map.set(name, {
      num: idx + 1,
      team: name,
      pref: prefMap.get(name) || "",
      pts: 0,
      w: 0,
      d: 0,
      l: 0,
      selfIn: 0,
      oppIn: 0
    });
  });

  for (const m of matches) {
    if (m.stage !== stageKey) continue;
    if (groupFilter && m.group_name !== groupFilter) continue;
    if (courtOnly && m.court !== courtOnly) continue;
    if (m.status !== "done" || m.score_a == null || m.score_b == null) continue;
    const a = map.get(m.team_a);
    const b = map.get(m.team_b);
    if (!a || !b) continue;
    a.selfIn += m.score_a; a.oppIn += m.score_b;
    b.selfIn += m.score_b; b.oppIn += m.score_a;
    if (m.score_a > m.score_b) {
      a.w++; b.l++;
      a.pts += cfg.rules.pointsWin; b.pts += cfg.rules.pointsLoss;
    } else if (m.score_a < m.score_b) {
      b.w++; a.l++;
      b.pts += cfg.rules.pointsWin; a.pts += cfg.rules.pointsLoss;
    } else {
      a.d++; b.d++;
      a.pts += cfg.rules.pointsDraw; b.pts += cfg.rules.pointsDraw;
    }
  }

  return [...map.values()].sort(
    (x, y) => (y.pts - x.pts) || (y.selfIn - x.selfIn) || (x.oppIn - y.oppIn) || (x.num - y.num)
  );
}

function computeGroupStandings(groupName) {
  const gTeams = (cfg.teams || []).filter((t) => t.group === groupName).map((t) => t.name);
  return computeStandingsForTeams(gTeams, "league1", groupName);
}

function buildMatrixHtml(title, teamNames, stageKey, groupFilter = null, courtOnly = null) {
  const teams = [...new Set(teamNames.filter(Boolean))];
  if (!teams.length) return "";

  const pairMap = new Map();
  for (const m of matches) {
    if (m.stage !== stageKey) continue;
    if (groupFilter && m.group_name !== groupFilter) continue;
    if (courtOnly && m.court !== courtOnly) continue;
    if (m.status !== "done" || m.score_a == null || m.score_b == null) continue;
    pairMap.set(`${m.team_a}__${m.team_b}`, { a: m.score_a, b: m.score_b });
    pairMap.set(`${m.team_b}__${m.team_a}`, { a: m.score_b, b: m.score_a });
  }

  const headCols = teams.map((_, i) => `<th>${i + 1}</th>`).join("");
  const bodyRows = teams.map((rowTeam, rIdx) => {
    const cells = teams.map((colTeam, cIdx) => {
      if (rIdx === cIdx) return `<td class="matrix-diag"></td>`;
      const rec = pairMap.get(`${rowTeam}__${colTeam}`);
      if (!rec) return `<td class="matrix-cell"><span class="muted">-</span></td>`;
      let mark = "△";
      let cls = "draw";
      if (rec.a > rec.b) { mark = "○"; cls = "win"; }
      else if (rec.a < rec.b) { mark = "×"; cls = "lose"; }
      return `<td class="matrix-cell ${cls}"><div class="mark">${mark}</div><div class="sub">${rec.a}-${rec.b}</div></td>`;
    }).join("");
    return `
      <tr>
        <th class="matrix-team"><span>${rowTeam}</span></th>
        ${cells}
      </tr>
    `;
  }).join("");

  return `
    <div class="card matrix-card">
      <h3 class="matrix-title">${title}（リーグ表）</h3>
      <div class="matrix-wrap">
        <table class="matrix-table">
          <thead><tr><th>対戦</th>${headCols}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function buildStandingsCardHtml(title, rows, badgeText = "集計中") {
  const trs = rows.map((r, i) => {
    const rank = i + 1;
    const rankCls = rank <= 3 ? `rank-${rank}` : "";
    return `
      <tr>
        <td class="rank-cell ${rankCls}">${rank}</td>
        <td>
          <div class="team-stack">
            <div class="team-row-inline">
              ${prefBadge(r.team)}
              <span class="team-name">${r.team}</span>
            </div>
          </div>
        </td>
        <td class="num">${r.w}</td>
        <td class="num">${r.d}</td>
        <td class="num">${r.l}</td>
        <td class="num"><b>${r.pts}</b></td>
        <td class="num">${r.selfIn}</td>
        <td class="num">${r.oppIn}</td>
      </tr>
    `;
  }).join("");

  return `
    <div class="card standings-card">
      <div class="standings-head">
        <h3>${title}</h3>
        <span class="status-pill">${badgeText}</span>
      </div>
      <div class="matrix-wrap">
        <table class="standings-table">
          <thead>
            <tr>
              <th>順位</th>
              <th>チーム</th>
              <th class="num">勝</th>
              <th class="num">分</th>
              <th class="num">負</th>
              <th class="num">勝点</th>
              <th class="num">内野</th>
              <th class="num">相手内野</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderLeagueTablesSection(targetId, stageKey) {
  const host = document.getElementById(`${targetId}-tables`);
  if (!host) return;

  if (stageKey === "league1") {
    const groups = ["A", "B", "C", "D"];
    const blocks = groups.map((g) => {
      const gTeams = (cfg.teams || []).filter((t) => t.group === g).map((t) => t.name);
      const rows = computeGroupStandings(g);
      const doneCount = matches.filter((m) => m.stage === "league1" && m.group_name === g && m.status === "done").length;
      const totalCount = matches.filter((m) => m.stage === "league1" && m.group_name === g).length;
      const badge = doneCount === totalCount && totalCount > 0 ? "確定" : `${doneCount}/${totalCount}試合`;
      return `
        <div class="league-block">
          ${buildStandingsCardHtml(`${g}リーグ 順位表`, rows, badge)}
          ${buildMatrixHtml(`${g}リーグ`, gTeams, "league1", g)}
        </div>
      `;
    }).join("");
    host.innerHTML = `<div class="league-grid">${blocks}</div>`;
    return;
  }

  if (stageKey === "league2") {
    const firstLeagueMatches = matches.filter((m) => m.stage === "league1");
    const firstLeagueComplete = firstLeagueMatches.length > 0 && firstLeagueMatches.every((m) =>
      m.status === "done" && m.score_a != null && m.score_b != null
    );
    const league2Groups = [
      { key: "1位", label: "1位リーグ", courtOnly: "A" },
      { key: "2位", label: "2位リーグ", courtOnly: "A" },
      { key: "3位", label: "3位リーグ", courtOnly: null },
      { key: "4位", label: "4位リーグ", courtOnly: "B" },
      { key: "5位", label: "5位リーグ", courtOnly: "B" }
    ];
    const blocks = league2Groups.map((g) => {
      const teamNames = g.key === "3位"
        ? (firstLeagueComplete
          ? ["A", "B", "C", "D"].map((group) => computeGroupStandings(group)[2]?.team).filter(Boolean)
          : ["A3位", "B3位", "C3位", "D3位"])
        : [...new Set(matches
          .filter((m) => m.stage === "league2" && m.group_name === g.key && (!g.courtOnly || m.court === g.courtOnly))
          .flatMap((m) => [m.team_a, m.team_b])
          .filter(Boolean))];
      const teamSet = new Set(teamNames);
      const leagueMatches = matches.filter((m) =>
        m.stage === "league2" &&
        m.group_name === g.key &&
        (!g.courtOnly || m.court === g.courtOnly)
      );
      const gMatches = g.key === "3位" && firstLeagueComplete
        ? leagueMatches.filter((m) => teamSet.has(m.team_a) && teamSet.has(m.team_b))
        : leagueMatches;
      const rows = computeStandingsForTeams(teamNames, "league2", g.key, g.courtOnly);
      const doneCount = gMatches.filter((m) => m.status === "done").length;
      const badge = doneCount === gMatches.length && gMatches.length > 0 ? "確定" : `${doneCount}/${gMatches.length}試合`;
      return `
        <div class="league-block">
          ${buildStandingsCardHtml(`${g.label} 順位表`, rows, badge)}
          ${buildMatrixHtml(g.label, teamNames, "league2", g.key, g.courtOnly)}
        </div>
      `;
    }).join("");
    host.innerHTML = `<div class="league-grid">${blocks}</div>`;
  }
}

function visibleMatchStatus(m) {
  const isDone = (match) => match.status === "done" &&
    match.score_a != null && match.score_b != null;
  if (isDone(m)) return { text: "終了", cls: "done" };
  const courtMatches = matches.filter(x => x.court === m.court && x.match_no != null)
    .sort((x,y) => x.match_no - y.match_no);
  const idx = courtMatches.findIndex(x => x.id === m.id);
  const previous = idx > 0 ? courtMatches[idx - 1] : null;
  const next = idx >= 0 && previous && isDone(previous) &&
    courtMatches.slice(0,idx).every(isDone);
  return next ? { text: "Live", cls: "live" } : { text: "予定", cls: "scheduled" };
}
function fitBracketTeamNames() {
  document.querySelectorAll(".gp5 .gp5-team-name[data-max-width], .gp5 .gp5-pref-label[data-max-width]").forEach(name => {
    const maxWidth = Number(name.dataset.maxWidth);
    if (!maxWidth) return;
    if (name.classList.contains("gp5-pref-label")) {
      const baseFontSize = Number(name.dataset.baseFontSize);
      const centerX = Number(name.dataset.badgeCenterX);
      const centerY = Number(name.dataset.badgeCenterY);
      const baseY = Number(name.dataset.baseY);
      if (!baseFontSize || !name.getClientRects().length) return;
      name.setAttribute("font-size", String(baseFontSize));
      name.setAttribute("x", String(centerX));
      name.setAttribute("y", String(baseY));
      const fittedWidth = Math.max(1, maxWidth - 5);
      for (let i = 0; i < 3; i += 1) {
        const naturalWidth = name.getBBox().width;
        if (!naturalWidth || naturalWidth <= fittedWidth) break;
        const currentFontSize = Number(name.getAttribute("font-size"));
        name.setAttribute("font-size", (currentFontSize * fittedWidth / naturalWidth).toFixed(2));
      }
      const box = name.getBBox();
      name.setAttribute("x", (centerX + centerX - box.x - box.width / 2).toFixed(3));
      name.setAttribute("y", (baseY + centerY - box.y - box.height / 2).toFixed(3));
      return;
    }
    name.removeAttribute("textLength");
    name.removeAttribute("lengthAdjust");
    const naturalWidth = name.getComputedTextLength();
    const fittedWidth = Math.max(1, maxWidth - 2.5);
    if (naturalWidth > fittedWidth) {
      name.setAttribute("textLength", fittedWidth.toFixed(2));
      name.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
  });
}
function fitMatchNames() {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return;
  document.querySelectorAll(".match-card .match-team-name").forEach(el => {
    const row = el.closest(".team-left");
    if (!row || !row.clientWidth) return;
    el.style.cssText = "";
    const others = [...row.children].filter(x => x !== el);
    const gap = parseFloat(getComputedStyle(row).gap) || 2;
    const available = row.clientWidth - others.reduce((s,x)=>s+x.getBoundingClientRect().width,0) - gap * others.length - 2;
    if (available <= 0) return;
    const cs = getComputedStyle(row);
    let size = parseFloat(cs.fontSize) || 13;
    const measure = () => { ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`; return ctx.measureText(el.textContent).width; };
    let width = measure();
    while (size > 8 && width > available) { size -= .5; width = measure(); }
    el.style.fontSize = size + "px";
    el.style.letterSpacing = "-.06em";
    // zoom reduces both the drawn text AND its occupied layout width,
    // keeping the prefecture badge beside the team name.
    const ratio = Math.min(1, available / Math.max(1,width));
    el.style.zoom = Math.max(.7,ratio);
    el.style.flex = "0 0 auto";
    el.style.width = "max-content";
    el.style.maxWidth = "none";
  });
}

function fitFinalResultNames() {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return;

  const fitName = (el, available) => {
    el.style.transform = "";
    if (available <= 0) return;
    const styles = getComputedStyle(el);
    const text = el.textContent || "";
    const size = parseFloat(styles.fontSize) || 12;
    ctx.font = `${styles.fontWeight} ${size}px ${styles.fontFamily}`;
    const spacing = parseFloat(styles.letterSpacing) || 0;
    const width = ctx.measureText(text).width + spacing * Math.max(0, text.length - 1);
    if (width > available) {
      el.style.transform = `scaleX(${Math.max(0, available - 1) / width})`;
    }
  };

  document.querySelectorAll(".final-ranking-card .podium-identity").forEach(identity => {
    const team = identity.querySelector(".podium-team");
    if (!team) return;
    const badge = identity.querySelector(".pref-badge");
    const gap = parseFloat(getComputedStyle(identity).columnGap) || 0;
    const badgeWidth = badge ? badge.getBoundingClientRect().width + gap : 0;
    fitName(team, identity.clientWidth - badgeWidth);
  });

  document.querySelectorAll(".final-ranking-card .rank-team").forEach(team => {
    fitName(team, team.clientWidth);
  });
}

function fitLabelToWidth(el, available, ctx, wrapWhenNeeded = false) {
  if (available <= 0) return;
  el.style.cssText = "";
  const cs = getComputedStyle(el);
  const text = el.textContent || "";
  const spacing = parseFloat(cs.letterSpacing) || 0;
  let size = parseFloat(cs.fontSize) || 12;
  const measure = () => {
    ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    return ctx.measureText(text).width + spacing * Math.max(0, text.length - 1);
  };
  let width = measure();
  while (size > 9 && width > available) {
    size = Math.max(9, size - .5);
    width = measure();
  }
  if (wrapWhenNeeded) {
    el.style.fontSize = `${size}px`;
    el.style.flex = "1 1 auto";
    el.style.width = "auto";
    el.style.maxWidth = "100%";
    el.style.zoom = "1";
    el.style.whiteSpace = "normal";
    el.style.overflowWrap = "anywhere";
    el.style.textOverflow = "clip";
    return;
  }
  el.style.fontSize = `${size}px`;
  el.style.zoom = Math.max(.7, Math.min(1, available / Math.max(1, width)));
  el.style.width = "max-content";
  el.style.maxWidth = "none";
}

function fitLeagueTableNames() {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return;
  document.querySelectorAll(".league-tables-slot .team-row-inline .team-name").forEach(el => {
    const row = el.closest(".team-row-inline");
    if (!row || !row.clientWidth) return;
    const badge = row.querySelector(".pref-badge");
    const badgeStyle = badge ? getComputedStyle(badge) : null;
    const badgeWidth = badge ? badge.getBoundingClientRect().width + (parseFloat(badgeStyle.marginRight) || 0) : 0;
    fitLabelToWidth(el, row.clientWidth - badgeWidth - 2, ctx, true);
  });
  document.querySelectorAll(".league-tables-slot .matrix-table th.matrix-team span").forEach(el => {
    const cell = el.closest("th");
    if (!cell || !cell.clientWidth) return;
    const style = getComputedStyle(cell);
    const available = cell.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0) - 2;
    fitLabelToWidth(el, available, ctx, true);
  });
}
function isVpointMatch(match) {
  return match.stage === "tournament" && match.is_vpoint === true;
}
function regulationScore(match, side) {
  return match[`score_5m_${side}`] ?? match[`score_${side}`] ?? null;
}
function scoreContent(match, side, vpointFirst = true) {
  const regular = regulationScore(match, side);
  if (!isVpointMatch(match)) return regular ?? "-";
  const vpoint = match[`score_${side}`] ?? "-";
  const otherSide = side === "a" ? "b" : "a";
  const isVpointWinner = match[`score_${side}`] != null &&
    match[`score_${otherSide}`] != null &&
    match[`score_${side}`] > match[`score_${otherSide}`];
  const regularPart = `<span class="regulation-score">${regular ?? "-"}</span>`;
  const vpointBadge = isVpointWinner
    ? `<span class="vpoint-badge" aria-label="Vポイント決着">V</span>`
    : `<span class="vpoint-badge vpoint-badge-placeholder" aria-hidden="true">V</span>`;
  const vpointScore = `<span class="vpoint-score">${vpoint}</span>`;
  const vpointPart = `<span class="vpoint-score-group">${vpointFirst ? `${vpointBadge}${vpointScore}` : `${vpointScore}${vpointBadge}`}</span>`;
  return vpointFirst ? `${vpointPart}${regularPart}` : `${regularPart}${vpointPart}`;
}
function scoreCell(match, side, isWinner, vpointFirst = true) {
  const vpoint = isVpointMatch(match);
  const regulation = regulationScore(match, side);
  const finalScore = match[`score_${side}`] ?? regulation;
  const label = vpoint
    ? `5分終了時 ${regulation ?? "-"}、Vポイント ${finalScore ?? "-"}`
    : `${finalScore ?? "-"}`;
  return `<span class="score-num ${isWinner ? "win" : ""} ${vpoint ? "has-vpoint" : ""}"${vpoint ? ` aria-label="${label}"` : ""}>${scoreContent(match, side, vpointFirst)}</span>`;
}
function cardHtml(m, cls) {
  const done = m.status === "done" && m.score_a != null && m.score_b != null;
  const aWin = done && m.score_a > m.score_b;
  const bWin = done && m.score_b > m.score_a;
  const displayStatus = visibleMatchStatus(m);
  return `
    <div class="match-card ${cls}">
      <div class="chip-row">
        <span class="stage-chip">${m.group_name}</span>
        <span>${m.court}コート 第${m.match_no}試合</span>
        <span class="match-status status-${displayStatus.cls}">${displayStatus.text}</span>
      </div>
      <div class="team-line">
        <div class="team-left">${prefBadge(m.team_a)}<span class="match-team-name">${m.team_a}</span>${aWin ? `<span class="win-badge" aria-label="勝利">Win</span>` : ""}</div>
        ${scoreCell(m, "a", aWin)}
      </div>
      <div class="team-line">
        <div class="team-left">${prefBadge(m.team_b)}<span class="match-team-name">${m.team_b}</span>${bWin ? `<span class="win-badge" aria-label="勝利">Win</span>` : ""}</div>
        ${scoreCell(m, "b", bWin)}
      </div>
    </div>
  `;
}

function ceremonyCardHtml(ev, activeCourt) {
  const hasCourts = ev.courtA || ev.courtB;
  const courtDetail = hasCourts
    ? `
      <div style="display:grid;grid-template-columns:${activeCourt ? "1fr" : "1fr 1fr"};gap:8px;margin-top:6px;font-size:12px;">
        ${activeCourt !== "B" && ev.courtA ? `<div class="card" style="padding:8px 10px;border-left:4px solid var(--court-a);"><b>Aコート：</b>${ev.courtA}</div>` : ""}
        ${activeCourt !== "A" && ev.courtB ? `<div class="card" style="padding:8px 10px;border-left:4px solid var(--court-b);"><b>Bコート：</b>${ev.courtB}</div>` : ""}
      </div>
    `
    : "";
  return `
    <div class="schedule-round">
      <div class="round-meta"><span class="round-time">${ev.time}</span><span class="muted">スケジュール</span></div>
      <div class="card" style="padding:10px 12px;border-left:4px solid var(--gold);">
        <div style="font-weight:800;font-size:14px;">${ev.label}</div>
        ${courtDetail}
      </div>
    </div>
  `;
}

function renderStageSection(targetId, titleText, stageKeyOrNull, allowCourtSelect = false) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const teamOpts = [`<option value="">全チームを表示</option>`, ...(cfg.teams || []).map((t) => `<option value="${t.name}">${t.name}</option>`)].join("");
  const activeCourt = allowCourtSelect ? courtFilter : "";
  const baseList = matches.filter((m) =>
    (!stageKeyOrNull || m.stage === stageKeyOrNull) &&
    (!activeCourt || m.court === activeCourt) &&
    (!teamFilter || m.team_a === teamFilter || m.team_b === teamFilter)
  );
  const nos = [...new Set(baseList.map((m) => m.match_no))].sort((a, b) => a - b);

  const matchRounds = nos.map((no) => {
    const aM = baseList.find((m) => m.match_no === no && m.court === "A");
    const bM = baseList.find((m) => m.match_no === no && m.court === "B");
    const tm = aM?.time || bM?.time || "";
    const pairHtml = activeCourt === "A"
      ? (aM ? cardHtml(aM, "") : `<div class="match-card"></div>`)
      : activeCourt === "B"
        ? (bM ? cardHtml(bM, "court-b") : `<div class="match-card court-b"></div>`)
        : `
          ${aM ? cardHtml(aM, "") : `<div class="match-card"></div>`}
          ${bM ? cardHtml(bM, "court-b") : `<div class="match-card court-b"></div>`}
        `;
    return {
      time: tm,
      html: `
        <div class="schedule-round">
          <div class="round-meta"><span class="round-time">${tm}</span><span class="muted">第${no}試合</span></div>
          <div class="match-pair" style="${activeCourt ? "grid-template-columns:1fr;" : ""}">
            ${pairHtml}
          </div>
        </div>
      `
    };
  });

  let timelineHtml = matchRounds.map((r) => r.html).join("");
  if (!stageKeyOrNull && !teamFilter) {
    const combined = [
      ...CEREMONY_SCHEDULE.map((ev) => ({ time: ev.time, order: 0, html: ceremonyCardHtml(ev, activeCourt) })),
      ...matchRounds.map((r, idx) => ({ time: r.time, order: 1 + idx, html: r.html }))
    ].sort((a, b) => a.time.localeCompare(b.time) || a.order - b.order);
    timelineHtml = combined.map((x) => x.html).join("");
  }

  const courtSelectHtml = allowCourtSelect
    ? `
      <select class="court-filter" aria-label="コート選択">
        <option value="">全コート（A・B）</option>
        <option value="A">Aコートのみ</option>
        <option value="B">Bコートのみ</option>
      </select>
    `
    : "";

  const headingSuffix = activeCourt ? `（${activeCourt}）` : "";
  const headersHtml = activeCourt === "A"
    ? `<div class="court-headers" style="grid-template-columns:1fr;"><div class="court-banner a">Aコート</div></div>`
    : activeCourt === "B"
      ? `<div class="court-headers" style="grid-template-columns:1fr;"><div class="court-banner b">Bコート</div></div>`
      : `
        <div class="court-headers">
          <div class="court-banner a">Aコート</div>
          <div class="court-banner b">Bコート</div>
        </div>
      `;

  const hasLeagueTables = stageKeyOrNull === "league1" || stageKeyOrNull === "league2";
  const tablesSlotHtml = hasLeagueTables ? `<div id="${targetId}-tables" class="league-tables-slot"></div>` : "";

  el.innerHTML = `
    <h2 class="section-heading">${titleText}${headingSuffix}</h2>
    <div class="toolbar">
      <select class="team-filter">${teamOpts}</select>
      ${courtSelectHtml}
    </div>
    ${tablesSlotHtml}
    <div class="divider-bar"></div>
    ${headersHtml}
    ${timelineHtml}
  `;

  if (hasLeagueTables) {
    renderLeagueTablesSection(targetId, stageKeyOrNull);
  }

  const sel = el.querySelector(".team-filter");
  if (sel) {
    sel.value = teamFilter;
    sel.addEventListener("change", () => { teamFilter = sel.value; renderAll(); });
  }

  if (allowCourtSelect) {
    const cSel = el.querySelector(".court-filter");
    if (cSel) {
      cSel.value = courtFilter;
      cSel.addEventListener("change", () => { courtFilter = cSel.value; renderAll(); });
    }
  }
}

function getWinnerLoser(m) {
  if (!m || m.status !== "done" || m.score_a == null || m.score_b == null || m.score_a === m.score_b) {
    return { winner: null, loser: null };
  }
  return m.score_a > m.score_b
    ? { winner: m.team_a, loser: m.team_b }
    : { winner: m.team_b, loser: m.team_a };
}

function computeCourtTournamentRankings(court, isChallenge = false) {
  const getM = (no) => matches.find((m) => m.stage === "tournament" && m.court === court && m.match_no === no);
  const r50 = getWinnerLoser(getM(50));
  const r49 = getWinnerLoser(getM(49));
  const r48 = getWinnerLoser(getM(48));
  const r47 = getWinnerLoser(getM(47));
  const r46 = getWinnerLoser(getM(46));

  return [
    { label: isChallenge ? "第1位" : "優勝", tier: 1, team: r50.winner || "" },
    { label: isChallenge ? "第2位" : "準優勝", tier: 2, team: r50.loser || "" },
    { label: "第3位", tier: 3, team: r49.winner || "" },
    { label: "4位", tier: 0, team: r49.loser || "" },
    { label: "5位", tier: 0, team: r48.winner || "" },
    { label: "6位", tier: 0, team: r48.loser || "" },
    { label: "7位", tier: 0, team: r47.winner || "" },
    { label: "8位", tier: 0, team: r47.loser || "" },
    { label: "9位", tier: 0, team: r46.winner || "" },
    { label: "10位", tier: 0, team: r46.loser || "" }
  ];
}

function computeOverall20Rankings(gpList, chList) {
  const all20 = [];
  gpList.forEach((item, idx) => {
    all20.push({
      rank: idx + 1,
      label: idx === 0 ? "優勝" : idx === 1 ? "準優勝" : idx === 2 ? "第3位" : `${idx + 1}位`,
      tier: idx < 3 ? idx + 1 : 0,
      team: item.team
    });
  });
  chList.forEach((item, idx) => {
    const rank = idx + 11;
    all20.push({
      rank,
      label: `${rank}位`,
      tier: 0,
      team: item.team
    });
  });
  return all20;
}

function renderPodiumBlock(title, items) {
  const top3 = items.slice(0, 3);
  const rest = items.slice(3);
  const champion = top3[0];
  const podiumCards = champion ? `
    <div class="podium-card podium-first">
      <span class="podium-crown-wrap" aria-hidden="true">
        <span class="podium-crown-sparkle sparkle-one">✦</span>
        <span class="podium-crown-sparkle sparkle-two">✦</span>
        <span class="podium-crown-sparkle sparkle-three">✦</span>
        <svg class="podium-first-icon" viewBox="0 0 48 48" focusable="false">
          <path d="m8 13 9 8 7-13 7 13 9-8-4 21H12L8 13Z" fill="#f6bf45" stroke="#9f6416" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="m11 17 6 4 7-13 7 13 6-4-2 13H13l-2-13Z" fill="#ffd96c"/>
          <circle cx="17" cy="23" r="2.2" fill="#63c5ed" stroke="#fff1b5" stroke-width=".7"/>
          <circle cx="24" cy="20" r="2.4" fill="#ef6aa8" stroke="#fff1b5" stroke-width=".7"/>
          <circle cx="31" cy="23" r="2.2" fill="#75d393" stroke="#fff1b5" stroke-width=".7"/>
          <path d="M13 34h22v4H13z" fill="#d99523" stroke="#9f6416" stroke-width="1"/>
          <path d="M16 39h16v3H16z" fill="#b9751b"/>
        </svg>
      </span>
      <div class="podium-first-details">
        <div class="podium-rank"><strong>${champion.label}</strong></div>
        <div class="podium-identity">${champion.team ? prefBadge(champion.team) : ""}<span class="podium-team">${champion.team || ""}</span></div>
      </div>
    </div>
    <div class="podium-secondary">
      ${top3.slice(1).map((it, i) => `
        <div class="podium-card podium-place podium-place-${i + 2}">
          <span class="podium-place-number">${i + 2}</span>
          <div class="podium-place-details">
            <div class="podium-rank">${it.label}</div>
            <div class="podium-identity">${it.team ? prefBadge(it.team) : ""}<span class="podium-team">${it.team || ""}</span></div>
          </div>
        </div>
      `).join("")}
    </div>
  ` : "";

  const restRows = rest.map((it) => `
    <div class="rank-list-row">
      <span class="rank-badge">${it.label}</span>
      ${it.team ? prefBadge(it.team) : ""}
      <span class="rank-team">${it.team || ""}</span>
    </div>
  `).join("");

  return `
    <div class="card final-ranking-card">
      <h3 class="final-ranking-title">${title}</h3>
      <div class="podium-grid">${podiumCards}</div>
      <div class="rank-list-grid">${restRows}</div>
    </div>
  `;
}

function renderTournamentBracket() {
  const el = document.getElementById("panel-tournament");
  if (!el) return;
  const byCourt = (court) => matches.filter((m) => m.stage === "tournament" && m.court === court).sort((a, b) => a.match_no - b.match_no);

  const buildSide = (court, title) => {
    const list = byCourt(court);
    const getM = (no) => list.find((x) => x.match_no === no);
    const t1 = [36, 37, 38, 39].map(getM).filter(Boolean);
    const t2 = [40, 41, 42, 43].map(getM).filter(Boolean);
    const t3 = [44, 45].map(getM).filter(Boolean);
    const fin = getM(50) || getM(48);
    const { winner: champ } = getWinnerLoser(fin);
    const runnerUp = fin && champ ? (champ === fin.team_a ? fin.team_b : fin.team_a) : null;

    const nodeHtml = (m, codePrefix) => {
      if (!m) return "";
      const winA = m.status === "done" && m.score_a != null && m.score_b != null && m.score_a > m.score_b;
      const winB = m.status === "done" && m.score_a != null && m.score_b != null && m.score_b > m.score_a;
      return `
        <div class="tb-match ${winA || winB ? "is-done" : ""}">
          <div class="tb-code">${codePrefix}${m.match_no}（${m.time}）</div>
          <div class="tb-row ${winA ? "is-win" : ""}">
            <span class="tb-team">${m.team_a}</span>
            <span class="tb-score ${winA ? "win" : ""} ${isVpointMatch(m) ? "has-vpoint" : ""}">${scoreContent(m, "a", false)}</span>
          </div>
          <div class="tb-row ${winB ? "is-win" : ""}">
            <span class="tb-team">${m.team_b}</span>
            <span class="tb-score ${winB ? "win" : ""} ${isVpointMatch(m) ? "has-vpoint" : ""}">${scoreContent(m, "b", false)}</span>
          </div>
        </div>
      `;
    };

    return `
      <div class="card tb-card">
        <h3 class="tb-title">${title}</h3>
        <div class="tb-grid">
          <div class="tb-col">${t1.map((m) => nodeHtml(m, court)).join("")}</div>
          <div class="tb-col">${t2.map((m) => nodeHtml(m, court)).join("")}</div>
          <div class="tb-col">${t3.map((m) => nodeHtml(m, court)).join("")}</div>
          <div class="tb-col tb-final-col">
            ${fin ? nodeHtml(fin, court) : ""}
            <div class="tb-champ">
              <div class="tb-champ-badge">🏆 優勝</div>
              <div class="tb-champ-name">${champ || ""}</div>
            </div>
            <div class="tb-runner">
              <div class="tb-runner-badge">🥈 準優勝</div>
              <div class="tb-runner-name">${runnerUp || ""}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  el.innerHTML = `
    <h2 class="section-heading">トーナメント表（GRAND PRIX / CHALLENGE）</h2>
    <div class="tb-stack">
      ${buildSide("A", "GRAND PRIX TORNAMENT（Aコート）")}
      ${buildSide("B", "CHALLENGE TORNAMENT（Bコート）")}
    </div>
  `;
}

function renderResults() {
  const el = document.getElementById("panel-results");
  if (!el) return;

  const gpRanks = computeCourtTournamentRankings("A", false);
  const chRanks = computeCourtTournamentRankings("B", true);
  const overall20 = computeOverall20Rankings(gpRanks, chRanks);

  el.innerHTML = `
    <h2 class="section-heading">大会結果・最終順位</h2>
    <div class="final-stack">
      ${renderPodiumBlock("① 全20チーム 最終順位", overall20)}
      ${renderPodiumBlock("② グランプリトーナメント 最終順位", gpRanks)}
      ${renderPodiumBlock("③ チャレンジトーナメント 最終順位", chRanks)}
    </div>
  `;
  requestAnimationFrame(() => requestAnimationFrame(fitFinalResultNames));
}

  const PDF_TEAM_ORDER = [{name:"RISING SUN",note:"筑紫グランプリ前回大会優勝"},{name:"高蔵パワードリーム",note:"夏福岡県大会・全国大会優勝（夏福岡県代表）"},{name:"オオハタブレイカーズ",note:"夏大分県大会優勝・全国大会第3位（夏大分県代表）"},{name:"大村BLAZE",note:"夏長崎県大会優勝（夏長崎県代表）"},{name:"勝山ドッジファイターズ",note:"夏山口県大会優勝（夏山口県代表）"},{name:"シュネル鍋島",note:"夏佐賀県大会優勝（夏佐賀県代表）"},{name:"飯倉シャイニングキッズ",note:"夏福岡県大会準優勝（夏福岡県代表）"},{name:"ADVANCE☆西大村",note:"夏長崎県大会準優勝"},{name:"富任ドッジボールクラブ",note:"夏山口県大会準優勝"},{name:"三股ファイターズ",note:"夏宮崎県大会準優勝"},{name:"八雲スターウォーカーズ",note:"夏島根県大会ベスト4"},{name:"ゴールデンファイターズ亀山南",note:"夏広島県大会ベスト8"},{name:"周船寺エンジェルス",note:"夏福岡県大会ベスト8"},{name:"高取ファイターズ",note:"夏福岡県大会ベスト16"},{name:"香住丘",note:"筑紫リーグ新人戦2026優勝"},{name:"添田フレンズ",note:"筑紫リーグ推薦"},{name:"あいあいモンキーズ",note:"筑紫リーグ"},{name:"リトルWink",note:"筑紫リーグ"},{name:"福津フェニックス",note:"筑紫リーグ"},{name:"安徳フェニックス",note:"夏福岡県大会ベスト16（筑紫リーグ）"}];
  function fitTeamNames() {
    const table = document.querySelector("#panel-teams .teams-table");
    if (!table) return;
    table.querySelectorAll(".team-one-line").forEach(cell => {
      const label = cell.querySelector(".team-label");
      const badge = cell.querySelector(".pref-badge");
      if (!label || !badge) return;
      label.style.fontSize = "";
      const styles = getComputedStyle(label);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const size = parseFloat(styles.fontSize) || 14;
      const font = `${styles.fontWeight} ${size}px ${styles.fontFamily}`;
      ctx.font = font;
      const spacing = parseFloat(styles.letterSpacing) || 0;
      const width = ctx.measureText(label.textContent).width + spacing * label.textContent.length;
      const available = cell.clientWidth - parseFloat(getComputedStyle(cell).paddingLeft) - parseFloat(getComputedStyle(cell).paddingRight) - badge.getBoundingClientRect().width - 7;
      if (available > 0 && width > available) {
        label.style.fontSize = Math.max(7, size * available / width * 0.97).toFixed(2) + "px";
      }
    });
  }
  function scheduleFitNames() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fitMatchNames();
      fitBracketTeamNames();
      fitLeagueTableNames();
      fitTeamNames();
      fitFinalResultNames();
    }));
  }
  window.addEventListener("resize", scheduleFitNames);
  function renderTeams() {
    const el = document.getElementById("panel-teams");
    if (!el) return;
    el.innerHTML = `<h2 class="section-heading">参加チーム一覧（全20チーム）</h2><div class="card team-list-card"><table class="teams-table"><thead><tr><th>No.</th><th>チーム名・県名</th><th>備考</th></tr></thead><tbody>${PDF_TEAM_ORDER.map((item,i) => `<tr><td class="team-number"><strong>${i+1}</strong></td><td class="team-one-line">${prefBadge(item.name)}<span class="team-label">${item.name}</span></td><td class="team-note">${item.note.replace(/（/g, "<br>（")}</td></tr>`).join("")}</tbody></table></div>`;
    requestAnimationFrame(fitTeamNames);
  }
  function renderRules() {
    const el = document.getElementById("panel-rules");
    if (!el) return;
    const schedule = [
      ["08:00","開場・受付"],["08:20","ボールアップ（福岡県内チーム）"],
      ["08:30","ボールアップ（福岡県外チーム）"],["08:40","監督会議"],
      ["08:45","開会式"],["09:00","試合開始"],["12:00","昼食・1次リーグ結果"],
      ["12:50","2次リーグ開始"],["15:05","休憩・トーナメント確認"],
      ["15:15","トーナメント開始"],["17:30","閉会式"],["18:00","大会終了予定"]
    ];
    const method = [
      "全20チームを5チームずつ4リーグに分け、総当たりの1次リーグ戦を行います。",
      "1次リーグの同順位チーム4チームずつで、1位から5位までの5つの2次リーグを行います。",
      "2次リーグの上位10チーム（1位リーグ4チーム、2位リーグ3チーム、3位リーグ2チーム、4位リーグ1チーム）はグランプリトーナメントへ進出します。",
      "その他の10チームはチャレンジトーナメントへ進出します。",
      "リーグ戦の勝ち点が同じ場合は、内野数→直接対決→相手内野数の順で順位を決めます。",
      "トーナメント終了後、全チームで閉会式を行います。"
    ];
    const competition = [
      "日本ドッジボール協会公式ルールを基本とし、大会特別ルールを一部採用します。",
      "山なりのパスを2回続ける、ボールを取りに行かないなどの遅延行為やスロープレーには厳しく対応します。",
      "故意のヘッドアタックは禁止し、審判が故意と判断した場合はイリーガルを適用します。",
      "審判へのアピールやクレームにはカードを適用します。1日を通して1回のみ、試合中に協議できるグリーンカード1枚を適用します。",
      "試合球はミカサ製の公認球です。全試合5分ランニングタイム制・1セットマッチです。",
      "対戦組合せは主催者が事前に決定します。12人制で、状況により12人未満を認める場合があります。登録は15名以内です。"
    ];
    const cautions = [
      "アリーナを含む2階以上では、応援の保護者も体育館シューズを使用してください。",
      "体育館外でボールを使ったアップは禁止です。試合後のミーティングは所定の場所で行ってください。",
      "各チームは成人の引率が必須です。試合中は成人の監督・コーチ・マネージャー1～3名がベンチに入ってください。",
      "お手洗いでは持参したタオル・ハンカチを使用してください。",
      "負傷時は会場で応急処置を行いますが、主催者・運営関係者は責任を負いかねます。",
      "ゼッケン（ユニフォーム）とプラカードを忘れずに持参してください。",
      "ゴミは各チームで持ち帰ってください。会場のコンセントは使用できません。",
      "喫煙は体育館外の指定場所のみです。天候等により大会が中止・変更される場合があります。",
      "他チームの写真や映像を許可なくSNS・YouTube等に投稿しないでください。",
      "選手名簿・参加費・プラカードを当日受付に持参してください。",
      "お弁当の斡旋はありません。各チームで手配してください。"
    ];
    const list = arr => `<ol class="rules-list">${arr.map(x=>`<li>${x}</li>`).join("")}</ol>`;
    el.innerHTML = `
      <h2 class="section-heading">大会案内</h2>
      <div class="rules-stack">
        <section class="card rules-section"><h3>1　大会要項</h3>
          <dl class="rules-facts"><dt>主催</dt><dd>筑紫リーグ<br><small>あいあいモンキーズ・安徳DBCK・福津フェニックス・リトルWink</small></dd>
          <dt>日時</dt><dd>2027年1月16日（土）</dd>
          <dt>会場</dt><dd>太宰府市総合体育館（とびうめアリーナ）<br>太宰府市大字向佐野21番地2<br>092-408-1354</dd>
          <dt>参加料</dt><dd>1チーム10,000円（当日受付）</dd></dl>
          <h4>会場図・駐車場案内</h4><img class="rules-image" src="./parkingarea.jpg" alt="駐車場・バス入口の案内図">
          <p class="rules-note">駐車は各チーム7台以内を目安に乗り合わせにご協力ください。自家用車は北側入口、バスは東側入口です。バス利用チームは事前に事務局へご連絡ください。</p>
        </section>
        <section class="card rules-section"><h3>2　座席表</h3><img class="rules-image" src="./venue.jpg" alt="座席割表" onerror="this.onerror=null;this.src='./img/seating.png';"></section>
        <section class="card rules-section"><h3>3　大会スケジュール</h3><div class="schedule-list">${schedule.map(([time,label])=>`<div class="schedule-item"><strong>${time}</strong><span>${label}</span></div>`).join("")}</div></section>
        <section class="card rules-section"><h3>4　大会方法</h3><h4>大会方法</h4>${list(method)}<h4>競技方法</h4>${list(competition)}</section>
        <section class="card rules-section"><h3>5　注意事項</h3>${list(cautions)}</section>
      </div>`;
  }
function renderAdmin() {
  const el = document.getElementById("panel-admin");
  if (!el) return;
  if (!adminUnlocked) {
    el.innerHTML = `<div class="card"><h2 class="section-heading">管理画面</h2><input id="pin-input" type="password" placeholder="PIN"> <button id="pin-submit" class="primary-btn" type="button">解除</button></div>`;
    el.querySelector("#pin-submit")?.addEventListener("click", () => {
      if (el.querySelector("#pin-input")?.value === cfg.adminPin) { adminUnlocked = true; renderAdmin(); }
      else alert("PINが違います");
    });
    return;
  }
  const htmlEscape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const stageLabels = { league1: "1次リーグ", league2: "2次リーグ", tournament: "トーナメント" };
  const stageMatches = matches.filter((m) => m.stage === adminStageFilter && m.court === adminCourtFilter);
  const groups = [...new Set(stageMatches.map((m) => m.group_name).filter(Boolean))];
  if (adminGroupFilter && !groups.includes(adminGroupFilter)) adminGroupFilter = "";
  const visibleMatches = stageMatches
    .filter((m) => !adminGroupFilter || m.group_name === adminGroupFilter)
    .filter((m) => adminStatusFilter === "all" || m.status !== "done" || m.score_a == null || m.score_b == null);
  const tabButton = (kind, value, label, active) =>
    `<button class="admin-filter-tab ${active ? "active" : ""}" type="button" data-admin-${kind}="${value}" aria-pressed="${active}">${label}</button>`;
  const scoreInput = (id, label, value) => `
    <label class="admin-score-control">
      <span>${label}</span>
      <div class="admin-score-stepper">
        <button type="button" data-adjust-score="${id}" data-delta="-1" aria-label="${label}を1減らす">−</button>
        <input id="${id}" type="number" min="0" max="12" step="1" inputmode="numeric" value="${value ?? 11}" aria-label="${label}">
        <button type="button" data-adjust-score="${id}" data-delta="1" aria-label="${label}を1増やす">＋</button>
      </div>
    </label>`;
  const listHtml = visibleMatches.map((m) => {
    const displayStatus = visibleMatchStatus(m);
    return `
    <article class="admin-match-card">
      <div class="admin-match-heading">
        <span class="admin-court-chip court-${m.court.toLowerCase()}">${m.court}コート</span>
        <span>${m.time}</span>
        <strong>第${m.match_no}試合</strong>
        <span class="admin-match-group">${htmlEscape(m.group_name || "")}</span>
        <span class="admin-match-status status-${displayStatus.cls}">${displayStatus.text === "Live" ? "LIVE" : displayStatus.text}</span>
      </div>
      <div class="admin-match-teams">
        <div>${prefBadge(m.team_a)}<strong>${htmlEscape(m.team_a)}</strong>${scoreCell(m, "a", false)}</div>
        <div>${prefBadge(m.team_b)}<strong>${htmlEscape(m.team_b)}</strong>${scoreCell(m, "b", false)}</div>
      </div>
      <div class="admin-match-actions">
        <button class="admin-reset-match" type="button" data-reset-match="${htmlEscape(m.id)}" ${testMode || adminBusy ? "disabled" : ""}>得点リセット</button>
        <button class="admin-edit-match" type="button" data-edit-match="${htmlEscape(m.id)}">入力・編集</button>
      </div>
    </article>`;
  }).join("");
  const matchToEdit = matches.find((m) => m.id === adminEditMatchId);
  const modal = matchToEdit ? (() => {
    const isTournament = matchToEdit.stage === "tournament";
    const regulationA = matchToEdit.score_5m_a ?? matchToEdit.score_a;
    const regulationB = matchToEdit.score_5m_b ?? matchToEdit.score_b;
    const finalA = matchToEdit.is_vpoint ? matchToEdit.score_a : regulationA;
    const finalB = matchToEdit.is_vpoint ? matchToEdit.score_b : regulationB;
    return `
      <div class="admin-score-backdrop" data-close-modal>
        <section class="admin-score-modal" role="dialog" aria-modal="true" aria-labelledby="admin-score-title">
          <button class="admin-modal-close" type="button" data-close-modal aria-label="閉じる">×</button>
          <p class="admin-modal-eyebrow">管理者スコア編集（${htmlEscape(stageLabels[matchToEdit.stage])}）</p>
          <h3 id="admin-score-title">${matchToEdit.court}コート 第${matchToEdit.match_no}試合</h3>
          <p class="admin-modal-matchup">${htmlEscape(matchToEdit.team_a)} <span>vs</span> ${htmlEscape(matchToEdit.team_b)}</p>
          <div class="admin-score-section">
            <h4>5分終了時スコア</h4>
            <div class="admin-score-pair">
              ${scoreInput("admin-reg-a", htmlEscape(matchToEdit.team_a), regulationA)}
              ${scoreInput("admin-reg-b", htmlEscape(matchToEdit.team_b), regulationB)}
            </div>
          </div>
          ${isTournament ? `
            <div class="admin-score-section">
              <h4>試合終了時スコア</h4>
              <div class="admin-score-pair">
                ${scoreInput("admin-final-a", htmlEscape(matchToEdit.team_a), finalA)}
                ${scoreInput("admin-final-b", htmlEscape(matchToEdit.team_b), finalB)}
              </div>
            </div>
            <label class="admin-vpoint-toggle"><input id="admin-vpoint" type="checkbox" ${matchToEdit.is_vpoint ? "checked" : ""}> <span>Vポイント決着</span></label>
          ` : ""}
          <p class="admin-modal-error" role="status"></p>
          <div class="admin-modal-actions">
            <button class="admin-cancel-button" type="button" data-close-modal>キャンセル</button>
            <button id="admin-save-match" class="primary-btn" type="button" ${testMode ? "disabled" : ""}>✓ 保存して反映</button>
          </div>
        </section>
      </div>`;
  })() : "";
  el.innerHTML = `
    <div class="card">
      <h2 class="section-heading">管理画面（スコア入力・同期）</h2>
      <div class="admin-test-tools">
        <strong>🧪 動作テスト（本番DBには保存しません）</strong>
        <p>全100試合に仮の得点を設定し、トーナメント全試合をVポイント決着として順位と勝ち上がりを確認できます。</p>
        <button id="test-start" class="primary-btn" type="button" ${testMode || adminBusy ? "disabled" : ""}>テスト開始</button>
        <button id="test-results" type="button" ${testMode ? "" : "disabled"}>テスト結果を確認</button>
        <button id="test-end" type="button" ${testMode && !adminBusy ? "" : "disabled"}>テスト終了</button>
        <p role="status">${testMode ? "🧪 テスト中：仮データは本番に保存されません" : "テスト未開始"}</p>
      </div>
      <section class="admin-site-status">
        <h3>ヘッダー表示状態</h3>
        <div class="admin-site-status-buttons">
          ${Object.entries(HEADER_STATUS_OPTIONS).map(([mode, status]) =>
            `<button type="button" data-header-status="${mode}" class="${headerStatusMode === mode ? "active" : ""}" aria-pressed="${headerStatusMode === mode}" ${testMode || adminBusy ? "disabled" : ""}>${status.label}</button>`
          ).join("")}
        </div>
      </section>
      <div class="admin-reset-tools">
        <div><strong>得点入力のリセット</strong><p>全試合の得点・Vポイント・試合状態を初期化します。</p></div>
        <button id="admin-reset-all" class="admin-danger-button" type="button" ${testMode || adminBusy ? "disabled" : ""}>全得点入力をリセット</button>
      </div>
      <div class="admin-filter-section">
        <div class="admin-filter-row" aria-label="試合ステージ">
          ${tabButton("stage", "league1", "1次リーグ", adminStageFilter === "league1")}
          ${tabButton("stage", "league2", "2次リーグ", adminStageFilter === "league2")}
          ${tabButton("stage", "tournament", "トーナメント", adminStageFilter === "tournament")}
        </div>
        <div class="admin-filter-row" aria-label="コート">
          ${tabButton("court", "A", "Aコート", adminCourtFilter === "A")}
          ${tabButton("court", "B", "Bコート", adminCourtFilter === "B")}
        </div>
        <div class="admin-filter-row admin-filter-secondary">
          ${tabButton("status-filter", "incomplete", "未完了のみ", adminStatusFilter === "incomplete")}
          ${tabButton("status-filter", "all", "全試合", adminStatusFilter === "all")}
          <label class="admin-group-select">グループ
            <select id="admin-group-filter">
              <option value="">すべて</option>
              ${groups.map((group) => `<option value="${htmlEscape(group)}" ${adminGroupFilter === group ? "selected" : ""}>${htmlEscape(group)}</option>`).join("")}
            </select>
          </label>
        </div>
      </div>
      <p id="admin-status" class="admin-save-status" role="status">${htmlEscape(adminStatusNotice || "")}</p>
      <div class="admin-match-list">
        ${listHtml || `<p class="muted admin-empty-list">該当する試合はありません。</p>`}
      </div>
    </div>
    ${modal}
  `;
  el.querySelector("#test-start")?.addEventListener("click", () => {
    try { toggleTestMode(true); }
    catch (e) { console.error("テスト開始エラー", e); alert("テスト開始に失敗しました: " + e.message); }
  });
  el.querySelector("#test-results")?.addEventListener("click", () => {
    if (testMode) document.querySelector('[data-tab="results"]')?.click();
  });
  el.querySelector("#test-end")?.addEventListener("click", () => {
    try { toggleTestMode(false); }
    catch (e) { console.error("テスト終了エラー", e); alert("テスト終了に失敗しました: " + e.message); }
  });
  const resetScoreValues = () => ({
    score_a: null, score_b: null, score_5m_a: null, score_5m_b: null,
    is_vpoint: false, status: "scheduled", updated_at: new Date().toISOString()
  });
  const saveHeaderStatus = async (mode) => {
    if (testMode || adminBusy) return;
    if (!sb) {
      adminStatusNotice = "Supabaseに接続できないためヘッダー表示を保存できません。";
      renderAdmin();
      return;
    }
    adminBusy = true;
    el.querySelectorAll("[data-header-status]").forEach((button) => { button.disabled = true; });
    try {
      const { error } = await sb.from("site_status").upsert({
        id: "header", mode, updated_at: new Date().toISOString()
      });
      if (error) throw error;
      applyHeaderStatus(mode);
      adminStatusNotice = `ヘッダー表示を「${HEADER_STATUS_OPTIONS[mode].label}」に変更しました。`;
    } catch (error) {
      adminStatusNotice = `ヘッダー表示の保存エラー: ${error.message}`;
      console.error("ヘッダー表示を保存できませんでした", error);
    } finally {
      adminBusy = false;
      renderAdmin();
    }
  };
  el.querySelectorAll("[data-header-status]").forEach((button) => button.addEventListener("click", () => {
    saveHeaderStatus(button.dataset.headerStatus);
  }));
  const resetMatchScores = async (matchId) => {
    if (testMode || adminBusy) return;
    const target = matches.find((match) => match.id === matchId);
    if (!target) {
      adminStatusNotice = "対象の試合が見つかりません。";
      renderAdmin();
      return;
    }
    if (!window.confirm(`${target.court}コート 第${target.match_no}試合の得点・Vポイント・試合状態をリセットします。よろしいですか？`)) return;
    if (!sb) {
      adminStatusNotice = "Supabaseに接続できないためリセットできません。";
      renderAdmin();
      return;
    }
    adminBusy = true;
    try {
      const resetValues = resetScoreValues();
      const { data, error } = await sb.from("matches").update(resetValues)
        .eq("id", matchId).select("id").maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Supabaseに対象の試合がありません。");
      Object.assign(target, resetValues);
      adminStatusNotice = `${target.court}コート 第${target.match_no}試合の得点をリセットしました。`;
    } catch (error) {
      adminStatusNotice = `試合の得点リセットに失敗しました: ${error.message}`;
      console.error("試合の得点をリセットできませんでした", error);
    } finally {
      adminBusy = false;
      renderAll();
    }
  };
  el.querySelectorAll("[data-reset-match]").forEach((button) => button.addEventListener("click", () => {
    resetMatchScores(button.dataset.resetMatch);
  }));
  el.querySelector("#admin-reset-all")?.addEventListener("click", async () => {
    if (testMode || adminBusy) return;
    if (!window.confirm("全試合の得点・Vポイント・試合状態をリセットします。この操作は取り消せません。よろしいですか？")) return;
    if (!sb) {
      adminStatusNotice = "Supabaseに接続できないためリセットできません。";
      renderAdmin();
      return;
    }
    adminBusy = true;
    const resetButton = el.querySelector("#admin-reset-all");
    resetButton.disabled = true;
    resetButton.textContent = "リセット中...";
    try {
      const resetValues = resetScoreValues();
      const { data, error } = await sb.from("matches").update(resetValues)
        .not("id", "is", null).select("id");
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("リセット対象の試合がありません。");
      matches.forEach((match) => Object.assign(match, resetValues));
      adminStatusNotice = `全試合の得点をリセットしました（${data.length}試合）。`;
    } catch (error) {
      adminStatusNotice = `全得点のリセットに失敗しました: ${error.message}`;
      console.error("全試合の得点をリセットできませんでした", error);
    } finally {
      adminBusy = false;
      renderAll();
    }
  });
  el.querySelectorAll("[data-admin-stage]").forEach((button) => button.addEventListener("click", () => {
    adminStageFilter = button.dataset.adminStage;
    adminGroupFilter = "";
    adminEditMatchId = null;
    renderAdmin();
  }));
  el.querySelectorAll("[data-admin-court]").forEach((button) => button.addEventListener("click", () => {
    adminCourtFilter = button.dataset.adminCourt;
    adminGroupFilter = "";
    adminEditMatchId = null;
    renderAdmin();
  }));
  el.querySelectorAll("[data-admin-status-filter]").forEach((button) => button.addEventListener("click", () => {
    adminStatusFilter = button.dataset.adminStatusFilter;
    adminEditMatchId = null;
    renderAdmin();
  }));
  el.querySelector("#admin-group-filter")?.addEventListener("change", (event) => {
    adminGroupFilter = event.target.value;
    renderAdmin();
  });
  el.querySelectorAll("[data-edit-match]").forEach((button) => button.addEventListener("click", () => {
    adminEditMatchId = button.dataset.editMatch;
    adminStatusNotice = "";
    renderAdmin();
  }));
  el.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", (event) => {
    if (event.target === event.currentTarget || event.currentTarget.tagName === "BUTTON") {
      adminEditMatchId = null;
      renderAdmin();
    }
  }));
  el.querySelectorAll(".admin-score-stepper input").forEach((input) => {
    input.addEventListener("focus", () => input.select());
  });
  const vpointToggle = el.querySelector("#admin-vpoint");
  if (vpointToggle) {
    const regularA = el.querySelector("#admin-reg-a");
    const regularB = el.querySelector("#admin-reg-b");
    const finalA = el.querySelector("#admin-final-a");
    const finalB = el.querySelector("#admin-final-b");
    const syncFinalScores = () => {
      const enabled = vpointToggle.checked;
      finalA.disabled = !enabled;
      finalB.disabled = !enabled;
      if (!enabled) { finalA.value = regularA.value; finalB.value = regularB.value; }
    };
    vpointToggle.addEventListener("change", syncFinalScores);
    [regularA, regularB].forEach((input) => input.addEventListener("input", () => {
      if (!vpointToggle.checked) syncFinalScores();
    }));
    syncFinalScores();
  }
  el.querySelectorAll("[data-adjust-score]").forEach((button) => button.addEventListener("click", () => {
    const input = el.querySelector(`#${button.dataset.adjustScore}`);
    if (!input || input.disabled) return;
    input.value = Math.max(0, Math.min(12, (Number(input.value) || 0) + Number(button.dataset.delta)));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }));
  el.querySelector("#admin-save-match")?.addEventListener("click", async () => {
    const modalError = el.querySelector(".admin-modal-error");
    const fail = (message) => { modalError.textContent = message; };
    if (testMode) { fail("テスト中のため保存できません。"); return; }
    if (adminBusy) { fail("別の処理中は保存できません。"); return; }
    const target = matches.find((m) => m.id === adminEditMatchId);
    if (!target) { fail("対象の試合が見つかりません。"); return; }
    if (!sb) { fail("Supabaseに接続できないため保存できません。"); return; }
    const readScore = (id) => {
      const raw = el.querySelector(`#${id}`).value.trim();
      return raw === "" ? null : Number(raw);
    };
    const regulationA = readScore("admin-reg-a");
    const regulationB = readScore("admin-reg-b");
    const isVpoint = target.stage === "tournament" && !!el.querySelector("#admin-vpoint")?.checked;
    const finalA = isVpoint ? readScore("admin-final-a") : regulationA;
    const finalB = isVpoint ? readScore("admin-final-b") : regulationB;
    const values = [regulationA, regulationB, finalA, finalB].filter((value) => value != null);
    if (values.some((value) => !Number.isInteger(value) || value < 0 || value > 12)) {
      fail("得点は0〜12の整数で入力してください。"); return;
    }
    if ([[regulationA, regulationB], [finalA, finalB]].some(([a, b]) =>
      (a === 12 && b !== 0) || (b === 12 && a !== 0))) {
      fail("12点は相手の内野が0人の場合のみ入力できます。"); return;
    }
    if (regulationA == null || regulationB == null) {
      fail("終了として保存するには5分終了時の両チームの得点を入力してください。"); return;
    }
    if (isVpoint && (regulationA == null || regulationB == null || regulationA !== regulationB)) {
      fail("Vポイント決着は5分終了時が同点の場合に選択してください。"); return;
    }
    if (isVpoint && (finalA == null || finalB == null || finalA === finalB)) {
      fail("試合終了時はVポイントの勝敗が決まった得点を入力してください。"); return;
    }
    if (target.stage === "tournament" && !isVpoint && regulationA === regulationB) {
      fail("5分終了時が同点の場合はVポイント決着を選択してください。"); return;
    }
    const payload = {
      id: target.id, stage: target.stage, group_name: target.group_name, court: target.court,
      match_no: target.match_no, team_a: target.team_a, team_b: target.team_b,
      score_a: finalA, score_b: finalB, score_5m_a: regulationA, score_5m_b: regulationB,
      is_vpoint: isVpoint, status: "done", updated_at: new Date().toISOString()
    };
    const saveButton = el.querySelector("#admin-save-match");
    saveButton.disabled = true;
    saveButton.textContent = "保存中...";
    try {
      const { error } = await sb.from("matches").upsert(payload);
      if (error) throw error;
      Object.assign(target, payload);
      adminEditMatchId = null;
      adminStatusNotice = `${target.court}コート 第${target.match_no}試合を保存しました。`;
      renderAll();
    } catch (error) {
      saveButton.disabled = false;
      saveButton.textContent = "✓ 保存して反映";
      fail(`保存エラー: ${error.message}`);
    }
  });
}

  function currentTournamentSeeds() {
    const mapping = {};
    for (let rank=1; rank<=5; rank++) {
      const group = rank+'位';
      const games=matches.filter(m=>m.stage==='league2'&&m.group_name===group);
      const names=[...new Set(games.flatMap(m=>[m.team_a,m.team_b]))].filter(n=>prefMap.has(n));
      const finished=games.length===6&&games.every(m=>m.status==='done'&&m.score_a!=null&&m.score_b!=null);
      if (!finished||names.length!==4) continue;
      computeStandingsForTeams(names,'league2',group).forEach((row,i)=>mapping[group+'ー'+(i+1)]=row.team);
    }
    return mapping;
  }
  function renderAll() {

  renderStageSection("panel-schedule", "全試合進行表", null, true);
  renderStageSection("panel-league1", "1次リーグ", "league1", true);
  renderStageSection("panel-league2", "2次リーグ", "league2", true);
      window.GP_SEED_MAP=currentTournamentSeeds();
    renderTournamentBracket();
    renderResults();
  renderRules();
  renderTeams();
  renderAdmin();
  scheduleFitNames();
  document.dispatchEvent(new Event("gp-matches-updated"));
}

async function load() {
  await refreshHeaderStatus();
  window.setInterval(() => {
    if (document.visibilityState === "visible") refreshHeaderStatus();
  }, 30000);
  window.addEventListener("focus", refreshHeaderStatus);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshHeaderStatus();
  });
  try {
    if (sb) {
      const { data } = await sb.from("matches").select("*").order("match_no", { ascending: true });
              if (!testMode && data && data.length) {
        const map = new Map(data.map((r) => [r.id, r]));
        matches = initialMatches.map((m) => {
            const stored = map.get(m.id) || {};
            const merged = { ...m, ...stored };
            // Ignore historical wrong group_name values in Supabase for league1.
            if (merged.stage === "league1") merged.group_name = actualLeagueGroup(merged);
            return merged;
          });
      }
    }
  } catch (e) {}

  renderAll();

  const gameEl = document.getElementById("panel-game");
  if (gameEl) {
    import("./game.js?v=20270102-minigame-v1")
      .then((m) => {
        if (typeof m.mountReactionGame === "function") {
          m.mountReactionGame(gameEl, sb);
        }
      })
      .catch(() => {});
  }
}

load();

/* Integrated unchanged bracket layer: tournament-bracket.js */
/* 筑紫グランプリ トーナメント表 v5 */
(()=>{'use strict';
const style=document.createElement('style');style.textContent=`
.gp5{background:linear-gradient(135deg,#080b0f,#202731 55%,#0b0e13);border:1px solid #5b6570;border-radius:12px;padding:6px;margin:0 0 14px;color:#fff}
.gp5 h3{margin:2px 0 6px;font-size:13px;color:#f6d985}
.gp5 .bracket5{width:100%;display:flex;justify-content:center;overflow:hidden}
.gp5 svg{display:block;width:100%;height:auto;max-height:calc(100dvh - 155px)}
.gp5 .below5{margin-top:9px;border-top:1px dashed #596473;padding-top:9px}
.gp5 .below5 h4{font-size:12px;color:#f3d383;margin:0 0 7px}
.gp5 .cards5{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:7px}
.gp5 .card5{padding:8px 10px;border:1px solid var(--border);border-radius:12px;background:var(--card);box-shadow:var(--card-shadow);color:var(--text)}
.gp5 .card5:not(.court-b){border-left:4px solid var(--court-a)}
.gp5 .card5.court-b{border-left:4px solid var(--court-b)}
.gp5 .card5 .chip-row{margin-bottom:5px}
.gp5 .card5-title{flex:1 1 auto;min-width:0;font-weight:700}
.gp5 .card5 .team-line{gap:6px;padding:4px 0;border-bottom:1px solid var(--border)}
.gp5 .card5 .team-line:last-child{border-bottom:0}
.gp5 .card5 .team-left{gap:4px;font-size:12px}
.gp5 .card5 .pref-badge{flex:0 0 auto;padding:1px 4px;font-size:9px}
.gp5 .card5 .match-team-name{display:inline-block;flex:0 1 auto;min-width:0;white-space:nowrap;overflow:visible}
.gp5 .card5 .score-num{min-width:24px;text-align:center;font-size:14px}
.gp5 .gp5-team-name{font-family:inherit;font-weight:700}
.gp5 .gp5-pref-label{font-family:inherit;font-weight:800}
@media(max-width:650px){.gp5{padding:3px}.gp5 .cards5{display:flex;flex-direction:column;gap:6px}.gp5 .card5{width:100%;box-sizing:border-box}}
`;document.head.appendChild(style);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const seeds={A:['1位ー1','3位ー2','4位ー1','2位ー1','1位ー4','1位ー3','2位ー2','3位ー1','2位ー3','1位ー2'],B:['2位ー4','5位ー2','5位ー3','4位ー4','4位ー2','3位ー4','4位ー3','5位ー4','5位ー1','3位ー3']};
let selectedTournamentCourt='A';
function make(c,rows){
 const seedLabels=seeds[c],seedTeams=seedLabels.map(label=>window.GP_SEED_MAP?.[label]||''),S=seedLabels.map((label,i)=>seedTeams[i]||label),match=new Map(rows.map(r=>[+r.match_no,r]));
 const defs={36:[S[1],S[2]],37:[S[7],S[8]],38:[S[3],S[4]],39:[S[5],S[6]],40:[S[0],`${c}36勝者`],41:[`${c}37勝者`,S[9]],42:[`${c}40敗者`,`${c}38敗者`],43:[`${c}39敗者`,`${c}41敗者`],44:[`${c}40勝者`,`${c}38勝者`],45:[`${c}39勝者`,`${c}41勝者`],46:[`${c}36敗者`,`${c}37敗者`],47:[`${c}42敗者`,`${c}43敗者`],48:[`${c}42勝者`,`${c}43勝者`],49:[`${c}44敗者`,`${c}45敗者`],50:[`${c}44勝者`,`${c}45勝者`]};
 const memo=new Map();function result(n){if(memo.has(n))return memo.get(n);const r=match.get(n);const names=defs[n].map(s=>{const a=s.match(/^[AB](\d+)(勝者|敗者)$/);if(!a)return s;const p=result(+a[1]);return (a[2]==='勝者'?p.win:p.lose)||s;});const done=r?.status==='done'&&r.score_a!=null&&r.score_b!=null;const scores=done?[+r.score_a,+r.score_b]:[null,null];const regulationScores=done?[+(r.score_5m_a??r.score_a),+(r.score_5m_b??r.score_b)]:[null,null];const isVpoint=done&&r.is_vpoint===true;const k=done&&scores[0]!==scores[1]?(scores[0]>scores[1]?0:1):-1;const v={names,scores,regulationScores,isVpoint,k,win:k<0?null:names[k],lose:k<0?null:names[1-k]};memo.set(n,v);return v;}
 Object.keys(defs).forEach(n=>result(+n));
 // Compact: 390px total width, 10 seed slots at 34px vertical intervals.
 const Y=Array.from({length:10},(_,i)=>16+i*34),avg=(a,b)=>(a+b)/2;
 const y={36:avg(Y[1],Y[2]),37:avg(Y[7],Y[8]),38:avg(Y[3],Y[4]),39:avg(Y[5],Y[6])};y[40]=avg(Y[0],y[36]);y[41]=avg(y[37],Y[9]);y[44]=avg(y[40],y[38]);y[45]=avg(y[39],y[41]);y[50]=avg(y[44],y[45]);
 // Every round's vertical junction is aligned: 108, 174, 236, 294.
 const X={36:108,37:108,38:174,39:174,40:174,41:174,44:236,45:236,50:294};
 const T=(x,yy,s,size=7,color='#fff',weight=700)=>`<text x="${x}" y="${yy}" fill="${color}" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
 const R=(x,yy,w,h,fill,stroke,rad=4)=>`<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}" stroke-width=".75"/>`;
 let shineClipDefs='',prefBadgeIndex=0;
 const bracketIdentity=(name,x,baseline,width,teamSize=7,badgeSize=5.5,textColor='#fff')=>{
  if(!name)return '';
  const pref=prefMap.get(name),short=pref?pref.replace(/県$/,''):'';
  const palette=pref?TOURNAMENT_PREF_STYLES[pref]||TOURNAMENT_PREF_STYLES.default:null;
  let textX=x;
  let output='';
  if(short&&palette){
   const badgeWidth=short.length*badgeSize+4,badgeHeight=badgeSize+2;
   const clipId=`${c}-pref-clip-${prefBadgeIndex++}`,badgeY=baseline-badgeHeight+1;
   shineClipDefs+=`<clipPath id="${clipId}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${badgeY}" width="${badgeWidth}" height="${badgeHeight}" rx="${badgeHeight/2}"/></clipPath>`;
   output+=`<rect class="gp5-pref-badge" x="${x}" y="${badgeY}" width="${badgeWidth}" height="${badgeHeight}" rx="${badgeHeight/2}" fill="url(#gp-pref-${c}-${palette.id})" stroke="${palette.stroke}" stroke-width=".6"/>`;
   output+=`<g class="gp5-sheen-clip" clip-path="url(#${clipId})"><rect class="gp5-sheen gp5-pref-sheen" x="${x}" y="${badgeY-badgeHeight*.6}" width="${badgeWidth*.55}" height="${badgeHeight*2.2}" fill="url(#${c}-shine)"/></g>`;
   output+=`<text class="gp5-pref-label" data-max-width="${badgeWidth}" data-base-font-size="${badgeSize}" data-badge-center-x="${x+badgeWidth/2}" data-badge-center-y="${badgeY+badgeHeight/2}" data-base-y="${baseline}" x="${x+badgeWidth/2}" y="${baseline}" text-anchor="middle" fill="${palette.text}" font-size="${badgeSize}" font-weight="800">${esc(short)}</text>`;
   textX=x+badgeWidth+2;
  }
  const nameWidth=Math.max(1,x+width-textX);
  output+=`<text class="gp5-team-name" data-max-width="${nameWidth}" x="${textX}" y="${baseline}" fill="${textColor}" font-size="${teamSize}" font-weight="700">${esc(name)}</text>`;
  return output;
 };
 const edges=[[0,40,0],[1,36,0],[2,36,1],[3,38,0],[4,38,1],[5,39,0],[6,39,1],[7,37,0],[8,37,1],[9,41,1],[36,40,1],[37,41,0],[40,44,0],[38,44,1],[39,45,0],[41,45,1],[44,50,0],[45,50,1]];
 let grey='',red='',nodes='',nums='';
 // Each match has ONE shared vertical junction; source segments join it directly.
 for(const [from,to,slot] of edges){const leaf=from<10,fx=leaf?80:X[from],fy=leaf?Y[from]:y[from],tx=X[to],ty=y[to];
 const junction=leaf?(to===36||to===37?96:to===38||to===39?156:156):(to===40||to===41?156:to===44||to===45?220:278);
 const path=`<path d="M${fx} ${fy} H${junction} V${ty} H${tx}" fill="none" stroke="COLOR" stroke-width="WIDTH" stroke-linejoin="round"/>`;
 const sourceName=leaf?S[from]:result(from).win;
   const won=!!sourceName && result(to).win===sourceName && result(to).k===slot;
 if(won){
  const redStart=leaf?fx:(from<=37?96:from<=41?156:220);
  red+=`<path d="M${redStart} ${fy} H${junction} V${ty} H${junction}" fill="none" stroke="#e11d48" stroke-width="2.8" stroke-linejoin="round"/>`;
  grey+=`<path d="M${junction} ${ty} H${tx}" fill="none" stroke="#687987" stroke-width="1.1"/>`;
 }else grey+=path.replace('COLOR','#687987').replace('WIDTH','1.1');
 }
 // Keep the seed label visible above the resolved team identity.
 for(let i=0;i<10;i++){
  const team=seedTeams[i];
  nodes+=R(1,Y[i]-13,79,26,`url(#${c}-metalBlack)`,'#748392')+T(5,Y[i]-4,seedLabels[i],5.5,'#d4e0eb');
  if(team)nodes+=bracketIdentity(team,3,Y[i]+6,75,7,5.5,'#fff');
 }
 // Match numbers exactly LEFT of the vertical segment, near its vertical midpoint.
 const positions={36:84,37:84,38:144,39:144,40:144,41:144,44:207,45:207,50:264};
 for(const n of [36,37,38,39,40,41,44,45,50]){
 nodes+=T(positions[n],y[n]-3,`${c}${n}`,8,'#f9d67a',900);
    const v=result(n);
   for(let side=0;side<2;side++) if(v.scores[side]!=null){
     const sy=y[n]+(side===0?-15:3);
     const scoreX=X[n]+3;
     const regulation=v.regulationScores[side]??v.scores[side];
     const regulationWidth=Math.min(6.2,String(regulation).length*3.1);
     nums+=`<rect data-score-match="${n}" data-score-side="${side}" data-score-role="regulation" x="${scoreX}" y="${sy}" width="9.3" height="11" rx="2" fill="#355eb5"/>`;
     nums+=`<text data-score-match="${n}" data-score-side="${side}" data-score-role="regulation-label" x="${scoreX+4.65}" y="${sy+8}" text-anchor="middle" textLength="${regulationWidth}" lengthAdjust="spacingAndGlyphs" fill="#fff" font-size="7" font-weight="700">${esc(regulation)}</text>`;
     if(v.isVpoint){
      const vpointWidth=Math.min(6.2,String(v.scores[side]).length*3.1);
      nums+=`<rect data-score-match="${n}" data-score-side="${side}" data-score-role="vpoint-score-frame" x="${scoreX+10}" y="${sy}" width="9.3" height="11" rx="2" fill="#355eb5"/>`;
      nums+=`<text data-score-match="${n}" data-score-side="${side}" data-score-role="vpoint-score" x="${scoreX+14.65}" y="${sy+8}" text-anchor="middle" textLength="${vpointWidth}" lengthAdjust="spacingAndGlyphs" fill="#fff" font-size="7" font-weight="700">${esc(v.scores[side])}</text>`;
      if(v.k===side){
       nums+=`<rect class="vpoint-svg-badge" data-score-match="${n}" data-score-side="${side}" data-score-role="vpoint-badge" x="${scoreX+20}" y="${sy+1}" width="7" height="7" rx="3.5" fill="url(#${c}-vpointMetal)"/>`;
       nums+=`<text class="vpoint-svg-label" data-score-match="${n}" data-score-side="${side}" data-score-role="vpoint-label" x="${scoreX+23.5}" y="${sy+6.3}" text-anchor="middle" fill="#fff" font-size="4.5" font-weight="900">V</text>`;
      }
     }
   }
 }
 
 const final=result(50),cy=y[50],finalStart=final.win?278:294;grey+=`<path d="M${finalStart} ${cy} H319" fill="none" stroke="${final.win?'#e11d48':'#687987'}" stroke-width="${final.win?2.8:1.1}"/>`;
 // Champion box is centred exactly on the final horizontal line.
 const championY=cy-18,championClipId=`${c}-champion-clip`;
 shineClipDefs+=`<clipPath id="${championClipId}" clipPathUnits="userSpaceOnUse"><rect x="319" y="${championY}" width="70" height="36" rx="5"/></clipPath>`;
 nodes+=`<rect class="gp5-champion-box" x="319" y="${championY}" width="70" height="36" rx="5" fill="url(#${c}-metalGold)" stroke="#fef08a" stroke-width=".75"/>`;
 nodes+=`<g class="gp5-sheen-clip" clip-path="url(#${championClipId})"><rect class="gp5-sheen gp5-champion-sheen" x="319" y="${championY-21.6}" width="38.5" height="79.2" fill="url(#${c}-shine)"/></g>`;
 nodes+=T(323,cy-6,'🏆 優勝',8,'#231500',900)+bracketIdentity(final.win,218,cy+9,88,8,7,'#000');
 nodes+=R(319,cy+25,70,24,`url(#${c}-metalSilver)`,'#f8fafc',5)+T(323,cy+34,'🥈 準優勝',7,'#111827',900)+bracketIdentity(final.lose,218,cy+46,88,8,7,'#000');
 const prefGradients=Object.values(TOURNAMENT_PREF_STYLES).map(p=>`<linearGradient id="gp-pref-${c}-${p.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.colors[0]}"/><stop offset=".48" stop-color="${p.colors[1]}"/><stop offset="1" stop-color="${p.colors[2]}"/></linearGradient>`).join('');
 const svg=`<svg viewBox="0 0 390 342" role="img" aria-label="${c}コート勝ち上がり表"><defs>${prefGradients}<linearGradient id="${c}-metalBlack" x2="1" y2="1"><stop stop-color="#303c49"/><stop offset=".5" stop-color="#0a0e13"/><stop offset="1" stop-color="#28313d"/></linearGradient><linearGradient id="${c}-metalGold" x2="1" y2="1"><stop stop-color="#fff3ae"/><stop offset=".5" stop-color="#dda91f"/><stop offset="1" stop-color="#91610c"/></linearGradient><linearGradient id="${c}-metalSilver" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#b7c1cd"/><stop offset="1" stop-color="#68788d"/></linearGradient><linearGradient id="${c}-vpointMetal" x2="1" y2="1"><stop stop-color="#ffb3b3"/><stop offset=".5" stop-color="#d71920"/><stop offset="1" stop-color="#76000b"/></linearGradient><linearGradient id="${c}-shine" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".78"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>${shineClipDefs}</defs>${grey}${red}${nodes}${nums}</svg>`;
 const titles={42:'5位・7位への振り分け',43:'5位・7位への振り分け',46:'9位決定戦',47:'7位決定戦',48:'5位決定戦',49:'3位決定戦'};
 const cards=[42,43,46,47,48,49].map(n=>{
  const v=result(n),done=v.scores.every(score=>score!=null);
  const scoreMatch={stage:'tournament',is_vpoint:v.isVpoint,score_a:v.scores[0],score_b:v.scores[1],score_5m_a:v.regulationScores[0],score_5m_b:v.regulationScores[1]};
  return `<div class="card5 match-card ${c==='B'?'court-b':''}">
   <div class="chip-row"><span class="stage-chip">${c}${n}</span><span class="card5-title">${titles[n]}</span><span class="match-status status-${done?'done':'scheduled'}">${done?'終了':'予定'}</span></div>
   ${v.names.map((name,i)=>{const won=v.k===i;return `<div class="team-line"><div class="team-left">${prefBadge(name)}<span class="match-team-name">${esc(name)}</span>${won?'<span class="win-badge" aria-label="勝利">Win</span>':''}</div>${scoreCell(scoreMatch,i===0?'a':'b',won)}</div>`;}).join('')}
  </div>`;
 }).join('');
 return `<section class="gp5" data-tournament-panel="${c}"${c===selectedTournamentCourt?'':' hidden'}><h3>${c==='A'?'GRAND PRIX':'CHALLENGE'} TOURNAMENT（${c}コート）</h3><div class="bracket5">${svg}</div><div class="below5"><h4>順位決定戦・振り分け戦（試合順）</h4><div class="cards5">${cards}</div></div></section>`;
}
function selectTournamentCourt(court) {
 if(court!=='A'&&court!=='B')return;
 selectedTournamentCourt=court;
 const el=document.getElementById('panel-tournament');
 if(!el)return;
 el.querySelectorAll('[data-tournament-court]').forEach(button=>{
  button.setAttribute('aria-pressed',String(button.dataset.tournamentCourt===court));
 });
 el.querySelectorAll('[data-tournament-panel]').forEach(panel=>{
  panel.hidden=panel.dataset.tournamentPanel!==court;
 });
 requestAnimationFrame(()=>requestAnimationFrame(()=>{fitBracketTeamNames();fitMatchNames();}));
}
function update() {
 const el=document.getElementById('panel-tournament');
 if(!el)return;
 const data=window.GP_TEST_MATCHES||matches.filter(match=>match.stage==='tournament');
 const buttons=`<div class="tournament-court-switch" role="group" aria-label="トーナメントの切り替え">
  <button type="button" class="tournament-court-button" data-tournament-court="A" aria-pressed="${selectedTournamentCourt==='A'}">Aコート・グランプリ</button>
  <button type="button" class="tournament-court-button" data-tournament-court="B" aria-pressed="${selectedTournamentCourt==='B'}">Bコート・チャレンジ</button>
 </div>`;
 el.innerHTML='<h2 class="section-heading">トーナメント表</h2>'+buttons+['A','B'].map(c=>make(c,data.filter(r=>r.court===c))).join('');
 requestAnimationFrame(()=>requestAnimationFrame(()=>{fitBracketTeamNames();fitMatchNames();}));
}
let tournamentRefreshInFlight=false;
async function refreshTournamentData() {
 if(!sb||window.GP_TEST_MATCHES||tournamentRefreshInFlight)return;
 tournamentRefreshInFlight=true;
 try {
  const {data:rows,error}=await sb.from('matches').select('*').eq('stage','tournament');
  if(error)throw error;
  if(!Array.isArray(rows))throw new Error('トーナメントデータを取得できませんでした。');
  if(window.GP_TEST_MATCHES)return;
  const rowsById=new Map(rows.map(row=>[row.id,row]));
  const displayedFields=['team_a','team_b','score_a','score_b','score_5m_a','score_5m_b','is_vpoint','status'];
  let changed=false;
  matches=matches.map(match=>{
   if(match.stage!=='tournament')return match;
   const stored=rowsById.get(match.id);
   if(!stored)return match;
   const localUpdated=Date.parse(match.updated_at||'')||0;
   const storedUpdated=Date.parse(stored.updated_at||'')||0;
   const updated=localUpdated>storedUpdated?match:{...match,...stored};
   if(displayedFields.some(field=>match[field]!==updated[field]))changed=true;
   return updated;
  });
  if(changed)update();
 } catch(error) {
  console.error('トーナメントデータをバックグラウンド更新できませんでした',error);
 } finally {
  tournamentRefreshInFlight=false;
 }
}
document.addEventListener('click',e=>{
 const courtButton=e.target.closest('[data-tournament-court]');
 if(courtButton){
  selectTournamentCourt(courtButton.dataset.tournamentCourt);
  return;
 }
 if(!e.target.closest('[data-tab="tournament"]'))return;
 update();
 void refreshTournamentData();
});
document.addEventListener('gp-matches-updated',()=>{
 const el=document.getElementById('panel-tournament');
 if(el&&!el.classList.contains('hidden'))update();
});
})();


/* Integrated unchanged bracket layer: tournament-bracket-v6.js */
/* 筑紫グランプリ トーナメント調整 v6: v5 の後で読み込む */
(()=>{'use strict';
const oldToNew=x=>{
  const pairs=[[0,0],[80,80],[96,104],[108,116],[156,145],[174,157],[220,192],[236,204],[278,239],[294,252],[319,275],[389,389]];
  for(let i=1;i<pairs.length;i++)if(x<=pairs[i][0]){const [a,b]=pairs[i-1],[c,d]=pairs[i];return b+(x-a)*(d-b)/(c-a);}return x;
};
function fixSvg(svg){if(svg.dataset.gpV6)return;svg.dataset.gpV6='1';
  // All horizontal coordinates are compressed with a shared transformation,
  // preserving connections and avoiding discontinuities at the round junctions.
  const children=[...svg.querySelectorAll('path,rect,text,foreignObject')];
  for(const el of children){
    if(el.tagName.toLowerCase()==='path'){
      const d=el.getAttribute('d')||'';
      const parts=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+) V([\d.]+) H([\d.]+)$/);
      if(parts){let [,a,y,b,yy,c]=parts;el.setAttribute('d',`M${oldToNew(+a).toFixed(2)} ${y} H${oldToNew(+b).toFixed(2)} V${yy} H${oldToNew(+c).toFixed(2)}`);continue;}
      const straight=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+)$/);
      if(straight){el.setAttribute('d',`M${oldToNew(+straight[1]).toFixed(2)} ${straight[2]} H${oldToNew(+straight[3]).toFixed(2)}`);}
    }else if(el.tagName.toLowerCase()==='rect'){
      if(el.classList.contains('gp5-pref-badge'))continue;
      const x=+el.getAttribute('x'),w=+el.getAttribute('width');
      if(x===319){ // Gold and silver: same width as left entrant boxes.
        el.setAttribute('x','275');el.setAttribute('width','96');
      }else if(x===1){ // Left seed boxes retain their original size.
      }else{el.setAttribute('x',oldToNew(x).toFixed(2));}
    }else if(el.tagName.toLowerCase()==='foreignobject'){
      const x=+el.getAttribute('x');
      if(x>=319)el.setAttribute('x',x-44);else if(x>80)el.setAttribute('x',oldToNew(x).toFixed(2));
    }else if(el.tagName.toLowerCase()==='text'){
      if(el.classList.contains('gp5-pref-label')||el.classList.contains('gp5-team-name'))continue;
      const text=el.textContent||'',x=+el.getAttribute('x');
      const match=text.match(/^([AB])(36|37|38|39|40|41|44|45|50)$/);
      if(match){
        const n=+match[2];
        // Position all game numbers to the left of their incoming vertical,
        // and slightly above the midpoint, without touching outgoing lines.
        const left={36:86,37:86,38:126,39:126,40:126,41:126,44:175,45:175,50:214};
        el.setAttribute('x',left[n]);
        const y=+el.getAttribute('y');el.setAttribute('y',(y-3).toFixed(1));
        el.setAttribute('font-size','7.2');
      }else if(x>=319){el.setAttribute('x',x-44);}else if(x>80){el.setAttribute('x',oldToNew(x).toFixed(2));}
    }
  }
  // For A36/A37: move the first-round junction farther right and keep its
  // labels just inside the bend, making room for the match number.
  for(const p of svg.querySelectorAll('path')){
    const d=p.getAttribute('d')||'';
    // The first round should visibly embrace the game ID, not stop before it.
    // Existing path geometry is preserved after the shared compression.
  }
  svg.setAttribute('viewBox','0 0 390 342');
}
function fix(){document.querySelectorAll('#panel-tournament .gp5 svg').forEach(fixSvg);}
const observer=new MutationObserver(()=>{if(document.querySelector('#panel-tournament .gp5 svg:not([data-gp-v6])'))fix();});
function start(){const host=document.getElementById('panel-tournament');if(!host)return;observer.observe(host,{childList:true,subtree:true});fix();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();


/* Integrated unchanged bracket layer: tournament-bracket-v7.js */
/* v7: v6 のトーナメントSVGに対する位置調整 */
(()=>{'use strict';
// v6 coordinates -> v7. First round unchanged; subsequent round spans 48 units,
// champion connector 24 units. Both sides use the same mapping.
const anchors=[[0,0],[80,80],[104,104],[116,116],[145,151],[157,164],[192,199],[204,212],[239,247],[252,260],[275,284],[371,380],[390,399]];
function map(x){for(let i=1;i<anchors.length;i++){const [a,b]=anchors[i-1],[c,d]=anchors[i];if(x<=c)return b+(x-a)*(d-b)/(c-a);}return x+9;}
function fix(svg){if(svg.dataset.gpV7)return;svg.dataset.gpV7='1';
 for(const p of svg.querySelectorAll('path')){
  const d=p.getAttribute('d')||'';
  const m=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+) V([\d.]+) H([\d.]+)$/);
  if(m){p.setAttribute('d',`M${map(+m[1]).toFixed(2)} ${m[2]} H${map(+m[3]).toFixed(2)} V${m[4]} H${map(+m[5]).toFixed(2)}`);continue;}
  const s=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+)$/);
  if(s)p.setAttribute('d',`M${map(+s[1]).toFixed(2)} ${s[2]} H${map(+s[3]).toFixed(2)}`);
 }
 for(const r of svg.querySelectorAll('rect,foreignObject')){
  if(r.classList.contains('gp5-pref-badge'))continue;
  const x=+r.getAttribute('x');if(x<=1)continue;
  r.setAttribute('x',map(x).toFixed(2));
 }
 const labelX={36:84,37:84,38:142,39:142,40:142,41:142,44:190,45:190,50:238};
 for(const t of svg.querySelectorAll('text')){
  if(t.classList.contains('gp5-pref-label')||t.classList.contains('gp5-team-name'))continue;
  const x=+t.getAttribute('x');const m=(t.textContent||'').match(/^[AB](36|37|38|39|40|41|44|45|50)$/);
  if(m){
    t.setAttribute('x',labelX[+m[1]]);
    // Move down to vertical junction's centre, while leaving space above the outgoing line.
    t.setAttribute('y',(+t.getAttribute('y')+7).toFixed(1));
    t.setAttribute('font-size','7.2');
  }else if(x>80)t.setAttribute('x',map(x).toFixed(2));
 }
 svg.setAttribute('viewBox','0 0 400 342');
}
function scan(){document.querySelectorAll('#panel-tournament .gp5 svg[data-gp-v6]:not([data-gp-v7])').forEach(fix);}
function start(){const host=document.getElementById('panel-tournament');if(!host)return;new MutationObserver(scan).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-gp-v6']});scan();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();


/* Integrated unchanged bracket layer: tournament-bracket-v8.js */
/* v8: A36/A37の位置を維持し、他の試合番号と横線の長さを調整 */
(()=>{'use strict';
// v7 -> v8: 1回戦の横方向はそのまま、後続の各ラウンド間を24単位に統一。
const anchors=[[0,0],[80,80],[104,104],[116,116],[151,133.5],[164,140],[199,157.5],[212,164],[247,181.5],[260,188],[284,212],[380,308],[400,328]];
function map(x){for(let i=1;i<anchors.length;i++){const [a,b]=anchors[i-1],[c,d]=anchors[i];if(x<=c)return b+(x-a)*(d-b)/(c-a);}return x-72;}
function fix(svg){if(svg.dataset.gpV8)return;svg.dataset.gpV8='1';
 for(const path of svg.querySelectorAll('path')){
  const d=path.getAttribute('d')||'';
  const m=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+) V([\d.]+) H([\d.]+)$/);
  if(m){path.setAttribute('d',`M${map(+m[1]).toFixed(2)} ${m[2]} H${map(+m[3]).toFixed(2)} V${m[4]} H${map(+m[5]).toFixed(2)}`);continue;}
  const s=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+)$/);
  if(s)path.setAttribute('d',`M${map(+s[1]).toFixed(2)} ${s[2]} H${map(+s[3]).toFixed(2)}`);
 }
 for(const r of svg.querySelectorAll('rect,foreignObject')){if(r.classList.contains('gp5-pref-badge'))continue;const x=+r.getAttribute('x');if(x>1)r.setAttribute('x',map(x).toFixed(2));}
 const labelX={36:84,37:84,38:115,39:115,40:115,41:115,44:139,45:139,50:163};
 for(const t of svg.querySelectorAll('text')){
  if(t.classList.contains('gp5-pref-label')||t.classList.contains('gp5-team-name'))continue;
  const content=t.textContent||'',m=content.match(/^[AB](36|37|38|39|40|41|44|45|50)$/);
  if(m){const n=+m[1];t.setAttribute('x',labelX[n]);
   // Keep A36/A37 perfect as requested. Other labels use the same baseline relative to junction.
   t.setAttribute('font-size','7.2');
  }else{const x=+t.getAttribute('x');if(x>80)t.setAttribute('x',map(x).toFixed(2));}
 }
 const scoreX={36:106.7,37:106.7,38:136.2,39:136.2,40:136.2,41:136.2,44:160.2,45:160.2,50:184.2};
 for(const score of svg.querySelectorAll('[data-score-match]')){
  const x=scoreX[+score.dataset.scoreMatch],role=score.dataset.scoreRole;
  const text=score.tagName.toLowerCase()==='text';
  const offset=role==='vpoint-score-frame'?10:role==='vpoint-score'?14.65:role==='vpoint-badge'?20:role==='vpoint-label'?23.5:role==='regulation-label'?4.65:(text?4:0);
  score.setAttribute('x',(x+offset).toFixed(2));
 }
 svg.setAttribute('viewBox','0 0 310 342');
}
function scan(){document.querySelectorAll('#panel-tournament .gp5 svg[data-gp-v7]:not([data-gp-v8])').forEach(fix);}
function start(){const host=document.getElementById('panel-tournament');if(!host)return;new MutationObserver(scan).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-gp-v7']});scan();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

