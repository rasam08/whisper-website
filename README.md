# Whisper Website (`whisper-website`)

Official website for Whisper, a self-hosted voice chat project in development.

> **Status:** Website preview. The application is not publicly released. The invitation handoff is available for integration testing; native client and server validation remain pending.

## Directory Structure

- `index.html` — Landing page
- `features/index.html` — Feature overview
- `security/index.html` — Threat model and security policy
- `download/index.html` — Client downloads and verification
- `docs/index.html` — Documentation
- `join/index.html` — Decentralized invitation handoff (`/join/`)
- `contact/index.html` — Contact form
- `assets/backgrounds/` — Background assets
- `assets/shaders/` — Shader assets
- `assets/icons/` — Icon assets
- `assets/fonts/` — Self-hosted font assets
- `assets/screenshots/` — Product screenshots
- `css/` — Stylesheets
- `js/` — Client-side scripts (zero tracking/analytics)
- `.nojekyll` — Disables Jekyll processing for future static GitHub Pages deployment

## Visual design

All seven pages share the single Celestial Fold atmosphere via `css/site.css` and `js/site.js`. The renderer contains one embedded source artwork, cached optical sprites, reduced-resolution rendering, a pause control, reduced-motion handling and visibility suspension. No third-party assets are required. Only the contact page makes a network call, and only when a visitor presses *Send*. The invitation page checks the link format and hands it to the desktop client only after a click. It does not contact or authorize group servers.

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

## Invitation gateway

The browser handoff implements the versioned transport in [INVITATION_PROTOCOL.md](INVITATION_PROTOCOL.md). Native application and server integration are pending. Run `node --test tests/invite.test.cjs` to check transport framing (Node is required for tests only). Use synthetic invitations for local tests. Do not share production invitation secrets until integration is validated.

## Contact form

The form sends messages through [Web3Forms](https://web3forms.com). The page contains only a public access key, never an email address. Without a valid key the form switches itself off.

1. Set up a separate mailbox for Whisper that forwards to your own. Your address becomes visible as soon as you reply from it.
2. Create an access key at Web3Forms with the separate mailbox.
3. In `contact/index.html`, put the key into `data-access-key`.
4. In the Web3Forms settings, shorten how long messages are stored. The default is three years.
5. After publishing, send yourself a test message.

Run `node --test tests/contact.test.cjs` after every change. If spam becomes a problem, add hCaptcha. That loads a script from another company, so the content policy of the page and the privacy text on the security page have to change too.

## Deployment guardrails

- Publish only the website; keep the application and server source private until separately authorized.
- Do not include analytics, third-party trackers, private application code or real invitation secrets.
- Do not claim that the application is released or that invitation redemption has passed end-to-end testing until verified.
