// Runs Skimmer's self-tests (selftest.js, added to the page from here) in a headless browser; exits non-zero on any failure.
// Usage: node test.mjs folder [base]   folder self-test (any http server serving index.html at base/)
//        node test.mjs immich [base]   folder + Immich self-tests and the album button, against the dev Immich
//        node test.mjs shots  [base]   screenshots of the Immich look into dev/shots/
import { chromium } from 'playwright-core';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const [mode = 'immich', BASE = 'http://localhost:2283'] = process.argv.slice(2);
const DEV_USER = { email: 'dev@skimmer.test', password: 'skimmer-dev' }; // see seed.mjs

// Use the newest headless shell Playwright already has cached, so no browser download is needed.
function browserPath() {
  const root = `${homedir()}/.cache/ms-playwright`;
  const dir = existsSync(root) && readdirSync(root).filter(d => d.startsWith('chromium_headless_shell-')).sort().at(-1);
  const exe = dir && `${root}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`;
  return exe && existsSync(exe) ? exe : undefined;
}

const browser = await chromium.launch({ executablePath: browserPath() });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('dialog', d => { errors.push('alert: ' + d.message()); d.dismiss(); });
let failed = false;
const report = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${what}`); if (!ok) failed = true; };

async function selftest(path, fn, pass) {
  await page.goto(BASE + path);
  await page.locator('[data-act=keep][aria-label]').waitFor(); // labelled once the page has finished looking for Immich
  await page.addScriptTag({ path: fileURLToPath(new URL('selftest.js', import.meta.url)) });
  const r = await page.evaluate(`${fn}()`);
  report(r === pass, `${path} ${fn} → ${r}`);
}

async function login() { // sets the Immich login cookie, as a real login in the browser does
  const r = await page.request.post(BASE + '/api/auth/login', { data: DEV_USER });
  if (!r.ok()) throw new Error(`login ${r.status()}: is the dev Immich up and seeded? (./dev.sh up)`);
}
const sampleAlbum = async () =>
  (await (await page.request.get(BASE + '/api/albums')).json()).find(a => a.albumName === 'Screenshots (sample)');

try {
  if (mode === 'folder') await selftest('/', 'selftest', 'SELFTEST PASS');

  if (mode === 'immich') {
    await selftest('/skimmer/', 'selftest', 'SELFTEST PASS'); // the folder source still works when served by Immich
    await login();
    await selftest('/skimmer/', 'selftestImmich', 'SELFTEST IMMICH PASS');

    const album = await sampleAlbum();
    await page.goto(`${BASE}/albums/${album.id}`);
    const button = page.locator('#skimmer-quick-delete');
    await button.waitFor({ timeout: 30_000 });
    report(await button.getAttribute('href') === `/skimmer/?album=${album.id}`, 'album page shows the Quick delete button');
    await button.click();
    await page.waitForURL(`**/skimmer/?album=${album.id}`);
    await page.waitForFunction(() => /\d+\/\d+/.test(document.querySelector('#count').textContent), null, { timeout: 30_000 });
    report((await page.textContent('#name')).startsWith('Screenshots (sample)/'), 'the button opens Skimmer on that album');
    report(await page.evaluate(() => document.documentElement.classList.contains('immich')), 'Skimmer uses the Immich look');
    for (const theme of ['dark', 'light']) { // the value Immich's own theme switch stores
      await page.evaluate(t => localStorage.setItem('immich-ui-theme', JSON.stringify(t)), theme);
      await page.reload();
      await page.waitForFunction(() => document.documentElement.classList.contains('immich'));
      report(await page.evaluate(() => document.documentElement.classList.contains('dark')) === (theme === 'dark'), `Skimmer follows Immich's ${theme} setting`);
    }
    await page.waitForFunction(() => document.querySelector('#card img').naturalWidth > 0, null, { timeout: 30_000 });
    report(true, 'first photo shows');
    await page.goto(`${BASE}/albums/${album.id}/photos/00000000-0000-4000-8000-000000000000`);
    await page.waitForTimeout(1500);
    report(await button.count() === 0, 'no button inside the photo viewer');
  }

  if (mode === 'shots') {
    mkdirSync('shots', { recursive: true });
    await login();
    const album = await sampleAlbum();
    for (const theme of ['light', 'dark']) {
      await page.goto(`${BASE}/albums/${album.id}`);
      await page.evaluate(t => localStorage.setItem('immich-ui-theme', JSON.stringify(t)), theme);
      await page.reload(); await page.locator('#skimmer-quick-delete').waitFor(); await page.waitForTimeout(2000);
      await page.screenshot({ path: `shots/album-${theme}.png` });
      await page.goto(`${BASE}/skimmer/?album=${album.id}`);
      await page.waitForFunction(() => document.querySelector('#card img').naturalWidth > 0); await page.waitForTimeout(800);
      await page.screenshot({ path: `shots/skimmer-${theme}.png` });
    }
    console.log('Screenshots in dev/shots/');
  }
} catch (e) { report(false, e.message); }
for (const e of errors) report(false, 'page: ' + e);
await browser.close();
process.exit(failed ? 1 : 0);
