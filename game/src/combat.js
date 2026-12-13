// Combat engine: turns, energy, piles, statuses and enemy intents.
// Pure state transitions — rendering and sound live elsewhere and react to
// the event list each action returns.

import { cardDef, scaleEffect } from "./cards.js";
import { currentIntent, spawnEnemy } from "./enemies.js";

export function startCombat(run, enemies, rng) {
  const combat = {
    enemies, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffle([...run.deck], rng), hand: [], discardPile: [], exhaustPile: [],
    block: 0, strength: 0, weak: 0, powers: [], lastPlayed: null,
    drawNext: 0, oilBonusUsed: false, over: false, log: [],
  };
  if (run.relics.includes("brassKey")) combat.block += 4;
  beginPlayerTurn(run, combat, rng);
  return combat;
}

export function shuffle(cards, rng) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function beginPlayerTurn(run, combat, rng) {
  combat.turn += 1;
  combat.block = combat.powers.includes("mantle") ? 3 : 0;
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && run.relics.includes("stormWick")) combat.energy += 1;
  let draw = 5 + combat.drawNext;
  combat.drawNext = 0;
  if (combat.turn === 1 && run.relics.includes("mothCharm")) draw += 1;
  drawCards(combat, draw, rng);
  combat.log = [`Turn ${combat.turn} — read the intents, then spend ${combat.energy} energy.`];
}

export function drawCards(combat, count, rng) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(combat.discardPile, rng);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(combat, card) {
  return !combat.over && cardDef(card).cost <= combat.energy;
}

// Play a card at a target enemy (or null for self/all cards).
// Returns events: {type:'damage'|'block'|'status'|'heal'|'info', ...}
export function playCard(run, combat, cardUid, targetUid, rng) {
  const index = combat.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return [];
  const card = combat.hand[index];
  const def = cardDef(card);
  if (def.cost > combat.energy) return [{ type: "info", text: "Not enough energy." }];
  combat.energy -= def.cost;
  combat.hand.splice(index, 1);
  const events = [{ type: "played", card, name: def.name }];
  const target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0) || livingEnemies(combat)[0];
  applyEffects(run, combat, card, target, events, rng);
  if (def.exhaust || def.kind === "Power") combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  combat.lastPlayed = card;
  if (!livingEnemies(combat).length) combat.over = true;
  return events;
}

function targetsFor(combat, fx, target) {
  if (fx.all) return livingEnemies(combat);
  return target ? [target] : [];
}

function applyEffects(run, combat, card, target, events, rng) {
  const def = cardDef(card);
  for (const raw of def.fx) {
    const fx = scaleEffect(raw, card.upgraded);
    if (fx.dmg) for (const e of targetsFor(combat, fx, target))
      for (let h = 0; h < (fx.hits || 1); h++) dealDamage(combat, e, fx.dmg + combat.strength, events);
    if (fx.dmgPerBurn && target)
      dealDamage(combat, target, fx.base + fx.dmgPerBurn * target.burn + combat.strength, events);
    if (fx.block) { combat.block += fx.block; events.push({ type: "block", amount: fx.block }); }
    if (fx.heal) {
      const healed = Math.min(fx.heal, run.maxHp - run.hp);
      run.hp += healed; events.push({ type: "heal", amount: healed });
    }
    if (fx.energy) combat.energy += fx.energy;
    if (fx.draw) drawCards(combat, fx.draw, rng);
    if (fx.drawNext) combat.drawNext += fx.drawNext;
    if (fx.cleanse) combat.weak = Math.max(0, combat.weak - fx.cleanse);
    if (fx.power) {
      combat.powers.push(fx.power);
      if (fx.power === "heart") combat.strength += 1;
      events.push({ type: "info", text: `${def.name} burns steady.` });
    }
    if (fx.mirror && combat.lastPlayed && combat.lastPlayed.uid !== card.uid) {
      events.push({ type: "info", text: `Mirror Flame repeats ${cardDef(combat.lastPlayed).name}.` });
      applyEffects(run, combat, combat.lastPlayed, target, events, rng);
    }
    for (const key of ["burn", "oil", "weak", "vuln"]) {
      if (!fx[key]) continue;
      for (const e of targetsFor(combat, fx, target)) {
        let amount = fx[key];
        if (key === "oil" && run.relics.includes("oilFlask") && !combat.oilBonusUsed) {
          amount += 1; combat.oilBonusUsed = true;
        }
        e[key] += amount;
        events.push({ type: "status", enemy: e.uid, status: key, amount });
      }
    }
    if (fx.doubleBurn && target) {
      target.burn *= 2;
      events.push({ type: "status", enemy: target.uid, status: "burn", amount: target.burn });
    }
  }
}

