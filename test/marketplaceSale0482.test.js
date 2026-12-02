// 0.4.82: a Marketplace ad, "Black Friday Sale / One Fast Cat / Ad", was dimmed as
// "Animal for sale (not adoption)". "Sale" in a retail promo is not evidence a live
// animal is being sold, and an animal word in a brand or product name is not enough.
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const { parse } = require('./helpers/minidom.js');
const M = require('../marketplace.js');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const card = s => M.cardParts(s.replace(/ \| /g, '\n'));

test('versions agree at 0.4.82', () => {
  assert.equal(JSON.parse(R('manifest.json')).version, '0.4.82');
  assert.equal(JSON.parse(R('package.json')).version, '0.4.82');
});

test('One Fast Cat Black Friday ad is not a live-animal sale', () => {
  const raw = 'Black Friday Sale\nOne Fast Cat\nAd';
  const doc = parse('<div><span>Ad</span><div><img alt="How does your cat get EXERCISE?" src="x"></div><div><span>Black Friday Sale</span></div><div><span>One Fast Cat</span></div></div>');
  const text = M.adText(doc.querySelector('div'));
  assert.match(text, /One Fast Cat/);
  assert.doesNotMatch(text, /^Ad$/m);
  assert.equal(M.animalListing(text, '', null), null, text);
  const p = card('Black Friday Sale | One Fast Cat | Ad');
  assert.equal(M.animalListing(p.title, '', p.price), null, JSON.stringify(p));
  assert.equal(M.animalListing('One Fast Cat', 'Black Friday Sale Ad', null), null);
  assert.equal(M.animalListing('One Fast Cat', 'Black Friday Sale', null), null);
});

test('other retail sale + animal-word brand or product combos stay clear', () => {
  const clear = [
    ['Fat Cat', 'Black Friday Sale Ad', null],
    ['Mad Dog', 'Cyber Monday Sale', null],
    ['Angry Bird Toys', 'Holiday Sale', 20],
    ['Blue Buffalo', 'Clearance Sale', 15],
    ['Wild Bird Feed', 'Flash Sale', 10],
    ['Dog Days Sale', '', null],
    ['Cat Tree - Sale', '', 50],
    ['Cat Exercise Wheel', 'Black Friday Sale', 199],
    ['Cat tree tower', 'Sale', 50],
    ['Large dog crate', 'Black Friday Sale', 50],
    ['Cat', 'Black Friday Sale', null],
    ['One Fast Cat', '', null],
    ['How does your cat get EXERCISE?', 'Shop Pay', null],
  ];
  for (const [t, d, c] of clear) {
    assert.equal(M.animalListing(t, d, c), null, t + ' / ' + d);
  }
});

test('genuine live-animal sales still flag', () => {
  const sale = [
    ['AKC French Bulldog puppies for sale', '', 2500],
    ['Bengal kittens $800', '', 800],
    ['Ragdoll kitten available, 8 weeks old, vaccinated', '', null],
    ['Chicks for sale', '', null],
    ['Puppies for sale', '', 100],
    ['Yorkiepoo female puppy', '', 750],
    ['Miniature bull terrier puppies', '', 2500],
    ['Great Pyrenees Puppies, only 3 left', '', 450],
    ['AKC Golden puppies, rehoming', 'breeder, deposits taken', 1500],
    ['Laying hens and roosters, farm bred', '', 25],
    ['Registered Nubian goats, two doelings', '', 300],
    ['Stud service, AKC French Bulldog', '', 200],
  ];
  for (const [t, d, c] of sale) {
    assert.equal(M.animalListing(t, d, c), 'sale', t);
  }
});

test('adoption listings are not flipped to sale by a retail promo word', () => {
  assert.equal(M.animalListing('Sweet cat needs a forever home', 'Black Friday inquiries welcome', 50), 'adoption');
  assert.equal(M.animalListing('Rescue dog for adoption', 'Adoption fee covers shots', 150), 'adoption');
  assert.equal(M.animalListing('Kittens free to a good home', '', 0), 'adoption');
});

test('CHANGELOG records the One Fast Cat retail-sale false positive in 0.4.82', () => {
  const log = R('CHANGELOG.md');
  assert.match(log, /## 0\.4\.82/);
  assert.match(log, /One Fast Cat/);
  assert.match(log, /Black Friday/i);
});
