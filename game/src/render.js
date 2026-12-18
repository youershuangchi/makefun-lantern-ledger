// Rendering: builds the table from engine state. Cards are real buttons, so
// mouse, touch and keyboard all play the same game.
import { SUITS, KEEPSAKES, cardById } from "./cards.js";
import { MAX_GLOW, KEEPER_GLOW } from "./engine.js";
import { intentAdvice } from "./rival.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const s of ["title", "draft", "table", "end"]) {
    $(`screen-${s}`).classList.toggle("hidden", s !== name);
  }
}

export function cardElement(id, { mini = false, disabled = false, onPlay = null } = {}) {
  const card = cardById(id);
  const suit = SUITS[card.suit];
  const el = document.createElement(mini ? "div" : "button");
  el.className = `card suit-${card.suit}${mini ? " mini" : ""}`;
  el.innerHTML =
    `<span class="cost">${card.cost}</span>` +
    `<div class="suit-glyph">${suit.glyph}</div>` +
    `<div class="card-name">${card.name}</div>` +
    `<div class="card-text">${card.text}</div>` +
    `<div class="card-value">${suit.label} &middot; ${card.value}</div>`;
  if (!mini) {
    el.disabled = disabled;
    el.title = disabled ? "Not enough candlelight" : `Play ${card.name} (${card.cost} candlelight)`;
    if (onPlay) el.addEventListener("click", onPlay);
  }
  return el;
}

export function renderDraft(onPick) {
  const row = $("draft-row");
  row.innerHTML = "";
  for (const k of KEEPSAKES) {
    const el = document.createElement("button");
    el.className = "keepsake";
    el.innerHTML = `<div class="glyph">${k.glyph}</div><h3>${k.name}</h3><p>${k.text}</p>`;
    el.addEventListener("click", () => onPick(k.id));
    row.appendChild(el);
  }
}

function glowBar(fillId, numId, shieldId, who, max) {
  $(fillId).style.width = `${Math.max(0, Math.min(100, (who.glow / max) * 100))}%`;
  $(numId).textContent = `${Math.max(0, who.glow)} / ${max}`;
  const chip = $(shieldId);
  chip.classList.toggle("hidden", who.shield <= 0);
  chip.textContent = `\u{1F6E1} ${who.shield} shield`;
}

export function renderTable(state, onPlay) {
  glowBar("keeper-glow-fill", "keeper-glow-num", "keeper-shield", state.keeper, KEEPER_GLOW);
  glowBar("player-glow-fill", "player-glow-num", "player-shield", state.player, MAX_GLOW);
  $("keeper-intent").textContent = state.intent
    ? `${state.intent.label}${state.intentHalved ? " (halved)" : ""} — ${intentAdvice(state.intent)}`
    : "";
  const keepsake = KEEPSAKES.find((k) => k.id === state.keepsake);
  $("keepsake-chip").textContent = keepsake ? `${keepsake.glyph} ${keepsake.name}` : "";
  $("turn-chip").textContent = `Turn ${state.turn} · Festival ${state.stats.festivals} · Pairs ${state.stats.pairs}`;
  $("log-line").textContent = state.log;

  const keeperHand = $("keeper-hand");
  keeperHand.innerHTML = "";
  for (let i = 0; i < state.keeper.hand; i++) {
    const back = document.createElement("div");
    back.className = "card-back";
    back.style.transform = `rotate(${(i - (state.keeper.hand - 1) / 2) * 4}deg)`;
    keeperHand.appendChild(back);
  }

  const played = $("played-row");
  played.innerHTML = "";
  for (const id of state.played) played.appendChild(cardElement(id, { mini: true }));

  const hand = $("player-hand");
  hand.innerHTML = "";
  state.hand.forEach((id, i) => {
    const card = cardById(id);
    const el = cardElement(id, {
      disabled: card.cost > state.candles || state.phase !== "player",
      onPlay: () => onPlay(i),
    });
    el.style.transform = `rotate(${(i - (state.hand.length - 1) / 2) * 2.2}deg)`;
    hand.appendChild(el);
  });

  const candles = $("candle-box");
  candles.innerHTML = "<span>Candlelight</span>";
  for (let i = 0; i < Math.max(state.maxCandles, state.candles); i++) {
    const c = document.createElement("span");
    c.className = `candle${i < state.candles ? "" : " spent"}`;
    candles.appendChild(c);
  }
  candles.insertAdjacentHTML("beforeend", `<span>${state.candles}</span>`);
  $("deck-chip").textContent = `Deck ${state.deck.length} · Discard ${state.discard.length}`;
  $("btn-end").disabled = state.phase !== "player";
}

export function showBanner(text, sticky = false) {
  const banner = $("combo-banner");
  banner.textContent = text;
  banner.classList.remove("hidden");
  banner.style.animation = "none";
  void banner.offsetWidth;
  banner.style.animation = "";
  clearTimeout(showBanner.timer);
  if (!sticky) {
    showBanner.timer = setTimeout(() => banner.classList.add("hidden"), 2100);
  }
}

export function floater(text, color, xPct, yPct) {
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  $("floaters").appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

export function shakeTable() {
  const table = $("screen-table");
  table.classList.remove("shake");
  void table.offsetWidth;
  table.classList.add("shake");
}

export function renderEnd(state) {
  const won = state.winner === "player";
  const screen = $("screen-end");
  screen.classList.toggle("lost", !won);
  $("end-lanterns").innerHTML = "<span></span>".repeat(7);
  $("end-eyebrow").textContent = won ? "The ledger closes in your favour" : "The ledger always collects";
  $("end-title").textContent = won ? "The street is lit. You win!" : "Your last lantern goes out";
  $("end-text").textContent = won
    ? "The Keeper bows, stamps the page paid, and hangs your lantern highest on the street."
    : "The Keeper writes your name in the margin and waits for tomorrow night. So should you.";
  $("end-stats").innerHTML =
    `<div><b>${state.turn}</b><span>turns</span></div>` +
    `<div><b>${state.stats.festivals}</b><span>festivals</span></div>` +
    `<div><b>${state.stats.pairs}</b><span>pairs</span></div>` +
    `<div><b>${state.stats.biggest}</b><span>biggest burn</span></div>` +
    `<div><b>${Math.max(0, state.player.glow)}</b><span>glow left</span></div>`;
}
