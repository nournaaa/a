# Offline Mover Logic — Demo

This workspace now contains a Vite + React + Tailwind project scaffolded from your original single-file demo.

Project files created
- `package.json` — project metadata & scripts you gave me
- `vite.config.js` — Vite config with React plugin
- `postcss.config.cjs`, `tailwind.config.cjs` — PostCSS/Tailwind configuration
- `index.html` — Vite entry HTML (loads src/main.jsx)
- `src/main.jsx` — React entry
- `src/App.jsx` — Your Offline Mover component adapted to use `lucide-react` and Tailwind
- `src/index.css` — Tailwind directives and micro styles

How to run (development)
1. Install dependencies (recommended using npm or pnpm)

```bash
cd /Users/rabih/Downloads/tm
npm install
npm run dev
```

2. Open the dev URL printed by Vite (usually http://localhost:5173).

Notes
- The project now uses `lucide-react` for icons and Tailwind utility classes for styling. If you already have the dependency cache, the install will be quick; otherwise it will download packages.

Next options I can do for you
- Add unit tests (Vitest/Jest) for parser & pricing logic
- Convert into a production-ready template (CI, linting, test runner)
- Further tweak Tailwind design or split components into smaller files

Netlify deploy
- This repo already includes a `netlify.toml` file with a build command and SPA redirect rules. When you connect this repo to Netlify, it will run `npm run build` and publish the `dist/` folder.

Production build verification
- I ran a production build locally and `dist/` was generated successfully. You can deploy that build to Netlify, Vercel, or any static hosting.

Hamburg Market Standard (2025)
- A technical pricing & parser standard has been added to this workspace for the Hamburg relocation market.
- Files added:
	- `docs/market-standard-2025.md` — full technical specification in German + Arabic (system instruction style).
	- `src/data/market_standard_2025.json` — structured dataset (pricing, time estimates, keyword maps) ready to feed the parser & AI logic.

How to use this data
- The JSON file `src/data/market_standard_2025.json` contains canonical price points, keyword maps and a benchmark example. Import it into the parser or AI prompt-builder to produce standardized automatic offers.


# a
