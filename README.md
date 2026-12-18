# دعوة زفاف حذيفة وهناء — Astro

Mobile-first wedding invitation, rebuilt from the Framer site in Astro.
Static output: no server needed.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321  (also reachable from a phone on the same Wi-Fi)
npm run build      # outputs dist/
npm run preview    # serve dist/ locally
```

## Deploy

Upload `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, or any web server).

## What to edit

| What | Where |
| --- | --- |
| Event date / countdown target, venue name, map link | `src/data/invitation.ts` |
| Order and size of every section | `src/pages/index.astro` |
| Colors, animation timing, guestbook styling | `src/styles/global.css` |
| Opening sequence, countdown, guestbook logic | `src/scripts/main.ts` |
| Artwork (embroidered calligraphy, flowers, curtains) | `public/images/*.webp` |

The names, verse and dates are embroidered **images** (taken from the original site), not text.
To change them, replace the matching file in `public/images/`.

## How the responsive layout works

The whole design is drawn on a 390-unit-wide phone. One unit is `--u`:

```css
--col: min(100vw, 480px);
--u: calc(var(--col) / 390);
```

Every size and position is `calc(var(--u) * N)`, so a 320px iPhone SE, a 360px Galaxy and a
430px iPhone Pro Max show exactly the same composition, only scaled. On tablets and desktop the
invitation stays a 480px column centred on the green linen.

`Img.astro` takes the design numbers directly: `<Img src="hana" w={116} h={87} x={136} y={566} />`.

## Animation and browser support

- Opening: tap the seal (or anywhere on the cover) → seal fades → doors slide apart → curtains open → page unlocks.
- Only `transform` and `opacity` are animated (GPU-friendly, smooth on low-end Android).
- No CSS that older phones lack (`inset`, `translate`/`rotate` properties, `margin-inline`), no
  `background-attachment: fixed` (broken on iOS). Targets iOS Safari 14+ and Android Chrome 87+.
- Scroll reveals use `IntersectionObserver`, falling back to showing everything at once.
- Phones with **Reduce Motion** turned on still get the opening, as soft fades instead of slides.
- Without JavaScript the cover is skipped and the invitation shows straight away.
- Form fields use 16px+ text so iOS Safari does not zoom in.

## Guestbook: important

Messages are saved with `localStorage`, **on each visitor's own phone only**. Guests do not see each
other's messages, and you do not receive them. To collect messages for the couple, connect the form
to a backend (for example a Google Sheet via Apps Script, Supabase, Firebase, or Netlify Forms) in
`setupGuestbook()` in `src/scripts/main.ts`.

## Tested

Chromium at 320×568, 360×780, 390×844, 412×915, 430×932 (touch, mobile user agents), 820×1180 and
1440×900: no horizontal scroll, no console errors, all images load, opening sequence and countdown
run, guestbook validates and keeps entries after reload. Test on a real iPhone (Safari) before
sharing.
