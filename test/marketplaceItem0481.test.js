// 0.4.81: Marketplace item detail pages (search overlay and direct load) had no Vegan Lens
// presence. The old scanItem() took the first [role=main] h1, which behind an overlay is the
// search page, not the item. The open item is now found by role/heading/URL and labelled.
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const { parse } = require('./helpers/minidom.js');
const M = require('../marketplace.js');
const C = require('../classifier.js');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const ID = '1785170862708715';
const TITLE = 'Vintage Hand-Carved Indian Rosewood 4-Panel Room Divider - Authentic Bone Inlay';
const DESC = 'Stunning room divider, fully inlaid with hundreds of genuine hand-cut natural bone pieces (NOT plastic, feels solid and cool to the touch). Each panel is accented with geometric bone inlays and floral carving.';
const LOC = { href: 'https://www.facebook.com/marketplace/item/' + ID + '/?ref=search&referral_code=null', pathname: '/marketplace/item/' + ID + '/' };

const searchCard = (id, title) => '<div><a href="/marketplace/item/' + id + '/?ref=search"><div><img alt="" src="x"></div><div><span>$500</span><span>$650</span></div><div><span>' + title + '</span></div><div><span>Poolesville, MD</span></div></a></div>';

function overlayPage(desc) {
  return parse(
    '<div role="main"><h1>Search results</h1><div class="feed">' +
      searchCard(ID, TITLE) + searchCard('222', 'Teak coffee table') +
    '</div></div>' +
    '<div role="dialog" aria-label="Marketplace listing">' +
      '<div class="left"><img alt="Room divider" src="a"><img alt="" src="b"></div>' +
      '<div class="right">' +
        '<div><h1><span dir="auto">' + TITLE + '</span></h1></div>' +
        '<div><span dir="auto">$500</span> <span dir="auto">$650</span></div>' +
        '<div><span dir="auto">Listed 7 weeks ago in Poolesville, MD</span></div>' +
        '<div><span dir="auto">Door pickup</span></div>' +
        '<div><div role="button"><span>Message</span></div><div role="button"><span>Save</span></div><div role="button"><span>Share</span></div></div>' +
        '<div><h2><span dir="auto">Details</span></h2></div>' +
        '<div><span dir="auto">Condition: Used - Good</span></div>' +
        '<div><div dir="auto">' + desc + '</div></div>' +
        '<div><h2><span dir="auto">Today\'s picks</span></h2>' + searchCard('333', 'Brass lamp') + '</div>' +
      '</div>' +
    '</div>'
  );
}

test('versions agree at 0.4.82', () => {
  assert.equal(JSON.parse(R('manifest.json')).version, '0.4.82');
  assert.equal(JSON.parse(R('package.json')).version, '0.4.82');
});

test('item URL helpers', () => {
  assert.equal(M.isItemPath(LOC.href), true);
  assert.equal(M.itemIdFromUrl(LOC.href), ID);
  assert.equal(M.isItemPath('https://www.facebook.com/marketplace/search/?query=divider'), false);
});

test('overlay: the item pane is chosen, not the search heading behind it', () => {
  const doc = overlayPage(DESC);
  const root = M.itemRoot(doc, LOC);
  assert.ok(root, 'found a root');
  const parts = M.itemParts(root, LOC);
  assert.equal(parts.title, TITLE);
  assert.notEqual(parts.title, 'Search results');
  assert.match(parts.description, /genuine hand-cut natural bone/);
  assert.match(parts.description, /Condition: Used - Good/);
  assert.doesNotMatch(parts.description, /^Message$|Door pickup$/m);
  assert.equal(parts.price, 500);
});

test('the bone room divider is not vegan from title + description', () => {
  const doc = overlayPage(DESC);
  const p = M.itemParts(M.itemRoot(doc, LOC), LOC);
  const r = C.classify(p.title + ' ' + p.description, { strictness: 'strict' });
  assert.equal(r.verdict, 'non-vegan');
  assert.ok(r.matched.includes('bone'), JSON.stringify(r.matched));
});

test('description-only evidence on a detail page still counts (truncated title)', () => {
  const doc = parse('<div role="main"><div><h1><span dir="auto">Vintage carved room divider screen</span></h1><span dir="auto">$500</span><span dir="auto">Listed 2 weeks ago</span><div dir="auto">' + DESC + '</div></div></div>');
  const loc = { href: 'https://www.facebook.com/marketplace/item/' + ID + '/', pathname: '/marketplace/item/' + ID + '/' };
  const p = M.itemParts(M.itemRoot(doc, loc), loc);
  assert.equal(p.title, 'Vintage carved room divider screen');
  const r = C.classify(p.title + ' ' + p.description, { strictness: 'strict' });
  assert.equal(r.verdict, 'non-vegan');
});

test('faux bone / bone white / resin listings are not flagged', () => {
  for (const [t, d] of [
    ['Room divider with faux bone inlay', 'Resin inlay, looks like bone.'],
    ['Bone white dresser', 'Painted bone white, solid pine.'],
  ]) assert.notEqual(C.classify(t + ' ' + d, { strictness: 'strict' }).verdict, 'non-vegan', t);
});

test('the open item self-link inside the pane is not a search card; cards behind the overlay are', () => {
  const doc = overlayPage(DESC);
  const root = M.itemRoot(doc, LOC);
  const links = doc.querySelectorAll('a[href*="/marketplace/item/"]');
  const behind = links.find(a => (a.getAttribute('href') || '').includes(ID) && !(root.contains && root.contains(a)));
  assert.ok(behind, 'search card for this item exists behind the overlay');
  assert.equal(M.isDetailSelfLink(behind, LOC, root), false);
});

test('a "See more" grow re-keys the item so the banner can update without duplicates', () => {
  const short = M.itemParts(M.itemRoot(overlayPage('Hand-carved rosewood divider... See more'), LOC), LOC);
  const full = M.itemParts(M.itemRoot(overlayPage(DESC), LOC), LOC);
  assert.notEqual(short.key, full.key);
  const again = M.itemParts(M.itemRoot(overlayPage(DESC), LOC), LOC);
  assert.equal(full.key, again.key);
});

test('no item root on a plain search page', () => {
  const doc = parse('<div role="main"><h1>Search results</h1>' + searchCard('1', 'Lamp') + searchCard('2', 'Chair') + '</div>');
  assert.equal(M.itemRoot(doc, { href: 'https://www.facebook.com/marketplace/search/?query=lamp', pathname: '/marketplace/search/' }), null);
});

test('marketplace.js wiring: label-only banner, SPA hooks, cards not wiped on overlay open/close', () => {
  const src = R('marketplace.js');
  assert.match(src, /labelOnly: true/);
  assert.match(src, /pushState/);
  assert.match(src, /popstate/);
  assert.match(src, /dataset\.vlKey === parts\.key/);
  assert.match(src, /if \(nowItem \|\| wasItem\) dropBanner\(\)/);
  assert.doesNotMatch(src, /document\.querySelector\('\[role="main"\] h1, h1'\)/);
});

test('CHANGELOG records 0.4.81 Marketplace detail pages', () => {
  const log = R('CHANGELOG.md');
  assert.match(log, /## 0\.4\.81/);
  assert.match(log, /Marketplace/);
  assert.match(log, /detail/i);
});
