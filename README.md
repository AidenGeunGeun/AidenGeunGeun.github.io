# AidenGeunGeun.github.io

Personal portfolio site for [Aiden Kim](https://github.com/AidenGeunGeun).

Live at **https://aidengeungeun.github.io**

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Content

The portfolio opens at `/`. Link to a chapter with `/#research`, `/#systems`, `/#pathtent`,
`/#awards` or `/#contact`. Pause the moving field in the header without interrupting navigation.
With reduced motion enabled the story reads as a single static page.
The CV at `/?cv` also accepts these anchors, plus `/?cv#halo` and `/?cv#airbus`. Its Story
link returns to the chapter that introduced the entry.

Edit public copy and links in [`src/data/cv-data.js`](src/data/cv-data.js).
[`src/motion/field.js`](src/motion/field.js) maps the lettering to the illustrations.
[`ocean.js`](src/motion/ocean.js) carries the fine grains through those strokes.
Native scroll chooses a destination; [`travel.js`](src/motion/travel.js) times the movement
there in either direction. [`scene.js`](src/motion/scene.js) keeps the field and captions
together and aligns the scrollbar after release.

## Deploy

Pushes to `main` deploy automatically via GitHub Actions to GitHub Pages.
