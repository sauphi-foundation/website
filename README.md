# SAUPHI website

The official website for the Sovereign Autonomous Universal Protocol for Human Identity, an independent open-source protocol initiative under development. Website source code is licensed under MIT.

## Local development

Use Node.js 24 and npm. From the checkout root, run:

```sh
export ASTRO_TELEMETRY_DISABLED=1
npm install
npm run dev
npm run check
npm run build
npm run preview
```

On PowerShell, use `$env:ASTRO_TELEMETRY_DISABLED = '1'` in place of the export. Use `npm ci` for a lockfile-exact installation.

## Validation and screenshots

```sh
npx playwright-core install chromium
npm test
npm test -- --cloudflare
npm test -- --screenshots
```

Run the build before these tests. Set `CHROMIUM_PATH` to use an existing compatible Chromium installation. On Linux, Playwright can install missing browser system packages with `npx playwright-core install --with-deps chromium`. Tests cover the seven routes, internal links, accessibility rules, keyboard navigation, responsive widths, requests, and browser storage. The Cloudflare run also verifies response headers. Desktop and mobile captures are in [docs/screenshots](docs/screenshots).

## Architecture

Astro generates static HTML and uses strict TypeScript. The shared layout holds navigation, footer, and metadata. English page content lives in `src/content/`; a localized version can add a locale-specific content directory and route prefix, then pass localized navigation and metadata into the layout. The visual system uses native CSS, a local DM Sans font, and SVG brand assets. The homepage renders its particle waves with WebGL and uses a local WebP fallback when WebGL or JavaScript is unavailable or reduced motion is preferred. The wave settings are in `particleWaveConfig` in `src/scripts/particle-waves.ts`. Build output is portable to any static host that supports clean URLs and equivalent response headers.

The proposed founding manifesto lives in `src/content/manifesto.md`. The page and Markdown download use that file, and the file's Git history records revisions. Keep `/manifesto` as the current English edition. Future archived editions and translations can use `src/content/manifesto/<language-code>/v<version>.md` with explicit edition routes. Preserve `#article-i` through `#article-xii` when updating or translating article headings.

The protocol text is introductory draft material. Automated accessibility checks cover detectable rules and complement manual accessibility review. Lighthouse thresholds require measurement in the target deployment environment.

## Cloudflare deployment

1. Add both domains to the intended Cloudflare account and ensure the account has access to manage `sauphi.org`. Use an authorized Cloudflare login or a scoped deployment token supplied through the environment.
2. Run `npm ci`, `npm run check`, `npm run build`, and `npm test -- --cloudflare`. The Wrangler configuration binds Workers Static Assets to `sauphi.org`. Response headers are defined in `public/_headers`.
3. After deployment approval, run `npm run deploy`. CI performs validation only.
4. In the `sauphi.com` zone, create a proxied DNS record and a Cloudflare Single Redirect for the apex hostname. Use a permanent redirect with dynamic destination `concat("https://sauphi.org", http.request.uri.path)` and enable query string preservation. Verify both HTTP and HTTPS redirects.
5. Keep optional Cloudflare Web Analytics, browser insights, and tracking features disabled. Check production responses for the configured headers and confirm the homepage makes only same-origin requests. Review hosting and security settings against the site's privacy policy.
