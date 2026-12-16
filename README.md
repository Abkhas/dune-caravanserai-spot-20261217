# The Dune Caravanserai — stake 520 dinars on a clean crossing, or the Mirage Broker sells the last 11 wares

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/dune-caravanserai-spot-20261217/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/dune-caravanserai-spot-20261217/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**Stake 520 dinars on a clean crossing — or the Mirage Broker sells
the last 11 wares.** A desert bazaar painted twice on every plate as
twin stall walls of animals and wares: dromedary, falcon, sand fox,
desert hare, scorpion, sand viper, oryx, gazelle, hoopoe, caracal,
fennec, jerboa, brass lamp, copper teapot, clay amphora, turquoise
vase, spice sack, saffron bowl, date basket, fig basket, carpet
roll, silk bolt, astrolabe, sun dial, water skin, well bucket,
brass key, coin purse, pearl necklace, turquoise ring, amber beads,
cedar chest, ivory comb, copper bell, wind chime, sand rose, palm
frond, date palm, cactus bloom, pomegranate, fig cluster, melon,
oasis tent and caravan banner — 44 catalogued wares, no empty sand.
The season binds **7,168 plates** — 56 named caravans × 16 oases ×
8 winds — and the Broker tricks the second twin in **17 places**:
**121,856 differences** across **440 kinds** (44 wares × 10 tricks:
repainted, vanished to a dashed ghost, mirrored, grown, shifted
11px, spot-count 3→6, pattern stripes↔dots, branded with a red
ring, shrunk 0.58×, crowned with a gold crown). The footer counter
is computed from the generator and reads
**121,856/121,856 PROVEN**. Every plate signature is unique, every
trick family totals 12,185–12,187, trick centres sit at least 41px
apart, and there are zero filler differences: stall awnings, sand
and brass rails are identical on both twins, so every visible
change is a catalogued, clickable trick.

Every crossing is a priced decision. Choose the pace first — Dawn
Calm (the Broker sells every 34s), Sirocco (23s, finds +35%, tools
×1.25) or Broker's Hour (16s, finds +70%, tools ×1.6) — then
**stake** 0, 220 or 520 dinars: a clean crossing (no wrong click,
the Broker sells at most one ware) refunds the stake doubled and
grows your **chain multiplier** (×1..×4); a sloppy crossing forfeits
the stake and breaks the chain. The **forecast** names tomorrow's
trick family, so the stake is placed with eyes open. Finds pay 104
dinars × chain × pace bonus (mirrored pays half without the falcon,
pattern-swapped pays three-quarters, grown adds +8s). Tools are
priced per pace: Falcon Eye 190 circles one row, Well Rope 90 names
a kind and row and adds +25s, Sand Bell 320 freezes the Broker for
40s. A wrong click costs **−94 dinars, −10 seconds, your streak and
your clean stake** — blind tapping is negative-EV, and the Broker's
sale timer takes vanished kinds first, sold wares crossed red.

Play: open `game/index.html`, click either stall wall to name a
trick. Keys: **P** pace, **W** stake, **1/2/3** tools, **N** next
plate, **B** caravan board (all 56 caravans, 128 plates each), **L**
kind chart (all 440 kinds with real counts regenerated from every
plate; proving all 440 pays 2,640 dinars), **H** back to the hunt.
Audit every number on the cover yourself:
`node tools/verify.mjs` re-derives all 7,168 plates and prints
plates, differences, kinds, unique signatures and family counts.
