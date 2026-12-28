/* Product videos shown in the "See how it works" section.
   product : id of the product the video belongs to
   parts   : captions, with the second each part starts */
const PRODUCT_VIDEOS = [
  {
    product: "water-pump",
    title: "See how it works.",
    src: "assets/video/water-pump.mp4",
    poster: "assets/images/water-pump-poster.webp",
    parts: [
      { at: 0,    head: "Manual water pump", text: "Vacuum action එකෙන් වැඩ කරන සරල pump එකක්." },
      { at: 6.5,  head: "Press. Pour.",      text: "උඩින් press කරන්න, වතුර glass එකට එනවා." },
      { at: 11.5, head: "No heavy lifting",  text: "බෝතලය උස්සන්න ඕන නැහැ. Standard bottle size බොහොමයකට ගැළපෙනවා." }
    ]
  }
];
