import { mountReactionGame } from "./game.js";

const cfg = window.GP_CONFIG;

document.documentElement.style.setProperty("--primary", cfg.theme.primary);
document.documentElement.style.setProperty("--accent", cfg.theme.accent);
document.getElementById("site-title").textContent = cfg.tournament.name;
document.getElementById("site-meta").textContent = `${cfg.tournament.dateText}｜ ${cfg.tournament.venue}`;

// Theme
const savedTheme = localStorage.getItem("cgp-theme");
if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("cgp-theme", next);
});

// Hero Image fallback (ASCII優先 → 日本語ファイル名 → 非表示)
const heroImg = document.getElementById("hero-img");
const heroCandidates = [
  cfg.tournament.bannerSrc,
  "./banner.jpg",
  `./${encodeURIComponent("グランプリ幕.jpg")}`
].filter(Boolean);
let heroIdx = 0;
function tryNextHero() {
  if (!heroImg) return;
  if (heroIdx >= heroCandidates.length) {
    document.getElementById("hero-banner")?.classList.add("hidden");
    return;
  }
  heroImg.src = heroCandidates[heroIdx++];
}
heroImg?.addEventListener("error", tryNextHero);
tryNextHero();

// Supabase
const sb = (window.supabase && cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey)
  ? window.supabase.createClient(cfg.supabase.url, cfg.supabase.anonKey)
  : null;

