<div align="center">

<img src="docs/images/logo.png" alt="Agaya logo" width="340">

# Agaya Online Store

A Sinhala and English storefront for household items and tools, with ordering through WhatsApp.

[![Last commit](https://img.shields.io/github/last-commit/BhanukaJanappriya/agaya-online-store?style=flat-square)](https://github.com/BhanukaJanappriya/agaya-online-store/commits/main)
[![Main language](https://img.shields.io/github/languages/top/BhanukaJanappriya/agaya-online-store?style=flat-square)](https://github.com/BhanukaJanappriya/agaya-online-store/search?l=javascript)
[![Open issues](https://img.shields.io/github/issues/BhanukaJanappriya/agaya-online-store?style=flat-square)](https://github.com/BhanukaJanappriya/agaya-online-store/issues)
[![Stars](https://img.shields.io/github/stars/BhanukaJanappriya/agaya-online-store?style=flat-square)](https://github.com/BhanukaJanappriya/agaya-online-store)
[![Forks](https://img.shields.io/github/forks/BhanukaJanappriya/agaya-online-store?style=flat-square)](https://github.com/BhanukaJanappriya/agaya-online-store/forks)

[Features](#key-features) · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Usage](#usage) · [Contributing](#contributing) · [Support](#support-the-project)

</div>

![Agaya home page with an illustrated shopping cart full of household items](docs/images/hero.webp)

## Overview

Agaya is a Sri Lankan online shop for kitchen, household, hardware and electrical items. Customers browse the catalogue, fill a cart and send the finished order as a WhatsApp message. They pay by cash on delivery or bank transfer; the site takes no card payments.

The shop owner manages items, prices and stock on a separate seller page, without editing code.

It is a static website with no build step. It runs from a single product file, or from an optional [Supabase](https://supabase.com) database that makes the seller's changes live as soon as they are saved.

## Key features

**For customers**

- Search, category filters, and sorting by price or discount
- Offers with discount badges, saved items and related products
- Cart that is remembered between visits, with delivery charges by area
- Order details checked, then sent on WhatsApp or copied as text
- Product video with timed captions
- Animations that respect the device's reduced-motion setting

**For the seller**

- Add, edit and delete items, and mark them in or out of stock
- Product photos resized and compressed in the browser
- Shop details such as WhatsApp number, delivery charges and return policy
- Draft preview before publishing (without a database)
- Sign-in and instant publishing (with a database), with write access limited to approved seller accounts

## Screenshots

| Products | Cart and order form |
| :---: | :---: |
| ![Product grid with search, category filters and sorting](docs/images/products.webp) | ![Cart drawer with two items, totals and the order form](docs/images/cart.webp) |

**Seller page**

![Seller page listing three items with stock, edit and delete controls](docs/images/seller.webp)

## Tech stack

| Area | Used |
| --- | --- |
| Front end | HTML, CSS and plain JavaScript, with no framework |
| Database, sign-in and photo storage (optional) | Supabase |
| Fonts | Inter, Poppins and Noto Sans Sinhala from Google Fonts |

## Getting started

### Requirements

- A modern web browser
- Git, to clone the repository
- Any static web server; the example below uses Python 3
- A Supabase project, only if you want the online database

### Installation

```bash
git clone https://github.com/BhanukaJanappriya/agaya-online-store.git
cd agaya-online-store
python -m http.server 8000
```

Then open:

- Shop: `http://localhost:8000/`
- Seller page: `http://localhost:8000/seller.html`

There are no packages to install.

### Configuration

Set the shop details on the seller page under **Shop details**, or in `CONFIG` inside [`js/products.js`](js/products.js):

| Setting | Meaning |
| --- | --- |
| `whatsapp` | Number that receives orders, digits only, such as `94771234567` |
| `facebook` | Full `https://` link to the Facebook page |
| `deliveryTime` | Delivery time shown to customers |
| `returnPolicy` | Return and exchange policy |
| `zones` | Delivery areas, each with a charge in rupees |

> [!IMPORTANT]
> These settings are still placeholders in the repository. Until `whatsapp` is set, customers can only copy their order, not send it.

<details>
<summary><b>Connect the online database (optional)</b></summary>

<br>

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in its SQL Editor.
3. Create the seller's account and add it to the `sellers` table.
4. Put the project URL and the publishable (or anon) key in [`js/backend-config.js`](js/backend-config.js):

```js
const BACKEND = {
  url: "https://xxxxxxxx.supabase.co",
  key: "your-publishable-key"
};
```

Never put the `secret` or `service_role` key in the website.

[SETUP.md](SETUP.md) has the full steps, including the sign-up setting to turn off and how to check the result.

</details>

## Usage

### Manage items on the seller page

**Without a database**

1. Open `seller.html` and edit your items. Changes stay as a draft in that browser.
2. Select **Preview shop** to check them.
3. Select **Download shop file**, replace `js/products.js` with the download, and upload the site again.

**With a database**

Sign in on `seller.html`. Every change you save is live at once.

### Add an item in code

Without a database, you can also add an entry to `PRODUCTS` in [`js/products.js`](js/products.js):

```js
{ id: "my-item", name: "My item", category: "Kitchen", price: 450, old: 550,
  features: ["First feature", "Second feature"],
  image: "assets/images/my-item.webp", inStock: true },
```

- `id` must be unique and should not change, because saved carts use it.
- `category` is `Kitchen`, `Household`, `Tools & Hardware` or `Electrical`.
- `price: null` shows "Price coming soon".
- `old` is the previous price, or `null` if there is no offer.

Product videos and their captions are listed in [`js/videos.js`](js/videos.js).

## Project structure

```text
agaya-online-store/
├── index.html             Shop
├── seller.html            Seller page
├── assets/                Images and product video
├── css/
│   ├── styles.css         Base styles
│   ├── theme.css          Current look of the shop
│   └── seller.css         Seller page styles
├── docs/images/           Images used in this file
├── js/
│   ├── products.js        Items and shop details
│   ├── videos.js          Product videos and captions
│   ├── backend-config.js  Database address and public key
│   ├── backend.js         Database helpers for both pages
│   ├── store-data.js      Loads the latest data, then the shop
│   ├── app.js             Shop behaviour
│   ├── seller.js          Seller page behaviour
│   └── preview-state.js   Keeps form values in hosted previews
├── supabase/schema.sql    Tables, access rules and starting items
└── SETUP.md               Database setup guide
```

## Contributing

Bug reports and suggestions are welcome in [Issues](https://github.com/BhanukaJanappriya/agaya-online-store/issues).

To propose a change, fork the repository, make the change on a new branch, check both pages in a browser, and open a pull request that explains it. For larger changes, please open an issue first.

## Support the project

If this project helped you, a coffee is a kind way to say thanks.
Starring the repository or sharing it helps too.

<a href="https://www.buymeacoffee.com/YOUR_BMC_USERNAME"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="48"></a>

## License

No license has been added yet, so no permission to reuse the code is granted by default. Please ask the author first.

<details>
<summary><b>Photo credits</b></summary>

<br>

The category photos were cropped from these originals:

| Photo | Author | License |
| --- | --- | --- |
| [Kitchen](https://www.flickr.com/photos/34128007@N04/11445768115) | Prayitno | CC BY 2.0 |
| [Household](https://www.flickr.com/photos/39718079@N00/502754487) | David Blaine | CC BY 2.0 |
| [Tools](https://www.flickr.com/photos/49503154413@N01/100043823) | geishaboy500 | CC BY 2.0 |
| [Electrical](https://www.flickr.com/photos/135481151@N08/20720684674) | joaodealmeida88 | Public domain |

</details>

## Author

Created by **Bhanuka Janappriya** · [GitHub](https://github.com/BhanukaJanappriya)
