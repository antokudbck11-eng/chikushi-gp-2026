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

document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("cgp-theme", next); } catch (e) {}
});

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

const bannerCandidates = ["./banner.jpg", "./banner.jpg.jpg", `./${encodeURIComponent("グランプリ幕.jpg")}`];
applyImageWithFallback(document.getElementById("hero-img"), bannerCandidates, () => {
  document.getElementById("hero-banner")?.classList.add("hidden");
});
applyImageWithFallback(document.getElementById("intro-img"), ["./top.jpg", ...bannerCandidates], () => {
  const introImg = document.getElementById("intro-img");
  if (introImg) introImg.style.display = "none";
});

const prefMap = new Map((cfg.teams || []).map((t) => [t.name, t.pref || ""]));
const KNOWN_PREFS = new Set(["福岡県", "長崎県", "山口県", "宮崎県", "大分県", "佐賀県", "島根県", "広島県"]);
const prefBadge = (name) => {
  const p = prefMap.get(name);
  if (!p) return "";
  const attr = KNOWN_PREFS.has(p) ? ` data-pref="${p}"` : "";
  return `<span class="pref-badge"${attr}>${p}</span>`;
};

const sb = (window.supabase && cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey)
  ? window.supabase.createClient(cfg.supabase.url, cfg.supabase.anonKey)
  : null;

const CEREMONY_SCHEDULE = [
  { time: "08:00", label: "開場", courtA: "", courtB: "" },
  { time: "08:20", label: "アップ（第1部）", courtA: "RISING / 周船寺 / あいあい / 高取 / リトル", courtB: "香住丘 / 福津 / 飯倉 / 添田 / 安徳" },
  { time: "08:30", label: "アップ（第2部）", courtA: "大村 / 富任 / 勝山 / 三股 / 高蔵", courtB: "オオハタ / シュネル / 亀山南 / ADVANCE / 八雲" },
  { time: "08:40", label: "監督会議", courtA: "", courtB: "" },
  { time: "08:45", label: "開会式", courtA: "", courtB: "" },
  { time: "12:00", label: "昼食（1次リーグ結果）", courtA: "", courtB: "" },
  { time: "15:05", label: "休憩（トーナメント確認）", courtA: "", courtB: "" },
  { time: "17:30", label: "閉会式", courtA: "", courtB: "" }
];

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
    { no: 36, time: "15:15", stage: "tournament", group: "T1", a: "3位-2", b: "4位-1" },
    { no: 37, time: "15:24", stage: "tournament", group: "T1", a: "3位-1", b: "2位-3" },
    { no: 38, time: "15:33", stage: "tournament", group: "T1", a: "2位-1", b: "1位-4" },
    { no: 39, time: "15:42", stage: "tournament", group: "T1", a: "1位-3", b: "2位-2" },
    { no: 40, time: "15:51", stage: "tournament", group: "T2", a: "1位-1", b: "A36勝者" },
    { no: 41, time: "16:00", stage: "tournament", group: "T2", a: "A37勝者", b: "1位-2" },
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
    { no: 21, time: "12:50", stage: "league2", group: "4位", a: "A4位", b: "B4位" },
    { no: 22, time: "12:59", stage: "league2", group: "4位", a: "C4位", b: "D4位" },
    { no: 23, time: "13:08", stage: "league2", group: "5位", a: "A5位", b: "B5位" },
    { no: 24, time: "13:17", stage: "league2", group: "5位", a: "C5位", b: "D5位" },
    { no: 25, time: "13:26", stage: "league2", group: "3位", a: "C3位", b: "D3位" },
    { no: 26, time: "13:35", stage: "league2", group: "4位", a: "A4位", b: "C4位" },
    { no: 27, time: "13:44", stage: "league2", group: "4位", a: "B4位", b: "D4位" },
    { no: 28, time: "13:53", stage: "league2", group: "5位", a: "A5位", b: "C5位" },
    { no: 29, time: "14:02", stage: "league2", group: "5位", a: "B5位", b: "D5位" },
    { no: 30, time: "14:11", stage: "league2", group: "3位", a: "B3位", b: "D3位" },
    { no: 31, time: "14:20", stage: "league2", group: "4位", a: "A4位", b: "D4位" },
    { no: 32, time: "14:29", stage: "league2", group: "4位", a: "B4位", b: "C4位" },
    { no: 33, time: "14:38", stage: "league2", group: "5位", a: "A5位", b: "D5位" },
    { no: 34, time: "14:47", stage: "league2", group: "5位", a: "B5位", b: "C5位" },
    { no: 35, time: "14:56", stage: "league2", group: "3位", a: "B3位", b: "C3位" },
    { no: 36, time: "15:15", stage: "tournament", group: "T1", a: "5位-2", b: "5位-3" },
    { no: 37, time: "15:24", stage: "tournament", group: "T1", a: "5位-4", b: "5位-1" },
    { no: 38, time: "15:33", stage: "tournament", group: "T1", a: "4位-4", b: "4位-2" },
    { no: 39, time: "15:42", stage: "tournament", group: "T1", a: "3位-4", b: "4位-3" },
    { no: 40, time: "15:51", stage: "tournament", group: "T2", a: "2位-4", b: "B36勝者" },
    { no: 41, time: "16:00", stage: "tournament", group: "T2", a: "B37勝者", b: "3位-3" },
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
    v_label_a: "",
    v_label_b: "",
    winner_side: 0,
    status: "scheduled"
  }))
);

