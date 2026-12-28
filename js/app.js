"use strict";
/* index.html#preview shows the seller's unsaved draft, in that browser only. */
let previewing = false;
if (!isOnline && location.hash === "#preview") {
  try {
    const draft = JSON.parse(localStorage.getItem("agaya_draft_v1")).data;
    PRODUCTS.splice(0, PRODUCTS.length, ...draft.products);
    Object.assign(CONFIG, draft.config);
    previewing = true;
  } catch {}
}
/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const all = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rs = n => "Rs. " + n.toLocaleString("en-US");
const isSet = v => !!v && !String(v).includes("[");
const show = v => isSet(v) ? esc(v) : `<span class="ph">${esc(v)}</span>`;
const byId = id => PRODUCTS.find(p => p.id === id);
const reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
const phoneMQ = matchMedia("(orientation: portrait) and (max-width: 1024px)");

const ICONS = {
  "Kitchen": '<path d="M8 22h26v8a10 10 0 0 1-10 10h-6A10 10 0 0 1 8 30zM34 25h10M15 16c-3-4 3-5 0-9M24 16c-3-4 3-5 0-9"/>',
  "Household": '<path d="M6 23 24 8l18 15M11 20v21h26V20M20 41V29h8v12"/>',
  "Tools & Hardware": '<path d="M30 8a10 10 0 0 0-9 14L8 35a4 4 0 0 0 6 6l13-13a10 10 0 0 0 13-13l-7 6-6-2-2-6z"/>',
  "Electrical": '<path d="M18 32c0-4-7-7-7-15a13 13 0 0 1 26 0c0 8-7 11-7 15zM19 38h10M21 43h6M26 12l-6 9h8l-6 9"/>'
};
const CATS = Object.keys(ICONS);
const icon = c => `<svg class="i" viewBox="0 0 48 48" aria-hidden="true">${ICONS[c]||ICONS.Household}</svg>`;
const photo = p => p.image
  ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">${p.imageNote ? `<span class="tag">${esc(p.imageNote)}</span>` : ""}`
  : `<div class="nophoto" role="img" aria-label="Photo of ${esc(p.name)} not added yet">${icon(p.category)}<span class="ph">[Product photo]</span></div>`;
const priceHTML = p => p.price == null ? `<span class="soonprice">Price coming soon</span>` : `<span class="new">${rs(p.price)}</span>${p.old ? `<s class="old"><span class="sr">was </span>${rs(p.old)}</s>` : ""}`;
const off = p => p.price != null && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
const offBadge = p => off(p) ? `<span class="off">-${off(p)}%</span>` : "";

/* saved items, kept in this browser only */
const WISH_KEY = "agaya_saved_v1";
let wished = new Set();
try { wished = new Set(JSON.parse(localStorage.getItem(WISH_KEY) || "[]").filter(byId)); } catch {}
const heart = p => `<button class="heart" type="button" data-wish="${p.id}" aria-pressed="${wished.has(p.id)}" aria-label="Save ${esc(p.name)}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15 12 20 12 20z"/></svg></button>`;

const canBuy = p => !!p && p.inStock && p.price != null;
const addBtn = p => `<button class="btn" type="button" data-add="${p.id}" ${canBuy(p)?"":"disabled"}>${!p.inStock?"Out of stock":p.price==null?"Coming soon":"Add to cart"}</button>`;

/* ---------- footer ---------- */
$("year").textContent = new Date().getFullYear();
$("credits").innerHTML = PHOTO_CREDITS.map(c => `<li>${esc(c.what)}: <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.by)}</a>, ${esc(c.licence)} (cropped)</li>`).join("");
$("footCats").innerHTML = CATS.map(c => `<li><button class="linkish" type="button" data-cat="${c}">${esc(c)}</button></li>`).join("");
$("footDelivery").innerHTML = CONFIG.zones.map(z => `<li>${esc(z.label)}: ${z.charge==null ? '<span class="ph">[Rs. ___]</span>' : rs(z.charge)}</li>`).join("")
  + `<li>Delivery time: ${show(CONFIG.deliveryTime)}</li>`;
