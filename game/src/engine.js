// Match engine: pure state and rules, no DOM. The renderer reads this state,
// the rival module decides the Keeper's telegraphed intent.
import { buildDeck, cardById } from "./cards.js";

export const MAX_GLOW = 26;
export const KEEPER_GLOW = 92;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newMatch(seed, keepsakeId) {
  const rng = makeRng(seed);
  const state = {
    rng, keepsake: keepsakeId, turn: 0, phase: "player",
    player: { glow: MAX_GLOW, shield: 0 },
    keeper: { glow: KEEPER_GLOW, shield: 0, hand: 5 },
    deck: shuffle(buildDeck(), rng), discard: [], hand: [], played: [],
    candles: 0, maxCandles: 3, bonusNextCandle: 0, intent: null,
    intentHalved: false, log: "", stats: { played: 0, pairs: 0, festivals: 0, biggest: 0 },
    winner: null,
  };
  startPlayerTurn(state);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
      if (state.deck.length === 0) return;
    }
    state.hand.push(state.deck.pop());
  }
}

export function startPlayerTurn(state) {
  state.turn += 1;
  state.phase = "player";
  state.played = [];
  state.intentHalved = false;
  // Shields are paper and canal water: half of each side's shield fades
  // every turn, so banking forever never works.
  state.player.shield = Math.floor(state.player.shield / 2);
  state.keeper.shield = Math.floor(state.keeper.shield / 2);
  state.maxCandles = Math.min(3 + Math.floor((state.turn - 1) / 2), 6);
  state.candles = state.maxCandles + state.bonusNextCandle;
  state.bonusNextCandle = 0;
  if (state.turn === 1 && state.keepsake === "abacus") state.candles += 1;
  if (state.keepsake === "umbrella") state.player.shield += 3;
  state.discard.push(...state.hand);
  state.hand = [];
  drawCards(state, state.keepsake === "abacus" ? 6 : 5);
  state.log = state.turn === 1
    ? "The Keeper opens the ledger. Your move, runner."
    : `Turn ${state.turn}. The ledger turns a page.`;
}

function hurt(state, who, amount) {
  const target = state[who];
  const soaked = Math.min(target.shield, amount);
  target.shield -= soaked;
  target.glow -= amount - soaked;
  return amount - soaked;
}

function applyEffect(state, card, scale, events) {
  const e = card.effect;
  const n = (v) => Math.max(1, Math.round(v * scale));
  if (e.burn) {
    let burn = n(e.burn);
    if (e.secondSuitBonus && scale === 1 &&
        state.played.filter((id) => cardById(id).suit === card.suit).length >= 2) {
      burn += e.secondSuitBonus;
      events.push({ kind: "combo", text: "Second Ember! The string catches." });
    }
    const dealt = hurt(state, "keeper", burn);
    state.stats.biggest = Math.max(state.stats.biggest, dealt);
    events.push({ kind: "burn", amount: dealt, text: `${card.name} burns the Keeper for ${dealt}.` });
  }
  if (e.shield) {
    state.player.shield += n(e.shield);
    events.push({ kind: "shield", amount: n(e.shield), text: `+${n(e.shield)} shield.` });
  }
  if (e.mend) {
    const healed = Math.min(MAX_GLOW - state.player.glow, n(e.mend));
    state.player.glow += healed;
    events.push({ kind: "mend", amount: healed, text: `You mend ${healed} glow.` });
  }
  if (e.draw) drawCards(state, e.draw);
  if (e.candle) state.candles += e.candle;
  if (e.nextCandle) state.bonusNextCandle += e.nextCandle;
  if (e.halveIntent) {
    state.intentHalved = true;
    events.push({ kind: "combo", text: "The Keeper's wick sputters: its strike is halved." });
  }
}

function checkCombos(state, card, events) {
  const suits = state.played.map((id) => cardById(id).suit);
  const sameSuit = suits.filter((s) => s === card.suit).length;
  const pairBonus = state.keepsake === "brass" ? 3 : 2;
  if (sameSuit === 2) {
    state.stats.pairs += 1;
    if (card.suit === "ember" || card.suit === "star") {
      const dealt = hurt(state, "keeper", pairBonus);
      events.push({ kind: "pair", amount: dealt, banner: `Pair! +${pairBonus} burn` });
    } else if (card.suit === "tide") {
      state.player.shield += pairBonus;
      events.push({ kind: "pair", banner: `Pair! +${pairBonus} shield` });
    } else {
      state.player.glow = Math.min(MAX_GLOW, state.player.glow + pairBonus);
      events.push({ kind: "pair", banner: `Pair! +${pairBonus} glow` });
    }
  }
  const distinct = new Set(suits).size;
  if (distinct === 3 && suits.length >= 3 &&
      new Set(suits.slice(0, -1)).size === 2) {
    state.stats.festivals += 1;
    const burn = state.keepsake === "brass" ? 6 : 4;
    const dealt = hurt(state, "keeper", burn);
    drawCards(state, 1);
    events.push({ kind: "festival", amount: dealt,
      banner: `Festival! Three suits lit: ${burn} burn, draw 1` });
  }
}

export function playCard(state, handIndex) {
  const id = state.hand[handIndex];
  if (!id || state.phase !== "player") return [];
  const card = cardById(id);
  if (card.cost > state.candles) return [];
  state.candles -= card.cost;
  state.hand.splice(handIndex, 1);
  const events = [];
  if (card.effect.echo) {
    const lastId = [...state.played].reverse().find((p) => !cardById(p).effect.echo);
    state.played.push(id);
    if (lastId) {
      events.push({ kind: "combo", text: `Echo Star repeats ${cardById(lastId).name}.` });
      applyEffect(state, cardById(lastId), 0.5, events);
    } else {
      drawCards(state, 1);
      events.push({ kind: "combo", text: "Echo Star finds no echo, so it draws instead." });
    }
  } else {
    state.played.push(id);
    applyEffect(state, card, 1, events);
  }
  state.stats.played += 1;
  checkCombos(state, card, events);
  if (state.keeper.glow <= 0) { state.winner = "player"; state.phase = "end"; }
  return events;
}

export function resolveKeeperTurn(state) {
  const intent = state.intent;
  const events = [];
  state.discard.push(...state.played);
  state.played = [];
  if (!intent) return events;
  if (intent.kind === "strike") {
    let amount = intent.amount;
    if (state.intentHalved) amount = Math.ceil(amount / 2);
    const dealt = hurt(state, "player", amount);
    events.push({ kind: "keeper-strike", amount: dealt,
      text: `The Keeper strikes for ${amount}; ${dealt} glow is lost.` });
  } else if (intent.kind === "guard") {
    state.keeper.shield += intent.amount;
    events.push({ kind: "keeper-guard", text: `The Keeper banks ${intent.amount} shield.` });
  } else if (intent.kind === "mend") {
    state.keeper.glow = Math.min(KEEPER_GLOW, state.keeper.glow + intent.amount);
    events.push({ kind: "keeper-mend", text: `The Keeper mends ${intent.amount} glow.` });
  } else if (intent.kind === "tax") {
    state.bonusNextCandle -= 1;
    events.push({ kind: "keeper-tax", text: "A tax is entered: one less candlelight next turn." });
  }
  state.keeper.hand = 4 + Math.floor(state.rng() * 3);
  if (state.player.glow <= 0) { state.winner = "keeper"; state.phase = "end"; }
  return events;
}
