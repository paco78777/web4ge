# The collection

Open `index.html`. Nothing to install.

- `collection.js`: the list of templates. One line per shop.
- `shops/NN-name/`: `shop.js` (products, words, home page, drawings), `style.css` (the look), `photos/`, `preview.webp`.
- `shared/`: `shop.js` (cart, filters, checkout, account, pages), `shop.css` (layout), `art.js` (drawing products). `index.html` shows the components.
- `special/`: `fx.js` (the thirteen effects). `index.html` shows them.

## Add a shop
1. Copy a folder of `shops/` and give it the next number.
2. Change `id` in `shop.js` (each shop keeps its own cart), then the products, words and `style.css`.
3. Add its line in `collection.js`.

## Good to know
- Orders are a demo: nothing is sent, nothing is paid, no card number is asked.
- Brands, books, authors, reviews and prices are invented examples. Replace them before a real launch, and have the legal pages checked.
- Photos of Nawa and Rekto: Unsplash (Unsplash License, free also for shops). The people in the photos may not have agreed to sell a brand: use your own photos for a real shop.
- Fonts: SIL Open Font License.
