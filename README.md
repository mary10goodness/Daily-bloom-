# Daily Bloom 🌸

A simple mobile app that gives you a new affirmation and a new uplifting post every day. It's styled in pink with sweet script fonts (Pacifico, Dancing Script, Quicksand).

## Features
- **Today's affirmation** and **today's uplifting post**: these change automatically at midnight, local time.
- **Another ✿** shows a random extra one. **Back to today's** returns to the daily one.
- **♡ Save** keeps your favourites on your phone (Saved tab).
- **Share** opens your phone's share sheet (WhatsApp, Instagram, etc.). If that's not available, it copies the text instead.
- Works offline and can be installed to your home screen.

## Put it on your phone
It's an installable web app (PWA), so you don't need an app store. It has to be hosted over **HTTPS**:
1. Upload the files in this folder to any static host, for example GitHub Pages, Netlify or Cloudflare Pages.
2. Open the URL on your phone.
   - **iPhone (Safari):** Share → *Add to Home Screen*.
   - **Android (Chrome):** menu ⋮ → *Install app* / *Add to Home screen*.

## Editing the content
All affirmations and posts are in `content.js`. Add, remove or edit lines there. After a change, bump `CACHE` in `sw.js` (e.g. `daily-bloom-v2`) so installed copies pick it up.

## Security & privacy (built in from the start)
- **No accounts, no backend, no analytics, no ads.** The app collects nothing.
- **Strict Content Security Policy:** only the app's own scripts can run, and no inline scripts are allowed. Google Fonts is the only outside resource.
- **No `innerHTML`:** all text is inserted with `textContent`, which blocks script injection (XSS).
- **Saved items stay on the device** (localStorage). They're checked when read back (type, length, count) so corrupted or tampered data can't break the app.
- **Service worker** caches only this app's own files and only same-origin GET requests.
- `no-referrer` policy, so your URL isn't leaked to the font host.
- **When you host it**, also set these HTTP headers if your host allows (Netlify `_headers`, Cloudflare Pages `_headers`):
  ```
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
  Strict-Transport-Security: max-age=31536000
  ```
- *Optional, for maximum privacy:* download the three fonts and serve them yourself instead of from Google Fonts. Then tighten the CSP to `'self'` only.
