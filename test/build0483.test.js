// 0.4.83: sushi rice (seafood), show/hide toggle, watch caution on a peanut bag, feather-light lantern, meat thermometers.
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const C = require('../classifier.js');
const CC = require('../contentClassifier.js');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const A = { strictness: 'strict', allowProbably: true };

test('versions agree at 0.4.83', () => {
  assert.equal(JSON.parse(R('manifest.json')).version, '0.4.83');
  assert.equal(JSON.parse(R('package.json')).version, '0.4.83');
});
test('CHANGELOG records the five 0.4.83 fixes', () => {
  const log = R('CHANGELOG.md');
  assert.match(log, /## 0\.4\.83/);
  for (const s of [/sushi rice/i, /hide/i, /watch/i, /feather-light/i, /thermometer/i]) assert.match(log, s);
});

// 1. sushi rice
test('sushi-prep compounds are not seafood evidence', () => {
  const res = CC.classify({ headline: 'Which Rice Has the Least Arsenic? Brown, White & Origin', snippet: 'White basmati and sushi rice usually have the least arsenic, while brown rice has more.' }, {});
  assert.notEqual(res.verdict, 'nonvegan', JSON.stringify(res.matches));
  for (const h of ['How to Cook Sushi Rice', 'Sushi vinegar recipe', 'Sushi seasoning', 'Bamboo sushi mat', 'Sushi making kit', 'Sushi rolling mat'])
    assert.notEqual(CC.classify({ headline: h }, {}).verdict, 'nonvegan', h);
});
test('real sushi and sashimi still flag as seafood', () => {
  for (const h of ['Sushi Boat at a Thai restaurant', 'Salmon sushi rolls', 'Best sushi in town', 'Sashimi platter', 'All you can eat sushi'])
    assert.equal(CC.classify({ headline: h }, {}).verdict, 'nonvegan', h);
});

// 3. watch caution
test('the verb "watch" in a description does not trigger the watch-strap caution', () => {
  const title = 'Wildlife Elements Peanut Party Unprocessed, Raw in-Shell Peanuts Wildlife Animal Food, 25lb';
  const r = C.classify(title + '\nWatch birds and squirrels enjoy these peanuts. Great for waterfowl.', { ...A, title });
  assert.ok(!(r.caution || []).some(c => /Watch straps/.test(c)), JSON.stringify(r.caution));
  assert.ok(!C.classify('Garden hose 50ft. Watch it coil easily.', A).caution.some(c => /Watch straps/.test(c)));
});
test('product-type cautions come from the title/category, not description text', () => {
  const r = C.classify('Organic Cotton T-Shirt\nPairs well with jeans, boots and a leather coat.', { ...A, title: 'Organic Cotton T-Shirt' });
  assert.equal((r.caution || []).length, 0, JSON.stringify(r.caution));
  const cat = C.classify('Blue thing\nnothing', { ...A, title: 'Blue thing', category: 'Men\'s Shoes' });
  assert.ok(cat.caution.some(c => /Shoes/.test(c)), JSON.stringify(cat.caution));
});
test('real watches still get the watch-strap caution', () => {
  for (const t of ['Casio digital watch', 'Mens watch', 'Analog watch', 'Apple watch band', 'Wristwatch', 'Pocket watch', 'Smartwatch', 'Quartz watch for women', 'Watch strap 20mm'])
    assert.ok(C.classify(t, A).caution.some(c => /Watch straps/.test(c)), t);
});

// 4. feather-light
test('feather idioms are not feather material', () => {
  for (const t of ['ZOOOBELIVES Vintage Aluminum Camping Lantern Light - Dimmable Warm Glow Lamp. Feather-light aluminum body.',
    'Ultralight tent, featherweight design', 'Feather-weight running shoes', 'Light as a feather travel pillow', 'Feather-touch controls', 'Feather soft blanket'])
    assert.ok(!C.classify(t, A).matched.includes('down feathers'), t);
});
test('real feather and down materials still flag', () => {
  for (const t of ['Goose down jacket', 'Down comforter', 'Feather pillow', 'Feather filled pillow', 'Feather duster', 'Ostrich feathers decor', 'Real feathers', 'Feather earrings', 'Feather trim jacket', 'Chicken feather boa', 'Down jacket, feather-light warmth'])
    assert.ok(C.classify(t, A).matched.includes('down feathers'), t);
  assert.ok(C.classify('Throw pillow', { ...A, attributes: [{ label: 'Material', value: 'Feathers' }] }).matched.some(m => /feather/.test(m)));
});

// 5. meat thermometer
test('animal words naming what a tool is for are not ingredients', () => {
  for (const t of ['TempPro TempSwift 0.5s Display Time Instant Read Digital Meat Thermometer', 'ThermoMaven WiFi Wireless Meat Thermometer, 2 Probes',
    'Wireless Meat Thermometer Digital, Dual Probes with Bluetooth App', 'Meat grinder', 'Fish scaler', 'Fish spatula', 'Egg timer', 'Turkey fryer',
    'Meat slicer', 'Steak knives set', 'Burger press', 'Sausage stuffer', 'Meat thermometer with beef probe', 'Jerky slicer'])
    assert.notEqual(C.classify(t, A).verdict, 'non-vegan', t + ' ' + JSON.stringify(C.classify(t, A).matched));
});
test('real foods still flag on Amazon', () => {
  for (const t of ['Beef Jerky', 'Meat Lovers Pizza', 'Chicken Breast', 'Egg Noodles', 'Ground turkey meat', 'Canned tuna fish'])
    assert.equal(C.classify(t, A).verdict, 'non-vegan', t);
});

// 2. show/hide toggle (wiring)
test('show buttons toggle and keep the branded pill', () => {
  const w = R('web.js'), c = R('content.js'), m = R('marketplace.js');
  assert.match(w, /function toggleReveal/);
  assert.doesNotMatch(w, /unblurCard\(el\); c && c\.remove\(\)/);
  assert.doesNotMatch(w, /vl-w-revealed'\); c && c\.remove\(\)/);
  assert.match(w, /btn\.textContent = 'hide'/);
  assert.match(c, /tail\.nodeValue = ' \\u00b7 hide'/);
  assert.doesNotMatch(c, /el\.classList\.remove\('vl-dim'\); lab\.remove\(\)/);
  assert.match(m, /tail\.nodeValue = ' \\u00b7 hide'/);
  assert.doesNotMatch(m, /el\.classList\.remove\('vl-mp-dim'\); lab\.remove\(\)/);
  // reveal stat only on reveal
  assert.match(w, /if \(el\.classList\.contains\('vl-w-revealed'\)\) \{[\s\S]*?return;\s*\}\s*try \{ chrome\.runtime\.sendMessage\(\{ type: 'stat', k: 'reveal' \}\)/);
});
