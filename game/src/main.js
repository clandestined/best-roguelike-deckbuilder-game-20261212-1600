// The Lantern Ledger — a roguelike deckbuilder.
// State machine: title -> map -> combat -> draft -> map ... -> boss -> dawn.
// You are Mara, keeper of the last lit lamp in a flooded lighthouse.
// Oil a foe, set it burning, read its intent, and climb seven floors.

import { starterDeck, makeCard, cardDef, draftPool, randomRelic, RELIC_LIBRARY } from "./cards.js";
import { spawnEncounter, spawnEnemy } from "./enemies.js";
import { generateMap, nodeById, reachableNodes } from "./map.js";
import { startCombat, playCard, endTurn, canPlay, livingEnemies } from "./combat.js";
import { topBarHtml, cardHtml, enemyHtml, heroHtml, mapHtml, esc } from "./render.js";
import { glyphSvg, creatureSvg } from "./art.js";
import { unlockAudio, sfx, floatNumber, shakeStage, flashElement } from "./fx.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261213);
let rngState = seed >>> 0;
function rng() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
}

const stage = document.getElementById("stage");
const screenEl = document.getElementById("screen");
const topbarEl = document.getElementById("topbar");
const fxLayer = document.getElementById("fxlayer");
const toastEl = document.getElementById("toast");

let run = null;
let combat = null;
let selectedCardUid = null;
let selectedEnemyUid = null;
let busy = false;
let pendingDraft = null;
let shopStock = null;

function newRun() {
  run = {
    hp: 72, maxHp: 72, gold: 60, floor: 1,
    deck: starterDeck(), relics: ["brassKey"],
    map: generateMap(rng), kills: 0, cardsPlayed: 0,
  };
  combat = null;
  selectedCardUid = null;
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
}
addEventListener("resize", fitStage);

function show(label, html) {
  topbarEl.innerHTML = topBarHtml(run, label);
  screenEl.innerHTML = html;
  fitStage();
}

// ---------- Title ----------
function showTitle() {
  show("a roguelike deckbuilder", `
  <div class="title-wrap">
    <div class="title-lamp">${glyphSvg("lamp")}</div>
    <h1>THE LANTERN<br>LEDGER</h1>
    <p class="title-sub">The sea took the lighthouse. Your lamp is the last
    light in it. Build a deck of oil, wick and brass, read every foe's
    intent, and climb seven floors to ring the Drowned Bell silent.</p>
    <div class="title-how">
      <span><b>1</b> Pick a room on the map</span>
      <span><b>2</b> Play cards with 3 energy</span>
      <span><b>3</b> Oil + Burn = double fire</span>
      <span><b>4</b> Draft, rest, buy, climb</span>
    </div>
    <button class="big-btn" id="start-btn">Light the lamp — start the climb</button>
    <p class="title-keys">Mouse: click a card, then a foe. Keys: 1-9 play a card, E ends the turn.</p>
  </div>`);
  document.getElementById("start-btn").addEventListener("click", () => {
    unlockAudio(); sfx.card(); showMap();
  });
}

// ---------- Map ----------
function showMap() {
  combat = null;
  show(`floor ${run.floor} of 7 — choose your next room`, mapHtml(run));
  const open = new Set(reachableNodes(run.map).map((n) => n.id));
  screenEl.querySelectorAll(".map-node").forEach((el) => {
    const id = el.getAttribute("data-node-id");
    if (!open.has(id)) return;
    el.addEventListener("click", () => { unlockAudio(); enterRoom(id); });
  });
}

function enterRoom(id) {
  const node = nodeById(run.map, id);
  run.map.currentId = id;
  run.floor = node.row + 1;
  node.done = true;
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    startFight(node.kind);
  } else if (node.kind === "rest") showRest();
  else if (node.kind === "shop") showShop();
  else showEvent();
}

// ---------- Combat ----------
function startFight(tier) {
  const enemies = spawnEncounter(rng, tier, run.floor);
  combat = startCombat(run, enemies, rng);
  selectedEnemyUid = enemies[0].uid;
  selectedCardUid = null;
  showCombat(tier === "boss" ? "the Drowned Bell" : tier === "elite" ? "elite fight — win a relic" : "battle");
}

function combatLabel() {
  const foes = livingEnemies(combat).map((e) => e.name).join(" + ");
  return `turn ${combat.turn} — ${foes}`;
}

