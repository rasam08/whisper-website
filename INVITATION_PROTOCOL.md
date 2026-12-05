# Whisper invitation transport v1 — integration contract

Status: implemented website handoff; native client and group-server integration pending. This is a proposed v1 contract for the local agent to reconcile with the actual existing identity and invitation systems before release. Do not publish links until interoperability and security tests pass.

## Transport

- Website: `https://rasam08.github.io/whisper-website/join/#v1.<payload>` (official website URL after deployment). Configurable official base URL; future custom domains must not break existing invites.
- Local test: `http://127.0.0.1:8080/join/#v1.<payload>`
- Native deep link: `whisper://join/v1/<payload>`
- Manual import: `v1.<payload>`, or the full official HTTPS invite or native URI.
- Payload: canonical, unpadded Base64URL of strict UTF-8 JSON, 1–4096 ASCII characters (up to 3072 decoded bytes). Alphabet A–Z a–z 0–9 underscore hyphen. Reject noncanonical trailing bits, padding, percent escapes, extra path segments, query parameters, whitespace and unknown versions. Bound all input lengths before decoding. No secret in an HTTP path or query. Local test origin is permitted only in a development build or explicit dev configuration.
- Browser treats payload as opaque. It checks only version and encoding shape, not contents or validity. It never decodes JSON, renders group metadata, validates membership, requests a destination URL, or opens the native app without a user click.

## Proposed native payload schema

Exactly these keys, no duplicates or unknown fields. All values are strings except integer version:

```json
{
  "version": 1,
  "server": "https://group.example.com:8443",
  "group_id": "example-group",
  "server_identity": "sha256:<43-character-base64url-SPKI-digest>",
  "token": "<43-character-base64url-token>"
}
```

- server: HTTPS control API origin only, explicit valid port if nondefault; no credentials, path other than empty or slash, fragment or query. DNS names, IPv4 and bracketed IPv6 supported; reject ambiguous/noncanonical host syntax. Cap at 512 UTF-8 bytes. Native parser must use a real URL library. No HTTP, automatic redirects, or URL scheme substitution.
- group_id: stable server-issued opaque group identifier, 1–128 ASCII URL-safe characters (A–Z a–z 0–9 underscore hyphen). Reconcile with existing ID format if needed before finalizing.
- server_identity: SHA-256 of DER SubjectPublicKeyInfo of the intended HTTPS server key, represented as sha256: followed by 43-character canonical unpadded Base64URL. Identity must match the intended endpoint. If existing trust architecture uses another established key, agree a schema revision before release; do not silently reinterpret this field.
- token: 32 CSPRNG bytes, canonical unpadded Base64URL (43 characters). Opaque bearer secret, not a JWT. Use one-time tokens by default; server is authoritative for expiration, uses and revocation.
- version: JSON integer 1.
- No timestamps, names, roles, privileges or URLs other than the control API origin are trusted from the invitation. Never derive authority from its contents.
- Base64URL is not encryption. A link can be copied or leaked. Do not log raw codes, token values or URI arguments.

## Native security boundary

Parse identically for cold launch, running app, manual import and invite files. Malformed input must never initiate network traffic. Show the destination and ask permission before any connection to an untrusted endpoint; then use TLS to verify the endpoint and authenticate the group before sending the token. Require normal CA/name validation for public TLS plus the expected SPKI match, or an explicitly trusted pin verified out of band for self-signed deployments; never disable TLS verification globally. A pin contained in the same invite is not independent proof of identity. Clearly distinguish independently hosted groups from official software. Do not contact local/private/loopback or link-local addresses silently; allow legitimate private groups only with informed consent and network policy, block metadata endpoints, and guard against rebinding/redirects and unexpected address changes. Never send the token until the secure connection and group identity have been verified and the user has confirmed joining. Server-side admission remains authoritative.

The group server generates and stores hashed tokens, enforces expiry, uses and revocation atomically, rate-limits abuse, binds approved membership to the client's existing persistent identity, and does not record secrets in logs. Default proposal: single use, 24 hours; preserve supported administrative controls. Retries must not create duplicate memberships or consume additional uses for an already successful transaction. The website is not involved.

## Website behavior

A static page with no central server, analytics or third-party scripts. The invitation remains in memory after the fragment is removed from the visible URL (best effort). The page does not persist invitation secrets. Reloading or leaving the page can discard the invitation; reopen the original link after installing Whisper. Copy is explicit, with a manual selection fallback if clipboard permission fails. Clipboard contents and OS URI dispatch may expose secrets to local software. App launch cannot be reliably detected by the page; provide fallback instructions rather than claiming success.

The browser does not prove that a link is valid, unexpired or safe. URL fragments are normally not sent in HTTP requests, but browser history, extensions, compromised site scripts and the original sharing channel may still expose secrets. HTTPS protects delivery of the website, not the trustworthiness of independent groups. The invitation page uses a restrictive meta CSP as defense in depth; some directives and protections require HTTP headers, not available through standard GitHub Pages configuration.

## Integration checks

- Parser fixtures: valid framing; unknown version; malformed/canonical Base64URL; padding; overlength; query/fragment misuse; percent escapes; duplicate and unknown JSON keys; invalid UTF-8; malformed origins; invalid pin/token.
- Cold start and already running app; explicit click only; manual import; app absent; clipboard blocked; reload; private site preview; GitHub project subpath.
- Two unrelated group servers: invitation succeeds only at the correct server, invalid pin/TLS or group mismatch prevents secret transmission; expired, revoked and exhausted tokens fail; concurrent single-use redemption admits only one; retries and optional approval are safe.
- No credentials in logs, crash reports, URL queries, persistent browser storage or telemetry.
- Public website preview is separate from application release. Do not distribute production invites until integration and security tests pass.