$("footReturn").innerHTML = show(CONFIG.returnPolicy);
$("footFb").innerHTML = isSet(CONFIG.facebook)
  ? `<a href="${esc(CONFIG.facebook)}" target="_blank" rel="noopener">Facebook</a>`
  : `Facebook ${show(CONFIG.facebook)}`;
all("[data-wa]").forEach(a => {
  if (isSet(CONFIG.whatsapp)) { a.href = "https://wa.me/" + CONFIG.whatsapp; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", e => { e.preventDefault(); toast("WhatsApp number එක තවම දාලා නැහැ. [94XXXXXXXXX]"); });
});
let toastTimer;
function toast(msg){ const t=$("toast"); t.textContent=msg; t.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.hidden=true,3500); }

/* ---------- help ---------- */
const charges = CONFIG.zones.map(z => `${esc(z.label)}: ${z.charge == null ? '<span class="ph">[Rs. ___]</span>' : rs(z.charge)}`).join("<br>");
$("faq").innerHTML = [
  ["Order කරන්නේ කොහොමද?", "භාණ්ඩ cart එකට එකතු කර, ඔබේ විස්තර පුරවා, order එක WhatsApp එකෙන් එවන්න."],
  ["ගෙවන්න පුළුවන් විදි මොනවාද?", "Cash on Delivery හෝ Bank Transfer. Bank විස්තර අපි WhatsApp එකෙන් එවන්නම්. Website එකේ card payment නැහැ."],
  ["Delivery ගාස්තුව සහ කාලය?", `${charges}<br>Delivery time: ${show(CONFIG.deliveryTime)}`],
  ["Return / exchange කරන්න පුළුවන්ද?", show(CONFIG.returnPolicy)],
  ["භාණ්ඩ අලුත්ද?", "ඔව්. Brand new items පමණයි."]
].map(([q,a], i) => `<details class="reveal" style="--n:${i}"><summary>${q}</summary><p>${a}</p></details>`).join("");

/* ---------- categories, offers, products ---------- */
let filter = "All", query = "";
const countIn = c => PRODUCTS.filter(p => p.category === c).length;

$("cats").innerHTML = CATS.map((c,i) => `<button class="cat reveal" style="--n:${i}" type="button" data-cat="${c}" aria-pressed="false">
  <span class="pic"><img src="${CATEGORY_PHOTOS[c]}" alt="" loading="lazy"></span><span class="mark">${icon(c)}</span><b>${esc(c)}</b><span>${countIn(c) ? countIn(c)+(countIn(c)>1?" items":" item") : "Coming soon / ඉක්මනින්"}</span></button>`).join("");

const offers = PRODUCTS.filter(p => p.price != null && p.old > p.price);
$("offers").hidden = !offers.length;
$("deals").innerHTML = offers.map((p,i) => `<article class="deal reveal" style="--n:${i}">
  <div class="shot">${photo(p)}${offBadge(p)}</div>
  <div><h3>${esc(p.name)}</h3><s class="old">${rs(p.old)}</s><span class="new">${rs(p.price)}</span>${addBtn(p)}</div></article>`).join("");

$("pills").innerHTML = ["All",...CATS,"Saved"].map(c => `<button class="pill" type="button" data-pill="${c}">${esc(c)}</button>`).join("");
const savedLabel = () => document.querySelector('[data-pill="Saved"]').textContent = `♡ Saved (${wished.size})`;
savedLabel();