function showCombat(label) {
  const hand = combat.hand.map((card, i) => {
    const playable = canPlay(combat, card);
    return `<div class="hand-slot" style="--i:${i};--n:${combat.hand.length}">
      ${cardHtml(card, { playable, selected: card.uid === selectedCardUid })}
      <span class="key-hint">${i + 1}</span></div>`;
  }).join("");
  const incoming = livingEnemies(combat).reduce((sum, e) => {
    const intent = e.pattern[e.intentIndex % e.pattern.length];
    if (intent.kind !== "attack" && intent.kind !== "drain") return sum;
    let per = intent.amount + e.strength;
    if (e.weak > 0) per = Math.floor(per * 0.75);
    return sum + per * (intent.hits || 1);
  }, 0);
  show(label || combatLabel(), `
  <div class="arena">
    <div class="arena-bg"></div>
    <div class="fighter hero-slot">${heroHtml(run, combat)}</div>
    <div class="vs-banner">
      <div class="turn-banner">TURN ${combat.turn}</div>
      <div class="incoming ${incoming > combat.block ? "incoming-danger" : ""}">
        Incoming <b>${incoming}</b> · your Block <b>${combat.block}</b>
        ${incoming > combat.block ? `· you would take <b>${incoming - combat.block}</b>` : "· fully covered"}
      </div>
      <div class="combat-log">${esc(combat.log[combat.log.length - 1] || "")}</div>
      <div class="combo-strip">Oil doubles Burn · Vulnerable +50% damage · Weak cuts foe attacks</div>
    </div>
    <div class="enemies">${combat.enemies.map((e) => enemyHtml(e, e.uid === selectedEnemyUid)).join("")}</div>
  </div>
  <div class="hand-bar">
    <div class="pile pile-draw" title="Draw pile">${glyphSvg("scroll")}<b>${combat.drawPile.length}</b><small>draw</small></div>
    <div class="energy-orb" title="Energy"><b>${combat.energy}</b><small>/ ${combat.maxEnergy} energy</small></div>
    <div class="hand">${hand || '<div class="hand-empty">Hand empty — end the turn</div>'}</div>
    <button class="end-turn" id="end-turn" ${busy ? "disabled" : ""}>END<br>TURN<small>key E</small></button>
    <div class="pile pile-discard" title="Discard pile">${glyphSvg("veil")}<b>${combat.discardPile.length}</b><small>discard</small></div>
  </div>`);
  wireCombat();
}

function wireCombat() {
  screenEl.querySelectorAll(".hand .card").forEach((el) => {
    el.addEventListener("click", () => {
      unlockAudio();
      const uid = Number(el.getAttribute("data-card-uid"));
      const card = combat.hand.find((c) => c.uid === uid);
      if (!card) return;
      if (!canPlay(combat, card)) { toast("Not enough energy for that card."); return; }
      const def = cardDef(card);
      const needsTarget = def.fx.some((fx) => (fx.dmg || fx.burn || fx.oil || fx.weak || fx.vuln || fx.doubleBurn || fx.dmgPerBurn) && !fx.all);
      if (needsTarget && livingEnemies(combat).length > 1 && selectedCardUid !== uid) {
        selectedCardUid = uid;
        toast(`${def.name} selected — now click the foe to hit.`);
        showCombat();
        return;
      }
      playSelected(uid, selectedEnemyUid);
    });
  });
  screenEl.querySelectorAll(".enemy").forEach((el) => {
    el.addEventListener("click", () => {
      const uid = Number(el.getAttribute("data-enemy-uid"));
      selectedEnemyUid = uid;
      if (selectedCardUid) playSelected(selectedCardUid, uid);
      else showCombat();
    });
  });
  const endBtn = document.getElementById("end-turn");
  if (endBtn) endBtn.addEventListener("click", () => { unlockAudio(); doEndTurn(); });
}

function enemyCenter(uid) {
  const el = screenEl.querySelector(`[data-enemy-uid="${uid}"] .enemy-art`);
  if (!el) return { x: 900, y: 240 };
  const r = el.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const scale = s.width / 1280;
  return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + 30 - s.top) / scale };
}

