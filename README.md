# Shrihari Kulkarni — Backend & Applied AI Engineer

> Clean, high-contrast personal engineering portfolio (`cleaner-concept` branch): zero Three.js/WebGL bloat, Geist + Geist Mono typography, calibrated light/dark palettes, and open editorial scannability.

[![Vite](https://img.shields.io/badge/Bundler-Vite%206-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-shrihari808-181717?style=flat-square&logo=github)](https://github.com/shrihari808)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-kshrihari0611-0A66C2?style=flat-square&logo=linkedin)](https://linkedin.com/in/kshrihari0611)

---

## Overview

Personal engineering portfolio for **Shrihari Kulkarni**, Software Development Engineer at Invendis based in Bangalore, India.

Built on the `cleaner-concept` branch as a calm, Swiss-editorial software alternative to the original Three.js build:
- **Zero Three.js / WebGL shaders / ScrollStack**: Fast native document flow with a tiny production JS footprint.
- **Typography**: `Geist` + `Geist Mono` with tabular numerals (`font-variant-numeric: tabular-nums`) and tight negative display tracking.
- **Glacial Frost Palette**: Soft blue-cyan off-white ground (`#e6eff3`), recessed mist surfaces (`#dae7ed`), glacier-tinted cards (`#eff5f8`), deep slate ink (`#132229`), ocean-teal accent (`#0b6773`), and a dark contrast band (`#111a20`) for Technical Stack and the closing footer.
- **Open Editorial Scannability**: Split hero with an interactive Production Impact Ledger, scroll-scrubbed editorial thesis (`word-highlight`), open 2-column Experience ledger, filterable open-row Projects & Research case studies with structured benchmark spec panels, dark contrast Technical Stack matrix with self-hosted Simple Icons SVGs, asymmetric Education & Credentials layout, and one-click email copy.

---

## Development & Build

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build -> dist/
npm run preview  # serve dist/ locally
```

---

## Repository Structure

```text
portfolioweb/
├── index.html                   # Semantic HTML5 entry point & content
├── package.json                 # Minimal Vite 6 dependencies (zero runtime frameworks)
├── vite.config.js               # Vite config
├── vercel.json                  # Vercel deployment config
├── public/
│   ├── favicon.svg              # SK monogram favicon
│   ├── og-image.png             # 1200x630 Open Graph preview
│   ├── icons/                   # Self-hosted Simple Icons SVGs
│   └── cv/                      # Shrihari_Kulkarni_CV.pdf
├── scripts/og/og-image.html     # Source HTML for og-image.png
└── src/
    ├── main.js                  # Hero entrance, project filters, active nav, mobile drawer, copy email
    ├── word-highlight.js        # Scroll-scrubbed thesis word reveal (IntersectionObserver + rAF)
    └── styles/
        ├── main.css             # Root CSS aggregator
        ├── tokens.css           # Glacial Frost palette + type/spacing scales
        ├── layout.css           # Container, section rhythm, buttons, theme dock
        ├── nav.css              # Fixed 64px header & mobile drawer
        ├── hero.css             # Asymmetric split hero & Production Impact Ledger
        ├── statement.css        # Editorial statement band
        ├── experience.css       # Open 2-column ruled experience ledger
        ├── projects.css         # Filterable open editorial rows + benchmark spec panels
        ├── skills.css           # Dark contrast band 3x2 hairline stack grid
        ├── credentials.css      # Asymmetric Education & Certifications layout
        ├── contact.css          # Contact strip & oversized dark wordmark footer
        └── responsive.css       # 1024px, 860px, and 640px breakpoints
```
