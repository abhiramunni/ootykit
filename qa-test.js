/* OotyKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 30 Nov 2026):
   - Budget: fuel 510 + stay 600 + food 1600 + tolls 80 + tickets 500 = 3290 pp; group 32900.
   - Fuel (370 km round trip, petrol 113.79/L): Verna 370/16 = 23.125 L -> 2631.39 -> Rs 2,631;
     i10 370/18 = 20.5556 L -> 2339.02 -> Rs 2,339; total 4970.41 -> Rs 4,970; pp 497.04 -> Rs 497.
     Plan keeps 510 pp -> 13 pp slack.
   - Fuel at 400 km: Verna 25.00 L Rs 2,845; i10 22.22 L Rs 2,529; total Rs 5,373.
   - Route up: 6 stops, Kovoor 0 km 04:30 -> Ooty 185 km 12:00. Route down: 4 stops, Ooty 17:00 -> Kovoor 23:45.
   - Day 1: 9 items. Day 2: 9 items (incl. 17:00 LEAVE).
   - Packing: 16 items in 4 groups. Places: 8. Guides: 6. Seats: 10 (Verna driver Abhi).
   - Paid: 0 of 10 -> collected Rs 0, remaining Rs 32,900. One paid -> Rs 3,290 / Rs 29,610.
   - Countdown: DEPART = Sat 19 Dec 2026 04:30 local; days = floor((DEPART - now)/86400000).
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message)));
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.document.execCommand = () => true;
    try { window.localStorage.setItem('ootykit-seen', 'true'); } catch (e) {}
  }
});
const { window } = dom;
const { document } = window;

function runTests() {
let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' :: ' + extra : '')); }
}
function txt(sel) { const el = document.querySelector(sel); return el ? el.textContent.trim() : null; }
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return Array.from(document.querySelectorAll(sel)); }
function fire(el, type) { el.dispatchEvent(new window.Event(type, { bubbles: true })); }

/* ---- static content ---- */
t('title mentions OotyKit', document.title.includes('OotyKit'));
t('hero headline present', !!txt('.hero h1') && txt('.hero h1').includes('clouds'));
t('hero img is data URI', $('.hero img') && $('.hero img').getAttribute('src').startsWith('data:image/webp;base64,'));
t('flat-lay img is data URI', $$('img').length === 2 && $$('img')[1].getAttribute('src').startsWith('data:image/webp;base64,'));
t('no pictographic emoji in html', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html), 'emoji/dingbat found');
t('no literal undefined in rendered text', !document.body.textContent.includes('undefined'));
t('no literal NaN in rendered text', !document.body.textContent.includes('NaN'));
t('esc() regex exact once, no corrupted variant', (html.split("replace(/[&<>\"']/g").length - 1) === 1 && !html.includes("replace(/[&<>\"/g"), html.split("replace(/[&<>\"']/g").length - 1);
t('intro exists', !!$('#intro'));
t('coach exists', !!$('#coach') && !!$('#coachNext'));
t('toast exists', !!$('#toast'));
t('stat strip shows 185 km / 3290 / 5-8C', document.body.textContent.includes('185 km') && document.body.textContent.includes('3,290') && document.body.textContent.includes('5–8'));
t('forest alert present', txt('.alert h3') && txt('.alert h3').includes('5:00 PM'));

/* ---- countdown ---- */
t('countdown days matches DEPART math', (function(){
  const expected = Math.floor(Math.max(0, window.OotyKit.DEPART - Date.now()) / 86400000);
  return Number(txt('#cdD')) === expected;
})(), 'cdD=' + txt('#cdD'));
t('stat days matches countdown', txt('#statDays') === txt('#cdD'), txt('#statDays') + ' vs ' + txt('#cdD'));

/* ---- coach flow ---- */
t('coach is showing (quick intro seen)', $('#coach').classList.contains('show'));
t('coach step 1 text', txt('#coachTitle').includes('deadline'));
$('#coachNext').click();
t('coach step 2 text', txt('#coachTitle').includes('convoy'));
$('#coachNext').click();
t('coach step 3 text', txt('#coachTitle').includes('money'));
$('#coachNext').click();
t('coach hidden after last step', !$('#coach').classList.contains('show'));

