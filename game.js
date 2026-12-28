const STORAGE_KEY = "cgp-minigames-scores-v1";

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
      stop: Array.isArray(parsed.stop) ? parsed.stop : [],
      flash: Array.isArray(parsed.flash) ? parsed.flash : []
    };
  } catch (e) {
    return { tap: [], stop: [], flash: [] };
  }
}

function saveScores(scores) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (e) {}
}

function getTeamsFromConfig() {
  const cfgTeams = window.GP_CONFIG && Array.isArray(window.GP_CONFIG.teams) ? window.GP_CONFIG.teams : [];
  const valid = cfgTeams.filter((t) => t && t.name);
  return valid.length >= 6 ? valid : SAMPLE_TEAMS;
}

export function mountReactionGame(container, sb = null) {
  if (!container) return;

  let activeGame = "tap";
  let scores = loadScores();
  let playerName = "";
  let courtSide = "A";

  // 1. 連打チャレンジ状態
  let tapTimer = null;
  let tapSpawnTimer = null;
  let tapRunning = false;
  let tapTimeLeft = 10.0;
  let tapCount = 0;

  // 3. 目押し状態
  let stopRaf = null;
  let stopStart = 0;
  let stopRunning = false;
  let stopCurrent = 0;
  const stopTarget = 7.77;

  // 4. フラッシュ記憶状態
  let flashTimer = null;
  let flashTarget = null;
  let flashChoices = [];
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

  function recordScore(gameKey, label, value, higherIsBetter = true) {
    const nick = (playerName || "ゲスト").trim().slice(0, 14) || "ゲスト";
    const entry = {
      name: nick,
      court: courtSide,
      label,
      value,
      at: new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })
    };
    scores[gameKey].push(entry);
    scores[gameKey].sort((a, b) => higherIsBetter ? (b.value - a.value) : (a.value - b.value));
    scores[gameKey] = scores[gameKey].slice(0, 10);
    saveScores(scores);

    if (sb && typeof sb.from === "function") {
      sb.from("game_scores").insert({
        game_key: gameKey,
        player_name: nick,
        court: courtSide,
        score_label: label,
        score_value: value
      }).then(() => {}).catch(() => {});
    }
  }

  function rankingHtml(gameKey, title) {
    const list = scores[gameKey] || [];
    if (!list.length) {
      return `<div class="card" style="margin-top:12px;"><h3 style="margin:0 0 8px;font-size:14px;">${title}（TOP10）</h3><p class="muted" style="margin:0;font-size:12px;">まだ記録がありません。チャレンジして最初の記録を残そう！</p></div>`;
    }
    const rows = list.map((r, i) => `
      <div class="rank-list-row">
        <span class="rank-badge">${i + 1}位</span>
        <span class="rank-team">${r.name} <span class="muted">(${r.court}コート)</span></span>
        <b>${r.label}</b>
      </div>
    `).join("");
    return `<div class="card" style="margin-top:12px;"><h3 style="margin:0 0 8px;font-size:14px;">${title}（TOP10）</h3><div class="rank-list-grid">${rows}</div></div>`;
  }

  function render() {
    container.innerHTML = `
      <h2 class="section-heading">ミニゲームチャレンジ</h2>
      <div class="card" style="margin-bottom:12px;">
        <div class="toolbar" style="margin-bottom:8px;">
          <input id="gp-nick" type="text" placeholder="ニックネーム（例：こうき）" value="${playerName.replace(/"/g, "&quot;")}" style="background:var(--card-2);color:var(--text);border:1px solid var(--border);border-radius:8px;padding:7px 10px;font-size:13px;min-width:180px;">
          <select id="gp-court">
            <option value="A" ${courtSide === "A" ? "selected" : ""}>Aコート応援（赤）</option>
            <option value="B" ${courtSide === "B" ? "selected" : ""}>Bコート応援（緑）</option>
          </select>
        </div>
        <div class="toolbar" style="margin-bottom:0;">
          <button type="button" class="${activeGame === "tap" ? "primary-btn" : "ghost-btn"}" data-game="tap">① 10秒連打</button>
          <button type="button" class="${activeGame === "stop" ? "primary-btn" : "ghost-btn"}" data-game="stop">③ 7.77目押し</button>
          <button type="button" class="${activeGame === "flash" ? "primary-btn" : "ghost-btn"}" data-game="flash">④ フラッシュ記憶</button>
        </div>
      </div>
      <div id="gp-stage"></div>
    `;

    container.querySelector("#gp-nick")?.addEventListener("input", (e) => {
      playerName = e.target.value;
    });
    container.querySelector("#gp-court")?.addEventListener("change", (e) => {
      courtSide = e.target.value;
    });
    container.querySelectorAll("[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        clearAllTimers();
        activeGame = btn.dataset.game;
        render();
      });
    });

    if (activeGame === "tap") renderTapGame();
    if (activeGame === "stop") renderStopGame();
    if (activeGame === "flash") renderFlashGame();
  }

  // ① 内野キャッチ・連打チャレンジ（10秒）
  function renderTapGame() {
    const stage = container.querySelector("#gp-stage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 style="margin:0 0 6px;">① 内野キャッチ・連打チャレンジ（10秒）</h3>
        <p class="muted" style="margin:0 0 12px;font-size:12px;">黄色のボールは +1点、光るボーナス球は +2点、赤の爆弾は -2点！</p>
        <div style="display:flex;justify-content:center;gap:24px;margin-bottom:12px;font-weight:800;">
          <div>残り：<span id="tap-time">${tapTimeLeft.toFixed(1)}</span>秒</div>
          <div>スコア：<span id="tap-score">${tapCount}</span>点</div>
        </div>
        <div id="tap-arena" style="position:relative;height:210px;border-radius:12px;border:1px solid var(--border);background:var(--card-2);overflow:hidden;display:flex;align-items:center;justify-content:center;margin-bottom:12px;">
          <button id="tap-start" class="primary-btn" type="button" style="font-size:15px;padding:12px 24px;">スタート（10秒）</button>
        </div>
        <div id="tap-msg" class="muted" style="font-size:13px;min-height:20px;"></div>
      </div>
      ${rankingHtml("tap", "① 10秒連打")}
    `;

    const arena = stage.querySelector("#tap-arena");
    const startBtn = stage.querySelector("#tap-start");
    const timeEl = stage.querySelector("#tap-time");
    const scoreEl = stage.querySelector("#tap-score");
    const msgEl = stage.querySelector("#tap-msg");

    function spawnBall() {
      if (!tapRunning || !arena) return;
      const ball = document.createElement("button");
      const roll = Math.random();
      const type = roll < 0.18 ? "bomb" : (roll < 0.42 ? "bonus" : "normal");
      ball.type = "button";
      ball.textContent = type === "bomb" ? "💣" : (type === "bonus" ? "⭐" : "🏐");
      ball.style.cssText = `
        position:absolute;
        left:${8 + Math.random() * 76}%;
        top:${10 + Math.random() * 68}%;
        width:54px;height:54px;border-radius:999px;
        border:2px solid ${type === "bomb" ? "#ef4444" : (type === "bonus" ? "#fef08a" : "#fde047")};
        background:${type === "bomb" ? "#7f1d1d" : (type === "bonus" ? "#b45309" : "#1e293b")};
        color:#fff;font-size:24px;cursor:pointer;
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
      setTimeout(() => { if (ball.isConnected) ball.remove(); }, 1150);
    }

    startBtn?.addEventListener("click", () => {
      clearAllTimers();
      tapRunning = true;
      tapTimeLeft = 10.0;
      tapCount = 0;
      if (scoreEl) scoreEl.textContent = "0";
      if (msgEl) msgEl.textContent = "ボールをタップしまくれ！";
      arena.innerHTML = "";
      spawnBall();

      tapSpawnTimer = setInterval(spawnBall, 420);
      const startedAt = performance.now();
      tapTimer = setInterval(() => {
        const elapsed = (performance.now() - startedAt) / 1000;
        tapTimeLeft = Math.max(0, 10 - elapsed);
        if (timeEl) timeEl.textContent = tapTimeLeft.toFixed(1);
        if (tapTimeLeft <= 0) {
          clearAllTimers();
          recordScore("tap", `${tapCount}点`, tapCount, true);
          arena.innerHTML = `<button id="tap-retry" class="primary-btn" type="button" style="font-size:15px;padding:12px 24px;">もう一度チャレンジ</button>`;
          if (msgEl) msgEl.textContent = `終了！記録：${tapCount}点`;
          arena.querySelector("#tap-retry")?.addEventListener("click", () => renderTapGame());
          const rankHost = stage.querySelectorAll(".card")[1];
          if (rankHost) rankHost.outerHTML = rankingHtml("tap", "① 10秒連打");
        }
      }, 100);
    });
  }

  // ③ ピッタリ止める！内野カウント（目押し）
  function renderStopGame() {
    const stage = container.querySelector("#gp-stage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 style="margin:0 0 6px;">③ ピッタリ止める！内野カウント（目標 ${stopTarget.toFixed(2)}）</h3>
        <p class="muted" style="margin:0 0 12px;font-size:12px;">スタート後にストップを押して、${stopTarget.toFixed(2)} に近づけよう！</p>
        <div id="stop-num" style="font-size:44px;font-weight:900;margin:10px 0;color:#fde68a;">${stopCurrent.toFixed(2)}</div>
        <div class="toolbar" style="justify-content:center;">
          <button id="stop-start" class="primary-btn" type="button" style="padding:10px 22px;font-size:14px;">スタート</button>
          <button id="stop-btn" class="ghost-btn" type="button" style="padding:10px 22px;font-size:14px;" disabled>ストップ！</button>
        </div>
        <div id="stop-msg" class="muted" style="font-size:13px;margin-top:8px;"></div>
      </div>
      ${rankingHtml("stop", "③ 7.77目押し（誤差が小さい順）")}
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
      stopRunning = true;
      stopStart = performance.now();
      startBtn.disabled = true;
      stopBtn.disabled = false;
      if (msgEl) msgEl.textContent = "狙ってストップ！";
      stopRaf = requestAnimationFrame(tick);
    });

    stopBtn?.addEventListener("click", () => {
      if (!stopRunning) return;
      stopRunning = false;
      if (stopRaf) cancelAnimationFrame(stopRaf);
      startBtn.disabled = false;
      stopBtn.disabled = true;
      const diff = Math.abs(stopCurrent - stopTarget);
      if (msgEl) msgEl.textContent = `結果：${stopCurrent.toFixed(2)}（誤差 ±${diff.toFixed(2)}）`;
      recordScore("stop", `${stopCurrent.toFixed(2)} (±${diff.toFixed(2)})`, Number(diff.toFixed(3)), false);
      const rankHost = stage.querySelectorAll(".card")[1];
      if (rankHost) rankHost.outerHTML = rankingHtml("stop", "③ 7.77目押し（誤差が小さい順）");
    });
  }

  // ④ チーム名・県名フラッシュ記憶
  function renderFlashGame() {
    const stage = container.querySelector("#gp-stage");
    if (!stage) return;
    const teams = getTeamsFromConfig();

    stage.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 style="margin:0 0 6px;">④ チーム名・県名フラッシュ記憶（全5問）</h3>
        <p class="muted" style="margin:0 0 12px;font-size:12px;">一瞬だけ表示されるチームと県名を覚えて、あとから当てよう！</p>
        <div id="flash-box" style="min-height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;border-radius:12px;background:var(--card-2);border:1px solid var(--border);margin-bottom:12px;">
          <button id="flash-start" class="primary-btn" type="button" style="padding:10px 22px;font-size:14px;">チャレンジ開始</button>
        </div>
        <div id="flash-choices" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;"></div>
      </div>
      ${rankingHtml("flash", "④ フラッシュ記憶")}
    `;

    const box = stage.querySelector("#flash-box");
    const choicesEl = stage.querySelector("#flash-choices");

    function nextRound() {
      if (flashRound >= 5) {
        flashPhase = "done";
        recordScore("flash", `${flashScore}/5問`, flashScore, true);
        box.innerHTML = `
          <div style="font-size:20px;font-weight:900;">全5問クリア！スコア：${flashScore} / 5点</div>
          <button id="flash-retry" class="primary-btn" type="button">もう一度遊ぶ</button>
        `;
        choicesEl.innerHTML = "";
        box.querySelector("#flash-retry")?.addEventListener("click", () => startGame());
        const rankHost = stage.querySelectorAll(".card")[1];
        if (rankHost) rankHost.outerHTML = rankingHtml("flash", "④ フラッシュ記憶");
        return;
      }

      flashRound += 1;
      flashPhase = "showing";
      const pool = [...teams].sort(() => Math.random() - 0.5);
      flashTarget = pool[0];
      flashChoices = pool.slice(0, 4).sort(() => Math.random() - 0.5);
      choicesEl.innerHTML = "";

      box.innerHTML = `
        <div class="muted" style="font-size:12px;">第${flashRound}問 / 5問（覚えて！）</div>
        <div style="font-size:22px;font-weight:900;">${flashTarget.name}</div>
        <span class="pref-badge" data-pref="${flashTarget.pref || ""}">${flashTarget.pref || "出場チーム"}</span>
      `;

      flashTimer = setTimeout(() => {
        flashPhase = "choosing";
        box.innerHTML = `<div style="font-size:16px;font-weight:800;">さっき出たチームはどれ？</div>`;
        choicesEl.innerHTML = flashChoices.map((c) => `
          <button type="button" class="ghost-btn" data-team="${c.name.replace(/"/g, "&quot;")}" style="padding:10px;text-align:center;">
            ${c.name}<br><span class="muted" style="font-size:10px;">${c.pref || ""}</span>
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
              <div style="font-size:18px;font-weight:900;color:${ok ? "#4ade80" : "#fb7185"};">${ok ? "○ 正解！" : "× 残念！"}</div>
              <div style="font-size:13px;">正解：<b>${flashTarget.name}</b>（${flashTarget.pref || ""}）</div>
            `;
            choicesEl.innerHTML = "";
            flashTimer = setTimeout(nextRound, 1100);
          });
        });
      }, 1600);
    }

    function startGame() {
      clearAllTimers();
      flashRound = 0;
      flashScore = 0;
      nextRound();
    }

    box?.querySelector("#flash-start")?.addEventListener("click", startGame);
  }

  render();
}