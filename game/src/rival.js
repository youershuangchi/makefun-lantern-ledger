// The Ledger Keeper: a readable opponent. It telegraphs one intent per turn
// and picks it from the board, so the player can counter instead of guessing.
export function chooseIntent(state) {
  const t = state.turn;
  const keeperHurt = state.keeper.glow <= 12;
  const playerShielded = state.player.shield >= 7;
  const roll = state.rng();

  if (keeperHurt && roll < 0.45) {
    return { kind: "mend", amount: 5 + Math.floor(t / 3),
      label: `Next: mends ${5 + Math.floor(t / 3)} glow` };
  }
  if (playerShielded && roll < 0.5) {
    return { kind: "tax", amount: 1, label: "Next: taxes your candlelight" };
  }
  if (roll < 0.22 && t > 1) {
    const amount = 5 + Math.floor(t / 2);
    return { kind: "guard", amount, label: `Next: banks ${amount} shield` };
  }
  const amount = 10 + Math.floor(t * 2) + Math.floor(state.rng() * 3);
  return { kind: "strike", amount, label: `Next: strikes for ${amount}` };
}

export function intentAdvice(intent) {
  if (!intent) return "";
  switch (intent.kind) {
    case "strike": return "Shield up, mend, or dowse its wick.";
    case "guard": return "Burn through now, or set up a Festival.";
    case "mend": return "Race it: every burn counts double this turn.";
    case "tax": return "Spend your candlelight while you have it.";
    default: return "";
  }
}
