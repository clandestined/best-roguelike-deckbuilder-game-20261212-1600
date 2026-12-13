// Card and relic definitions for The Lantern Ledger.
// Every card is data: cost, kind, art key, rules text and an effect list the
// combat engine reads. Upgraded copies get "+" and stronger numbers.

export const CARD_LIBRARY = {
  wickSlash:    { name: "Wick Slash",    cost: 1, kind: "Attack", art: "slash",  rarity: "starter",
                  text: "Deal 6 damage.", fx: [{ dmg: 6 }] },
  guardLantern: { name: "Guard Lantern", cost: 1, kind: "Skill",  art: "shield", rarity: "starter",
                  text: "Gain 5 Block.", fx: [{ block: 5 }] },
  oilSplash:    { name: "Oil Splash",    cost: 1, kind: "Skill",  art: "oil",    rarity: "common",
                  text: "Apply 2 Oil. Oiled foes take double Burn.", fx: [{ oil: 2 }] },
  kindle:       { name: "Kindle",        cost: 1, kind: "Attack", art: "flame",  rarity: "common",
                  text: "Deal 4 damage. Apply 3 Burn.", fx: [{ dmg: 4 }, { burn: 3 }] },
  twinWicks:    { name: "Twin Wicks",    cost: 1, kind: "Attack", art: "twin",   rarity: "common",
                  text: "Deal 4 damage twice.", fx: [{ dmg: 4, hits: 2 }] },
  brassParry:   { name: "Brass Parry",   cost: 1, kind: "Skill",  art: "parry",  rarity: "common",
                  text: "Gain 7 Block. Draw 1 card.", fx: [{ block: 7 }, { draw: 1 }] },
  sootVeil:     { name: "Soot Veil",     cost: 1, kind: "Skill",  art: "veil",   rarity: "common",
                  text: "Apply 2 Weak. Gain 4 Block.", fx: [{ weak: 2 }, { block: 4 }] },
  ledgerMark:   { name: "Ledger Mark",   cost: 0, kind: "Skill",  art: "mark",   rarity: "common",
                  text: "Apply 2 Vulnerable. Exhaust.", fx: [{ vuln: 2 }], exhaust: true },
  heavyBell:    { name: "Heavy Bell",    cost: 2, kind: "Attack", art: "bell",   rarity: "uncommon",
                  text: "Deal 14 damage. Apply 1 Weak.", fx: [{ dmg: 14 }, { weak: 1 }] },
  flareUp:      { name: "Flare Up",      cost: 1, kind: "Skill",  art: "flare",  rarity: "uncommon",
                  text: "Double a foe's Burn. Exhaust.", fx: [{ doubleBurn: 1 }], exhaust: true },
  oilRain:      { name: "Oil Rain",      cost: 2, kind: "Skill",  art: "rain",   rarity: "uncommon",
                  text: "Apply 2 Oil to ALL foes. Draw 1.", fx: [{ oil: 2, all: true }, { draw: 1 }] },
  cinderStorm:  { name: "Cinder Storm",  cost: 2, kind: "Attack", art: "storm",  rarity: "uncommon",
                  text: "Deal 5 damage to ALL foes. Apply 2 Burn to all.", fx: [{ dmg: 5, all: true }, { burn: 2, all: true }] },
  stoke:        { name: "Stoke the Wick", cost: 0, kind: "Skill", art: "stoke",  rarity: "uncommon",
                  text: "Gain 1 Energy. Draw 1. Exhaust.", fx: [{ energy: 1 }, { draw: 1 }], exhaust: true },
  ironMantle:   { name: "Iron Mantle",   cost: 2, kind: "Power",  art: "mantle", rarity: "uncommon",
                  text: "Power: gain 3 Block at each turn start.", fx: [{ power: "mantle" }] },
  brightHeart:  { name: "Bright Heart",  cost: 1, kind: "Power",  art: "heart",  rarity: "rare",
                  text: "Power: +1 Strength. Burn ticks +1.", fx: [{ power: "heart" }] },
  secondDawn:   { name: "Second Dawn",   cost: 2, kind: "Skill",  art: "dawn",   rarity: "rare",
                  text: "Heal 8. Gain 8 Block. Exhaust.", fx: [{ heal: 8 }, { block: 8 }], exhaust: true },
  executionersLamp: { name: "Executioner's Lamp", cost: 2, kind: "Attack", art: "lamp", rarity: "rare",
                  text: "Deal 9 damage, +3 for each Burn on the foe.", fx: [{ dmgPerBurn: 3, base: 9 }] },
  mirrorFlame:  { name: "Mirror Flame",  cost: 1, kind: "Skill",  art: "mirror", rarity: "rare",
                  text: "Copy the last card you played this turn.", fx: [{ mirror: 1 }] },
  patientKeeper:{ name: "Patient Keeper", cost: 1, kind: "Skill", art: "keeper", rarity: "common",
                  text: "Gain 4 Block. Next turn, draw +1.", fx: [{ block: 4 }, { drawNext: 1 }] },
  saltLine:     { name: "Salt Line",     cost: 1, kind: "Skill",  art: "salt",   rarity: "common",
                  text: "Gain 6 Block. Remove 1 Weak from you.", fx: [{ block: 6 }, { cleanse: 1 }] },
};