function heroCenter() {
  const el = document.getElementById("hero");
  if (!el) return { x: 200, y: 240 };
  const r = el.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const scale = s.width / 1280;
  return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + 30 - s.top) / scale };
}

function presentEvents(events) {
  for (const ev of events) {
    if (ev.type === "damage") {
      const p = enemyCenter(ev.enemy);
      floatNumber(fxLayer, p.x, p.y, ev.amount > 0 ? `-${ev.amount}` : "BLOCKED", ev.killed ? "float-kill" : "float-dmg");
      flashElement(screenEl.querySelector(`[data-enemy-uid="${ev.enemy}"]`));
      sfx.hit();
      if (ev.killed) run.kills += 1;
    } else if (ev.type === "burnTick") {
      const p = enemyCenter(ev.enemy);
      floatNumber(fxLayer, p.x, p.y - 26, `BURN -${ev.amount}`, "float-burn");
      sfx.burn();
      if (ev.killed) run.kills += 1;
    } else if (ev.type === "playerDamage") {
      const p = heroCenter();
      floatNumber(fxLayer, p.x, p.y, ev.amount > 0 ? `-${ev.amount}` : "BLOCKED", "float-hurt");
      if (ev.amount > 0) { shakeStage(stage); sfx.hurt(); }
    } else if (ev.type === "block") {
      const p = heroCenter();
      floatNumber(fxLayer, p.x, p.y - 20, `+${ev.amount} BLOCK`, "float-block");
      sfx.block();
    } else if (ev.type === "heal") {
      const p = heroCenter();
      floatNumber(fxLayer, p.x, p.y - 20, `+${ev.amount} HP`, "float-heal");
      sfx.heal();
    } else if (ev.type === "status") {
      const p = enemyCenter(ev.enemy);
      floatNumber(fxLayer, p.x, p.y - 52, `${ev.status.toUpperCase()} +${ev.amount}`, "float-status");
    } else if (ev.type === "info" && ev.text) {
      combat.log.push(ev.text);
    }
  }
}

function playSelected(cardUid, targetUid) {
  if (busy || combat.over) return;
  const events = playCard(run, combat, cardUid, targetUid, rng);
  run.cardsPlayed += 1;
  selectedCardUid = null;
  sfx.card();
  const living = livingEnemies(combat);
  if (living.length && !living.some((e) => e.uid === selectedEnemyUid)) selectedEnemyUid = living[0].uid;
  showCombat();
  presentEvents(events);
  if (combat.over) setTimeout(afterFight, 900);
}

function doEndTurn() {
  if (busy || combat.over) return;
  busy = true;
  const events = endTurn(run, combat, rng);
  busy = false;
  const living = livingEnemies(combat);
  if (living.length) selectedEnemyUid = living[0].uid;
  if (run.hp <= 0) { showCombat(); presentEvents(events); setTimeout(showDeath, 1000); return; }
  showCombat();
  presentEvents(events);
  if (combat.over) setTimeout(afterFight, 900);
}

function afterFight() {
  const node = nodeById(run.map, run.map.currentId);
  if (node && node.kind === "boss") { showVictory(); return; }
  let gold = 18 + Math.floor(rng() * 14) + run.floor * 2;
  if (node && node.kind === "elite") gold += 30;
  if (run.relics.includes("tideCoin")) gold = Math.round(gold * 1.25);
  run.gold += gold;
  if (run.relics.includes("keeperBoots")) run.hp = Math.min(run.maxHp, run.hp + 3);
  let relicNote = "";
  if (node && node.kind === "elite") {
    const relic = randomRelic(rng, run.relics);
    if (relic) { run.relics.push(relic); relicNote = ` Relic won: ${RELIC_LIBRARY[relic].name} — ${RELIC_LIBRARY[relic].text}`; }
  }
  const count = run.relics.includes("glassLens") ? 4 : 3;
  pendingDraft = draftPool(rng, count);
  showDraft(gold, relicNote);
}

