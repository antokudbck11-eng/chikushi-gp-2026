export function mountReactionGame(container, supabaseClient) {
  let state = "idle"; // idle | waiting | ready | result
  let startTime = 0;
  let timerId = null;
  let lastMs = null;

  container.innerHTML = `
    <div class="game-box">
      <h2>反射速度チャレンジ</h2>
      <p class="muted">画面が緑になったらすぐタップ！TOP10に入賞した方のみ名前を登録できます。</p>
      <button id="pad" class="pad idle" type="button">タップしてスタート</button>
      <div id="game-msg" class="game-msg"></div>
      <div id="name-entry" class="name-entry hidden">
        <input id="player-name" type="text" maxlength="20" placeholder="ニックネーム（例：ソウタ）">
        <button id="save-score" type="button">TOP10に登録</button>
      </div>
      <h3>本日のTOP10ランキング</h3>
      <ol id="leaderboard"></ol>
    </div>
  `;

  const pad = container.querySelector("#pad");
  const msg = container.querySelector("#game-msg");
  const entry = container.querySelector("#name-entry");
  const nameInput = container.querySelector("#player-name");
  const saveBtn = container.querySelector("#save-score");
  const board = container.querySelector("#leaderboard");

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  async function refreshBoard() {
    if (!supabaseClient) {
      board.innerHTML = "<li>Supabase未接続のためローカル表示のみです</li>";
      return;
    }
    const { data } = await supabaseClient
      .from("reaction_scores")
      .select("player_name, reaction_ms")
      .order("reaction_ms", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(10);
    board.innerHTML = (data && data.length)
      ? data.map((r, i) => `<li><strong>#${i + 1}</strong> ${esc(r.player_name)} — <b>${r.reaction_ms} ms</b></li>`).join("")
      : "<li>まだ記録がありません</li>";
  }

  async function isTop10(ms) {
    if (!supabaseClient) return true;
    const { data } = await supabaseClient
      .from("reaction_scores")
      .select("reaction_ms")
      .order("reaction_ms", { ascending: true })
      .limit(10);
    if (!data || data.length < 10) return true;
    return ms < data[data.length - 1].reaction_ms;
  }

  pad.addEventListener("click", () => {
    if (state === "idle" || state === "result") {
      entry.classList.add("hidden");
      state = "waiting";
      pad.className = "pad wait";
      pad.textContent = "待て…緑になったらタップ！";
      msg.textContent = "";
      timerId = setTimeout(() => {
        state = "ready";
        pad.className = "pad go";
        pad.textContent = "今だ！！タップ！";
        startTime = performance.now();
      }, 1000 + Math.random() * 2500);
    } else if (state === "waiting") {
      clearTimeout(timerId);
      state = "idle";
      pad.className = "pad idle";
      pad.textContent = "お手つき！もう一度タップ";
      msg.textContent = "緑になる前にタップしました。";
    } else if (state === "ready") {
      lastMs = Math.round(performance.now() - startTime);
      state = "result";
      pad.className = "pad idle";
      pad.textContent = `${lastMs} ms（もう一度挑戦）`;
      isTop10(lastMs).then((ok) => {
        if (ok) {
          msg.textContent = "TOP10圏内！名前を入力して登録してください。";
          entry.classList.remove("hidden");
        } else {
          msg.textContent = "惜しい！現在の10位ラインに届きませんでした。";
        }
      });
    }
  });

  saveBtn.addEventListener("click", async () => {
    const name = nameInput.value.trim();
    if (!name || lastMs == null || !supabaseClient) return;
    const { data, error } = await supabaseClient.rpc("submit_top10_score", {
      p_name: name,
      p_ms: lastMs
    });
    if (!error && data && data[0] && data[0].qualified) {
      entry.classList.add("hidden");
      nameInput.value = "";
      msg.textContent = `${data[0].rank}位にランクインしました！`;
      await refreshBoard();
    } else {
      msg.textContent = "登録できませんでした（枠が埋まったか入力条件外です）。";
    }
  });

  if (supabaseClient) {
    supabaseClient
      .channel("scores-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "reaction_scores" }, refreshBoard)
      .subscribe();
  }
  refreshBoard();
}