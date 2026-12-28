/* =====================================================================
   PRODUCTS  —  add or edit products in this list only.
   category : "Kitchen" | "Household" | "Tools & Hardware" | "Electrical"
   price    : current price in Rs.      old : previous price, or null
   image    : path to a compressed photo in assets/images, or "" for a
              placeholder.
   imageNote: small label on the picture while it is not the real product.
              Delete it once you add your own photo.
   inStock  : false disables "Add to cart".
   id       : must be unique and should not change (saved carts use it).
   ===================================================================== */
const PRODUCTS = [
  { id:"tape-5m", name:"Fieldex Measuring Tape 5m", category:"Tools & Hardware", price:450, old:550,
    features:["5m length","Slide lock","Metal end hook","Wrist strap"],
    image:"assets/images/tape.webp", imageNote:"Sample photo", inStock:true },
  { id:"water-pump", name:"Drinking Water Pump (manual)", category:"Household", price:890, old:1000,
    features:["For bottled water","Vacuum action","Easy operation","Fits most standard bottle sizes"],
    image:"assets/images/water-pump.svg", imageNote:"Illustration", inStock:true }
];

/* =====================================================================
   SHOP DETAILS  —  fill these in. Anything left in [ ] shows as a
   highlighted placeholder on the page.
   charge : delivery charge in Rs. as a number (e.g. 350). null = not set.
   ===================================================================== */
const CONFIG = {
  whatsapp: "[94XXXXXXXXX]",              // digits only, e.g. 9477xxxxxxx
  facebook: "[Facebook page link]",       // full https:// link
  deliveryTime: "[delivery time, e.g. 1-3 working days]",
  returnPolicy: "[return / exchange policy]",
  zones: [
    { id:"colombo", label:"Colombo",     charge:null },
    { id:"other",   label:"Other areas", charge:null }
  ]
};


/* Category pictures, and the credit each licence asks for. */
const CATEGORY_PHOTOS = {
  "Kitchen": "assets/images/cat-kitchen.webp",
  "Household": "assets/images/cat-household.webp",
  "Tools & Hardware": "assets/images/cat-tools.webp",
  "Electrical": "assets/images/cat-electrical.webp"
};
const PHOTO_CREDITS = [
  { what:"Measuring tape", by:"Public Domain Photos", licence:"CC BY 2.0", url:"https://www.flickr.com/photos/28958738@N06/4904403417" },
  { what:"Kitchen", by:"Prayitno", licence:"CC BY 2.0", url:"https://www.flickr.com/photos/34128007@N04/11445768115" },
  { what:"Household", by:"David Blaine", licence:"CC BY 2.0", url:"https://www.flickr.com/photos/39718079@N00/502754487" },
  { what:"Tools", by:"geishaboy500", licence:"CC BY 2.0", url:"https://www.flickr.com/photos/49503154413@N01/100043823" },
  { what:"Electrical", by:"joaodealmeida88", licence:"Public domain", url:"https://www.flickr.com/photos/135481151@N08/20720684674" }
];
