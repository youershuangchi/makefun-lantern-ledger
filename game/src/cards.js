// Card catalogue: four suits, each with a job the player can read at a glance.
// Ember burns the Keeper, Tide shields and draws, Grove mends and grows,
// Star copies and multiplies what came before it.
export const SUITS = {
  ember: { label: "Ember", glyph: "\u{1F525}", color: "#e64a2e" },
  tide: { label: "Tide", glyph: "\u{1F30A}", color: "#1b8fb5" },
  grove: { label: "Grove", glyph: "\u{1F343}", color: "#4d9b2f" },
  star: { label: "Star", glyph: "\u2726", color: "#7a55d6" },
};

export const CARDS = [
  { id: "spark", name: "Paper Spark", suit: "ember", cost: 0, copies: 3,
    text: "Burn the Keeper for 2.", value: "2 burn", effect: { burn: 2 } },
  { id: "firecracker", name: "Firecracker String", suit: "ember", cost: 1, copies: 3,
    text: "Burn 4. If it is your second Ember this turn, burn 3 more.",
    value: "4 burn", effect: { burn: 4, secondSuitBonus: 3 } },
  { id: "dragon", name: "Dragon Lantern", suit: "ember", cost: 3, copies: 1,
    text: "Burn 9. The whole street watches.", value: "9 burn", effect: { burn: 9 } },
  { id: "splash", name: "Bucket Splash", suit: "tide", cost: 0, copies: 2,
    text: "Gain 3 shield.", value: "3 shield", effect: { shield: 3 } },
  { id: "canal", name: "Canal Mirror", suit: "tide", cost: 1, copies: 3,
    text: "Gain 5 shield and draw 1 card.", value: "5 shield", effect: { shield: 5, draw: 1 } },
  { id: "dowse", name: "Dowse the Wick", suit: "tide", cost: 2, copies: 1,
    text: "Gain 4 shield. The Keeper's next strike is halved.",
    value: "4 shield", effect: { shield: 4, halveIntent: true } },
  { id: "tea", name: "Ginger Tea", suit: "grove", cost: 0, copies: 2,
    text: "Mend 3 glow.", value: "mend 3", effect: { mend: 3 } },
  { id: "bamboo", name: "Bamboo Frame", suit: "grove", cost: 1, copies: 3,
    text: "Mend 2 and gain 3 shield.", value: "mend 2", effect: { mend: 2, shield: 3 } },
  { id: "orchard", name: "Orchard of Lamps", suit: "grove", cost: 2, copies: 1,
    text: "Mend 6. Gain 1 candlelight next turn.", value: "mend 6",
    effect: { mend: 6, nextCandle: 1 } },
  { id: "echo", name: "Echo Star", suit: "star", cost: 1, copies: 2,
    text: "Repeat the last card you played this turn at half strength.",
    value: "echo", effect: { echo: true } },
  { id: "wish", name: "Paper Wish", suit: "star", cost: 1, copies: 2,
    text: "Draw 2 cards. Gain 1 candlelight now.", value: "draw 2",
    effect: { draw: 2, candle: 1 } },
  { id: "comet", name: "Ledger Comet", suit: "star", cost: 3, copies: 1,
    text: "Burn 5 and mend 5. Balance, at a price.", value: "5 / 5",
    effect: { burn: 5, mend: 5 } },
];

export const KEEPSAKES = [
  { id: "brass", glyph: "\u{1F3EE}", name: "Brass Lantern",
    text: "Your Pairs give +3 instead of +2, and Festivals burn for 6." },
  { id: "umbrella", glyph: "\u2602", name: "Oiled Umbrella",
    text: "Start every turn with 3 shield already up." },
  { id: "abacus", glyph: "\u{1F9EE}", name: "Grandmother's Abacus",
    text: "Draw 6 cards a turn instead of 5. One extra candlelight on turn 1." },
];

export function buildDeck() {
  const deck = [];
  for (const card of CARDS) {
    for (let i = 0; i < card.copies; i++) deck.push(card.id);
  }
  return deck;
}

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}