let matches = initialMatches.map((m) => ({ ...m }));
let teamFilter = "";
let courtFilter = "";
let adminUnlocked = false;

const tabs = ["results", "rules", "teams", "schedule", "league1", "league2", "tournament", "game", "admin"];
function switchTab(tab) {
  document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  tabs.forEach((t) => document.getElementById(`panel-${t}`)?.classList.toggle("hidden", t !== tab));
}
document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

function computeStandingsForTeams(teamNames, stageKey, groupFilter = null, courtOnly = null) {
  const uniqueNames = [...new Set(teamNames.filter(Boolean))];
  const map = new Map();
  uniqueNames.forEach((name, idx) => {
    map.set(name, { num: idx + 1, team: name, pref: prefMap.get(name) || "", pts: 0, w: 0, d: 0, l: 0, selfIn: 0, oppIn: 0 });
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
    if (m.score_a > m.score_b) { a.w++; b.l++; a.pts += cfg.rules.pointsWin; b.pts += cfg.rules.pointsLoss; }
    else if (m.score_a < m.score_b) { b.w++; a.l++; b.pts += cfg.rules.pointsWin; a.pts += cfg.rules.pointsLoss; }
    else { a.d++; b.d++; a.pts += cfg.rules.pointsDraw; b.pts += cfg.rules.pointsDraw; }
  }
  return [...map.values()].sort((x, y) => (y.pts - x.pts) || (y.selfIn - x.selfIn) || (x.oppIn - y.oppIn) || (x.num - y.num));
}

function computeGroupStandings(groupName) {
  const gTeams = (cfg.teams || []).filter((t) => t.group === groupName).map((t) => t.name);
  return computeStandingsForTeams(gTeams, "league1", groupName);
}

// 2次リーグの順位キー（例: "1位-1"）を実チーム名へ解決
function buildLeague2SeedMap() {
  const map = new Map();
  const groups = [
    { key: "1位", courtOnly: "A" },
    { key: "2位", courtOnly: "A" },
    { key: "3位", courtOnly: "A" },
    { key: "4位", courtOnly: "B" },
    { key: "5位", courtOnly: "B" }
  ];
  groups.forEach((g) => {
    const gMatches = matches.filter((m) => m.stage === "league2" && m.group_name === g.key && m.court === g.courtOnly);
    const teamNames = [];
    gMatches.forEach((m) => {
      if (!teamNames.includes(m.team_a)) teamNames.push(m.team_a);
      if (!teamNames.includes(m.team_b)) teamNames.push(m.team_b);
    });
    const rows = computeStandingsForTeams(teamNames, "league2", g.key, g.courtOnly);
    const hasAnyDone = gMatches.some((m) => m.status === "done");
    rows.forEach((r, idx) => {
      if (hasAnyDone) map.set(`${g.key}-${idx + 1}`, r.team);
    });
  });
  return map;
}

function getMatchWinnerSide(m) {
  if (!m) return 0;
  if (m.winner_side === 1 || m.winner_side === 2) return m.winner_side;
  if (m.status === "done" && m.score_a != null && m.score_b != null) {
    if (m.score_a > m.score_b) return 1;
    if (m.score_b > m.score_a) return 2;
  }
  return 0;
}

function getWinnerLoser(m) {
  const side = getMatchWinnerSide(m);
  if (!m || !side) return { winner: null, loser: null };
  return side === 1 ? { winner: m.team_a, loser: m.team_b } : { winner: m.team_b, loser: m.team_a };
}

function formatScoreLabel(m, side) {
  if (!m) return "-";
  const v = side === 1 ? m.v_label_a : m.v_label_b;
  if (v) return v;
  const val = side === 1 ? m.score_a : m.score_b;
  return val == null ? "-" : String(val);
}

// 2次リーグ結果＆トーナメント勝敗を反映した実効チーム名を取得
function resolveTournamentTeams() {
  const seedMap = buildLeague2SeedMap();
  const resolveSeed = (label) => seedMap.get(label) || label;
  const byCourt = {
    A: new Map(matches.filter((m) => m.stage === "tournament" && m.court === "A").map((m) => [m.match_no, { ...m }])),
    B: new Map(matches.filter((m) => m.stage === "tournament" && m.court === "B").map((m) => [m.match_no, { ...m }]))
  };

  (["A", "B"]).forEach((court) => {
    const map = byCourt[court];
    const getM = (no) => map.get(no);
    const winOf = (no, fallback) => {
      const m = getM(no);
      const side = getMatchWinnerSide(m);
      return side === 1 ? m.team_a : side === 2 ? m.team_b : fallback;
    };
    const loseOf = (no, fallback) => {
      const m = getM(no);
      const side = getMatchWinnerSide(m);
      return side === 1 ? m.team_b : side === 2 ? m.team_a : fallback;
    };

    const setPair = (no, a, b) => {
      const m = getM(no);
      if (!m) return;
      m.team_a = a;
      m.team_b = b;
    };

    if (court === "A") {
      setPair(36, resolveSeed("3位-2"), resolveSeed("4位-1"));
      setPair(37, resolveSeed("3位-1"), resolveSeed("2位-3"));
      setPair(38, resolveSeed("2位-1"), resolveSeed("1位-4"));
      setPair(39, resolveSeed("1位-3"), resolveSeed("2位-2"));
      setPair(40, resolveSeed("1位-1"), winOf(36, "A36勝者"));
      setPair(41, winOf(37, "A37勝者"), resolveSeed("1位-2"));
      setPair(42, loseOf(40, "A40敗者"), loseOf(38, "A38敗者"));
      setPair(43, loseOf(39, "A39敗者"), loseOf(41, "A41敗者"));
      setPair(44, winOf(40, "A40勝者"), winOf(38, "A38勝者"));
      setPair(45, winOf(39, "A39勝者"), winOf(41, "A41勝者"));
      setPair(46, loseOf(36, "A36敗者"), loseOf(37, "A37敗者"));
      setPair(47, loseOf(42, "A42敗者"), loseOf(43, "A43敗者"));
      setPair(48, winOf(42, "A42勝者"), winOf(43, "A43勝者"));
      setPair(49, loseOf(44, "A44敗者"), loseOf(45, "A45敗者"));
      setPair(50, winOf(44, "A44勝者"), winOf(45, "A45勝者"));
    } else {
      setPair(36, resolveSeed("5位-2"), resolveSeed("5位-3"));
      setPair(37, resolveSeed("5位-4"), resolveSeed("5位-1"));
      setPair(38, resolveSeed("4位-4"), resolveSeed("4位-2"));
      setPair(39, resolveSeed("3位-4"), resolveSeed("4位-3"));
      setPair(40, resolveSeed("2位-4"), winOf(36, "B36勝者"));
      setPair(41, winOf(37, "B37勝者"), resolveSeed("3位-3"));
      setPair(42, loseOf(40, "B40敗者"), loseOf(38, "B38敗者"));
      setPair(43, loseOf(39, "B39敗者"), loseOf(41, "B41敗者"));
      setPair(44, winOf(40, "B40勝者"), winOf(38, "B38勝者"));
      setPair(45, winOf(39, "B39勝者"), winOf(41, "B41勝者"));
      setPair(46, loseOf(36, "B36敗者"), loseOf(37, "B37敗者"));
      setPair(47, loseOf(42, "B42敗者"), loseOf(43, "B43敗者"));
      setPair(48, winOf(42, "B42勝者"), winOf(43, "B43勝者"));
      setPair(49, loseOf(44, "B44敗者"), loseOf(45, "B45敗者"));
      setPair(50, winOf(44, "B44勝者"), winOf(45, "B45勝者"));
    }
  });

  return { byCourt, seedMap };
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
      let mark = "△", cls = "draw";
      if (rec.a > rec.b) { mark = "○"; cls = "win"; }
      else if (rec.a < rec.b) { mark = "×"; cls = "lose"; }
      return `<td class="matrix-cell ${cls}"><div class="mark">${mark}</div><div class="sub">${rec.a}-${rec.b}</div></td>`;
    }).join("");
    return `<tr><th class="matrix-team"><span>${rowTeam}</span></th>${cells}</tr>`;
  }).join("");
  return `<div class="card matrix-card"><h3 class="matrix-title">${title}（リーグ表）</h3><div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>対戦</th>${headCols}</tr></thead><tbody>${bodyRows}</tbody></table></div></div>`;
}

