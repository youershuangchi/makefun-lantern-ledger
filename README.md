# makefun-lantern-ledger

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/youershuangchi/makefun-lantern-ledger/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/youershuangchi/makefun-lantern-ledger/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Lantern Ledger is a night-market card duel against the Ledger Keeper. Spend
candlelight on Ember, Tide, Grove and Star cards: two of a suit in one turn
make a Pair, three different suits light a Festival. The Keeper telegraphs
its next move, so every hand is a decision about what to counter. Pick one
of three keepsakes before the duel, keep your glow above zero, and close
the ledger in your favour.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
