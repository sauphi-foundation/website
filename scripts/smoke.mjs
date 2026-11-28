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
const routes = ['/', '/protocol', '/manifesto', '/developers', '/use-cases', '/about', '/privacy', '/open-source'];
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
  let manifestoReferences = [];
  const useCaseIds = ['online-shopping', 'age-verification', 'digital-services', 'professional-qualifications', 'residency', 'healthcare', 'financial-services', 'online-communities', 'data-breaches', 'identity-recovery'];
  for (const route of routes) {
    const response = await page.goto(origin + route, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200, route);
    assert.equal(await page.locator('h1').count(), 1, route);
    assert.equal(await page.locator('a[href*="github.com" i]').count(), 0, route);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://sauphi.org' + route);
    for (const name of ['Main navigation', 'Footer navigation']) {
      const openSource = page.getByRole('navigation', { name }).getByRole('link', { name: 'Open Source' });
      assert.equal(await openSource.getAttribute('href'), '/open-source');
    }
    assert.equal(await page.locator('script').count(), ['/', '/manifesto'].includes(route) ? 1 : 0, route);
    if (route === '/' || route === '/manifesto') {
      assert.match(await page.locator('script[type="module"]').getAttribute('src'), /^\/_astro\//);
    }
    if (route === '/') {
      await page.locator('canvas[data-state="fallback"]').waitFor({ state: 'attached' });
    }
    if (route === '/protocol') {
      manifestoReferences = await page.locator('.protocol a[href^="/manifesto#"]').evaluateAll((anchors) => [...new Set(anchors.map(({ hash }) => hash.slice(1)))].sort());
    }
    if (route === '/developers') {
      const developer = page.locator('.developers');
      assert(await developer.getByRole('heading', { name: "Don't build another identity provider." }).isVisible());
      assert.equal(await developer.locator('.developers-architecture li').count(), 4);
      assert.equal(await developer.locator('.developers-research li').count(), 10);
      assert.equal(await developer.locator('.developers-roadmap li').count(), 8);
      assert.equal(await developer.locator('.developer-proof li').count(), 5);
      assert.equal(await developer.locator('pre code').count(), 3);
      assert.match(await developer.locator('pre code').first().textContent(), /operator: ">="/);
      assert.equal(await developer.locator('.developer-code [style]').count(), 0);
      assert.equal(await developer.locator('.developer-consent').evaluate((consent) => getComputedStyle(consent).animationName), 'none');
      assert.equal(await page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'Developers' }).getAttribute('aria-current'), 'page');
    }
    if (route === '/about') {
      assert(await page.getByRole('heading', { name: 'It started with one account too many.' }).isVisible());
      assert.equal(await page.locator('.about-questions li').count(), 7);
      assert.deepEqual(await page.locator('.about-acronym dt').allTextContents(), ['S', 'A', 'U', 'P', 'H', 'I']);
      const illustrations = page.locator('.about img');
      assert.equal(await illustrations.count(), 2);
      assert(await illustrations.evaluateAll(async (images) => {
        for (const image of images) image.loading = 'eager';
        await Promise.all(images.map((image) => image.decode()));
        return images.every((image) => image.alt.trim() && image.naturalWidth);
      }));
      for (const [name, href] of [['Founding Manifesto', '/manifesto'], ['Protocol', '/protocol'], ['Open Source', '/open-source'], ['Use Cases', '/use-cases']]) {
        assert.equal(await page.locator('.about').getByRole('link', { name, exact: true }).getAttribute('href'), href);
      }
      assert.equal(await page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'About' }).getAttribute('aria-current'), 'page');
    }
    if (route === '/use-cases') {
      const jumpLinks = page.getByRole('navigation', { name: 'Jump to a use case' }).getByRole('link');
      assert.deepEqual(await jumpLinks.evaluateAll((anchors) => anchors.map(({ hash }) => hash)), useCaseIds.map((id) => `#${id}`));
      assert.deepEqual(await page.locator('.case h2').evaluateAll((headings) => headings.map(({ id }) => id)), useCaseIds);
      const illustrations = page.locator('.case-figure img');
      assert.deepEqual(await illustrations.evaluateAll((images) => images.map((image) => image.getAttribute('src'))), useCaseIds.map((id) => `/images/use-cases/${id}.svg`));
      assert(await illustrations.evaluateAll((images) => images.every(({ alt }) => alt.trim())));
      for (const id of useCaseIds) {
        const illustration = await fetch(origin + `/images/use-cases/${id}.svg`);
        assert.equal(illustration.status, 200);
        assert.match(illustration.headers.get('content-type'), /image\/svg\+xml/);
      }
      const demo = page.locator('.cases-demo');
      await demo.getByText('Online purchase', { exact: true }).click();
      assert.equal(await demo.locator('details[open] summary').textContent(), 'Online purchase');
      assert(await demo.getByText('Payment confirmed', { exact: true }).isVisible());
      assert(await page.locator('.case-motion').evaluateAll((elements) => elements.every((element) => getComputedStyle(element).display === 'none')));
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
  assert.deepEqual(manifestoReferences, sections.slice(1, -1).sort());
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
  await Promise.all([noScript.waitForURL(origin + '/protocol'), noScript.getByRole('link', { name: 'Explore the protocol' }).click()]);
  await noScript.setViewportSize({ width: 320, height: 844 });
  assert(await noScript.getByRole('heading', { name: 'Identity is not an account.' }).isVisible());
  assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Protocol overflow at 320px');
  assert.equal(await noScript.locator('.protocol figure').count(), 3);
  assert.equal(await noScript.locator('.protocol-comparison').count(), 4);
  assert.equal(await noScript.locator('.protocol-roadmap > li').count(), 5);
  const recoveryArticle = noScript.getByRole('link', { name: 'Article VIII', exact: true });
  await recoveryArticle.focus();
  await Promise.all([noScript.waitForURL(origin + '/manifesto#article-viii'), noScript.keyboard.press('Enter')]);
  assert(await noScript.locator('#article-viii').isVisible());
  const openSourceNav = noScript.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Open Source' });
  await openSourceNav.focus();
  await Promise.all([noScript.waitForURL(origin + '/open-source'), noScript.keyboard.press('Enter')]);
  assert.equal(await openSourceNav.getAttribute('aria-current'), 'page');
  assert(await noScript.getByRole('heading', { name: 'Built in the open.' }).isVisible());
  assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await noScript.locator('.open-source-roadmap dt').count(), 7);
  assert.equal(await noScript.getByRole('link', { name: 'Read the manifesto' }).getAttribute('href'), '/manifesto');
  assert.equal(await noScript.getByRole('link', { name: 'Explore the protocol' }).getAttribute('href'), '/protocol');
  await Promise.all([noScript.waitForURL(origin + '/protocol'), noScript.getByRole('link', { name: 'Explore the protocol' }).click()]);
  await Promise.all([noScript.waitForURL(origin + '/open-source'), noScript.getByRole('link', { name: 'Explore Open Source' }).click()]);
  const useCasesNav = noScript.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Use Cases' });
  await Promise.all([noScript.waitForURL(origin + '/use-cases'), useCasesNav.click()]);
  assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Use Cases overflow at 320px');
  const recoveryJump = noScript.getByRole('navigation', { name: 'Jump to a use case' }).getByRole('link', { name: 'Identity recovery' });
  await recoveryJump.focus();
  await Promise.all([noScript.waitForURL(origin + '/use-cases#identity-recovery'), noScript.keyboard.press('Enter')]);
  assert.equal(await noScript.locator(':focus').getAttribute('id'), 'identity-recovery');
  const residencyDemo = noScript.locator('.cases-demo summary').filter({ hasText: 'Residency verification' });
  await residencyDemo.focus();
  await noScript.keyboard.press('Enter');
  assert(await noScript.getByText('Québec, Canada: residency requirement satisfied', { exact: true }).isVisible());
  const aboutNav = noScript.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About' });
  await aboutNav.focus();
  await Promise.all([noScript.waitForURL(origin + '/about'), noScript.keyboard.press('Enter')]);
  assert.equal(await aboutNav.getAttribute('aria-current'), 'page');
  assert(await noScript.getByRole('heading', { name: 'It started with one account too many.' }).isVisible());
  assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'About overflow at 320px');
  await Promise.all([noScript.waitForURL(origin + '/manifesto'), noScript.getByRole('link', { name: 'Read the manifesto' }).click()]);
  const developersNav = noScript.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Developers' });
  await developersNav.focus();
  await Promise.all([noScript.waitForURL(origin + '/developers'), noScript.keyboard.press('Enter')]);
  assert.equal(await developersNav.getAttribute('aria-current'), 'page');
  assert(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Developers overflow at 320px');
  assert(await noScript.getByText('Conceptual API examples. No SDK, API, wire format or protocol specification is currently available.').isVisible());
  await Promise.all([noScript.waitForURL(origin + '/protocol'), noScript.locator('.developers').getByRole('link', { name: 'Explore the protocol' }).click()]);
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
  assert.deepEqual(await noScript.context().cookies(), []);
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  assert.deepEqual([...requests].filter((url) => !url.startsWith(origin + '/')), []);
  assert.deepEqual(cspErrors, []);
  console.log(`Verified ${routes.length} pages, internal links, metadata, keyboard navigation, automated accessibility, responsive layout, and same-origin requests.`);
} finally {
  await browser?.close();
  server.kill();
}