function buildStandingsCardHtml(title, rows, badgeText = "集計中") {
  const trs = rows.map((r, i) => {
    const rank = i + 1;
    const rankCls = rank <= 3 ? `rank-${rank}` : "";
    return `<tr><td class="rank-cell ${rankCls}">${rank}</td><td><div class="team-stack"><div class="team-row-inline"><span class="team-name">${r.team}</span></div>${prefBadge(r.team)}</div></td><td class="num">${r.w}</td><td class="num">${r.d}</td><td class="num">${r.l}</td><td class="num"><b>${r.pts}</b></td><td class="num">${r.selfIn}</td><td class="num">${r.oppIn}</td></tr>`;
  }).join("");
  return `<div class="card standings-card"><div class="standings-head"><h3>${title}</h3><span class="status-pill">${badgeText}</span></div><div class="matrix-wrap"><table class="standings-table"><thead><tr><th>順位</th><th>チーム</th><th class="num">勝</th><th class="num">分</th><th class="num">負</th><th class="num">勝点</th><th class="num">内野</th><th class="num">相手内野</th></tr></thead><tbody>${trs}</tbody></table></div></div>`;
}

function renderLeagueTablesSection(targetId, stageKey) {
  const host = document.getElementById(`${targetId}-tables`);
  if (!host) return;
  if (stageKey === "league1") {
    const blocks = ["A", "B", "C", "D"].map((g) => {
      const gTeams = (cfg.teams || []).filter((t) => t.group === g).map((t) => t.name);
      const rows = computeGroupStandings(g);
      const doneCount = matches.filter((m) => m.stage === "league1" && m.group_name === g && m.status === "done").length;
      const totalCount = matches.filter((m) => m.stage === "league1" && m.group_name === g).length;
      const badge = doneCount === totalCount && totalCount > 0 ? "確定" : `${doneCount}/${totalCount}試合`;
      return `<div class="league-block">${buildStandingsCardHtml(`${g}リーグ 順位表`, rows, badge)}${buildMatrixHtml(`${g}リーグ`, gTeams, "league1", g)}</div>`;
    }).join("");
    host.innerHTML = `<div class="league-grid">${blocks}</div>`;
    return;
  }
  if (stageKey === "league2") {
    const league2Groups = [
      { key: "1位", label: "1位リーグ", courtOnly: "A" },
      { key: "2位", label: "2位リーグ", courtOnly: "A" },
      { key: "3位", label: "3位リーグ", courtOnly: "A" },
      { key: "4位", label: "4位リーグ", courtOnly: "B" },
      { key: "5位", label: "5位リーグ", courtOnly: "B" }
    ];
    const blocks = league2Groups.map((g) => {
      const gMatches = matches.filter((m) => m.stage === "league2" && m.group_name === g.key && m.court === g.courtOnly);
      const teamNames = [];
      gMatches.forEach((m) => {
        if (!teamNames.includes(m.team_a)) teamNames.push(m.team_a);
        if (!teamNames.includes(m.team_b)) teamNames.push(m.team_b);
      });
      const rows = computeStandingsForTeams(teamNames, "league2", g.key, g.courtOnly);
      const doneCount = gMatches.filter((m) => m.status === "done").length;
      const badge = doneCount === gMatches.length && gMatches.length > 0 ? "確定" : `${doneCount}/${gMatches.length}試合`;
      return `<div class="league-block">${buildStandingsCardHtml(`${g.label} 順位表`, rows, badge)}${buildMatrixHtml(g.label, teamNames, "league2", g.key, g.courtOnly)}</div>`;
    }).join("");
    host.innerHTML = `<div class="league-grid">${blocks}</div>`;
  }
}

