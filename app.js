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
if (titleEl) titleEl.textContent = cfg.tournament.name;
const metaEl = document.getElementById("site-meta");
if (metaEl) metaEl.textContent = `${cfg.tournament.dateText}｜ ${cfg.tournament.venue}`;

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

// Intro
const intro = document.getElementById("intro");
const closeIntro = () => {
  if (!intro) return;
  intro.classList.add("out");
  intro.style.display = "none";
  setTimeout(() => intro.remove(), 300);
};
document.getElementById("skip-intro")?.addEventListener("click", closeIntro);
intro?.addEventListener("click", (e) => { if (e.target === intro) closeIntro(); });
setTimeout(closeIntro, 2000);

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
  return `<span class="pref-badge"${attr}>${p}</span>`;
};

// Supabase
const sb = (window.supabase && cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey)
  ? window.supabase.createClient(cfg.supabase.url, cfg.supabase.anonKey)
  : null;

// Excel「ｽｹｼﾞｭｰﾙ」準拠：式典・アップ・休憩イベント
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
    status: "scheduled"
  }))
);

let matches = initialMatches.map((m) => ({ ...m }));
let teamFilter = "";
let courtFilter = "";
let adminUnlocked = false;

const tabs = ["results", "rules", "schedule", "league1", "league2", "tournament", "game", "admin"];
function switchTab(tab) {
  document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  tabs.forEach((t) => document.getElementById(`panel-${t}`)?.classList.toggle("hidden", t !== tab));
}
document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

