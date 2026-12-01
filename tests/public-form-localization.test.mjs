import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Exercise the frontend helpers without a browser, network, or live customer records.
async function loadTypeScript(path) {
  const url = new URL(path, import.meta.url);
  const source = readFileSync(url, 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } });
  const resolved = outputText.replace(/from (['"])(\.\.?\/[^'"]+)\1/g, (_, quote, specifier) => `from ${JSON.stringify(new URL(specifier, url).href)}`);
  return import(`data:text/javascript;base64,${Buffer.from(resolved).toString('base64')}`);
}

const [booking, modern, welcome, sim, helpers, catalog] = await Promise.all([
  loadTypeScript('../src/booking-copy.ts'), loadTypeScript('../src/booking-modern-copy.ts'),
  loadTypeScript('../src/welcome-copy.ts'), loadTypeScript('../src/sim-copy.ts'),
  loadTypeScript('../src/public-form-helpers.ts'), loadTypeScript('../src/deviceCatalog.ts'),
]);
const coupon = JSON.parse(readFileSync(new URL('../shared/coupon-copy.json', import.meta.url), 'utf8'));
const languages = ['en', 'pl', 'es', 'uk'];

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, shape(value[key])]));
  assert.equal(typeof value, 'string');
  assert(value.trim(), 'translation must not be blank');
  return 'string';
}

for (const [name, copy] of Object.entries({ booking: booking.bookText, bookingDetails: booking.bookingEnhancementCopy, bookingFeedback: modern.bookingModernCopy, welcome: welcome.welcomeCopy, sim: sim.simRequestCopy, coupon })) {
  for (const lang of languages) test(`${name}: ${lang} supplies every message and option`, () => assert.deepEqual(shape(copy[lang]), shape(copy.en)));
}

const validContact = { name: 'Олена García', phone: '+1 (773) 555-0123', email: 'customer@example.com' };
test('contact validation accepts localized names and valid trimmed contact details', () => {
  assert.deepEqual(helpers.contactFieldErrors({ ...validContact, name: ` ${validContact.name} `, email: ' customer@example.com ' }), { name: '', phone: '', email: '' });
});
test('contact validation rejects whitespace names, malformed phones and invalid email before sending', () => {
  assert.deepEqual(helpers.contactFieldErrors({ name: '   ', phone: 'abc7735550123', email: 'invalid@' }), { name: 'nameError', phone: 'phoneError', email: 'emailError' });
});
test('validation keys can be rendered again in a new language without changing user input', () => {
  const fields = Object.freeze({ name: '', phone: '12', email: 'wrong' });
  const errors = helpers.contactFieldErrors(fields);
  for (const key of Object.values(errors)) {
    const messages = languages.map(lang => welcome.welcomeCopy[lang][key]);
    assert.equal(new Set(messages).size, 4);
    for (const lang of languages) assert(modern.bookingModernCopy[lang][key]);
  }
  assert.equal(fields.email, 'wrong');
});

for (const prefix of ['DEC10', 'NOV10', 'BTS10']) test(`booking restores a valid ${prefix} coupon`, () => {
  const code = `${prefix}-ABCDEF123456`;
  assert.equal(helpers.savedRepairCoupon(() => code), code);
});
test('invalid stored coupon does not mask a valid legacy coupon', () => {
  assert.equal(helpers.savedRepairCoupon(key => key === 'cellztech-sep26-coupon-code' ? 'BTS10-ABCDEF123456' : 'untrusted'), 'BTS10-ABCDEF123456');
  assert.equal(helpers.savedRepairCoupon(() => '<script>'), '');
});

const prefill = search => helpers.initialBookingSelection(new URLSearchParams(search), catalog.deviceCatalog, booking.repairIssues);
test('iPad repair links open the requested series without inventing a selected model', () => {
  assert.deepEqual(prefill('brand=Apple&series=iPad'), { device: 'Apple', series: 'iPad', model: '', issue: '' });
});
test('a recognized model determines its series even if the supplied series conflicts', () => {
  assert.deepEqual(prefill('brand=Apple&series=iPhone&model=iPad+Air&issue=Battery+replacement'), { device: 'Apple', series: 'iPad', model: 'iPad Air', issue: 'Battery replacement' });
});
test('unrecognized query values cannot prefill invalid device details', () => {
  assert.deepEqual(prefill('brand=Unknown&series=Injected&model=Unknown&issue=Unknown'), { device: 'Apple', series: 'iPhone', model: '', issue: '' });
  const mismatched = prefill('brand=Samsung&series=iPad&model=iPad+Air');
  assert.equal(mismatched.device, 'Samsung');
  assert.equal(mismatched.series, 'S Series');
  assert.equal(mismatched.model, '');
});