function cardHtml(m, cls) {
  const side = getMatchWinnerSide(m);
  const aWin = side === 1;
  const bWin = side === 2;
  return `
    <div class="match-card ${cls}">
      <div class="chip-row"><span class="stage-chip">${m.group_name}</span><span>${m.court}コート 第${m.match_no}試合</span><span class="muted">${m.status}</span></div>
      <div class="team-line"><div class="team-left"><span>${m.team_a}</span>${prefBadge(m.team_a)}${aWin ? `<span class="win-badge">WIN</span>` : ""}</div><span class="score-num ${aWin ? "win" : ""}">${formatScoreLabel(m, 1)}</span></div>
      <div class="team-line"><div class="team-left"><span>${m.team_b}</span>${prefBadge(m.team_b)}${bWin ? `<span class="win-badge">WIN</span>` : ""}</div><span class="score-num ${bWin ? "win" : ""}">${formatScoreLabel(m, 2)}</span></div>
    </div>
  `;
}

function ceremonyCardHtml(ev, activeCourt) {
  const hasCourts = ev.courtA || ev.courtB;
  const courtDetail = hasCourts ? `
    <div style="display:grid;grid-template-columns:${activeCourt ? "1fr" : "1fr 1fr"};gap:8px;margin-top:6px;font-size:12px;">
      ${activeCourt !== "B" && ev.courtA ? `<div class="card" style="padding:8px 10px;border-left:4px solid #e11d48;"><b>Aコート：</b>${ev.courtA}</div>` : ""}
      ${activeCourt !== "A" && ev.courtB ? `<div class="card" style="padding:8px 10px;border-left:4px solid #22c55e;"><b>Bコート：</b>${ev.courtB}</div>` : ""}
    </div>` : "";
  return `<div class="schedule-round"><div class="round-meta"><span class="round-time">${ev.time}</span><span class="muted">スケジュール</span></div><div class="card" style="padding:10px 12px;border-left:4px solid var(--gold);"><div style="font-weight:800;font-size:14px;">${ev.label}</div>${courtDetail}</div></div>`;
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
        : `${aM ? cardHtml(aM, "") : `<div class="match-card"></div>`}${bM ? cardHtml(bM, "court-b") : `<div class="match-card court-b"></div>`}`;
    return { time: tm, html: `<div class="schedule-round"><div class="round-meta"><span class="round-time">${tm}</span><span class="muted">第${no}試合</span></div><div class="match-pair" style="${activeCourt ? "grid-template-columns:1fr;" : ""}">${pairHtml}</div></div>` };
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
    ? `<select class="court-filter" aria-label="コート選択"><option value="">全コート（A・B）</option><option value="A">Aコートのみ</option><option value="B">Bコートのみ</option></select>`
    : "";
  const headingSuffix = activeCourt ? `（${activeCourt}）` : "";
  const headersHtml = activeCourt === "A"
    ? `<div class="court-headers" style="grid-template-columns:1fr;"><div class="court-banner a">Aコート</div></div>`
    : activeCourt === "B"
      ? `<div class="court-headers" style="grid-template-columns:1fr;"><div class="court-banner b">Bコート</div></div>`
      : `<div class="court-headers"><div class="court-banner a">Aコート</div><div class="court-banner b">Bコート</div></div>`;

  const hasLeagueTables = stageKeyOrNull === "league1" || stageKeyOrNull === "league2";
  const tablesSlotHtml = hasLeagueTables ? `<div id="${targetId}-tables" class="league-tables-slot"></div>` : "";

  el.innerHTML = `<h2 class="section-heading">${titleText}${headingSuffix}</h2><div class="toolbar"><select class="team-filter">${teamOpts}</select>${courtSelectHtml}</div>${tablesSlotHtml}<div class="divider-bar"></div>${headersHtml}${timelineHtml}`;
  if (hasLeagueTables) renderLeagueTablesSection(targetId, stageKeyOrNull);

  const sel = el.querySelector(".team-filter");
  if (sel) { sel.value = teamFilter; sel.addEventListener("change", () => { teamFilter = sel.value; renderAll(); }); }
  if (allowCourtSelect) {
    const cSel = el.querySelector(".court-filter");
    if (cSel) { cSel.value = courtFilter; cSel.addEventListener("change", () => { courtFilter = cSel.value; renderAll(); }); }
  }
}

