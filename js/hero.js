"use strict";
/* Opening story: "The journey of your order".
   One value, p (0 to 1), comes from the scroll position and places everything,
   so scrolling back plays the story backwards. Drawing units have their origin
   at the centre of the artwork area; layout() decides how they map to pixels. */
(() => {
const hero = document.getElementById("home"), pin = document.getElementById("pin");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const LOGO = document.querySelector("header .logo img").getAttribute("src");

/* ---------- numbers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const back = t => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2;      // lands with a little overshoot
const mix = (a, b, t) => a + (b - a) * t;
const mixAll = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const move = (p, a, b) => ease(span(p, a, b));

/* ---------- drawing helpers ---------- */
const rect = (x, y, w, h, f, r = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
const dot = (x, y, r, f, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const oval = (x, y, a, b, f, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${more}/>`;
const path = (d, f, more = "") => `<path d="${d}" fill="${f}" ${more}/>`;
const line = (d, s, w, more = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g = (k, inner, cls = "") => `<g data-k="${k}"${cls ? ` class="${cls}"` : ""}>${inner}</g>`;
const at = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const layer = (k, inner) => `<svg class="ly" data-k="${k}" aria-hidden="true">${inner}</svg>`;

const NAVY = "#061A3F", ORANGE = "#FF8A0A", CREAM = "#FFF8E8", SKIN = "#B97A50", SKIN2 = "#A2663F", HAIR = "#24161A";

const DEFS = `<svg class="defs" aria-hidden="true"><defs>
<linearGradient id="hN" x2="1" y2="1"><stop stop-color="#1B428A"/><stop offset="1" stop-color="#0A234F"/></linearGradient>
<linearGradient id="hN2" x2="0" y2="1"><stop stop-color="#0A234F"/><stop offset="1" stop-color="#040F26"/></linearGradient>
<linearGradient id="hO" x2="0" y2="1"><stop stop-color="#FFB04D"/><stop offset="1" stop-color="#F57C00"/></linearGradient>
<linearGradient id="hS" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#AEBCDA"/></linearGradient>
<linearGradient id="hW" x2="0" y2="1"><stop stop-color="#D9A066"/><stop offset="1" stop-color="#B87A41"/></linearGradient>
<linearGradient id="hRoom" x2="0" y2="1"><stop stop-color="#102C63"/><stop offset="1" stop-color="#1E4486"/></linearGradient>
<linearGradient id="hDawn" x2="0" y2="1"><stop stop-color="#5F86C9"/><stop offset=".6" stop-color="#F7B98A"/><stop offset="1" stop-color="#FFD9A6"/></linearGradient>
<linearGradient id="hMorn" x2="0" y2="1"><stop stop-color="#A9D3F5"/><stop offset="1" stop-color="#FFF1D2"/></linearGradient>
<linearGradient id="hShelf" x2="0" y2="1"><stop stop-color="#FFF8E8"/><stop offset="1" stop-color="#FFE9C6"/></linearGradient>
<linearGradient id="hPack" x2="0" y2="1"><stop stop-color="#D3E3FA"/><stop offset="1" stop-color="#F1F6FF"/></linearGradient>
<linearGradient id="hRay" x2="0" y1="1" y2="0"><stop stop-color="#FFC65C" stop-opacity=".95"/><stop offset="1" stop-color="#FFE3A8" stop-opacity="0"/></linearGradient>
<radialGradient id="hSh"><stop stop-color="#04102A" stop-opacity=".42"/><stop offset="1" stop-color="#04102A" stop-opacity="0"/></radialGradient>
<radialGradient id="hGlow"><stop stop-color="#FFD98A" stop-opacity=".9"/><stop offset="1" stop-color="#FFB04D" stop-opacity="0"/></radialGradient>
</defs></svg>`;

/* ---------- things ---------- */
const shade = (w, y = 0) => oval(0, y, w, w * .12, "url(#hSh)");
const TAPE = rect(38, -34, 44, 13, "#FFF8E8", 2) + line("M48-34v6M58-34v5M68-34v6", NAVY, 1.6) + rect(78, -38, 6, 21, "#8E9DBF", 2)
  + rect(-46, -88, 92, 88, "url(#hO)", 26) + rect(-46, -88, 92, 40, "#fff", 26, 'opacity=".14"') + dot(-2, -44, 27, "#fff") + dot(-2, -44, 21, NAVY)
  + dot(-2, -44, 13, ORANGE) + dot(-2, -44, 5, "#fff") + rect(-24, -97, 34, 13, NAVY, 5);
const PUMP = rect(-28, -78, 56, 78, "url(#hN)", 14) + rect(-28, -52, 56, 24, "#fff", 0, 'opacity=".92"') + path("M0-51c8 9 10 12 10 15a10 10 0 0 1-20 0c0-3 2-6 10-15z", "#3E8BE0", 'transform="translate(0 2) scale(.8)" style="transform-origin:0 -40px"')
  + rect(-19, -100, 38, 24, "url(#hS)", 6) + line("M4-98v-24a10 10 0 0 1 10-10h30v18", "#DCE5F6", 10) + rect(-12, -124, 14, 26, "#AEBCDA", 4) + rect(-24, -138, 36, 16, "url(#hO)", 8);
const REEL = rect(-38, -10, 76, 10, NAVY, 5) + line("M-26-92c0-34 52-34 52 0", NAVY, 11) + dot(0, -54, 47, "#D8321F") + dot(0, -54, 47, "#fff", 'opacity=".08"') + dot(0, -54, 33, "#B5210F")
  + [0, 90, 180, 270].map(a => `<g transform="rotate(${a} 0 -54)">${dot(0, -74, 8, "#FFF8E8")}${dot(-3, -74, 1.6, NAVY)}${dot(3, -74, 1.6, NAVY)}</g>`).join("") + dot(0, -54, 7, "#FFF8E8") + line("M44-36c26 6 14 30 34 32", "#D8321F", 6);
const float = (inner, d = 0) => `<g class="fl" style="animation-delay:${d}s">${inner}</g>`;

const CART_BACK = line("M-146-172h26c7 0 10 3 12 9l34 118c3 9 8 12 16 12H74", ORANGE, 11) + path("M-108-134H116L94-52H-84z", "#0C2857");
const CART_FRONT = path("M-108-130H116L94-52H-84z", "#1B428A", 'opacity=".9"') + line("M-70-130l16 78M-30-130l9 78M10-130v78M50-130l-8 78M88-130l-15 78M-102-104H109M-95-78h196", "#DCE5FA", 3, 'opacity=".6"')
  + rect(-116, -140, 240, 14, "url(#hO)", 7) + rect(-160, -180, 44, 16, NAVY, 8) + [-52, 62].map(x => dot(x, -14, 16, NAVY) + dot(x, -14, 6, "#FFF8E8")).join("");

const BOX_BACK = path("M-110-160-86-204H86l24 44z", "#050F26") + g("fB", path("M-86-204H86l12-42H-98z", "#1B428A"));
const boxFront = still => rect(-110, -160, 220, 160, "url(#hN)", 6) + path("M-110-26h220v20a6 6 0 0 1-6 6h-208a6 6 0 0 1-6-6z", ORANGE) + rect(-88, -122, 176, 88, "#fff", 10)
  + `<image href="${LOGO}" x="-76" y="-116" width="152" height="76"/>`
  + (still ? path("M-110-160-86-204H86l24 44z", "#28549F") + path("M-15-160-12-204h24l3 44v26h-30z", ORANGE)
    : g("fL", path("M-110-160-86-204H0v44z", "#28549F")) + g("fR", path("M110-160 86-204H0v44z", "#2F5EAE")) + g("seal", path("M-15-160-12-204h24l3 44v26h-30z", ORANGE))
      + g("stamp", dot(0, 0, 27, "#fff") + dot(0, 0, 23, ORANGE) + line("M-10 1-3 8 11-7", "#fff", 6)));

/* ---------- people ---------- */
const eyes = (k, a, b, y, s) => [a, b].map(x => oval(x, y, 8 * s, 9 * s, "#fff")).join("")
  + g(k + "Eye", [a, b].map(x => dot(x, y, 4.8 * s, "#1A0F10") + dot(x + 1.6 * s, y - 1.8 * s, 1.5 * s, "#fff")).join(""))
  + `<g class="blink">${[a, b].map(x => oval(x, y, 9 * s, 10 * s, SKIN)).join("")}</g>`;

const limb = (k, len1, len2, w, sleeve, hand) => g(k + "1", line(`M0 0H${len1}`, sleeve, w) + `<g transform="translate(${len1} 0)">${g(k + "2", line(`M0 0H${len2}`, hand, w * .78) + dot(len2 + 3, 0, w * .5, hand))}</g>`);

/* The customer. Origin: base of the neck. Feet at y = 400. */
const customerBody = path("M-46 190C-58 260-66 320-64 372H64c2-52-6-112-18-182z", "url(#hO)") + path("M-18 200c-6 60-8 110-8 172M18 200c6 60 8 110 8 172", "none", 'stroke="#D96A00" stroke-width="3" opacity=".5"')
  + rect(-34, 368, 18, 24, SKIN2) + rect(16, 368, 18, 24, SKIN2) + path("M-44 402c0-14 12-18 30-14v14zM44 402c0-14-12-18-30-14v14z", NAVY)
  + path("M-26 4C-56 8-66 22-66 50l10 146H56L66 50C66 22 56 8 26 4L0 20z", "#FDF6EA") + path("M66 50C66 22 56 8 26 4c14 60 6 130 2 192h28z", "#E9DAC2", 'opacity=".6"');
const customerHead = k => dot(30, -112, 21, HAIR) + oval(0, -64, 51, 56, HAIR) + path("M-14-30h28V6c-8 14-20 14-28 0z", SKIN2)
  + dot(-42, -56, 8, SKIN) + dot(42, -56, 8, SKIN) + dot(-43, -44, 4, ORANGE) + dot(43, -44, 4, ORANGE) + oval(0, -58, 41, 47, SKIN)
  + path("M-45-54C-50-112-20-122 4-117 36-116 50-92 45-54 38-76 28-88 8-95-8-82-34-80-45-54z", HAIR)
  + dot(-25, -40, 7, "#D9694A", 'opacity=".3"') + dot(25, -40, 7, "#D9694A", 'opacity=".3"') + eyes(k, -17, 17, -58, 1)
  + line("M-25-74q8-5 15-1M10-75q8-4 15 1", HAIR, 3.4) + line("M0-52l-3 10h5", SKIN2, 2.6)
  + g(k + "Flat", line("M-8-28q8 2 16-1", "#7A2F26", 3.2)) + g(k + "Smile", path("M-13-32h26c-2 17-24 17-26 0z", "#7A2F26") + path("M-10-32h20l-2 5H-8z", "#fff"));

/* The rider on the scooter, facing right. Origin: on the ground, between the wheels. */
const wheel = (k, x) => at(x, -30, g(k, dot(0, 0, 30, "#101B33") + dot(0, 0, 18, "url(#hS)") + line("M-14 0h28M0-14v28", "#7285AE", 4) + dot(0, 0, 5, NAVY)));
const RIDER = shade(150) + `<g class="bob">`
  + line("M-14-164 18-150", "#0B2A63", 1, 'opacity="0"')
  + `<g transform="translate(-6 -160)"><g class="waver">${line("M0 0 24-32 34-66", "#1B428A", 15)}${dot(35, -72, 9, SKIN)}</g></g>`
  + path("M-124-66c-4-26 20-36 52-34l54 4c10 24-2 46-30 50h-60c-10 0-15-8-16-20z", "url(#hO)") + path("M-52-46H40l20-70 20 4-16 78H-48z", "url(#hO)") + path("M52-120c18-6 28 10 32 40l8 34H66z", "#FFB65C")
  + rect(-124, -72, 20, 10, "#E3121F", 4) + dot(82, -104, 11, CREAM) + rect(-136, -98, 82, 8, "#33415F", 4) + path("M-66-104h62c8 0 10 12 0 12h-60z", "#101B33")
  + line("M64-118 58-146l14-8", "#33415F", 7) + wheel("w1", -78) + wheel("w2", 88) + path("M64-52c14-14 44-12 52 10l-10 2c-10-14-26-14-38-4z", "#F57C00")
  + g("rackBox", at(-98, -98, boxFront(true), .5))
  + line("M-28-100 22-92 26-44", "#0B2A63", 24) + path("M14-46h26c8 0 12 6 12 12H14z", "#101B33")
  + path("M-50-98c-4-34 0-62 14-74 14-8 30-4 34 8 6 22 6 46 2 66z", "url(#hN)") + path("M-47-128c14 5 34 5 49 0v11c-16 5-34 5-50 0z", ORANGE)
  + at(-14, -160, limb("arm", 42, 44, 17, "#1B428A", SKIN))
  + rect(-24, -188, 18, 22, SKIN2, 6) + oval(-6, -208, 25, 27, SKIN) + path("M-36-206c-4-40 22-52 42-44 18 6 24 22 22 34l-12-4c-14-4-26-2-34 4l-6 26c-8-2-11-8-12-16z", "url(#hN)") + path("M-24-241c12-9 26-11 38-5l-4 8c-10-4-20-3-30 4z", ORANGE)
  + eyes("rid", -4, 13, -206, .68) + line("M1-190q8 7 15-1", "#6B2A20", 3) + line("M-22-196q4 20 22 22", NAVY, 3)
  + `<g class="beeps">${line("M104-116q10 12 0 24M116-124q17 20 0 40M128-132q24 28 0 56", ORANGE, 5)}</g></g>`;

/* ---------- places ---------- */
const PALM = h => line(`M0 0q-10 ${-h / 2} 6 ${-h}`, "#8A6A4A", 10) + [-160, -125, -80, -35, 5].map(a => `<g transform="translate(6 ${-h}) rotate(${a + 90})">${path("M0 0q16-40-4-86-18 40 4 86z", "#2F7A5A")}</g>`).join("") + dot(2, -h + 6, 6, "#6B4A2C");
const bottle = path("M-50 0c-8-6-8-120 0-132 6-12 28-14 30-30h40c2 16 24 18 30 30 8 12 8 126 0 132z", "#BFE0FA", 'opacity=".38" stroke="#E5F3FF" stroke-width="3"')
  + path("M-54-22h108c0 12-1 20-4 22H-50c-3-2-4-10-4-22z", "#4FA3E8") + oval(0, -22, 54, 5, "#8CCBFA") + line("M-34-112c-5 30-5 60-2 76", "#fff", 5, 'opacity=".5"') + rect(-22, -176, 44, 16, "#2F6FC0", 5);
const WALLSHELF = rect(-120, 0, 240, 13, "url(#hW)", 4) + line("M-92 14v20M92 14v20", "#8A5A2E", 7) + path("M-88 0l5-44h34l5 44z", "#5E86C6") + line("M20-2h46", "#6B8DC4", 3, 'stroke-dasharray="4 9"') + rect(70, -34, 26, 34, "#E8B06A", 4);
const ROOM_BACK = rect(-1900, -1300, 3800, 2600, "url(#hRoom)");
const WINDOW = f => rect(-92, -118, 184, 236, "#E8EEFB", 10) + rect(-80, -106, 160, 212, `url(#${f})`, 4) + path("M-80 106V60l24-14v-30h26v34l20 10V20l16-22 16 22v44h26V34h32v72z", "#6F8FC4", 'opacity=".6"') + rect(-4, -106, 8, 212, "#E8EEFB") + rect(-80, -14, 160, 8, "#E8EEFB") + rect(-106, 114, 212, 14, "#C7D3EC", 5);
const PHONE = rect(-34, -62, 68, 124, "#050F26", 11) + rect(-27, -53, 54, 106, CREAM, 3) + g("mini", rect(-20, -4, 40, 3, "#C98B50", 1) + at(-9, -4, TAPE, .17) + at(11, -4, PUMP, .17) + at(0, 38, CART_BACK + CART_FRONT, .16));

const SHOPS = ["#F4C38A", "#DDE7F8", "#A9C0E6", "#FFE0B5", "#C2D2EE", "#F7D2C0"];
let shops = "", lit = "", far = "", farLit = "", near = "";
for (let i = 0; i < 17; i++) {
  const x = -1200 + i * 290, h = 180 + (i * 67) % 100, w = 250, c = SHOPS[i % 6];
  shops += rect(x, -h, w, h, c, 4) + rect(x + w - 34, -h, 34, h, NAVY, 0, 'opacity=".07"') + rect(x - 7, -h - 10, w + 14, 14, "#fff", 4);
  for (let n = 0; n < 3; n++) {
    const wx = x + 24 + n * 74;
    if (h > 190) { shops += rect(wx, -h + 26, 46, 44, "#6E8CBF", 4) + rect(wx, -h + 46, 46, 4, "#fff"); if ((n + i) % 3) lit += rect(wx, -h + 26, 46, 44, "#FFD27A", 4); }
  }
  shops += rect(x + 18, -88, 130, 70, "#48689F", 3) + rect(x + 172, -92, 52, 92, "#7A5233", 3) + rect(x + 10, -126, w - 20, 18, i % 2 ? NAVY : ORANGE, 4);
  lit += rect(x + 18, -88, 130, 70, "#FFDD94", 3);
  for (let n = 0; n < 8; n++) shops += path(`M${x + 10 + n * 28.75}-108h28.750v20a14 12 0 0 1-28.750 0z`, n % 2 ? "#fff" : i % 2 ? "#28549F" : ORANGE);
  if (i % 2) shops += at(x + w + 18, 0, PALM(200 + (i * 31) % 60));
}
for (let i = 0; i < 26; i++) {
  const x = -1300 + i * 128, h = 110 + (i * 83) % 170;
  far += rect(x, -h, 84 + (i * 13) % 30, h, i % 2 ? "#BFD0EC" : "#CFDCF2", 3);
  for (let n = 0; n < 4; n++) farLit += rect(x + 14 + (n % 2) * 32, -h + 18 + (n >> 1) * 34, 12, 14, "#FFD27A", 2);
}
/* Colombo's Lotus Tower */
const TOWER = path("M-13 0-7-330H7L13 0z", "#DCE6F6") + path("M-10-300C-52-318-60-352-46-376c12 10 20 14 24 22-6-22-4-36 6-52 10 10 14 20 16 34 2-14 6-24 16-34 10 16 12 30 6 52 4-8 12-12 24-22 14 24 6 58-36 76z", "#C58AC2") + oval(0, -372, 40, 9, "#EBD3EA") + rect(-3, -470, 6, 98, "#DCE6F6", 3);
for (let i = 0; i < 9; i++) near += at(-500 + i * 640, 0, oval(0, 0, 130, 54, "#0D3B3A") + oval(90, 10, 100, 44, "#0A2F31") + (i % 2 ? "" : line("M210 0V-300q0-26 28-26h22", "#132447", 11) + rect(250, -334, 44, 14, "#FFD98A", 6)));
const TUK = shade(110) + path("M-92-34c-4-62 10-92 40-98h76c26 6 40 40 54 72l12 6v24H-92z", ORANGE) + path("M-66-78c2-26 10-38 24-40H-8v40zM6-118h16c16 4 26 22 34 40H6z", "#CFE4F8") + path("M-86-132H36q10 0 12 10H-92q0-8 6-10z", NAVY) + rect(-92, -52, 170, 9, NAVY) + dot(82, -46, 7, CREAM) + [-56, 60].map(x => dot(x, -20, 20, "#101B33") + dot(x, -20, 9, "#AEBCDA")).join("");
const HOUSE = rect(-150, -330, 560, 330, "#F7E3C2") + path("M-186-318 130-452 446-318z", "#C5552E") + path("M-186-318 130-452l0 134z", "#D9683D")
  + rect(-104, -210, 104, 210, "#8A5A2E", 5) + rect(-94, -200, 84, 200, "#FFD98A", 3) + oval(-52, -110, 150, 170, "url(#hGlow)", 'opacity=".6"')
  + rect(80, -230, 110, 110, "#fff", 5) + rect(89, -221, 92, 92, "#FFD98A", 3) + rect(131, -221, 8, 92, "#fff")
  + rect(70, -86, 420, 86, "#E9D3AE") + rect(62, -96, 430, 14, "#fff", 4) + rect(40, -128, 40, 128, "#DDBf93", 4) + rect(32, -138, 56, 14, "#fff", 4) + dot(60, -152, 14, "#FFE3A8") + dot(60, -152, 42, "url(#hGlow)")
  + line("M-150 0v-104M-128 0v-108M-106 0v-110M-160-92h64M-160-24h64", "#0B2A63", 6);

const ART = `
<div class="sky mid" data-k="skM"></div><div class="sky gold" data-k="skG"></div><div class="sky sun" data-k="skS"></div><div class="sky eve" data-k="skE"></div>
${layer("lySun", g("sun", dot(0, 0, 130, "url(#hGlow)") + dot(0, 0, 46, "#FFF1C9")) + g("clouds", [[-420, -250, 1], [180, -300, .8], [760, -230, 1.1]].map(([x, y, s]) => at(x, y, oval(0, 0, 90, 22, "#fff") + oval(-20, -16, 44, 26, "#fff") + oval(30, -10, 36, 20, "#fff"), s)).join("")))}
${layer("far", far + g("tower", at(0, 0, TOWER, 1.1)))}
${layer("mid", shops)}
${layer("road", g("roadBase", rect(-1900, -10, 3800, 1200, "#51617F") + rect(-1900, -14, 3800, 16, "#DCE3F0")) + g("dash", Array.from({ length: 26 }, (_, i) => rect(-2000 + i * 160, 92, 84, 9, "#fff", 4, 'opacity=".75"')).join("")) + g("tuk", TUK))}
<div class="sky tint" data-k="tint"></div>
${layer("farL", farLit)}${layer("midL", lit)}
${layer("house", g("home", HOUSE) + g("cus", shade(80, 402) + customerBody + customerHead("c4") + at(-56, 32, limb("cl", 74, 66, 24, "#FDF6EA", SKIN)) + at(56, 32, limb("cr", 74, 66, 24, "#F2E6D2", SKIN))))}
${layer("ride", g("rider", RIDER))}
${layer("packB", g("wall", rect(-3800, -1300, 3800, 2600, "url(#hPack)") + rect(-26, -1300, 26, 2600, "#B87A41")) + g("pWin", WINDOW("hMorn")) + g("pShelf", rect(-130, 0, 260, 12, "url(#hW)", 4) + [[-104, 60, 54], [-30, 48, 40], [34, 70, 62]].map(([x, w, h]) => rect(x, -h, w, h, "#D9A066", 4) + rect(x + w / 2 - 5, -h, 10, h, ORANGE, 0, 'opacity=".8"')).join("")))}
${layer("packF", g("table", rect(-3800, 0, 3760, 1300, "url(#hW)") + rect(-3800, 0, 3760, 16, "#EDBE88")) + g("roll", shade(56) + dot(0, -34, 34, "url(#hO)") + dot(0, -34, 16, "#8A5A2E")))}
${layer("shelfB", rect(-1900, -1300, 3800, 2600, "url(#hShelf)") + dot(520, -260, 250, "#fff", 'opacity=".5"') + dot(-330, 240, 300, "#fff", 'opacity=".45"'))}
${layer("shelfM", g("board", oval(0, 30, 340, 16, "url(#hSh)", 'opacity=".45"') + rect(-360, 0, 720, 20, "url(#hW)", 6) + rect(-360, 0, 720, 6, "#F1C48E", 3) + rect(-3000, 210, 6000, 1600, "#FBDDB0")) + g("reel", shade(62) + float(REEL, -1)))}
<div class="light" data-k="light"></div>
${layer("rays", g("ray", [-62, -40, -18, 6, 30, 54].map((a, i) => `<g transform="rotate(${a})">${path(`M-12 0 ${-60 - i % 2 * 20}-760h${120 + i % 2 * 40}L12 0z`, "url(#hRay)")}</g>`).join("") + dot(0, 0, 240, "url(#hGlow)")))}
${layer("actor", g("cartB", CART_BACK) + g("boxB", BOX_BACK) + g("tape", float(TAPE)) + g("pump", float(PUMP, -2)) + g("cartF", CART_FRONT) + g("boxF", boxFront(false)))}
${layer("near", near)}
${layer("roomB", ROOM_BACK + g("rWin", WINDOW("hDawn")))}
${layer("roomM", g("rShelf", WALLSHELF))}
${layer("roomF", g("me", customerBody + at(-56, 32, `<g transform="rotate(98)">${line("M0 0H74", "#FDF6EA", 24)}<g transform="translate(74 0) rotate(-70)">${line("M0 0h62", SKIN, 19)}</g></g>`) + customerHead("c0") + `<g transform="translate(56 32) rotate(66)">${line("M0 0h72", "#F2E6D2", 24)}<g transform="translate(72 0) rotate(-122)">${line("M0 0h58", SKIN, 19)}</g></g>` + at(124, 2, PHONE) + dot(116, 62, 11, SKIN) + dot(94, 34, 7, SKIN)) + g("desk", rect(-1900, 0, 3800, 1300, "#0C2453") + rect(-1900, 0, 3800, 14, "#2C5599")) + g("bot", shade(80) + bottle))}`;

/* ---------- stage: one drawing of the story at one size ---------- */
const HITS = { tape: "tape-5m", pump: "water-pump", reel: "cord-reel-3m" };
const NAMES = { tape: "Measuring tape", pump: "Water pump", reel: "Extension cord reel", rider: "Wave to the rider", box: "Open the box again" };

function makeStage(root, still) {
  root.innerHTML = ART + Object.keys(NAMES).map(k => `<button type="button" class="hit" data-hit="${k}" aria-label="${NAMES[k]}"></button>`).join("");
  const R = {}, H = {};
  root.querySelectorAll("[data-k]").forEach(e => R[e.dataset.k] = e);
  root.querySelectorAll("[data-hit]").forEach(e => H[e.dataset.hit] = e);
  const S = { root, R, H, still };
  S.layout = () => {
    const w = root.clientWidth, h = root.clientHeight, P = S.P = still || h > w;
    S.u = still ? Math.min(w / 480, h / 540) : P ? Math.min(w / 480, (h - 270) / 520) : Math.min(h / 900, w / 1400);
    S.x0 = w / 2;
    S.y0 = still ? h / 2 : P ? (h + 130) / 2 : h / 2 + 20;
    S.half = w / 2 / S.u; S.top = S.y0 / S.u; S.low = (h - S.y0) / S.u;
    root.querySelectorAll(".ly").forEach(e => {
      e.setAttribute("viewBox", `${-S.half} ${-S.top} ${2 * S.half} ${S.top + S.low}`);
      e.style.transformOrigin = `${S.x0}px ${S.y0}px`;
    });
  };
  S.layout();
  return S;
}

/* Styles are only written when they change, and hidden layers leave the page's work entirely. */
const style = (e, k, v) => { const c = e.was || (e.was = {}); if (c[k] !== v) e.style[k] = c[k] = v; };
const shift = (e, v) => style(e, "transform", v);
const put = (e, x, y, s = 1, r = 0) => shift(e, `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`);
const see = (e, v) => { style(e, "display", v > .002 ? "" : "none"); if (v > .002) style(e, "opacity", v.toFixed(3)); };
const turn = (e, r) => shift(e, `rotate(${r.toFixed(2)}deg)`);

/* ---------- the story ---------- */
function draw(S, p, look = { x: 0, y: 0, px: null, py: null }, open = null) {
  const { R, P, u, half, top, low } = S, H = top + low;
  const slide = (k, x, y, depth, s = 1) => put(R[k], (x + look.x * depth) * u, (y + look.y * depth * .6) * u, s);
  const eyesTo = (k, x, y, reach, sx = 0, sy = 0) => {
    let ex = sx, ey = sy;
    if (look.px != null) { ex += clamp((look.px - S.x0 - x * u) / 260, -1, 1) * look.on; ey += clamp((look.py - S.y0 - y * u) / 260, -1, 1) * look.on; }
    shift(R[k + "Eye"], `translate(${(clamp(ex, -1, 1) * reach).toFixed(2)}px,${(clamp(ey, -1, 1) * reach).toFixed(2)}px)`);
  };
  const hits = {};

  /* scene 0: the room, then the camera goes into the phone */
  const room = 1 - span(p, .088, .1);
  see(R.roomF, room); ["roomB", "roomM"].forEach(k => see(R[k], p < .088 ? 1 : 0));
  if (room) {
    const z = move(p, .026, .088), me = P ? [16, 60, 1.2] : [300, 20, 1.5], desk = P ? 190 : 270;
    const F = [me[0] + 124 * me[2], me[1] + 2 * me[2]], V = [0, (low - top) / 2];
    const full = Math.max(2 * half / 54, H / 106) / me[2] * 1.12, s = Math.exp(Math.log(full) * z);
    const zoom = (k, sc, depth) => put(R[k], (F[0] + (V[0] - F[0]) * z - F[0] * sc + look.x * depth * (1 - z)) * u, (F[1] + (V[1] - F[1]) * z - F[1] * sc + look.y * depth * (1 - z)) * u, sc);
    zoom("roomB", s ** .45, 5); zoom("roomM", s ** .65, 11); zoom("roomF", s, 20);
    put(R.me, ...me); put(R.desk, 0, desk);
    put(R.bot, P ? -140 : -110, desk + 26, P ? 1 : 1.35);
    put(R.rShelf, P ? -120 : -70, P ? -90 : -130, P ? .85 : 1.15);
    put(R.rWin, P ? 130 : 620, P ? -200 : -170, P ? .75 : 1.2);
    see(R.mini, 1 - span(p, .05, .075));
    const toPhone = move(p, .012, .03);
    eyesTo("c0", me[0], me[1] - 60 * me[2], 4.2, mix(-.8, .9, toPhone), mix(.7, .5, toPhone));
    see(R.c0Smile, 0); see(R.c0Flat, 1);
  }

  /* scene 1: shelf and cart. The camera then moves down to the packing table. */
  const down = move(p, .255, .325), shelfOn = p > .06 && down < 1;
  const board = P ? [0, -48, .66] : [250, -70, 1], sx = P ? 145 : 215, itemS = P ? .92 : 1.25;
  const cart1 = P ? [6, 232, 1.02, 0] : [270, 330, 1.45, 0];
  ["shelfB", "shelfM"].forEach(k => see(R[k], shelfOn ? 1 : 0));
  slide("shelfB", 0, -H * down * .999, 5); slide("shelfM", 0, -H * down, 11);
  put(R.board, ...board);
  put(R.reel, board[0] + sx, board[1], itemS);
  if (shelfOn && !room) hits.reel = [board[0] + sx, board[1] - 55 * itemS, 110 * itemS, 120 * itemS];

  /* scene 2: pack */
  const ty = P ? 200 : 270, away = move(p, .478, .55), rightEdge = half + 40;
  const box2 = P ? [66, ty + 34, 1.05, 0] : [350, ty + 44, 1.45, 0];
  const packOn = p > .25 && away < 1, below = H * (1 - down);
  ["packB", "packF"].forEach(k => see(R[k], packOn ? 1 : 0));
  slide("packB", -away * (2 * half + 80), below, 6); slide("packF", -away * (2 * half + 260), below, 14);
  put(R.wall, rightEdge, 0); put(R.table, rightEdge + 40, ty);
  put(R.pWin, P ? -120 : 40, P ? -110 : -170, P ? .8 : 1.15); put(R.pShelf, P ? 130 : 520, P ? -110 : -150, P ? .7 : 1.1);
  put(R.roll, P ? -170 : -60, ty + (P ? 100 : 110), P ? .9 : 1.3);

  /* cart: beside the shelf, on the table, tipped, gone */
  const stand = P ? [-120, ty + 20, .92, 0] : [30, ty + 30, 1.3, 0], tip = P ? [-52, -72, .92, 72] : [180, -90, 1.3, 72];
  const leave = move(p, .37, .408);
  let cart = mixAll(cart1, stand, down);
  cart = mixAll(cart, tip, move(p, .322, .352));
  cart = mixAll(cart, [-half - 260, tip[1] - 40, cart[2], 20], leave);
  cart[1] += Math.sin(span(p, .188, .21) * Math.PI) * 9 + Math.sin(span(p, .236, .255) * Math.PI) * 9;
  const cartOn = p > .06 && leave < 1 ? 1 : 0;
  ["cartB", "cartF"].forEach(k => { see(R[k], cartOn); put(R[k], ...cart); });
  const inCart = (x, y) => { const a = cart[3] * Math.PI / 180, c = cart[2]; return [cart[0] + (x * Math.cos(a) - y * Math.sin(a)) * c, cart[1] + (x * Math.sin(a) + y * Math.cos(a)) * c]; };

  /* scene 3 and 4 positions */
  const T = P ? 2000 : 2600, gy = P ? 196 : 270, d = ease(span(p, .5, .775)) * T, stop = move(p, .72, .785);
  const rs = P ? mix(1.12, .92, stop) : 1.4, rx = mix(half + 330, 0, back(span(p, .475, .54))) + (P ? -112 : -40) * stop;
  const cs = P ? .66 : .82, cx = P ? 128 : 290, cy = gy - 396 * cs;
  const rack = [rx - 98 * rs, gy - 98 * rs, .5 * rs, 0], hand = [rx + 88 * rs, gy - 150 * rs, .44 * rs, 0], held = [cx, cy + 156 * cs, .36 * rs, 0];
  const five = P ? [0, 262, .98, 0] : [0, 392, 1.35, 0];

  /* the parcel */
  const hop = (a, b, t, h) => { const q = mixAll(a, b, ease(t)); q[1] -= Math.sin(t * Math.PI) * h; return q; };
  let box = [...box2]; box[1] += below;
  const snap = span(p, .485, .542), grow = move(p, .885, .932);
  if (snap) box = hop(box2, rack, snap, 150);
  if (p > .76) box = hop(rack, hand, span(p, .76, .8), 90 * rs);
  if (p > .8) box = hop(hand, held, span(p, .8, .835), 26);
  if (grow) box = mixAll(held, five, grow);
  const riding = snap === 1 && p <= .76;
  const boxOn = p > .25 && !riding ? 1 : 0;
  const lid = open ?? span(p, .93, .975);                     // scene 5: 0 shut, 1 fully open
  const flap = (a, b) => p < .6 ? move(p, a, b) : 1 - back(span(lid, 0, .4));
  ["boxB", "boxF"].forEach(k => { see(R[k], boxOn); put(R[k], ...box); });
  const fL = flap(.39, .412), fR = flap(.402, .424), fB = flap(.38, .4);
  shift(R.fL, `translate(-98px) scaleX(${mix(-.8, 1, fL).toFixed(3)}) translate(98px)`);
  shift(R.fR, `translate(98px) scaleX(${mix(-.8, 1, fR).toFixed(3)}) translate(-98px)`);
  shift(R.fB, `translate(0,-204px) scaleY(${mix(1, -.9, fB).toFixed(3)}) translate(0,204px)`);
  const seal = p < .6 ? move(p, .424, .442) : 1 - span(lid, 0, .08);
  shift(R.seal, `translate(0,-204px) scaleY(${seal.toFixed(3)}) translate(0,204px)`);
  const st = span(p, .442, .46);
  see(R.stamp, st ? clamp(st * 4) : 0); put(R.stamp, 88, -146, mix(2.6, 1, back(st)), mix(-40, -10, st));
  see(R.rackBox, riding ? 1 : 0);
  if (p > .95) hits.box = [box[0], box[1] - 85 * box[2], 220 * box[2], 170 * box[2]];

  /* the two items: shelf, cart, box, and out again at the end */
  const items = [["tape", -sx, .13, .188, -46, .335, -34, P ? [-168, 34] : [-400, 220]], ["pump", 0, .175, .236, 38, .347, 36, P ? [160, 44] : [400, 240]]];
  for (const [k, ox, a, b, slot, fall, inBox, end] of items) {
    let q;
    const t = span(p, a, b), f = span(p, fall, fall + .034), cs1 = cart[2] * .82;
    const shelf = [board[0] + ox, board[1] - H * down, itemS, 0], nest = [...inCart(slot, -62), cs1, cart[3] + (slot < 0 ? -9 : 8)];
    if (p < .6) {
      q = mixAll(shelf, nest, t < 1 ? ease(t) : 1);
      q[1] -= Math.sin(t * Math.PI) * (P ? 54 : 90); q[3] += Math.sin(t * Math.PI) * 24;
      if (f) { q = mixAll(nest, [box2[0] + inBox * box2[2], box2[1] - 14 * box2[2], .8 * box2[2], 0], f); q[1] = mix(nest[1], box2[1] - 14 * box2[2], f * f); q[2] = mix(cs1, .8 * box2[2], f); }
      see(R[k], p > .06 && fL < 1 ? 1 : 0);
      if (!room && p < .255) hits[k] = [q[0], q[1] - 55 * q[2], 105 * q[2], 125 * q[2]];
    } else {
      const o = ease(span(lid, .3, .85)), i = back(span(lid, .3, .9));
      q = [mix(box[0] + inBox, end[0], o), mix(box[1] - 40 * box[2], end[1], i), mix(.7, P ? .86 : 1.5, o), mix(0, k === "tape" ? -8 : 8, o)];
      see(R[k], lid > .28 && p > .9 ? 1 : 0);
      if (p > .955 && o > .9) hits[k] = [q[0], q[1] - 60 * q[2], 105 * q[2], 130 * q[2]];
    }
    put(R[k], ...q);
  }

  /* the city */
  const cityOn = p > .47 && p < .95, z5 = 1 + grow * .3;
  ["skM", "lySun", "far", "mid", "road", "house", "ride", "near"].forEach(k => see(R[k], cityOn ? 1 : 0));
  const gold = move(p, .55, .62), sunset = move(p, .62, .7), eve = move(p, .7, .79);
  see(R.skG, cityOn ? gold : 0); see(R.skS, cityOn ? sunset : 0); see(R.skE, cityOn ? eve : 0); see(R.tint, cityOn ? eve * .42 + sunset * .06 : 0);
  if (cityOn) {
    slide("lySun", 0, 0, 3); slide("far", -d * .25, gy - 8, 5, z5); slide("mid", -d, gy - 6, 9, z5); slide("road", 0, gy - 6, 12, z5);
    slide("house", 0, 0, 12, z5); slide("ride", 0, 0, 16, z5); slide("near", -d * 1.5, low + 14, 28);
    slide("farL", -d * .25, gy - 8, 5, z5); slide("midL", -d, gy - 6, 9, z5);
    put(R.sun, P ? 120 : 420, mix(P ? -230 : -270, gy - 40, move(p, .5, .76))); shift(R.clouds, `translate(${(-d * .08).toFixed(1)}px,0)`);
    see(R.sun, 1 - eve); see(R.clouds, .9 - eve * .75);
    put(R.tower, P ? 520 : 610, 0); put(R.dash, -(d % 160), 0); put(R.tuk, 1000 - d * .85, 34, P ? .95 : 1.2);
    put(R.home, (P ? 172 : 380) + T - d, gy + 2, P ? .95 : 1.15); put(R.cus, cx + T - d, cy, cs);
    put(R.rider, rx, gy + 12, rs);
    const spin = (d + rx * 1) / 30 * 57.3; turn(R.w1, spin); turn(R.w2, spin);
    const give = move(p, .765, .79) * (1 - move(p, .835, .86)), take = move(p, .795, .83);
    turn(R.arm1, mix(44, 8, give)); turn(R.arm2, mix(-50, -14, give));
    turn(R.cl1, mix(98, 96, take)); turn(R.cl2, mix(-6, -66, take)); turn(R.cr1, mix(82, 84, take)); turn(R.cr2, mix(6, 66, take));
    const glad = span(p, .822, .84); see(R.c4Smile, glad); see(R.c4Flat, 1 - glad);
    eyesTo("rid", rx, gy - 206 * rs, 2.6, .35 * (1 - stop) + .5 * give); eyesTo("c4", cx, cy - 58 * cs, 4, -.7 * (1 - take), .5 * take);
    if (snap === 1 && p < .885) hits.rider = [rx + 10 * rs, gy - 150 * rs, 130 * rs, 220 * rs];
  }
  see(R.farL, cityOn ? eve * .8 : 0); see(R.midL, cityOn ? eve : 0);
  see(R.near, cityOn && p < .885 ? span(p, .535, .56) : 0);

  /* scene 5: light */
  const glow = span(lid, .1, .6);
  see(R.light, p > .885 ? Math.max(move(p, .9, .935), 0) : 0);
  see(R.rays, p > .9 ? glow : 0); put(R.ray, five[0], five[1] - 178 * five[2], .35 + .75 * ease(glow));

  for (const k in S.H) {
    const h = hits[k], e = S.H[k];
    e.hidden = !h;
    if (!h) continue;
    const w = Math.max(48, h[2] * u), t = Math.max(48, h[3] * u);
    style(e, "width", w.toFixed(1) + "px"); style(e, "height", t.toFixed(1) + "px");
    shift(e, `translate(${S.x0 + h[0] * u - w / 2}px,${S.y0 + h[1] * u - t / 2}px)`);
  }
  return lid;
}

/* ---------- small product card, connected to the real cart ---------- */
const card = document.getElementById("tapcard");
let cardHome = null;
function showCard(k) {
  const item = PRODUCTS.find(x => x.id === HITS[k]);
  if (!item || typeof addBtn !== "function") return;           // sold elsewhere, or the shop is still loading
  card.innerHTML = `<div class="shot">${photo(item)}</div><div class="info"><b>${esc(item.name)}</b><p>${priceHTML(item)}</p>${addBtn(item)}</div><button type="button" class="x" aria-label="Close">×</button>`;
  card.hidden = false;
  cardHome = shown;
}
const hideCard = () => { card.hidden = true; };
card.addEventListener("click", e => { if (e.target.closest(".x")) hideCard(); });
addEventListener("keydown", e => { if (e.key === "Escape") hideCard(); });

/* ---------- running it ---------- */
const caps = [...pin.querySelectorAll("[data-cap]")], WHEN = [[-1, .045], [.115, .25], [.315, .465], [.535, .725], [.785, .885]];
const final = document.getElementById("final"), parts = [...final.children], hint = document.getElementById("hint");
const route = document.getElementById("route"), routeClip = document.getElementById("routeClip"), routeLine = document.getElementById("routeLine"), routeDot = document.getElementById("routeDot");
const fill = document.getElementById("storyFill"), chapters = [...document.querySelectorAll("[data-chapter]")], fade = document.getElementById("dissolve");
const STARTS = [.08, .28, .48, .75, .9];
const stills = document.getElementById("stills");
let routeWide = 0;
const measure = () => { const s = getComputedStyle(route); routeWide = pin.clientWidth - parseFloat(s.left) - parseFloat(s.right); };
let stage = null, shown = 0, last = 0, busy = false, replay = null, waveTimer;
const look = { x: 0, y: 0, tx: 0, ty: 0, px: null, py: null, on: 0, ton: 0 };

const goal = () => { const r = hero.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - pin.offsetHeight)); };

function overlay(p, lid) {
  caps.forEach((c, i) => {
    const [a, b] = WHEN[i], v = Math.min(span(p, a, a + .022), 1 - span(p, b - .012, b + .008));
    see(c, v); shift(c, `translateY(${((1 - ease(span(p, a, a + .03))) * 34 - span(p, b - .012, b + .008) * 24).toFixed(1)}px)`);
  });
  see(hint, 1 - span(p, .006, .03));
  parts.forEach((e, i) => { const t = span(lid, .32 + i * .12, .72 + i * .12); see(e, p > .9 ? clamp(t * 2) : 0); shift(e, `translateY(${((1 - back(t)) * (150 - i * 40)).toFixed(1)}px) scale(${(.55 + .45 * back(t)).toFixed(3)})`); });
  const q = ease(span(p, .5, .775));
  see(route, Math.min(span(p, .505, .53), 1 - span(p, .78, .8)));
  shift(routeClip, `translateX(${((q - 1) * 100).toFixed(2)}%)`); shift(routeLine, `translateX(${((1 - q) * 100).toFixed(2)}%)`);
  shift(routeDot, `translate(${(q * routeWide).toFixed(1)}px,${(Math.sin(q * Math.PI * 4) * -7).toFixed(1)}px)`);
  shift(fill, `scaleX(${p.toFixed(4)})`);
  let now = -1; STARTS.forEach((s, i) => { if (p >= s - .001) now = i; });
  chapters.forEach((c, i) => { c.classList.toggle("done", i <= now); i === now ? c.setAttribute("aria-current", "step") : c.removeAttribute("aria-current"); });
  see(fade, move(p, .982, 1));
}

function tick(now) {
  busy = false;
  if (calm.matches || !stage) return;
  const dt = Math.min(now - last, 100); last = now;
  const k = 1 - Math.exp(-dt / 130), to = goal();
  shown += (to - shown) * k;
  look.x += (look.tx - look.x) * k; look.y += (look.ty - look.y) * k; look.on += (look.ton - look.on) * k;
  let moving = Math.abs(to - shown) > .00015 || Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) + Math.abs(look.ton - look.on) > .004;
  if (!moving) { shown = to; look.x = look.tx; look.y = look.ty; look.on = look.ton; }
  let open = null;
  if (replay != null) { replay += dt / 1500; if (replay >= 1 || shown < .95) replay = null; else { open = replay; moving = true; } }
  overlay(shown, draw(stage, shown, look, open));
  if (!card.hidden && Math.abs(shown - cardHome) > .05) hideCard();
  if (moving) wake();
}
function wake() { if (!busy) { busy = true; requestAnimationFrame(t => { if (t - last > 200) last = t - 16; tick(t); }); } }

const chapterStops = [.15, .463, .62, .86, 1];
function start() {
  const quiet = calm.matches;
  hero.classList.toggle("quiet", quiet);
  hideCard();
  document.getElementById("art").innerHTML = ""; stills.innerHTML = ""; stage = null;
  if (quiet) {
    const words = [...caps.slice(1).map(c => c.textContent), final.querySelector("p").textContent];
    stills.innerHTML = words.map((w, i) => `<figure><div class="art"></div><figcaption>${w}</figcaption></figure>`).join("") + '<a class="btn" href="#products">Shop now</a>';
    stills.querySelectorAll(".art").forEach((a, i) => draw(makeStage(a, true), [.15, .463, .585, .86, .985][i]));
    return;
  }
  stage = makeStage(document.getElementById("art"), false);
  pin.classList.toggle("port", stage.P);
  measure();
  shown = goal();
  wake();
}

document.body.insertAdjacentHTML("afterbegin", DEFS);
addEventListener("scroll", () => { look.tx = look.ty = look.ton = 0; wake(); }, { passive: true });
let width = 0;
addEventListener("resize", () => {
  if (calm.matches) { if (innerWidth !== width) start(); width = innerWidth; return; }
  stage.layout(); pin.classList.toggle("port", stage.P); measure(); wake();
});
const follow = (x, y) => {
  if (calm.matches || !stage || scrollY > hero.offsetHeight) return;
  const r = pin.getBoundingClientRect();
  look.px = x - r.left; look.py = y - r.top; look.ton = 1;
  look.tx = clamp(look.px / r.width * 2 - 1, -1, 1); look.ty = clamp(look.py / r.height * 2 - 1, -1, 1);
  wake();
};
addEventListener("pointermove", e => { if (e.pointerType === "mouse") follow(e.clientX, e.clientY); }, { passive: true });
["touchstart", "touchmove"].forEach(n => addEventListener(n, e => follow(e.touches[0].clientX, e.touches[0].clientY), { passive: true }));

hero.addEventListener("click", e => {
  const hit = e.target.closest("[data-hit]"), ch = e.target.closest("[data-chapter]");
  if (hit) {
    const k = hit.dataset.hit;
    if (k === "rider") { const art = hit.closest(".art"); art.classList.remove("hello"); void art.offsetWidth; art.classList.add("hello"); clearTimeout(waveTimer); waveTimer = setTimeout(() => art.classList.remove("hello"), 1900); }
    else if (k === "box") { if (stage) { replay = 0; hideCard(); wake(); } }
    else showCard(k);
  } else if (ch) {
    const y = hero.offsetTop + chapterStops[+ch.dataset.chapter] * (hero.offsetHeight - pin.offsetHeight);
    scrollTo({ top: y, behavior: "smooth" });
  } else if (e.target.closest("#skip")) {
    hideCard();
    scrollTo({ top: hero.offsetTop + hero.offsetHeight, behavior: "instant" });
  }
});
/* idle movement only runs while the opening is on screen */
new IntersectionObserver(([e]) => { hero.classList.toggle("live", e.isIntersecting); if (!e.isIntersecting) hideCard(); }).observe(hero);
calm.addEventListener("change", start);
width = innerWidth;
start();
})();
