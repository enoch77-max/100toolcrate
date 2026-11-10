/**
 * Runtime QA for the PWA install experience.
 *
 * Drives a real headless Chromium over the DevTools protocol so the banner,
 * iOS sheet, dismiss cooldown, footer trigger, service worker cache and the
 * offline fallback are all exercised as a user would exercise them.
 *
 *   node scripts/qa-pwa-browser.mjs [baseUrl]
 *
 * Screenshots land in scratch/pwa-qa/ for visual review.
 */

import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'scratch', 'pwa-qa');
const SW_CACHE = '100toolcrate-v87-2026-11-10';
const CHROME = process.env.CHROME_PATH || path.join(
  os.homedir(),
  'AppData', 'Local', 'ms-playwright', 'chromium-1208', 'chrome-win64', 'chrome.exe'
);

const results = [];
let failures = 0;
const consoleErrors = [];

function check(name, condition, detail) {
  const ok = Boolean(condition);
  if (!ok) failures += 1;
  results.push({ ok, name, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `  -> ${detail}`}`);
  return ok;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------- CDP transport */

function connect(url) {
  const socket = new WebSocket(url);
  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();

  const ready = new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', () => reject(new Error('CDP socket error')), { once: true });
  });

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve: done, reject: fail } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) fail(new Error(`${message.error.message} ${message.error.data || ''}`));
      else done(message.result);
      return;
    }
    for (const listener of listeners) listener(message);
  });

  return {
    ready,
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    send(method, params = {}, sessionId) {
      const id = ++nextId;
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      socket.send(JSON.stringify(payload));
      return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
    },
    close() {
      try {
        socket.close();
      } catch (error) {
        /* already closed */
      }
    }
  };
}

function waitForEvent(cdp, method, timeout = 20000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      off();
      reject(new Error(`Timed out waiting for ${method}`));
    }, timeout);
    const off = cdp.on((message) => {
      if (message.method !== method) return;
      clearTimeout(timer);
      off();
      resolve(message.params);
    });
  });
}

/* ------------------------------------------------------------------ launcher */

async function launchChrome(port) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-qa-'));
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-features=Translate,MediaRouter',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank'
  ];
  const child = spawn(CHROME, args, { stdio: 'ignore', windowsHide: true });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) {
        const info = await response.json();
        return { child, profile, webSocketDebuggerUrl: info.webSocketDebuggerUrl };
      }
    } catch (error) {
      /* not up yet */
    }
    await sleep(150);
  }
  throw new Error('Chromium did not expose a DevTools endpoint');
}

/* -------------------------------------------------------------------- driver */

const PORT = Number(process.env.PWA_QA_PORT || 9333);
const APP_PORT = Number(process.env.PWA_QA_APP_PORT || 3099);
let BASE = (process.argv[2] || process.env.PWA_QA_BASE || `http://localhost:${APP_PORT}`).replace(/\/$/, '');
let appServer = null;

async function startAppServer() {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(APP_PORT), NODE_ENV: 'production' },
    stdio: 'ignore',
    windowsHide: true
  });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const response = await fetch(`${BASE}/`);
      if (response.ok) return child;
    } catch (error) {
      /* not up yet */
    }
    await sleep(200);
  }
  throw new Error(`App server did not start on ${BASE}`);
}

async function stopAppServer() {
  if (!appServer) return;
  const child = appServer;
  appServer = null;
  await new Promise((resolve) => {
    child.once('exit', resolve);
    child.kill();
    setTimeout(resolve, 4000);
  });
  // Wait until the port is actually refusing connections.
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      await fetch(`${BASE}/`, { cache: 'no-store' });
      await sleep(150);
    } catch (error) {
      return;
    }
  }
}

if (!process.env.PWA_QA_BASE) appServer = await startAppServer();

fs.mkdirSync(OUT_DIR, { recursive: true });

const chrome = await launchChrome(PORT);
const cdp = connect(chrome.webSocketDebuggerUrl);
await cdp.ready;