function computeCourtTournamentRankings(court, isChallenge = false) {
  const { byCourt } = resolveTournamentTeams();
  const map = byCourt[court];
  const r50 = getWinnerLoser(map.get(50));
  const r49 = getWinnerLoser(map.get(49));
  const r48 = getWinnerLoser(map.get(48));
  const r47 = getWinnerLoser(map.get(47));
  const r46 = getWinnerLoser(map.get(46));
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
  gpList.forEach((item, idx) => all20.push({ rank: idx + 1, label: idx === 0 ? "優勝" : idx === 1 ? "準優勝" : idx === 2 ? "第3位" : `${idx + 1}位`, tier: idx < 3 ? idx + 1 : 0, team: item.team }));
  chList.forEach((item, idx) => { const rank = idx + 11; all20.push({ rank, label: `${rank}位`, tier: 0, team: item.team }); });
  return all20;
}

function renderPodiumBlock(title, items) {
  const top3 = items.slice(0, 3);
  const rest = items.slice(3);
  const podiumCards = top3.map((it) => {
    const medalCls = it.tier === 1 ? "medal-gold" : it.tier === 2 ? "medal-silver" : "medal-bronze";
    const icon = it.tier === 1 ? "🏆" : it.tier === 2 ? "🥈" : "🥉";
    return `<div class="podium-card ${medalCls}"><div class="podium-rank">${icon} ${it.label}</div><div class="podium-team">${it.team || "未確定"}</div><div class="podium-pref">${prefBadge(it.team) || ""}</div></div>`;
  }).join("");
  const restRows = rest.map((it) => `<div class="rank-list-row"><span class="rank-badge">${it.label}</span><span class="rank-team">${it.team || "未確定"}</span>${prefBadge(it.team)}</div>`).join("");
  return `<div class="card final-ranking-card"><h3 class="final-ranking-title">${title}</h3><div class="podium-grid">${podiumCards}</div><div class="rank-list-grid">${restRows}</div></div>`;
}

