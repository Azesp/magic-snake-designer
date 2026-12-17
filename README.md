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

## Ordered folding recipes (#9)
Under Video tutorial library, select **Import folding sequence**. Enter a name and optional single-snake video reference, choose joint (1–71) or moving-piece (2–72) numbering, then enter ordered signed turns, e.g. `1+ 8- 14+2 8+ 21-2`. Tokens are separated by whitespace, commas or semicolons. The simulator's right-hand direction convention may differ from other sources. `+`/`-` represent quarter turns, `+2`/`-2` half turns, and `x` a positive half turn. The example demonstrates syntax only, not a specific source shape. Validation rejects the first sampled collision; successful recipes animate from straight, preserve repeated joints, and are saved locally with their source reference. Copy notation to transfer to another device.

45 of the 53 original designs now pass 15° motion sampling, including revised orders for the camel, rabbit, truck, crown and butterfly outlines. Eight remain stable-pose previews. The five compact experiments still need improved routes. These are not verified as any of the 174 video tutorials; 170 entries apply to a single 72-piece puzzle, four are combined/mixed. Source matching requires reliable ordered moves and comparison to the target, separately from collision checking.

## Reference notation
- [Øistein Holen's extra-long snake patterns](https://www.oisteinholen.no/rubik/snake_patterns_for_extra_long_Rubiks_snakes.html) includes 72-piece pattern illustrations; no full machine-readable catalogue matching the video playlist was established.
- [Thomas Wolter's notation](https://thomas-wolter.de/rubik_notation_en.html) uses a different pair/side representation, primarily for 24-piece snakes; translate joint numbering and direction convention before importing.
- [Speedsolving Wiki: Snake](https://www.speedsolving.com/wiki/index.php/Snake) describes moving-piece numbering; confirm direction against the simulator before importing.

No external code, illustration, or full recipe collection was reused. Do not label a personal reference-linked recipe as a verified match to the tutorial. Physical fit and continuous motion remain unverified.

### Tutorial solution backlog and planner (PR #10 extension)
The Tutorial solutions section now enumerates all 174 references by status, with a progress count and filter. For the 170 single-snake references, exact source match remains pending until evidence is reviewed; four combined/mixed entries require other puzzle configurations. 28 references have a one-tap independently modeled, sampled-motion alternative (including 26 existing and two open-ball entries). These alternatives are explicitly distinguished from the video solution. Personal imported paths remain local and do not count toward reviewed reference coverage.

The 54th original design, **Three open ball clusters**, uses 72 pieces: three 20-piece near-spherical groups and two six-piece bridges. Its 59-move guide is checked at 15° intervals. It adapts the standard mathematical ball motif described in the [Speedsolving Snake wiki](https://www.speedsolving.com/wiki/index.php/Snake) into shortened groups and independently searched connecting orientations and fold order; it is not a verified reconstruction of either linked video.

Authoring: `node scripts/plan-fold.cjs <71-digit-target>` attempts bounded reverse collision-checked search; a successful path is printed in importable joint notation. The planner needs a target code and may fail even for a feasible shape. See [tutorial solution contribution procedure](docs/tutorial-solutions.md).

### Additional original folding batch (PR #10 continuation)
67 unique original 72-piece designs, 59 sampled-motion guides, eight stable-pose previews. 40 video references offer directly playable original alternatives. The new 13 designs comprise nine orthogonal outlines and four genuinely volumetric open coils, including a 24-turn three-tier square spiral. All exact 170 single-snake references remain pending independent source comparison; the four mixed/combined references remain out of scope for the current single-snake editor. The solver could not find paths for the eight existing previews within a further bounded detour search.
