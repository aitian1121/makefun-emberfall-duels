// Card artwork: hand-drawn SVG silhouettes per creature, tinted by school.
// No image files — every illustration is vector shapes over a gradient sky.
const SHAPES = {
  sprite: '<circle cx="50" cy="42" r="16"/><path d="M50 12 L58 34 L50 28 L42 34 Z"/><path d="M28 58 Q50 44 72 58 L64 80 Q50 70 36 80 Z"/><circle cx="44" cy="40" r="3" fill="#fff7e0"/><circle cx="56" cy="40" r="3" fill="#fff7e0"/>',
  wolf: '<path d="M18 66 L30 40 L44 30 L58 34 L78 26 L72 44 L82 52 L62 58 L58 78 L48 62 L34 78 L32 60 Z"/><path d="M30 40 L22 24 L38 32 Z"/><circle cx="66" cy="40" r="3" fill="#fff7e0"/>',
  knight: '<path d="M50 10 L66 22 L64 48 L50 58 L36 48 L34 22 Z"/><rect x="44" y="30" width="12" height="4" rx="2" fill="#fff7e0"/><path d="M30 58 L70 58 L76 88 L24 88 Z"/><path d="M50 62 L58 72 L50 84 L42 72 Z" fill="#fff7e0" opacity=".85"/>',
  golem: '<rect x="30" y="26" width="40" height="34" rx="8"/><rect x="18" y="36" width="14" height="34" rx="6"/><rect x="68" y="36" width="14" height="34" rx="6"/><rect x="34" y="62" width="12" height="24" rx="5"/><rect x="54" y="62" width="12" height="24" rx="5"/><circle cx="42" cy="40" r="4" fill="#ffe9a8"/><circle cx="58" cy="40" r="4" fill="#ffe9a8"/><path d="M38 52 L48 46 L56 54 L64 48" stroke="#ffe9a8" stroke-width="3" fill="none"/>',
  phoenix: '<path d="M50 30 Q30 8 12 18 Q26 30 24 46 Q36 40 44 48 Z"/><path d="M50 30 Q70 8 88 18 Q74 30 76 46 Q64 40 56 48 Z"/><ellipse cx="50" cy="56" rx="13" ry="20"/><path d="M42 74 Q50 92 58 74 L54 88 L50 80 L46 88 Z"/><circle cx="50" cy="34" r="9"/><path d="M58 34 L70 38 L58 42 Z"/>',
  dragon: '<path d="M50 44 Q22 16 8 26 Q22 38 20 54 Q34 46 44 54 Z"/><path d="M50 44 Q78 16 92 26 Q78 38 80 54 Q66 46 56 54 Z"/><path d="M38 52 Q50 40 62 52 L58 82 L50 74 L42 82 Z"/><path d="M42 40 L50 24 L58 40 L54 48 L46 48 Z"/><circle cx="46" cy="38" r="2.6" fill="#fff7e0"/><circle cx="54" cy="38" r="2.6" fill="#fff7e0"/>',
  acolyte: '<path d="M50 14 Q66 26 64 46 L36 46 Q34 26 50 14 Z"/><circle cx="50" cy="36" r="10" fill="#eaf7ff"/><path d="M28 88 Q32 56 50 52 Q68 56 72 88 Z"/><path d="M50 60 Q58 70 50 80 Q42 70 50 60 Z" fill="#bfeaff"/>',
  serpent: '<path d="M24 78 Q20 48 44 44 Q74 40 70 24 L84 14 L80 34 Q88 58 58 62 Q34 66 38 82 Z"/><circle cx="76" cy="24" r="3" fill="#eaf7ff"/><path d="M44 44 L38 30 L52 40 Z"/><path d="M58 62 L52 78 L66 66 Z"/>',
  duelist: '<circle cx="50" cy="26" r="12"/><path d="M34 88 Q38 48 50 44 Q62 48 66 88 Z"/><path d="M62 52 L88 30 L84 48 L66 62 Z"/><path d="M38 52 L18 66 L24 74 L42 62 Z"/><rect x="42" y="24" width="16" height="4" rx="2" fill="#eaf7ff"/>',
  leviathan: '<path d="M14 62 Q30 34 58 36 Q84 38 88 22 L92 48 Q80 70 48 70 Q24 70 14 62 Z"/><path d="M34 38 L28 20 L46 32 Z"/><path d="M56 36 L56 16 L70 32 Z"/><circle cx="76" cy="44" r="3.4" fill="#eaf7ff"/><path d="M18 78 Q32 70 46 78 Q60 86 74 78" stroke="#bfeaff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  sprout: '<path d="M50 46 Q34 22 16 28 Q24 48 46 50 Z"/><path d="M50 46 Q66 22 84 28 Q76 48 54 50 Z"/><ellipse cx="50" cy="68" rx="17" ry="20"/><circle cx="44" cy="64" r="3" fill="#eaffea"/><circle cx="56" cy="64" r="3" fill="#eaffea"/><path d="M42 76 Q50 82 58 76" stroke="#eaffea" stroke-width="3" fill="none" stroke-linecap="round"/>',
  stag: '<path d="M36 30 Q24 12 12 16 Q24 24 28 36 Z"/><path d="M64 30 Q76 12 88 16 Q76 24 72 36 Z"/><path d="M38 34 L62 34 L58 62 L50 74 L42 62 Z"/><path d="M30 88 Q36 66 50 64 Q64 66 70 88 Z"/><circle cx="44" cy="46" r="3" fill="#eaffea"/><circle cx="56" cy="46" r="3" fill="#eaffea"/>',
  treant: '<path d="M50 8 Q78 18 76 40 Q90 52 74 64 L60 58 L62 90 L52 90 L50 68 L46 90 L36 90 L40 58 L26 64 Q10 52 24 40 Q22 18 50 8 Z"/><circle cx="42" cy="42" r="3.4" fill="#ffe9a8"/><circle cx="58" cy="42" r="3.4" fill="#ffe9a8"/><path d="M42 56 Q50 62 58 56" stroke="#ffe9a8" stroke-width="3" fill="none"/>',
  moth: '<ellipse cx="30" cy="44" rx="20" ry="28" transform="rotate(-24 30 44)"/><ellipse cx="70" cy="44" rx="20" ry="28" transform="rotate(24 70 44)"/><ellipse cx="50" cy="54" rx="9" ry="26"/><circle cx="50" cy="28" r="8"/><path d="M44 22 Q34 8 24 10 M56 22 Q66 8 76 10" stroke="#eaffea" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="44" r="6" fill="#eaffea" opacity=".8"/><circle cx="70" cy="44" r="6" fill="#eaffea" opacity=".8"/>',
  reaver: '<path d="M50 12 L64 30 L60 56 L50 66 L40 56 L36 30 Z"/><circle cx="43" cy="36" r="3.4" fill="#f3e8ff"/><circle cx="57" cy="36" r="3.4" fill="#f3e8ff"/><path d="M28 88 Q34 62 50 60 Q66 62 72 88 Z"/><path d="M66 58 Q86 48 90 28 Q76 34 68 46 Z"/>',
  witch: '<path d="M50 6 L70 40 L30 40 Z"/><ellipse cx="50" cy="42" rx="30" ry="7"/><circle cx="50" cy="54" r="11" fill="#f3e8ff"/><path d="M30 92 Q36 64 50 62 Q64 64 70 92 Z"/><circle cx="74" cy="66" r="7" fill="#e2c6ff"/>',
  colossus: '<path d="M50 6 L62 26 L84 22 L72 42 L88 58 L66 62 L70 90 L54 78 L50 92 L44 76 L28 90 L32 62 L12 56 L28 42 L16 22 L38 26 Z"/><circle cx="50" cy="48" r="10" fill="#f3e8ff"/><circle cx="50" cy="48" r="5" fill="#7a3cff"/>',
  egg: '<ellipse cx="50" cy="56" rx="24" ry="32"/><path d="M30 48 L42 56 L52 46 L64 54 L72 46" stroke="#fff7e0" stroke-width="4" fill="none"/><circle cx="50" cy="70" r="7" fill="#ffb36b"/>',
  flame: '<path d="M50 8 Q70 34 66 56 Q62 78 50 84 Q38 78 34 56 Q30 34 50 8 Z"/><path d="M50 40 Q60 54 56 66 Q52 74 50 74 Q46 72 44 64 Q42 52 50 40 Z" fill="#ffe9a8"/>',
  burst: '<path d="M50 6 L58 34 L88 22 L66 44 L94 50 L66 58 L86 82 L58 68 L50 96 L42 68 L14 82 L34 58 L6 50 L34 44 L12 22 L42 34 Z"/><circle cx="50" cy="52" r="11" fill="#ffe9a8"/>',
  storm: '<ellipse cx="50" cy="36" rx="32" ry="18"/><path d="M52 44 L38 72 L50 72 L42 94 L68 62 L54 62 L64 44 Z" fill="#ffe9a8"/>',
  rain: '<ellipse cx="50" cy="32" rx="32" ry="17"/><path d="M28 58 L24 74 M44 58 L40 74 M60 58 L56 74 M74 56 L70 72" stroke="#bfeaff" stroke-width="5" stroke-linecap="round"/><path d="M36 82 Q50 74 64 82" stroke="#bfeaff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  insight: '<path d="M14 50 Q32 26 50 26 Q68 26 86 50 Q68 74 50 74 Q32 74 14 50 Z"/><circle cx="50" cy="50" r="14" fill="#eaf7ff"/><circle cx="50" cy="50" r="7" fill="#0b5f8a"/>',
  growth: '<path d="M50 90 L50 48" stroke="#b6ffc7" stroke-width="6" stroke-linecap="round"/><path d="M50 52 Q28 52 20 30 Q44 28 50 48 Z"/><path d="M50 44 Q72 44 80 22 Q56 20 50 40 Z"/><path d="M30 90 Q50 80 70 90" stroke="#b6ffc7" stroke-width="4" fill="none"/>',
  harvest: '<path d="M68 12 Q44 24 44 52 Q44 80 68 90 Q38 88 28 58 Q20 28 68 12 Z"/><circle cx="66" cy="66" r="8" fill="#e2c6ff"/>',
};