// 縦向き10チームブラケットSVG（PDF準拠・1回戦敗退は下側の順位決定戦へ）
function renderVerticalBracketSvg(court, rankOffset, byCourt) {
  const seeds = court === "A"
    ? ["1位-1", "3位-2", "4位-1", "2位-1", "1位-4", "1位-3", "2位-2", "3位-1", "2位-3", "1位-2"]
    : ["2位-4", "5位-2", "5位-3", "4位-4", "4位-2", "3位-4", "4位-3", "5位-4", "5位-1", "3位-3"];
  const map = byCourt[court];
  const xs = [26, 68, 110, 152, 194, 236, 278, 320, 362, 404];
  const boxTop = 276, boxH = 126, boxBot = boxTop + boxH;

  const x36 = (xs[1] + xs[2]) / 2;
  const x40 = (xs[0] + x36) / 2;
  const x38 = (xs[3] + xs[4]) / 2;
  const x44 = (x40 + x38) / 2;
  const x37 = (xs[7] + xs[8]) / 2;
  const x41 = (x37 + xs[9]) / 2;
  const x39 = (xs[5] + xs[6]) / 2;
  const x45 = (x39 + x41) / 2;
  const xTop = (x44 + x45) / 2;

  const lineCls = (no) => (getMatchWinnerSide(map.get(no)) ? "tv-line-win" : "tv-line");
  const scoreLabel = (no) => {
    const m = map.get(no);
    if (!m) return "-";
    const side = getMatchWinnerSide(m);
    if (!side && m.score_a == null && m.score_b == null) return "-";
    return `${formatScoreLabel(m, 1)}-${formatScoreLabel(m, 2)}`;
  };
  const pill = (x, y, no) => {
    const win = getMatchWinnerSide(map.get(no)) ? "win" : "";
    const txt = scoreLabel(no);
    const w = Math.max(40, txt.length * 6.8 + 10);
    return `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" class="tv-score-pill ${win}" /><text x="${x}" y="${y + 3.5}" class="tv-txt-score">${txt}</text>`;
  };

  const slotTeams = [
    map.get(40)?.team_a || seeds[0],
    map.get(36)?.team_a || seeds[1],
    map.get(36)?.team_b || seeds[2],
    map.get(38)?.team_a || seeds[3],
    map.get(38)?.team_b || seeds[4],
    map.get(39)?.team_a || seeds[5],
    map.get(39)?.team_b || seeds[6],
    map.get(37)?.team_a || seeds[7],
    map.get(37)?.team_b || seeds[8],
    map.get(41)?.team_b || seeds[9]
  ];

  const boxesHtml = xs.map((x, i) => {
    const raw = slotTeams[i] || seeds[i];
    const shortName = raw.length > 9 ? raw.slice(0, 9) + "…" : raw;
    return `
      <text x="${x}" y="${boxTop - 7}" class="tv-txt-seed">${seeds[i]}</text>
      <rect x="${x - 16}" y="${boxTop}" width="32" height="${boxH}" class="tv-slot-box" />
      <text x="${x}" y="${boxTop + 10}" class="tv-txt-team-v">${shortName}</text>
    `;
  }).join("");

  const champ = getWinnerLoser(map.get(50)).winner || "優勝未確定";
  const r3 = getWinnerLoser(map.get(49)).winner || `${rankOffset + 3}位`;
  const r5 = getWinnerLoser(map.get(48)).winner || `${rankOffset + 5}位`;
  const r7 = getWinnerLoser(map.get(47)).winner || `${rankOffset + 7}位`;
  const r9 = getWinnerLoser(map.get(46)).winner || `${rankOffset + 9}位`;

  return `
    <svg viewBox="0 0 430 636" class="tv-svg" role="img" aria-label="${court}コート縦向きトーナメント表">
      <rect x="${xTop - 98}" y="10" width="196" height="30" class="tv-champ-box" />
      <text x="${xTop}" y="29" class="tv-txt-champ">🏆 ${champ}</text>

      <path d="M${x44},132 V66 H${x45} V132" class="${lineCls(50)}" />
      <text x="${xTop}" y="58" class="tv-txt-label">${court}50 (決勝)</text>
      ${pill(xTop, 80, 50)}

      <rect x="${xTop - 68}" y="94" width="136" height="19" class="tv-rank-box" />
      <text x="${xTop}" y="107" class="tv-txt-seed">🥉 ${r3}</text>
      <path d="M${x44},132 H${x45}" class="tv-line-dash" />
      ${pill(xTop, 148, 49)}

      <path d="M${x40},188 V132 H${x38} V188" class="${lineCls(44)}" />
      <text x="${x44}" y="125" class="tv-txt-label">${court}44</text>
      ${pill(x44, 152, 44)}

      <path d="M${x39},188 V132 H${x41} V188" class="${lineCls(45)}" />
      <text x="${x45}" y="125" class="tv-txt-label">${court}45</text>
      ${pill(x45, 152, 45)}

      <path d="M${xs[0]},${boxTop} V188 H${x36} V234" class="${lineCls(40)}" />
      <text x="${x40}" y="182" class="tv-txt-label">${court}40</text>
      ${pill(x40, 204, 40)}

      <path d="M${xs[3]},${boxTop} V188 H${xs[4]} V${boxTop}" class="${lineCls(38)}" />
      <text x="${x38}" y="182" class="tv-txt-label">${court}38</text>
      ${pill(x38, 204, 38)}

      <path d="M${xs[5]},${boxTop} V188 H${xs[6]} V${boxTop}" class="${lineCls(39)}" />
      <text x="${x39}" y="182" class="tv-txt-label">${court}39</text>
      ${pill(x39, 204, 39)}

      <path d="M${x37},234 V188 H${xs[9]} V${boxTop}" class="${lineCls(41)}" />
      <text x="${x41}" y="182" class="tv-txt-label">${court}41</text>
      ${pill(x41, 204, 41)}

      <path d="M${xs[1]},${boxTop} V234 H${xs[2]} V${boxTop}" class="${lineCls(36)}" />
      <text x="${x36}" y="228" class="tv-txt-label">${court}36</text>
      ${pill(x36, 250, 36)}

      <path d="M${xs[7]},${boxTop} V234 H${xs[8]} V${boxTop}" class="${lineCls(37)}" />
      <text x="${x37}" y="228" class="tv-txt-label">${court}37</text>
      ${pill(x37, 250, 37)}

      ${boxesHtml}

      <path d="M${x36},${boxBot} V428 H${x37} V${boxBot}" class="${lineCls(46)}" />
      <text x="${xTop}" y="442" class="tv-txt-label">${court}46 (${rankOffset + 9}位決定)</text>
      ${pill(xTop, 458, 46)}
      <rect x="${xTop - 68}" y="472" width="136" height="19" class="tv-rank-box" />
      <text x="${xTop}" y="485" class="tv-txt-seed">${r9}</text>

      <path d="M${xs[0]},${boxBot} V514 H${xs[3]} V${boxBot}" class="${lineCls(42)}" />
      <text x="${(xs[0] + xs[3]) / 2}" y="528" class="tv-txt-label">${court}42</text>
      ${pill((xs[0] + xs[3]) / 2, 544, 42)}

      <path d="M${xs[6]},${boxBot} V514 H${xs[9]} V${boxBot}" class="${lineCls(43)}" />
      <text x="${(xs[6] + xs[9]) / 2}" y="528" class="tv-txt-label">${court}43</text>
      ${pill((xs[6] + xs[9]) / 2, 544, 43)}

      <path d="M${(xs[0] + xs[3]) / 2},514 H${(xs[6] + xs[9]) / 2}" class="tv-line-dash" />
      ${pill(xTop, 530, 47)}
      <rect x="${xTop - 68}" y="558" width="136" height="19" class="tv-rank-box" />
      <text x="${xTop}" y="571" class="tv-txt-seed">7位: ${r7}</text>

      <path d="M${(xs[0] + xs[3]) / 2},514 V594 H${(xs[6] + xs[9]) / 2} V514" class="${lineCls(48)}" />
      ${pill(xTop, 608, 48)}
      <text x="${xTop}" y="629" class="tv-txt-seed">5位: ${r5}</text>
    </svg>
  `;
}

