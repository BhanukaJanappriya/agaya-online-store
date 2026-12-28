"use strict";
/* Seller page: edit items and shop details, keep a draft in this browser,
   and export a new js/products.js. Nothing here changes the live website
   until that file is uploaded. */

const DRAFT_KEY = "agaya_draft_v1";
const CATEGORIES = Object.keys(CATEGORY_PHOTOS);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const copy = v => JSON.parse(JSON.stringify(v));
const published = JSON.stringify({ products: PRODUCTS, config: CONFIG });

let data = JSON.parse(published);
let base = published;          // the shop file this draft was started from
let saveFailed = false;

try {
  const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
  if (d && Array.isArray(d.data.products) && d.data.config) {
    if (JSON.stringify(d.data) === published) localStorage.removeItem(DRAFT_KEY);
    else { data = d.data; base = d.base; }
  }
} catch {}

const changed = () => JSON.stringify(data) !== published;

function save() {
  saveFailed = false;
  try {
    if (changed()) localStorage.setItem(DRAFT_KEY, JSON.stringify({ base, data }));
    else localStorage.removeItem(DRAFT_KEY);
  } catch { saveFailed = true; }
  render();
}

/* ---------- list ---------- */
function render() {
  const s = $("status");
  s.classList.toggle("draft", changed());
  s.innerHTML = !changed() ? "<span>Everything matches your shop file.</span>"
    : `<span>${saveFailed
        ? "<b>This browser could not save the draft.</b> Download the shop file before you close this page."
        : "<b>You have changes customers can't see yet.</b> Download the shop file when you are ready."}
      ${base !== published ? "<br>The shop file has changed since you started this draft. Discard the draft to start from the new file." : ""}</span>
      <button type="button" data-discard>Discard changes</button>`;

  const q = $("find").value.trim().toLowerCase();
  const list = data.products.filter(p => !q || (p.name + " " + p.category).toLowerCase().includes(q));
  $("rows").innerHTML = list.map(p => `<li class="row">
    ${p.image ? `<img src="${esc(p.image)}" alt="">` : '<span class="blank">No photo</span>'}
    <div><b>${esc(p.name)}</b><small>${esc(p.category)} · ${p.price == null ? "Price coming soon" : "Rs. " + p.price.toLocaleString("en-US")}</small></div>
    <div class="acts">
      <label><input type="checkbox" data-stock="${esc(p.id)}" ${p.inStock ? "checked" : ""}> In stock</label>
      <button type="button" data-edit="${esc(p.id)}">Edit</button>
      <button type="button" class="danger" data-del="${esc(p.id)}">Delete</button>
    </div></li>`).join("") || "<li>No items found.</li>";
}

/* ---------- item editor ---------- */
let editing = null, photo = "";
$("f-category").innerHTML = CATEGORIES.map(c => `<option>${esc(c)}</option>`).join("");

function showPhoto() {
  $("f-preview").hidden = !photo;
  $("f-nophoto").hidden = !!photo;
  if (photo) $("f-preview").src = photo;
}

function openEditor(id) {
  const p = data.products.find(x => x.id === id);
  editing = p ? p.id : null;
  photo = p?.image || "";
  $("edTitle").textContent = p ? "Edit item" : "New item";
  $("f-name").value = p?.name || "";
  $("f-category").value = p?.category || CATEGORIES[0];
  $("f-price").value = p?.price ?? "";
  $("f-old").value = p?.old ?? "";
  $("f-features").value = (p?.features || []).join("\n");
  $("f-stock").checked = p ? p.inStock : true;
  $("f-photo").value = "";
  $("itemErr").textContent = "";
  showPhoto();
  $("editor").showModal();
}

/* Shrinks a phone photo to at most 800px so the shop stays fast. */
function compress(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const webp = c.toDataURL("image/webp", .8);
      resolve(webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", .82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(); };
    img.src = url;
  });
}

$("f-photo").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try { photo = await compress(file); $("itemErr").textContent = ""; showPhoto(); }
  catch { $("itemErr").textContent = "That file could not be read. Choose a JPG or PNG photo."; }
});

/* "" -> null, "1,250" -> 1250, anything else that is not a whole number above 0 -> NaN */
function money(text) {
  const t = text.replace(/[,\s]/g, "");
  if (!t) return null;
  return /^\d+$/.test(t) && +t > 0 ? +t : NaN;
}

