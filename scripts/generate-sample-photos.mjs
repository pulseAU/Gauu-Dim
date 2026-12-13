// Draws the invented sample "photos" used by the demo tasks. Original artwork, no outside images.
// Run:  node scripts/generate-sample-photos.mjs   (writes public/sample-photos/<category>-<1..4>.svg)
import { mkdirSync, writeFileSync } from "node:fs";

const W = 640, H = 480, FLOOR = 335;
const PALETTES = [
  { wall: "#f4e6d3", wall2: "#ead3b8", floor: "#c9a37a", floor2: "#b08860", accent: "#e07a5f", dark: "#3d405b", light: "#fff8ee" },
  { wall: "#dfeaf1", wall2: "#c8dbe7", floor: "#a9b9c6", floor2: "#8fa2b2", accent: "#2a9d8f", dark: "#264653", light: "#f6fbff" },
  { wall: "#e8f0e1", wall2: "#d5e3cb", floor: "#c1b08f", floor2: "#a8966f", accent: "#6a994e", dark: "#31412d", light: "#fbfff6" },
  { wall: "#ece4f2", wall2: "#d9cde6", floor: "#9a8fb0", floor2: "#82789a", accent: "#f2a65a", dark: "#2b2d42", light: "#fffaf3" },
];

const r = (n) => Math.round(n * 10) / 10;
const shadow = (cx, cy, rx, ry, o = 0.22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}"/>`;

function room(p, withWindow = true, v = 0) {
  const wx = 380 + (v % 2) * 40;
  return `
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.wall}"/><stop offset="1" stop-color="${p.wall2}"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.floor}"/><stop offset="1" stop-color="${p.floor2}"/></linearGradient>
  <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect width="${W}" height="${FLOOR}" fill="url(#wall)"/>
<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="url(#floor)"/>
<rect y="${FLOOR - 8}" width="${W}" height="8" fill="#000" opacity="0.07"/>
${withWindow ? `<g><rect x="${wx}" y="52" width="170" height="150" rx="4" fill="#cfe8f7"/><rect x="${wx}" y="52" width="170" height="150" rx="4" fill="url(#glow)"/><path d="M${wx + 85} 52V202M${wx} 127H${wx + 170}" stroke="${p.light}" stroke-width="7"/><rect x="${wx}" y="52" width="170" height="150" rx="4" fill="none" stroke="${p.light}" stroke-width="7"/></g>` : ""}`;
}

function box(x, y, w, h, p, tone = 0) {
  const c = ["#c9975f", "#d3a46c", "#b98550"][tone % 3];
  return `<g>${shadow(x + w / 2, y + h + 3, w * 0.62, 7, 0.2)}
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>
<rect x="${x}" y="${y}" width="${w}" height="${h * 0.16}" fill="#fff" opacity="0.18"/>
<rect x="${x + w / 2 - 9}" y="${y}" width="18" height="${h}" fill="#e8d2a8" opacity="0.85"/>
<rect x="${x + w * 0.1}" y="${y + h * 0.58}" width="${w * 0.22}" height="${h * 0.2}" fill="#fff" opacity="0.8"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#000" opacity="0.18"/></g>`;
}

