"use strict";
/* Gets the latest items and shop details, then starts the shop (js/app.js).
   If the database cannot be reached, the last copy this browser saw is used,
   and failing that, js/products.js. */
(async () => {
  const CACHE = "agaya_live_v1";

  const read = async path => {
    const res = await fetch(`${BACKEND.url}/rest/v1/${path}`, {
      headers: { apikey: BACKEND.key }, cache: "no-store", signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) throw new Error(`Database answered ${res.status}`);
    return res.json();
  };
  const apply = live => {
    PRODUCTS.splice(0, PRODUCTS.length, ...live.products);
    Object.assign(CONFIG, live.config);
  };

  if (isOnline) {
    try {
      const [rows, settings] = await Promise.all([
        read("products?select=*&order=position"),
        read("shop_settings?select=data")
      ]);
      const live = { products: rows.map(fromRow), config: settings[0]?.data || {} };
      apply(live);
      try { localStorage.setItem(CACHE, JSON.stringify(live)); } catch {}
    } catch (error) {
      console.warn("Using a saved copy of the shop:", error.message);
      try { apply(JSON.parse(localStorage.getItem(CACHE))); } catch {}
    }
  }

  const app = document.createElement("script");
  app.src = "js/app.js";
  document.body.appendChild(app);
})();