// スケジュール原本（1次1〜20 / 2次21〜35 / トーナメント36〜50）
const SCHEDULE_DEF = [
  // 1次リーグ
  { no: 1, time: "09:00", stage: "league1", group: "A", court: "A", a: "RISING SUN", b: "大村BLAZE" },
  { no: 2, time: "09:00", stage: "league1", group: "A", court: "B", a: "富任ドッジボールクラブ", b: "周船寺エンジェルス" },
  { no: 3, time: "09:00", stage: "league1", group: "C", court: "A", a: "オオハタブレイカーズ", b: "シュネル鍋島" },
  { no: 4, time: "09:00", stage: "league1", group: "C", court: "B", a: "ゴールデンファイターズ亀山南", b: "香住丘" },
  { no: 5, time: "09:35", stage: "league1", group: "A", court: "A", a: "RISING SUN", b: "あいあいモンキーズ" },
  { no: 6, time: "09:35", stage: "league1", group: "A", court: "B", a: "大村BLAZE", b: "富任ドッジボールクラブ" },
  { no: 7, time: "09:35", stage: "league1", group: "C", court: "A", a: "オオハタブレイカーズ", b: "福津フェニックス" },
  { no: 8, time: "09:35", stage: "league1", group: "C", court: "B", a: "シュネル鍋島", b: "ゴールデンファイターズ亀山南" },
  { no: 9, time: "10:10", stage: "league1", group: "A", court: "A", a: "周船寺エンジェルス", b: "あいあいモンキーズ" },
  { no: 10, time: "10:10", stage: "league1", group: "A", court: "B", a: "RISING SUN", b: "富任ドッジボールクラブ" },
  { no: 11, time: "10:10", stage: "league1", group: "C", court: "A", a: "香住丘", b: "福津フェニックス" },
  { no: 12, time: "10:10", stage: "league1", group: "C", court: "B", a: "オオハタブレイカーズ", b: "ゴールデンファイターズ亀山南" },
  { no: 13, time: "10:45", stage: "league1", group: "A", court: "A", a: "大村BLAZE", b: "周船寺エンジェルス" },
  { no: 14, time: "10:45", stage: "league1", group: "A", court: "B", a: "富任ドッジボールクラブ", b: "あいあいモンキーズ" },
  { no: 15, time: "10:45", stage: "league1", group: "C", court: "A", a: "シュネル鍋島", b: "香住丘" },
  { no: 16, time: "10:45", stage: "league1", group: "C", court: "B", a: "ゴールデンファイターズ亀山南", b: "福津フェニックス" },
  { no: 17, time: "11:20", stage: "league1", group: "A", court: "A", a: "RISING SUN", b: "周船寺エンジェルス" },
  { no: 18, time: "11:20", stage: "league1", group: "A", court: "B", a: "大村BLAZE", b: "あいあいモンキーズ" },
  { no: 19, time: "11:20", stage: "league1", group: "C", court: "A", a: "オオハタブレイカーズ", b: "香住丘" },
  { no: 20, time: "11:20", stage: "league1", group: "C", court: "B", a: "シュネル鍋島", b: "福津フェニックス" },
  // 2次リーグ
  { no: 21, time: "12:50", stage: "league2", group: "1位", court: "A", a: "A1位", b: "B1位" },
  { no: 22, time: "12:50", stage: "league2", group: "1位", court: "B", a: "C1位", b: "D1位" },
  { no: 23, time: "12:50", stage: "league2", group: "2位", court: "A", a: "A2位", b: "B2位" },
  { no: 24, time: "12:50", stage: "league2", group: "2位", court: "B", a: "C2位", b: "D2位" },
  { no: 25, time: "13:25", stage: "league2", group: "3位", court: "A", a: "A3位", b: "B3位" },
  { no: 26, time: "13:25", stage: "league2", group: "1位", court: "B", a: "A1位", b: "C1位" },
  { no: 27, time: "13:25", stage: "league2", group: "1位", court: "A", a: "B1位", b: "D1位" },
  { no: 28, time: "13:25", stage: "league2", group: "2位", court: "B", a: "A2位", b: "C2位" },
  { no: 29, time: "14:00", stage: "league2", group: "2位", court: "A", a: "B2位", b: "D2位" },
  { no: 30, time: "14:00", stage: "league2", group: "3位", court: "B", a: "A3位", b: "C3位" },
  { no: 31, time: "14:00", stage: "league2", group: "1位", court: "A", a: "A1位", b: "D1位" },
  { no: 32, time: "14:00", stage: "league2", group: "1位", court: "B", a: "B1位", b: "C1位" },
  { no: 33, time: "14:35", stage: "league2", group: "2位", court: "A", a: "A2位", b: "D2位" },
  { no: 34, time: "14:35", stage: "league2", group: "2位", court: "B", a: "B2位", b: "C2位" },
  { no: 35, time: "14:35", stage: "league2", group: "3位", court: "A", a: "A3位", b: "D3位" },
  // トーナメント
  { no: 36, time: "15:15", stage: "tournament", group: "T1", court: "A", a: "3位-2", b: "4位-1" },
  { no: 37, time: "15:15", stage: "tournament", group: "T1", court: "B", a: "3位-1", b: "2位-3" },
  { no: 38, time: "15:15", stage: "tournament", group: "T1", court: "A", a: "2位-1", b: "1位-4" },
  { no: 39, time: "15:15", stage: "tournament", group: "T1", court: "B", a: "1位-3", b: "2位-2" },
  { no: 40, time: "15:50", stage: "tournament", group: "T2", court: "A", a: "1位-1", b: "A36勝者" },
  { no: 41, time: "15:50", stage: "tournament", group: "T2", court: "B", a: "A37勝者", b: "1位-2" },
  { no: 42, time: "15:50", stage: "tournament", group: "T2", court: "A", a: "A40敗者", b: "A38敗者" },
  { no: 43, time: "15:50", stage: "tournament", group: "T2", court: "B", a: "A39敗者", b: "A41敗者" },
  { no: 44, time: "16:25", stage: "tournament", group: "T3", court: "A", a: "A40勝者", b: "A38勝者" },
  { no: 45, time: "16:25", stage: "tournament", group: "T3", court: "B", a: "A39勝者", b: "A41勝者" },
  { no: 46, time: "16:25", stage: "tournament", group: "T3", court: "A", a: "A36敗者", b: "A37敗者" },
  { no: 47, time: "16:25", stage: "tournament", group: "T3", court: "B", a: "A42敗者", b: "A43敗者" },
  { no: 48, time: "17:00", stage: "tournament", group: "FINAL", court: "A", a: "A42勝者", b: "A43勝者" },
  { no: 49, time: "17:00", stage: "tournament", group: "FINAL", court: "B", a: "A44敗者", b: "A45敗者" },
  { no: 50, time: "17:00", stage: "tournament", group: "FINAL", court: "A", a: "A44勝者", b: "A45勝者" }
];

const initialMatches = SCHEDULE_DEF.map((d) => ({
  id: `M-${d.no}`,
  match_no: d.no,
  time: d.time,
  stage: d.stage,
  group_name: d.group,
  court: d.court,
  team_a: d.a,
  team_b: d.b,
  score_a: null,
  score_b: null,
  status: "scheduled"
}));

const initialMap = new Map(initialMatches.map((m) => [m.id, m]));
let matches = initialMatches.map((m) => ({ ...m }));
let teamFilter = "";
let adminUnlocked = false;