function computeStandingsForTeams(teamNames, stageKey, groupFilter = null) {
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

function buildMatrixHtml(title, teamNames, stageKey, groupFilter = null) {
  const teams = [...new Set(teamNames.filter(Boolean))];
  if (!teams.length) return "";

  const pairMap = new Map();
  for (const m of matches) {
    if (m.stage !== stageKey) continue;
    if (groupFilter && m.group_name !== groupFilter) continue;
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
        <th class="matrix-team"><span class="num-tag">${rIdx + 1}</span><span>${rowTeam}</span></th>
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
              <span class="team-num">${r.num}</span>
              <span class="team-name">${r.team}</span>
            </div>
            ${prefBadge(r.team)}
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
    const league2Groups = [
      { key: "1位", label: "1位リーグ" },
      { key: "2位", label: "2位リーグ" },
      { key: "3位", label: "3位リーグ" },
      { key: "4位", label: "4位リーグ" },
      { key: "5位", label: "5位リーグ" }
    ];
    const blocks = league2Groups.map((g) => {
      const gMatches = matches.filter((m) => m.stage === "league2" && m.group_name === g.key);
      const teamNames = [];
      gMatches.forEach((m) => {
        if (!teamNames.includes(m.team_a)) teamNames.push(m.team_a);
        if (!teamNames.includes(m.team_b)) teamNames.push(m.team_b);
      });
      const rows = computeStandingsForTeams(teamNames, "league2", g.key);
      const doneCount = gMatches.filter((m) => m.status === "done").length;
      const badge = doneCount === gMatches.length && gMatches.length > 0 ? "確定" : `${doneCount}/${gMatches.length}試合`;
      return `
        <div class="league-block">
          ${buildStandingsCardHtml(`${g.label} 順位表`, rows, badge)}
          ${buildMatrixHtml(g.label, teamNames, "league2", g.key)}
        </div>
      `;
    }).join("");
    host.innerHTML = `<div class="league-grid">${blocks}</div>`;
  }
}

function cardHtml(m, cls) {
  const done = m.status === "done" && m.score_a != null && m.score_b != null;
  const aWin = done && m.score_a > m.score_b;
  const bWin = done && m.score_b > m.score_a;
  return `
    <div class="match-card ${cls}">
      <div class="chip-row">
        <span class="stage-chip">${m.group_name}</span>
        <span>${m.court}コート 第${m.match_no}試合</span>
        <span class="muted">${m.status}</span>
      </div>
      <div class="team-line">
        <div class="team-left"><span>${m.team_a}</span>${prefBadge(m.team_a)}${aWin ? `<span class="win-badge">WIN</span>` : ""}</div>
        <span class="score-num ${aWin ? "win" : ""}">${m.score_a ?? "-"}</span>
      </div>
      <div class="team-line">
        <div class="team-left"><span>${m.team_b}</span>${prefBadge(m.team_b)}${bWin ? `<span class="win-badge">WIN</span>` : ""}</div>
        <span class="score-num ${bWin ? "win" : ""}">${m.score_b ?? "-"}</span>
      </div>
    </div>
  `;
}

function ceremonyCardHtml(ev, activeCourt) {
  const hasCourts = ev.courtA || ev.courtB;
  const courtDetail = hasCourts
    ? `
      <div style="display:grid;grid-template-columns:${activeCourt ? "1fr" : "1fr 1fr"};gap:8px;margin-top:6px;font-size:12px;">
        ${activeCourt !== "B" && ev.courtA ? `<div class="card" style="padding:8px 10px;border-left:4px solid #e11d48;"><b>Aコート：</b>${ev.courtA}</div>` : ""}
        ${activeCourt !== "A" && ev.courtB ? `<div class="card" style="padding:8px 10px;border-left:4px solid #22c55e;"><b>Bコート：</b>${ev.courtB}</div>` : ""}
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

  const headingSuffix = activeCourt ? `（${activeCourt}コート50枠）` : "（A50・B50枠）";
  const headersHtml = activeCourt === "A"
    ? `<div class="court-headers" style="grid-template-columns:1fr;"><div class="court-banner a">Aコート（50試合枠）</div></div>`
    : activeCourt === "B"
      ? `<div class="court-headers" style="grid-template-columns:1fr;"><div class="court-banner b">Bコート（50試合枠）</div></div>`
      : `
        <div class="court-headers">
          <div class="court-banner a">Aコート（50試合枠）</div>
          <div class="court-banner b">Bコート（50試合枠）</div>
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
    { label: isChallenge ? "第1位" : "優勝", tier: 1, team: r50.winner || "未確定" },
    { label: isChallenge ? "第2位" : "準優勝", tier: 2, team: r50.loser || "未確定" },
    { label: "第3位", tier: 3, team: r49.winner || "未確定" },
    { label: "4位", tier: 0, team: r49.loser || "未確定" },
    { label: "5位", tier: 0, team: r48.winner || "未確定" },
    { label: "6位", tier: 0, team: r48.loser || "未確定" },
    { label: "7位", tier: 0, team: r47.winner || "未確定" },
    { label: "8位", tier: 0, team: r47.loser || "未確定" },
    { label: "9位", tier: 0, team: r46.winner || "未確定" },
    { label: "10位", tier: 0, team: r46.loser || "未確定" }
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

  const podiumCards = top3.map((it) => {
    const medalCls = it.tier === 1 ? "medal-gold" : it.tier === 2 ? "medal-silver" : "medal-bronze";
    const icon = it.tier === 1 ? "🏆" : it.tier === 2 ? "🥈" : "🥉";
    return `
      <div class="podium-card ${medalCls}">
        <div class="podium-rank">${icon} ${it.label}</div>
        <div class="podium-team">${it.team}</div>
        <div class="podium-pref">${prefBadge(it.team) || `<span class="muted">未定</span>`}</div>
      </div>
    `;
  }).join("");

  const restRows = rest.map((it) => `
    <div class="rank-list-row">
      <span class="rank-badge">${it.label}</span>
      <span class="rank-team">${it.team}</span>
      ${prefBadge(it.team)}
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
            <span class="tb-score ${winA ? "win" : ""}">${m.score_a ?? "-"}</span>
          </div>
          <div class="tb-row ${winB ? "is-win" : ""}">
            <span class="tb-team">${m.team_b}</span>
            <span class="tb-score ${winB ? "win" : ""}">${m.score_b ?? "-"}</span>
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
              <div class="tb-champ-name">${champ || "未確定"}</div>
            </div>
            <div class="tb-runner">
              <div class="tb-runner-badge">🥈 準優勝</div>
              <div class="tb-runner-name">${runnerUp || "未確定"}</div>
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

  const blocks = ["A", "B", "C", "D"].map((g) => {
    const rows = computeGroupStandings(g).map((r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>
          <div class="team-stack">
            <span class="team-name">${r.team}</span>
            ${prefBadge(r.team)}
          </div>
        </td>
        <td class="num"><b>${r.pts}</b></td>
        <td class="num">${r.w}</td><td class="num">${r.d}</td><td class="num">${r.l}</td>
        <td class="num">${r.selfIn}</td><td class="num">${r.oppIn}</td>
      </tr>
    `).join("");
    return `<div class="card"><h3>${g}リーグ（1次）</h3><table><thead><tr><th>順</th><th>チーム</th><th class="num">勝点</th><th class="num">勝</th><th class="num">分</th><th class="num">負</th><th class="num">自</th><th class="num">相</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }).join("");

  el.innerHTML = `
    <h2 class="section-heading">大会結果・最終順位</h2>
    <div class="final-stack">
      ${renderPodiumBlock("① 全20チーム 最終順位（優勝・準優勝・第3位／4位〜20位）", overall20)}
      ${renderPodiumBlock("② グランプリトーナメント 最終順位（優勝・準優勝・第3位／4位〜10位）", gpRanks)}
      ${renderPodiumBlock("③ チャレンジトーナメント 最終順位（第1位・第2位・第3位／4位〜10位）", chRanks)}
    </div>
    <h3 class="section-heading" style="margin-top:18px;">1次リーグ 順位表</h3>
    <div class="courts-grid">${blocks}</div>
  `;
}

function renderRules() {
  const el = document.getElementById("panel-rules");
  if (!el) return;
  const scheduleRows = CEREMONY_SCHEDULE.map((ev) => {
    const courts = (ev.courtA || ev.courtB)
      ? `<br><span class="muted">A：${ev.courtA || "-"} ／ B：${ev.courtB || "-"}</span>`
      : "";
    return `<li><b>${ev.time}</b> ${ev.label}${courts}</li>`;
  }).join("");

  el.innerHTML = `
    <div class="card">
      <h2 class="section-heading">大会要項・スケジュール・座席割表</h2>
      <p><b>主催：</b>${cfg.tournament.organizer}</p>
      <p><b>日時・会場：</b>${cfg.tournament.dateText} ／ ${cfg.tournament.venue}</p>
      <p><b>参加料・お弁当：</b>${cfg.tournament.feeNote} ／ ${cfg.tournament.lunchNote}</p>
      <h3>開場・アップ・会議・式典スケジュール</h3>
      <ul>${scheduleRows}</ul>
      <img class="seating-img" src="./venue.jpg" alt="座席割表" onerror="this.style.display='none'">
    </div>
  `;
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
  const opts = matches.map((m) => `<option value="${m.id}">${m.court}コート 第${m.match_no}試合 ${m.team_a} vs ${m.team_b}</option>`).join("");
  el.innerHTML = `
    <div class="card">
      <h2 class="section-heading">管理画面（スコア入力・同期）</h2>
      <div class="admin-grid">
        <select id="m-select">${opts}</select>
        <input id="score-a" type="number" min="0" max="20" placeholder="A側 内野">
        <input id="score-b" type="number" min="0" max="20" placeholder="B側 内野">
        <select id="m-status"><option value="scheduled">scheduled</option><option value="live">live</option><option value="done" selected>done</option></select>
      </div>
      <div class="toolbar"><button id="save-match" class="primary-btn" type="button">スコア保存（Supabase同期）</button></div>
      <p id="admin-status" class="muted"></p>
    </div>
  `;
  el.querySelector("#save-match")?.addEventListener("click", async () => {
    const id = el.querySelector("#m-select").value;
    const scoreA = el.querySelector("#score-a").value === "" ? null : Number(el.querySelector("#score-a").value);
    const scoreB = el.querySelector("#score-b").value === "" ? null : Number(el.querySelector("#score-b").value);
    const status = el.querySelector("#m-status").value;
    const target = matches.find((m) => m.id === id);
    if (target) { target.score_a = scoreA; target.score_b = scoreB; target.status = status; }
    if (sb && target) {
      const { error } = await sb.from("matches").upsert({
        id: target.id, stage: target.stage, group_name: target.group_name, court: target.court,
        match_no: target.match_no, team_a: target.team_a, team_b: target.team_b,
        score_a: scoreA, score_b: scoreB, status, updated_at: new Date().toISOString()
      });
      el.querySelector("#admin-status").textContent = error ? `保存エラー: ${error.message}` : "保存しました";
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
    import("./game.js")
      .then((m) => {
        if (typeof m.mountReactionGame === "function") {
          m.mountReactionGame(gameEl, sb);
        }
      })
      .catch(() => {});
  }
}

load();