let order = "";
const SORTS = {
  low:  (a,b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  high: (a,b) => (b.price ?? -1) - (a.price ?? -1),
  off:  (a,b) => off(b) - off(a)
};
$("sort").addEventListener("change", e => { order = e.target.value; renderGrid(); });

function renderGrid(){
  const q = query.trim().toLowerCase();
  const list = PRODUCTS.filter(p => (filter==="All" || p.category===filter || (filter==="Saved" && wished.has(p.id))) &&
    (!q || [p.name,p.category,...p.features].join(" ").toLowerCase().includes(q)));
  if (order) list.sort(SORTS[order]);
  const soon = q || order ? [] : CATS.filter(c => !countIn(c) && (filter==="All"||filter===c));
  let n = 0;
  $("grid").innerHTML =
    list.map(p => `<article class="card reveal" style="--n:${n++%4}" data-id="${p.id}">
      <div class="shot">${photo(p)}${offBadge(p)}</div>${heart(p)}
      <div class="body"><h3><button type="button" data-view="${p.id}">${esc(p.name)}</button></h3>
      <ul>${p.features.slice(0,4).map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
      <p class="price">${priceHTML(p)}</p>${addBtn(p)}</div></article>`).join("") +
    soon.map(c => `<article class="card soon reveal" style="--n:${n++%4}">${icon(c)}<h3>${esc(c)}</h3><p>Coming soon / ඉක්මනින්</p></article>`).join("") ||
    `<div class="empty"><p>${filter==="Saved" && !q ? "තවම save කරපු භාණ්ඩ නැහැ. ♡ ඔබන්න." : "ගැළපෙන භාණ්ඩයක් හමු වුණේ නැහැ."}</p><button class="btn dark" type="button" data-reset>Show all items</button></div>`;
  all("[data-pill]").forEach(b => b.setAttribute("aria-pressed", b.dataset.pill===filter));
  all("#cats [data-cat]").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat===filter));
  watch($("grid"));
}
$("q").addEventListener("input", e => { query = e.target.value; renderGrid(); });

/* ---------- entrance on scroll ---------- */
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { rootMargin:"0px 0px -40px" }) : null;
function watch(root){
  if (!io || reduceMQ.matches) return;
  all(".reveal", root).forEach(el => {
    io.observe(el);
    el.addEventListener("animationend", () => el.classList.remove("in","reveal"), { once:true });
  });
}

/* ---------- cart ---------- */
const KEY = previewing ? "agaya_cart_preview" : "agaya_cart_v1";
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
  for (const [id,q] of Object.entries(saved)) if (canBuy(byId(id)) && Number.isInteger(q) && q>0) cart[id] = Math.min(q,99);
} catch {}

