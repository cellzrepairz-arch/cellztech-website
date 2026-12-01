// Browser-state unit tests only. No browser, network, or persistent storage access.
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/site-language.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
});
const { isSiteLanguage, localizedPath, getInitialLanguage, rememberLanguage } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
afterEach(() => {
  for (const [key, descriptor] of [['window', originalWindow], ['document', originalDocument]]) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  }
});

function browser(path = '/', storedLanguage = null) {
  const location = new URL(path, 'https://www.cellztech.com');
  const data = new Map(storedLanguage === null ? [] : [['cellztech-language', storedLanguage]]);
  const reads = [], writes = [], replacements = [];
  const state = { scroll: { top: 240 }, request: 'repair-preview' };
  const window = {
    location,
    localStorage: {
      getItem(key) { reads.push(key); return data.get(key) ?? null; },
      setItem(key, value) { writes.push([key, value]); data.set(key, value); }
    },
    history: {
      state,
      replaceState(nextState, title, nextPath) {
        replacements.push({ state: nextState, title, path: nextPath });
        this.state = nextState;
        location.href = new URL(nextPath, location).href;
      }
    }
  };
  const document = { documentElement: { lang: 'en' } };
  Object.defineProperty(globalThis, 'window', { configurable: true, writable: true, value: window });
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: document });
  return { window, document, data, reads, writes, replacements, state };
}

function blockStorage(window, kind) {
  if (kind === 'property') {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new Error('Storage access is blocked'); }
    });
  } else {
    window.localStorage = {
      getItem() { throw new Error('Storage reads are blocked'); },
      setItem() { throw new Error('Storage writes are blocked'); }
    };
  }
}

test('only the four supported language codes are accepted', () => {
  for (const lang of ['en', 'pl', 'es', 'uk']) assert.equal(isSiteLanguage(lang), true);
  for (const value of ['fr', 'ru', 'ua', 'EN', 'pl-PL', '', null, undefined, 1, {}]) {
    assert.equal(isSiteLanguage(value), false);
  }
});

for (const lang of ['en', 'pl', 'es', 'uk']) {
  test(`URL language ${lang} takes precedence over a saved preference`, () => {
    const b = browser(`/ultra-mobile?offer=holiday&lang=${lang}#family`, lang === 'en' ? 'pl' : 'en');
    assert.equal(getInitialLanguage(), lang);
    assert.deepEqual(b.reads, [], 'A valid URL language does not need storage');
  });
}

for (const query of ['', '?lang=fr', '?lang=UK', '?lang=', '?lang=%3Cscript%3E']) {
  test(`missing or unsupported URL language falls back to storage: ${query || '(none)'}`, () => {
    const b = browser(`/book-repair${query}`, 'uk');
    assert.equal(getInitialLanguage(), 'uk');
    assert.deepEqual(b.reads, ['cellztech-language']);
  });
}

test('missing or unsupported saved language safely defaults to English', () => {
  for (const stored of [null, '', 'ru', 'ua', 'EN']) {
    browser('/?lang=invalid', stored);
    assert.equal(getInitialLanguage(), 'en');
  }
});

test('server rendering has a safe English default', () => {
  delete globalThis.window;
  assert.equal(getInitialLanguage(), 'en');
});

for (const kind of ['property', 'methods']) {
  test(`blocked storage ${kind} does not break initial language selection`, () => {
    const b = browser('/?lang=invalid');
    blockStorage(b.window, kind);
    assert.equal(getInitialLanguage(), 'en');
    b.window.location.search = '?lang=es';
    assert.equal(getInitialLanguage(), 'es');
  });
}

test('internal links carry the selected language and retain query values and anchors', () => {
  const path = localizedPath('/ultra-sim?offer=holiday&planId=8gb&source=december-2026#contact', 'pl');
  assert.equal(path, '/ultra-sim?offer=holiday&planId=8gb&source=december-2026&lang=pl#contact');
  assert.equal(localizedPath('/', 'uk'), '/?lang=uk');
  assert.equal(localizedPath('/repairs#services', 'es'), '/repairs?lang=es#services');
});