const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

const send = (method, params) => cdp.send(method, params, sessionId);

cdp.on((message) => {
  if (message.sessionId !== sessionId) return;
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
    consoleErrors.push(message.params.entry.text);
  }
  if (message.method === 'Runtime.exceptionThrown') {
    const details = message.params.exceptionDetails;
    consoleErrors.push(details.exception?.description || details.text || 'exception');
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  }
});

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');

async function evaluate(expression, { awaitPromise = true } = {}) {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
    userGesture: true
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }
  return result.result.value;
}

async function waitForReady(timeout = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    // Third-party font requests can keep a page in "interactive" forever in
    // headless Chrome, so "not loading" is the useful bar, not "complete".
    const state = await evaluate('document.readyState', { awaitPromise: false });
    if (state === 'complete' || state === 'interactive') return;
    await sleep(120);
  }
  throw new Error('Page did not finish loading');
}

/** pwa.js is deferred; wait until its QA hook and footer trigger exist. */
async function waitForInstallUi(timeout = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const ready = await evaluate(
      'typeof window.__pwaInstall === "object" && !!document.querySelector("[data-pwa-install]")',
      { awaitPromise: false }
    );
    if (ready) return;
    await sleep(150);
  }
  throw new Error('Install UI never initialised');
}

async function goto(urlPath, { settle = 400 } = {}) {
  const loaded = waitForEvent(cdp, 'Page.loadEventFired', 15000).catch(() => null);
  await send('Page.navigate', { url: BASE + urlPath });
  await Promise.race([loaded, sleep(1800)]);
  await waitForReady();
  await waitForInstallUi();
  if (settle) await sleep(settle);
}

async function screenshot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync(path.join(OUT_DIR, name), Buffer.from(data, 'base64'));
}

const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';

await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 3,
  mobile: true,
  screenWidth: 390,
  screenHeight: 844
});