function normalizeMatchRow(row) {
  const base = initialMap.get(row.id) || initialMatches.find((m) => m.match_no === row.match_no) || {};
  return {
    id: row.id ?? base.id,
    match_no: row.match_no ?? base.match_no ?? 0,
    time: base.time ?? "",
    stage: row.stage ?? base.stage ?? "league1",
    group_name: row.group_name ?? base.group_name ?? "A",
    court: row.court ?? base.court ?? "A",
    team_a: row.team_a ?? base.team_a ?? "",
    team_b: row.team_b ?? base.team_b ?? "",
    score_a: row.score_a ?? null,
    score_b: row.score_b ?? null,
    status: row.status ?? "scheduled"
  };
}

function computeGroupStandings(groupName) {
  const gTeams = cfg.teams.filter((t) => t.group === groupName);
  const map = new Map();
  gTeams.forEach((t) => map.set(t.name, { team: t.name, pts: 0, w: 0, d: 0, l: 0, selfIn: 0, oppIn: 0 }));
  const h2h = new Map();

  for (const m of matches) {
    if (m.stage !== "league1" || m.group_name !== groupName || m.status !== "done" || m.score_a == null || m.score_b == null) continue;
    const a = map.get(m.team_a);
    const b = map.get(m.team_b);
    if (!a || !b) continue;
    a.selfIn += m.score_a; a.oppIn += m.score_b;
    b.selfIn += m.score_b; b.oppIn += m.score_a;
    if (m.score_a > m.score_b) {
      a.w++; b.l++; a.pts += cfg.rules.pointsWin; b.pts += cfg.rules.pointsLoss;
      h2h.set(`${m.team_a}__${m.team_b}`, 1); h2h.set(`${m.team_b}__${m.team_a}`, -1);
    } else if (m.score_a < m.score_b) {
      b.w++; a.l++; b.pts += cfg.rules.pointsWin; a.pts += cfg.rules.pointsLoss;
      h2h.set(`${m.team_a}__${m.team_b}`, -1); h2h.set(`${m.team_b}__${m.team_a}`, 1);
    } else {
      a.d++; b.d++; a.pts += cfg.rules.pointsDraw; b.pts += cfg.rules.pointsDraw;
    }
  }

  return [...map.values()].sort((x, y) => {
    if (y.pts !== x.pts) return y.pts - x.pts;
    if (y.selfIn !== x.selfIn) return y.selfIn - x.selfIn;
    const direct = h2h.get(`${x.team}__${y.team}`) || 0;
    if (direct !== 0) return -direct;
    return y.oppIn - x.oppIn;
  });
}

function renderStageBoard(targetId, stageKey, titleText) {
  const el = document.getElementById(targetId);
  const teamOpts = [`<option value="">全チームを表示</option>`, ...cfg.teams.map((t) => `<option value="${t.name}">${t.name}</option>`)].join("");
  const list = matches.filter((m) => m.stage === stageKey && (!teamFilter || m.team_a === teamFilter || m.team_b === teamFilter));

  const times = [...new Set(list.map((m) => m.time).filter(Boolean))];
  const roundsHtml = times.map((tm) => {
    const slot = list.filter((m) => m.time === tm);
    const aMatch = slot.find((m) => m.court === "A");
    const bMatch = slot.find((m) => m.court === "B");
    const card = (m, cls) => {
      if (!m) return `<div class="match-card ${cls}"><span class="muted">予定なし</span></div>`;
      const done = m.status === "done" && m.score_a != null && m.score_b != null;
      const aWin = done && m.score_a > m.score_b;
      const bWin = done && m.score_b > m.score_a;
      return `
        <div class="match-card ${cls}">
          <div class="chip-row">
            <span class="stage-chip">${m.group_name}</span>
            <span>第${m.match_no}試合</span>
            <span class="muted">${m.status}</span>
          </div>
          <div class="team-line">
            <div class="team-left"><span>${m.team_a}</span>${aWin ? `<span class="win-badge">WIN</span>` : ""}</div>
            <span class="score-num ${aWin ? "win" : ""}">${m.score_a ?? "-"}</span>
          </div>
          <div class="team-line">
            <div class="team-left"><span>${m.team_b}</span>${bWin ? `<span class="win-badge">WIN</span>` : ""}</div>
            <span class="score-num ${bWin ? "win" : ""}">${m.score_b ?? "-"}</span>
          </div>
        </div>
      `;
    };
    return `
      <div class="schedule-round">
        <div class="round-meta"><span class="round-time">${tm}</span><span class="muted">第${slot[0]?.match_no ?? ""}試合〜</span></div>
        <div class="match-pair">${card(aMatch, "")}${card(bMatch, "court-b")}</div>
      </div>
    `;
  }).join("");

  el.innerHTML = `
    <h2 class="section-heading">${titleText}</h2>
    <p class="muted">${cfg.rules.note}</p>
    <div class="toolbar"><select class="team-filter">${teamOpts}</select></div>
    <div class="divider-bar"></div>
    <div class="court-headers">
      <div class="court-banner a">Aコート</div>
      <div class="court-banner b">Bコート</div>
    </div>
    ${roundsHtml || `<div class="card muted">該当する試合がありません</div>`}
  `;

  const sel = el.querySelector(".team-filter");
  sel.value = teamFilter;
  sel.addEventListener("change", () => {
    teamFilter = sel.value;
    renderAllStages();
  });
}