const items = () => Object.entries(cart).map(([id,qty]) => ({ p:byId(id), qty }));
function totals(){
  const subtotal = items().reduce((s,{p,qty}) => s + p.price*qty, 0);
  const zone = CONFIG.zones.find(z => z.id === $("area").value) || CONFIG.zones[0];
  const known = zone.charge != null;
  return { subtotal, zone, known, total: subtotal + (known ? zone.charge : 0) };
}
function renderCart(){
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  const list = items(), n = list.reduce((s,i)=>s+i.qty,0);
  $("count").textContent = n;
  $("cartBtn").setAttribute("aria-label", `Open cart, ${n} item${n===1?"":"s"}`);
  $("emptyCart").style.display = n ? "none" : "grid";
  $("full").style.display = n ? "grid" : "none";
  $("lines").innerHTML = list.map(({p,qty}) => `<div class="line"><div class="shot">${photo(p)}</div><div>
    <b>${esc(p.name)}</b><span class="note">${rs(p.price)} each</span>
    <div class="qty">
      <button type="button" data-q="-1" data-id="${p.id}" aria-label="Less ${esc(p.name)}">−</button><output>${qty}</output>
      <button type="button" data-q="1" data-id="${p.id}" aria-label="More ${esc(p.name)}">+</button>
      <button type="button" class="rm" data-rm="${p.id}">Remove</button><span class="sum">${rs(p.price*qty)}</span>
    </div></div></div>`).join("");
  renderTotals();
}
function renderTotals(){
  const t = totals();
  $("totals").innerHTML = `<div><span>Subtotal</span><span>${rs(t.subtotal)}</span></div>
    <div><span>Delivery (${esc(t.zone.label)})</span><span>${t.known ? rs(t.zone.charge) : '<span class="ph">[Rs. ___]</span>'}</span></div>
    <div class="tot"><span>Total</span><span>${rs(t.total)}${t.known ? "" : " + delivery"}</span></div>`;
  $("status").textContent = ""; $("manual").hidden = true;
  updateLink();
}
function add(id, from){
  const p = byId(id); if (!canBuy(p)) return;
  cart[id] = Math.min((cart[id]||0)+1, 99);
  renderCart();
  fly(p, from);
}
function bumpCart(){ const b=$("cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
function fly(p, from){
  if (reduceMQ.matches || !from || !document.body.animate) return bumpCart();
  const to = $("cartBtn").getBoundingClientRect(), size = Math.min(from.width, 130);
  const el = document.createElement("div");
  el.className = "flyer"; el.setAttribute("aria-hidden","true"); el.innerHTML = photo(p);
  const x = from.left+from.width/2-size/2, y = from.top+from.height/2-size/2;
  Object.assign(el.style, { left:x+"px", top:y+"px", width:size+"px", height:size+"px" });
  document.body.appendChild(el);
  const dx = to.left+to.width/2-size/2-x, dy = to.top+to.height/2-size/2-y;
  el.animate([
    { transform:"translate(0,0) scale(1)", opacity:1 },
    { transform:`translate(${dx*.5}px,${dy*.5-80}px) scale(.6)`, opacity:1, offset:.5 },
    { transform:`translate(${dx}px,${dy}px) scale(.15)`, opacity:.3 }
  ], { duration:1200, easing:"cubic-bezier(.4,0,.2,1)" }).onfinish = () => { el.remove(); bumpCart(); };
}

/* ---------- order message ---------- */
const val = id => $(id).value.trim();
function message(){
  const t = totals();
  const lines = items().map(({p,qty},i) => `${i+1}. ${p.name}\n   ${qty} × ${rs(p.price)} = ${rs(p.price*qty)}`);
  return [
    "*Agaya - නව ඇණවුමක් (New order)*", "",
    ...lines, "",
    `Subtotal: ${rs(t.subtotal)}`,
    `Delivery (${t.zone.label}): ${t.known ? rs(t.zone.charge) : "to be confirmed"}`,
    `*Total: ${rs(t.total)}${t.known ? "" : " + delivery"}*`, "",
    "*පාරිභෝගික විස්තර (Customer)*",
    `Name: ${val("name")}`, `Phone: ${val("phone")}`, `Address: ${val("address")}`, `Town: ${val("town")}`,
    `Payment: ${document.querySelector('input[name="pay"]:checked').value}`,
    ...(val("note") ? [`Note: ${val("note")}`] : [])
  ].join("\n");
}
const waURL = () => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message())}`;
/* The send button is a real link so it also works where pop-ups are blocked. */
function updateLink(){ if (isSet(CONFIG.whatsapp)) $("send").href = waURL(); }

const CHECKS = {
  name:    [v => v.length >= 2, "කරුණාකර ඔබේ නම දාන්න."],
  phone:   [v => /^(0\d{9}|\+?94\d{9})$/.test(v.replace(/[\s-]/g,"")), "නිවැරදි phone number එකක් දාන්න (උදා: 0771234567)."],
  address: [v => v.length >= 5, "කරුණාකර ලිපිනය දාන්න."],
  town:    [v => v.length >= 2, "කරුණාකර නගරය දාන්න."]
};
function check(id){
  const [ok,msg] = CHECKS[id], good = ok(val(id));
  $(id).setAttribute("aria-invalid", !good);
  $("e-"+id).textContent = good ? "" : msg;
  return good;
}
function validate(){
  const bad = Object.keys(CHECKS).filter(id => !check(id));
  if (bad.length) $(bad[0]).focus();
  return !bad.length && items().length > 0;
}
$("order").addEventListener("input", e => {
  if (e.target.getAttribute("aria-invalid") === "true") check(e.target.id);
  if (e.target.id === "area") renderTotals(); else updateLink();
});
$("order").addEventListener("change", e => { if (e.target.id === "area") renderTotals(); else updateLink(); });
$("order").addEventListener("submit", e => e.preventDefault());
$("send").addEventListener("click", e => {
  if (!validate()) return e.preventDefault();
  if (!isSet(CONFIG.whatsapp)) {
    e.preventDefault();
    $("status").textContent = "WhatsApp number එක තවම දාලා නැහැ. [94XXXXXXXXX] — 'Copy order' භාවිතා කරන්න.";
    return;
  }
  $("send").href = waURL();
  $("status").textContent = "WhatsApp open වුණේ නැත්නම් 'Copy order' ඔබන්න.";
});
$("copyBtn").addEventListener("click", async () => {
  if (!validate()) return;
  const text = message();
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = "Order එක copy වුණා. WhatsApp chat එකේ paste කරන්න.";
  } catch {
    const m = $("manual"); m.value = text; m.hidden = false; m.focus(); m.select();
    $("status").textContent = "පහත text එක select කර copy කරන්න.";
  }
});
$("area").innerHTML = CONFIG.zones.map(z => `<option value="${z.id}">${esc(z.label)}</option>`).join("");

/* ---------- dialogs, clicks, menu ---------- */
function quickView(id){
  const p = byId(id);
  const more = PRODUCTS.filter(x => x.id !== id)
    .sort((a,b) => (b.category === p.category) - (a.category === p.category)).slice(0,3);
  $("qvin").innerHTML = `<div class="shot">${photo(p)}${offBadge(p)}</div><div>
    <p class="note">${esc(p.category)}</p><h2 id="qvName" style="font-size:1.35rem">${esc(p.name)}</h2>
    <ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
    <p>${priceHTML(p)}</p>${addBtn(p)}${heart(p)}</div>
    ${more.length ? `<div class="related"><h3>You may also like</h3><div>${more.map(x => `<button type="button" data-view="${x.id}"><span class="shot">${photo(x)}</span><span>${esc(x.name)}</span></button>`).join("")}</div></div>` : ""}`;
  if (!$("qv").open) $("qv").showModal();
  $("qv").scrollTop = 0;
}
function closeDialog(d){
  if (reduceMQ.matches) return d.close();
  if (d.classList.contains("closing")) return;
  d.classList.add("closing");
  setTimeout(() => { d.close(); d.classList.remove("closing"); }, 280);
}
all("dialog").forEach(d => d.addEventListener("cancel", e => { e.preventDefault(); closeDialog(d); }));
const scrollToId = id => $(id).scrollIntoView({ behavior: reduceMQ.matches ? "auto" : "smooth" });
function setFilter(c){ filter = c; query = ""; $("q").value = ""; renderGrid(); }
const header = $("top"), burger = $("burger");
function menu(open){ header.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); }
burger.addEventListener("click", () => menu(!header.classList.contains("open")));
addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
$("cartBtn").addEventListener("click", () => { menu(false); $("drawer").showModal(); });
$("searchBtn").addEventListener("click", () => { menu(false); $("q").focus({ preventScroll:true }); scrollToId("products"); });

document.addEventListener("click", e => {
  const t = e.target;
  const hit = s => t.closest(s);
  let b;
  if ((b = hit('a[href^="#"]')) && !b.hasAttribute("data-wa") && b.id !== "send") {
    const id = b.getAttribute("href").slice(1);
    if ($(id)) { e.preventDefault(); menu(false); scrollToId(id); }
  }
  else if ((b = hit("[data-add]"))) {
    const host = b.closest(".card,.deal,.qv");
    const from = host?.querySelector(".shot").getBoundingClientRect();
    if ($("qv").open) $("qv").close();
    add(b.dataset.add, from);
  }
  else if ((b = hit("[data-wish]"))) {
    const id = b.dataset.wish;
    wished.has(id) ? wished.delete(id) : wished.add(id);
    try { localStorage.setItem(WISH_KEY, JSON.stringify([...wished])); } catch {}
    all(`[data-wish="${id}"]`).forEach(h => h.setAttribute("aria-pressed", wished.has(id)));
    savedLabel();
    if (filter === "Saved") renderGrid();
  }
  else if ((b = hit("[data-view]"))) quickView(b.dataset.view);
  else if ((b = hit("[data-cat]"))) { setFilter(b.dataset.cat); scrollToId("products"); }
  else if ((b = hit("[data-pill]"))) setFilter(b.dataset.pill);
  else if (hit("[data-reset]")) setFilter("All");
  else if (hit("[data-close]")) closeDialog(hit("dialog"));
  else if ((b = hit("[data-q]"))) {
    const id = b.dataset.id, q = cart[id] + +b.dataset.q;
    if (q < 1) delete cart[id]; else cart[id] = Math.min(q,99);
    renderCart();
    $("lines").querySelector(`[data-q="${b.dataset.q}"][data-id="${id}"]`)?.focus();
  }
  else if ((b = hit("[data-rm]"))) { delete cart[b.dataset.rm]; renderCart(); }
  else if (t.tagName === "DIALOG") closeDialog(t);   // click on the backdrop
});

/* ---------- highlights strip ---------- */
const slides = $("slides"), dots = $("dots"), play = $("play");
const featured = PRODUCTS.slice(0, 6);
$("highlights").hidden = !featured.length;
slides.innerHTML = featured.map(p => `<button class="slide" type="button" data-view="${p.id}">
  <span class="copytext"><b>${esc(p.name)}</b><small>${p.features.slice(0,3).map(esc).join(" · ")}</small>
  <span class="price">${p.price == null ? "Price coming soon" : rs(p.price)}</span></span>
  <span class="shot">${photo(p)}</span></button>`).join("");
dots.innerHTML = featured.map((p,i) => `<button class="dot" type="button" data-slide="${i}" aria-label="Show ${esc(p.name)}"><i></i></button>`).join("");
let slide = 0, paused = reduceMQ.matches;
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.500 5H17v14h-3.500z"/></svg>';
const slideLeft = i => slides.children[i].offsetLeft - slides.children[0].offsetLeft;
function mark(i){
  slide = i;
  all(".dot", dots).forEach((d,n) => n === i ? d.setAttribute("aria-current","true") : d.removeAttribute("aria-current"));
}
function go(i){ mark(i); slides.scrollTo({ left: slideLeft(i), behavior: reduceMQ.matches ? "auto" : "smooth" }); }
function setPaused(p){
  paused = p;
  dots.classList.toggle("paused", p);
  play.innerHTML = p ? PLAY : PAUSE;
  play.setAttribute("aria-label", p ? "Play highlights" : "Pause highlights");
}
play.addEventListener("click", () => setPaused(!paused));
dots.addEventListener("click", e => { const d = e.target.closest("[data-slide]"); if (d) go(+d.dataset.slide); });
dots.addEventListener("animationend", () => { if (!paused) go((slide + 1) % featured.length); });
/* a swipe moves the dots too */
let settle;
slides.addEventListener("scroll", () => {
  clearTimeout(settle);
  settle = setTimeout(() => {
    let best = 0;
    featured.forEach((_,i) => { if (Math.abs(slideLeft(i) - slides.scrollLeft) < Math.abs(slideLeft(best) - slides.scrollLeft)) best = i; });
    if (best !== slide) mark(best);
  }, 140);
}, { passive:true });
/* the timer only runs while the strip is on screen and no dialog is open */
let inView = false;
const hold = () => dots.classList.toggle("paused", paused || !inView || !!document.querySelector("dialog[open]"));
if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; hold(); }, { threshold:.4 }).observe(slides);
all("dialog").forEach(d => new MutationObserver(hold).observe(d, { attributes:true, attributeFilter:["open"] }));
if (featured.length) { mark(0); setPaused(paused); dots.classList.add("paused"); }

/* ---------- product video ---------- */
(() => {
  const info = PRODUCT_VIDEOS.find(v => byId(v.product));
  if (!info) return;
  const p = byId(info.product), video = $("demoVideo"), button = $("vbtn"), parts = $("parts");
  const REPLAY = '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>';
  let visible = false, stopped = reduceMQ.matches;   // stopped = the visitor's choice

  $("demo").hidden = false;
  $("demoTitle").textContent = info.title;
  $("demoName").textContent = p.name;
  video.muted = true;
  video.poster = info.poster;
  video.src = info.src;
  video.setAttribute("aria-label", `Animation showing ${p.name}`);
  parts.innerHTML = info.parts.map((part,i) => `<li><button type="button" data-part="${i}"><i></i><b>${esc(part.head)}</b><span>${esc(part.text)}</span></button></li>`).join("");
  $("demoBuy").innerHTML = `<p>${priceHTML(p)}</p>${addBtn(p)}`;

  function label(){
    const done = video.ended, playing = !video.paused && !done;
    button.innerHTML = done ? REPLAY : playing ? PAUSE : PLAY;
    button.setAttribute("aria-label", done ? "Replay video" : playing ? "Pause video" : "Play video");
  }
  function progress(){
    const t = video.currentTime, length = video.duration || 15;
    all("button", parts).forEach((b,i) => {
      const from = info.parts[i].at, to = info.parts[i+1]?.at ?? length;
      const on = t >= from && (t < to || i === info.parts.length-1);
      b.setAttribute("aria-current", on);
      b.firstElementChild.style.transform = `scaleY(${Math.min(1, Math.max(0, (t-from)/(to-from)))})`;
    });
  }
  /* plays by itself while on screen; muted autoplay can still be refused, the button covers that */
  function sync(){
    const run = visible && !stopped && !video.ended && !document.querySelector("dialog[open]");
    if (run) video.play().catch(label); else video.pause();
  }
  button.addEventListener("click", () => {
    if (video.ended) video.currentTime = 0;
    else if (!video.paused) { stopped = true; return video.pause(); }
    stopped = false;
    video.play().catch(label);
  });
  parts.addEventListener("click", e => {
    const b = e.target.closest("[data-part]");
    if (!b) return;
    video.currentTime = info.parts[+b.dataset.part].at + .05;
    stopped = false;
    video.play().catch(label);
  });
  ["play","pause","ended"].forEach(type => video.addEventListener(type, label));
  ["timeupdate","seeked"].forEach(type => video.addEventListener(type, progress));
  video.addEventListener("error", () => $("demo").hidden = true);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([e]) => { visible = e.intersectionRatio >= .5; sync(); }, { threshold:[0,.5] }).observe(video);
  all("dialog").forEach(d => new MutationObserver(sync).observe(d, { attributes:true, attributeFilter:["open"] }));
  label();
  progress();
})();

/* ---------- words that light up on scroll ---------- */
$("words").innerHTML = $("words").textContent.trim().split(/\s+/).map(w => `<span>${esc(w)}</span>`).join(" ");
const words = all("#words span");
function lightWords(vh){
  const box = $("words").getBoundingClientRect();
  const done = reduceMQ.matches ? 1 : Math.min(1, Math.max(0, (vh*.85 - box.top) / (box.height + vh*.3)));
  words.forEach((w,i) => w.style.setProperty("--o", Math.min(1, Math.max(.18, done*words.length - i + .18)).toFixed(2)));
}

/* ---------- hero scroll scene ---------- */
const hero = $("home"), cartbox = $("cartbox"), rig = $("rig"), basket = $("basket"), shadow = $("shadow");
const word = $("word"), intro = $("intro"), h1 = $("h1"), start = $("start"), chip = $("chip"), dissolve = $("dissolve");
const wheels = all(".wheel");
const drops = all("#items > g").map(el => ({ el, n:+el.dataset.n, x:+el.dataset.x, y:+el.dataset.y, r:+el.dataset.r }));
const LABELS = ["Kitchen · Pan","Kitchen · Kettle","Tools & Hardware · Measuring tape","Household · Water pump","Electrical · Light bulb","Tools & Hardware · Wrench"];
const FROM = [-260, 90, -150, 120, -60, 210];          // sideways start offset of each item
const BEGIN = 0.12, GAP = 0.093, FALL = 0.085;

const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const span = (p,a,b) => clamp((p-a)/(b-a));
const ease = t => t*t*(3-2*t);
const speed = $("speed");
let mx = 0, my = 0, tx = 0, ty = 0, shown = null, last = 0, ticking = false;

function scene(p){
  const phone = phoneMQ.matches, still = reduceMQ.matches;
  const roll = ease(span(p, .08, .7)), shift = ease(span(p, .7, .84)), out = ease(span(p, .95, 1));
  let dip = 0, label = -1;

  for (const d of drops) {
    const a = BEGIN + d.n*GAP, t = span(p, a, a+FALL), land = span(p, a+FALL*.9, a+FALL*.9+.035);
    dip += Math.sin(land*Math.PI*2) * (1-land) * 16;
    if (t >= .9) label = Math.max(label, d.n);
    // quadratic curve from above the screen, falling faster near the end
    const u = t*t*.6 + t*.4, v = 1-u;
    const sx = d.x + FROM[d.n]*(phone?.5:1), sy = -420, cx = d.x + FROM[d.n]*.25, cy = -40;
    const x = v*v*sx + 2*v*u*cx + u*u*d.x + (phone?0:mx*(3+d.n));
    const y = v*v*sy + 2*v*u*cy + u*u*d.y + (phone?0:my*(2+d.n*.6));
    d.el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d.r + (1-u)*FROM[d.n]*.5).toFixed(1)})`);
    d.el.style.opacity = clamp(t*5);
  }

  const rollX = still ? 0 : (roll-1)*46;
  rig.setAttribute("transform", `translate(${rollX.toFixed(1)} ${(dip*.5).toFixed(1)})`);
  basket.setAttribute("transform", `translate(0 ${(dip*.5).toFixed(1)})`);
  shadow.setAttribute("transform", `translate(${rollX.toFixed(1)} 0)`);
  wheels.forEach(w => w.setAttribute("transform", `rotate(${(rollX/30*57.3*2.5).toFixed(1)})`));

  if (still) { cartbox.style.transform = cartbox.style.opacity = ""; return; }

  speed.style.opacity = span(p,.08,.2) * (1 - span(p,.68,.8)*.65);
  const vw = hero.clientWidth;
  cartbox.style.transform = phone
    ? `translateY(${shift*2}%) scale(${1 - shift*.08})`
    : `translateX(${shift*vw*.23}px) scale(${1 - shift*.14})`;
  cartbox.style.opacity = 1 - out*.6;
  word.style.transform = `translate(${-mx*18}px,${-my*10 - shift*30}px)`;
  word.style.opacity = 1 - shift*(phone ? 1 : .75);

  const gone = ease(span(p, .1, .2));
  intro.style.opacity = 1-gone;
  intro.style.transform = `translateY(${gone*30}px)`;
  intro.style.visibility = gone === 1 ? "hidden" : "visible";

  chip.textContent = label < 0 ? "" : LABELS[label];
  chip.style.opacity = label < 0 ? 0 : (1 - span(p,.7,.74)) * span(p,.16,.2);

  const rise = ease(span(p, .72, .86));
  h1.style.opacity = rise * (1 - out*.5);
  h1.style.transform = `translateY(${(1-rise)*60}px)`;
  const go = ease(span(p, .87, .92));
  start.style.opacity = go;
  start.style.visibility = go ? "visible" : "hidden";
  dissolve.style.opacity = ease(span(p, .9, 1));
}

