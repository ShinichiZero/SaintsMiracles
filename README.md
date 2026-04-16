# Canonization Miracles Atlas

A production-ready static website for GitHub Pages presenting a sacred archive and visual index of miracles recognized in Catholic canonization causes — spanning eight centuries of faith, healing, and divine intervention.

![Desktop view](https://github.com/user-attachments/assets/2634454c-b7a4-4d6a-8f55-cd0707314eae)

| Mobile | Light Theme |
|---|---|
| ![Mobile](https://github.com/user-attachments/assets/a4a2afe1-d07a-42a5-a7f9-4b4009005ed4) | ![Light](https://github.com/user-attachments/assets/d72d934b-8cf2-4f15-9cf6-f28242f7faba) |

## Features

- 📜 **Timeline** — Chronological view of all 53 canonized saints
- 🗺️ **Map** — World map centered on Vatican City (coordinates pending)
- 🗂️ **Archive** — Searchable, filterable card grid
- 📊 **Stats** — Breakdowns by century, pope, and tag
- 🌙 **Light/Dark theme** — Persistent via localStorage
- ♿ **Accessible** — Skip links, ARIA labels, keyboard navigation, reduced-motion support
- 🔒 **Secure** — CSP headers, no `innerHTML` with data, XSS-safe rendering

## Tech Stack

- Vanilla HTML5, CSS (variables, clamp, backdrop-filter), ES Modules
- [Leaflet.js 1.9.4](https://leafletjs.com/) for maps (pinned with SRI integrity)
- [Playwright 1.55.1](https://playwright.dev/) for E2E tests
- [ESLint 8.57.0](https://eslint.org/) for linting

## Getting Started

```bash
npm install
npm run validate    # Validate JSON data schema
npm run lint        # Lint JavaScript (zero-warning policy)
npm start           # Serve locally at http://localhost:3000
npm test            # Run 14 Playwright E2E tests
npm run audit       # Security audit
```

> Requires Node.js 20+.

## Deploying to GitHub Pages

1. Go to **Settings → Pages** in the repository.
2. Under **Source**, choose **Deploy from a branch**.
3. Select your default branch and the **`/docs`** folder.
4. Click **Save**. GitHub Pages will serve `docs/index.html` at your Pages URL.

All paths in the site are relative — no base-URL configuration needed.

## Data Schema

Saints data lives in `docs/data/canonization-miracles.json`. Each record:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique snake_case identifier |
| `name` | string | Full canonical name |
| `canonized_year` | number | Year of canonization |
| `pope` | string | Canonizing pope |
| `tags` | string[] | Categories (Modern, Martyr, Europe, etc.) |
| `location` | string\|null | Location string (optional) |
| `miracle_description` | string\|null | Miracle description (optional) |
| `scientific_note` | string\|null | Scientific note (optional) |
| `lat` / `lng` | number\|null | Coordinates (optional) |
| `geo_precision` | string | `"exact"` \| `"approximate"` \| `"unknown"` |
| `sources` | string[] | Source citations (optional) |

**Adding a new saint:** append a record to the JSON, run `npm run validate`, commit and push.

## Security Approach

| Concern | Mitigation |
|---|---|
| XSS via data injection | All JSON fields rendered with `textContent` — never `innerHTML` |
| URL hash injection | Hash validated against strict regex `/^#saint-([a-z0-9_]+)$/` |
| Code execution from data | No `eval`, no `new Function`, no inline handlers |
| Third-party CDN risk | Leaflet pinned to exact version with SRI integrity hash |
| Dependency vulnerabilities | `npm audit` in CI; 0 known vulnerabilities |
| Content-Security-Policy | CSP meta restricts scripts to `'self'` + `unpkg.com` |
| Clickjacking | Note: set `X-Frame-Options: DENY` at the CDN/server level; GitHub Pages does not support custom headers |

## Known Limitations

- **Miracle data is sparse:** `location`, `miracle_description`, `scientific_note`, and coordinates are `null` for all 53 saints in the current dataset. Fields display as *"Not recorded in this dataset"* gracefully.
- **Map shows Vatican City only:** Add `lat`/`lng` fields to individual records to enable geo-markers.
- **`X-Frame-Options` requires server config:** GitHub Pages does not support custom HTTP headers; set this at a CDN level if needed.

## CI

GitHub Actions runs on every push and pull request: checkout → `npm ci` → validate data → lint → Playwright install → E2E tests → `npm audit`.

## License

Data sourced from public Church records. Scholarly use.
