const STORAGE_KEY = "cgp-minigames-scores-v2";

const SAMPLE_TEAMS = [
  { name: "RISING SUN", pref: "福岡県" },
  { name: "大村BLAZE", pref: "長崎県" },
  { name: "富任ドッジボールクラブ", pref: "福岡県" },
  { name: "周船寺エンジェルス", pref: "福岡県" },
  { name: "オオハタブレイカーズ", pref: "福岡県" },
  { name: "シュネル鍋島", pref: "佐賀県" },
  { name: "ゴールデンファイターズ亀山南", pref: "山口県" },
  { name: "香住丘", pref: "福岡県" },
  { name: "福津フェニックス", pref: "福岡県" },
  { name: "あいあいモンキーズ", pref: "福岡県" },
  { name: "高蔵パワードリーム", pref: "福岡県" },
  { name: "勝山ドッジファイターズ", pref: "福岡県" },
  { name: "三股ファイターズ", pref: "宮崎県" },
  { name: "高取ファイターズ", pref: "福岡県" },
  { name: "飯倉シャイニングキッズ", pref: "福岡県" },
  { name: "ADVANCE☆西大村", pref: "長崎県" },
  { name: "八雲スターウォーカーズ", pref: "島根県" },
  { name: "添田フレンズ", pref: "福岡県" },
  { name: "安徳フェニックス", pref: "福岡県" },
  { name: "リトルWink", pref: "福岡県" }
];

function loadScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      tap: Array.isArray(parsed.tap) ? parsed.tap : [],
      reflex: Array.isArray(parsed.reflex) ? parsed.reflex : [],
      stop: Array.isArray(parsed.stop) ? parsed.stop : [],
      flash: Array.isArray(parsed.flash) ? parsed.flash : [],
      flash7: Array.isArray(parsed.flash7) ? parsed.flash7 : []
    };
  } catch (e) {
    return { tap: [], reflex: [], stop: [], flash: [], flash7: [] };
  }
}

function saveScores(scores) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (e) {}
}

export function resetMinigameScores() {
  const empty = { tap: [], reflex: [], stop: [], flash: [], flash7: [] };
  saveScores(empty);
  window.dispatchEvent(new CustomEvent("cgp-scores-reset"));
}
window.GP_MINIGAME_RESET = resetMinigameScores;

function getTeamsFromConfig() {
  const cfgTeams = window.GP_CONFIG && Array.isArray(window.GP_CONFIG.teams) ? window.GP_CONFIG.teams : [];
  const valid = cfgTeams.filter((t) => t && t.name);
  return valid.length >= 6 ? valid : SAMPLE_TEAMS;
}