// ---------- Draft ----------
function showDraft(gold, relicNote) {
  show("victory — draft a card into your deck", `
  <div class="panel-wrap">
    <h2 class="panel-title">The room goes quiet. +${gold} gold.</h2>
    <p class="panel-sub">Choose 1 card to add to your deck (${run.deck.length} cards now),
    or skip to keep the deck lean.${esc(relicNote)}</p>
    <div class="draft-row">
      ${pendingDraft.map((card) => cardHtml(card, { big: true })).join("")}
    </div>
    <button class="ghost-btn" id="skip-draft">Skip — take no card</button>
    <div class="deck-strip"><span>Your deck now (${run.deck.length}):</span>
      ${run.deck.map((c) => `<span class="deck-chip">${esc(cardDef(c).name)}</span>`).join("")}</div>
  </div>`);
  sfx.coin();
  screenEl.querySelectorAll(".draft-row .card").forEach((el) => {
    el.addEventListener("click", () => {
      const uid = Number(el.getAttribute("data-card-uid"));
      const card = pendingDraft.find((c) => c.uid === uid);
      run.deck.push(card);
      toast(`${cardDef(card).name} added to your deck.`);
      pendingDraft = null;
      showMap();
    });
  });
  document.getElementById("skip-draft").addEventListener("click", () => { pendingDraft = null; showMap(); });
}

// ---------- Rest / Shop / Event ----------
function showRest() {
  const upgradable = run.deck.filter((c) => !c.upgraded);
  show("rest — breathe, then climb", `
  <div class="panel-wrap">
    <h2 class="panel-title">A dry landing. The lamp steadies.</h2>
    <p class="panel-sub">Rest to heal 30% of your health, or spend the quiet
    sharpening one card forever (upgraded cards hit about 50% harder).</p>
    <div class="choice-row">
      <button class="choice-card" id="rest-heal">${glyphSvg("camp")}
        <b>Rest</b><span>Heal ${Math.round(run.maxHp * 0.3)} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3))})</span></button>
      <button class="choice-card" id="rest-upgrade" ${upgradable.length ? "" : "disabled"}>${glyphSvg("stoke")}
        <b>Sharpen</b><span>Upgrade 1 of ${upgradable.length} cards</span></button>
    </div>
    <div id="upgrade-list"></div>
  </div>`);
  document.getElementById("rest-heal").addEventListener("click", () => {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    sfx.heal(); showMap();
  });
  const upBtn = document.getElementById("rest-upgrade");
  if (upBtn) upBtn.addEventListener("click", () => {
    const list = document.getElementById("upgrade-list");
    list.innerHTML = `<div class="draft-row draft-row-small">${upgradable.slice(0, 8).map((c) => cardHtml(c)).join("")}</div>`;
    list.querySelectorAll(".card").forEach((el) => el.addEventListener("click", () => {
      const card = run.deck.find((c) => c.uid === Number(el.getAttribute("data-card-uid")));
      card.upgraded = true;
      toast(`${cardDef(card).name} — sharpened for good.`);
      sfx.card(); showMap();
    }));
  });
}

function showShop() {
  if (!shopStock) {
    shopStock = draftPool(rng, 3).map((card) => ({
      card, price: 45 + Math.floor(rng() * 40) + (cardDef(card).rarity === "rare" ? 45 : 0), sold: false,
    }));
  }
  show("shop — the tide merchant", `
  <div class="panel-wrap">
    <h2 class="panel-title">The tide merchant rows up, grinning.</h2>
    <p class="panel-sub">You carry <b>${run.gold} gold</b>. Cards join your deck at once.
    Or pay 50 gold to remove a card and keep the deck lean.</p>
    <div class="draft-row">
      ${shopStock.map((item) => item.sold
        ? '<div class="sold-slot">SOLD</div>'
        : cardHtml(item.card, { big: true, price: item.price, playable: run.gold >= item.price })).join("")}
    </div>
    <div class="choice-row">
      <button class="ghost-btn" id="shop-remove" ${run.gold >= 50 ? "" : "disabled"}>Remove a card — 50 gold</button>
      <button class="big-btn" id="shop-leave">Back to the climb</button>
    </div>
    <div id="remove-list"></div>
  </div>`);
  screenEl.querySelectorAll(".draft-row .card").forEach((el) => {
    el.addEventListener("click", () => {
      const item = shopStock.find((i) => i.card.uid === Number(el.getAttribute("data-card-uid")));
      if (!item || item.sold) return;
      if (run.gold < item.price) { toast("Not enough gold."); return; }
      run.gold -= item.price; item.sold = true; run.deck.push(item.card);
      sfx.coin(); showShop();
    });
  });
  document.getElementById("shop-leave").addEventListener("click", () => { shopStock = null; showMap(); });
  const removeBtn = document.getElementById("shop-remove");
  if (removeBtn) removeBtn.addEventListener("click", () => {
    const list = document.getElementById("remove-list");
    list.innerHTML = `<div class="draft-row draft-row-small">${run.deck.slice(0, 8).map((c) => cardHtml(c)).join("")}</div>`;
    list.querySelectorAll(".card").forEach((el) => el.addEventListener("click", () => {
      const uid = Number(el.getAttribute("data-card-uid"));
      run.deck = run.deck.filter((c) => c.uid !== uid);
      run.gold -= 50; sfx.coin(); showShop();
    }));
  });
}