export function cardArtSvg(card, school) {
  const shape = SHAPES[card.art] || SHAPES.flame;
  const uid = card.id.replace(/[^a-z0-9]/gi, "");
  return `<svg viewBox="0 0 100 100" class="card-art-svg" aria-hidden="true">
    <defs><linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${school.glow}"/><stop offset=".55" stop-color="${school.hue}"/><stop offset="1" stop-color="${school.deep}"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#sky-${uid})"/>
    <circle cx="78" cy="20" r="11" fill="#ffffff" opacity=".35"/>
    <circle cx="20" cy="78" r="16" fill="#000000" opacity=".18"/>
    <path d="M0 84 Q26 70 50 82 Q76 94 100 80 L100 100 L0 100 Z" fill="#000000" opacity=".28"/>
    <g fill="#1b1026" opacity=".92">${shape}</g>
  </svg>`;
}

export function heroPortraitSvg(side) {
  const foe = side === "enemy";
  const robe = foe ? "#3b145e" : "#8a2b0c";
  const trim = foe ? "#b06bff" : "#ffb36b";
  const skin = foe ? "#d9c8ff" : "#ffd9b3";
  return `<svg viewBox="0 0 100 100" class="hero-svg" aria-hidden="true">
    <defs><radialGradient id="hero-${side}" cx=".5" cy=".35" r=".85">
      <stop offset="0" stop-color="${trim}"/><stop offset="1" stop-color="${robe}"/>
    </radialGradient></defs>
    <rect width="100" height="100" fill="url(#hero-${side})"/>
    <path d="M50 8 L68 34 L32 34 Z" fill="${robe}"/>
    <ellipse cx="50" cy="36" rx="26" ry="6" fill="${robe}"/>
    <circle cx="50" cy="48" r="14" fill="${skin}"/>
    <circle cx="45" cy="47" r="2.4" fill="#24102e"/><circle cx="55" cy="47" r="2.4" fill="#24102e"/>
    <path d="M44 56 Q50 60 56 56" stroke="#24102e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M24 100 Q30 68 50 64 Q70 68 76 100 Z" fill="${robe}"/>
    <path d="M50 66 L58 80 L50 94 L42 80 Z" fill="${trim}"/>
    <circle cx="80" cy="30" r="7" fill="${trim}" opacity=".9"/>
  </svg>`;
}

export function cardBackSvg() {
  return `<svg viewBox="0 0 100 140" class="card-back-svg" aria-hidden="true">
    <defs><linearGradient id="backg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5b21b6"/><stop offset=".55" stop-color="#2b1055"/><stop offset="1" stop-color="#7a1f08"/>
    </linearGradient></defs>
    <rect x="4" y="4" width="92" height="132" rx="10" fill="url(#backg)"/>
    <rect x="11" y="11" width="78" height="118" rx="8" fill="none" stroke="#ffb36b" stroke-width="2"/>
    <path d="M50 34 Q66 58 62 78 Q58 94 50 98 Q42 94 38 78 Q34 58 50 34 Z" fill="#ff7a2f"/>
    <path d="M50 58 Q58 70 55 82 Q52 88 50 88 Q47 86 45 80 Q43 70 50 58 Z" fill="#ffe9a8"/>
    <circle cx="50" cy="70" r="30" fill="none" stroke="#ffb36b" stroke-width="1.6" opacity=".7"/>
  </svg>`;
}
