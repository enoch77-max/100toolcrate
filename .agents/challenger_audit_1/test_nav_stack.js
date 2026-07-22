import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Navigation Stack Implementation under test (extracted directly from assets/js/main.js)
class NavStackSimulator {
  constructor(origin = 'https://100toolcrate.com') {
    this.origin = origin;
    this.sessionStorage = new Map();
  }

  reset() {
    this.sessionStorage.clear();
  }

  getStack() {
    const stored = this.sessionStorage.get('site_nav_stack');
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch (_e) {
      return [];
    }
  }

  simulatePageLoad(currentFullUrl, referrerUrl = '', pageTitle = 'Test Page') {
    const urlObj = new URL(currentFullUrl, this.origin);
    const rawPath = urlObj.pathname;
    const currentPath = (rawPath.length > 1 && rawPath.endsWith('/')) ? rawPath.slice(0, -1) : rawPath;
    const fullUrl = urlObj.pathname + urlObj.search;

    const isTopHub = (
      currentPath === '/' || currentPath === '/index.html' || currentPath === '' ||
      currentPath === '/tools.html' || currentPath === '/tools' ||
      currentPath === '/blog' || currentPath === '/blog/' || currentPath === '/blog/index.html' ||
      currentPath === '/about' || currentPath === '/about.html' ||
      currentPath === '/contact' || currentPath === '/contact.html' ||
      currentPath === '/privacy-policy' || currentPath === '/terms' || currentPath === '/disclaimer'
    );

    if (isTopHub) {
      this.sessionStorage.set('site_nav_stack', JSON.stringify([{ url: '/', title: 'Home' }]));
      return {
        isTopHub: true,
        backBtnVisible: false,
        backBtnTarget: null,
        stack: [{ url: '/', title: 'Home' }]
      };
    }

    let stack = this.getStack();
    let refFullUrl = '';
    try {
      if (referrerUrl) {
        const refUrl = new URL(referrerUrl, this.origin);
        if (refUrl.origin === this.origin) {
          refFullUrl = refUrl.pathname + refUrl.search;
        }
      }
    } catch (_e) {}

    const topIndex = stack.length - 1;

    if (topIndex >= 0 && stack[topIndex].url === fullUrl) {
      // Page refresh: keep stack intact
    } else {
      const existingIndex = stack.findIndex(item => item.url === fullUrl);
      if (existingIndex !== -1) {
        // Truncate stack to existing index to eliminate circular loop traps
        stack = stack.slice(0, existingIndex + 1);
      } else {
        // Forward navigation
        if (refFullUrl && refFullUrl !== fullUrl) {
          const refPath = refFullUrl.split('?')[0].replace(/\/$/, '') || '/';
          let refTitle = 'Home';
          if (refPath === '/tools.html' || refPath === '/tools' || refPath === '/') {
            refTitle = 'Home';
          } else if (refPath.startsWith('/tools/')) {
            const slug = refPath.replace('/tools/', '').replace('.html', '');
            refTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
          } else if (refPath.startsWith('/blog/')) {
            refTitle = 'Blog';
          }

          if (stack.length === 0 || stack[stack.length - 1].url !== refFullUrl) {
            const refIndex = stack.findIndex(item => item.url === refFullUrl);
            if (refIndex !== -1) {
              stack = stack.slice(0, refIndex + 1);
            } else {
              stack.push({ url: refFullUrl, title: refTitle });
            }
          }
        }

        // Default parent fallback if stack is empty
        if (stack.length === 0) {
          if (currentPath.startsWith('/blog/')) {
            stack.push({ url: '/blog/index.html', title: 'Blog' });
          } else {
            stack.push({ url: '/', title: 'Home' });
          }
        }

        // Add current page to stack
        stack.push({ url: fullUrl, title: pageTitle });
      }
    }

    this.sessionStorage.set('site_nav_stack', JSON.stringify(stack));

    const backBtnVisible = stack.length >= 2;
    const backBtnTarget = backBtnVisible ? stack[stack.length - 2] : null;

    return {
      isTopHub: false,
      backBtnVisible,
      backBtnTarget,
      stack
    };
  }
}

