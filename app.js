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
if (metaEl) metaEl.textContent = `${cfg.tournament.dateText}｜${cfg.tournament.venue}`;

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
  `./${encodeURIComponent("グランプリ幕.jpg")}` ]; applyImageWithFallback(document.getElementById("hero-img"), bannerCandidates, () => { document.getElementById("hero-banner")?.classList.add("hidden"); });  const introCandidates = [ "./top.jpg", ...bannerCandidates ]; applyImageWithFallback(document.getElementById("intro-img"), introCandidates, () => { const introImg = document.getElementById("intro-img"); if (introImg) introImg.style.display = "none"; });  // Intro const intro = document.getElementById("intro"); const closeIntro = () => { if (!intro) return; intro.classList.add("out"); intro.style.display = "none"; setTimeout(() => intro.remove(), 300); }; document.getElementById("skip-intro")?.addEventListener("click", closeIntro); intro?.addEventListener("click", (e) => { if (e.target === intro) closeIntro(); }); setTimeout(closeIntro, 2000);  // チーム所属（県名）マップ＆県別メタリックバッジ const prefMap = new Map((cfg.teams \vert{}\vert{} []).map((t) => [t.name, t.pref \vert{}\vert{} ""])); const KNOWN_PREFS = new Set([ "福岡県", "長崎県", "山口県", "宮崎県", "大分県", "佐賀県", "島根県", "広島県" ]); const prefBadge = (name) => { const p = prefMap.get(name); if (!p) return ""; const attr = KNOWN_PREFS.has(p) ? ` data-pref="${p}"` : "";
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
  tabs.forEach((t) => document.getElementById(`panel-${t}`)?.classList.toggle("hidden", t !== tab)); } document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));  function computeStandingsForTeams(teamNames, stageKey, groupFilter = null) { const uniqueNames = [...new Set(teamNames.filter(Boolean))]; const map = new Map(); uniqueNames.forEach((name, idx) => { map.set(name, { num: idx + 1, team: name, pref: prefMap.get(name) \vert{}\vert{} "", pts: 0, w: 0, d: 0, l: 0, selfIn: 0, oppIn: 0 }); });  for (const m of matches) { if (m.stage !== stageKey) continue; if (groupFilter && m.group_name !== groupFilter) continue; if (m.status !== "done" \vert{}\vert{} m.score_a == null \vert{}\vert{} m.score_b == null) continue; const a = map.get(m.team_a); const b = map.get(m.team_b); if (!a \vert{}\vert{} !b) continue; a.selfIn += m.score_a; a.oppIn += m.score_b; b.selfIn += m.score_b; b.oppIn += m.score_a; if (m.score_a > m.score_b) { a.w++; b.l++; a.pts += cfg.rules.pointsWin; b.pts += cfg.rules.pointsLoss; } else if (m.score_a < m.score_b) { b.w++; a.l++; b.pts += cfg.rules.pointsWin; a.pts += cfg.rules.pointsLoss; } else { a.d++; b.d++; a.pts += cfg.rules.pointsDraw; b.pts += cfg.rules.pointsDraw; } }  return [...map.values()].sort( (x, y) => (y.pts - x.pts) \vert{}\vert{} (y.selfIn - x.selfIn) \vert{}\vert{} (x.oppIn - y.oppIn) \vert{}\vert{} (x.num - y.num) ); }  function computeGroupStandings(groupName) { const gTeams = (cfg.teams \vert{}\vert{} []).filter((t) => t.group === groupName).map((t) => t.name); return computeStandingsForTeams(gTeams, "league1", groupName); }  function buildMatrixHtml(title, teamNames, stageKey, groupFilter = null) { const teams = [...new Set(teamNames.filter(Boolean))]; if (!teams.length) return "";  const pairMap = new Map(); for (const m of matches) { if (m.stage !== stageKey) continue; if (groupFilter && m.group_name !== groupFilter) continue; if (m.status !== "done" \vert{}\vert{} m.score_a == null \vert{}\vert{} m.score_b == null) continue; pairMap.set(`${m.team_a}__${m.team_b}`, { a: m.score_a, b: m.score_b }); pairMap.set(`${m.team_b}__${m.team_a}`, { a: m.score_b, b: m.score_a }); }  const headCols = teams.map((_, i) => `<th>${i + 1}</th>`).join("");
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
        <th class="matrix-team"><span class="num-tag">${rIdx + 1}</span><span>${rowTeam}</span></th>${cells}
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
    host.innerHTML = `<div class