/* ---- route ---- */
t('route up has 6 stops', $$('#spine .stop').length === 6, $$('#spine .stop').length);
t('route up first stop Kovoor 0 km 04:30', $$('#spine .stop')[0].textContent.includes('Kovoor') && $$('#spine .stop')[0].textContent.includes('0 km') && $$('#spine .stop')[0].textContent.includes('04:30'));
t('route up last stop Ooty 185 km 12:00', $$('#spine .stop')[5].textContent.includes('Ooty') && $$('#spine .stop')[5].textContent.includes('185 km') && $$('#spine .stop')[5].textContent.includes('12:00'));
t('stop expands on click', (function(){ $$('#spine .stop')[0].click(); return $$('#spine .stop')[0].classList.contains('open'); })());
$('#tabDown').click();
t('route down has 4 stops', $$('#spine .stop').length === 4, $$('#spine .stop').length);
t('route down last stop Kovoor 23:45', $$('#spine .stop')[3].textContent.includes('Kovoor') && $$('#spine .stop')[3].textContent.includes('23:45'));
$('#tabUp').click();
t('route back to up, 6 stops', $$('#spine .stop').length === 6);

/* ---- day plan ---- */
t('day 1 has 9 items', $$('#dayList .tli').length === 9, $$('#dayList .tli').length);
t('day 1 count 0 of 9', txt('#dayCount') === '0 of 9 done', txt('#dayCount'));
t('day 1 first item 04:30 leave Kovoor', $$('#dayList .tli')[0].textContent.includes('04:30') && $$('#dayList .tli')[0].textContent.includes('Leave Kovoor'));
t('toggle day 1 item -> 1 of 9', (function(){ $$('#dayList .tli .ck')[0].click(); return txt('#dayCount') === '1 of 9 done'; })(), txt('#dayCount'));
t('day 2 has 9 items', (function(){ $('#dayTab2').click(); return $$('#dayList .tli').length === 9; })(), $$('#dayList .tli').length);
t('day 2 has 17:00 LEAVE item', $$('#dayList .tli').some(r => r.textContent.includes('17:00') && r.textContent.includes('LEAVE')));
t('reset day 2 -> 0 of 9', (function(){ $$('#dayList .tli .ck')[0].click(); $('#resetDay').click(); return txt('#dayCount') === '0 of 9 done'; })(), txt('#dayCount'));
$('#dayTab1').click();
t('day 1 still 1 of 9 (per-day state kept)', txt('#dayCount') === '1 of 9 done', txt('#dayCount'));

/* ---- convoy seats ---- */
t('10 seat inputs', $$('input[data-car]').length === 10, $$('input[data-car]').length);
t('Verna driver is Abhi', $('input[data-car="verna"][data-seat="0"]').value === 'Abhi');
t('renaming a seat updates roster', (function(){
  const inp = $('input[data-car="verna"][data-seat="1"]');
  inp.value = 'Arun'; fire(inp, 'change');
  return $$('#roster .pay .nm').some(n => n.textContent === 'Arun');
})(), $$('#roster .pay .nm').map(n => n.textContent).join(','));

/* ---- fuel maths ---- */
t('fuel calc: Verna 23.13 L', (function(){ const f = window.OotyKit.calcFuel(); return f.vL.toFixed(2) === '23.13'; })(), window.OotyKit.calcFuel().vL);
t('fuel calc: Verna cost Rs 2,632', (function(){ return Math.round(window.OotyKit.calcFuel().vC) === 2631; })(), window.OotyKit.calcFuel().vC);
t('fuel calc: i10 20.56 L / Rs 2,339', (function(){ const f = window.OotyKit.calcFuel(); return f.iL.toFixed(2) === '20.56' && Math.round(f.iC) === 2339; })(), window.OotyKit.calcFuel().iC);
t('fuel calc: total Rs 4,971, pp Rs 497', (function(){ const f = window.OotyKit.calcFuel(); return Math.round(f.tot) === 4970 && Math.round(f.pp) === 497; })(), window.OotyKit.calcFuel().tot);
t('fuel table shows Rs 2,631 / Rs 4,970', txt('#fuelTable').includes('2,631') && txt('#fuelTable').includes('4,970'), txt('#fuelTable'));
t('fuel note shows Rs 13 slack', txt('#fuelNote').includes('13'), txt('#fuelNote'));
t('fuel at 400 km -> total Rs 5,373', (function(){
  const km = $('#fuelKm'); km.value = '400'; fire(km, 'input');
  const ok = Math.round(window.OotyKit.calcFuel().tot) === 5373;
  km.value = '370'; fire(km, 'input');
  return ok && Math.round(window.OotyKit.calcFuel().tot) === 4970;
})(), window.OotyKit.calcFuel().tot);

