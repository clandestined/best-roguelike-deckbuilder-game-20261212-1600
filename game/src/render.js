// Rendering: builds the HTML for cards, enemies, the HUD and the map.
// main.js owns state and wires the clicks; this file only draws.

import { cardDef, RELIC_LIBRARY } from "./cards.js";
import { currentIntent, intentDamage } from "./enemies.js";
import { glyphSvg, creatureSvg, heroSvg, intentIcon } from "./art.js";
import { ROOM_KINDS, reachableNodes } from "./map.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

export function topBarHtml(run, screenLabel) {
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELIC_LIBRARY[id].name)}: ${esc(RELIC_LIBRARY[id].text)}">${glyphSvg(RELIC_LIBRARY[id].art)}<small>${esc(RELIC_LIBRARY[id].name)}</small></span>`).join("");
  return `
    <div class="brand"><span class="brand-lamp">${glyphSvg("lamp")}</span>
      <div><strong>THE LANTERN LEDGER</strong><small>${esc(screenLabel)}</small></div></div>
    <div class="hud-stats">
      <span class="hud-chip hp-chip">HP <b>${run.hp}/${run.maxHp}</b></span>
      <span class="hud-chip gold-chip">Gold <b>${run.gold}</b></span>
      <span class="hud-chip">Floor <b>${run.floor}/7</b></span>
      <span class="hud-chip">Deck <b>${run.deck.length}</b> cards</span>
    </div>
    <div class="relic-row">${relics || '<span class="relic-none">No relics yet — beat an Elite</span>'}</div>`;
}

const KIND_CLASS = { Attack: "kind-attack", Skill: "kind-skill", Power: "kind-power" };

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const cls = ["card", KIND_CLASS[def.kind], `rarity-${def.rarity}`];
  if (opts.playable === false) cls.push("unplayable");
  if (opts.selected) cls.push("selected");
  if (opts.big) cls.push("card-big");
  return `
  <button type="button" class="${cls.join(" ")}" data-card-uid="${card.uid}"
      ${opts.attrs || ""} aria-label="${esc(def.name)}, cost ${def.cost}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art">${glyphSvg(def.art)}</span>
    <span class="card-kind">${def.kind}${def.exhaust ? " · Exhaust" : ""}</span>
    <span class="card-text">${esc(def.text)}</span>
    ${opts.price ? `<span class="card-price">${opts.price} gold</span>` : ""}
  </button>`;
}

export function statusChips(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`<span class="chip chip-block">Block ${entity.block}</span>`);
  if (entity.burn > 0) chips.push(`<span class="chip chip-burn">Burn ${entity.burn}${entity.oil > 0 ? " x2" : ""}</span>`);
  if (entity.oil > 0) chips.push(`<span class="chip chip-oil">Oil ${entity.oil}</span>`);
  if (entity.weak > 0) chips.push(`<span class="chip chip-weak">Weak ${entity.weak}</span>`);
  if (entity.vuln > 0) chips.push(`<span class="chip chip-vuln">Vulnerable ${entity.vuln}</span>`);
  if (entity.strength > 0) chips.push(`<span class="chip chip-str">Strength +${entity.strength}</span>`);
  if (isPlayer && entity.powers) for (const p of entity.powers)
    chips.push(`<span class="chip chip-power">${p === "mantle" ? "Iron Mantle" : "Bright Heart"}</span>`);
  return chips.join("");
}

export function intentHtml(enemy) {
  const intent = currentIntent(enemy);
  const dmg = intentDamage(enemy);
  const big = intent.kind === "attack" || intent.kind === "drain"
    ? `${dmg}${intent.hits ? ` (${intent.amount + enemy.strength} x ${intent.hits})` : ""}`
    : intent.kind === "block" ? `+${intent.amount}` : intent.label.split(":").pop().trim();
  const verb = { attack: "will attack", drain: "will drain", block: "will block",
    buff: "will buff", debuff: "will debuff", summon: "will summon" }[intent.kind];
  return `
  <div class="intent intent-${intent.kind}" title="${esc(intent.label)}">
    <span class="intent-icon">${intentIcon(intent.kind)}</span>
    <span class="intent-main"><b>${esc(big)}</b><small>${verb}</small></span>
  </div>`;
}

export function enemyHtml(enemy, selected) {
  const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  return `
  <div class="enemy ${enemy.hp <= 0 ? "enemy-dead" : ""} ${selected ? "enemy-target" : ""}"
       data-enemy-uid="${enemy.uid}" role="button" tabindex="0"
       aria-label="${esc(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} health">
    ${enemy.hp > 0 ? intentHtml(enemy) : ""}
    <div class="enemy-art">${creatureSvg(enemy.art)}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
      <span>${enemy.hp} / ${enemy.maxHp} HP</span></div>
    <div class="chip-row">${statusChips(enemy)}</div>
  </div>`;
}

export function heroHtml(run, combat) {
  const pct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `
  <div class="hero" id="hero">
    <div class="hero-art">${heroSvg()}</div>
    <div class="enemy-name">Mara, Lantern Keeper</div>
    <div class="hpbar hpbar-hero"><div class="hpfill" style="width:${pct}%"></div>
      <span>${run.hp} / ${run.maxHp} HP</span></div>
    <div class="chip-row">${statusChips(combat, true)}</div>
  </div>`;
}

export function mapHtml(run) {
  const map = run.map;
  const reachable = new Set(reachableNodes(map).map((n) => n.id));
  const W = 880, H = 560;
  const pos = (node) => ({ x: 60 + node.x * (W - 120), y: H - 52 - node.y * (H - 118) });
  let lines = "";
  for (const row of map.rows) for (const node of row) {
    const a = pos(node);
    for (const linkId of node.links) {
      const target = map.rows.flat().find((n) => n.id === linkId);
      const b = pos(target);
      const lit = node.id === map.currentId && reachable.has(linkId);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${lit ? "map-line-lit" : ""}"/>`;
    }
  }
  let nodes = "";
  for (const row of map.rows) for (const node of row) {
    const p = pos(node);
    const state = node.id === map.currentId ? "node-current"
      : node.done ? "node-done" : reachable.has(node.id) ? "node-open" : "node-locked";
    nodes += `
    <g class="map-node ${state} node-${node.kind}" data-node-id="${node.id}"
       transform="translate(${p.x},${p.y})" role="button" tabindex="0">
      <circle r="${node.kind === "boss" ? 31 : 24}" class="node-disc"/>
      <g class="node-glyph" transform="translate(-15,-15) scale(0.3)">${glyphSvg(ROOM_KINDS[node.kind].art).replace(/<\/?svg[^>]*>/g, "")}</g>
      <text y="40" class="node-label">${ROOM_KINDS[node.kind].label}</text>
    </g>`;
  }
  return `
  <div class="map-wrap">
    <div class="map-side">
      <h2>Climb the flooded lighthouse</h2>
      <p>Seven floors of rooms. Pick a lit room to enter it — battles draft
      new cards, elites drop relics, and the road ends at the Drowned Bell.</p>
      <ul class="legend">
        ${Object.values(ROOM_KINDS).map((r) => `<li><span class="legend-icon">${glyphSvg(r.art)}</span><b>${r.label}</b> ${r.hint}</li>`).join("")}
      </ul>
      <p class="combo-note">Combo to hunt: <b>Oil Splash</b> then <b>Kindle</b> —
      oiled foes take double Burn, and <b>Flare Up</b> doubles the stack.</p>
    </div>
    <svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Run map">
      ${lines}${nodes}
      <text x="70" y="26" class="map-title">THE ROAD UP</text>
    </svg>
  </div>`;
}
