import { mountReactionGame } from "./game.js";

const cfg = window.GP_CONFIG;

document.documentElement.style.setProperty("--primary", cfg.theme.primary);
document.documentElement.style.setProperty("--accent", cfg.theme.accent);
document.getElementById("site-title").textContent = cfg.tournament.name;
document.getElementById("site-meta").textContent = `${cfg.tournament.dateText}｜ ${cfg.tournament.venue}`;

// Intro
const intro = document.getElementById("intro");
const closeIntro = () => {
  if (!intro) return;
  intro.classList.add("out");
  setTimeout(() => intro.remove(), 650);
};
document.getElementById("skip-intro")?.addEventListener("click", closeIntro);
setTimeout(closeIntro, 2400);

// Theme
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("cgp-theme", next);
});

// Supabase
const sb = (window.supabase && cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey)
  ? window.supabase.createClient(cfg.supabase.url, cfg.supabase.anonKey)
  : null;

// 初期スケジュール生成
function buildInitialMatches() {
  const groups = ["A", "B", "C", "D"];
  const list = [];
  let no = 1;
  for (const g of groups) {
    const gTeams = cfg.teams.filter((t) => t.group === g);
    for (let i = 0; i < gTeams.length; i++) {
      for (let j = i + 1; j < gTeams.length; j++) {
        list.push({
          id: `L1-${g}-${no}`,
          stage: "league1",
          group_name: g,
          court: no % 2 === 1 ? "A" : "B",
          match_no: no,
          team_a: gTeams[i].name,
          team_b: gTeams[j].name,
          score_a: null,
          score_b: null,
          status: "scheduled"
        });
        no++;
      }
    }
  }
  return list;
}

const initialMatches = buildInitialMatches();
const initialMap = new Map(initialMatches.map((m) => [m.id, m]));
let matches = initialMatches.map((m) => ({ ...m }));
let adminUnlocked = false;

