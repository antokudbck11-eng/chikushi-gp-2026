import { mountReactionGame } from "./game.js?v=20261229g";

const cfg = window.GP_CONFIG || {};
const sb =
  window.supabase && cfg.supabaseUrl && cfg.supabaseAnonKey
    ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey)
    : null;

const STORAGE_KEY_MATCHES = "cgp-2026-matches-v1";
const ADMIN_PASSCODE = cfg.adminPasscode || "2026";

function cleanQuotaLabel(text = "") {
  return String(text)
    .replace(/（[^）]*枠）/g, "")
    .replace(/\([^)]*枠\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const TEAMS = Array.isArray(cfg.teams) && cfg.teams.length
  ? cfg.teams
  : [
      { name: "RISING SUN", pref: "福岡県", league: "A" },
      { name: "大村BLAZE", pref: "長崎県", league: "A" },
      { name: "富任ドッジボールクラブ", pref: "山口県", league: "A" },
      { name: "周船寺エンジェルス", pref: "福岡県", league: "A" },
      { name: "あいあいモンキーズ", pref: "福岡県", league: "A" },
      { name: "高蔵パワードリーム", pref: "福岡県", league: "B" },
      { name: "勝山ドッジファイターズ", pref: "山口県", league: "B" },
      { name: "三股ファイターズ", pref: "宮崎県", league: "B" },
      { name: "高取ファイターズ", pref: "福岡県", league: "B" },
      { name: "リトルWink", pref: "福岡県", league: "B" },
      { name: "オオハタブレイカーズ", pref: "大分県", league: "C" },
      { name: "シュネル鍋島", pref: "佐賀県", league: "C" },
      { name: "ゴールデンファイターズ亀山南", pref: "広島県", league: "C" },
      { name: "香住丘", pref: "福岡県", league: "C" },
      { name: "福津フェニックス", pref: "福岡県", league: "C" },
      { name: "飯倉シャイニングキッズ", pref: "福岡県", league: "D" },
      { name: "ADVANCE☆西大村", pref: "長崎県", league: "D" },
      { name: "八雲スターウォーカーズ", pref: "島根県", league: "D" },
      { name: "添田フレンズ", pref: "福岡県", league: "D" },
      { name: "安徳フェニックス", pref: "福岡県", league: "D" }
    ];

function buildInitialMatches() {
  if (Array.isArray(cfg.matches) && cfg.matches.length) {
    return cfg.matches.map((m) => ({
      ...m,
      stage: cleanQuotaLabel(m.stage || "1次リーグ")
    }));
  }
  const rounds = [
    ["09:00", "第1試合", "RISING SUN", "大村BLAZE", "高蔵パワードリーム", "勝山ドッジファイターズ", "done", 2, 3, "done", 9, 8],
    ["09:09", "第2試合", "富任ドッジボールクラブ", "周船寺エンジェルス", "三股ファイターズ", "高取ファイターズ", "done", 10, 10, "scheduled", null, null],
    ["09:18", "第3試合", "オオハタブレイカーズ", "シュネル鍋島", "飯倉シャイニングキッズ", "ADVANCE☆西大村", "scheduled", null, null, "scheduled", null, null],
    ["09:27", "第4試合", "ゴールデンファイターズ亀山南", "香住丘", "八雲スターウォーカーズ", "添田フレンズ", "scheduled", null, null, "scheduled", null, null],
    ["09:36", "第5試合", "RISING SUN", "あいあいモンキーズ", "高蔵パワードリーム", "リトルWink", "scheduled", null, null, "scheduled", null, null],
    ["09:45", "第6試合", "大村BLAZE", "富任ドッジボールクラブ", "勝山ドッジファイターズ", "三股ファイターズ", "scheduled", null, null, "scheduled", null, null],
    ["09:54", "第7試合", "オオハタブレイカーズ", "福津フェニックス", "飯倉シャイニングキッズ", "安徳フェニックス", "scheduled", null, null, "scheduled", null, null],
    ["10:03", "第8試合", "シュネル鍋島", "ゴールデンファイターズ亀山南", "ADVANCE☆西大村", "八雲スターウォーカーズ", "scheduled", null, null, "scheduled", null, null],
    ["10:12", "第9試合", "周船寺エンジェルス", "あいあいモンキーズ", "高取ファイターズ", "リトルWink", "scheduled", null, null, "scheduled", null, null],
    ["10:21", "第10試合", "RISING SUN", "富任ドッジボールクラブ", "高蔵パワードリーム", "三股ファイターズ", "scheduled", null, null, "scheduled", null, null],
    ["10:30", "第11試合", "香住丘", "福津フェニックス", "添田フレンズ", "安徳フェニックス", "scheduled", null, null, "scheduled", null, null],
    ["10:39", "第12試合", "オオハタブレイカーズ", "ゴールデンファイターズ亀山南", "飯倉シャイニングキッズ", "八雲スターウォーカーズ", "scheduled", null, null, "scheduled", null, null],
    ["10:48", "第13試合", "大村BLAZE", "周船寺エンジェルス", "勝山ドッジファイターズ", "高取ファイターズ", "scheduled", null, null, "scheduled", null, null],
    ["10:57", "第14試合", "富任ドッジボールクラブ", "あいあいモンキーズ", "三股ファイターズ", "リトルWink", "scheduled", null, null, "scheduled", null, null],
    ["11:06", "第15試合", "シュネル鍋島", "香住丘", "ADVANCE☆西大村", "添田フレンズ", "scheduled", null, null, "scheduled", null, null],
    ["11:15", "第16試合", "ゴールデンファイターズ亀山南", "福津フェニックス", "八雲スターウォーカーズ", "安徳フェニックス", "scheduled", null, null, "scheduled", null, null],
    ["11:24", "第17試合", "RISING SUN", "周船寺エンジェルス", "高蔵パワードリーム", "高取ファイターズ", "scheduled", null, null, "scheduled", null, null],
    ["11:33", "第18試合", "大村BLAZE", "あいあいモンキーズ", "勝山ドッジファイターズ", "リトルWink", "scheduled", null, null, "scheduled", null, null],
    ["11:42", "第19試合", "オオハタブレイカーズ", "香住丘", "飯倉シャイニングキッズ", "添田フレンズ", "scheduled", null, null, "scheduled", null, null],
    ["11:51", "第20試合", "シュネル鍋島", "福津フェニックス", "ADVANCE☆西大村", "安徳フェニックス", "scheduled", null, null, "scheduled", null, null]
  ];
  const list = [];
  rounds.forEach(([time, label, a1, a2, b1, b2, stA, sA1, sA2, stB, sB1, sB2], idx) => {
    const no = idx + 1;
    list.push({ id: `A-${no}`, time, label, court: "A", stage: "1次リーグ", team1: a1, team2: a2, status: stA, score1: sA1, score2: sA2 });
    list.push({ id: `B-${no}`, time, label, court: "B", stage: "1次リーグ", team1: b1, team2: b2, status: stB, score1: sB1, score2: sB2 });
  });
  for (let no = 21; no <= 50; no++) {
    const stage = no <= 35 ? "2次リーグ" : no <= 47 ? "トーナメント" : "FINAL";
    list.push({ id: `A-${no}`, time: "", label: `第${no}試合`, court: "A", stage, team1: `A予定${no}`, team2: `B予定${no}`, status: "scheduled", score1: null, score2: null });
    list.push({ id: `B-${no}`, time: "", label: `第${no}試合`, court: "B", stage, team1: `C予定${no}`, team2: `D予定${no}`, status: "scheduled", score1: null, score2: null });
  }
  return list;
}

function loadMatches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MATCHES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        return parsed.map((m) => ({ ...m, stage: cleanQuotaLabel(m.stage || "1次リーグ") }));
      }
    }
  } catch (e) {}
  return buildInitialMatches();
}

