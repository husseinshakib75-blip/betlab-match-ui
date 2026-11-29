const sportsData = {
  Football: {
    leagues: [
      { name: "All Football", count: 8 },
      { name: "Premier League", count: 4 },
      { name: "La Liga", count: 2 },
      { name: "Champions League", count: 2 }
    ],
    matches: [
      { id: "m1", league: "Premier League", mode: "LIVE", homeCode: "CRP", homeName: "Crystal Palace", awayCode: "BIC", awayName: "Brighton", time: "Live Now", odd1: "+220", odd2: "+125" },
      { id: "m2", league: "Premier League", mode: "LIVE", homeCode: "BRN", homeName: "Burnley", awayCode: "TOH", awayName: "Tottenham", time: "Live Now", odd1: "+110", odd2: "-125" },
      { id: "m3", league: "Premier League", mode: "LIVE", homeCode: "CHL", homeName: "Chelsea", awayCode: "LIV", awayName: "Liverpool", time: "Live Now", odd1: "+225", odd2: "+105" },
      { id: "m4", league: "La Liga", mode: "LIVE", homeCode: "GIR", homeName: "Girona", awayCode: "ATM", awayName: "Atletico", time: "Live Now", odd1: "-143", odd2: "+100" },
      { id: "m5", league: "Premier League", mode: "LIVE", homeCode: "OSA", homeName: "Osasuna", awayCode: "CRP", awayName: "Crystal Palace", time: "Live Now", odd1: "-110", odd2: "-222" },
      { id: "m6", league: "Champions League", mode: "LIVE", homeCode: "TOH", homeName: "Tottenham", awayCode: "ARS", awayName: "Arsenal", time: "Live Now", odd1: "-120", odd2: "+105" },
      { id: "m7", league: "La Liga", mode: "UPCOMING", homeCode: "RMA", homeName: "Real Madrid", awayCode: "BAR", awayName: "Barcelona", time: "Today 20:00", odd1: "+115", odd2: "+180" },
      { id: "m8", league: "Champions League", mode: "UPCOMING", homeCode: "MCI", homeName: "Man City", awayCode: "INT", awayName: "Inter Milan", time: "Tomorrow 01:00", odd1: "-150", odd2: "+240" }
    ]
  },
  Cricket: {
    leagues: [
      { name: "All Cricket", count: 2 },
      { name: "International", count: 2 }
    ],
    matches: [
      { id: "c1", league: "International", mode: "LIVE", homeCode: "BAN", homeName: "Bangladesh", awayCode: "IND", awayName: "India", time: "Live Now", odd1: "+140", odd2: "-160" },
      { id: "c2", league: "International", mode: "UPCOMING", homeCode: "AUS", homeName: "Australia", awayCode: "PAK", awayName: "Pakistan", time: "Tomorrow 14:30", odd1: "-190", odd2: "+155" }
    ]
  },
  Basketball: {
    leagues: [
      { name: "All Basketball", count: 2 },
      { name: "NBA", count: 2 }
    ],
    matches: [
      { id: "b1", league: "NBA", mode: "LIVE", homeCode: "LAL", homeName: "Lakers", awayCode: "CHI", awayName: "Bulls", time: "Live Now", odd1: "-130", odd2: "+110" },
      { id: "b2", league: "NBA", mode: "UPCOMING", homeCode: "BOS", homeName: "Celtics", awayCode: "MIA", awayName: "Heat", time: "Today 23:30", odd1: "-175", odd2: "+140" }
    ]
  }
};

let activeSport = "Football";
let activeLeague = "All Football";
let activeMode = "LIVE";
let slip = [];

function setMode(mode) {
  activeMode = mode;
  document.getElementById("tab-live").classList.toggle("active", mode === "LIVE");
  document.getElementById("tab-upcoming").classList.toggle("active", mode === "UPCOMING");
  renderMatches();
}

function selectSport(sport) {
  activeSport = sport;
  activeLeague = sportsData[sport].leagues[0].name;
  renderSidebar();
  renderMatches();
}

