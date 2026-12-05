# Whisper Website (`whisper-website`)

Private infrastructure repository for Whisper's future official website, documentation, downloads, and decentralized invitation gateway.

> **Status:** Private design preview. GitHub Pages remains disabled per project policy. No release artifacts are published. Features, documentation, security, download and join pages describe planned capabilities, not verified implementations.

## Directory Structure

- `index.html` — Landing page
- `features/index.html` — Feature overview
- `security/index.html` — Threat model and security policy
- `download/index.html` — Client downloads and verification
- `docs/index.html` — Documentation
- `join/index.html` — Reserved decentralized invitation gateway (`/join/`)
- `assets/backgrounds/` — Background assets
- `assets/shaders/` — Shader assets
- `assets/icons/` — Icon assets
- `assets/fonts/` — Self-hosted font assets
- `assets/screenshots/` — Product screenshots
- `css/` — Stylesheets
- `js/` — Client-side scripts (zero tracking/analytics)
- `.nojekyll` — Disables Jekyll processing for future static GitHub Pages deployment

## Visual design

All six pages share the single Celestial Fold atmosphere via `css/site.css` and `js/site.js`. The renderer contains one embedded source artwork, cached optical sprites, reduced-resolution rendering, a pause control, reduced-motion handling and visibility suspension. No third-party assets or network calls are required. The invitation gateway intentionally does not parse, store, transmit or redeem invitation payloads yet.

## URL Compatibility

All internal links and asset references use relative paths (`./`, `../`) with directory-index routing (`<route>/index.html`), making the site compatible with both:

- GitHub Pages project subdirectory URLs (e.g., `https://<user>.github.io/whisper-website/`)
- Root custom domains (e.g., `https://whisper.example/`)

## Local Preview

No build step, Node framework, or external dependencies are required. From the repository root, run:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/` in a browser.

To test project-subdirectory routing locally, serve the parent directory or mount under `/whisper-website/` and visit `http://127.0.0.1:8080/whisper-website/`.

## Reserved `/join/` Invitation Gateway

`/join/` is reserved for eventual integration with:

- Fragment-based invitation payloads (`#...`, never sent to HTTP servers)
- Native `whisper://` deep links
- Installation fallback
- Manual invitation import
- Decentralized server-side invitation validation

## Privacy & Deployment Guardrails

- Keep this repository **private** unless explicitly authorized to publish.
- Do not enable GitHub Pages or add public deployment workflows prematurely.
- Do not include analytics, third-party trackers, or private Whisper application source code.
