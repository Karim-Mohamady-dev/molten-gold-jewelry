# AURELLE — Molten Gold Jewellery

An original rebuild of a luxury jewellery website, inspired by a reel by
"Umair Web app developer" ("From molten gold to forever."). All code, copy and
artwork were written from scratch for this project — no source code, images or
assets from the original video were copied. All jewellery visuals are
hand-drawn SVG/CSS illustrations; there are no photos or external images.

## What it is

A light, elegant, minimal fine-jewellery store for a fictional brand,
"AURELLE" (an invented name — not a real brand). White/ivory background,
gold accents, Fraunces serif display type.

## Features

- **Scroll-driven molten-gold pour** — a tall pinned section where real scroll
  position drives the animation: the gold melts (crucible glow), pours (the
  molten stream grows), fills the mould (fill level rises), is polished
  (shine sweep), and is revealed as a finished ring with sparkles. Stage
  labels change with progress: Melt → Pour → Mold → Polish → Forever.
  A progress bar and stage dots track it, and a Replay button scrolls back
  to the top of the section. With `prefers-reduced-motion` the finished
  ring is shown statically.
- **Hero** — "From molten gold to forever." with CTAs to the pour
  experience and the collection.
- **Ring collection** — 6 pieces (solitaire, eternity band, sapphire
  necklace, pearl earrings, classic band, emerald halo ring) with SVG art,
  gold/karat and gemstone details, demo prices $450–$4,800, Add to cart.
- **Craftsmanship** — 4 steps: ethically sourced gold, poured by hand,
  hand-finished, lifetime care.
- **Story section** and footer.
- **Cart drawer** — line items, quantity +/-, remove, subtotal, and a
  clearly labelled demo checkout that shows a "demo order placed"
  confirmation. No payment is ever taken.
- **Bilingual** — full English / Arabic (RTL) toggle, all strings in
  `locales/en/common.json` and `locales/ar/common.json` with identical
  key structure.
- **Persistence** — cart and language choice are saved in localStorage.

## Demo data

This is a demo store. All products, prices and orders are fictional:
"Demo store — no real orders or payments" is shown in the cart and footer.

## Run

```bash
npm run build   # tsc -b && vite build
npm run dev     # local dev server
npm run preview # preview the production build
```
