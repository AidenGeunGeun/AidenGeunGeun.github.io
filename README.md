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

The portfolio opens at `/`. Link to `/#research` or `/#pathtent` for a chapter, or `/?cv`
for the text CV. With reduced motion enabled the story reads as a single static page.

Edit public copy and links in [`src/data/cv-data.js`](src/data/cv-data.js).
[`src/motion/field.js`](src/motion/field.js) maps the lettering to the illustrations;
[`src/motion/scene.js`](src/motion/scene.js) ties them and the captions to native scroll.

## Deploy

Pushes to `main` deploy automatically via GitHub Actions to GitHub Pages.
