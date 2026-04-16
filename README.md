# Canonization Miracles Atlas

A sacred archive and visual index of miracles recognized in Catholic canonization causes — spanning eight centuries of faith, healing, and divine intervention.

## Features

- 📜 **Timeline** — Chronological view of all 53 canonized saints
- 🗺️ **Map** — World map centered on Vatican City (coordinates pending)
- 🗂️ **Archive** — Searchable, filterable card grid
- 📊 **Stats** — Breakdowns by century, pope, and tag
- 🌙 **Light/Dark theme** — Persistent via localStorage
- ♿ **Accessible** — Skip links, ARIA labels, keyboard navigation
- 🔒 **Secure** — CSP headers, no innerHTML with user data

## Tech Stack

- Vanilla HTML5, CSS (variables, clamp, backdrop-filter), ES Modules
- [Leaflet.js 1.9.4](https://leafletjs.com/) for maps
- [Playwright](https://playwright.dev/) for E2E tests
- [ESLint](https://eslint.org/) for linting

## Getting Started

```bash
npm install
npm run validate    # Validate JSON data
npm run lint        # Lint JavaScript
npm start           # Serve locally at http://localhost:3000
npm test            # Run E2E tests
```

## Data

Saints data lives in `docs/data/canonization-miracles.json`. Each record:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `name` | string | Full canonical name |
| `canonized_year` | number | Year of canonization |
| `pope` | string | Canonizing pope |
| `tags` | string[] | Categories (Modern, Martyr, etc.) |
| `location` | null | Geo coords (pending) |
| `miracle_description` | null | Description (pending) |
| `scientific_note` | null | Scientific note (pending) |

## Deployment

Site deploys from the `/docs` folder on GitHub Pages.

## License

Data sourced from public Church records. Scholarly use.