function escapeAttr(s) {
  return String(s || "").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export function mountReactionGame(container, sb = null) {
  if (!container) return;

  const teams = getTeamsFromConfig();
  let activeGame = "tap";
  let scores = loadScores();
  let selectedTeam = teams[0]?.name || "ゲスト";
  let pendingEntry = null; // { gameKey, rank, entry }

  // ① 連打
  let tapTimer = null;
  let tapSpawnTimer = null;
  let tapRunning = false;
  let tapTimeLeft = 10.0;
  let tapCount = 0;

  // ② 目押し
  let stopRaf = null;
  let stopStart = 0;
  let stopRunning = false;
  let stopCurrent = 0;
  const stopTarget = 7.77;

  // ③ フラッシュ記憶
  let flashTimer = null;
  let flashTarget = null;
  let flashChoices = [];
  let flashSequence = [];
  let flashRound = 0;
  let flashScore = 0;
  let flashPhase = "idle"; // idle | showing | choosing | done

  function clearAllTimers() {
    if (tapTimer) { clearInterval(tapTimer); tapTimer = null; }
    if (tapSpawnTimer) { clearInterval(tapSpawnTimer); tapSpawnTimer = null; }
    if (stopRaf) { cancelAnimationFrame(stopRaf); stopRaf = null; }
    if (flashTimer) { clearTimeout(flashTimer); flashTimer = null; }
    tapRunning = false;
    stopRunning = false;
  }

  function evaluateTop10(gameKey, label, value, higherIsBetter = true) {
    const list = [...(scores[gameKey] || [])];
    const candidate = {
      name: "未登録",
      team: selectedTeam,
      label,
      value,
      at: new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })
    };
    const merged = [...list, candidate].sort((a, b) =>
      higherIsBetter ? (b.value - a.value) : (a.value - b.value)
    );
    const idx = merged.indexOf(candidate);
    if (idx >= 0 && idx < 10) {
      pendingEntry = { gameKey, rank: idx + 1, entry: candidate, higherIsBetter };
    } else {
      pendingEntry = null;
    }
  }

  function commitTop10Nickname(nickRaw) {
    if (!pendingEntry) return;
    const { gameKey, entry, higherIsBetter } = pendingEntry;
    const nick = (nickRaw || "ゲスト").trim().slice(0, 14) || "ゲスト";
    entry.name = nick;

    const nextList = [...(scores[gameKey] || []), entry]
      .sort((a, b) => (higherIsBetter ? (b.value - a.value) : (a.value - b.value)))
      .slice(0, 10);
    scores[gameKey] = nextList;
    saveScores(scores);

    if (sb && typeof sb.from === "function") {
      sb.from("game_scores").insert({
        game_key: gameKey,
        player_name: nick,
        team_name: entry.team,
        score_label: entry.label,
        score_value: entry.value
      }).then(() => {}).catch(() => {});
    }
    pendingEntry = null;
  }

  function top10PromptHtml(gameKey) {
    if (!pendingEntry || pendingEntry.gameKey !== gameKey) return "";
    return `
      <div class="card" id="top10-claim-card" style="margin-top:12px;border:2px solid var(--gold);">
        <div style="font-weight:900;color:#fde68a;margin-bottom:6px;">
          🎉 TOP10入り（第${pendingEntry.rank}位）！ニックネームを入力して登録しよう
        </div>
        <div class="toolbar" style="margin-bottom:0;">
          <input id="top10-nick" type="text" maxlength="14" placeholder="ニックネーム（例：こうき）" style="background:var(--card-2);color:var(--text);border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:13px;flex:1;min-width:180px;">
          <button id="top10-save" class="primary-btn" type="button">ランキングに登録</button>
        </div>
      </div>
    `;
  }

  function bindTop10Prompt(gameKey, rerenderRankingFn) {
    const saveBtn = container.querySelector("#top10-save");
    const nickInput = container.querySelector("#top10-nick");
    saveBtn?.addEventListener("click", () => {
      commitTop10Nickname(nickInput?.value || "");
      const claimCard = container.querySelector("#top10-claim-card");
      if (claimCard) claimCard.remove();
      rerenderRankingFn();
    });
  }

  function rankingHtml(gameKey, title) {
    const list = scores[gameKey] || [];
    if (!list.length) {
      return `<div class="card gp-rank-host" style="margin-top:12px;"><h3 style="margin:0 0 8px;font-size:14px;">${title}（TOP10）</h3><p class="muted" style="margin:0;font-size:12px;">まだ記録がありません。</p></div>`;
    }
    const rows = list.map((r, i) => `
      <div class="rank-list-row">
        <span class="rank-badge">${i + 1}位</span>
        <span class="rank-team">${r.name} <span class="muted">(${r.team})</span></span>
        <b>${r.label}</b>
      </div>
    `).join("");
    return `<div class="card gp-rank-host" style="margin-top:12px;"><h3 style="margin:0 0 8px;font-size:14px;">${title}（TOP10）</h3><div class="rank-list-grid">${rows}</div></div>`;
  }

  function updateRankArea(gameKey, title) {
    const claimHost = container.querySelector("#gp-claim-host");
    if (claimHost) claimHost.innerHTML = top10PromptHtml(gameKey);
    const rankHost = container.querySelector(".gp-rank-host");
    if (rankHost) rankHost.outerHTML = rankingHtml(gameKey, title);
    bindTop10Prompt(gameKey, () => updateRankArea(gameKey, title));
  }

  function render() {
    const teamOptions = teams
      .map((t) => `<option value="${escapeAttr(t.name)}" ${t.name === selectedTeam ? "selected" : ""}>${t.name}</option>`)
      .join("");

    container.innerHTML = `
      <h2 class="section-heading">ミニゲームチャレンジ</h2>
      <div class="card" style="margin-bottom:12px;">
        <div class="toolbar" style="margin-bottom:8px;">
          <label style="font-size:12px;font-weight:700;">応援チーム：</label>
          <select id="gp-team" class="gp-select" style="min-width:220px;">${teamOptions}</select>
        </div>
        <div class="toolbar" style="margin-bottom:0;">
          <button type="button" class="${activeGame === "tap" ? "primary-btn" : "ghost-btn"}" data-game="tap">① 10秒連打</button>
          <button type="button" class="${activeGame === "stop" ? "primary-btn" : "ghost-btn"}" data-game="stop">② 7.77目押し</button>
          <button type="button" class="${activeGame === "flash" ? "primary-btn" : "ghost-btn"}" data-game="flash">③ フラッシュ記憶</button>
        </div>
      </div>
      <div id="gp-stage"></div>
    `;

    container.querySelector("#gp-team")?.addEventListener("change", (e) => {
      selectedTeam = e.target.value;
    });
    container.querySelectorAll("[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        clearAllTimers();
        pendingEntry = null;
        activeGame = btn.dataset.game;
        render();
      });
    });

    if (activeGame === "tap") renderTapGame();
    if (activeGame === "stop") renderStopGame();
    if (activeGame === "flash") renderFlashGame();
  }

  // ① 10秒連打
  function renderTapGame() {
    const stage = container.querySelector("#gp-stage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 style="margin:0 0 6px;">① 内野キャッチ・連打チャレンジ（10秒）</h3>
        <p class="muted" style="margin:0 0 12px;font-size:12px;">🏐 +1点 / ⭐ +2点 / 💣 -2点（ラッシュ中！）</p>
        <div style="display:flex;justify-content:center;gap:24px;margin-bottom:12px;font-weight:800;">
          <div>残り：<span id="tap-time">${tapTimeLeft.toFixed(1)}</span>秒</div>
          <div>スコア：<span id="tap-score">${tapCount}</span>点</div>
        </div>
        <div id="tap-arena" style="position:relative;height:210px;border-radius:12px;border:1px solid var(--border);background:var(--card-2);overflow:hidden;display:flex;align-items:center;justify-content:center;margin-bottom:12px;">
          <button id="tap-start" class="primary-btn" type="button" style="font-size:15px;padding:12px 24px;">スタート（10秒）</button>
        </div>
        <div id="tap-msg" class="muted" style="font-size:13px;min-height:20px;"></div>
      </div>
      <div id="gp-claim-host">${top10PromptHtml("tap")}</div>
      ${rankingHtml("tap", "① 10秒連打")}
    `;

    const arena = stage.querySelector("#tap-arena");
    const startBtn = stage.querySelector("#tap-start");
    const timeEl = stage.querySelector("#tap-time");
    const scoreEl = stage.querySelector("#tap-score");
    const msgEl = stage.querySelector("#tap-msg");

    function spawnSingleBall() {
      if (!tapRunning || !arena) return;
      const ball = document.createElement("button");
      const roll = Math.random();
      const type = roll < 0.16 ? "bomb" : (roll < 0.42 ? "bonus" : "normal");
      ball.type = "button";
      ball.textContent = type === "bomb" ? "💣" : (type === "bonus" ? "⭐" : "🏐");
      ball.style.cssText = `
        position:absolute;left:${6 + Math.random() * 78}%;top:${8 + Math.random() * 70}%;
        width:52px;height:52px;border-radius:999px;
        border:2px solid ${type === "bomb" ? "#ef4444" : (type === "bonus" ? "#fef08a" : "#fde047")};
        background:${type === "bomb" ? "#7f1d1d" : (type === "bonus" ? "#b45309" : "#1e293b")};
        color:#fff;font-size:23px;cursor:pointer;
      `;
      ball.addEventListener("click", () => {
        if (!tapRunning) return;
        if (type === "bomb") tapCount = Math.max(0, tapCount - 2);
        else if (type === "bonus") tapCount += 2;
        else tapCount += 1;
        if (scoreEl) scoreEl.textContent = String(tapCount);
        ball.remove();
      });
      arena.appendChild(ball);
      setTimeout(() => { if (ball.isConnected) ball.remove(); }, 1050);
    }

    function spawnBallBatch() {
      spawnSingleBall();
      if (Math.random() < 0.65) spawnSingleBall();
    }

    startBtn?.addEventListener("click", () => {
      clearAllTimers();
      pendingEntry = null;
      tapRunning = true;
      tapTimeLeft = 10.0;
      tapCount = 0;
      if (scoreEl) scoreEl.textContent = "0";
      if (msgEl) msgEl.textContent = "次々出るボールをタップしまくれ！";
      arena.innerHTML = "";
      spawnBallBatch();
      tapSpawnTimer = setInterval(spawnBallBatch, 420);
      const startedAt = performance.now();
      tapTimer = setInterval(() => {
        const elapsed = (performance.now() - startedAt) / 1000;
        tapTimeLeft = Math.max(0, 10 - elapsed);
        if (timeEl) timeEl.textContent = tapTimeLeft.toFixed(1);
        if (tapTimeLeft <= 0) {
          clearAllTimers();
          evaluateTop10("tap", `${tapCount}点`, tapCount, true);
          arena.innerHTML = `<button id="tap-retry" class="primary-btn" type="button" style="font-size:15px;padding:12px 24px;">もう一度チャレンジ</button>`;
          if (msgEl) msgEl.textContent = `終了！記録：${tapCount}点`;
          arena.querySelector("#tap-retry")?.addEventListener("click", () => renderTapGame());
          updateRankArea("tap", "① 10秒連打");
        }
      }, 100);
    });
    bindTop10Prompt("tap", () => updateRankArea("tap", "① 10秒連打"));
  }

  // ② 7.77目押し
  function renderStopGame() {
    const stage = container.querySelector("#gp-stage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 style="margin:0 0 6px;">② ピッタリ止める！内野カウント（目標 ${stopTarget.toFixed(2)}）</h3>
        <div id="stop-num" style="font-size:44px;font-weight:900;margin:10px 0;color:#fde68a;">${stopCurrent.toFixed(2)}</div>
        <div class="toolbar" style="justify-content:center;">
          <button id="stop-start" class="primary-btn" type="button" style="padding:10px 22px;font-size:14px;">スタート</button>
          <button id="stop-btn" class="ghost-btn" type="button" style="padding:10px 22px;font-size:14px;" disabled>ストップ！</button>
        </div>
        <div id="stop-msg" class="muted" style="font-size:13px;margin-top:8px;"></div>
      </div>
      <div id="gp-claim-host">${top10PromptHtml("stop")}</div>
      ${rankingHtml("stop", "② 7.77目押し（誤差が小さい順）")}
    `;

    const numEl = stage.querySelector("#stop-num");
    const startBtn = stage.querySelector("#stop-start");
    const stopBtn = stage.querySelector("#stop-btn");
    const msgEl = stage.querySelector("#stop-msg");

    function tick(now) {
      if (!stopRunning) return;
      stopCurrent = ((now - stopStart) / 1000) % 12;
      if (numEl) numEl.textContent = stopCurrent.toFixed(2);
      stopRaf = requestAnimationFrame(tick);
    }

    startBtn?.addEventListener("click", () => {
      clearAllTimers();
      pendingEntry = null;
      stopRunning = true;
      stopStart = performance.now();
      startBtn.disabled = true;
      stopBtn.disabled = false;
      msgEl.textContent = "狙ってストップ！";
      stopRaf = requestAnimationFrame(tick);
    });

    stopBtn?.addEventListener("click", () => {
      if (!stopRunning) return;
      stopRunning = false;
      if (stopRaf) cancelAnimationFrame(stopRaf);
      startBtn.disabled = false;
      stopBtn.disabled = true;
      const diff = Math.abs(stopCurrent - stopTarget);
      msgEl.textContent = `結果：${stopCurrent.toFixed(2)}（誤差 ±${diff.toFixed(2)}）`;
      evaluateTop10("stop", `${stopCurrent.toFixed(2)} (±${diff.toFixed(2)})`, Number(diff.toFixed(3)), false);
      updateRankArea("stop", "② 7.77目押し（誤差が小さい順）");
    });
    bindTop10Prompt("stop", () => updateRankArea("stop", "② 7.77目押し（誤差が小さい順）"));
  }

  // ③ フラッシュ記憶
  function renderFlashGame() {
    const stage = container.querySelector("#gp-stage");
    if (!stage) return;

    stage.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 style="margin:0 0 6px;">③ フラッシュ記憶（全7問）</h3>
        <p class="muted" style="margin:0 0 12px;font-size:12px;">3チームが0.2秒ごとに順番に表示されます。4択から表示されなかったチームを選ぼう。</p>
        <div id="flash-box" style="min-height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;border-radius:12px;background:var(--card-2);border:1px solid var(--border);margin-bottom:12px;">
          <button id="flash-start" class="primary-btn" type="button" style="padding:10px 22px;font-size:14px;">チャレンジ開始</button>
        </div>
        <div id="flash-choices" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;"></div>
      </div>
      <div id="gp-claim-host">${top10PromptHtml("flash7")}</div>
      ${rankingHtml("flash7", "③ フラッシュ記憶")}
    `;

    const box = stage.querySelector("#flash-box");
    const choicesEl = stage.querySelector("#flash-choices");

    function nextRound() {
      if (flashRound >= 7) {
        flashPhase = "done";
        evaluateTop10("flash7", `${flashScore}/7問`, flashScore, true);
        box.innerHTML = `
          <div style="font-size:20px;font-weight:900;">全7問終了！スコア：${flashScore} / 7点</div>
          <button id="flash-retry" class="primary-btn" type="button">もう一度遊ぶ</button>
        `;
        choicesEl.innerHTML = "";
        box.querySelector("#flash-retry")?.addEventListener("click", () => startGame());
        updateRankArea("flash7", "③ フラッシュ記憶");
        return;
      }

      flashRound += 1;
      flashPhase = "showing";
      const pool = [...teams].sort(() => Math.random() - 0.5).slice(0, 4);
      flashTarget = pool[3];
      flashSequence = pool.slice(0, 3);
      flashChoices = [...pool].sort(() => Math.random() - 0.5);
      choicesEl.innerHTML = "";

      let sequenceIndex = 0;
      const showNextTeam = () => {
        if (flashPhase !== "showing") return;
        if (sequenceIndex >= flashSequence.length) {
          flashPhase = "choosing";
          box.innerHTML = `<div class="muted" style="font-size:12px;">第${flashRound}問 / 7問</div><div style="font-size:16px;font-weight:800;">表示されなかったチームは？</div>`;
          choicesEl.innerHTML = flashChoices.map((team) => `
            <button type="button" class="ghost-btn" data-team="${escapeAttr(team.name)}" style="padding:12px 8px;text-align:center;min-width:0;overflow-wrap:anywhere;">
              ${team.name}<br><span class="muted" style="font-size:10px;">${team.pref || ""}</span>
            </button>
          `).join("");

          choicesEl.querySelectorAll("[data-team]").forEach((btn) => {
            btn.addEventListener("click", () => {
              if (flashPhase !== "choosing") return;
              flashPhase = "done";
              const picked = btn.dataset.team;
              const ok = picked === flashTarget.name;
              if (ok) flashScore += 1;
              box.innerHTML = `
                <div class="muted" style="font-size:12px;">第${flashRound}問 / 7問</div>
                <div style="font-size:18px;font-weight:900;color:${ok ? "#4ade80" : "#fb7185"};">${ok ? "○ 正解！" : "× 残念！"}</div>
                <div style="font-size:13px;">表示されなかったチーム：<b>${flashTarget.name}</b></div>
                <div style="font-size:13px;">現在の得点：${flashScore} / 7点</div>
              `;
              choicesEl.innerHTML = "";
              flashTimer = setTimeout(nextRound, 900);
            });
          });
          return;
        }

        const team = flashSequence[sequenceIndex];
        const teamEl = box.querySelector("#flash-team");
        if (teamEl) teamEl.textContent = team.name;
        sequenceIndex += 1;
        flashTimer = setTimeout(showNextTeam, 200);
      };

      box.innerHTML = `
        <div class="muted" style="font-size:12px;">第${flashRound}問 / 7問</div>
        <div id="flash-team" style="font-size:21px;font-weight:900;min-height:1.5em;"></div>
      `;
      showNextTeam();
    }

    function startGame() {
      clearAllTimers();
      pendingEntry = null;
      flashRound = 0;
      flashScore = 0;
      nextRound();
    }

    box?.querySelector("#flash-start")?.addEventListener("click", startGame);
    bindTop10Prompt("flash7", () => updateRankArea("flash7", "③ フラッシュ記憶"));
  }

  window.addEventListener("cgp-scores-reset", () => {
    scores = loadScores();
    pendingEntry = null;
    render();
  });

  render();
}