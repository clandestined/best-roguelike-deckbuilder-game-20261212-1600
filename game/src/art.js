// All art is hand-drawn inline SVG: card glyphs, room icons and creatures.
// No emoji, no external images — warm ink on parchment, amber lamplight.

const P = {
  ink: "#2b1a12", amber: "#e8a33d", flame: "#d96f2e", cream: "#f3e3c2",
  teal: "#3f7d74", rust: "#a84a32", plum: "#4a2c3a", sage: "#7d8c5c",
};

function svg(inner, viewBox = "0 0 100 100") {
  return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

export function glyphSvg(key) {
  const g = {
    slash: `<path d="M22 82 L72 20 L82 14 L76 26 L30 88 Z" fill="${P.amber}"/><path d="M18 70 L34 86 L26 94 L12 80 Z" fill="${P.ink}"/><path d="M30 60 Q55 55 78 30" stroke="${P.cream}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    shield: `<path d="M50 10 L82 20 V48 Q82 76 50 92 Q18 76 18 48 V20 Z" fill="${P.teal}"/><path d="M50 20 L72 27 V48 Q72 68 50 80 Q28 68 28 48 V27 Z" fill="${P.cream}"/><circle cx="50" cy="48" r="10" fill="${P.amber}"/>`,
    oil: `<path d="M42 14 h16 v10 l8 12 v44 a10 10 0 0 1 -10 10 H44 a10 10 0 0 1 -10 -10 V36 l8 -12 Z" fill="${P.plum}"/><path d="M38 58 Q50 48 62 58 V78 a6 6 0 0 1 -6 6 H44 a6 6 0 0 1 -6 -6 Z" fill="${P.amber}"/><circle cx="50" cy="70" r="5" fill="${P.flame}"/>`,
    flame: `<path d="M50 6 Q66 30 74 48 Q82 72 64 86 Q50 96 36 86 Q18 72 28 46 Q34 32 44 22 Q42 36 50 42 Q46 24 50 6 Z" fill="${P.flame}"/><path d="M50 44 Q60 58 58 70 Q56 82 46 80 Q36 76 40 62 Q43 52 50 44 Z" fill="${P.amber}"/>`,
    twin: `<path d="M34 88 Q30 50 38 18 Q48 48 44 88 Z" fill="${P.flame}"/><path d="M62 88 Q58 50 66 18 Q76 48 72 88 Z" fill="${P.amber}"/><rect x="26" y="86" width="52" height="7" rx="3" fill="${P.ink}"/>`,
    parry: `<path d="M26 84 L66 24" stroke="${P.cream}" stroke-width="9" stroke-linecap="round"/><path d="M74 84 L40 30" stroke="${P.amber}" stroke-width="9" stroke-linecap="round"/><circle cx="54" cy="52" r="9" fill="${P.flame}"/>`,
    veil: `<path d="M14 78 Q30 30 50 22 Q72 30 86 78 Q68 64 50 72 Q32 64 14 78 Z" fill="${P.plum}"/><circle cx="38" cy="48" r="5" fill="${P.cream}"/><circle cx="62" cy="48" r="5" fill="${P.cream}"/>`,
    mark: `<circle cx="50" cy="50" r="30" fill="none" stroke="${P.rust}" stroke-width="8"/><path d="M50 26 V74 M26 50 H74" stroke="${P.rust}" stroke-width="8"/>`,
    bell: `<path d="M50 12 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 M30 74 Q30 36 50 30 Q70 36 70 74 L78 84 H22 Z" fill="${P.amber}"/><circle cx="50" cy="90" r="6" fill="${P.ink}"/><path d="M38 50 Q50 44 62 50" stroke="${P.ink}" stroke-width="5" fill="none"/>`,
    flare: `<circle cx="50" cy="54" r="16" fill="${P.amber}"/><g stroke="${P.flame}" stroke-width="7" stroke-linecap="round"><path d="M50 12 V28"/><path d="M18 30 L30 40"/><path d="M82 30 L70 40"/><path d="M12 62 H28"/><path d="M88 62 H72"/></g>`,
    rain: `<path d="M26 40 a18 14 0 0 1 34 -8 a16 13 0 0 1 16 14 q0 10 -14 10 H34 q-14 0 -8 -16 Z" fill="${P.teal}"/><g stroke="${P.amber}" stroke-width="6" stroke-linecap="round"><path d="M34 66 l-4 12"/><path d="M52 66 l-4 12"/><path d="M70 66 l-4 12"/></g>`,
    storm: `<path d="M20 84 Q14 44 44 30 Q40 52 58 44 Q86 34 82 66 Q78 88 52 88 Z" fill="${P.rust}"/><path d="M56 18 L40 48 h12 L44 76 L70 40 H56 Z" fill="${P.amber}"/>`,
    stoke: `<circle cx="50" cy="50" r="30" fill="${P.amber}"/><path d="M50 28 L60 50 L50 72 L40 50 Z" fill="${P.flame}"/><circle cx="50" cy="50" r="7" fill="${P.cream}"/>`,
    mantle: `<path d="M30 88 V40 Q30 16 50 12 Q70 16 70 40 V88 L58 78 L50 88 L42 78 Z" fill="${P.teal}"/><path d="M50 26 q10 14 0 26 q-10 -12 0 -26" fill="${P.amber}"/>`,
    heart: `<path d="M50 86 Q16 60 20 36 Q24 16 42 20 Q50 22 50 32 Q50 22 58 20 Q76 16 80 36 Q84 60 50 86 Z" fill="${P.rust}"/><path d="M50 34 q8 12 0 24 q-8 -12 0 -24" fill="${P.amber}"/>`,
    dawn: `<circle cx="50" cy="58" r="20" fill="${P.amber}"/><path d="M10 82 H90" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><g stroke="${P.flame}" stroke-width="6" stroke-linecap="round"><path d="M50 16 V28"/><path d="M20 32 L28 42"/><path d="M80 32 L72 42"/></g>`,
    lamp: `<rect x="34" y="30" width="32" height="44" rx="8" fill="${P.ink}"/><rect x="40" y="38" width="20" height="28" rx="5" fill="${P.amber}"/><path d="M50 44 q7 10 0 18 q-7 -8 0 -18" fill="${P.flame}"/><path d="M38 30 Q50 12 62 30" stroke="${P.ink}" stroke-width="6" fill="none"/><rect x="30" y="74" width="40" height="8" rx="4" fill="${P.ink}"/>`,
    mirror: `<circle cx="38" cy="50" r="24" fill="${P.teal}"/><circle cx="62" cy="50" r="24" fill="${P.amber}" opacity="0.85"/><path d="M38 36 q8 12 0 26 q-8 -14 0 -26" fill="${P.cream}"/>`,
    keeper: `<circle cx="50" cy="30" r="14" fill="${P.cream}"/><path d="M28 88 Q32 52 50 48 Q68 52 72 88 Z" fill="${P.plum}"/><rect x="64" y="52" width="18" height="24" rx="4" fill="${P.amber}"/>`,
    salt: `<path d="M12 76 Q32 60 50 72 Q68 60 88 76 L88 88 H12 Z" fill="${P.cream}"/><g fill="${P.teal}"><circle cx="30" cy="48" r="5"/><circle cx="50" cy="38" r="5"/><circle cx="70" cy="48" r="5"/></g>`,
    key: `<circle cx="34" cy="38" r="18" fill="none" stroke="${P.amber}" stroke-width="9"/><path d="M46 52 L80 86 M66 72 l12 -6 M76 82 l10 -5" stroke="${P.amber}" stroke-width="9" stroke-linecap="round"/>`,
    flask: `<path d="M42 12 h16 M46 12 v18 L30 70 a10 10 0 0 0 10 14 h20 a10 10 0 0 0 10 -14 L54 30 V12" fill="none" stroke="${P.teal}" stroke-width="7"/><path d="M36 62 h28 l6 12 a6 6 0 0 1 -6 8 H36 a6 6 0 0 1 -6 -8 Z" fill="${P.amber}"/>`,
    moth: `<ellipse cx="50" cy="56" rx="9" ry="26" fill="${P.ink}"/><path d="M44 40 Q12 16 12 44 Q12 66 44 58 Z" fill="${P.sage}"/><path d="M56 40 Q88 16 88 44 Q88 66 56 58 Z" fill="${P.sage}"/><circle cx="50" cy="28" r="9" fill="${P.ink}"/><path d="M44 22 Q34 8 26 10 M56 22 Q66 8 74 10" stroke="${P.ink}" stroke-width="4" fill="none"/>`,
    ember: `<path d="M50 10 Q78 42 72 68 Q66 90 48 90 Q28 90 26 64 Q24 40 50 10 Z" fill="${P.rust}"/><circle cx="50" cy="64" r="13" fill="${P.amber}"/>`,
    coin: `<circle cx="50" cy="50" r="34" fill="${P.amber}"/><circle cx="50" cy="50" r="25" fill="none" stroke="${P.ink}" stroke-width="4"/><path d="M38 62 Q50 38 62 62 M42 54 H58" stroke="${P.ink}" stroke-width="6" fill="none"/>`,
    boots: `<path d="M30 14 h20 v40 l26 14 v14 H30 Z" fill="${P.rust}"/><path d="M30 68 h46 v14 H30 Z" fill="${P.ink}"/>`,
    lens: `<circle cx="44" cy="44" r="28" fill="${P.teal}" opacity="0.75"/><circle cx="44" cy="44" r="28" fill="none" stroke="${P.ink}" stroke-width="7"/><path d="M64 64 L88 88" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/>`,
    wick: `<path d="M50 88 V44" stroke="${P.ink}" stroke-width="8"/><path d="M50 8 Q66 28 58 42 Q50 52 42 42 Q34 28 50 8 Z" fill="${P.flame}"/><rect x="28" y="86" width="44" height="8" rx="4" fill="${P.amber}"/>`,
    swords: `<path d="M24 20 L70 66 M76 20 L30 66" stroke="${P.cream}" stroke-width="9" stroke-linecap="round"/><path d="M18 74 l12 -12 M82 74 L70 62" stroke="${P.amber}" stroke-width="9" stroke-linecap="round"/>`,
    skull: `<path d="M26 44 a24 22 0 1 1 48 0 q0 16 -10 20 v14 H36 V64 q-10 -4 -10 -20 Z" fill="${P.cream}"/><circle cx="39" cy="48" r="7" fill="${P.ink}"/><circle cx="61" cy="48" r="7" fill="${P.ink}"/><path d="M50 56 l-5 10 h10 Z" fill="${P.ink}"/>`,
    camp: `<path d="M50 18 L88 82 H12 Z" fill="${P.sage}"/><path d="M50 46 L68 82 H32 Z" fill="${P.ink}"/><path d="M50 58 q8 10 0 18 q-8 -8 0 -18" fill="${P.amber}"/>`,
    scroll: `<rect x="24" y="16" width="52" height="68" rx="8" fill="${P.cream}"/><path d="M36 34 h28 M36 48 h28 M36 62 h18" stroke="${P.rust}" stroke-width="6" stroke-linecap="round"/>`,
  };
  return svg(g[key] || g.flame);
}

export function heroSvg() {
  return svg(`
    <ellipse cx="100" cy="238" rx="62" ry="12" fill="#000" opacity="0.35"/>
    <path d="M62 238 Q58 140 78 96 Q100 78 122 96 Q142 140 138 238 Z" fill="${P.plum}"/>
    <path d="M78 238 Q84 150 100 118 Q116 150 122 238 Z" fill="#5d3a4a"/>
    <circle cx="100" cy="76" r="30" fill="#e8c39a"/>
    <path d="M66 70 Q70 34 100 32 Q130 34 134 70 L122 62 Q100 50 78 62 Z" fill="${P.ink}"/>
    <circle cx="89" cy="78" r="4" fill="${P.ink}"/><circle cx="111" cy="78" r="4" fill="${P.ink}"/>
    <path d="M90 94 Q100 100 110 94" stroke="${P.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M126 118 Q156 128 162 156" stroke="${P.plum}" stroke-width="18" fill="none" stroke-linecap="round"/>
    <rect x="146" y="150" width="38" height="52" rx="9" fill="${P.ink}"/>
    <rect x="153" y="159" width="24" height="34" rx="6" fill="${P.amber}"/>
    <path d="M165 166 q9 13 0 24 q-9 -11 0 -24" fill="${P.flame}"/>
    <circle cx="165" cy="176" r="34" fill="${P.amber}" opacity="0.22"/>
    <path d="M74 118 Q48 140 46 176" stroke="${P.plum}" stroke-width="18" fill="none" stroke-linecap="round"/>
    <rect x="82" y="150" width="36" height="10" rx="5" fill="${P.amber}"/>`, "0 0 200 250");
}

export function creatureSvg(key) {
  const bodies = {
    rat: `<ellipse cx="100" cy="150" rx="66" ry="46" fill="#6b5a52"/><circle cx="152" cy="122" r="30" fill="#7d6a60"/><circle cx="140" cy="94" r="14" fill="#a88a7d"/><circle cx="140" cy="94" r="7" fill="#d9a08f"/><circle cx="160" cy="118" r="5" fill="${P.ink}"/><path d="M178 132 q14 4 10 12 q-10 6 -20 0" fill="#d9a08f"/><path d="M36 160 Q4 150 8 118" stroke="#a88a7d" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M70 196 v14 M128 196 v14" stroke="#55463f" stroke-width="12" stroke-linecap="round"/><path d="M58 128 q20 -14 44 -6" stroke="#4c3f39" stroke-width="7" fill="none"/>`,
    moth: `<ellipse cx="100" cy="138" rx="20" ry="58" fill="#3a2c33"/><path d="M86 104 Q14 44 16 118 Q18 176 88 152 Z" fill="#8c7a5c"/><path d="M114 104 Q186 44 184 118 Q182 176 112 152 Z" fill="#8c7a5c"/><circle cx="52" cy="112" r="15" fill="${P.plum}"/><circle cx="148" cy="112" r="15" fill="${P.plum}"/><circle cx="52" cy="112" r="6" fill="${P.amber}"/><circle cx="148" cy="112" r="6" fill="${P.amber}"/><circle cx="100" cy="76" r="20" fill="#3a2c33"/><circle cx="92" cy="74" r="5" fill="${P.amber}"/><circle cx="108" cy="74" r="5" fill="${P.amber}"/><path d="M88 60 Q70 30 52 34 M112 60 Q130 30 148 34" stroke="#3a2c33" stroke-width="6" fill="none"/>`,
    crab: `<ellipse cx="100" cy="148" rx="62" ry="44" fill="${P.rust}"/><path d="M52 128 Q100 104 148 128" stroke="#7d3420" stroke-width="8" fill="none"/><circle cx="82" cy="104" r="9" fill="${P.cream}"/><circle cx="118" cy="104" r="9" fill="${P.cream}"/><circle cx="82" cy="104" r="4" fill="${P.ink}"/><circle cx="118" cy="104" r="4" fill="${P.ink}"/><circle cx="30" cy="104" r="26" fill="#c25a3a"/><path d="M14 92 Q30 104 46 92 L40 116 Q30 108 20 116 Z" fill="${P.cream}"/><circle cx="170" cy="104" r="26" fill="#c25a3a"/><path d="M154 92 Q170 104 186 92 L180 116 Q170 108 160 116 Z" fill="${P.cream}"/><path d="M52 188 l-22 22 M82 194 l-10 24 M118 194 l10 24 M148 188 l22 22" stroke="#7d3420" stroke-width="10" stroke-linecap="round"/>`,
    lamprey: `<path d="M100 30 Q142 80 132 150 Q126 202 100 222 Q74 202 68 150 Q58 80 100 30 Z" fill="#5c6e5a"/><ellipse cx="100" cy="86" rx="30" ry="24" fill="#d9c9a8"/><ellipse cx="100" cy="86" rx="18" ry="13" fill="#7d3420"/><g fill="${P.cream}"><path d="M86 76 l5 10 l5 -10 Z"/><path d="M98 74 l5 10 l5 -10 Z"/><path d="M110 76 l5 10 l5 -10 Z"/></g><circle cx="70" cy="56" r="6" fill="${P.amber}"/><circle cx="130" cy="56" r="6" fill="${P.amber}"/><path d="M76 150 q24 14 48 0 M80 180 q20 12 40 0" stroke="#42513f" stroke-width="7" fill="none"/>`,
    wraith: `<path d="M100 22 Q148 44 144 118 L156 214 L124 188 L100 218 L76 188 L44 214 L56 118 Q52 44 100 22 Z" fill="#4a3b52"/><ellipse cx="100" cy="86" rx="34" ry="40" fill="#d8cfc0"/><circle cx="86" cy="82" r="8" fill="${P.ink}"/><circle cx="114" cy="82" r="8" fill="${P.ink}"/><ellipse cx="100" cy="108" rx="9" ry="14" fill="${P.ink}"/><path d="M58 140 Q30 160 36 190 M142 140 Q170 160 164 190" stroke="#4a3b52" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="100" cy="160" r="16" fill="${P.amber}"/><path d="M100 146 q8 12 0 24 q-8 -12 0 -24" fill="${P.flame}"/>`,
    golem: `<rect x="52" y="84" width="96" height="104" rx="26" fill="#33231c"/><circle cx="100" cy="58" r="34" fill="#423026"/><circle cx="86" cy="56" r="7" fill="${P.amber}"/><circle cx="114" cy="56" r="7" fill="${P.amber}"/><path d="M82 78 Q100 70 118 78" stroke="${P.amber}" stroke-width="6" fill="none"/><rect x="14" y="96" width="38" height="86" rx="18" fill="#33231c"/><rect x="148" y="96" width="38" height="86" rx="18" fill="#33231c"/><path d="M70 120 q14 22 4 44 M126 112 q-10 28 6 50" stroke="${P.amber}" stroke-width="7" fill="none" opacity="0.8"/><ellipse cx="100" cy="224" rx="58" ry="10" fill="#1d130e"/>`,
    boss: `<path d="M100 14 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20 M44 196 Q40 84 100 62 Q160 84 156 196 L176 220 H24 Z" fill="#8a6a34"/><path d="M56 190 Q54 100 100 80 Q146 100 144 190" fill="#a8823f"/><circle cx="78" cy="128" r="10" fill="${P.ink}"/><circle cx="122" cy="128" r="10" fill="${P.ink}"/><circle cx="78" cy="128" r="4" fill="${P.amber}"/><circle cx="122" cy="128" r="4" fill="${P.amber}"/><path d="M70 168 Q100 150 130 168" stroke="${P.ink}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M40 120 Q14 150 24 196 M160 120 Q186 150 176 196" stroke="#6e5527" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="100" cy="232" r="13" fill="${P.ink}"/><path d="M62 96 q38 -16 76 0" stroke="#5d471f" stroke-width="8" fill="none"/>`,
  };
  return svg(`<ellipse cx="100" cy="232" rx="64" ry="11" fill="#000" opacity="0.35"/>${bodies[key] || bodies.rat}`, "0 0 200 250");
}

export function intentIcon(kind) {
  const icons = {
    attack: `<path d="M14 86 L66 20 L80 12 L74 28 L28 92 Z" fill="${P.rust}"/><path d="M12 68 L32 88 L22 98 L4 78 Z" fill="${P.ink}"/>`,
    drain: `<path d="M50 8 Q82 46 82 68 a32 32 0 1 1 -64 0 Q18 46 50 8 Z" fill="${P.rust}"/>`,
    block: `<path d="M50 8 L84 18 V48 Q84 78 50 94 Q16 78 16 48 V18 Z" fill="${P.teal}"/>`,
    buff: `<path d="M50 10 L86 58 H62 V92 H38 V58 H14 Z" fill="${P.sage}"/>`,
    debuff: `<path d="M50 92 L14 44 H38 V10 H62 V44 H86 Z" fill="${P.plum}"/>`,
    summon: `<circle cx="50" cy="38" r="20" fill="${P.amber}"/><path d="M18 92 Q24 62 50 62 Q76 62 82 92 Z" fill="${P.amber}"/>`,
  };
  return svg(icons[kind] || icons.attack);
}