test('language replacement preserves encoded and repeated non-language query values', () => {
  const path = localizedPath('/book-repair?model=iPhone%2016%20Pro&tag=a&tag=b&note=A%26B&lang=en#details', 'uk');
  const url = new URL(path, 'https://www.cellztech.com');
  assert.equal(url.pathname, '/book-repair');
  assert.equal(url.searchParams.get('model'), 'iPhone 16 Pro');
  assert.deepEqual(url.searchParams.getAll('tag'), ['a', 'b']);
  assert.equal(url.searchParams.get('note'), 'A&B');
  assert.deepEqual(url.searchParams.getAll('lang'), ['uk']);
  assert.equal(url.hash, '#details');
});

test('an existing language parameter is replaced rather than duplicated', () => {
  assert.equal(localizedPath('/ultra-mobile?lang=pl&offer=holiday#monthly', 'es'), '/ultra-mobile?lang=es&offer=holiday#monthly');
  const url = new URL(localizedPath('/?lang=en&lang=pl', 'uk'), 'https://www.cellztech.com');
  assert.deepEqual(url.searchParams.getAll('lang'), ['uk']);
});

for (const path of [
  'https://www.ultramobile.com/?lang=en#plans',
  'https://www.cellztech.com/repairs',
  'http://example.com/offer',
  'tel:7734137489',
  'mailto:shop@example.com?subject=Repair',
  'sms:7734137489?body=Hello',
  '#holiday',
  '//www.ultramobile.com/plans',
  'repairs',
  ''
]) {
  test(`non-root-relative destination is left untouched: ${path || '(empty)'}`, () => {
    assert.equal(localizedPath(path, 'pl'), path);
  });
}

test('remembering a language updates storage, the document, and the current URL without losing history state', () => {
  const b = browser('/ultra-sim?offer=holiday&planId=8gb#contact', 'en');
  rememberLanguage('pl');
  assert.deepEqual(b.writes, [['cellztech-language', 'pl']]);
  assert.equal(b.data.get('cellztech-language'), 'pl');
  assert.equal(b.document.documentElement.lang, 'pl');
  assert.equal(b.window.location.pathname, '/ultra-sim');
  assert.equal(b.window.location.search, '?offer=holiday&planId=8gb&lang=pl');
  assert.equal(b.window.location.hash, '#contact');
  assert.equal(b.replacements.length, 1);
  assert.strictEqual(b.replacements[0].state, b.state);
  assert.equal(b.replacements[0].title, '');
});

for (const kind of ['property', 'methods']) {
  test(`remembering a language still updates URL and document with blocked storage ${kind}`, () => {
    const b = browser('/book-repair?source=repairs-page&lang=en#request');
    blockStorage(b.window, kind);
    assert.doesNotThrow(() => rememberLanguage('uk'));
    assert.equal(b.document.documentElement.lang, 'uk');
    assert.equal(b.window.location.search, '?source=repairs-page&lang=uk');
    assert.equal(b.window.location.hash, '#request');
    assert.equal(b.replacements.length, 1);
    assert.strictEqual(b.replacements[0].state, b.state);
    assert.equal(getInitialLanguage(), 'uk', 'The updated URL remains authoritative without storage');
  });
}

test('an already selected URL language does not cause an unnecessary history replacement', () => {
  const b = browser('/ultra-mobile?offer=holiday&lang=es#family', 'pl');
  rememberLanguage('es');
  assert.equal(b.replacements.length, 0);
  assert.equal(b.document.documentElement.lang, 'es');
  assert.equal(b.data.get('cellztech-language'), 'es');
});

test('repeated preference updates only replace history when the URL language changes', () => {
  const b = browser('/repairs#services');
  rememberLanguage('pl');
  rememberLanguage('pl');
  rememberLanguage('uk');
  rememberLanguage('uk');
  assert.deepEqual(b.replacements.map(call => call.path), [
    '/repairs?lang=pl#services',
    '/repairs?lang=uk#services'
  ]);
  assert.equal(b.document.documentElement.lang, 'uk');
});