function renderTournamentBracket() {
  const el = document.getElementById("panel-tournament");
  if (!el) return;
  const { byCourt } = resolveTournamentTeams();
  el.innerHTML = `
    <h2 class="section-heading">トーナメント表（GRAND PRIX / CHALLENGE）</h2>
    <div class="tv-stack">
      <div class="card tv-card">
        <h3 class="tv-title gp">GRAND PRIX TOURNAMENT（Aコート / 1〜10位）</h3>
        <div class="tv-legend"><span>※1回戦・2回戦敗退は下側の順位決定戦へ</span><span>※同点Vポイント例：V54-43</span></div>
        ${renderVerticalBracketSvg("A", 0, byCourt)}
      </div>
      <div class="card tv-card">
        <h3 class="tv-title ch">CHALLENGE TOURNAMENT（Bコート / 11〜20位）</h3>
        <div class="tv-legend"><span>※1回戦・2回戦敗退は下側の順位決定戦へ</span><span>※同点Vポイント例：V54-43</span></div>
        ${renderVerticalBracketSvg("B", 10, byCourt)}
      </div>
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
}

const PDF_TEAM_ORDER = [
  {name:"RISING SUN",note:"筑紫グランプリ前回大会優勝"},{name:"高蔵パワードリーム",note:"夏福岡県大会・全国大会優勝（夏福岡県代表）"},
  {name:"オオハタブレイカーズ",note:"夏大分県大会優勝・全国大会第3位（夏大分県代表）"},{name:"大村BLAZE",note:"夏長崎県大会優勝（夏長崎県代表）"},
  {name:"勝山ドッジファイターズ",note:"夏山口県大会優勝（夏山口県代表）"},{name:"シュネル鍋島",note:"夏佐賀県大会優勝（夏佐賀県代表）"},
  {name:"飯倉シャイニングキッズ",note:"夏福岡県大会準優勝（夏福岡県代表）"},{name:"ADVANCE☆西大村",note:"夏長崎県大会準優勝"},
  {name:"富任ドッジボールクラブ",note:"夏山口県大会準優勝"},{name:"三股ファイターズ",note:"夏宮崎県大会準優勝"},
  {name:"八雲スターウォーカーズ",note:"夏島根県大会ベスト4"},{name:"ゴールデンファイターズ亀山南",note:"夏広島県大会ベスト8"},
  {name:"周船寺エンジェルス",note:"夏福岡県大会ベスト8"},{name:"高取ファイターズ",note:"夏福岡県大会ベスト16"},
  {name:"香住丘",note:"筑紫リーグ新人戦2026優勝"},{name:"添田フレンズ",note:"筑紫リーグ推薦"},
  {name:"あいあいモンキーズ",note:"筑紫リーグ"},{name:"リトルWink",note:"筑紫リーグ"},
  {name:"福津フェニックス",note:"筑紫リーグ"},{name:"安徳フェニックス",note:"夏福岡県大会ベスト16（筑紫リーグ）"}
];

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
    ctx.font = `${styles.fontWeight} ${size}px ${styles.fontFamily}`;
    const spacing = parseFloat(styles.letterSpacing) || 0;
    const width = ctx.measureText(label.textContent).width + spacing * label.textContent.length;
    const available = cell.clientWidth - parseFloat(getComputedStyle(cell).paddingLeft) - parseFloat(getComputedStyle(cell).paddingRight) - badge.getBoundingClientRect().width - 7;
    if (available > 0 && width > available) label.style.fontSize = Math.max(7, size * available / width * 0.97).toFixed(2) + "px";
  });
}
window.addEventListener("resize", () => requestAnimationFrame(fitTeamNames));

function renderTeams() {
  const el = document.getElementById("panel-teams");
  if (!el) return;
  el.innerHTML = `<h2 class="section-heading">参加チーム一覧（全20チーム）</h2><div class="card team-list-card"><table class="teams-table"><thead><tr><th>No.</th><th>チーム名・県名</th><th>備考</th></tr></thead><tbody>${PDF_TEAM_ORDER.map((item,i) => `<tr><td class="team-number"><strong>${i+1}</strong></td><td class="team-one-line"><span class="team-label">${item.name}</span>${prefBadge(item.name)}</td><td class="team-note">${item.note.replace(/（/g, "<br>（")}</td></tr>`).join("")}</tbody></table></div>`;
  requestAnimationFrame(fitTeamNames);
}

function renderRules() {
  const el = document.getElementById("panel-rules");
  if (!el) return;
  const schedule = [
    ["08:00","開場・受付"],["08:20","ボールアップ（福岡県内チーム）"],["08:30","ボールアップ（福岡県外チーム）"],["08:40","監督会議"],
    ["08:45","開会式"],["09:00","試合開始"],["12:00","昼食・1次リーグ結果"],["12:50","2次リーグ開始"],
    ["15:05","休憩・トーナメント確認"],["15:15","トーナメント開始"],["17:30","閉会式"],["18:00","大会終了予定"]
  ];
  const method = [
    "全20チームを5チームずつ4リーグに分け、総当たりの1次リーグ戦を行います。",
    "1次リーグの同順位チーム4チームずつで、1位から5位までの5つの2次リーグを行います。",
    "2次リーグの上位10チーム（1位リーグ4、2位リーグ3、3位リーグ2、4位リーグ1）はグランプリトーナメントへ進出します。",
    "その他の10チームはチャレンジトーナメントへ進出します。",
    "リーグ戦の勝ち点が同じ場合は、内野数→勝ち数→相手内野数の順で順位を決めます。",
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
  el.innerHTML = `<h2 class="section-heading">大会案内</h2><div class="rules-stack"><section class="card rules-section"><h3>1 大会要項</h3><dl class="rules-facts"><dt>主催</dt><dd>筑紫リーグ<br><small>あいあいモンキーズ・安徳DBCK・福津フェニックス・リトルWink</small></dd><dt>日時</dt><dd>2027年1月16日（土）</dd><dt>会場</dt><dd>太宰府市総合体育館（とびうめアリーナ）<br>太宰府市大字向佐野21番地2<br>092-408-1354</dd><dt>参加料</dt><dd>1チーム10,000円（当日受付）</dd></dl><h4>会場図・駐車場案内</h4><img class="rules-image" src="./parkingarea.jpg" alt="駐車場・バス入口の案内図"><p class="rules-note">駐車は各チーム7台以内を目安に乗り合わせにご協力ください。自家用車は北側入口、バスは東側入口です。バス利用チームは事前に事務局へご連絡ください。</p></section><section class="card rules-section"><h3>2 座席表</h3><img class="rules-image" src="./venue.jpg" alt="座席割表" onerror="this.onerror=null;this.src='./img/seating.png';"></section><section class="card rules-section"><h3>3 大会スケジュール</h3><div class="schedule-list">${schedule.map(([time,label])=>`<div class="schedule-item"><strong>${time}</strong><span>${label}</span></div>`).join("")}</div></section><section class="card rules-section"><h3>4 大会方法</h3><h4>大会方法</h4>${list(method)}<h4>競技方法</h4>${list(competition)}</section><section class="card rules-section"><h3>5 注意事項</h3>${list(cautions)}</section></div>`;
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
  const { byCourt } = resolveTournamentTeams();
  const opts = matches.map((m) => {
    const resolved = (m.stage === "tournament") ? (byCourt[m.court]?.get(m.match_no) || m) : m;
    return `<option value="${m.id}">${m.court}コート 第${m.match_no}試合 ${resolved.team_a} vs ${resolved.team_b}</option>`;
  }).join("");
  el.innerHTML = `
    <div class="card">
      <h2 class="section-heading">管理画面（スコア入力・Vポイント・同期）</h2>
      <div class="admin-grid">
        <select id="m-select">${opts}</select>
        <input id="score-a" type="number" min="0" max="20" placeholder="A側 内野">
        <input id="score-b" type="number" min="0" max="20" placeholder="B側 内野">
        <input id="v-label-a" type="text" placeholder="A側 V表記（例: V54）">
        <input id="v-label-b" type="text" placeholder="B側 V表記（例: 43）">
        <select id="winner-side">
          <option value="0">勝者：スコア自動判定</option>
          <option value="1">勝者：A側（Vポイント等）</option>
          <option value="2">勝者：B側（Vポイント等）</option>
        </select>
        <select id="m-status"><option value="scheduled">scheduled</option><option value="live">live</option><option value="done" selected>done</option></select>
      </div>
      <div class="toolbar"><button id="save-match" class="primary-btn" type="button">スコア保存（最終結果へ同時反映）</button></div>
      <p id="admin-status" class="muted"></p>
    </div>
  `;
  el.querySelector("#save-match")?.addEventListener("click", async () => {
    const id = el.querySelector("#m-select").value;
    const scoreA = el.querySelector("#score-a").value === "" ? null : Number(el.querySelector("#score-a").value);
    const scoreB = el.querySelector("#score-b").value === "" ? null : Number(el.querySelector("#score-b").value);
    const vLabelA = el.querySelector("#v-label-a").value.trim();
    const vLabelB = el.querySelector("#v-label-b").value.trim();
    const winnerSide = Number(el.querySelector("#winner-side").value || 0);
    const status = el.querySelector("#m-status").value;
    const target = matches.find((m) => m.id === id);
    if (target) {
      target.score_a = scoreA; target.score_b = scoreB;
      target.v_label_a = vLabelA; target.v_label_b = vLabelB;
      target.winner_side = winnerSide; target.status = status;
    }
    if (sb && target) {
      const payload = {
        id: target.id, stage: target.stage, group_name: target.group_name, court: target.court,
        match_no: target.match_no, team_a: target.team_a, team_b: target.team_b,
        score_a: scoreA, score_b: scoreB, status, updated_at: new Date().toISOString()
      };
      let { error } = await sb.from("matches").upsert({ ...payload, v_label_a: vLabelA, v_label_b: vLabelB, winner_side: winnerSide });
      if (error) {
        const fallback = await sb.from("matches").upsert(payload);
        error = fallback.error;
      }
      el.querySelector("#admin-status").textContent = error ? `保存エラー: ${error.message}` : "保存しました（トーナメント・最終結果へ反映済み）";
    }
    renderAll();
  });
}

function renderAll() {
  renderStageSection("panel-schedule", "全試合進行表", null, true);
  renderStageSection("panel-league1", "1次リーグ", "league1", true);
  renderStageSection("panel-league2", "2次リーグ", "league2", true);
  renderTournamentBracket();
  renderResults();
  renderRules();
  renderTeams();
  renderAdmin();
}

async function load() {
  try {
    if (sb) {
      const { data } = await sb.from("matches").select("*").order("match_no", { ascending: true });
      if (data && data.length) {
        const map = new Map(data.map((r) => [r.id, r]));
        matches = initialMatches.map((m) => ({ ...m, ...(map.get(m.id) || {}) }));
      }
    }
  } catch (e) {}
  renderAll();
  const gameEl = document.getElementById("panel-game");
  if (gameEl) {
    import("./game.js").then((m) => { if (typeof m.mountReactionGame === "function") m.mountReactionGame(gameEl, sb); }).catch(() => {});
  }
}

load();