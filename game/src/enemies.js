// Enemy definitions: art key, health band and an intent pattern the player
// can read one turn ahead. Intents are the planning heart of the game.

export const ENEMY_LIBRARY = {
  drownedRat: {
    name: "Drowned Rat", art: "rat", hp: [16, 20], tier: "normal",
    pattern: [
      { kind: "attack", amount: 6, label: "Bite" },
      { kind: "attack", amount: 4, hits: 2, label: "Gnaw twice" },
      { kind: "buff", amount: 2, label: "Frenzy +2 Str" },
    ],
  },
  sootMoth: {
    name: "Soot Moth", art: "moth", hp: [14, 18], tier: "normal",
    pattern: [
      { kind: "debuff", amount: 1, label: "Soot: Weak 1" },
      { kind: "attack", amount: 7, label: "Wing buffet" },
      { kind: "attack", amount: 5, label: "Dust dive" },
    ],
  },
  tideCrab: {
    name: "Tide Crab", art: "crab", hp: [24, 30], tier: "normal",
    pattern: [
      { kind: "block", amount: 8, label: "Shell up 8" },
      { kind: "attack", amount: 9, label: "Claw snap" },
      { kind: "attack", amount: 6, label: "Side pinch" },
    ],
  },
  lamprey: {
    name: "Lamprey Saint", art: "lamprey", hp: [22, 27], tier: "normal",
    pattern: [
      { kind: "attack", amount: 8, label: "Latch on" },
      { kind: "drain", amount: 6, label: "Drain 6, heal" },
      { kind: "buff", amount: 1, label: "Swell +1 Str" },
    ],
  },
  bellWraith: {
    name: "Bell Wraith", art: "wraith", hp: [30, 36], tier: "elite",
    pattern: [
      { kind: "attack", amount: 11, label: "Tolling strike" },
      { kind: "debuff", amount: 2, label: "Cold peal: Weak 2" },
      { kind: "attack", amount: 5, hits: 3, label: "Three tolls" },
      { kind: "block", amount: 10, label: "Fade: Block 10" },
    ],
  },
  oilGolem: {
    name: "Oil Golem", art: "golem", hp: [38, 44], tier: "elite",
    pattern: [
      { kind: "attack", amount: 13, label: "Tar fist" },
      { kind: "buff", amount: 2, label: "Thicken +2 Str" },
      { kind: "attack", amount: 8, hits: 2, label: "Double slam" },
    ],
  },
  drownedBell: {
    name: "THE DROWNED BELL", art: "boss", hp: [95, 95], tier: "boss",
    pattern: [
      { kind: "attack", amount: 14, label: "Flood toll" },
      { kind: "summon", amount: 1, label: "Calls a Soot Moth" },
      { kind: "attack", amount: 6, hits: 3, label: "Triple toll" },
      { kind: "debuff", amount: 2, label: "Deep chill: Weak 2" },
      { kind: "attack", amount: 18, label: "FINAL TOLL" },
    ],
  },
};

export const ENCOUNTERS = {
  normal: [
    ["drownedRat", "sootMoth"],
    ["tideCrab"],
    ["lamprey", "drownedRat"],
    ["sootMoth", "sootMoth"],
    ["tideCrab", "sootMoth"],
    ["lamprey"],
  ],
  elite: [["bellWraith"], ["oilGolem"], ["bellWraith", "sootMoth"]],
  boss: [["drownedBell"]],
};

export function spawnEncounter(rng, tier, floor) {
  const table = ENCOUNTERS[tier] || ENCOUNTERS.normal;
  const ids = table[Math.floor(rng() * table.length)];
  return ids.map((id, i) => spawnEnemy(rng, id, floor, i));
}

let enemySerial = 1;
export function spawnEnemy(rng, id, floor = 1, slot = 0) {
  const def = ENEMY_LIBRARY[id];
  const [lo, hi] = def.hp;
  const hp = Math.round(lo + rng() * (hi - lo) + Math.max(0, floor - 1) * 1.5);
  return {
    uid: enemySerial++, id, name: def.name, art: def.art, tier: def.tier,
    hp, maxHp: hp, block: 0, slot,
    burn: 0, oil: 0, weak: 0, vuln: 0, strength: 0,
    intentIndex: Math.floor(rng() * def.pattern.length),
    pattern: def.pattern,
  };
}

export function currentIntent(enemy) {
  return enemy.pattern[enemy.intentIndex % enemy.pattern.length];
}

export function intentDamage(enemy) {
  const intent = currentIntent(enemy);
  if (intent.kind !== "attack" && intent.kind !== "drain") return 0;
  let per = intent.amount + enemy.strength;
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  return per * (intent.hits || 1);
}
