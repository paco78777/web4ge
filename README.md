# WebForge

Create your own website or online shop with a template, code or drag and drop. In French, Arabic and English.

## Open it

Open `index.html` in a browser. There is nothing to install.

## Where things are

| File or folder | What it is |
|---|---|
| `index.html`, `home.css`, `film.js`, `slide.js` | Welcome page |
| `account.js`, `account.css`, `account-keys.js` | Accounts: create one, log in |
| `dashboard.html`, `dashboard*.js`, `webboard.js` | Dashboard: orders, analytics, stock, SEO |
| `domain.js` | Search for a free domain name |
| `editor.html`, `editor.js`, `parts.js` | Website editor |
| `code.html`, `code/` | Code editor |
| `templates/`, `collection/` | Templates |
| `pack/` | Makes the folder of a downloaded website |

## Accounts

Write the Project URL and the **publishable** key of Supabase in `account-keys.js`. Never the secret key.

`supabase/setup.sql` makes the place of each account, its locks and its limits. Run it again after changing it.

## Put it online

Keep this repository **private**. Cloudflare Pages runs `npm run build` (`build.mjs`) after each change and shows only the folder `online/`: compressed code, no notes, no old versions.

`first.js` and the line `Content-Security-Policy` of each page stop scripts that are not files of WebForge. Do not write `<script>` with code inside in these pages: put it in a file.

## After changing the editor

    python3 pack/make-pack.py path/to/esbuild
