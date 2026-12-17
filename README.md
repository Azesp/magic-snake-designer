# Azesp Snake Studio 72
A browser-local, mobile-friendly 3D designer and folding guide for the 72-piece rainbow Magic Snake. No app login, network API, runtime packages, or database.

## Run
Open `dist/index.html` in a modern browser or serve `dist/` as static files. For persistent storage and clipboard support, use HTTPS (GitHub Pages).
- Select a numbered joint; rotate it by 0°, 90°, 180° or 270°.
- Orbit, zoom, or focus the selected joint. Save designs on this device, or copy a 71-digit code.
- Tap **Shapes & solutions** in the header. Select a shape card to load it, or tap its **Solution** button for the numbered folding recipe, animated playback and Copy steps. Each preset uses all 72 pieces.

## Validate
```sh
node --check dist/geometry.js
node --check dist/app.js
node tests/geometry.cjs
node tests/editor.cjs
```
The editor test is a deterministic DOM/canvas test double, not real-browser or physical puzzle verification.

## Publish
Owner enables **Settings → Pages → Source: GitHub Actions**. Merge only after exact-head checks and independent review. The main-only Pages job uploads `dist/` after tests; if the initial deployment is blocked by Settings, enable the source, then run the workflow manually on main. See [deployment and suitability evidence](docs/pages.md).

## Limits
The geometric model assumes equal square connecting faces of right-isosceles triangular prisms. Verify the first twist against your physical toy. Collision detection identifies overlapping final poses, not every continuous folding path. The 53 included shapes comprise eleven 3D geometry patterns, six compact original 3D experiments, 30 original planar outlines (animals, vehicles, objects, letters and geometry), and six starter patterns. Search by name or category, including camel and toy pistol (gun). Their recipe orders pass final and all listed stable-pose collision checks. They are not a comprehensive animal/vehicle catalogue or physically certified folding paths.

[Architecture](ARCHITECTURE.md) · [Decisions](DECISIONS.md) · [Roadmap](ROADMAP.md)

## Video tutorials
The library links to the complete observed playlist of 174 entries and the owner-provided playlist by Snake Lord Magic Snake Puzzle Tutorial. These are external references, not reproduced video, shapes or fold sequences. The compact toy pistol is an original approximation; its 51 turns pass collision checks at 15° intervals. Five other compact designs pass stable poses only and are labeled experimental. Physical fit and continuous motion are not certified.

## Complete tutorial catalogue and original 3D geometry (#7)
174 public playlist entries (170 single 72-piece entries including five slow editions, three combined and one mixed showcase) as observed 2026-12-17. Search, filter and browse 24 at a time. The external recipes have not been reconstructed. Eleven additional original 3D geometry patterns have forward motion checked at 15° intervals; 53 total simulator shapes, 12 sampled-motion recipes, five compact experimental previews.
