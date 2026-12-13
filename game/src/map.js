// The run map: a branching climb up the flooded lighthouse, seven floors of
// rooms ending at the Drowned Bell. Every seed draws a different road.

export const ROOM_KINDS = {
  battle: { label: "Battle", art: "swords", hint: "Fight. Draft a card." },
  elite:  { label: "Elite",  art: "skull",  hint: "Hard fight. Win a relic." },
  rest:   { label: "Rest",   art: "camp",   hint: "Heal, or upgrade a card." },
  shop:   { label: "Shop",   art: "coin",   hint: "Spend gold on cards." },
  event:  { label: "Event",  art: "scroll", hint: "A strange choice." },
  boss:   { label: "BOSS",   art: "bell",   hint: "The Drowned Bell. End the run." },
};

export function generateMap(rng) {
  const rows = [];
  const rowKinds = [
    ["battle", "battle", "battle"],
    ["battle", "event", "battle", "shop"],
    ["elite", "battle", "rest", "battle"],
    ["battle", "shop", "event", "battle"],
    ["rest", "elite", "battle"],
    ["battle", "rest", "event"],
    ["boss"],
  ];
  rowKinds.forEach((kinds, r) => {
    const shuffled = [...kinds];
    if (r > 0 && r < rowKinds.length - 1) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    }
    rows.push(shuffled.map((kind, c) => ({
      id: `r${r}c${c}`, row: r, col: c, kind,
      x: (c + 0.5) / shuffled.length, y: r / (rowKinds.length - 1),
      done: false, links: [],
    })));
  });
  // Link each room to the nearest one or two rooms on the next floor.
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const next = [...rows[r + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.links.push(next[0].id);
      if (next[1] && Math.abs(next[1].x - node.x) < 0.34 && rng() < 0.75) node.links.push(next[1].id);
    }
    // Guarantee every room above is reachable from somewhere below.
    for (const above of rows[r + 1]) {
      const reachable = rows[r].some((n) => n.links.includes(above.id));
      if (!reachable) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - above.x) - Math.abs(b.x - above.x))[0];
        nearest.links.push(above.id);
      }
    }
  }
  return { rows, currentId: null, visited: [] };
}

export function nodeById(map, id) {
  for (const row of map.rows) for (const node of row) if (node.id === id) return node;
  return null;
}

export function reachableNodes(map) {
  if (!map.currentId) return map.rows[0];
  const current = nodeById(map, map.currentId);
  return current.links.map((id) => nodeById(map, id)).filter(Boolean);
}