const genericLabels = [...new Set(catalog.deviceCatalog.flatMap(brand => [brand.brand, ...brand.series.flatMap(series => [series.name, ...series.models])]).filter(label => /Other|Not listed|not sure|Device not listed| Series$/.test(label)))];
for (const lang of ['pl', 'es', 'uk']) test(`${lang}: every generic catalog label is translated without renaming products`, () => {
  for (const label of genericLabels) {
    const display = booking.displayBookingDevice(label, lang);
    assert.notEqual(display, label, label);
    assert(!/\bOther\b|\bnot sure\b|\bNot listed\b|\bSeries\b/.test(display), display);
  }
  for (const name of ['iPhone 17 Pro Max', 'Galaxy S25', 'G Stylus 5G (XT2517 / 2025)', 'Pixel 10']) assert.equal(booking.displayBookingDevice(name, lang), name);
});

test('translated visit windows retain the requested Chicago wall time', () => {
  assert.equal(booking.displayBookingWindow('18:30', 'en'), '6:30 PM – 7:00 PM');
  for (const lang of ['pl', 'uk']) assert.equal(booking.displayBookingWindow('18:30', lang), '18:30 – 19:00');
  assert.match(booking.displayBookingWindow('18:30', 'es'), /6:30.*7:00/);
  assert(!/\bPM\b/.test(booking.displayBookingWindow('18:30', 'es')));
  for (const invalid of ['', '25:00', '11:60', 'tomorrow']) assert.equal(booking.displayBookingWindow(invalid, 'pl'), '');
});

const request = Object.freeze({ device: 'Other / not sure', series: 'Not listed', model: 'Device not listed', issue: 'Battery replacement', ...validContact, requestedDate: '2026-12-02', requestedTime: '18:30', notes: 'Touch still works.' });
for (const lang of languages) test(`${lang}: fallback SMS contains localized details without altering the API request`, () => {
  const before = JSON.stringify(request);
  const locale = { en: 'en-US', pl: 'pl-PL', es: 'es-US', uk: 'uk-UA' }[lang];
  const dateLabel = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date('2026-12-02T00:00:00Z'));
  const body = booking.bookingSmsBody(request, lang, dateLabel);
  const dateLine = body.split('\n').find(line => line.startsWith(`${booking.bookText[lang].date}:`));
  assert(dateLine.includes(dateLabel));
  assert(!dateLine.endsWith('..'), 'Intl date abbreviations must not add a duplicate period');
  assert(body.includes(booking.displayBookingDevice(request.model, lang)));
  assert(body.includes(booking.issueTranslations[request.issue][lang]));
  assert(body.includes(booking.displayBookingWindow(request.requestedTime, lang)));
  for (const value of [request.name, request.email, request.phone, request.notes]) assert(body.includes(value));
  if (lang !== 'en') assert(!/Hi CellzTech|Device not listed|Battery replacement|Preferred visit/.test(body));
  assert.equal(JSON.stringify(request), before);
});

test('coupon-only status messages do not describe an optional marketing subscription', () => {
  assert(!/subscription|signup/i.test(coupon.en.pendingTitle));
  assert(!/suscrip/i.test(coupon.es.pendingTitle + coupon.es.error));
  assert(!/підпис/i.test(coupon.uk.pendingTitle + coupon.uk.error));
});
test('every language limits the existing-coupon reassurance to an unused coupon', () => {
  for (const [lang, qualifier] of Object.entries({ en: /unused/i, pl: /niewykorzystany/i, es: /no se haya usado/i, uk: /невикористаний/i })) assert.match(coupon[lang].duplicate, qualifier);
});