function renderStandings() {
  const el = document.getElementById("panel-standings");
  const blocks = ["A", "B", "C", "D"].map((g) => {
    const rows = computeGroupStandings(g).map((r, i) => `
      <tr>
        <td>${i + 1}</td><td>${r.team}</td><td class="num"><b>${r.pts}</b></td>
        <td class="num">${r.w}</td><td class="num">${r.d}</td><td class="num">${r.l}</td>
        <td class="num">${r.selfIn}</td><td class="num">${r.oppIn}</td>
      </tr>
    `).join("");
    return `
      <div class="card">
        <h3>${g}リーグ</h3>
        <table>
          <thead><tr><th>順</th><th>チーム</th><th class="num">勝点</th><th class="num">勝</th><th class="num">分</th><th class="num">負</th><th class="num">自内野</th><th class="num">相内野</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }).join("");
  el.innerHTML = `<h2 class="section-heading">1次リーグ順位表</h2><div class="courts-grid">${blocks}</div>`;
}

function renderTeams() {
  const rows = cfg.teams.map((t) => `<tr><td>${t.no}</td><td>${t.group}</td><td>${t.name}</td><td>${t.pref}</td><td>${t.note}</td></tr>`).join("");
  document.getElementById("panel-teams").innerHTML = `
    <h2 class="section-heading">参加チーム一覧（全20チーム）</h2>
    <div class="card"><table><thead><tr><th>No</th><th>組</th><th>チーム名</th><th>所属</th><th>備考</th></tr></thead><tbody>${rows}</tbody></table></div>
  `;
}

function renderSeating() {
  const s = cfg.seatingSummary;
  document.getElementById("panel-seating").innerHTML = `
    <h2 class="section-heading">座席割表（とびうめアリーナ）</h2>
    <img class="seating-img" src="./venue.jpg" alt="座席割表" onerror="this.style.display='none'">
    <div class="seating-cols">
      <div class="card"><h4>上側（ランニングコース側）</h4><ul>${s.top.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      <div class="card"><h4>左側（本部側）</h4><ul>${s.left.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      <div class="card"><h4>右側（入口側）</h4><ul>${s.right.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      <div class="card"><h4>下側</h4><ul>${s.bottom.map((x) => `<li>${x}</li>`).join("")}</ul></div>
    </div>
  `;
}

function renderRules() {
  const sp = cfg.sponsors.map((x) => `<li><b>${x.tier}：</b>${x.name}（${x.note}）</li>`).join("");
  document.getElementById("panel-rules").innerHTML = `
    <div class="card">
      <h2 class="section-heading">大会要項・協賛</h2>
      <p><b>主催：</b>${cfg.tournament.organizer}</p>
      <p><b>日時・会場：</b>${cfg.tournament.dateText} ／ ${cfg.tournament.venue}</p>
      <p><b>参加料・お弁当：</b>${cfg.tournament.feeNote} ／ ${cfg.tournament.lunchNote}</p>
      <h3>協賛一覧</h3>
      <ul>${sp}</ul>
    </div>
  `;
}

function renderAdmin() {
  const el = document.getElementById("panel-admin");
  if (!adminUnlocked) {
    el.innerHTML = `
      <div class="card">
        <h2 class="section-heading">管理者入力画面</h2>
        <p class="muted">PINを入力してください（初期PIN: ${cfg.adminPin}）。</p>
        <input id="pin-input" type="password" placeholder="PIN">
        <button id="pin-submit" class="primary-btn" type="button">解除</button>
      </div>
    `;
    el.querySelector("#pin-submit").addEventListener("click", () => {
      if (el.querySelector("#pin-input").value === cfg.adminPin) {
        adminUnlocked = true;
        renderAdmin();
      } else {
        alert("PINが違います");
      }
    });
    return;
  }

  const opts = matches.map((m) => `<option value="${m.id}">#${m.match_no} [${m.stage}/${m.court}] ${m.team_a} vs ${m.team_b}</option>`).join("");
  el.innerHTML = `
    <div class="card">
      <h2 class="section-heading">管理者スコア入力（全50試合）</h2>
      <div class="admin-grid">
        <select id="m-select">${opts}</select>
        <input id="score-a" type="number" min="0" max="20" placeholder="A側 内野人数">
        <input id="score-b" type="number" min="0" max="20" placeholder="B側 内野人数">
        <select id="m-status">
          <option value="scheduled">scheduled</option>
          <option value="live">live</option>
          <option value="done" selected>done</option>
        </select>
      </div>
      <div class="toolbar">
        <button id="save-match" class="primary-btn" type="button">スコア保存（Supabase同期）</button>
        <button id="seed-matches" class="ghost-btn" style="color:var(--ink);border-color:var(--line);" type="button">全50試合をSupabaseへ投入</button>
      </div>
      <p id="admin-status" class="muted"></p>
    </div>
  `;

  el.querySelector("#save-match").addEventListener("click", async () => {
    const id = el.querySelector("#m-select").value;
    const scoreA = el.querySelector("#score-a").value === "" ? null : Number(el.querySelector("#score-a").value);
    const scoreB = el.querySelector("#score-b").value === "" ? null : Number(el.querySelector("#score-b").value);
    const status = el.querySelector("#m-status").value;
    const target = matches.find((m) => m.id === id);
    if (target) { target.score_a = scoreA; target.score_b = scoreB; target.status = status; }

    if (sb && target) {
      const payload = {
        id: target.id,
        stage: target.stage,
        group_name: target.group_name,
        court: target.court,
        match_no: target.match_no,
        team_a: target.team_a,
        team_b: target.team_b,
        score_a: scoreA,
        score_b: scoreB,
        status,
        updated_at: new Date().toISOString()
      };
      const { error } = await sb.from("matches").upsert(payload);
      el.querySelector("#admin-status").textContent = error ? `保存エラー: ${error.message}` : "保存しました（全端末へ反映中）";
    }
    renderAllStages();
    renderStandings();
  });

  el.querySelector("#seed-matches").addEventListener("click", async () => {
    if (!sb) return;
    const rows = matches.map((m) => ({
      id: m.id, stage: m.stage, group_name: m.group_name, court: m.court,
      match_no: m.match_no, team_a: m.team_a, team_b: m.team_b,
      score_a: m.score_a, score_b: m.score_b, status: m.status,
      updated_at: new Date().toISOString()
    }));
    const { error } = await sb.from("matches").upsert(rows);
    el.querySelector("#admin-status").textContent = error ? `投入エラー: ${error.message}` : "全50試合をSupabaseへ投入しました";
  });
}

function renderAllStages() {
  renderStageBoard("panel-league1", "league1", "1次リーグ（第1〜20試合）");
  renderStageBoard("panel-league2", "league2", "2次リーグ（第21〜35試合）");
  renderStageBoard("panel-tournament", "tournament", "トーナメント（第36〜50試合）");
}

const panels = ["league1", "league2", "tournament", "standings", "teams", "seating", "rules", "game", "admin"];
function switchTab(tab) {
  document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  panels.forEach((p) => document.getElementById(`panel-${p}`)?.classList.toggle("hidden", p !== tab));
}
document.querySelectorAll(".bottom-nav .tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.getElementById("admin-btn")?.addEventListener("click", () => { renderAdmin(); switchTab("admin"); });

async function loadMatches() {
  if (sb) {
    const { data } = await sb.from("matches").select("*").order("match_no", { ascending: true });
    if (data && data.length) {
      const remoteMap = new Map(data.map((r) => [r.id, r]));
      matches = initialMatches.map((m) => normalizeMatchRow(remoteMap.get(m.id) || m));
    }
  }
  renderAllStages();
  renderStandings();
  renderTeams();
  renderSeating();
  renderRules();
  mountReactionGame(document.getElementById("panel-game"), sb);
}

if (sb) {
  sb.channel("matches-rt")
    .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, async () => {
      const { data } = await sb.from("matches").select("*").order("match_no", { ascending: true });
      if (data && data.length) {
        const remoteMap = new Map(data.map((r) => [r.id, r]));
        matches = initialMatches.map((m) => normalizeMatchRow(remoteMap.get(m.id) || m));
        renderAllStages();
        renderStandings();
      }
    })
    .subscribe();
}

loadMatches();