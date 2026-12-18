// Game flow: title -> keepsake draft -> duel -> win/loss screen.
// Screenshot states (?shot=title|table|win|loss&seed=n) render fixed,
// seeded boards through the same code paths a player uses.
import { newMatch, playCard, resolveKeeperTurn, startPlayerTurn } from "./engine.js";
import { chooseIntent } from "./rival.js";
import { renderDraft, renderTable, renderEnd, showScreen, showBanner, floater, shakeTable } from "./render.js";
import { sfx, toggleMute } from "./audio.js";

let state = null;
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 1e9);

function refresh() {
  renderTable(state, onPlayCard);
}

function narrate(events) {
  for (const e of events) {
    if (e.banner) showBanner(e.banner);
    if (e.text) state.log = e.text;
    if (e.kind === "burn" || e.kind === "pair" || e.kind === "festival") {
      if (e.amount) floater(`-${e.amount}`, "#ffb84d", 58, 16);
    }
    if (e.kind === "mend" && e.amount) floater(`+${e.amount}`, "#7bc950", 30, 68);
    if (e.kind === "shield" && e.amount) floater(`+${e.amount} shield`, "#6fb7ff", 36, 68);
  }
}

function onPlayCard(index) {
  const events = playCard(state, index);
  if (!events.length) return;
  sfx.play();
  if (events.some((e) => e.kind === "festival")) sfx.festival();
  else if (events.some((e) => e.kind === "pair")) sfx.pair();
  else if (events.some((e) => e.kind === "shield")) sfx.shield();
  narrate(events);
  refresh();
  if (state.winner) setTimeout(finishMatch, 900);
}

function onEndTurn() {
  if (!state || state.phase !== "player") return;
  state.phase = "keeper";
  refresh();
  setTimeout(() => {
    const events = resolveKeeperTurn(state);
    if (events.some((e) => e.kind === "keeper-strike" && e.amount > 0)) {
      sfx.hurt();
      shakeTable();
      const hit = events.find((e) => e.kind === "keeper-strike");
      floater(`-${hit.amount}`, "#ff5d73", 30, 68);
    }
    narrate(events);
    if (state.winner) { refresh(); setTimeout(finishMatch, 900); return; }
    startPlayerTurn(state);
    state.intent = chooseIntent(state);
    refresh();
  }, 650);
}

function finishMatch() {
  renderEnd(state);
  showScreen("end");
  if (state.winner === "player") sfx.win(); else sfx.lose();
}

function startMatch(keepsakeId) {
  state = newMatch(seed, keepsakeId);
  state.intent = chooseIntent(state);
  showScreen("table");
  refresh();
}

// A rich mid-duel board for the cover screenshot: three suits already lit,
// a Festival banner up, both glow bars part-spent, intent telegraphed.
function shotTable() {
  state = newMatch(7, "brass");
  state.turn = 4;
  state.player.glow = 21;
  state.player.shield = 6;
  state.keeper.glow = 38;
  state.keeper.shield = 4;
  state.keeper.hand = 5;
  state.maxCandles = 4;
  state.candles = 2;
  state.hand = ["dragon", "canal", "tea", "echo", "spark"];
  state.played = ["firecracker", "splash", "bamboo"];
  state.stats = { played: 11, pairs: 2, festivals: 1, biggest: 9 };
  state.intent = { kind: "strike", amount: 17, label: "Next: strikes for 17" };
  state.log = "Festival! Three suits lit. The Keeper is about to strike for 17: shield, mend, or finish it.";
  showScreen("table");
  refresh();
  showBanner("Festival! Three suits lit: 4 burn, draw 1", true);
}

function shotEnd(winner) {
  state = newMatch(7, "brass");
  state.turn = 8;
  state.winner = winner;
  state.phase = "end";
  state.player.glow = winner === "player" ? 13 : 0;
  state.keeper.glow = winner === "player" ? 0 : 9;
  state.stats = { played: 24, pairs: 5, festivals: 3, biggest: 12 };
  renderEnd(state);
  showScreen("end");
}

document.getElementById("btn-start").addEventListener("click", () => {
  showScreen("draft");
  renderDraft(startMatch);
});
document.getElementById("btn-end").addEventListener("click", onEndTurn);
document.getElementById("btn-again").addEventListener("click", () => showScreen("title"));
document.addEventListener("keydown", (e) => {
  if (e.key === "m" || e.key === "M") { toggleMute(); return; }
  if (!state || document.getElementById("screen-table").classList.contains("hidden")) return;
  if (e.key === " ") { e.preventDefault(); onEndTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= state.hand.length) onPlayCard(n - 1);
});

const shot = params.get("shot");
if (shot === "table") shotTable();
else if (shot === "win") shotEnd("player");
else if (shot === "loss") shotEnd("keeper");
else showScreen("title");
