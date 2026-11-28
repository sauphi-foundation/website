import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import axe from 'axe-core';
import { chromium } from 'playwright-core';

const port = process.argv.includes('--cloudflare') ? '4330' : '4329';
const origin = 'http://127.0.0.1:' + port;
const cloudflare = process.argv.includes('--cloudflare');
const capture = process.argv.includes('--screenshots');
const executable = cloudflare ? 'wrangler/bin/wrangler.js' : 'astro/bin/astro.mjs';
const args = cloudflare
  ? ['dev', '--local', '--ip', '127.0.0.1', '--port', port]
  : ['preview', '--ignore-lock', '--host', '127.0.0.1', '--port', port];
const server = spawn(process.execPath, [`node_modules/${executable}`, ...args], {
  stdio: 'inherit',
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', WRANGLER_SEND_METRICS: 'false' },
});
const routes = ['/', '/protocol', '/manifesto', '/developers', '/use-cases', '/about', '/privacy'];
const requests = new Set();
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 100 && server.exitCode === null; attempt++) {
    ready = await fetch(origin).then((response) => response.ok).catch(() => false);
    if (ready) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert(ready, 'Preview server did not start');
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1671, height: 941 }, reducedMotion: 'reduce' });
  const cspErrors = [];
  page.on('console', (message) => {
    if (/content security policy|content-security-policy/i.test(message.text())) cspErrors.push(message.text());
  });
  page.on('request', (request) => requests.add(request.url()));
  page.on('response', (response) => {
    if (!response.ok() && response.status() >= 400) requests.add('Failed resource ' + response.url());
  });
  const links = new Set();
  for (const route of routes) {
    const response = await page.goto(origin + route, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200, route);
    assert.equal(await page.locator('h1').count(), 1, route);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://sauphi.org' + route);
    assert.equal(await page.locator('script').count(), ['/', '/manifesto'].includes(route) ? 1 : 0, route);
    if (route === '/' || route === '/manifesto') {
      assert.match(await page.locator('script[type="module"]').getAttribute('src'), /^\/_astro\//);
    }
    if (route === '/') {
      await page.locator('canvas[data-state="fallback"]').waitFor({ state: 'attached' });
    }
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'), 'https://sauphi.org/brand/social.png');
    for (const href of await page.locator('a[href^="/"]').evaluateAll((anchors) => anchors.map((link) => link.getAttribute('href')))) {
      links.add(href);
    }
    if (cloudflare) {
      const headers = response.headers();
      assert.match(headers['content-security-policy'], /frame-ancestors 'none'/);
      assert.match(headers['content-security-policy'], /script-src 'self'/);
      assert.equal(headers['x-content-type-options'], 'nosniff');
      assert.equal(headers['x-frame-options'], 'DENY');
      assert.equal(headers['referrer-policy'], 'no-referrer');
      assert.ok(headers['strict-transport-security']);
      assert.ok(headers['permissions-policy']);
    }
    const audit = await page.evaluate(async (source) => {
      // Run test tooling in the browser without adding scripts to the page.
      const run = new Function(source + '\nreturn window.axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });');
      return run();
    }, axe.source);
    assert.deepEqual(audit.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]), [], route);
  }
  const sitemap = await fetch(origin + '/sitemap.xml').then((response) => response.text());
  for (const route of routes) assert(sitemap.includes(`<loc>https://sauphi.org${route}</loc>`), route);
  for (const link of [...links, '/robots.txt', '/brand/social.png']) {
    assert((await fetch(origin + link)).ok, link);
  }
  await page.goto(origin + '/manifesto', { waitUntil: 'networkidle' });
  const manifesto = await readFile(new URL('../src/content/manifesto.md', import.meta.url), 'utf8');
  const expectedText = manifesto.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    .split(/\r?\n/).filter((line) => line.trim() && line !== '---')
    .map((line) => line.replace(/^#{1,3} /, '').replace(/^\*\*(.*)\*\*$/, '$1'));
  assert.deepEqual(await page.locator('#manifesto-title, .manifesto-subtitle, .manifesto-acronym, .manifesto-status, .manifesto-text :is(h2, p)').allTextContents(), expectedText);
  const sections = ['preamble', ...'i ii iii iv v vi vii viii ix x xi xii'.split(' ').map((number) => `article-${number}`), 'our-commitment'];
  assert.deepEqual(await page.locator('.manifesto-text h2').evaluateAll((headings) => headings.map(({ id }) => id)), sections);
  assert.deepEqual(await page.locator('.manifesto-sidebar a').evaluateAll((anchors) => anchors.map(({ hash }) => hash)), sections.map((id) => `#${id}`));
  const article = page.locator('.manifesto-sidebar a[href="#article-ii"]');
  await article.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'article-ii');
  await page.waitForFunction(() => document.querySelector('.manifesto-sidebar a[aria-current="location"]')?.hash === '#article-ii');
  await page.locator('#article-iv').evaluate((heading) => heading.scrollIntoView());
  await page.waitForFunction(() => document.querySelector('.manifesto-sidebar a[aria-current="location"]')?.hash === '#article-iv');
  assert.equal(new URL(page.url()).hash, '#article-ii');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download Markdown' }).click();
  assert.equal(await readFile(await (await download).path(), 'utf8'), manifesto);
  await page.evaluate(() => { window.print = () => { document.body.dataset.printInvoked = 'true'; }; });
  await page.getByRole('button', { name: 'Print / Save as PDF' }).click();
  assert.equal(await page.locator('body').getAttribute('data-print-invoked'), 'true');
  await page.emulateMedia({ media: 'print' });
  assert(await page.locator('.site-header, .site-footer, .manifesto-actions, .manifesto-sidebar').evaluateAll((elements) => elements.every((element) => getComputedStyle(element).display === 'none')));
  assert(await page.getByText('Version 1.0 — Proposed founding manifesto').isVisible());
  assert.equal(await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor), 'rgb(255, 255, 255)');
  await page.emulateMedia({ media: 'screen' });
  assert.equal((await fetch(origin + '/missing-page')).status, 404);
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
  await page.goto(origin, { waitUntil: 'networkidle' });
  if (capture) {
    await mkdir('docs/screenshots', { recursive: true });
    await page.screenshot({ path: 'docs/screenshots/desktop.jpg', quality: 89 });
  }
  const noScript = await browser.newPage({ javaScriptEnabled: false, reducedMotion: 'reduce' });
  noScript.on('request', (request) => requests.add(request.url()));
  for (const width of [320, 390, 760, 900, 2560]) {
    await noScript.setViewportSize({ width, height: 844 });
    await noScript.goto(origin, { waitUntil: 'networkidle' });
    assert(await noScript.getByRole('heading', { level: 1 }).isVisible());
    assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow at ${width}px`);
    if (capture && width === 390) {
      await noScript.screenshot({ path: 'docs/screenshots/mobile.jpg', fullPage: true, quality: 89 });
    }
  }
  await noScript.getByRole('link', { name: 'Explore the protocol' }).click();
  assert.equal(new URL(noScript.url()).pathname, '/protocol');
  for (const width of [320, 390, 760, 1671]) {
    await noScript.setViewportSize({ width, height: 844 });
    await noScript.goto(origin + '/manifesto', { waitUntil: 'networkidle' });
    assert(await noScript.getByRole('heading', { name: 'The SAUPHI Manifesto' }).isVisible());
    assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Manifesto overflow at ${width}px`);
  }
  await noScript.setViewportSize({ width: 390, height: 844 });
  const contents = noScript.locator('.manifesto-contents');
  await contents.locator('summary').focus();
  await noScript.keyboard.press('Enter');
  assert.equal(await contents.getAttribute('open'), '');
  const lastArticle = contents.getByRole('link', { name: /^XII —/ });
  await lastArticle.focus();
  await noScript.keyboard.press('Enter');
  assert.equal(new URL(noScript.url()).hash, '#article-xii');
  assert.equal(await noScript.locator(':focus').getAttribute('id'), 'article-xii');
  assert.deepEqual(await page.context().cookies(), []);
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  assert.deepEqual([...requests].filter((url) => !url.startsWith(origin + '/')), []);
  assert.deepEqual(cspErrors, []);
  console.log(`Verified ${routes.length} pages, internal links, metadata, keyboard navigation, automated accessibility, responsive layout, and same-origin requests.`);
} finally {
  await browser?.close();
  server.kill();
}