function selectLeague(leagueName) {
  activeLeague = leagueName;
  renderSidebar();
  renderMatches();
}

function renderSidebar() {
  const container = document.getElementById("sport-list");
  container.innerHTML = Object.keys(sportsData)
    .map((sport) => {
      const isSportActive = sport === activeSport;
      const leaguesHtml = isSportActive
        ? `<div class="league-list">
            ${sportsData[sport].leagues
              .map(
                (lg) => `
                <div class="league-item ${lg.name === activeLeague ? "active" : ""}" onclick="selectLeague('${lg.name}')">
                  <span>${lg.name}</span>
                  <span class="badge-count">${lg.count}</span>
                </div>`
              )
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

  const filtered = allMatches.filter((m) => {
    const modeOk = m.mode === activeMode;
    const leagueOk = activeLeague.startsWith("All ") || m.league === activeLeague;
    return modeOk && leagueOk;
  });

  document.getElementById("active-title").textContent = `${activeSport} — ${activeLeague} (${activeMode})`;
  document.getElementById("match-count").textContent = `${filtered.length} matches`;

  if (!filtered.length) {
    grid.innerHTML = `<p style="color:#64748b;font-size:13px;">No ${activeMode.toLowerCase()} matches in this filter.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map((m) => {
      const pick1Key = `${m.id}-1`;
      const pick2Key = `${m.id}-2`;
      const isPick1 = slip.some((item) => item.key === pick1Key);
      const isPick2 = slip.some((item) => item.key === pick2Key);

      return `
        <div class="match-card">
          <div class="teams-row">
            <div class="team-box">
              <span class="team-code">${m.homeCode}</span>
              <span class="team-sub">${m.homeName}</span>
            </div>
            <span class="live-tag">● ${m.time}</span>
            <div class="team-box">
              <span class="team-code">${m.awayCode}</span>
              <span class="team-sub">${m.awayName}</span>
            </div>
          </div>

          <div class="market-line">
            <span>Full Time Result</span>
            <span class="link-txt">Markets</span>
          </div>

          <div class="odds-row">
            <button class="odd-btn ${isPick1 ? "selected" : ""}" onclick="togglePick('${m.id}', '${pick1Key}', '${m.homeCode}', '${m.odd1}')">
              <span class="odd-val">${m.odd1}</span>
              <span class="odd-lbl">${m.homeCode}</span>
            </button>
            <button class="odd-btn ${isPick2 ? "selected" : ""}" onclick="togglePick('${m.id}', '${pick2Key}', '${m.awayCode}', '${m.odd2}')">
              <span class="odd-val">${m.odd2}</span>
              <span class="odd-lbl">${m.awayCode}</span>
            </button>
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
    // Remove previous pick from the same match so one match = one pick
    slip = slip.filter((item) => item.matchId !== matchId);
    const match = findMatchById(matchId);
    slip.push({
      key,
      matchId,
      matchTitle: `${match.homeName} vs ${match.awayName}`,
      market: "Full Time Result",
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

function placeDemoSlip() {
  if (!slip.length) {
    alert("আগে অন্তত একটি ম্যাচ/অডস সিলেক্ট করুন।");
    return;
  }
  alert(`Demo Slip Ready! Total Singles: ${slip.length}`);
}

function renderSlip() {
  const container = document.getElementById("slip-items");
  document.getElementById("slip-count").textContent = slip.length;

  if (!slip.length) {
    container.innerHTML = `<div class="empty-slip">কোনো অডস সিলেক্ট করা হয়নি। ম্যাচ কার্ডের অডস বাটনে ক্লিক করুন।</div>`;
    return;
  }

  container.innerHTML = slip
    .map(
      (item) => `
      <div class="slip-card">
        <button class="remove-x" onclick="removeSlipItem('${item.key}')">✕</button>
        <div class="slip-match">${item.matchTitle}</div>
        <div class="slip-market">${item.market}</div>
        <div class="slip-pick">${item.pickLabel} (${item.oddVal})</div>
      </div>`
    )
    .join("");
}

// Initial Render
renderSidebar();
renderMatches();
renderSlip();