export const RELIC_LIBRARY = {
  brassKey:   { name: "Brass Key",    art: "key",    text: "Start each fight with 4 Block." },
  oilFlask:   { name: "Oil Flask",    art: "flask",  text: "Your first Oil each fight applies +1." },
  mothCharm:  { name: "Moth Charm",   art: "moth",   text: "Draw +1 card on turn 1." },
  emberHeart: { name: "Ember Heart",  art: "ember",  text: "Burn ticks deal +1 damage." },
  tideCoin:   { name: "Tide Coin",    art: "coin",   text: "Gain 25% more gold." },
  keeperBoots:{ name: "Keeper's Boots", art: "boots", text: "Heal 3 after every fight." },
  glassLens:  { name: "Glass Lens",   art: "lens",   text: "See one extra draft card (4 choices)." },
  stormWick:  { name: "Storm Wick",   art: "wick",   text: "+1 Energy on turn 1 of each fight." },
};

export function starterDeck() {
  return [
    "wickSlash", "wickSlash", "wickSlash", "wickSlash",
    "guardLantern", "guardLantern", "guardLantern", "guardLantern",
    "oilSplash", "kindle",
  ].map((id) => makeCard(id));
}

let cardSerial = 1;
export function makeCard(id, upgraded = false) {
  return { uid: cardSerial++, id, upgraded };
}

export function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  if (!card.upgraded) return base;
  // Upgraded: +numbers in text are handled by scaling effects in combat;
  // the printed text is rewritten so the card never lies to the player.
  const bump = (n) => n + Math.max(1, Math.round(n * 0.5));
  const text = base.text.replace(/\d+/g, (m) => String(bump(Number(m))));
  return { ...base, name: base.name + "+", text };
}

export function scaleEffect(fx, upgraded) {
  if (!upgraded) return fx;
  const out = { ...fx };
  for (const k of ["dmg", "block", "burn", "oil", "weak", "vuln", "heal", "base"]) {
    if (out[k]) out[k] = out[k] + Math.max(1, Math.round(out[k] * 0.5));
  }
  return out;
}

export function draftPool(rng, count, ownedIds) {
  const pool = Object.keys(CARD_LIBRARY).filter((id) => CARD_LIBRARY[id].rarity !== "starter");
  const weighted = [];
  for (const id of pool) {
    const r = CARD_LIBRARY[id].rarity;
    const copies = r === "common" ? 5 : r === "uncommon" ? 3 : 1;
    for (let i = 0; i < copies; i++) weighted.push(id);
  }
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const id = weighted[Math.floor(rng() * weighted.length)];
    if (!picks.includes(id)) picks.push(id);
  }
  return picks.map((id) => makeCard(id, rng() < 0.12));
}

export function randomRelic(rng, owned) {
  const left = Object.keys(RELIC_LIBRARY).filter((id) => !owned.includes(id));
  if (!left.length) return null;
  return left[Math.floor(rng() * left.length)];
}