function saveMatches(nextMatches) {
  try {
    localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(nextMatches));
  } catch (e) {}
}

let matches = loadMatches();
let activeTab = "schedule";
let filterTeam = "";
let filterCourt = "ALL";
let adminUnlocked = false;
let gameMounted = false;

const teamMap = new Map(TEAMS.map((t) => [t.name, t]));
const getPref = (name) => (teamMap.get(name) && teamMap.get(name).pref) || "";
const prefBadge = (name) => {
  const pref = getPref(name);
  return pref ? `<span class="pref-badge" data-pref="${pref}">${pref}</span>` : "";
};

const siteTitleEl = document.getElementById("site-title");
const siteMetaEl = document.getElementById("site-meta");
if (siteTitleEl && cfg.title) siteTitleEl.textContent = cleanQuotaLabel(cfg.title);
if (siteMetaEl && cfg.meta) siteMetaEl.textContent = cleanQuotaLabel(cfg.meta);

const introImg = document.getElementById("intro-img");
const heroImg = document.getElementById("hero-img");
if (introImg && cfg.introImage) introImg.src = cfg.introImage;
if (heroImg && cfg.heroImage) heroImg.src = cfg.heroImage;

const themeBtn = document.getElementById("theme-toggle");
function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("cgp-theme", next); } catch (e) {}
}
themeBtn?.addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  applyTheme(cur === "dark" ? "light" : "dark");
});