function normalizeMatchRow(row) {
  const base = initialMap.get(row.id) || {};
  return {
    id: row.id ?? base.id,
    stage: row.stage ?? base.stage ?? "league1",
    group_name: row.group_name ?? base.group_name ?? "A",
    court: row.court ?? base.court ?? "A",
    match_no: row.match_no ?? base.match_no ?? 0,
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
    if (m.group_name !== groupName || m.status !== "done" || m.score_a == null || m.score_b == null) continue;
    const a = map.get(m.team_a);
    const b = map.get(m.team_b);
    if (!a || !b) continue;
    a.selfIn += m.score_a;
    a.oppIn += m.score_b;
    b.selfIn += m.score_b;
    b.oppIn += m.score_a;
    if (m.score_a > m.score_b) {
      a.w++; b.l++;
      a.pts += cfg.rules.pointsWin; b.pts += cfg.rules.pointsLoss;
      h2h.set(`${m.team_a}__${m.team_b}`, 1);
      h2h.set(`${m.team_b}__${m.team_a}`, -1);
    } else if (m.score_a < m.score_b) {
      b.w++; a.l++;
      b.pts += cfg.rules.pointsWin; a.pts += cfg.rules.pointsLoss;
      h2h.set(`${m.team_a}__${m.team_b}`, -1);
      h2h.set(`${m.team_b}__${m.team_a}`, 1);
    } else {
      a.d++; b.d++;
      a.pts += cfg.rules.pointsDraw; b.pts += cfg.rules.pointsDraw;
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

function renderLive() {
  const el = document.getElementById("panel-live");
  const courtHtml = cfg.courts.map((c) => {
    const rows = matches.filter((m) => m.court === c).map((m) => {
      const sc = (m.score_a != null && m.score_b != null) ? `${m.score_a} - ${m.score_b}` : "vs";
      return `
        <div class="match-row">
          <span>#${m.match_no} (${m.group_name})</span>
          <span class="team-r">${m.team_a}</span>
          <span class="score-pill">${sc}</span>
          <span>${m.team_b}</span>
          <span><span class="badge ${m.status}">${m.status}</span></span>
        </div>
      `;
    }).join("");
    return `<div class="card"><h3>${c}コート</h3>${rows}</div>`;
  }).join("");
  el.innerHTML = `<h2>進行・コート速報</h2><p class="muted">${cfg.rules.note}</p><div class="courts-grid">${courtHtml}</div>`;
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
  el.innerHTML = `<h2>1次リーグ順位表</h2><p class="muted">${cfg.rules.note}</p><div class="courts-grid">${blocks}</div>`;
}

function renderTeams() {
  const rows = cfg.teams.map((t) => `<tr><td>${t.no}</td><td>${t.group}</td><td>${t.name}</td><td>${t.pref}</td><td>${t.note}</td></tr>`).join("");
  document.getElementById("panel-teams").innerHTML = `
    <h2>参加チーム一覧（全20チーム）</h2>
    <table><thead><tr><th>No</th><th>組</th><th>チーム名</th><th>所属</th><th>備考</th></tr></thead><tbody>${rows}</tbody></table>
  `;
}

function renderSeating() {
  const s = cfg.seatingSummary;
  document.getElementById("panel-seating").innerHTML = `
    <h2>座席割表（とびうめアリーナ）</h2>
    <img class="seating-img" src="${cfg.tournament.seatingSrc}" alt="座席割表" onerror="this.style.display='none'">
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
    <h2>大会要項・協賛（仮）</h2>
    <p><b>主催：</b>${cfg.tournament.organizer}</p>
    <p><b>日時・会場：</b>${cfg.tournament.dateText} ／ ${cfg.tournament.venue}（${cfg.tournament.address}）</p>
    <p><b>競技・参加料：</b>${cfg.tournament.feeNote}</p>
    <p><b>お弁当：</b>${cfg.tournament.lunchNote}</p>
    <p><b>問い合わせ：</b>${cfg.tournament.contact}</p>
    <h3>協賛一覧（仮）</h3>
    <ul>${sp}</ul>
  `;
}

function renderAdmin() {
  const el = document.getElementById("panel-admin");
  if (!adminUnlocked) {
    el.innerHTML = `
      <h2>管理者入力画面</h2>
      <p class="muted">PINを入力して開いてください（初期PIN: ${cfg.adminPin}）。</p>
      <input id="pin-input" type="password" placeholder="PINを入力">
      <button id="pin-submit" class="tab active" type="button">解除</button>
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

  const opts = matches.map((m) => `<option value="${m.id}">#${m.match_no} [${m.court}コート] ${m.team_a} vs ${m.team_b}</option>`).join("");
  el.innerHTML = `
    <h2>管理者スコア入力</h2>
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
    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
      <button id="save-match" class="tab active" type="button">スコア保存（Supabase同期）</button>
      <button id="seed-matches" class="tab" type="button">初期試合をSupabaseへ投入</button>
    </div>
    <p id="admin-status" class="muted"></p>
  `;

  el.querySelector("#save-match").addEventListener("click", async () => {
    const id = el.querySelector("#m-select").value;
    const scoreA = el.querySelector("#score-a").value === "" ? null : Number(el.querySelector("#score-a").value);
    const scoreB = el.querySelector("#score-b").value === "" ? null : Number(el.querySelector("#score-b").value);
    const status = el.querySelector("#m-status").value;
    const target = matches.find((m) => m.id === id);
    const base = initialMap.get(id) || {};

    if (target) {
      target.score_a = scoreA;
      target.score_b = scoreB;
      target.status = status;
    }

    if (sb) {
      const payload = {
        id,
        stage: target?.stage ?? base.stage ?? "league1",
        group_name: target?.group_name ?? base.group_name ?? "A",
        court: target?.court ?? base.court ?? "A",
        match_no: target?.match_no ?? base.match_no ?? 0,
        team_a: target?.team_a ?? base.team_a ?? "",
        team_b: target?.team_b ?? base.team_b ?? "",
        score_a: scoreA,
        score_b: scoreB,
        status,
        updated_at: new Date().toISOString()
      };
      const { error } = await sb.from("matches").upsert(payload);
      el.querySelector("#admin-status").textContent = error ? `保存エラー: ${error.message}` : "保存しました（全端末へ反映中）";
    }
    renderLive();
    renderStandings();
  });

  el.querySelector("#seed-matches").addEventListener("click", async () => {
    if (!sb) return;
    const rows = matches.map((m) => ({ ...normalizeMatchRow(m), updated_at: new Date().toISOString() }));
    const { error } = await sb.from("matches").upsert(rows);
    el.querySelector("#admin-status").textContent = error ? `投入エラー: ${error.message}` : "初期試合をSupabaseへ投入しました";
  });
}

// Tabs
const panels = ["live", "standings", "teams", "seating", "rules", "game", "admin"];
function switchTab(tab) {
  document.querySelectorAll("nav .tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  panels.forEach((p) => document.getElementById(`panel-${p}`)?.classList.toggle("hidden", p !== tab));
}
document.querySelectorAll("nav .tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.getElementById("admin-btn")?.addEventListener("click", () => {
  renderAdmin();
  switchTab("admin");
});

// Initial Load & Realtime
async function loadMatches() {
  if (sb) {
    const { data } = await sb.from("matches").select("*").order("match_no", { ascending: true });
    if (data && data.length) {
      matches = data.map(normalizeMatchRow);
    }
  }
  renderLive();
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
        matches = data.map(normalizeMatchRow);
        renderLive();
        renderStandings();
      }
    })
    .subscribe();
}

loadMatches();