// Test suite for Navigation Stack deduplication, truncation, and loop prevention
describe('site_nav_stack Logic & Loop Trap Verification', () => {
  const sim = new NavStackSimulator();

  it('1. Reset stack when navigating to top hub page (e.g. Home / or /tools.html)', () => {
    sim.reset();
    const res = sim.simulatePageLoad('/');
    assert.strictEqual(res.isTopHub, true);
    assert.strictEqual(res.backBtnVisible, false);
    assert.deepStrictEqual(res.stack, [{ url: '/', title: 'Home' }]);
  });

  it('2. Forward navigation A -> B -> C retains linear history', () => {
    sim.reset();
    sim.simulatePageLoad('/');
    
    const pageA = sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/', 'Tool A');
    assert.strictEqual(pageA.backBtnVisible, true);
    assert.strictEqual(pageA.backBtnTarget.url, '/');
    assert.strictEqual(pageA.stack.length, 2);

    const pageB = sim.simulatePageLoad('/tools/tool-b.html', 'https://100toolcrate.com/tools/tool-a.html', 'Tool B');
    assert.strictEqual(pageB.backBtnTarget.url, '/tools/tool-a.html');
    assert.strictEqual(pageB.stack.length, 3);

    const pageC = sim.simulatePageLoad('/tools/tool-c.html', 'https://100toolcrate.com/tools/tool-b.html', 'Tool C');
    assert.strictEqual(pageC.backBtnTarget.url, '/tools/tool-b.html');
    assert.strictEqual(pageC.stack.length, 4);
    assert.deepStrictEqual(pageC.stack.map(s => s.url), ['/', '/tools/tool-a.html', '/tools/tool-b.html', '/tools/tool-c.html']);
  });

  it('3. Cyclic navigation A -> B -> C -> A truncates stack to eliminate circular loop', () => {
    sim.reset();
    sim.simulatePageLoad('/');
    sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/', 'Tool A');
    sim.simulatePageLoad('/tools/tool-b.html', 'https://100toolcrate.com/tools/tool-a.html', 'Tool B');
    sim.simulatePageLoad('/tools/tool-c.html', 'https://100toolcrate.com/tools/tool-b.html', 'Tool C');

    // Now navigate back to Tool A from Tool C (suggestive link / cyclic transition)
    const pageA_again = sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/tools/tool-c.html', 'Tool A');
    
    // Stack should be truncated to index of Tool A (index 1), length = 2, containing only [Home, Tool A]
    assert.strictEqual(pageA_again.stack.length, 2);
    assert.deepStrictEqual(pageA_again.stack.map(s => s.url), ['/', '/tools/tool-a.html']);
    assert.strictEqual(pageA_again.backBtnTarget.url, '/');
  });

  it('4. Repeated clicking of Back button unwinds stack deterministically without loops', () => {
    sim.reset();
    sim.simulatePageLoad('/');
    sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/', 'Tool A');
    sim.simulatePageLoad('/tools/tool-b.html', 'https://100toolcrate.com/tools/tool-a.html', 'Tool B');
    sim.simulatePageLoad('/tools/tool-c.html', 'https://100toolcrate.com/tools/tool-b.html', 'Tool C');

    // At Tool C, stack is [Home, A, B, C]. Target is B.
    // User clicks Back to B:
    const step1 = sim.simulatePageLoad('/tools/tool-b.html', 'https://100toolcrate.com/tools/tool-c.html', 'Tool B');
    assert.deepStrictEqual(step1.stack.map(s => s.url), ['/', '/tools/tool-a.html', '/tools/tool-b.html']);
    assert.strictEqual(step1.backBtnTarget.url, '/tools/tool-a.html');

    // User clicks Back to A:
    const step2 = sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/tools/tool-b.html', 'Tool A');
    assert.deepStrictEqual(step2.stack.map(s => s.url), ['/', '/tools/tool-a.html']);
    assert.strictEqual(step2.backBtnTarget.url, '/');

    // User clicks Back to Home:
    const step3 = sim.simulatePageLoad('/', 'https://100toolcrate.com/tools/tool-a.html', 'Home');
    assert.strictEqual(step3.isTopHub, true);
    assert.strictEqual(step3.backBtnVisible, false);
    assert.deepStrictEqual(step3.stack.map(s => s.url), ['/']);
  });

  it('5. Direct landing on a tool page with empty stack defaults gracefully to Home parent', () => {
    sim.reset();
    const res = sim.simulatePageLoad('/tools/json-formatter.html', '', 'JSON Formatter');
    assert.strictEqual(res.stack.length, 2);
    assert.deepStrictEqual(res.stack.map(s => s.url), ['/', '/tools/json-formatter.html']);
    assert.strictEqual(res.backBtnTarget.url, '/');
  });

  it('6. Refreshing a page keeps the stack intact without duplicate entries', () => {
    sim.reset();
    sim.simulatePageLoad('/');
    sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/', 'Tool A');
    
    // Page refresh
    const refresh = sim.simulatePageLoad('/tools/tool-a.html', 'https://100toolcrate.com/tools/tool-a.html', 'Tool A');
    assert.strictEqual(refresh.stack.length, 2);
    assert.deepStrictEqual(refresh.stack.map(s => s.url), ['/', '/tools/tool-a.html']);
  });
});