const closeIntro = () => {
  if (typeof window.__closeIntroWithSnow === "function") {
    window.__closeIntroWithSnow();
  } else {
    const intro = document.getElementById("intro");
    if (intro) intro.classList.add("out");
  }
};
document.getElementById("skip-intro")?.addEventListener("click", closeIntro);
document.getElementById("intro")?.addEventListener("click", (e) => {
  if (e.target && e.target.id === "intro") closeIntro();
});
setTimeout(closeIntro, 5000);

const panels = {
  results: document.getElementById("panel-results"),
  rules: document.getElementById("panel-rules"),
  schedule: document.getElementById("panel-schedule"),
  league1: document.getElementById("panel-league1"),
  league2: document.getElementById("panel-league2"),
  tournament: document.getElementById("panel-tournament"),
  game: document.getElementById("panel-game"),
  admin: document.getElementById("panel-admin")
};

function switchTab(tab) {
  activeTab = tab in panels ? tab : "schedule";
  document.querySelectorAll(".bottom-nav .tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === activeTab);
  });
  Object.entries(panels).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle("hidden", key !== activeTab);
  });
  renderActiveTab();
}

document.querySelectorAll(".bottom-nav .tab").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

function computeLeagueStandings(leagueKey, stageFilter = "1次リーグ", customTeams = null) {
  const leagueTeams = Array.isArray(customTeams) && customTeams.length
    ? customTeams
    : TEAMS.filter((t) => t.league === leagueKey).map((t) => t.name);

  const stats = new Map();
  leagueTeams.forEach((name) => {
    stats.set(name, { name, w: 0, d: 0, l: 0, pts: 0, gf: 0, ga: 0, vs: new Map() });
  });

  matches
    .filter((m) => cleanQuotaLabel(m.stage) === stageFilter && m.status === "done" && m.score1 != null && m.score2 != null)
    .forEach((m) => {
      if (!stats.has(m.team1) || !stats.has(m.team2)) return;
      const s1 = stats.get(m.team1);
      const s2 = stats.get(m.team2);
      s1.gf += m.score1;
      s1.ga += m.score2;
      s2.gf += m.score2;
      s2.ga += m.score1;
      if (m.score1 > m.score2) {
        s1.w += 1; s1.pts += 2; s2.l += 1;
        s1.vs.set(m.team2, { mark: "○", cls: "win", sub: `${m.score1}-${m.score2}` });
        s2.vs.set(m.team1, { mark: "×", cls: "lose", sub: `${m.score2}-${m.score1}` });
      } else if (m.score1 < m.score2) {
        s2.w += 1; s2.pts += 2; s1.l += 1;
        s2.vs.set(m.team1, { mark: "○", cls: "win", sub: `${m.score2}-${m.score1}` });
        s1.vs.set(m.team2, { mark: "×", cls: "lose", sub: `${m.score1}-${m.score2}` });
      } else {
        s1.d += 1; s1.pts += 1; s2.d += 1; s2.pts += 1;
        s1.vs.set(m.team2, { mark: "△", cls: "draw", sub: `${m.score1}-${m.score2}` });
        s2.vs.set(m.team1, { mark: "△", cls: "draw", sub: `${m.score2}-${m.score1}` });
      }
    });

  const rows = [...stats.values()].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const diffA = a.gf - a.ga;
    const diffB = b.gf - b.ga;
    if (diffB !== diffA) return diffB - diffA;
    return b.gf - a.gf;
  });

  return { leagueTeams, rows };
}

