"use strict";
/* Shared by the shop and the seller page. */
const isOnline = !!(BACKEND.url && BACKEND.key);

const fromRow = r => ({
  id: r.id, name: r.name, category: r.category, price: r.price, old: r.old_price,
  features: r.features || [], image: r.image || "", inStock: r.in_stock
});
const toRow = p => ({
  id: p.id, name: p.name, category: p.category, price: p.price, old_price: p.old,
  features: p.features, image: p.image, in_stock: p.inStock
});