function plant(x, y, s, p, tone = 0) {
  const leaf = ["#4f8a4b", "#6a994e", "#3f7d5c"][tone % 3];
  const leaves = [-50, -25, 0, 25, 50].map((a, i) =>
    `<ellipse cx="0" cy="${-46 - (i % 2) * 8}" rx="11" ry="${28 + (i % 3) * 5}" fill="${leaf}" transform="rotate(${a})" opacity="${0.88 + (i % 2) * 0.1}"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 4, 38, 8, 0.2)}
<path d="M-28 -28H28L22 4H-22Z" fill="${p.accent}"/><rect x="-30" y="-34" width="60" height="9" rx="3" fill="${p.accent}"/><rect x="-30" y="-34" width="60" height="9" rx="3" fill="#fff" opacity="0.18"/>
<g transform="translate(0 -32)">${leaves}</g></g>`;
}

function sofa(x, y, w, p) {
  return `<g>${shadow(x + w / 2, y + 90, w * 0.55, 9, 0.2)}
<rect x="${x}" y="${y + 20}" width="${w}" height="60" rx="14" fill="${p.accent}"/>
<rect x="${x + 14}" y="${y}" width="${w - 28}" height="58" rx="14" fill="${p.accent}"/>
<rect x="${x + 14}" y="${y}" width="${w - 28}" height="58" rx="14" fill="#fff" opacity="0.14"/>
<rect x="${x - 8}" y="${y + 26}" width="30" height="62" rx="12" fill="${p.accent}"/><rect x="${x + w - 22}" y="${y + 26}" width="30" height="62" rx="12" fill="${p.accent}"/>
<rect x="${x + 20}" y="${y + 36}" width="${w - 40}" height="44" rx="10" fill="#000" opacity="0.1"/>
<rect x="${x + 10}" y="${y + 86}" width="8" height="12" fill="${p.dark}"/><rect x="${x + w - 18}" y="${y + 86}" width="8" height="12" fill="${p.dark}"/></g>`;
}

const scenes = {
  moving(p, v) {
    const layouts = [
      [[70, 255, 110, 80], [190, 280, 90, 55], [95, 190, 80, 65], [300, 250, 120, 85]],
      [[60, 270, 100, 65], [170, 245, 110, 90], [175, 170, 85, 75], [310, 285, 85, 52]],
      [[90, 262, 120, 73], [220, 285, 80, 50], [105, 185, 90, 77], [330, 240, 105, 95]],
      [[50, 245, 115, 90], [175, 275, 95, 60], [290, 255, 110, 80], [305, 175, 80, 80]],
    ][v];
    return room(p, true, v) + sofa(430, 220, 170, p) + layouts.map((b, i) => box(b[0], b[1], b[2], b[3], p, i + v)).join("");
  },
  cleaning(p, v) {
    const spark = (x, y, s) => `<path d="M${x} ${y - 14 * s}L${x + 4 * s} ${y - 4 * s}L${x + 14 * s} ${y}L${x + 4 * s} ${y + 4 * s}L${x} ${y + 14 * s}L${x - 4 * s} ${y + 4 * s}L${x - 14 * s} ${y}L${x - 4 * s} ${y - 4 * s}Z" fill="#fff" stroke="#f2cc8f" stroke-width="2"/>`;
    return room(p, true, v) + `
<g>${shadow(150, 372, 70, 11, 0.22)}<path d="M95 300L205 300L192 372L108 372Z" fill="${p.accent}"/><ellipse cx="150" cy="300" rx="55" ry="10" fill="${p.dark}" opacity="0.55"/><path d="M110 300C110 250 190 250 190 300" fill="none" stroke="${p.dark}" stroke-width="7"/><ellipse cx="135" cy="294" rx="22" ry="7" fill="#fff" opacity="0.8"/><ellipse cx="160" cy="291" rx="16" ry="5" fill="#fff" opacity="0.7"/></g>
<g>${shadow(330, 386, 40, 8, 0.2)}<rect x="308" y="300" width="44" height="82" rx="10" fill="${p.light}" stroke="${p.dark}" stroke-width="3"/><rect x="308" y="330" width="44" height="30" fill="${p.accent}"/><rect x="316" y="268" width="28" height="36" rx="6" fill="${p.dark}"/><path d="M344 276H382L394 290" fill="none" stroke="${p.dark}" stroke-width="7" stroke-linecap="round"/></g>
<g>${shadow(480, 392, 50, 8, 0.18)}<rect x="464" y="170" width="10" height="220" fill="#b08860"/><path d="M440 372L498 372L506 392L432 392Z" fill="${p.dark}"/><path d="M436 392h72" stroke="${p.accent}" stroke-width="9" stroke-linecap="round"/></g>` +
      spark(240 + v * 10, 120, 1.2) + spark(280, 180 - v * 6, 0.8) + spark(560, 120, 1) + spark(540 - v * 10, 250, 0.7);
  },
  aircon(p, v) {
    const ux = 120 + (v % 2) * 90;
    return room(p, false, v) + `
<g>${shadow(ux + 210, 190, 200, 12, 0.2)}<rect x="${ux}" y="92" width="420" height="96" rx="20" fill="${p.light}"/><rect x="${ux}" y="92" width="420" height="96" rx="20" fill="none" stroke="#000" opacity="0.12" stroke-width="2"/>
<rect x="${ux + 26}" y="162" width="368" height="14" rx="7" fill="${p.dark}" opacity="0.25"/>
<circle cx="${ux + 372}" cy="122" r="6" fill="${p.accent}"/><rect x="${ux + 30}" y="112" width="70" height="8" rx="4" fill="${p.dark}" opacity="0.18"/></g>
${[0, 1, 2].map((i) => `<path d="M${ux + 90 + i * 110} 190q-8 18 0 28q8 -10 0 -28" fill="#7fc4e8" opacity="0.9"/>`).join("")}
<g>${shadow(330, 385, 120, 11, 0.2)}<rect x="130" y="250" width="${v % 2 ? 170 : 140}" height="12" rx="4" fill="#9aa5ad"/><rect x="380" y="262" width="150" height="110" rx="10" fill="#d4dade"/><circle cx="455" cy="317" r="42" fill="#b4bec5"/><circle cx="455" cy="317" r="10" fill="${p.dark}"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M455 317L${r(455 + 36 * Math.cos((a * Math.PI) / 180))} ${r(317 + 36 * Math.sin((a * Math.PI) / 180))}" stroke="${p.dark}" stroke-width="6" stroke-linecap="round" opacity="0.5"/>`).join("")}</g>`;
  },
  handyman(p, v) {
    const bx = 150 + v * 20;
    return room(p, v % 2 === 0, v) + `
<g>${shadow(bx + 150, 360, 170, 10, 0.18)}<rect x="${bx}" y="150" width="300" height="170" rx="6" fill="${p.dark}"/><rect x="${bx + 10}" y="160" width="280" height="150" rx="3" fill="#8fb4d9"/><path d="M${bx + 10} 250L${bx + 120} 190L${bx + 200} 260L${bx + 290} 205V310H${bx + 10}Z" fill="#5d8cb5" opacity="0.8"/><rect x="${bx + 10}" y="160" width="280" height="150" rx="3" fill="url(#glow)"/>
<rect x="${bx + 135}" y="320" width="30" height="40" fill="#222" opacity="0.5"/></g>
<g transform="translate(${bx - 70} 300)">${shadow(60, 76, 80, 9, 0.2)}<rect x="0" y="26" width="116" height="48" rx="8" fill="${p.accent}"/><rect x="38" y="14" width="40" height="16" rx="6" fill="none" stroke="${p.dark}" stroke-width="6"/><rect x="0" y="46" width="116" height="8" fill="${p.dark}" opacity="0.4"/></g>
<g transform="translate(${bx + 330} 255) rotate(-18)">${shadow(20, 90, 50, 7, 0.15)}<rect x="0" y="0" width="86" height="34" rx="10" fill="${p.accent}"/><rect x="56" y="-10" width="30" height="20" rx="6" fill="${p.dark}"/><rect x="-36" y="12" width="40" height="8" rx="3" fill="#9aa5ad"/><rect x="10" y="30" width="24" height="52" rx="8" fill="${p.dark}"/></g>`;
  },
  assembly(p, v) {
    return room(p, true, v) + `
<g>${shadow(220, 395, 190, 12, 0.2)}<g transform="rotate(${-8 + v * 2} 100 300)"><rect x="60" y="130" width="22" height="260" fill="#e3c9a0"/><rect x="60" y="130" width="22" height="260" fill="#000" opacity="0.06"/></g>
<rect x="150" y="150" width="200" height="14" fill="#e3c9a0"/><rect x="150" y="230" width="200" height="14" fill="#e3c9a0"/><rect x="150" y="310" width="200" height="14" fill="#e3c9a0"/>
<rect x="150" y="150" width="14" height="${v % 2 ? 240 : 174}" fill="#e3c9a0"/><rect x="336" y="150" width="14" height="${v % 2 ? 240 : 174}" fill="#e3c9a0"/>
<rect x="150" y="150" width="200" height="${v % 2 ? 240 : 174}" fill="none" stroke="#000" opacity="0.14"/></g>
<g transform="translate(420 372) rotate(${-12 + v * 5})">${shadow(40, 14, 58, 6, 0.18)}<path d="M0 0h74v12h-62v-62h-12z" fill="${p.dark}"/></g>
${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${400 + i * 22} ${420 + (i % 2) * 8})"><circle r="6" fill="#9aa5ad"/><circle r="6" fill="none" stroke="#000" opacity="0.25"/></g>`).join("")}
<g transform="translate(500 250)">${shadow(30, 150, 60, 8, 0.15)}<rect x="0" y="0" width="14" height="150" fill="#d8bd92"/><rect x="40" y="30" width="14" height="120" fill="#d8bd92"/><rect x="0" y="146" width="54" height="10" fill="#d8bd92"/></g>`;
  },
  delivery(p, v) {
    return room(p, false, v) + `
<g>${shadow(250, 392, 170, 14, 0.25)}<rect x="140" y="230" width="220" height="160" fill="#c9975f"/><path d="M140 230L180 200H400L360 230Z" fill="#dcb07a"/><path d="M360 230L400 200V360L360 390Z" fill="#b2814c"/><rect x="236" y="230" width="28" height="160" fill="#ead7b0" opacity="0.9"/><path d="M236 230L276 200H304L264 230Z" fill="#ead7b0" opacity="0.9"/>
<rect x="168" y="300" width="86" height="56" fill="#fff"/><rect x="178" y="310" width="50" height="6" fill="${p.dark}"/><rect x="178" y="324" width="66" height="5" fill="#9aa5ad"/><rect x="178" y="336" width="40" height="5" fill="#9aa5ad"/><path d="M286 300l22 0 0 14-22 0z" fill="${p.accent}"/></g>
<g>${shadow(470, 392, 65, 10, 0.2)}<path d="M420 290h110l12 98h-134z" fill="${p.accent}"/><path d="M450 290c0-40 50-40 50 0" fill="none" stroke="${p.dark}" stroke-width="8"/><rect x="446" y="316" width="58" height="34" rx="6" fill="#fff" opacity="0.28"/></g>
<g transform="translate(${70 + v * 12} 330)">${shadow(30, 60, 36, 7, 0.2)}<rect x="0" y="0" width="60" height="60" fill="#d9b27d"/><rect x="22" y="0" width="16" height="60" fill="#ead7b0" opacity="0.9"/></g>`;
  },
  tutoring(p, v) {
    return room(p, v % 2 === 1, v) + `
<g>${shadow(320, 400, 250, 14, 0.22)}<rect x="60" y="300" width="520" height="22" rx="4" fill="#b88a58"/><rect x="90" y="322" width="18" height="76" fill="#9a7140"/><rect x="532" y="322" width="18" height="76" fill="#9a7140"/></g>
<g><rect x="170" y="258" width="150" height="46" fill="${p.light}" stroke="#000" opacity="1" stroke-opacity="0.15"/><path d="M245 258V304" stroke="#000" opacity="0.18"/><rect x="182" y="270" width="52" height="5" fill="#9aa5ad"/><rect x="182" y="282" width="40" height="5" fill="#9aa5ad"/><rect x="256" y="270" width="52" height="5" fill="#9aa5ad"/><rect x="256" y="282" width="40" height="5" fill="#9aa5ad"/></g>
<g>${[0, 1, 2].map((i) => `<rect x="${360 + i * 4}" y="${270 - i * 18}" width="130" height="18" fill="${[p.accent, p.dark, "#e9c46a"][i]}"/>`).join("")}</g>
<g transform="translate(80 300) rotate(-8)"><rect x="0" y="-6" width="120" height="8" rx="4" fill="#e9c46a"/><path d="M120 -6l16 4l-16 4z" fill="#f2c9a0"/></g>
<g><rect x="520" y="140" width="10" height="160" fill="${p.dark}"/><path d="M490 140L560 140L545 100L505 100Z" fill="${p.accent}"/><ellipse cx="525" cy="140" rx="34" ry="6" fill="#fff" opacity="0.4"/></g>`;
  },
  pets(p, v) {
    const cat = v % 2 === 1;
    const fur = ["#c58f5a", "#8f8f98", "#e8c39a", "#4a4a52"][v];
    const head = cat
      ? `<path d="M240 160L262 96L296 138Z M344 138L378 96L400 160Z" fill="${fur}"/><ellipse cx="320" cy="200" rx="96" ry="84" fill="${fur}"/><path d="M252 150L264 120L284 142Z M356 142L376 120L388 150Z" fill="#f2b8b8" opacity="0.7"/>`
      : `<ellipse cx="320" cy="200" rx="92" ry="86" fill="${fur}"/><ellipse cx="232" cy="190" rx="30" ry="62" fill="${fur}" transform="rotate(18 232 190)"/><ellipse cx="408" cy="190" rx="30" ry="62" fill="${fur}" transform="rotate(-18 408 190)"/><ellipse cx="232" cy="190" rx="30" ry="62" fill="#000" opacity="0.18" transform="rotate(18 232 190)"/><ellipse cx="408" cy="190" rx="30" ry="62" fill="#000" opacity="0.18" transform="rotate(-18 408 190)"/>`;
    return room(p, true, v) + `${shadow(320, 395, 200, 14, 0.2)}
<g><rect x="190" y="250" width="260" height="140" rx="40" fill="${fur}"/><rect x="190" y="250" width="260" height="140" rx="40" fill="#fff" opacity="0.08"/>${head}
<ellipse cx="320" cy="222" rx="${cat ? 40 : 46}" ry="${cat ? 28 : 34}" fill="#fff" opacity="0.72"/>
<circle cx="284" cy="190" r="12" fill="#222"/><circle cx="356" cy="190" r="12" fill="#222"/><circle cx="288" cy="186" r="4" fill="#fff"/><circle cx="360" cy="186" r="4" fill="#fff"/>
<ellipse cx="320" cy="212" rx="14" ry="10" fill="#222"/><path d="M320 222v12M306 238q14 12 28 0" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/></g>
<g><circle cx="320" cy="262" r="42" fill="none" stroke="${p.accent}" stroke-width="10"/><circle cx="320" cy="312" r="14" fill="#e9c46a" stroke="${p.dark}" stroke-width="3"/></g>
<g><ellipse cx="520" cy="385" rx="52" ry="12" fill="${p.accent}"/><ellipse cx="520" cy="378" rx="40" ry="8" fill="${p.dark}" opacity="0.3"/></g>`;
  },
  photo(p, v) {
    return room(p, false, v) + `
<g>${shadow(320, 440, 150, 12, 0.22)}<path d="M320 300L240 440M320 300L400 440M320 300L320 445" stroke="${p.dark}" stroke-width="10" stroke-linecap="round"/></g>
<g><rect x="200" y="170" width="240" height="140" rx="16" fill="${p.dark}"/><rect x="200" y="170" width="240" height="40" rx="16" fill="#fff" opacity="0.1"/><circle cx="320" cy="244" r="52" fill="#1c1f2a"/><circle cx="320" cy="244" r="40" fill="#2f3550"/><circle cx="320" cy="244" r="22" fill="#5a6fa3"/><circle cx="308" cy="232" r="8" fill="#fff" opacity="0.7"/><rect x="226" y="150" width="60" height="26" rx="6" fill="${p.accent}"/><rect x="380" y="186" width="34" height="18" rx="4" fill="${p.light}"/><circle cx="416" cy="150" r="9" fill="${p.accent}"/></g>
${[0, 1, 2].map((i) => `<g transform="translate(${70 + i * 40} ${90 + i * 24 + v * 6}) rotate(${-10 + i * 8})"><rect width="${90 - i * 12}" height="${64 - i * 8}" fill="#fff" stroke="#000" stroke-opacity="0.15"/><rect x="6" y="6" width="${78 - i * 12}" height="${42 - i * 6}" fill="${[p.accent, "#8fb4d9", "#e9c46a"][i]}"/></g>`).join("")}
<g><circle cx="540" cy="110" r="26" fill="#fff" opacity="0.85"/><circle cx="540" cy="110" r="14" fill="#e9c46a"/></g>`;
  },
  design(p, v) {
    return room(p, false, v) + `
<g>${shadow(320, 410, 170, 12, 0.22)}<rect x="296" y="330" width="48" height="70" fill="#9aa5ad"/><rect x="236" y="396" width="168" height="12" rx="6" fill="#7e8a93"/>
<rect x="110" y="80" width="420" height="262" rx="14" fill="${p.dark}"/><rect x="124" y="94" width="392" height="226" rx="4" fill="${p.light}"/>
<rect x="124" y="94" width="392" height="30" fill="${p.accent}"/><rect x="138" y="104" width="70" height="10" rx="3" fill="#fff" opacity="0.85"/><rect x="360" y="104" width="30" height="10" rx="3" fill="#fff" opacity="0.6"/><rect x="400" y="104" width="30" height="10" rx="3" fill="#fff" opacity="0.6"/><rect x="440" y="104" width="30" height="10" rx="3" fill="#fff" opacity="0.6"/>
<rect x="138" y="142" width="${150 + v * 14}" height="22" rx="4" fill="${p.dark}" opacity="0.85"/><rect x="138" y="174" width="190" height="8" rx="3" fill="#9aa5ad"/><rect x="138" y="190" width="170" height="8" rx="3" fill="#9aa5ad"/>
<rect x="138" y="222" width="104" height="80" rx="6" fill="#e9c46a"/><rect x="254" y="222" width="104" height="80" rx="6" fill="#8fb4d9"/><rect x="370" y="222" width="132" height="80" rx="6" fill="${p.accent}" opacity="0.8"/>
<circle cx="440" cy="168" r="${34 - v * 3}" fill="${p.accent}" opacity="0.35"/></g>
<g transform="translate(560 330) rotate(18)"><rect width="10" height="70" rx="5" fill="${p.dark}"/><path d="M0 70l5 14l5-14z" fill="#e9c46a"/></g>`;
  },
  tech(p, v) {
    const arc = (cx, cy, rr) => `<path d="M${cx - rr} ${cy}A${rr} ${rr} 0 0 1 ${cx + rr} ${cy}" fill="none" stroke="${p.accent}" stroke-width="8" stroke-linecap="round"/>`;
    return room(p, false, v) + `
<g>${shadow(320, 410, 230, 12, 0.22)}<rect x="60" y="360" width="520" height="22" rx="4" fill="#b88a58"/></g>
<g><path d="M150 358L180 170H460L490 358Z" fill="#cfd6db"/><rect x="170" y="150" width="300" height="200" rx="10" fill="${p.dark}"/><rect x="182" y="162" width="276" height="176" rx="3" fill="#10131c"/>
<rect x="200" y="182" width="${100 + v * 20}" height="10" rx="3" fill="${p.accent}"/><rect x="200" y="204" width="180" height="8" rx="3" fill="#5a6fa3"/><rect x="200" y="222" width="140" height="8" rx="3" fill="#5a6fa3"/><rect x="200" y="240" width="200" height="8" rx="3" fill="#5a6fa3"/><rect x="200" y="258" width="120" height="8" rx="3" fill="#e9c46a"/><rect x="200" y="290" width="46" height="16" rx="4" fill="${p.accent}"/></g>
<g transform="translate(520 ${300 + (v % 2) * 10})"><rect x="-36" y="0" width="72" height="58" rx="8" fill="${p.light}" stroke="#000" stroke-opacity="0.2" stroke-width="2"/><rect x="-26" y="10" width="52" height="12" rx="3" fill="${p.dark}" opacity="0.25"/><circle cx="-14" cy="40" r="4" fill="${p.accent}"/><circle cx="0" cy="40" r="4" fill="#e9c46a"/><circle cx="14" cy="40" r="4" fill="${p.dark}" opacity="0.4"/>${arc(0, -8, 26)}${arc(0, -8, 44)}</g>
<g transform="translate(92 ${338 - (v % 2) * 4}) rotate(-12)"><rect width="38" height="68" rx="8" fill="${p.dark}"/><rect x="4" y="6" width="30" height="50" rx="3" fill="#8fb4d9"/></g>`;
  },
  admin(p, v) {
    const sheet = (x, y, rot, lines) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect width="190" height="250" fill="#fff" stroke="#000" stroke-opacity="0.14"/>${Array.from({ length: lines }, (_, i) => `<rect x="20" y="${28 + i * 18}" width="${150 - (i % 3) * 30}" height="6" rx="3" fill="#9aa5ad"/>`).join("")}</g>`;
    return room(p, false, v) + `
<g>${shadow(320, 420, 260, 14, 0.22)}<rect x="40" y="380" width="560" height="24" rx="4" fill="#b88a58"/></g>
${sheet(110, 130 + v * 4, -6, 11)}${sheet(300, 120, 4, 12)}
<g transform="translate(360 215) rotate(-14)"><circle r="36" fill="none" stroke="${p.accent}" stroke-width="7"/><circle r="26" fill="none" stroke="${p.accent}" stroke-width="3"/><text y="6" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="17" fill="${p.accent}">OK</text></g>
<g transform="translate(470 330) rotate(24)"><rect width="12" height="100" rx="6" fill="${p.dark}"/><path d="M0 100l6 16l6-16z" fill="#e9c46a"/></g>
<g><rect x="470" y="300" width="96" height="72" rx="6" fill="${p.dark}"/><rect x="478" y="308" width="80" height="48" fill="#8fb4d9"/></g>`;
  },
  gardening(p, v) {
    return room(p, true, v) + [
      plant(150, 395, 1.5, p, v), plant(330, 400, 1.15 + (v % 2) * 0.3, p, v + 1), plant(480, 392, 1.7, p, v + 2), plant(580, 380, 0.8, p, v),
    ].join("") + `
<g transform="translate(40 ${340 + (v % 2) * 10}) rotate(-8)">${shadow(40, 60, 46, 7, 0.18)}<path d="M0 20h60l-6 40h-48z" fill="#4c6a8b"/><rect x="-4" y="12" width="68" height="10" rx="3" fill="#6a8aa8"/><path d="M60 26h30l8-12" fill="none" stroke="#4c6a8b" stroke-width="7" stroke-linecap="round"/></g>`;
  },
  events(p, v) {
    const colors = ["#e07a5f", "#f2cc8f", "#81b29a", "#8fb4d9", "#d4a5d9"];
    const balloon = (x, y, c) => `<g><path d="M${x} ${y + 34}Q${x + 6} ${y + 120} ${x - 12} ${y + 190}" fill="none" stroke="#000" stroke-opacity="0.3"/><ellipse cx="${x}" cy="${y}" rx="30" ry="38" fill="${c}"/><ellipse cx="${x - 10}" cy="${y - 12}" rx="8" ry="12" fill="#fff" opacity="0.45"/><path d="M${x - 5} ${y + 38}h10l-5 9z" fill="${c}"/></g>`;
    return room(p, false, v) + `
<path d="M0 40Q160 ${100 + v * 8} 320 40T640 40" fill="none" stroke="${p.dark}" stroke-width="3" opacity="0.6"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 80 + 10} ${52 + Math.sin(i) * 14}l22 0l-11 34z" fill="${colors[i % 5]}"/>`).join("")}
${balloon(90, 170, colors[v % 5])}${balloon(150, 190, colors[(v + 2) % 5])}${balloon(560, 160, colors[(v + 1) % 5])}${balloon(500, 195, colors[(v + 3) % 5])}
<g>${shadow(320, 410, 210, 12, 0.22)}<rect x="130" y="320" width="380" height="18" rx="4" fill="${p.light}"/><rect x="150" y="338" width="14" height="70" fill="#9a7140"/><rect x="476" y="338" width="14" height="70" fill="#9a7140"/>
<rect x="250" y="270" width="140" height="52" rx="6" fill="#f2c9a0"/><rect x="250" y="270" width="140" height="18" rx="6" fill="#fff" opacity="0.8"/>${[0, 1, 2].map((i) => `<rect x="${280 + i * 36}" y="244" width="6" height="26" fill="${colors[i]}"/><ellipse cx="${283 + i * 36}" cy="240" rx="4" ry="7" fill="#f2cc8f"/>`).join("")}
${[0, 1, 2].map((i) => `<path d="M${160 + i * 22} 320l-5-34h24l-5 34z" fill="#fff" stroke="#000" stroke-opacity="0.2"/>`).join("")}</g>`;
  },
  fitness(p, v) {
    const dumb = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${shadow(0, 36, 70, 7, 0.2)}<rect x="-60" y="-6" width="120" height="12" rx="6" fill="#9aa5ad"/><rect x="-78" y="-30" width="24" height="60" rx="8" fill="${p.dark}"/><rect x="-54" y="-22" width="14" height="44" rx="5" fill="${p.dark}"/><rect x="54" y="-30" width="24" height="60" rx="8" fill="${p.dark}"/><rect x="40" y="-22" width="14" height="44" rx="5" fill="${p.dark}"/></g>`;
    return room(p, true, v) + `
<g><path d="M70 ${400} Q320 ${330 - v * 6} 570 400L570 430Q320 ${360 - v * 6} 70 430Z" fill="${p.accent}"/><path d="M70 400Q320 330 570 400" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="4"/></g>
${dumb(190, 300 + v * 4, -6)}${dumb(430, 315, 8)}
<g transform="translate(520 220)">${shadow(0, 118, 36, 6, 0.2)}<path d="M-30 0h60v40a28 28 0 0 1-60 0z" fill="#7fc4e8"/><rect x="-24" y="-18" width="48" height="20" rx="6" fill="${p.dark}"/></g>
<g transform="translate(90 220)"><path d="M0 40q10-60 60-50l10 40z" fill="${p.light}" stroke="#000" stroke-opacity="0.2"/><path d="M0 40h72v14h-72z" fill="${p.accent}"/></g>`;
  },
};

mkdirSync("public/sample-photos", { recursive: true });
let n = 0;
for (const [cat, draw] of Object.entries(scenes)) {
  for (let v = 0; v < 4; v++) {
    const p = PALETTES[(v + cat.length) % 4];
    const body = draw(p, v);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${body}</svg>`;
    writeFileSync(`public/sample-photos/${cat}-${v + 1}.svg`, svg);
    n++;
  }
}
console.log(`wrote ${n} sample photos`);
