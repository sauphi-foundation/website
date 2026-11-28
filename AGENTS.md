# Repository instructions

- Run commands from the existing checkout root using Node.js 24 and npm.
- Set `ASTRO_TELEMETRY_DISABLED=1` before running Astro in development and CI.
- Validate with `npm run check`, `npm run build`, and `npm test`. Run `npm test -- --cloudflare` when changing deployment or headers.
- Keep the site static and all runtime assets same-origin. Preserve the privacy policy and avoid collection of visitor data.
- Use the existing layout, style tokens, and Markdown architecture. Treat protocol details as drafts and avoid unsupported claims.
- Use a feature branch. Production deployment and merging require explicit approval.