function renderLeagueBlock(leagueKey, stageFilter = "1次リーグ", customTeams = null) {
  const { leagueTeams, rows } = computeLeagueStandings(leagueKey, stageFilter, customTeams);
  const standingsRows = rows
    .map((r, i) => `
      <tr>
        <td class="rank-cell rank-${i + 1}">${i + 1}</td>
        <td>
          <div class="team-stack">
            <div class="team-row-inline"><span class="team-name">${r.name}</span></div>
            ${prefBadge(r.name)}
          </div>
        </td>
        <td class="num">${r.w}</td>
        <td class="num">${r.d}</td>
        <td class="num">${r.l}</td>
        <td class="num"><b>${r.pts}</b></td>
        <td class="num">${r.gf}</td>
        <td class="num">${r.ga}</td>
      </tr>
    `)
    .join("");

  const headerCols = leagueTeams.map((_, i) => `<th>${i + 1}</th>`).join("");
  const matrixRows = leagueTeams
    .map((rowTeam, rIdx) => {
      const rowStats = rows.find((x) => x.name === rowTeam);
      const cells = leagueTeams
        .map((colTeam, cIdx) => {
          if (rIdx === cIdx) return `<td class="matrix-diag">－</td>`;
          const cell = rowStats && rowStats.vs.get(colTeam);
          if (!cell) return `<td class="matrix-cell">・</td>`;
          return `<td class="matrix-cell ${cell.cls}"><div class="mark">${cell.mark}</div><div class="sub">${cell.sub}</div></td>`;
        })
        .join("");
      return `<tr><th class="matrix-team"><span>${rIdx + 1}. ${rowTeam}</span></th>${cells}</tr>`;
    })
    .join("");

  return `
    <div class="league-block">
      <div class="card">
        <div class="standings-head">
          <h3>${leagueKey}リーグ順位表</h3>
          <span class="status-pill">${stageFilter}</span>
        </div>
        <div class="matrix-wrap">
          <table class="standings-table">
            <thead>
              <tr>
                <th>順</th>
                <th>チーム</th>
                <th class="num">勝</th>
                <th class="num">分</th>
                <th class="num">負</th>
                <th class="num">点</th>
                <th class="num">内野</th>
                <th class="num">相手内野</th>
              </tr>
            </thead>
            <tbody>${standingsRows}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="standings-head">
          <h3 class="matrix-title">${leagueKey}リーグ対戦表</h3>
        </div>
        <div class="matrix-wrap">
          <table class="matrix-table">
            <thead>
              <tr>
                <th class="matrix-team"><span>チーム</span></th>
                ${headerCols}
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function getOverallRanking() {
  const all = [];
  ["A", "B", "C", "D"].forEach((k) => {
    const { rows } = computeLeagueStandings(k, "1次リーグ");
    rows.forEach((r, idx) => all.push({ ...r, league: k, leagueRank: idx + 1 }));
  });
  return all.sort((a, b) => {
    if (a.leagueRank !== b.leagueRank) return a.leagueRank - b.leagueRank;
    if (b.pts !== a.pts) return b.pts - a.pts;
    return (b.gf - b.ga) - (a.gf - a.ga);
  });
}

function renderSchedule() {
  const el = panels.schedule;
  if (!el) return;

  const teamOptions = [`<option value="">全チームを表示</option>`]
    .concat(TEAMS.map((t) => `<option value="${t.name}" ${filterTeam === t.name ? "selected" : ""}>${t.name}</option>`))
    .join("");

  const grouped = new Map();
  matches.forEach((m) => {
    const key = `${m.time || ""}__${m.label || ""}`;
    if (!grouped.has(key)) grouped.set(key, { time: m.time || "", label: m.label || "", items: [] });
    grouped.get(key).items.push(m);
  });

  const roundsHtml = [...grouped.values()]
    .map((g) => {
      const aMatch = g.items.find((x) => x.court === "A");
      const bMatch = g.items.find((x) => x.court === "B");
      const matchFilter = (m) => {
        if (!m) return false;
        if (filterCourt !== "ALL" && m.court !== filterCourt) return false;
        if (filterTeam && m.team1 !== filterTeam && m.team2 !== filterTeam) return false;
        return true;
      };
      const showA = matchFilter(aMatch);
      const showB = matchFilter(bMatch);
      if (!showA && !showB) return "";

      const renderCard = (m) => {
        if (!m) return "";
        const done = m.status === "done" && m.score1 != null && m.score2 != null;
        const win1 = done && m.score1 > m.score2;
        const win2 = done && m.score2 > m.score1;
        return `
          <div class="match-card ${m.court === "B" ? "court-b" : ""}">
            <div class="chip-row">
              <span class="stage-chip">${cleanQuotaLabel(m.stage || "1次リーグ")}</span>
              <span class="muted">${cleanQuotaLabel(m.court)}コート ${m.label} · ${m.status}</span>
            </div>
            <div class="team-line">
              <div class="team-left"><span>${m.team1}</span>${prefBadge(m.team1)}${win1 ? `<span class="win-badge">WIN</span>` : ""}</div>
              <div class="score-num ${win1 ? "win" : ""}">${done ? m.score1 : "-"}</div>
            </div>
            <div class="team-line">
              <div class="team-left"><span>${m.team2}</span>${prefBadge(m.team2)}${win2 ? `<span class="win-badge">WIN</span>` : ""}</div>
              <div class="score-num ${win2 ? "win" : ""}">${done ? m.score2 : "-"}</div>
            </div>
          </div>
        `;
      };

      return `
        <div class="schedule-round">
          <div class="round-meta">
            <span class="round-time">${g.time}</span>
            <span class="muted">${g.label}</span>
          </div>
          <div class="match-pair">
            ${showA ? renderCard(aMatch) : ""}
            ${showB ? renderCard(bMatch) : ""}
          </div>
        </div>
      `;
    })
    .filter(Boolean)
    .join("");

  const scheduleEvents = [
    ["08:00", "開場", ""],
    ["08:20", "アップ（第1部）", "Aコート：RISING / 周船寺 / あいあい / 高取 / リトル ｜ Bコート：香住丘 / 福津 / 飯倉 / 添田 / 安徳"],
    ["08:30", "アップ（第2部）", "Aコート：大村 / 富任 / 勝山 / 三股 / 高蔵 ｜ Bコート：オオハタ / シュネル / 亀山南 / ADVANCE / 八雲"],
    ["08:40", "監督会議", ""],
    ["08:45", "開会式", ""]
  ];

  const topScheduleHtml = scheduleEvents
    .map(([t, title, desc]) => `
      <div class="schedule-round">
        <div class="round-meta"><span class="round-time">${t}</span><span class="muted">スケジュール</span></div>
        <div class="card"><b>${title}</b>${desc ? `<div class="muted" style="font-size:12px;margin-top:4px;">${desc}</div>` : ""}</div>
      </div>
    `)
    .join("");

  el.innerHTML = `
    <h2 class="section-heading">全試合進行表</h2>
    <div class="toolbar">
      <select id="filter-team">${teamOptions}</select>
      <select id="filter-court">
        <option value="ALL" ${filterCourt === "ALL" ? "selected" : ""}>全コート（A・B）</option>
        <option value="A" ${filterCourt === "A" ? "selected" : ""}>Aコートのみ</option>
        <option value="B" ${filterCourt === "B" ? "selected" : ""}>Bコートのみ</option>
      </select>
    </div>
    <div class="divider-bar"></div>
    <div class="court-headers">
      <div class="court-banner a">Aコート</div>
      <div class="court-banner b">Bコート</div>
    </div>
    ${topScheduleHtml}
    ${roundsHtml}
  `;

  el.querySelector("#filter-team")?.addEventListener("change", (e) => {
    filterTeam = e.target.value;
    renderSchedule();
  });
  el.querySelector("#filter-court")?.addEventListener("change", (e) => {
    filterCourt = e.target.value;
    renderSchedule();
  });
}

function renderLeague1() {
  const el = panels.league1;
  if (!el) return;
  el.innerHTML = `
    <h2 class="section-heading">1次リーグ</h2>
    <div class="league-grid">
      ${renderLeagueBlock("A", "1次リーグ")}
      ${renderLeagueBlock("B", "1次リーグ")}
      ${renderLeagueBlock("C", "1次リーグ")}
      ${renderLeagueBlock("D", "1次リーグ")}
    </div>
  `;
}

function renderLeague2() {
  const el = panels.league2;
  if (!el) return;
  const overall = getOverallRanking();
  const topGroup = overall.slice(0, 5).map((r) => r.name);
  const secGroup = overall.slice(5, 10).map((r) => r.name);
  el.innerHTML = `
    <h2 class="section-heading">2次リーグ</h2>
    <div class="league-grid">
      ${renderLeagueBlock("上位", "2次リーグ", topGroup)}
      ${renderLeagueBlock("中位", "2次リーグ", secGroup)}
    </div>
  `;
}

function renderTournament() {
  const el = panels.tournament;
  if (!el) return;

  const overall = getOverallRanking();
  const seedOrder = [0, 9, 7, 5, 2, 3, 4, 8];
  const seeds = seedOrder.map((idx, i) => ({
    slot: i,
    tag: `予選${idx + 1}位`,
    name: overall[idx] ? overall[idx].name : `未定${idx + 1}`
  }));

  const tourMatches = matches.filter((m) => ["トーナメント", "FINAL"].includes(cleanQuotaLabel(m.stage)));
  const getMatchScore = (i, fallback1 = "-", fallback2 = "-") => {
    const m = tourMatches[i];
    if (!m || m.status !== "done" || m.score1 == null || m.score2 == null) {
      return { s1: fallback1, s2: fallback2, winner: null, done: false };
    }
    return {
      s1: m.score1,
      s2: m.score2,
      winner: m.score1 >= m.score2 ? 1 : 2,
      done: true
    };
  };

  const m1 = getMatchScore(0);
  const m2 = getMatchScore(1);
  const m3 = getMatchScore(2);
  const m4 = getMatchScore(3);
  const sf1 = getMatchScore(4);
  const sf2 = getMatchScore(5);
  const fn = getMatchScore(6);

  const w1 = m1.done ? (m1.winner === 1 ? seeds[0].name : seeds[1].name) : "未定";
  const w2 = m2.done ? (m2.winner === 1 ? seeds[2].name : seeds[3].name) : "未定";
  const w3 = m3.done ? (m3.winner === 1 ? seeds[4].name : seeds[5].name) : "未定";
  const w4 = m4.done ? (m4.winner === 1 ? seeds[6].name : seeds[7].name) : "未定";
  const s1 = sf1.done ? (sf1.winner === 1 ? w1 : w2) : "未定";
  const s2 = sf2.done ? (sf2.winner === 1 ? w3 : w4) : "未定";
  const champ = fn.done ? (fn.winner === 1 ? s1 : s2) : "未定";
  const runner = fn.done ? (fn.winner === 1 ? s2 : s1) : "未定";

  const yPositions = [52, 142, 232, 322, 412, 502, 592, 682];

  const seedNodesHtml = seeds
    .map((s, idx) => `
      <div class="seed-node" style="top:${yPositions[idx] - 31}px;">
        <span class="seed-tag">${s.tag}</span>
        <span class="seed-team">${s.name}</span>
      </div>
    `)
    .join("");

  const path = (d, win = false) => `<path class="bracket-line ${win ? "is-win" : ""}" d="${d}" />`;
  const pill = (x, y, val, win = false) => `<div class="score-pill ${win ? "is-win" : ""}" style="left:${x}px;top:${y}px;">${val}</div>`;
  const tag = (x, y, label) => `<div class="match-tag" style="left:${x}px;top:${y}px;">${label}</div>`;

  const svgPaths = [
    path(`M 215 ${yPositions[0]} H 350 V ${yPositions[1]} H 215`, m1.done),
    path(`M 215 ${yPositions[2]} H 350 V ${yPositions[3]} H 215`, m2.done),
    path(`M 215 ${yPositions[4]} H 350 V ${yPositions[5]} H 215`, m3.done),
    path(`M 215 ${yPositions[6]} H 350 V ${yPositions[7]} H 215`, m4.done),
    path(`M 350 187 H 445 V 277 H 350`, sf1.done),
    path(`M 350 547 H 445 V 457 H 350`, sf2.done),
    path(`M 445 232 H 555 V 502 H 445`, fn.done),
    path(`M 555 380 H 648`, fn.done)
  ].join("");

  const pillsHtml = [
    pill(310, yPositions[0], m1.s1, m1.winner === 1),
    pill(310, yPositions[1], m1.s2, m1.winner === 2),
    pill(310, yPositions[2], m2.s1, m2.winner === 1),
    pill(310, yPositions[3], m2.s2, m2.winner === 2),
    pill(310, yPositions[4], m3.s1, m3.winner === 1),
    pill(310, yPositions[5], m3.s2, m3.winner === 2),
    pill(310, yPositions[6], m4.s1, m4.winner === 1),
    pill(310, yPositions[7], m4.s2, m4.winner === 2),
    pill(410, 187, sf1.s1, sf1.winner === 1),
    pill(410, 277, sf1.s2, sf1.winner === 2),
    pill(410, 547, sf2.s1, sf2.winner === 1),
    pill(410, 457, sf2.s2, sf2.winner === 2),
    pill(520, 232, fn.s1, fn.winner === 1),
    pill(520, 502, fn.s2, fn.winner === 2)
  ].join("");

  const tagsHtml = [
    tag(350, 210, "T1-A"),
    tag(350, 390, "T2-A"),
    tag(350, 570, "T2-B"),
    tag(445, 250, "T3-A"),
    tag(445, 515, "T5-B"),
    tag(555, 395, "T6-A")
  ].join("");

  el.innerHTML = `
    <h2 class="section-heading">トーナメント表</h2>
    <div class="bracket-shell">
      <div class="bracket-board">
        <svg class="bracket-svg" viewBox="0 0 840 760" preserveAspectRatio="none">
          ${svgPaths}
        </svg>
        ${seedNodesHtml}
        ${pillsHtml}
        ${tagsHtml}
        <div class="bracket-side-panel">
          <div class="champ-box">
            <div class="champ-label">🏆 優勝</div>
            <div class="champ-name">${champ}</div>
          </div>
          <div class="runner-box">
            <div class="runner-label">🥈 準優勝</div>
            <div class="runner-name">${runner}</div>
          </div>
          <div class="sets-box">
            決勝 各セット<br>
            1) ${fn.done ? `${fn.s1}-${fn.s2}` : "-"}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderResults() {
  const el = panels.results;
  if (!el) return;
  const overall = getOverallRanking();
  const medals = [
    ["medal-gold", "🥇 優勝（1位）", overall[0]],
    ["medal-silver", "🥈 準優勝（2位）", overall[1]],
    ["medal-bronze", "🥉 第3位", overall[2]]
  ];

  const podiumHtml = `
    <div class="podium-grid">
      ${medals.map(([cls, label, item]) => `
        <div class="podium-card ${cls}">
          <div class="podium-rank">${label}</div>
          <div class="podium-team">${item ? item.name : "集計中"}</div>
          <div class="podium-pref">${item ? prefBadge(item.name) : ""}</div>
        </div>
      `).join("")}
    </div>
  `;

  const rankRowsHtml = overall.slice(3).map((item, idx) => `
    <div class="rank-list-row">
      <span class="rank-badge">${idx + 4}位</span>
      <span class="rank-team">${item.name}</span>
      ${prefBadge(item.name)}
    </div>
  `).join("");

  const doneMatches = matches.filter((m) => m.status === "done" && m.score1 != null && m.score2 != null);
  const resultRows = doneMatches
    .map((m) => `
      <tr>
        <td>${cleanQuotaLabel(m.court)}コート ${m.label}</td>
        <td>${m.team1}</td>
        <td class="num"><b>${m.score1} - ${m.score2}</b></td>
        <td>${m.team2}</td>
      </tr>
    `)
    .join("");

  el.innerHTML = `
    <h2 class="section-heading">試合結果・順位</h2>
    <div class="final-stack">
      <div class="card">
        <h3 class="final-ranking-title">最終順位・表彰台</h3>
        ${podiumHtml}
        <div class="rank-list-grid">${rankRowsHtml}</div>
      </div>
      <div class="league-tables-slot league-grid">
        ${renderLeagueBlock("A", "1次リーグ")}
        ${renderLeagueBlock("B", "1次リーグ")}
      </div>
      <div class="card">
        <h3 class="final-ranking-title">試合結果一覧</h3>
        ${resultRows ? `<table><thead><tr><th>試合</th><th>チーム1</th><th class="num">スコア</th><th>チーム2</th></tr></thead><tbody>${resultRows}</tbody></table>` : `<p class="muted" style="margin:0;">確定済みの試合結果はまだありません。</p>`}
      </div>
    </div>
  `;
}