function showEvent() {
  show("event — something in the water", `
  <div class="panel-wrap">
    <h2 class="panel-title">A ledger floats past, pages dry.</h2>
    <p class="panel-sub">Your name is written in it, in your own hand, dated tomorrow.
    The last line is blank. The water waits to see what you do.</p>
    <div class="choice-row">
      <button class="choice-card" id="event-read">${glyphSvg("scroll")}
        <b>Read the last page</b><span>Gain a rare card, lose 6 HP</span></button>
      <button class="choice-card" id="event-burn">${glyphSvg("flame")}
        <b>Burn it unread</b><span>Heal 10 HP, gain 30 gold</span></button>
      <button class="choice-card" id="event-sign">${glyphSvg("mark")}
        <b>Sign your name</b><span>+8 max HP, gain a relic if any remain</span></button>
    </div>
  </div>`);
  document.getElementById("event-read").addEventListener("click", () => {
    run.hp = Math.max(1, run.hp - 6);
    const rare = draftPool(rng, 3).find((c) => cardDef(c).rarity === "rare") || makeCard("executionersLamp");
    run.deck.push(rare);
    toast(`The page gives you ${cardDef(rare).name}.`);
    showMap();
  });
  document.getElementById("event-burn").addEventListener("click", () => {
    run.hp = Math.min(run.maxHp, run.hp + 10); run.gold += 30; sfx.coin(); showMap();
  });
  document.getElementById("event-sign").addEventListener("click", () => {
    run.maxHp += 8; run.hp += 8;
    const relic = randomRelic(rng, run.relics);
    if (relic) { run.relics.push(relic); toast(`Signed. Relic: ${RELIC_LIBRARY[relic].name}.`); }
    showMap();
  });
}

// ---------- Endings ----------
function showVictory() {
  sfx.win();
  show("dawn — the bell is silent", `
  <div class="title-wrap">
    <div class="title-lamp">${glyphSvg("dawn")}</div>
    <h1 class="win-title">DAWN, AT LAST</h1>
    <p class="title-sub">The Drowned Bell sinks quiet. Your lamp still burns,
    the ledger balances, and the sea gives the lighthouse back.</p>
    <div class="title-how">
      <span>HP left <b>${run.hp}/${run.maxHp}</b></span>
      <span>Deck <b>${run.deck.length} cards</b></span>
      <span>Relics <b>${run.relics.length}</b></span>
      <span>Foes felled <b>${run.kills}</b></span>
      <span>Cards played <b>${run.cardsPlayed}</b></span>
    </div>
    <button class="big-btn" id="again-btn">Climb again — a new road, a new deck</button>
  </div>`);
  document.getElementById("again-btn").addEventListener("click", () => { newRun(); showMap(); });
}

function showDeath() {
  show("the lamp goes out", `
  <div class="title-wrap">
    <div class="title-lamp dim">${glyphSvg("lamp")}</div>
    <h1 class="lose-title">THE LAMP<br>GOES OUT</h1>
    <p class="title-sub">Floor ${run.floor} of 7. The ledger closes on an
    unfinished line — but every run teaches the next keeper.</p>
    <div class="title-how">
      <span>Deck <b>${run.deck.length} cards</b></span>
      <span>Relics <b>${run.relics.length}</b></span>
      <span>Foes felled <b>${run.kills}</b></span>
      <span>Gold unspent <b>${run.gold}</b></span>
    </div>
    <button class="big-btn" id="again-btn">Light it again — new run</button>
  </div>`);
  document.getElementById("again-btn").addEventListener("click", () => { newRun(); showMap(); });
}

