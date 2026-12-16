// THE DUNE CARAVANSERAI — deterministic plate catalogue.
// 56 caravans x 16 oases x 8 winds = 7,168 plates. Every plate
// paints the same 44 catalogued bazaar wares twice (twin stall
// walls); the Mirage Broker tricks exactly 17 of them on the right
// twin: 121,856 differences, 440 kinds (44 wares x 10 tricks).
// All counts derived here, audited by tools/verify.mjs. No filler:
// stall awnings, sand and brass rails are identical on both twins,
// so every visible change is a catalogued, clickable trick.

export const CARAVANS = [
  "Saffron Road Caravan","Salt Pan Express","Amber Dune Line","Mirage Gate Caravan",
  "Copper Bell Route","Oasis Pearl Line","Sandstorm Post","Fig Market Caravan",
  "Turquoise Well Route","Nomad Star Line","Cinnamon Wind Caravan","Ivory Gate Route",
  "Date Palm Express","Scorpion Pass Line","Golden Hour Caravan","Well Rope Route",
  "Pomegranate Line","Dune Crest Caravan","Falcon Post Route","Myrrh Merchant Line",
  "Sun Dial Caravan","Carpet Weaver Route","Brass Lamp Line","Thirsty Camel Caravan",
  "Rose Water Route","Obsidian Pass Line","Sirocco Express","Honey Jar Caravan",
  "Moon Well Route","Pistachio Line","Ember Dune Caravan","Silver Stirrup Route",
  "Tamarind Express","Blue Tent Line","Granite Well Caravan","Spice Shadow Route",
  "Ambergris Line","Dawn Patrol Caravan","Cedar Chest Route","Wind Chime Line",
  "Onyx Oasis Caravan","Saffron Bell Route","Dust Devil Line","Pearl Diver Caravan",
  "Fig Leaf Route","Copper Moon Line","Sand Rose Caravan","Well Keeper Route",
  "Turmeric Express","Nomad Crown Line","Ember Bell Caravan","Salt Star Route",
  "Mirage Bell Line","Final Well Caravan","Golden Dune Route","Last Light Line",
];
export const OASES = [
  "Amber Well","Fig Shade","Salt Mirror","Copper Palm","Moon Pool","Saffron Gate",
  "Dune Hollow","Falcon Perch","Rose Well","Obsidian Pool","Honey Shade","Blue Tent",
  "Granite Well","Spice Hollow","Pearl Pool","Final Oasis",
];
export const WINDS = [
  "First Wind","Sirocco","Amber Wind","Moon Wind","Dust Wind",
  "Ember Wind","Bell Wind","Final Wind",
];
// 44 wares: [name, shape, hue]
export const WARES = [
  ["Dromedary","camel",35],["Falcon","bird",210],["Sand Fox","fox",28],
  ["Desert Hare","hare",45],["Scorpion","scorpion",15],["Sand Viper","snake",95],
  ["Oryx","oryx",40],["Gazelle","gazelle",30],["Hoopoe","bird",20],
  ["Caracal","cat",38],["Fennec","fox",50],["Jerboa","hare",42],
  ["Brass Lamp","lamp",48],["Copper Teapot","teapot",22],["Clay Amphora","amphora",18],
  ["Turquoise Vase","amphora",185],["Spice Sack","sack",25],["Saffron Bowl","bowl",45],
  ["Date Basket","basket",32],["Fig Basket","basket",280],["Carpet Roll","carpet",350],
  ["Silk Bolt","bolt",320],["Astrolabe","astro",42],["Sun Dial","dial",48],
  ["Water Skin","skin",200],["Well Bucket","bucket",210],["Brass Key","key",48],
  ["Coin Purse","purse",45],["Pearl Necklace","necklace",320],["Turquoise Ring","ring",185],
  ["Amber Beads","necklace",35],["Cedar Chest","chest",28],["Ivory Comb","comb",50],
  ["Copper Bell","bell",30],["Wind Chime","chime",190],["Sand Rose","rose",15],
  ["Palm Frond","palm",130],["Date Palm","palm",110],["Cactus Bloom","cactus",140],
  ["Pomegranate","fruit",350],["Fig Cluster","fruit",275],["Melon","fruit",95],
  ["Oasis Tent","tent",200],["Caravan Banner","banner",0],
];
export const TRICKS = [
  "repainted","vanished","mirrored","grown","shifted",
  "spot-count","pattern-swapped","branded","shrunk","crowned",
];
export const COLS = 11, ROWS = 4, CELLS = COLS * ROWS; // 44 per twin
export const PER_PLATE = 17;
export const PLATES = CARAVANS.length * OASES.length * WINDS.length;
export const DIFFERENCES = PLATES * PER_PLATE;
export const KINDS = WARES.length * TRICKS.length;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Plate p: choose 17 distinct cells, assign tricks round-robin by a
// seeded shuffle so every family lands near 121,856/10.
export function plate(p) {
  const caravan = Math.floor(p / (OASES.length * WINDS.length));
  const oasis = Math.floor(p / WINDS.length) % OASES.length;
  const wind = p % WINDS.length;
  const rand = rng(0x85ebca6b ^ (p * 2654435761));
  const cells = Array.from({ length: CELLS }, (_, i) => i);
  for (let i = CELLS - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const chosen = cells.slice(0, PER_PLATE).sort((a, b) => a - b);
  const fams = Array.from({ length: PER_PLATE }, (_, i) => (i + p) % TRICKS.length);
  for (let i = PER_PLATE - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [fams[i], fams[j]] = [fams[j], fams[i]];
  }
  const tricks = chosen.map((cell, i) => ({
    cell, ware: cell, trick: fams[i],
    kind: cell * TRICKS.length + fams[i],
  }));
  return { p, caravan, oasis, wind, tricks,
    signature: chosen.join(",") + "|" + fams.join(",") };
}

export function audit() {
  const sigs = new Set();
  const kindCounts = new Array(KINDS).fill(0);
  const familyCounts = new Array(TRICKS.length).fill(0);
  let differences = 0, minSpacingPx = Infinity;
  const pitchX = 452 / COLS, pitchY = 300 / ROWS;
  for (let p = 0; p < PLATES; p++) {
    const pl = plate(p);
    sigs.add(pl.signature);
    const seen = new Set();
    for (const m of pl.tricks) {
      if (seen.has(m.cell)) throw new Error("duplicate cell plate " + p);
      seen.add(m.cell);
      kindCounts[m.kind]++; familyCounts[m.trick]++; differences++;
    }
    const pts = pl.tricks.map(m => [(m.cell % COLS) * pitchX, Math.floor(m.cell / COLS) * pitchY]);
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < minSpacingPx) minSpacingPx = d;
      }
  }
  return { plates: PLATES, differences, kinds: KINDS, perPlate: PER_PLATE,
    uniqueSignatures: sigs.size,
    kindMin: Math.min(...kindCounts), kindMax: Math.max(...kindCounts),
    familyCounts, minSpacingPx: Math.round(minSpacingPx), kindCounts };
}
