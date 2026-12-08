# ARBOR — An Atlas of Scientific Discovery

This bilingual AI for Science atlas uses React, TypeScript, Vite and Three.js. It contains **275 papers in nine domains, spanning 1998–2026**, with 114 thematic connections. The first 130 works were joined by 134 on 13 November and 11 on 7 December 2026. A new literature review is planned every one to two months.

**Every fresh page load starts in English and light mode.** Chinese and dark mode are available from the header. The deliverable contains source code, a prebuilt `dist/` and a GitHub Pages workflow for self-deployment; preparing this package does not publish it.

## Explore

- Open the **Arbor** view to watch the tree grow from its roots. Drag the **Growth** slider to hold a stage, orbit the tree there, or press play to continue. **Skip growth** reveals the full tree. **Play by year** in the time controls advances the publication-year window in either tree layout.
- Orbit, pan, zoom, reset and focus branches or selected papers. Toggle labels, auto orbit, thematic connections and immersive viewing.
- Combine domain, year range, search, work type, provenance and editorial-importance filters.
- Read paper contributions, retained artifacts, evidence boundaries, source versions and related work.
- Choose a branch for three selected papers. Open a paper to follow its twig to the highlighted node. The reading tour, timeline and paper index offer other ways through the collection. Export the filtered graph or the research log as JSON.

The domain map groups records; it is not a citation network. Cross-domain tags point to the same canonical record. Domain navigation can therefore overlap, while the global count remains unique.

## Run and build

Use **Node.js 24** to match the included deployment workflow. From the project root:

```sh
npm ci
npm run dev
```

For a validated production build and local preview:

```sh
npm run build
npm run preview
```

`npm run build` validates the atlas, runs the TypeScript check and writes the Vite output to `dist/`. To inspect the already built package without installing Node dependencies:

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Serve over HTTP: opening `index.html` through `file://` is unsupported because the application loads JavaScript modules. Vite uses `base: './'`, so the complete output also works under a repository subpath.

## Self-deploy to GitHub Pages

Extract the ZIP and place its **contents at the repository root**, preserving `.github/workflows/deploy.yml`. Under **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**. The included workflow builds on a push to `main` and also supports a manual run. It installs the locked dependencies with Node.js 24, runs `npm run build` and publishes `dist/`.

See [the Chinese deployment guide](DEPLOY_GITHUB_PAGES.zh-CN.md) for the complete process. Uploading the ZIP file itself does not deploy the application.

## Source map

| Path | Purpose |
| --- | --- |
| `app/page.tsx`, `app/globals.css` | React interface, state and visual system |
| `components/KnowledgeTree.tsx` | React adapter for the current rendering engines |
| `public/engine/tree.js` | Three.js / OrbitControls renderer and fallback selection |
| `public/engine/tree-canvas.js` | Canvas2D perspective projection when WebGL is unavailable |
| `public/engine/tree-layout.js` | Shared deterministic layout, time scale and node radii |
| `public/engine/vendor/` | Local Three.js modules and license |
| `data/nodes.json`, `data/relationships.json` | Canonical research records and explicit relationships |
| `data/research-review.json` | Expansion methodology and domain review notes |
| `lib/atlas-types.ts`, `lib/atlas.ts` | Data contract, editorial scoring and computed counts |
| `lib/design-plan.ts` | Bilingual in-app design and methodology text |
| `public/current-survey.pdf`, `public/source-survey.pdf` | Current manuscript and paginated R6 archive |
| `data/editions.json`, `data/citations.json` | Edition history and dated OpenAlex records |
| `tests/validate-atlas.mjs` | Data integrity checks |
| `DESIGN_SPEC.md` | Chinese design and implementation specification |
| `.github/workflows/deploy.yml` | GitHub Pages build and deployment |

## Data and visual meaning

The collection includes 83 survey records and 192 research additions. The current manuscript updates its targeted search through 3 December 2026. Five of the newest records link to corresponding pages in that manuscript. The historical R6 PDF preserves 52 original page references. All records have a direct paper URL. Individual records retain their citation version and check date.

Three editorial dimensions receive 1–5: representativeness `R`, method value `M`, and relevance to the evidence discussion `E`. The displayed score is `S = 0.5R + 0.3M + 0.2E`. It is a navigation judgment, **not a citation count, reliability rating or RSI maturity score**.

Both rendering paths use `t = (year − minYear) / (maxYear − minYear)`, `y = −4 + 10.5t`, and base node radius `r = 0.072√S`. Same-year nodes share world-coordinate height; X/Z offsets separate them. Filters do not change this scale. At equal camera depth, projected area is approximately proportional to `S`; perspective and selection emphasis change apparent size. The roots mark the beginning of the selected collection, not the origin of scientific AI.

Branches express editorial grouping. Thematic connections do not establish citation, direct inheritance or causality. New records should be deduplicated by paper/system identity, retain accurate version dates, explain their scores and limitations, and resolve all relationship endpoints. Run `npm run build` after data changes.

## Rendering and verification scope

WebGL is the primary renderer. If a context cannot initialize, the application switches to a Canvas2D renderer that projects the same 3D layout. This preserves the reading structure and interactions, while materials and lighting differ. The timeline and paper index also remain available independently of WebGL.

The build checks the original 130 record identities and 44 thematic links, edition membership, references, publication metadata and citation snapshot. The growth animation uses the same source coordinates as the finished tree.
