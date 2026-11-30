const sportsData = {
  Football: {
    leagues: ["All Football", "Premier League", "La Liga", "Champions League"],
    matches: [
      { id: "f1", type: "sport", league: "Premier League", homeCode: "CRP", homeName: "Crystal Palace", awayCode: "BIC", awayName: "Brighton", score: "1 - 0", minute: "34'", odds: [{ label: "CRP", val: 2.10 }, { label: "DRAW", val: 3.20 }, { label: "BIC", val: 2.80 }] },
      { id: "f2", type: "sport", league: "Premier League", homeCode: "CHL", homeName: "Chelsea", awayCode: "LIV", awayName: "Liverpool", score: "2 - 2", minute: "67'", odds: [{ label: "CHL", val: 2.40 }, { label: "DRAW", val: 3.10 }, { label: "LIV", val: 2.35 }] },
      { id: "f3", type: "sport", league: "La Liga", homeCode: "RMA", homeName: "Real Madrid", awayCode: "BAR", awayName: "Barcelona", score: "1 - 1", minute: "52'", odds: [{ label: "RMA", val: 2.05 }, { label: "DRAW", val: 3.30 }, { label: "BAR", val: 2.95 }] },
      { id: "f4", type: "sport", league: "Champions League", homeCode: "MCI", homeName: "Man City", awayCode: "INT", awayName: "Inter Milan", score: "3 - 1", minute: "78'", odds: [{ label: "MCI", val: 1.45 }, { label: "DRAW", val: 4.20 }, { label: "INT", val: 6.50 }] }
    ]
  },
  Cricket: {
    leagues: ["All Cricket", "International", "BPL"],
    matches: [
      { id: "c1", type: "sport", league: "International", homeCode: "BAN", homeName: "Bangladesh", awayCode: "IND", awayName: "India", score: "152/4 (17.2)", minute: "LIVE", odds: [{ label: "BAN", val: 2.25 }, { label: "IND", val: 1.65 }] },
      { id: "c2", type: "sport", league: "International", homeCode: "AUS", homeName: "Australia", awayCode: "PAK", awayName: "Pakistan", score: "188/6 (20.0)", minute: "BREAK", odds: [{ label: "AUS", val: 1.75 }, { label: "PAK", val: 2.10 }] },
      { id: "c3", type: "sport", league: "BPL", homeCode: "COM", homeName: "Comilla", awayCode: "RAN", awayName: "Rangpur", score: "94/2 (11.0)", minute: "LIVE", odds: [{ label: "COM", val: 1.85 }, { label: "RAN", val: 1.95 }] }
    ]
  },
  "Mini Games": {
    leagues: ["All Mini Games", "Dice Roll", "Coin Flip"],
    matches: [
      {
        id: "g1",
        type: "dice",
        league: "Dice Roll",
        homeCode: "1–3",
        homeName: "Low Roll",
        awayCode: "4–6",
        awayName: "High Roll",
        score: "🎲 1–6",
        minute: "INSTANT",
        odds: [
          { label: "LOW (1-3)", val: 1.90 },
          { label: "LUCKY 6", val: 5.00 },
          { label: "HIGH (4-6)", val: 1.90 }
        ]
      },
      {
        id: "g2",
        type: "coin",
        league: "Coin Flip",
        homeCode: "HEAD",
        homeName: "Heads",
        awayCode: "TAIL",
        awayName: "Tails",
        score: "🪙 H / T",
        minute: "INSTANT",
        odds: [
          { label: "HEADS", val: 1.95 },
          { label: "TAILS", val: 1.95 }
        ]
      }
    ]
  }
};

let activeSport = "Football";
let activeLeague = "All Football";
let balance = 500;
let slip = [];

function selectSport(sport) {
  activeSport = sport;
  activeLeague = sportsData[sport].leagues[0];
  renderSidebar();
  renderMatches();
}

function selectLeague(leagueName) {
  activeLeague = leagueName;
  renderSidebar();
  renderMatches();
}

function getLeagueCount(sport, leagueName) {
  const list = sportsData[sport].matches;
  if (leagueName.startsWith("All ")) return list.length;
  return list.filter((m) => m.league === leagueName).length;
}

function renderSidebar() {
  const container = document.getElementById("sport-list");
  container.innerHTML = Object.keys(sportsData)
    .map((sport) => {
      const isSportActive = sport === activeSport;
      const leaguesHtml = isSportActive
        ? `<div class="league-list">
            ${sportsData[sport].leagues
              .map((lg) => {
                const count = getLeagueCount(sport, lg);
                return `
                  <div class="league-item ${lg === activeLeague ? "active" : ""}" onclick="selectLeague('${lg}')">
                    <span>${lg}</span>
                    <span class="badge-count">${count}</span>
                  </div>`;
              })
              .join("")}
          </div>`
        : "";

      return `
        <div class="sport-group">
          <button class="sport-btn ${isSportActive ? "active" : ""}" onclick="selectSport('${sport}')">
            <span>${sport}</span>
            <span>›</span>
          </button>
          ${leaguesHtml}
        </div>`;
    })
    .join("");
}