// ---------- Keyboard ----------
addEventListener("keydown", (event) => {
  if (!combat || combat.over) return;
  if (event.key === "e" || event.key === "E" || event.key === " ") { event.preventDefault(); doEndTurn(); }
  const n = Number(event.key);
  if (n >= 1 && n <= combat.hand.length) {
    const card = combat.hand[n - 1];
    if (canPlay(combat, card)) playSelected(card.uid, selectedEnemyUid);
    else toast("Not enough energy for that card.");
  }
});

// ---------- Staged states for screenshots (?shot=...) ----------
// These set up real game state through the same code paths a player reaches:
// a mid-fight hand with statuses up, the map mid-climb, a draft, the boss.
function stageShot(kind) {
  newRun();
  run.deck.push(makeCard("twinWicks"), makeCard("brassParry"), makeCard("flareUp"),
    makeCard("cinderStorm"), makeCard("heavyBell", true), makeCard("oilRain"),
    makeCard("sootVeil"), makeCard("ledgerMark"));
  run.relics.push("oilFlask", "emberHeart", "mothCharm");
  run.gold = 132;
  if (kind === "map") {
    run.floor = 3; run.hp = 54;
    const first = run.map.rows[0][1];
    first.done = true;
    const second = nodeById(run.map, first.links[0]);
    second.done = true;
    run.map.currentId = second.id;
    showMap();
    return;
  }
  if (kind === "draft") {
    run.floor = 2; run.hp = 61;
    pendingDraft = [makeCard("executionersLamp"), makeCard("oilRain"), makeCard("brightHeart")];
    showDraft(34, " Relic won: Ember Heart — Burn ticks deal +1 damage.");
    return;
  }
  if (kind === "boss") {
    run.floor = 7; run.hp = 47;
    const boss = spawnEnemy(rng, "drownedBell", 7, 0);
    boss.maxHp = 95; boss.hp = 63; boss.burn = 5; boss.oil = 2; boss.vuln = 1;
    boss.intentIndex = 0; // Flood toll: will attack 14
    const moth = spawnEnemy(rng, "sootMoth", 7, 1);
    moth.maxHp = 18; moth.hp = 9; moth.burn = 3; moth.intentIndex = 1; // will attack 5
    combat = startCombat(run, [boss, moth], rng);
    combat.turn = 4; combat.energy = 2; combat.block = 7;
    combat.hand = [makeCard("flareUp"), makeCard("wickSlash"), makeCard("guardLantern"),
      makeCard("executionersLamp"), makeCard("stoke")];
    combat.drawPile = run.deck.slice(0, 9);
    combat.discardPile = run.deck.slice(9, 14);
    selectedEnemyUid = boss.uid;
    combat.log = ["The Bell tolls. Oil it, flare the Burn, finish with the Lamp."];
    showCombat("final floor — THE DROWNED BELL");
    return;
  }
  // Default staged shot: mid-combat, the cover.
  run.floor = 3; run.hp = 54;
  const crab = spawnEnemy(rng, "tideCrab", 3, 0);
  crab.hp = 19; crab.maxHp = 28; crab.burn = 4; crab.oil = 2; crab.block = 0;
  crab.intentIndex = 1; // Claw snap: will attack 9
  const wraith = spawnEnemy(rng, "lamprey", 3, 1);
  wraith.hp = 16; wraith.maxHp = 24; wraith.weak = 1; wraith.vuln = 2;
  wraith.intentIndex = 0; // Latch on: will attack 8, cut to 6 by Weak
  combat = startCombat(run, [crab, wraith], rng);
  combat.turn = 3; combat.energy = 2; combat.block = 5; combat.strength = 1;
  combat.hand = [makeCard("kindle"), makeCard("twinWicks"), makeCard("brassParry"),
    makeCard("flareUp"), makeCard("heavyBell", true)];
  combat.drawPile = run.deck.slice(0, 8);
  combat.discardPile = run.deck.slice(8, 13);
  selectedEnemyUid = crab.uid;
  selectedCardUid = combat.hand[0].uid;
  combat.log = ["Kindle selected — the oiled Crab will burn for double."];
  showCombat("floor 3 battle — turn 3");
}

// ---------- Boot ----------
newRun();
const shot = params.get("shot");
if (shot) stageShot(shot);
else showTitle();
fitStage();
