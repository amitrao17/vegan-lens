// Vegan Lens on Facebook Marketplace: materials badges (Vegan / Not vegan / Caution) and live-animal sales.
// Adoption listings (adopt, rescue, rehome with a small fee, free to a good home) are left alone; animals sold for profit are dimmed.
// Only the item text is read; seller names and locations are ignored and no people marks run here.
(function (root) {
  'use strict';
  const ANIMAL = /\b(?:pupp(?:y|ies)|pups?|kittens?|kitties|dogs?|cats?|chicks?|chickens?|hens?|pullets?|roosters?|ducks?|ducklings?|geese|goslings?|turkeys?|quail|goats?|kids? goats?|sheep|lambs?|ewes?|rams?|pigs?|piglets?|hogs?|boars?|sows?|cows?|calf|calves|heifers?|steers?|bulls?|cattle|horses?|ponies|pony|mares?|fill(?:y|ies)|colts?|geldings?|donkeys?|alpacas?|llamas?|rabbits?|bunn(?:y|ies)|parrots?|parakeets?|budgies?|cockatiels?|lovebirds?|finches|canar(?:y|ies)|snakes?|ball pythons?|boas?|bearded dragons?|geckos?|lizards?|tortoises?|turtles?|hamsters?|gerbils?|guinea pigs?|ferrets?|chinchillas?|rats?|mice|koi|goldfish|bettas?|cichlids?|tarantulas?|hatching eggs|fertile eggs)\b/i;
  const BREED = /\b(?:yorkie|yorkiepoo|\w*doodle|\w*poo|shih tzu|maltese|pomeranian|chihuahua|dachshund|beagle|corgi|husky|huskies|malamute|labrador|lab pupp|retriever|golden(?:s)? pupp|german she(?:p|pp)h?(?:e|a)rd|great pyrenees|pyrenees|terriers?|bulldogs?|frenchies?|pit ?bulls?|rottweiler|doberman|boxer pupp|cane corso|mastiff|aussie|australian shepherd|border collie|collie|cavalier|havanese|bichon|schnauzer|ragdoll|maine coon|sphynx|bengal kitten|jack russell?|nubian|nigerian dwarf|boer|angus|holstein|silkie|orpington|leghorn|rhode island red|brahma|quarter horse|thoroughbred|mini(?:ature)? horse)\b/i;
  // Supplies, toys and lookalikes are not animals.
  const NOT_ANIMAL = /\b(?:toys?|plush|stuffed|puzzles?|puzzel|stukjes|stukken|\d+ (?:pieces?|pcs)|figurines?|statues?|ornaments?|prints?|posters?|paintings?|books?|costumes?|crates?|kennels?|cages?|coops?|hutch(?:es)?|tanks?|aquariums?|terrariums?|beds?|collars?|leash(?:es)?|harness(?:es)?|food|feed|feeders?|waterers?|bowls?|carriers?|strollers?|gates?|fences?|doors?|incubators?|brooders?|heat lamps?|saddles?|bridles?|trailers?|tack|clippers?|grooming|litter|scratch(?:er|ing)|trees?|shel(?:f|ves)|perch(?:es)?|condos?|hammocks?|furniture|cat walls?|wall[- ]mounted|climbers?|treats?|toys?|towers?|ramps?|playpens?|pens?|blankets?|clothes|sweaters?|shirts?|mugs?|decals?|stickers?|signs?|lamps?|mats?|pillows?|rugs?|cart|jack|bed liner|mouse pad|mice pad|computer mouse|gaming mouse|wireless mouse|hot ?wheels|exercise(?:r| wheels?)?|(?:cat|dog|hamster|pet) wheels?|tunnels?|catios?|dodge ram|ram (?:1500|2500|3500|truck)|mustang|jaguar|bronco|beetle|hornet|cobra|impala|charger|challenger|scrubs?)\b/i;
  const ADOPT = /\b(?:adopt(?:ion|ing|able)?|rescue[ds]?|rehom(?:e|es|ed|ing)|free to (?:a )?(?:good|loving|forever) home|forever home|need(?:s)? (?:a )?(?:new )?home|surrender(?:ed)?|shelter|foster(?:ing)?)\b/i;
  const SALE = /\b(?:for sale|breeder|breeding|bred|akc|ckc|registered|champion (?:lines?|bloodlines?)|stud|deposits?|reserve (?:yours|now)|litter|ready (?:for|to go)|available now|left!?)\b/i;
  const price = s => { const m = String(s || '').match(/(?:^|\|)\s*(free|\$\s?[\d,]+(?:\.\d+)?)/i); if (!m) return null; return /free/i.test(m[1]) ? 0 : +m[1].replace(/[$,\s]/g, ''); };
  // Positive live-animal signals. A bare animal noun next to any other noun ("cat wheel", "rooster statue") is not one.
  const LIVE = /\b(?:kittens?|kitties|pupp(?:y|ies)|pups|piglets?|chicks|ducklings?|goslings?|foals?|calves|lambs|kids? goats?|goat kids|bunnies|purebred|pure ?bred|mixed breed|akc|ckc|tica|\d+\s*(?:wks?|weeks?|mos?|months?|years?|yrs?)(?:\s*old)?|males?|females?|m\/f|pairs?|vaccinated|vaccines?|shots|de-?wormed|vet checked|health (?:guarantee|certificate)|ready (?:to go|for (?:their |a )?(?:new |forever )?homes?)|go home|rehoming fee|for sale|breeders?|breeding|litter of|hatching eggs|fertile eggs|laying hens|layers|roosters|pullets|livestock|head of cattle|cattle|bred|registered|deposits?|reserve (?:yours|now)|(?:only )?\d+ left|left!)\b/i;
  // Promotional / retail "Sale" copy is not evidence that a live animal is being sold.
  // 0.4.82: "Black Friday Sale", "Dog Days Sale", "on sale", "40% off" and similar store events.
  const RETAIL_SALE = /\b(?:black friday|cyber monday|cyber week|prime days?|holiday|christmas|xmas|hanukkah|thanksgiving|friendsgiving|clearance|flash|warehouse|blowout|door[- ]?busters?|garage|yard|estate|moving|retirement|anniversary|birthday|inventory|end[- ]of[- ](?:season|year)|(?:spring|summer|fall|autumn|winter|midsummer|dog days)(?:\s+\d{4})?|memorial day|labor day|presidents?['\u2019]? day|july 4th|fourth of july|new years?(?:['\u2019]?s)?|valentines?['\u2019]?(?:s)?(?: day)?|back[- ]to[- ]school|friends(?:\s+&\s+|\s+and\s+)family|members?|vip|sitewide?|storewide?|online|in[- ]store|mid[- ]?year|weekend|annual|seasonal|mega|super|huge|big|giant|total|everything)\s+sales?\b|\b(?:\d+\s*%\s+off|on sale|sale prices?|sale events?)\b/gi;
  function stripRetailSale(s) { return String(s || '').replace(RETAIL_SALE, ' _ '); }
  // Returns 'adoption' | 'sale' | null (not a live-animal listing). A bare animal-only title ("Cat", $50) stays neutral (null).
  // 0.4.82: a retail "Sale" promo plus an animal word in a brand or product name is not a live-animal listing.
  function animalListing(title, desc, cost) {
    const t = String(title || ''), all = stripRetailSale(t + ' ' + String(desc || ''));
    if (!(ANIMAL.test(t) || BREED.test(t))) return null;
    if (NOT_ANIMAL.test(t)) return null; // supplies in the title; do not use the description (a puppy ad may mention food or a crate)
    const adopt = ADOPT.test(all), sale = SALE.test(all);
    if (cost === 0 && !sale) return 'adoption';
    if (adopt && !/\bbreeder|akc|ckc|stud\b/i.test(all) && (cost == null || cost <= 300)) return 'adoption';
    return BREED.test(t) || LIVE.test(all) ? 'sale' : null;
  }
  // Card innerText is "Just listed | $130 | $180 | Title | City, ST": the title is the first line that isn't a price or tag, and the last line (location) is dropped.
  function cardParts(text) {
    const lines = String(text || '').split(/\n| \| /).map(s => s.trim()).filter(Boolean);
    const body = lines.filter(l => !/^(?:just listed|partner listing|sponsored|free|\$[\d,.]+|price dropped|pending|sold)$/i.test(l));
    return { title: body.length > 1 ? body.slice(0, -1).join(' ') : (body[0] || ''), price: price(lines.join(' | ')) };
  }
  // 0.4.48: sponsored tiles in the browse grid link off-site (not /marketplace/item/) and end with an 'Ad' line.
  // Their text = visible lines (minus the Ad label) + image alt / aria-label (incl. "text that says '...'") + link labels.
  const AD_LINE = /^[\s\u200b]*(?:ad|sponsored)[\s\u200b]*$/i;
  const UI_LABEL = /^(?:open menu|shop now|see details|learn more|download|sign up|play|pause|resume reel|left arrow|right arrow|loading.*|more|close|video player|play video|change position|enter fullscreen|exit fullscreen|change volume|mute|unmute|settings|[0-9:]+ \/ [0-9:]+)$/i;
  const altSays = t => { const m = String(t || '').match(/text that says ['"\u201c\u2018](.+?)['"\u201d\u2019]?\s*$/i); return m ? m[1].trim() : ''; };
  const isItemLink = a => /\/marketplace\/item\//.test(a.getAttribute('href') || '');
  function adTiles(root) {
    const out = new Set();
    for (const l of root.querySelectorAll('span, div')) {
      if (l.querySelector('span, div') || !AD_LINE.test(l.textContent || '')) continue;
      let el = l.parentElement;
      for (let i = 0; el && i < 12; i++, el = el.parentElement) {
        if (el.tagName === 'BODY' || el.getAttribute('role') === 'main') { el = null; break; }
        const links = [...el.querySelectorAll('a[href]')];
        if (links.some(isItemLink)) { el = null; break; } // climbed into the grid
        if (links.length && el.querySelector('img, [role=img]')) break;
      }
      if (el) out.add(el);
    }
    return [...out];
  }
  function adText(el) {
    const lines = String(el.innerText != null ? el.innerText : el.textContent || '').split('\n').map(x => x.trim()).filter(x => x && !AD_LINE.test(x) && !UI_LABEL.test(x));
    const extra = [];
    for (const n of el.querySelectorAll('img, [role=img], a[aria-label], [aria-label]')) for (const v of [n.getAttribute('alt'), n.getAttribute('aria-label')]) {
      const t = String(v || '').trim(); if (!t || UI_LABEL.test(t)) continue;
      const q = altSays(t); extra.push(q || t.replace(/^may be an image of\s*/i, ''));
    }
    return [...new Set([...lines, ...extra])].join(' . ').slice(0, 900);
  }
  const DAIRY = /^(?:cheese|milk|butter|cream|yogurt|dairy|whey|casein|ghee|mozzarella|cheddar|parmesan)$/i;
  const dairyFreeOnly = (text, matched) => /\b(?:(?:100%\s+)?dairy[- ]free|non[- ]dairy|(?:zero|no|without|w\/o)\s+dairy|made from (?:cashews?|almonds?|oats?|nuts?|soy|coconuts?|peas?))\b/i.test(text) && matched.length && matched.every(m => DAIRY.test(m));

  // 0.4.81: Marketplace item detail pages (full-page and the search overlay).
  // Facebook uses obfuscated classes; identify the pane by role/heading/URL, not class names.
  const ITEM_PATH = /\/marketplace\/item\/(\d+)/;
  const ITEM_HEADING_SKIP = /^(?:marketplace|details|description|condition|today['\u2019]?s picks?|related listings?|similar items?|more from this seller|people also viewed|filters?|search results|inbox|you might like|home|inbox|notifications?|menu)$/i;
  const ITEM_CHROME = /^(?:message|save|share|see more|see less|send seller a message|door pickup|public meetup|local pickup|sold|pending|shop now|following|follow|add to cart|buy now)$/i;
  const cleanLine = s => String(s || '').replace(/\s+/g, ' ').trim();
  function isItemPath(url) { return ITEM_PATH.test(String(url || '')); }
  function itemIdFromUrl(url) { const m = String(url || '').match(ITEM_PATH); return m ? m[1] : ''; }
  function itemHeading(root) {
    if (!root || !root.querySelectorAll) return null;
    let best = null, bestW = 0;
    const nodes = root.querySelectorAll('h1, h2, h3, [role=heading], [aria-level="1"]');
    for (const n of nodes) {
      const t = cleanLine(n.innerText != null ? n.innerText : n.textContent);
      if (!t || t.length < 8 || t.length > 300 || ITEM_HEADING_SKIP.test(t)) continue;
      const w = t.length + ((n.tagName === 'H1' || n.getAttribute('aria-level') === '1' || n.getAttribute('role') === 'heading') ? 40 : 0);
      if (w > bestW) { best = n; bestW = w; }
    }
    return best;
  }
  function looksLikeItemPane(el) {
    if (!el || !el.querySelector) return false;
    const h = itemHeading(el);
    if (!h) return false;
    const t = cleanLine(el.innerText != null ? el.innerText : el.textContent);
    if (t.length > 20000) return false; // a whole search feed, not one item
    return /\$\s?[\d,]/.test(t) || /\blisted\b/i.test(t) || /\bcondition\s*:/i.test(t);
  }
  function paneFromHeading(h, id) {
    if (!h) return null;
    const card = h.closest && h.closest('a[href*="/marketplace/item/"]');
    if (card) {
      const href = card.getAttribute('href') || '';
      if (!id || !href.includes('/marketplace/item/' + id)) return null;
    }
    let p = h.parentElement, best = null;
    for (let i = 0; p && i < 10; i++, p = p.parentElement) {
      const t = cleanLine(p.innerText != null ? p.innerText : p.textContent);
      if (/\$\s?[\d,]/.test(t) && t.length < 8000) best = p;
      if (p.getAttribute && (p.getAttribute('role') === 'dialog' || p.getAttribute('role') === 'alertdialog' || p.getAttribute('aria-modal') === 'true' || p.getAttribute('role') === 'main')) {
        if (best) break;
      }
    }
    return best || h.parentElement || h;
  }
  function itemRoot(doc, loc) {
    if (!doc || !doc.querySelectorAll) return null;
    const href = (loc && (loc.href || loc.pathname)) || '';
    const id = itemIdFromUrl(href);
    const dialogs = [...doc.querySelectorAll('[role=dialog], [role=alertdialog], [aria-modal=true]')];
    const panes = dialogs.filter(looksLikeItemPane);
    if (id) {
      const hit = panes.find(d => {
        const a = d.querySelector && d.querySelector('a[href*="/marketplace/item/' + id + '"]');
        return a || (itemHeading(d) && true);
      });
      if (hit) return paneFromHeading(itemHeading(hit), id) || hit;
      if (panes[0]) return paneFromHeading(itemHeading(panes[0]), id) || panes[0];
    } else if (panes[0]) return paneFromHeading(itemHeading(panes[0]), id) || panes[0];
    if (!isItemPath(href) && !panes.length) return null;
    const main = (doc.querySelector && doc.querySelector('[role=main]')) || doc.body;
    return paneFromHeading(itemHeading(main), id);
  }
  function mergeTexts(chunks) {
    const uniq = [...new Set(chunks.map(cleanLine).filter(Boolean))].sort((a, b) => b.length - a.length);
    const out = [];
    for (const t of uniq) { if (!out.some(x => x.includes(t))) out.push(t); }
    return out.join('\n');
  }
  function itemParts(root, loc) {
    const h = itemHeading(root);
    const title = h ? cleanLine(h.innerText != null ? h.innerText : h.textContent) : '';
    const chunks = [];
    if (!root || !root.querySelectorAll) return { title, description: '', price: null, heading: h, root: root, key: title };
    for (const n of root.querySelectorAll('span[dir=auto], div[dir=auto], p, li, dd')) {
      if (h && ((h === n) || (h.contains && h.contains(n)))) continue;
      if (n.querySelector && n.querySelector('span[dir=auto], div[dir=auto], p, li, dd')) continue; // prefer leaves
      const t = cleanLine(n.innerText != null ? n.innerText : n.textContent);
      if (!t || t === title || ITEM_CHROME.test(t) || ITEM_HEADING_SKIP.test(t) || /^\$\s?[\d,]+/.test(t)) continue;
      if (t.length > 40 || /^condition\s*:/i.test(t) || /\bdetails\b/i.test(t)) chunks.push(t);
    }
    const description = mergeTexts(chunks).slice(0, 4000);
    const top = cleanLine(root.innerText != null ? root.innerText : root.textContent).split('\n').map(cleanLine).filter(Boolean).slice(0, 12).join(' | ');
    const pm = top.match(/\$\s?([\d,]+(?:\.\d+)?)/); const free = /(?:^|\|)\s*free\s*(?:\||$)/i.test(top);
    return { title, description, price: pm ? +pm[1].replace(/,/g, '') : (free ? 0 : null), heading: h, root: root, key: title + '\n' + description };
  }
  function isDetailSelfLink(a, loc, root) {
    const id = itemIdFromUrl((loc && (loc.href || loc.pathname)) || '');
    if (!id || !a || !a.getAttribute) return false;
    const href = a.getAttribute('href') || '';
    if (!href.includes('/marketplace/item/' + id)) return false;
    if (!root) return false;
    return !!(root.contains && root.contains(a));
  }

  const api = { animalListing, cardParts, price, adTiles, adText, dairyFreeOnly, isItemPath, itemIdFromUrl, itemHeading, itemRoot, itemParts, isDetailSelfLink, looksLikeItemPane, stripRetailSale };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.VeganMarketplace = api;
  if (typeof document === 'undefined' || !root.chrome || !chrome.storage) return;
  if (root.VeganLensBrand && VeganLensBrand.alive && !VeganLensBrand.alive()) return; // 0.4.78: orphaned script after reload

  const C = root.VeganClassifier;
  const DEFAULTS = { enabled: true, mode: 'dim', strictness: 'strict', marketplace: true, whitelist: [], whitelistDisabled: [], pageBlock: [], siteBlock: [] };
  let S = { ...DEFAULTS };
  let counts = { vegan: 0, nonvegan: 0, unknown: 0, context: 0, ads: 0, scanned: 0, caution: 0 }, sendT = null;
  try { chrome.runtime.onMessage.addListener(m => { if (m && m.type === 'recount') send(); }); } catch (e) {} // 0.4.59
  const send = () => { try { chrome.runtime.sendMessage({ type: 'counts', source: 'marketplace', counts }); } catch (e) {} };
  const count = k => { counts[k]++; clearTimeout(sendT); sendT = setTimeout(send, 300); };
  const on = () => S.enabled && S.marketplace && (!root.VeganLensBrand || !VeganLensBrand.alive || VeganLensBrand.alive());
  function pill(el, cls, text, title) { const b = document.createElement('span'); b.className = 'vl-mp-pill ' + cls; b.textContent = text; if (title) b.title = title; (typeof VeganLensBrand !== 'undefined' ? VeganLensBrand.mark : typeof require === 'function' ? require('./brand.js').mark : (e => e))(b, { compact: true }); el.appendChild(b); return b; }
  function dim(el, why) {
    el.classList.add('vl-mp-dim');
    const lab = pill(el, 'vl-mp-why', why, 'Click to show anyway');
    const tail = document.createTextNode(' \u00b7 show'); lab.appendChild(tail); lab._vlTail = tail;
    // 0.4.83: show/hide toggle; the pill stays so the listing can be hidden again.
    lab.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (el.classList.contains('vl-mp-revealed')) { el.classList.remove('vl-mp-revealed'); el.classList.add('vl-mp-dim'); tail.nodeValue = ' \u00b7 show'; lab.title = 'Click to show anyway'; return; }
      try { chrome.runtime.sendMessage({ type: 'stat', k: 'reveal' }); } catch (x) {}
      el.classList.remove('vl-mp-dim'); el.classList.add('vl-mp-revealed'); tail.nodeValue = ' \u00b7 hide'; lab.title = 'Click to hide again';
    }, true);
  }
  function judge(el, title, desc, cost, opts) {
    opts = opts || {};
    if (!opts.silent) counts.scanned++;
    const a = animalListing(title, desc, cost);
    if (a === 'adoption') { pill(el, 'vl-mp-adopt', '🐾 Adoption', 'Vegan Lens: adoption or rehoming listing'); return; }
    if (a === 'sale') { el.dataset.vlWhy = 'animal for sale'; if (!opts.silent) count('nonvegan'); if (opts.labelOnly) pill(el, 'vl-mp-non', 'Animal for sale (not adoption)'); else dim(el, 'Animal for sale (not adoption)'); return; }
    const r = C.classify(title + ' ' + (desc || ''), S);
    if (r.verdict === 'vegan' || r.verdict === 'non-vegan') el.dataset.vlWhy = r.verdict === 'vegan' ? 'Vegan' : 'contains ' + r.matched.join(', ');
    if (r.verdict === 'vegan') { if (!opts.silent) count('vegan'); pill(el, 'vl-mp-vegan', '🌱 Vegan', 'Signals: ' + r.positives.join(', ')); }
    else if (r.verdict === 'non-vegan') { if (!opts.silent) count('nonvegan'); if (opts.labelOnly || S.mode === 'badge') pill(el, 'vl-mp-non', 'Not vegan: ' + r.matched.join(', ')); else dim(el, 'Not vegan: ' + r.matched.join(', ')); }
    else if (r.caution && r.caution.length) { if (!opts.silent) { count('unknown'); counts.caution++; } pill(el, 'vl-mp-caution', '⚠ Caution: may contain animal products', r.caution.join(' ')); }
  }
  function scanCards() {
    const detail = isItemPath(location.href) ? itemRoot(document, location) : null;
    for (const a of document.querySelectorAll('a[href*="/marketplace/item/"]:not([data-vl-mp])')) {
      if (a.closest && a.closest('#vl-mp-banner, [data-vl-mp-item]')) continue;
      if (isDetailSelfLink(a, location, detail)) continue; // 0.4.81: the open item is not a search card
      const t = (a.innerText || '').trim(); if (!t) continue;
      a.dataset.vlMp = '1'; if (getComputedStyle(a).position === 'static') a.style.position = 'relative';
      const p = cardParts(t); if (p.title) judge(a, p.title, '', p.price); imageStats(a, !!a.dataset.vlWhy || !!a.querySelector('.vl-mp-pill'));
    }
  }
  function scanAds() {
    for (const el of adTiles(document)) {
      if (el.dataset.vlMp) continue;
      const text = adText(el); if (text.length < 6) continue;
      el.dataset.vlMp = 'ad'; el.dataset.vlAd = '1'; if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const r = C.classify(text, S), dfo = r.verdict === 'non-vegan' && dairyFreeOnly(text, r.matched);
      if (root.VeganAdUnits) { const st = root.VeganAdUnits.adImageStats(el); try { chrome.runtime.sendMessage({ type: 'stat', k: 'adImg', images: st.images, textless: st.textless, undecided: !dfo && r.verdict !== 'vegan' && r.verdict !== 'non-vegan' }); } catch (e) {} } // 0.4.49 opt-in aggregate, once per tile (data-vl-mp)
      imageStats(el, dfo || r.verdict === 'vegan' || r.verdict === 'non-vegan');
      if (dfo) continue;
      counts.ads++; judge(el, text, '', null);
    }
  }
  // 0.4.49: opt-in aggregate image stats for grid tiles and sponsored tiles (dedupe data-vl-img-stat), booleans/counts only
  function imageStats(el, decided) {
    const A = root.VeganAdUnits; if (!A) return; let n = 0, cl = 0, clu = 0; const text = el.innerText || '';
    for (const img of el.querySelectorAll('img:not([data-vl-img-stat]), [role=img]:not([data-vl-img-stat])')) {
      if (!A.imgMeaningful(img)) continue; img.dataset.vlImgStat = '1'; n++;
      if (A.imageContextless(img, text)) { cl++; if (!decided) clu++; }
    }
    if (n) try { chrome.runtime.sendMessage({ type: 'stat', k: 'img', n, contextless: cl, undecided: clu }); } catch (e) {}
  }
  function dropBanner() { const b = document.getElementById('vl-mp-banner'); b && b.remove(); }
  function scanItem() {
    // 0.4.81: classify the open item (overlay dialog or a direct /item/ load) from its own
    // title + description. Never use the search-page [role=main] heading behind an overlay,
    // and never dim the whole detail pane — a labelled banner sits under the title.
    const viewing = isItemPath(location.href) || !!itemRoot(document, location);
    if (!viewing) { dropBanner(); return; }
    const root = itemRoot(document, location);
    if (!root) return;
    const parts = itemParts(root, location);
    if (!parts.title) return;
    const existing = (root.querySelector && root.querySelector('#vl-mp-banner')) || document.getElementById('vl-mp-banner');
    if (existing && existing.dataset.vlKey === parts.key) return;
    if (existing) existing.remove();
    const box = document.createElement('div'); box.id = 'vl-mp-banner'; box.dataset.vlKey = parts.key; box.dataset.vlMpItem = '1';
    judge(box, parts.title, parts.description, parts.price, { labelOnly: true, silent: !!existing });
    if (!box.firstChild) return;
    const h = parts.heading;
    if (h && h.insertAdjacentElement) h.insertAdjacentElement('afterend', box);
    else if (h && h.parentElement && h.parentElement.insertBefore) h.parentElement.insertBefore(box, h.nextSibling || null);
    else if (root.insertBefore) root.insertBefore(box, root.firstChild || null);
  }
  function clearAll() {
    document.querySelectorAll('.vl-mp-pill').forEach(n => n.remove()); document.querySelectorAll('.vl-mp-dim, .vl-mp-revealed').forEach(n => n.classList.remove('vl-mp-dim', 'vl-mp-revealed'));
    document.querySelectorAll('[data-vl-mp]').forEach(n => delete n.dataset.vlMp); dropBanner();
    counts = { vegan: 0, nonvegan: 0, unknown: 0, context: 0, ads: 0, scanned: 0, caution: 0 }; send();
  }
  let t = null, lastUrl = location.href;
  const onMp = () => /^\/marketplace(?:\/|$)/.test(location.pathname); // 0.4.48: also injected on facebook.com (SPA navigation into Marketplace)
  const run = () => {
    if (!on() || !onMp()) return;
    if (location.href !== lastUrl) {
      const wasItem = isItemPath(lastUrl), nowItem = isItemPath(location.href);
      lastUrl = location.href;
      // Opening or closing an item overlay must not wipe search cards behind it.
      if (nowItem || wasItem) dropBanner();
      else clearAll();
    }
    scanCards(); scanAds(); scanItem();
  };
  const scheduleRun = (ms) => { clearTimeout(t); t = setTimeout(run, ms == null ? 500 : ms); };
  chrome.storage.sync.get(DEFAULTS, s => { S = s; run(); new MutationObserver(() => { scheduleRun(500); }).observe(document.body, { childList: true, subtree: true }); });
  // 0.4.81: URL can change via pushState without a mutation we would otherwise wait 500ms for.
  if (!root.__vlMpNavHook) {
    root.__vlMpNavHook = true;
    const hook = fn => { const orig = history[fn]; if (typeof orig !== 'function') return; history[fn] = function () { const r = orig.apply(this, arguments); try { scheduleRun(50); } catch (e) {} return r; }; };
    try { hook('pushState'); hook('replaceState'); window.addEventListener('popstate', () => scheduleRun(50)); } catch (e) {}
  }
  chrome.storage.onChanged.addListener((ch, area) => { if (area !== 'sync') return; for (const k in ch) S[k] = ch[k].newValue; clearAll(); run(); });
  // 0.4.55: re-run on rule-list changes (editor apply/reset, signed update), debounced.
  let rulesTimer = null;
  if (window.VeganRules && window.VeganRules.onChange) window.VeganRules.onChange(() => { clearTimeout(rulesTimer); rulesTimer = setTimeout(() => { clearAll(); run(); }, 250); });
})(typeof window !== 'undefined' ? window : globalThis);
