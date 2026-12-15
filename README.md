# Southern Fruit

A queer identity exploration: a zine series website. It's plain HTML, CSS and a little JavaScript, with no build step.

## Files

```
index.html          landing page (title + fruit icons)
volume-1.html       Volume One (peach, red)
volume-2.html       Volume Two (banana, yellow)
volume-3.html       Volume Three (kiwi, green)
volume-4.html       Volume Four (orange, orange)
css/style.css       all styling + animations
js/zines.js         <- the volume list: colors and page images
js/main.js          color transition + page flipper
assets/             title, subtitle, fruit icons (grey + tinted)
zines/vol1 … vol4   put each zine's page images here
```

## Zine pages

All four zines are already in: `zines/vol1/` through `zines/vol4/`, one JPG
per page (page-01.jpg, page-02.jpg, ...), exported from the print PDFs.

If you change a zine later, re-export its pages into its folder with the same
names. If the page count changes, update the number in `pageList(...)` in `js/zines.js`.
   Command line (poppler): `pdftoppm -jpeg -scale-to-y 1500 -scale-to-x -1 vol1.pdf zines/vol1/page`

On wide screens the viewer shows the cover alone, then two-page spreads.
On phones it shows one page at a time. Each cover is washed in its
volume's color.

To change a volume's color, edit its `color` in `js/zines.js`.

## Shop

`shop.html` (Buttons / Zines), `shop-buttons.html` and `shop-zines.html`.
Every page has a **Shop** link and a **Bag** in the top-right corner. The bag
remembers its items as the visitor moves between pages.

- Prices, button phrases and colors: top of `js/shop.js`.
- Button photos: `assets/buttons/<phrase>-<color>.jpg` (cut from the Figma mockups).
- Zine covers for the shop: `assets/shop/cover-vol1.jpg` ... `cover-vol4.jpg`.

**Checkout isn't connected yet.** Pressing Checkout says payments are coming soon.
When you choose a payment service (Stripe Payment Links, Shopify Buy Button,
Square, ...), put its checkout link in `CHECKOUT_URL` at the top of `js/shop.js`.
For a per-item cart total to carry into checkout, that service's own cart
(e.g. Shopify Buy Button) needs to be wired in; ask and it can be done.

## Putting it on GitHub Pages

1. Create a new repository on GitHub (e.g. `southern-fruit`).
2. Upload everything in this folder to the repo. Either drag and drop
   it in the GitHub web page, or use `git push`.
3. In the repo, go to **Settings > Pages**. Under "Build and deployment", choose
   **Deploy from a branch**, then branch `main`, folder `/ (root)`, and click Save.
4. After a minute your site is live at `https://<your-username>.github.io/southern-fruit/`.

## Previewing on your computer

Double-click `index.html`, or run `python3 -m http.server` in this folder and
open http://localhost:8000.
