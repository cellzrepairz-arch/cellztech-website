import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';

const src = new URL('../src/', import.meta.url);
const read = name => readFileSync(new URL(name, src), 'utf8');
const { outputText } = ts.transpileModule(read('store-map.ts'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
});
const { storeDirections, storeProfile } =
  await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

test('Google Maps opens the Cellz Repairz listing and routes to the same Suite A business', () => {
  for (const [href, action, field] of [[storeProfile, 'search', 'query'], [storeDirections, 'dir', 'destination']]) {
    const url = new URL(href);
    assert.equal(url.origin + url.pathname, 'https://www.google.com/maps/' + action + '/');
    assert.equal(url.searchParams.get('api'), '1');
    assert.equal(url.searchParams.get(field), 'Cellz Repairz, 3412 N Harlem Ave Suite A, Chicago, IL 60634');
    assert.equal(url.searchParams.get(field + '_place_id'), 'ChIJGS1P6qjLD4gRoTFIPPzkoUQ');
    assert.equal(url.searchParams.has('origin'), false);
  }
});

test('the site uses shared map links instead of address-only URLs', () => {
  for (const name of readdirSync(src).filter(name => name.endsWith('.tsx'))) {
    assert.doesNotMatch(read(name), /https?:\/\/(?:maps\.google\.com|(?:www\.)?google\.com\/maps)\//, name);
  }
});
