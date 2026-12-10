# KYRVELN KY-1 Guide

A mobile-first, static sewing machine tutorial site built with plain HTML, CSS, and JavaScript.

## Preview locally

```bash
npm run dev
```

Open `http://localhost:4173/` on this computer. To test from a phone on the same Wi-Fi, open
`http://<computer-lan-ip>:4173/`.

## Generate the QR code

```bash
npm run qr
```

This writes `assets/guide-qr.png` and `assets/guide-qr.svg` for `https://kyrveln.com/`. To override
the destination:

```bash
npm run qr -- "https://your-domain.com/"
```

## Deploy

Upload the contents of this directory as a static site. No server-side runtime or database is
required. The site uses hash routes, so no rewrite rules are required for chapter navigation.

The production QR destination is `https://kyrveln.com/`.