const railLinks = all(".rail a");
const RAIL = ["home","categories","offers","products","why"];
function frame(now = performance.now()){
  ticking = false;
  // fraction of the remaining distance to cover this frame, independent of refresh rate
  const k = 1 - Math.exp(-Math.min(now - last, 50) / 220);
  last = now;
  const vh = innerHeight, rect = hero.getBoundingClientRect();
  header.classList.toggle("solid", scrollY > 30);
  if (reduceMQ.matches) scene(1);
  else {
    const target = clamp(-rect.top / Math.max(1, rect.height - $("pin").offsetHeight));
    if (shown === null || rect.bottom <= 0) shown = target;
    else shown += (target - shown) * k;
    mx += (tx - mx) * k; my += (ty - my) * k;
    const moving = Math.abs(target - shown) > .0005 || Math.abs(tx - mx) + Math.abs(ty - my) > .004;
    if (!moving) { shown = target; mx = tx; my = ty; }
    scene(shown);
    if (moving) queue();
  }
  let cur = 0;
  RAIL.forEach((id,i) => { if (!$(id).hidden && $(id).getBoundingClientRect().top < vh*.5) cur = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = 4;
  railLinks.forEach((a,i) => i===cur ? a.setAttribute("aria-current","true") : a.removeAttribute("aria-current"));
  lightWords(vh);
  const s = $("steps").getBoundingClientRect();
  $("steps").style.setProperty("--p", reduceMQ.matches ? 1 : clamp((vh*.8 - s.top) / (s.height + vh*.15)).toFixed(3));
}
function queue(){ if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
addEventListener("scroll", queue, { passive:true });
addEventListener("resize", queue);
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || reduceMQ.matches || scrollY > hero.offsetHeight) return;
  tx = e.clientX/innerWidth*2-1; ty = e.clientY/innerHeight*2-1; queue();
}, { passive:true });
function mode(){ hero.classList.toggle("still", reduceMQ.matches); queue(); }
reduceMQ.addEventListener?.("change", mode);
phoneMQ.addEventListener?.("change", queue);

/* ---------- start ---------- */
if (previewing) {
  const bar = document.createElement("div");
  bar.className = "previewbar";
  bar.textContent = "Preview: customers can't see these changes yet.";
  document.body.appendChild(bar);
}
renderGrid();
renderCart();
watch(document);
mode();
frame();