export function dealDamage(combat, enemy, rawAmount, events) {
  let amount = rawAmount;
  if (combat.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  events.push({ type: "damage", enemy: enemy.uid, amount: dealt, blocked, killed: enemy.hp === 0 });
  return dealt;
}

// End the player turn: Burn ticks, then each living enemy acts on the
// intent it showed. Returns events for animation.
export function endTurn(run, combat, rng) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of livingEnemies(combat)) {
    if (enemy.burn > 0) {
      let tick = enemy.burn + (run.relics.includes("emberHeart") ? 1 : 0)
        + (combat.powers.includes("heart") ? 1 : 0);
      if (enemy.oil > 0) { tick *= 2; enemy.oil = Math.max(0, enemy.oil - 1); }
      enemy.hp = Math.max(0, enemy.hp - tick);
      events.push({ type: "burnTick", enemy: enemy.uid, amount: tick, killed: enemy.hp === 0 });
      enemy.burn = Math.max(0, enemy.burn - 1);
    }
  }
  if (!livingEnemies(combat).length) { combat.over = true; return events; }

  for (const enemy of livingEnemies(combat)) {
    const intent = currentIntent(enemy);
    enemy.block = 0;
    if (intent.kind === "attack" || intent.kind === "drain") {
      for (let h = 0; h < (intent.hits || 1); h++) {
        let per = intent.amount + enemy.strength;
        if (enemy.weak > 0) per = Math.floor(per * 0.75);
        const blocked = Math.min(combat.block, per);
        combat.block -= blocked;
        const dealt = per - blocked;
        run.hp = Math.max(0, run.hp - dealt);
        events.push({ type: "playerDamage", enemy: enemy.uid, amount: dealt, blocked });
        if (intent.kind === "drain") enemy.hp = Math.min(enemy.maxHp, enemy.hp + dealt);
      }
    } else if (intent.kind === "block") {
      enemy.block += intent.amount;
      events.push({ type: "enemyBlock", enemy: enemy.uid, amount: intent.amount });
    } else if (intent.kind === "buff") {
      enemy.strength += intent.amount;
      events.push({ type: "info", text: `${enemy.name} grows stronger.` });
    } else if (intent.kind === "debuff") {
      combat.weak += intent.amount;
      events.push({ type: "info", text: `${enemy.name} dims your flame: Weak ${intent.amount}.` });
    } else if (intent.kind === "summon" && livingEnemies(combat).length < 3) {
      const moth = spawnEnemy(rng, "sootMoth", run.floor, combat.enemies.length);
      combat.enemies.push(moth);
      events.push({ type: "summon", enemy: moth.uid, text: "A Soot Moth answers the bell." });
    }
    enemy.intentIndex += 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (run.hp <= 0) { combat.over = true; return events; }
  }
  if (combat.weak > 0) combat.weak -= 1;
  beginPlayerTurn(run, combat, rng);
  return events;
}

// Weak on the player reduces card damage: applied where damage is dealt.
export function playerDamageScale(combat) {
  return combat.weak > 0 ? 0.75 : 1;
}