try {
  /* ---------------------------------------------------------------- bootstrap */

  await send('Emulation.setUserAgentOverride', { userAgent: ANDROID_UA, platform: 'Linux armv81' });
  await goto('/');

  check('pwa.js loads on the home page', await evaluate('typeof window.__pwaInstall === "object"'));
  check('platform detected as android', (await evaluate('window.__pwaInstall.platform()')) === 'android');
  check('not standalone in a browser tab', (await evaluate('window.__pwaInstall.standalone()')) === false);
  check('banner hidden before any install signal', await evaluate('document.getElementById("pwa-install-banner") === null || document.getElementById("pwa-install-banner").hidden'));

  /* ------------------------------------------------ beforeinstallprompt flow */

  await evaluate(`
    (function () {
      var event = new Event('beforeinstallprompt', { cancelable: true });
      window.__promptCalls = 0;
      event.prompt = function () { window.__promptCalls += 1; return Promise.resolve(); };
      event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });
      window.dispatchEvent(event);
      return true;
    })()
  `);

  check('beforeinstallprompt captured', await evaluate('window.__pwaInstall.canPrompt()'));
  await sleep(2800);

  check('banner appears after the install signal', await evaluate('document.querySelector(".pwa-banner").classList.contains("is-visible")'));
  check('banner copy is the dark/Android variant', (await evaluate('document.querySelector(".pwa-banner-title").textContent')).includes('Install 100ToolCrate'));
  check('banner has an accessible label', await evaluate('document.querySelector(".pwa-banner").getAttribute("aria-label") !== null'));
  await screenshot('01-install-banner-android.png');

  const bannerBox = await evaluate(`
    (function () {
      var el = document.querySelector('.pwa-banner');
      var r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: innerWidth, height: innerHeight };
    })()
  `);
  check('banner stays inside the viewport', bannerBox.left >= 0 && bannerBox.right <= bannerBox.width && bannerBox.bottom <= bannerBox.height, JSON.stringify(bannerBox));

  await evaluate('document.getElementById("pwa-install-accept").click()');
  await sleep(600);

  check('accept calls the native prompt()', (await evaluate('window.__promptCalls')) === 1);
  check('banner hides after prompting', await evaluate('!(document.querySelector(".pwa-banner").classList.contains("is-visible"))'));
  check('success toast confirms the install', /Installing 100ToolCrate/.test(await evaluate('document.body.textContent')));
  await screenshot('02-install-accepted-toast.png');

  /* ----------------------------------------------------------- dismiss flow */

  await goto('/tools');
  await evaluate(`
    (function () {
      var event = new Event('beforeinstallprompt', { cancelable: true });
      event.prompt = function () { return Promise.resolve(); };
      event.userChoice = Promise.resolve({ outcome: 'dismissed' });
      window.dispatchEvent(event);
      return true;
    })()
  `);
  await sleep(2800);
  await evaluate('document.getElementById("pwa-install-dismiss").click()');
  await sleep(500);

  check('dismiss hides the banner', await evaluate('!document.querySelector(".pwa-banner").classList.contains("is-visible")'));
  check('dismiss stores a cooldown stamp', (await evaluate('Number(localStorage.getItem("100toolcrate-pwa-dismissed-at"))')) > 0);

  await goto('/tools');
  await evaluate(`
    (function () {
      var event = new Event('beforeinstallprompt', { cancelable: true });
      event.prompt = function () { return Promise.resolve(); };
      event.userChoice = Promise.resolve({ outcome: 'dismissed' });
      window.dispatchEvent(event);
      return true;
    })()
  `);
  await sleep(2900);
  check('banner stays hidden during the 14 day cooldown', await evaluate('!(document.querySelector(".pwa-banner") && document.querySelector(".pwa-banner").classList.contains("is-visible"))'));

  /* ------------------------------------------------------- manual footer link */

  // A fresh page that never received our synthetic beforeinstallprompt. If the
  // browser itself offered one, the footer correctly hands off to the native
  // prompt instead of the instruction sheet; otherwise it shows the sheet.
  await goto('/about');
  check('footer install trigger exists on inner pages', (await evaluate('document.querySelectorAll("[data-pwa-install]").length')) === 1);
  const hadNativePrompt = await evaluate('window.__pwaInstall.canPrompt()');
  console.log(`      (native beforeinstallprompt available: ${hadNativePrompt})`);
  await evaluate('document.querySelector("[data-pwa-install]").click()');
  await sleep(600);
  const footerSheetOpen = await evaluate(
    '!!document.getElementById("pwa-install-sheet") && document.getElementById("pwa-install-sheet").classList.contains("is-open")'
  );
  check(
    'footer trigger takes the best available install route',
    hadNativePrompt ? !footerSheetOpen : footerSheetOpen,
    `nativePrompt=${hadNativePrompt} sheet=${footerSheetOpen}`
  );
  if (!footerSheetOpen) {
    await evaluate('document.querySelector("[data-pwa-install]").focus(); window.__pwaInstall.openHelp()');
    await sleep(450);
  }
  check('sheet is a labelled modal dialog', await evaluate('document.querySelector(".pwa-sheet").getAttribute("aria-modal") === "true" && document.querySelector(".pwa-sheet").getAttribute("aria-labelledby") === "pwa-sheet-title"'));
  check('sheet focuses its close button', (await evaluate('document.activeElement.className')) === 'pwa-sheet-close');
  await screenshot('03-install-sheet-desktop.png');

  const trap = await evaluate(`
    (function () {
      var sheet = document.querySelector('.pwa-sheet');
      var focusable = sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      last.focus();
      document.querySelector('.pwa-sheet-close').dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      return document.activeElement === first;
    })()
  `);
  check('sheet traps Tab inside the dialog', trap);

  await evaluate('document.querySelector(".pwa-sheet-close").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))');
  await sleep(450);
  check('Escape closes the sheet', await evaluate('!(document.getElementById("pwa-install-sheet").classList.contains("is-open"))'));
  check('focus returns to the footer trigger', await evaluate('document.activeElement.hasAttribute("data-pwa-install")'));
  check('page scrolling is restored', await evaluate('!document.documentElement.classList.contains("pwa-sheet-open")'));

  /* --------------------------------------------------------------- iOS flow */

  await evaluate('localStorage.clear()');
  await send('Emulation.setUserAgentOverride', {
    userAgent: IPHONE_UA,
    platform: 'iPhone',
    userAgentMetadata: {
      brands: [{ brand: 'Safari', version: '18' }],
      fullVersionList: [{ brand: 'Safari', version: '18.1' }],
      fullVersion: '18.1',
      platform: 'iOS',
      platformVersion: '18.1',
      architecture: '',
      model: 'iPhone',
      mobile: true
    }
  });
  await goto('/');

  check('platform detected as ios', (await evaluate('window.__pwaInstall.platform()')) === 'ios');
  await sleep(2800);
  check('iOS banner auto-shows without beforeinstallprompt', await evaluate('document.querySelector(".pwa-banner").classList.contains("is-visible")'));
  check('iOS banner offers "How to install"', (await evaluate('document.getElementById("pwa-install-accept").textContent')).includes('How to install'));
  await screenshot('04-install-banner-ios.png');

  // iOS Safari has no native install prompt, so even if Chrome's own install
  // machinery offered one the button must fall back to the instructions.
  await evaluate('window.__pwaInstall.resetPrompt()');
  await evaluate('document.getElementById("pwa-install-accept").click()');
  await sleep(500);
  check('iOS accept opens the instructions sheet', await evaluate('document.getElementById("pwa-install-sheet").classList.contains("is-open")'));
  const iosCopy = await evaluate('document.getElementById("pwa-install-sheet").textContent');
  check('iOS steps mention Share and Add to Home Screen', /Share/.test(iosCopy) && /Add to Home Screen/.test(iosCopy));
  await screenshot('05-install-sheet-ios.png');
  await evaluate('window.__pwaInstall.closeHelp()');
  await sleep(400);

  /* --------------------------------------------------- standalone suppression */

  await send('Emulation.setUserAgentOverride', { userAgent: ANDROID_UA, platform: 'Linux armv81' });

  // DevTools has no display-mode emulation, so make matchMedia report an
  // installed/standalone launch for this page load only.
  const standaloneScript = await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      (function () {
        var real = window.matchMedia.bind(window);
        window.matchMedia = function (query) {
          if (query === '(display-mode: standalone)') {
            return {
              matches: true,
              media: query,
              addEventListener: function () {},
              removeEventListener: function () {},
              addListener: function () {},
              removeListener: function () {}
            };
          }
          return real(query);
        };
      })();
    `
  });

  await goto('/');
  const standaloneState = await evaluate('({ standalone: window.__pwaInstall.standalone(), banner: !!document.querySelector(".pwa-banner") && document.querySelector(".pwa-banner").classList.contains("is-visible") })');
  check('standalone mode is detected', standaloneState.standalone === true, JSON.stringify(standaloneState));
  check('banner never shows when already installed', standaloneState.banner === false);
  check('standalone class applied for safe-area padding', await evaluate('document.documentElement.classList.contains("pwa-standalone")'));
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: standaloneScript.identifier });

  /* ----------------------------------------------------- service worker cache */

  await goto('/');
  const swState = await evaluate(`
    (async function () {
      const registration = await navigator.serviceWorker.ready;
      const keys = await caches.keys();
      const cache = await caches.open(${JSON.stringify(SW_CACHE)});
      const cached = (await cache.keys()).map((request) => new URL(request.url).pathname).sort();
      return {
        scope: registration.scope,
        active: Boolean(registration.active),
        keys,
        cached
      };
    })()
  `, { awaitPromise: true });

  check('service worker is active', swState.active === true, JSON.stringify(swState));
  check('service worker scope is the site root', swState.scope === `${BASE}/`, swState.scope);
  check('cache name is the v87 cache', swState.keys.includes(SW_CACHE), swState.keys.join(','));
  check('app shell precached', swState.cached.includes('/') && swState.cached.includes('/assets/css/style.css') && swState.cached.includes('/assets/js/pwa.js'), swState.cached.join(','));
  check('offline page precached', swState.cached.includes('/offline'));
  check('manifest precached', swState.cached.includes('/manifest.json'));

  /* -------------------------------------------------------- web app manifest */

  const manifestResult = await send('Page.getAppManifest').catch(() => null);
  const manifestUrl = manifestResult?.url || '';
  const manifestErrors = manifestResult?.errors || [];
  check('Chrome resolves the web app manifest', /manifest\.json$/.test(manifestUrl), manifestUrl);
  check('Chrome reports no manifest errors', manifestErrors.length === 0, JSON.stringify(manifestErrors.slice(0, 3)));

  const installability = await send('Page.getInstallabilityErrors').catch(() => null);
  const installErrors = (installability?.installabilityErrors || []).map((entry) => entry.errorId);
  check('no installability errors reported', installErrors.length === 0, installErrors.join(','));

  /* -------------------------------------------------------------- offline UX */

  for (const warm of ['/', '/tools', '/tools/word-counter', '/tools/pomodoro-timer']) {
    await goto(warm, { settle: 250 });
  }

  // Chrome's per-target network emulation does not reach the service worker's
  // own fetch, so take the app server down for a genuine offline test.
  await stopAppServer();
  console.log('      (app server stopped for the offline test)');

  await goto('/tools/word-counter', { settle: 300 });
  check('visited tool still opens offline', /Word Counter/.test(await evaluate('document.title')));
  check('visited tool keeps its tool container offline', await evaluate('!!document.getElementById("tool-app-container")'));
  await screenshot('06-offline-cached-tool.png');

  const offlineNav = waitForEvent(cdp, 'Page.loadEventFired', 25000).catch(() => null);
  await send('Page.navigate', { url: `${BASE}/tools/base64-encoder` });
  await offlineNav;
  await sleep(1200);
  const offlineBody = await evaluate('document.body.innerText').catch(() => '');
  check('unvisited page falls back to the offline screen', /You're offline|You are offline/i.test(offlineBody), offlineBody.slice(0, 80).replace(/\s+/g, ' '));
  check('offline screen offers a retry link', await evaluate('!!document.querySelector(\'a[href="/"]\')').catch(() => false));
  await screenshot('07-offline-fallback.png');

  if (!process.env.PWA_QA_BASE) {
    appServer = await startAppServer();
    await goto('/');
    check('site recovers when the connection returns', await evaluate('document.querySelector(".hero-title") !== null'));
  }

  /* ------------------------------------------------------------ console health */

  // Ignore noise that is either expected while offline or comes from the
  // site's third-party analytics beacon (which rejects localhost origins).
  const relevantErrors = consoleErrors.filter(
    (text) =>
      !/favicon|ERR_INTERNET_DISCONNECTED|ERR_CONNECTION_REFUSED|net::ERR_FAILED|Failed to fetch|NetworkError|cloudflareinsights|CORS policy/i.test(
        text
      )
  );
  check('no unexpected console errors', relevantErrors.length === 0, relevantErrors.slice(0, 4).join(' | '));

  console.log(`\nScreenshots written to ${path.relative(ROOT, OUT_DIR)}`);
  console.log(`${results.length - failures}/${results.length} runtime checks passed`);
} finally {
  try {
    await send('Browser.close');
  } catch (error) {
    /* target may already be gone */
  }
  cdp.close();
  try {
    chrome.child.kill();
  } catch (error) {
    /* already exited */
  }
  await stopAppServer().catch(() => {});
}

process.exit(failures ? 1 : 0);