$("item").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("f-name").value.trim(), price = money($("f-price").value), old = money($("f-old").value);
  const error = !name ? "Type the item name."
    : Number.isNaN(price) || Number.isNaN(old) ? "Prices must be whole numbers, for example 450."
    : old != null && (price == null || old <= price) ? "The old price must be higher than the current price."
    : "";
  $("itemErr").textContent = error;
  if (error) return;

  const fields = {
    name, category: $("f-category").value, price, old,
    features: $("f-features").value.split("\n").map(f => f.trim()).filter(Boolean),
    image: photo, inStock: $("f-stock").checked
  };
  const existing = data.products.find(p => p.id === editing);
  if (existing) {
    if (existing.image !== photo) delete existing.imageNote;
    Object.assign(existing, fields);
  } else {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
    data.products.push({ id: `${slug}-${Date.now().toString(36)}`, ...fields });
  }
  $("editor").close();
  save();
});

/* ---------- shop details ---------- */
/* what an empty field goes back to; the shop highlights anything in [ ] */
const PLACEHOLDERS = {
  whatsapp: "[94XXXXXXXXX]",
  facebook: "[Facebook page link]",
  deliveryTime: "[delivery time, e.g. 1-3 working days]",
  returnPolicy: "[return / exchange policy]"
};
const TEXTS = Object.keys(PLACEHOLDERS);
const unset = v => String(v).includes("[") ? "" : v;

function fillShop() {
  TEXTS.forEach(k => $("s-" + k).value = unset(data.config[k]));
  data.config.zones.forEach((z, i) => $("s-zone" + i).value = z.charge ?? "");
}

$("tab-shop").addEventListener("submit", e => {
  e.preventDefault();
  const wa = $("s-whatsapp").value.replace(/[\s+-]/g, ""), fb = $("s-facebook").value.trim();
  const charges = data.config.zones.map((z, i) => {
    const t = $("s-zone" + i).value.trim();
    return t === "0" ? 0 : money(t);
  });
  const error = wa && !/^94\d{9}$/.test(wa) ? "WhatsApp number must look like 94771234567."
    : fb && !/^https:\/\//.test(fb) ? "The Facebook link must start with https://"
    : charges.some(Number.isNaN) ? "Delivery charges must be whole numbers."
    : "";
  $("shopErr").textContent = error;
  if (error) return;

  $("s-whatsapp").value = wa;
  TEXTS.forEach(k => data.config[k] = $("s-" + k).value.trim() || PLACEHOLDERS[k]);
  data.config.zones.forEach((z, i) => z.charge = charges[i]);
  save();
  $("status").scrollIntoView({ block: "center" });
});

/* ---------- export ---------- */
function shopFile() {
  const js = v => JSON.stringify(v, null, 2);
  return `/* Shop file, made with the seller page (seller.html).
   PRODUCTS: category is one of ${CATEGORIES.join(", ")}.
   price null shows "Price coming soon". Keep each id unchanged. */
const PRODUCTS = ${js(data.products)};

/* SHOP DETAILS. Anything left in [ ] shows as a placeholder. */
const CONFIG = ${js(data.config)};

/* Category pictures, and the credit each licence asks for. */
const CATEGORY_PHOTOS = ${js(CATEGORY_PHOTOS)};
const PHOTO_CREDITS = ${js(PHOTO_CREDITS)};
`;
}

$("download").addEventListener("click", () => {
  const text = shopFile();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
  a.download = "products.js";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("fileText").value = text;
  $("fallback").showModal();
});
$("copyFile").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("fileText").value); $("copyFile").textContent = "Copied"; }
  catch { $("fileText").select(); }
});
$("closeFallback").addEventListener("click", () => { $("fallback").close(); $("copyFile").textContent = "Copy text"; });

/* ---------- clicks ---------- */
$("addItem").addEventListener("click", () => openEditor());
$("cancel").addEventListener("click", () => $("editor").close());
$("find").addEventListener("input", render);

document.addEventListener("change", e => {
  const id = e.target.dataset.stock;
  if (!id) return;
  data.products.find(p => p.id === id).inStock = e.target.checked;
  save();
});

/* Delete and Discard ask for a second press instead of a pop-up. */
function confirmed(button, label) {
  if (button.classList.contains("sure")) return true;
  const original = button.textContent;
  button.classList.add("sure");
  button.textContent = label;
  setTimeout(() => { button.classList.remove("sure"); button.textContent = original; }, 3500);
  return false;
}

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.edit) openEditor(b.dataset.edit);
  else if (b.dataset.del && confirmed(b, "Press again to delete")) {
    data.products = data.products.filter(p => p.id !== b.dataset.del);
    save();
  }
  else if (b.hasAttribute("data-discard") && confirmed(b, "Press again to discard")) {
    data = JSON.parse(published);
    base = published;
    fillShop();
    save();
  }
  else if (b.dataset.tab) {
    document.querySelectorAll("[data-tab]").forEach(t => t.setAttribute("aria-pressed", t === b));
    $("tab-items").hidden = b.dataset.tab !== "items";
    $("tab-shop").hidden = b.dataset.tab !== "shop";
  }
});

fillShop();
render();