function renderRules() {
  const el = panels.rules;
  if (!el) return;
  el.innerHTML = `
    <h2 class="section-heading">大会要項・会場案内</h2>
    <div class="card">
      <p style="margin:0 0 8px;"><b>会場：</b>太宰府市総合体育館（とびうめアリーナ）</p>
      ${cfg.seatingImage ? `<img class="seating-img" src="${cfg.seatingImage}" alt="会場座席表">` : ""}
      <p class="muted" style="margin:0;">試合開始時刻・コート割当は当日の進行状況により変更される場合があります。</p>
    </div>
  `;
}

function renderGame() {
  const el = panels.game;
  if (!el) return;
  if (!gameMounted) {
    mountReactionGame(el, sb);
    gameMounted = true;
  }
}

function renderAdmin() {
  const el = panels.admin;
  if (!el) return;

  if (!adminUnlocked) {
    el.innerHTML = `
      <h2 class="section-heading">管理画面</h2>
      <div class="card">
        <div class="toolbar">
          <input id="admin-pass" type="password" placeholder="管理パスコード">
          <button id="admin-unlock" class="primary-btn" type="button">解除</button>
        </div>
        <p id="admin-err" class="muted" style="margin:0;font-size:12px;"></p>
      </div>
    `;
    el.querySelector("#admin-unlock")?.addEventListener("click", () => {
      const val = el.querySelector("#admin-pass")?.value || "";
      if (val === ADMIN_PASSCODE) {
        adminUnlocked = true;
        renderAdmin();
      } else {
        const err = el.querySelector("#admin-err");
        if (err) err.textContent = "パスコードが違います。";
      }
    });
    return;
  }

  const options = matches
    .map((m, i) => `<option value="${i}">${cleanQuotaLabel(m.court)}コート ${m.label}（${m.team1} vs ${m.team2}）</option>`)
    .join("");
  const first = matches[0] || { score1: 0, score2: 0, status: "scheduled" };

  el.innerHTML = `
    <h2 class="section-heading">管理画面</h2>
    <div class="card">
      <div class="admin-grid">
        <select id="adm-match">${options}</select>
        <select id="adm-status">
          <option value="scheduled" ${first.status === "scheduled" ? "selected" : ""}>scheduled</option>
          <option value="done" ${first.status === "done" ? "selected" : ""}>done</option>
        </select>
        <input id="adm-s1" type="number" min="0" max="99" placeholder="チーム1スコア" value="${first.score1 ?? ""}">
        <input id="adm-s2" type="number" min="0" max="99" placeholder="チーム2スコア" value="${first.score2 ?? ""}">
      </div>
      <div class="toolbar">
        <button id="adm-save" class="primary-btn" type="button">結果を保存</button>
        <button id="reset-game-ranks" class="ghost-btn" type="button">ミニゲームランキングをリセット</button>
      </div>
      <p id="admin-status" class="muted" style="margin:0;font-size:12px;"></p>
    </div>
  `;

  el.querySelector("#adm-save")?.addEventListener("click", async () => {
    const idx = Number(el.querySelector("#adm-match")?.value || 0);
    const target = matches[idx];
    if (!target) return;
    const s1Raw = el.querySelector("#adm-s1")?.value;
    const s2Raw = el.querySelector("#adm-s2")?.value;
    target.status = el.querySelector("#adm-status")?.value || "scheduled";
    target.score1 = s1Raw === "" ? null : Number(s1Raw);
    target.score2 = s2Raw === "" ? null : Number(s2Raw);
    saveMatches(matches);

    if (sb && typeof sb.from === "function") {
      try {
        await sb.from("matches").upsert({
          id: target.id,
          status: target.status,
          score1: target.score1,
          score2: target.score2
        });
      } catch (e) {}
    }

    const st = el.querySelector("#admin-status");
    if (st) st.textContent = "保存しました。";
  });

  el.querySelector("#reset-game-ranks")?.addEventListener("click", () => {
    if (!confirm("ミニゲームのTOP10ランキングをすべてリセットしますか？")) return;
    if (typeof window.GP_MINIGAME_RESET === "function") window.GP_MINIGAME_RESET();
    const st = el.querySelector("#admin-status");
    if (st) st.textContent = "ミニゲームランキングをリセットしました。";
  });
}

function renderActiveTab() {
  if (activeTab === "results") renderResults();
  else if (activeTab === "rules") renderRules();
  else if (activeTab === "schedule") renderSchedule();
  else if (activeTab === "league1") renderLeague1();
  else if (activeTab === "league2") renderLeague2();
  else if (activeTab === "tournament") renderTournament();
  else if (activeTab === "game") renderGame();
  else if (activeTab === "admin") renderAdmin();
}

renderActiveTab();