/* ---- money ---- */
t('pp total Rs 3,290', txt('#ppTotal') === '₹3,290', txt('#ppTotal'));
t('group total Rs 32,900', txt('#grpTotal') === '₹32,900', txt('#grpTotal'));
t('roster has 10 people', $$('#roster .pay').length === 10, $$('#roster .pay').length);
t('collected Rs 0 / remaining Rs 32,900', txt('#collected') === '₹0' && txt('#remaining') === '₹32,900', txt('#collected') + ' / ' + txt('#remaining'));
t('mark one paid -> collected Rs 3,290', (function(){ $$('#roster [data-pay]')[0].click(); return txt('#collected') === '₹3,290' && txt('#remaining') === '₹29,610'; })(), txt('#collected') + ' / ' + txt('#remaining'));
t('edit food 1600->1700 -> pp Rs 3,390', (function(){
  const inp = $('input[data-cat="food"]'); inp.value = '1700'; fire(inp, 'input');
  const ok = txt('#ppTotal') === '₹3,390' && txt('#grpTotal') === '₹33,900';
  inp.value = '1600'; fire(inp, 'input');
  return ok && txt('#ppTotal') === '₹3,290';
})(), txt('#ppTotal'));

/* ---- packing ---- */
t('packing has 16 items', $$('#packGrid .pitem').length === 16, $$('#packGrid .pitem').length);
t('packing has 4 groups', $$('#packGrid .pgroup').length === 4, $$('#packGrid .pgroup').length);
t('pack count 0 of 16', txt('#packCount') === '0 of 16 packed', txt('#packCount'));
t('tick one pack item -> 1 of 16', (function(){ $$('#packGrid .pitem')[0].click(); return txt('#packCount') === '1 of 16 packed'; })(), txt('#packCount'));
t('add custom pack item -> 17', (function(){
  $('#customPack').value = 'Sunscreen'; $('#addPack').click();
  return $$('#packGrid .pitem').length === 17 && txt('#packCount') === '1 of 17 packed';
})(), $$('#packGrid .pitem').length);
t('delete custom pack item -> 16', (function(){
  const del = document.querySelector('[data-delpack]'); del.click();
  return $$('#packGrid .pitem').length === 16;
})(), $$('#packGrid .pitem').length);

/* ---- places ---- */
t('8 place cards', $$('#placeGrid .place').length === 8, $$('#placeGrid .place').length);
t('places include Doddabetta 2,637 m + toy train note', document.body.textContent.includes('2,637 m') && document.body.textContent.includes('19 Nov 2026'));
t('add place to Day 1 -> day list grows to 10', (function(){
  document.querySelector('[data-place="pl1"][data-day="1"]').click();
  return $$('#dayList .tli').length === 10;
})(), $$('#dayList .tli').length);
t('added place button disabled, says In Day 1', (function(){
  const b = document.querySelector('[data-place="pl1"][data-day="1"]');
  return b.disabled && b.textContent.includes('In Day 1');
})());
t('remove added place -> day list back to 9', (function(){
  const del = $$('#dayList .tli .del')[0]; del.click();
  return $$('#dayList .tli').length === 9;
})(), $$('#dayList .tli').length);

/* ---- guides ---- */
t('6 guides', $$('#guideList .guide').length === 6, $$('#guideList .guide').length);
t('guide opens', (function(){ const g = $$('#guideList .guide')[0]; g.open = true; return g.open && g.textContent.includes('9 PM'); })());

/* ---- copy summary does not throw ---- */
t('copy summary click does not throw', (function(){ try { $('#copySum').click(); return true; } catch (e) { return false; } })());

/* ---- summary text sanity ---- */
t('summary mentions LEAVE 17:00 + Rs 3,290', (function(){
  const s = window.OotyKit.summaryText();
  return s.includes('17:00') && s.includes('3,290') && s.includes('Verna');
})(), window.OotyKit.summaryText().slice(0, 120));

/* ---- reset roster (last: destructive) ---- */
t('reset roster clears Arun + payments', (function(){
  $('#removeSamples').click();
  return $('input[data-car="verna"][data-seat="1"]').value === '' && txt('#collected') === '₹0';
})(), txt('#collected'));

console.log('\nOotyKit QA: ' + pass + ' passed, ' + fail + ' failed');
if (errors.length) { console.log('UNCAUGHT JS ERRORS (' + errors.length + '):'); errors.forEach(e => console.log('  ' + e)); }
else { console.log('Zero uncaught JS errors.'); }
process.exit(fail || errors.length ? 1 : 0);
}
setTimeout(runTests, 2500);
