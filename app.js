const STORAGE_KEY = "big_view_arcade_v1";

let state = loadState();
let currentGame = "dice";
let pickedChoice = null;
let stakeAmount = 20;

const games = {
  dice: {
    title: "🎲 Dice Roll",
    rateText: "Low/High: 1.90x • Lucky 6: 5.00x",
    options: [
      { id: "low", label: "Low (1–3)", mult: 1.9 },
      { id: "high", label: "High (4–6)", mult: 1.9 },
      { id: "six", label: "Lucky 6", mult: 5.0 }
    ]
  },
  coin: {
    title: "🪙 Coin Flip",
    rateText: "Win Return: 1.95x",
    options: [
      { id: "HEADS", label: "Heads", mult: 1.95 },
      { id: "TAILS", label: "Tails", mult: 1.95 }
    ]
  },
  number: {
    title: "🎯 Lucky Number (1–5)",
    rateText: "Exact Match: 4.50x",
    options: [
      { id: "1", label: "Number 1", mult: 4.5 },
      { id: "2", label: "Number 2", mult: 4.5 },
      { id: "3", label: "Number 3", mult: 4.5 },
      { id: "4", label: "Number 4", mult: 4.5 },
      { id: "5", label: "Number 5", mult: 4.5 }
    ]
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    // Fallback to default state
  }
  return {
    balance: 500,
    topUps: 1,
    rounds: 0,
    wins: 0,
    history: [
      {
        title: "Welcome Bonus (Virtual Points)",
        time: nowTime(),
        delta: "+500.00 Pts",
        kind: "info"
      }
    ]
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Ignore storage write issues
  }
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function refreshStats() {
  document.getElementById("balance-display").textContent = `${state.balance.toFixed(2)} Points`;
  document.getElementById("stat-topups").textContent = state.topUps;
  document.getElementById("stat-rounds").textContent = state.rounds;
  document.getElementById("stat-wins").textContent = state.wins;
}

function topUpDemoPoints(pts) {
  state.balance += pts;
  state.topUps += 1;
  pushLog("Virtual Top-Up Added", `+${pts.toFixed(2)} Pts`, "info");
  saveState();
  refreshStats();
  setMessage(`+${pts} Virtual Points যোগ হয়েছে!`, "info-msg");
}

function resetWallet() {
  state = {
    balance: 500,
    topUps: 1,
    rounds: 0,
    wins: 0,
    history: [
      {
        title: "Wallet Reset to 500 Points",
        time: nowTime(),
        delta: "500.00 Pts",
        kind: "info"
      }
    ]
  };
  saveState();
  refreshStats();
  renderHistory();
  setMessage("ওয়ালেট রিসেট করে 500.00 Points করা হয়েছে।", "info-msg");
}

function switchGame(gameKey) {
  currentGame = gameKey;
  pickedChoice = games[gameKey].options[0].id;

  document.getElementById("tab-dice").classList.toggle("active", gameKey === "dice");
  document.getElementById("tab-coin").classList.toggle("active", gameKey === "coin");
  document.getElementById("tab-number").classList.toggle("active", gameKey === "number");

  renderBoard();
}

function chooseOption(id) {
  pickedChoice = id;
  renderBoard();
}

function changeStake(val) {
  const num = parseFloat(val);
  if (!isNaN(num) && num >= 5) {
    stakeAmount = num;
  }
  renderBoard();
}

function setMessage(text, cls) {
  const el = document.getElementById("stage-message");
  if (!el) return;
  el.textContent = text;
  el.className = `stage-message ${cls}`;
}

function animateToken() {
  const token = document.getElementById("game-token");
  if (!token) return;
  token.classList.remove("pop-spin");
  void token.offsetWidth;
  token.classList.add("pop-spin");
}

function renderBoard() {
  const g = games[currentGame];
  const board = document.getElementById("game-board");

  if (!pickedChoice) {
    pickedChoice = g.options[0].id;
  }

  let tokenHtml = "";
  if (currentGame === "dice") {
    tokenHtml = `<div id="game-token" class="big-cube">🎲</div>`;
  } else if (currentGame === "coin") {
    tokenHtml = `<div id="game-token" class="big-coin">H / T</div>`;
  } else {
    tokenHtml = `<div id="game-token" class="big-cube">?</div>`;
  }

  const optionsHtml = g.options
    .map(
      (opt) => `
      <button class="option-card ${pickedChoice === opt.id ? "selected" : ""}" onclick="chooseOption('${opt.id}')">
        <span>${opt.label}</span>
        <small>${opt.mult.toFixed(2)}x</small>
      </button>`
    )
    .join("");

  const chips = [10, 20, 50, 100]
    .map(
      (amt) => `
      <button class="chip-btn ${stakeAmount === amt ? "active" : ""}" onclick="changeStake(${amt})">${amt} Pts</button>`
    )
    .join("");

  const activeOpt = g.options.find((o) => o.id === pickedChoice) || g.options[0];
  const expected = (stakeAmount * activeOpt.mult).toFixed(2);

  board.innerHTML = `
    <div class="board-top">
      <h2>${g.title}</h2>
      <span class="rate-badge">${g.rateText}</span>
    </div>

    <div class="stage-display">
      ${tokenHtml}
      <div id="stage-message" class="stage-message">অপশন সিলেক্ট করে Play চাপুন • সম্ভাব্য রিটার্ন: ${expected} Pts</div>
    </div>

    <div class="options-grid">
      ${optionsHtml}
    </div>

    <div class="action-panel">
      <div class="stake-group">
        ${chips}
        <input type="number" class="amount-input" min="5" value="${stakeAmount}" onchange="changeStake(this.value)" />
      </div>
      <button class="btn-play-big" onclick="startPlay()">▶ Play (${stakeAmount} Pts)</button>
    </div>
  `;
}

function startPlay() {
  const g = games[currentGame];
  const opt = g.options.find((o) => o.id === pickedChoice);
  if (!opt) return;

  if (stakeAmount < 5) {
    setMessage("সর্বনিম্ন 5 Points দিন।", "lose-msg");
    return;
  }

  if (stakeAmount > state.balance) {
    setMessage("পয়েন্ট কম আছে! উপরে '+ 500 Points' চাপুন।", "lose-msg");
    return;
  }

  state.balance -= stakeAmount;
  state.rounds += 1;
  animateToken();

  let resultText = "";
  let isWin = false;
  const token = document.getElementById("game-token");

  if (currentGame === "dice") {
    const roll = Math.floor(Math.random() * 6) + 1;
    resultText = `Dice: ${roll}`;
    if (token) token.textContent = roll;
    if (opt.id === "low" && roll <= 3) isWin = true;
    if (opt.id === "high" && roll >= 4) isWin = true;
    if (opt.id === "six" && roll === 6) isWin = true;
  } else if (currentGame === "coin") {
    const flip = Math.random() < 0.5 ? "HEADS" : "TAILS";
    resultText = `Coin: ${flip}`;
    if (token) token.textContent = flip === "HEADS" ? "H" : "T";
    isWin = opt.id === flip;
  } else if (currentGame === "number") {
    const pick = Math.floor(Math.random() * 5) + 1;
    resultText = `Number: ${pick}`;
    if (token) token.textContent = pick;
    isWin = String(pick) === opt.id;
  }

  if (isWin) {
    const winPts = stakeAmount * opt.mult;
    state.balance += winPts;
    state.wins += 1;
    pushLog(`${g.title} • ${opt.label} (${resultText})`, `+${winPts.toFixed(2)} Pts`, "win");
    setMessage(`${resultText} — দারুণ! আপনি জিতেছেন (+${winPts.toFixed(2)} Pts)`, "win-msg");
  } else {
    pushLog(`${g.title} • ${opt.label} (${resultText})`, `-${stakeAmount.toFixed(2)} Pts`, "lose");
    setMessage(`${resultText} — এবার হয়নি (-${stakeAmount.toFixed(2)} Pts)`, "lose-msg");
  }

  saveState();
  refreshStats();
}

function pushLog(title, delta, kind) {
  state.history.unshift({ title, time: nowTime(), delta, kind });
  if (state.history.length > 15) state.history.pop();
  renderHistory();
}

function clearHistory() {
  state.history = [];
  saveState();
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById("history-list");
  if (!state.history.length) {
    list.innerHTML = `<li class="log-empty">এখনো কোনো অ্যাক্টিভিটি নেই।</li>`;
    return;
  }

  list.innerHTML = state.history
    .map((item) => {
      let cls = "info-msg";
      if (item.kind === "win") cls = "win-msg";
      if (item.kind === "lose") cls = "lose-msg";

      return `
        <li class="log-row">
          <div>
            <strong>${item.title}</strong>
            <span class="log-time">${item.time}</span>
          </div>
          <strong class="${cls}">${item.delta}</strong>
        </li>`;
    })
    .join("");
}

refreshStats();
renderBoard();
renderHistory();