function renderMatches() {
  const grid = document.getElementById("matches-grid");
  const allMatches = sportsData[activeSport].matches;
  const filtered = allMatches.filter((m) => activeLeague.startsWith("All ") || m.league === activeLeague);

  document.getElementById("active-title").textContent = `${activeSport} — ${activeLeague}`;
  document.getElementById("match-count").textContent =
    activeSport === "Mini Games" ? `● ${filtered.length} Instant Games` : `● ${filtered.length} Live Matches`;

  grid.innerHTML = filtered
    .map((m) => {
      const colClass = m.odds.length === 2 ? "odds-row two-col" : "odds-row";
      const oddsButtons = m.odds
        .map((odd, idx) => {
          const key = `${m.id}-${idx}`;
          const isSelected = slip.some((item) => item.key === key);
          return `
            <button class="odd-btn ${isSelected ? "selected" : ""}" onclick="togglePick('${m.id}', '${key}', '${odd.label}', ${odd.val})">
              <span class="odd-val">${odd.val.toFixed(2)}</span>
              <span class="odd-lbl">${odd.label}</span>
            </button>`;
        })
        .join("");

      const marketText = m.type === "sport" ? "Match Winner" : "Quick Game";

      return `
        <div class="match-card">
          <div class="teams-row">
            <div class="team-box">
              <span class="team-code">${m.homeCode}</span>
              <span class="team-sub">${m.homeName}</span>
            </div>
            <div class="score-center">
              <span class="live-score">${m.score}</span>
              <span class="live-tag">● ${m.minute}</span>
            </div>
            <div class="team-box">
              <span class="team-code">${m.awayCode}</span>
              <span class="team-sub">${m.awayName}</span>
            </div>
          </div>

          <div class="market-line">
            <span>${marketText}</span>
            <span>${m.league}</span>
          </div>

          <div class="${colClass}">
            ${oddsButtons}
          </div>
        </div>`;
    })
    .join("");
}

function findMatchById(id) {
  for (const sport of Object.values(sportsData)) {
    const found = sport.matches.find((m) => m.id === id);
    if (found) return found;
  }
  return null;
}

function togglePick(matchId, key, pickLabel, oddVal) {
  const existingIndex = slip.findIndex((item) => item.key === key);
  if (existingIndex > -1) {
    slip.splice(existingIndex, 1);
  } else {
    slip = slip.filter((item) => item.matchId !== matchId);
    const match = findMatchById(matchId);
    slip.push({
      key,
      matchId,
      matchType: match.type,
      matchTitle: `${match.homeName} vs ${match.awayName}`,
      pickLabel,
      oddVal
    });
  }

  renderMatches();
  renderSlip();
}

function removeSlipItem(key) {
  slip = slip.filter((item) => item.key !== key);
  renderMatches();
  renderSlip();
}

function clearSlip() {
  slip = [];
  renderMatches();
  renderSlip();
}

function renderSlip() {
  const container = document.getElementById("slip-items");
  const stakeInput = parseFloat(document.getElementById("stake-input").value) || 0;
  const totalStake = slip.length * stakeInput;
  const totalReturn = slip.reduce((sum, item) => sum + stakeInput * item.oddVal, 0);

  document.getElementById("total-stake").textContent = `${totalStake.toFixed(0)} ৳`;
  document.getElementById("total-return").textContent = `${totalReturn.toFixed(2)} ৳`;

  if (!slip.length) {
    container.innerHTML = `<div class="empty-slip">কোনো ম্যাচ বা গেম সিলেক্ট করা হয়নি। অডস বাটনে চাপ দিন।</div>`;
    return;
  }

  container.innerHTML = slip
    .map(
      (item) => `
      <div class="slip-card">
        <button class="remove-x" onclick="removeSlipItem('${item.key}')">✕</button>
        <div class="slip-match">${item.matchTitle}</div>
        <div class="slip-pick">${item.pickLabel} @ ${item.oddVal.toFixed(2)}</div>
      </div>`
    )
    .join("");
}

function evaluateGamePick(item, stake) {
  if (item.matchType === "dice") {
    const roll = Math.floor(Math.random() * 6) + 1;
    let won = false;
    if (item.pickLabel.includes("LOW") && roll <= 3) won = true;
    if (item.pickLabel.includes("HIGH") && roll >= 4) won = true;
    if (item.pickLabel.includes("LUCKY 6") && roll === 6) won = true;
    const payout = won ? stake * item.oddVal : 0;
    return {
      summary: `Dice Roll: ${roll} → ${won ? `WIN (+${payout.toFixed(2)} ৳)` : "LOSE"}`,
      payout
    };
  }

  if (item.matchType === "coin") {
    const flip = Math.random() < 0.5 ? "HEADS" : "TAILS";
    const won = item.pickLabel === flip;
    const payout = won ? stake * item.oddVal : 0;
    return {
      summary: `Coin Flip: ${flip} → ${won ? `WIN (+${payout.toFixed(2)} ৳)` : "LOSE"}`,
      payout
    };
  }

  return {
    summary: `${item.matchTitle} (${item.pickLabel}) — Demo Slip Placed`,
    payout: 0
  };
}

function placeDemoSlip() {
  if (!slip.length) {
    alert("আগে অন্তত একটি ম্যাচ বা গেম সিলেক্ট করুন।");
    return;
  }

  const stakeInput = parseFloat(document.getElementById("stake-input").value) || 0;
  const totalStake = slip.length * stakeInput;

  if (stakeInput < 10) {
    alert("সর্বনিম্ন ১০ ৳ স্টেক দিতে হবে।");
    return;
  }

  if (totalStake > balance) {
    alert("আপনার ব্যালেন্স পর্যাপ্ত নয়!");
    return;
  }

  balance -= totalStake;
  let totalWon = 0;
  const notes = [];

  slip.forEach((item) => {
    const res = evaluateGamePick(item, stakeInput);
    totalWon += res.payout;
    notes.push(res.summary);
  });

  balance += totalWon;
  document.getElementById("user-balance").textContent = balance.toFixed(2);

  const banner = document.getElementById("game-result-banner");
  banner.style.display = "block";
  banner.textContent = `ফলাফল: ${notes.join(" | ")} | নতুন ব্যালেন্স: ${balance.toFixed(2)} ৳`;

  clearSlip();
}

// Initial Render
renderSidebar();
renderMatches();
renderSlip();
