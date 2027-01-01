/* Haadi Coffee House */
(function () {
  'use strict';
  var D = document, R = D.documentElement, $ = function (i) { return D.getElementById(i) }, $$ = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)) };
  var calm = R.classList.contains('calm'), KN = false;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v }, mix = function (a, b, t) { return a + (b - a) * t };
  var ss = function (a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
  var kd = function (n) { return String(n).replace(/\d/g, function (d) { return '೦೧೨೩೪೫೬೭೮೯'[d] }) };
  var rs = function (n) { return '₹' + (KN ? kd(n) : n) };
  var make = function (t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
  var say = function (en, kn) { return KN ? kn : en };

  /* ---------- the clock in Basavanagudi, and what it means for the kitchen ---------- */
  var look = null; // minutes, when a visitor asks for another time of day
  function now() {
    var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value });
    var t = { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m: +p.hour * 60 + +p.minute };
    if (look != null) { t.m = look; if (t.d === 1) t.d = 2 } return t;
  }
  function clock(m) { var h = Math.floor(m / 60) % 24, k = m % 60, x = h % 12 || 12, z = k ? ':' + ('0' + k).slice(-2) : ''; return KN ? part(h) + ' ' + kd(x + z) : x + z + (h < 12 ? ' am' : ' pm') }
  function part(h) { return h < 4 ? 'ರಾತ್ರಿ' : h < 12 ? 'ಬೆಳಿಗ್ಗೆ' : h < 16 ? 'ಮಧ್ಯಾಹ್ನ' : h < 19 ? 'ಸಂಜೆ' : 'ರಾತ್ರಿ' }
  var hoursOf = function (d) { return d === 1 ? null : d === 0 || d === 6 ? [360, 1320] : [390, 1290] };
  var isOpen = function (t) { var h = hoursOf(t.d); return !!h && t.m >= h[0] && t.m < h[1] };

  /* id, Kannada, English, price, hot?, serving windows, note, Kannada note, days */
  var MENU = [
    ['ಕಾಫಿ', 'Coffee', [
      ['coffee', 'ಫಿಲ್ಟರ್ ಕಾಫಿ', 'Filter coffee', 45, 1, 0, 'Pulled until it froths, in a tumbler and davara.', 'ಎತ್ತಿ ಎರೆದು, ಲೋಟ ಡಬರಿಯಲ್ಲಿ.'],
      ['bytwo', 'ಬೈ-ಟು ಕಾಫಿ', 'By-two coffee', 50, 1, 0, 'One coffee, two tumblers, one long conversation.', 'ಒಂದು ಕಾಫಿ, ಎರಡು ಲೋಟ, ಉದ್ದ ಮಾತು.'],
      ['badam', 'ಬಾದಾಮಿ ಹಾಲು', 'Badam milk', 60, 1, 0, 'Warm, with saffron and pistachio.', 'ಬಿಸಿ ಬಿಸಿ, ಕೇಸರಿ ಪಿಸ್ತಾ ಹಾಕಿ.'],
      ['majjige', 'ಮಸಾಲೆ ಮಜ್ಜಿಗೆ', 'Spiced buttermilk', 30, 0, [[660, 1080]], 'Ginger, curry leaf and green chilli, for hot afternoons.', 'ಶುಂಠಿ, ಕರಿಬೇವು, ಹಸಿ ಮೆಣಸು.']]],
    ['ತಿಂಡಿ', 'Tiffin', [
      ['dose', 'ಮಸಾಲೆ ದೋಸೆ', 'Masala dose', 95, 1, [[390, 690], [960, 1260]], 'Crisp outside, soft inside, potato palya in the middle.', 'ಹೊರಗೆ ಗರಿಗರಿ, ಒಳಗೆ ಮೆತ್ತಗೆ, ನಡುವೆ ಆಲೂಗಡ್ಡೆ ಪಲ್ಯ.'],
      ['idli', 'ಇಡ್ಲಿ ವಡೆ', 'Idli vade', 70, 1, [[390, 660]], 'Two idlis, one vade. Dipped or separate, you decide.', 'ಎರಡು ಇಡ್ಲಿ, ಒಂದು ವಡೆ. ಡಿಪ್ ಬೇಕಾ, ಬೇರೆ ಬೇಕಾ?'],
      ['rave', 'ರವೆ ಇಡ್ಲಿ', 'Rave idli', 65, 1, [[450, 690]], 'Semolina idli with cashew, and saagu on the side.', 'ಗೋಡಂಬಿ ಹಾಕಿದ ರವೆ ಇಡ್ಲಿ, ಜೊತೆಗೆ ಸಾಗು.'],
      ['bath', 'ಚೌ ಚೌ ಬಾತ್', 'Chow chow bath', 75, 1, [[390, 660]], 'Khara bath and kesari bath on one plate.', 'ಖಾರಾ ಬಾತ್, ಕೇಸರಿ ಬಾತ್ ಒಂದೇ ತಟ್ಟೆಯಲ್ಲಿ.'],
      ['akki', 'ಅಕ್ಕಿ ರೊಟ್ಟಿ', 'Akki rotti', 80, 1, [[480, 690], [1140, 1260]], 'Rice flour, dill and onion, patted out by hand.', 'ಅಕ್ಕಿ ಹಿಟ್ಟು, ಸಬ್ಬಸಿಗೆ, ಈರುಳ್ಳಿ. ಕೈಯಲ್ಲೇ ತಟ್ಟಿದ್ದು.']]],
    ['ಸಂಜೆ', 'Evening', [
      ['paddu', 'ಪಡ್ಡು', 'Paddu', 75, 1, [[960, 1230]], 'Eight to a plate, with coconut chutney.', 'ಒಂದು ಪ್ಲೇಟಿಗೆ ಎಂಟು, ಕಾಯಿ ಚಟ್ನಿ ಜೊತೆ.'],
      ['maddur', 'ಮದ್ದೂರು ವಡೆ', 'Maddur vade', 45, 1, [[930, 1230]], 'Onion, curry leaf and a proper crunch.', 'ಈರುಳ್ಳಿ, ಕರಿಬೇವು, ಗರಿಗರಿ.'],
      ['bajji', 'ಮೆಣಸಿನಕಾಯಿ ಬಜ್ಜಿ', 'Chilli bajji', 50, 1, [[960, 1200]], 'Best when it rains.', 'ಮಳೆ ಬಂದರೆ ಇನ್ನೂ ರುಚಿ.']]],
    ['ಸಿಹಿ', 'Sweets', [
      ['mysorepak', 'ಮೈಸೂರು ಪಾಕ್', 'Mysore pak', 40, 0, 0, 'Ghee, gram flour, sugar. It should crumble.', 'ತುಪ್ಪ, ಕಡಲೆ ಹಿಟ್ಟು, ಸಕ್ಕರೆ. ಬಾಯಲ್ಲಿ ಕರಗಬೇಕು.'],
      ['holige', 'ಹೋಳಿಗೆ', 'Holige', 50, 0, [[660, 1200]], 'Jaggery and dal inside, warm ghee on top.', 'ಒಳಗೆ ಬೆಲ್ಲ ಬೇಳೆ, ಮೇಲೆ ತುಪ್ಪ.'],
      ['laddu', 'ಲಾಡು', 'Laddu', 35, 0, 0, 'One in the mouth, one in the pocket.', 'ಬಾಯಿಗೊಂದು, ಜೇಬಿಗೊಂದು.'],
      ['chiroti', 'ಚಿರೋಟಿ', 'Chiroti', 70, 0, [[660, 1200]], 'Flaky layers, powdered sugar and badam milk to pour.', 'ಪದರ ಪದರ, ಸಕ್ಕರೆ ಪುಡಿ, ಮೇಲೆ ಬಾದಾಮಿ ಹಾಲು.', '60']]]
  ];
  var ITEM = {}; MENU.forEach(function (c, ci) { c[2].forEach(function (x) { ITEM[x[0]] = { id: x[0], kn: x[1], en: x[2], rs: x[3], hot: x[4], win: x[5], note: x[6], knote: x[7], days: x[8], cat: ci } }) });

  /* what the board says about one dish right now */
  function state(x, t) {
    var h = hoursOf(t.d);
    if (!h) return ['off', say('Closed today', 'ಇವತ್ತು ರಜೆ')];
    if (x.days && x.days.indexOf(t.d) < 0) return ['off', say('Sat and Sun only', 'ಶನಿ, ಭಾನು ಮಾತ್ರ')];
    var W = x.win || [h], i, w; if (t.m >= h[1]) return ['off', say('Over for today', 'ಇವತ್ತಿಗೆ ಮುಗಿಯಿತು')];
    for (i = 0; i < W.length; i++) {
      w = W[i]; var a = Math.max(w[0], h[0]);
      if (t.m < a) return ['off', say('From ' + clock(a), clock(a) + ' ರಿಂದ')];
      if (t.m < w[1]) {
        if (x.win && w[1] - t.m <= 35) return ['last', say('Last few plates', 'ಕೊನೆಯ ಕೆಲವು ಪ್ಲೇಟ್')];
        if (x.id === 'coffee') { var o = (t.m - h[0]) % 60; return ['hot', o < 3 ? say('Fresh decoction now', 'ಈಗಷ್ಟೇ ಇಳಿದ ಡಿಕಾಕ್ಷನ್') : say('Decoction ' + o + ' min old', 'ಡಿಕಾಕ್ಷನ್ ಇಳಿದು ' + kd(o) + ' ನಿಮಿಷ')] }
        return x.hot ? ['hot', say('Hot now', 'ಈಗ ಬಿಸಿ ಬಿಸಿ')] : ['', say('Ready', 'ಸಿದ್ಧವಿದೆ')];
      }
    }
    return ['off', say('Over for today', 'ಇವತ್ತಿಗೆ ಮುಗಿಯಿತು')];
  }

  /* ---------- the strip under the first picture ---------- */
  function strip() {
    var keep = look; look = null; var t = now(), on = [], h = hoursOf(t.d);
    Object.keys(ITEM).forEach(function (k) { var s = state(ITEM[k], t)[0]; if (s === 'hot' || s === 'last') on.push(ITEM[k]) });
    on.sort(function (a, b) { return (b.win ? 1 : 0) - (a.win ? 1 : 0) }); on = on.slice(0, 4);
    $('clock').textContent = say(clock(t.m) + ' in Basavanagudi', 'ಬಸವನಗುಡಿಯಲ್ಲಿ ಈಗ ' + clock(t.m));
    var line; if (isOpen(t)) line = say('Hot now: ', 'ಈಗ ಬಿಸಿ ಬಿಸಿ: ') + on.slice(0, 3).map(function (x) { return KN ? x.kn : x.en }).join(', ');
    else { var nd = (t.d + 1) % 7, first = h && t.m < h[0] ? h[0] : (hoursOf(nd) || hoursOf(2))[0], mon = h && t.m >= h[1] && nd === 1; line = h && t.m < h[0] ? say('We open at ' + clock(first), clock(first) + ' ಕ್ಕೆ ಬಾಗಿಲು ತೆರೆಯುತ್ತದೆ') : mon ? say('Closed on Monday. See you Tuesday, 6:30 am', 'ಸೋಮವಾರ ರಜೆ. ಮಂಗಳವಾರ ಬೆಳಿಗ್ಗೆ ೬:೩೦ ಕ್ಕೆ ಬನ್ನಿ') : say('The next coffee is at ' + clock(first) + ' tomorrow', 'ನಾಳೆ ' + clock(first) + ' ಕ್ಕೆ ಮೊದಲ ಕಾಫಿ') }
    $('hot').textContent = line;
    var pics = (on.length ? on : [ITEM.coffee, ITEM.idli, ITEM.dose, ITEM.bath]), key = pics.map(function (x) { return x.id }).join();
    if ($('hotp').dataset.k !== key) { $('hotp').dataset.k = key; $('hotp').replaceChildren.apply($('hotp'), pics.map(function (x) { var i = make('img'); i.src = 'a/p-' + x.id + '.webp'; i.alt = ''; i.width = i.height = 60; return i })) }
    var o = isOpen(t); $('open').textContent = o ? say('Open now, until ' + clock(h[1]), 'ಈಗ ತೆರೆದಿದೆ, ' + clock(h[1]) + ' ರವರೆಗೆ') : say('Closed just now', 'ಈಗ ಮುಚ್ಚಿದೆ');
    $$('#hours tr').forEach(function (r) { r.className = r.dataset.d.indexOf(t.d) > -1 ? 't' : '' });
    look = keep;
  }

  /* ---------- the board ---------- */
  var cat = 0, sel = 'coffee', cart = {}, tno = 11 + Math.floor(Math.random() * 78), extra = -1;
  var WHEN = [[null, 'Now', 'ಈಗ'], [450, '7:30 am', 'ಬೆಳಿಗ್ಗೆ ೭:೩೦'], [735, 'Noon', 'ಮಧ್ಯಾಹ್ನ'], [1005, '4:45 pm', 'ಸಂಜೆ ೪:೪೫'], [1185, '7:45 pm', 'ರಾತ್ರಿ ೭:೪೫']];
  function when() { $('when').replaceChildren.apply($('when'), WHEN.map(function (w) { var b = make('button', '', say(w[1], w[2])); b.type = 'button'; b.setAttribute('aria-pressed', String(look === w[0])); b.onclick = function () { look = w[0]; if (w[0] != null) { cat = w[0] < 800 ? (w[0] < 700 ? 1 : 0) : w[0] < 1200 ? 2 : 3; sel = MENU[cat][2][0][0] } when(); board() }; return b })) }
  function tabs() { $('tabs').replaceChildren.apply($('tabs'), MENU.map(function (c, i) { var b = make('button'), k = make('b', '', c[0]); k.lang = 'kn'; b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === cat)); b.append(k, make('span', 'en', c[1])); b.onclick = function () { cat = i; sel = c[2][0][0]; board() }; return b })) }
  function board() {
    tabs(); var t = now();
    $('rows').replaceChildren.apply($('rows'), MENU[cat][2].map(function (r) {
      var x = ITEM[r[0]], s = state(x, t), li = make('li', s[0] + (x.id === sel ? ' sel' : '')), nm = make('button', 'nm'), k = make('b', '', x.kn), st = make('div', 'step' + (cart[x.id] ? ' has' : '')), mi = make('button', 'mi', '−'), pl = make('button', 'pl2', cart[x.id] ? '+' : say('Add', 'ಸೇರಿಸಿ')), q = make('b', '', KN ? kd(cart[x.id] || 0) : cart[x.id] || 0);
      k.lang = 'kn'; nm.type = mi.type = pl.type = 'button'; nm.append(k, make('span', 'en', x.en)); nm.setAttribute('aria-label', x.en + ', show the plate'); mi.setAttribute('aria-label', 'One less ' + x.en); pl.setAttribute('aria-label', 'Add ' + x.en);
      nm.onclick = nm.onmouseenter = nm.onfocus = function () { pick(x.id, li) }; pl.disabled = s[0] === 'off'; pl.onclick = function () { pick(x.id, li); add(x.id, 1) }; mi.onclick = function () { add(x.id, -1) };
      var th = make('img', 'th'); th.src = 'a/p-' + x.id + '.webp'; th.alt = ''; th.loading = 'lazy'; th.width = th.height = 60; st.append(mi, q, pl); li.append(th, nm, make('span', 'stt', s[1]), make('span', 'pr', rs(x.rs)), st); return li
    }));
    plate(true);
  }
  function pick(id, li) { if (id === sel) return; sel = id; $$('#rows li').forEach(function (e) { e.classList.toggle('sel', e === li) }); plate() }
  var shown = '';
  function plate(quiet) {
    var x = ITEM[sel], h = $('dn'), k = make('div', '', x.kn); k.lang = 'kn'; h.replaceChildren(k, make('span', 'en', x.en)); $('dd').textContent = KN ? x.knote : x.note;
    if (shown === sel) return; shown = sel; var tray = $('tray'), old = $$('.pl', tray), n = make('img', 'pl'); n.src = 'a/p-' + sel + '.webp'; n.alt = x.en + ' on a steel plate'; n.width = n.height = 620; tray.append(n);
    if (calm || quiet && !old.length || !n.animate) { old.forEach(function (o) { o.remove() }); return }
    var E = { duration: 760, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'both' };
    n.animate([{ transform: 'translateX(46%) rotate(95deg) scale(.86)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], E);
    old.forEach(function (o) { var a = o.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-42%) rotate(-80deg) scale(.86)', opacity: 0 }], E); a.onfinish = function () { o.remove() }; setTimeout(function () { o.remove() }, 900) });
  }

  /* ---------- token: what they picked, as a ready message ---------- */
  var READY = [['We are coming in 10 minutes.', 'ಹತ್ತು ನಿಮಿಷದಲ್ಲಿ ಬರುತ್ತೇವೆ.'], ['Please pack it.', 'ಪಾರ್ಸೆಲ್ ಮಾಡಿ.'], ['Keep a table for four.', 'ನಾಲ್ಕು ಜನಕ್ಕೆ ಟೇಬಲ್ ಬೇಕು.'], ['Less sugar in the coffee.', 'ಕಾಫಿಗೆ ಸಕ್ಕರೆ ಕಡಿಮೆ.'], ['Extra chutney, please.', 'ಚಟ್ನಿ ಸ್ವಲ್ಪ ಜಾಸ್ತಿ.']];
  function count() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k] }, 0) }
  function total() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k] * ITEM[k].rs }, 0) }
  function add(id, n) { cart[id] = Math.max(0, (cart[id] || 0) + n); if (!cart[id]) delete cart[id]; board(); token(n > 0) }
  function token(flip) {
    var n = count(); $('tok').hidden = !n; R.classList.toggle('hasTok', !!n); $('tno').textContent = $('tno2').textContent = kd(tno);
    $('tsum').textContent = say(n + (n === 1 ? ' item, ' : ' items, '), kd(n) + ' ತಿಂಡಿ, ') + rs(total());
    if (flip && !calm) { var c = $('tok').querySelector('.coin'); c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip') }
  }
  function slip() {
    $('list').replaceChildren.apply($('list'), Object.keys(cart).map(function (k) { var x = ITEM[k], li = make('li'); li.append(make('span', '', (KN ? kd(cart[k]) + ' ' + x.kn : cart[k] + ' ' + x.en)), make('span', '', rs(cart[k] * x.rs))); return li }));
    $('sum').textContent = rs(total());
    $('ready').replaceChildren.apply($('ready'), READY.map(function (r, i) { var b = make('button', '', say(r[0], r[1])); b.type = 'button'; b.setAttribute('aria-pressed', String(i === extra)); b.onclick = function () { extra = extra === i ? -1 : i; slip() }; return b }));
    $('msg').textContent = [say('Namaskara! Token ' + tno + '.', 'ನಮಸ್ಕಾರ! ಟೋಕನ್ ' + kd(tno) + '.')].concat(Object.keys(cart).map(function (k) { return KN ? kd(cart[k]) + ' ' + ITEM[k].kn : cart[k] + ' ' + ITEM[k].en })).concat([say('Total ', 'ಒಟ್ಟು ') + rs(total())]).concat(extra > -1 ? [say(READY[extra][0], READY[extra][1])] : []).join('\n');
    $('copy').textContent = say('Copy the message', 'ಸಂದೇಶ ನಕಲು ಮಾಡಿ');
  }
  $('tok').onclick = function () { slip(); $('slip').showModal() };
  $('slip').addEventListener('click', function (e) { if (e.target === this) this.close() });
  $('copy').onclick = function () { var b = this, done = function () { b.textContent = say('Copied. This is a concept, so nothing was sent.', 'ನಕಲಾಗಿದೆ. ಇದು ಮಾದರಿ, ಏನೂ ಹೋಗಿಲ್ಲ.') }; if (navigator.clipboard) navigator.clipboard.writeText($('msg').textContent).then(done, done); else done() };

  /* ---------- Kannada or English ---------- */
  $$('[data-kn]').forEach(function (e) { e.dataset.en = e.textContent });
  function speak(l) {
    KN = l === 'kn'; R.dataset.l = l; R.lang = l; $$('[data-kn]').forEach(function (e) { e.textContent = KN ? e.dataset.kn : e.dataset.en; e.lang = l });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.set === l)) });
    $('ci').placeholder = say('Type in English or ಕನ್ನಡ', 'ಕನ್ನಡದಲ್ಲಿ ಬರೆಯಿರಿ'); try { localStorage.haadiL = l } catch (e) { }
    when(); board(); strip(); token(); asks(); if (window.haadiCheer) window.haadiCheer(); wake();
  }
  $$('.lang button').forEach(function (b) { b.onclick = function () { speak(b.dataset.set) } });

  /* ---------- small screens: the sheet ---------- */
  var sheet = $('sheet'), mt = $('mtog'); function shut() { sheet.hidden = true; mt.setAttribute('aria-expanded', 'false'); D.body.style.overflow = '' }
  mt.onclick = function () { if (sheet.hidden) { sheet.hidden = false; mt.setAttribute('aria-expanded', 'true'); D.body.style.overflow = 'hidden' } else shut() };
  $$('a', sheet).forEach(function (a) { a.addEventListener('click', shut) }); addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { shut(); mt.focus() } });

  /* ---------- scroll ---------- */
  var way = $('way'), sc = $$('.sc', way), leaf = $('leaf'), ele = $('ele'), P = { way: 0, leaf: 0 }, raf = 0, band = [];
  var ROAD = []; (function () { var s = '', i; for (i = 0; i <= 96; i++) { ROAD.push(s ? s + ' 0 2' : '0 2'); s += (s ? ' ' : '') + '.0066 .0038' } })();
  var L = { uppu: ['ಉಪ್ಪು', 'Salt, before anything else', .1114, .4124, .0717, .1294], pickle: ['ಉಪ್ಪಿನಕಾಯಿ', 'Mango pickle', .1662, .3634, .0949, .1562], kosambari: ['ಕೋಸಂಬರಿ', 'Moong dal, cucumber, coconut', .2449, .3105, .1129, .2065], carrot: ['ಕ್ಯಾರೆಟ್ ಕೋಸಂಬರಿ', 'Carrot and lemon', .3456, .2837, .111, .2248], beans: ['ಹುರುಳಿಕಾಯಿ ಪಲ್ಯ', 'Beans palya with fresh coconut', .4489, .2745, .1048, .2222], potato: ['ಆಲೂಗಡ್ಡೆ ಪಲ್ಯ', 'Potato palya', .546, .2588, .1081, .2556], happala: ['ಹಪ್ಪಳ', 'Happala, still crackling', .6438, .2412, .1294, .2882], holige: ['ಹೋಳಿಗೆ', 'Holige with ghee. Ask for another.', .757, .2562, .132, .3131], chitranna: ['ಚಿತ್ರಾನ್ನ', 'Lemon rice, peanuts, curry leaf', .2055, .5529, .1713, .2869], anna: ['ಅನ್ನ, ತುಪ್ಪ', 'Rice and a spoon of ghee', .3827, .5595, .2257, .3497], huli: ['ಹುಳಿ', 'Huli, with drumstick', .6033, .5758, .1423, .398], payasa: ['ಪಾಯಸ', 'Payasa with cashew and raisin', .7331, .5529, .1467, .4144], majjige: ['ಮಜ್ಜಿಗೆ', 'Buttermilk, to finish', .6559, .0261, .161, .2667] }, LK = Object.keys(L), LE = [];
  LK.forEach(function (k, i) { var v = L[k], im = make('img', 'it'); im.alt = ''; im.loading = 'lazy'; im.src = 'a/l-' + k + '.webp'; im.style.cssText = 'left:' + v[2] * 100 + '%;top:' + v[3] * 100 + '%;width:' + v[4] * 100 + '%;height:' + v[5] * 100 + '%'; ele.append(im); LE.push(im) });
  function prog(e) { var r = e.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight), 0, 1) }
  function drawWay(p) {
    var t = p * 3.5 - .12, r = [1, ss(0, .78, t), ss(1.1, 1.88, t), ss(2.2, 2.98, t), 0], narrow = innerWidth < 761;
    sc.forEach(function (s, i) {
      var a = r[i], b = r[i + 1], im = s.querySelector('img'), tx = s.lastElementChild; s.style.visibility = a > 0 && b < 1 ? 'visible' : 'hidden'; s.style.clipPath = a >= 1 ? 'none' : 'inset(0 0 0 ' + ((1 - a) * 100).toFixed(2) + '%)';
      im.style.transform = 'translateX(' + ((1 - a) * 14 - b * 14).toFixed(2) + '%) scale(' + (1.06 + .05 * (a - b < 1 ? 1 - Math.abs(a - b) : 0)).toFixed(4) + ')'; var o = ss(.5, .96, a) * (1 - ss(0, .34, b)); tx.style.opacity = o.toFixed(3); tx.style.transform = 'translateX(' + ((1 - ss(.4, 1, a)) * 90 - b * 120).toFixed(1) + 'px)'
    });
    var n, u; if (r[2] <= .5) { n = Math.round(mix(245, 6, r[1]) - r[2] * 10); u = 'ಕಿ.ಮೀ' } else { n = Math.round(12 * (1 - r[3])); u = n ? 'ಹೆಜ್ಜೆ' : 'ನಿಮ್ಮ ಲೋಟ' }
    $('km').textContent = kd(Math.max(0, n)); $('un').textContent = u; $('road').firstElementChild.style.setProperty('--d', ROAD[Math.round(p * 96)]);
  }
  var lastN = -2;
  function drawLeaf(p) {
    var n = LK.length, q = (p - .07) / .84 * n, cur = clamp(Math.floor(q), -1, n - 1), narrow = innerWidth < 761;
    LE.forEach(function (e, i) { var a = clamp((q - i) / .62, 0, 1), b = 1 - Math.pow(1 - a, 3); e.style.opacity = ss(0, .35, a).toFixed(3); e.style.transform = a >= 1 ? 'none' : 'translateY(' + (-26 * (1 - b)).toFixed(1) + '%) scale(' + (1 + .42 * (1 - b)).toFixed(3) + ') rotate(' + ((i % 2 ? 9 : -9) * (1 - b)).toFixed(2) + 'deg)' });
    var T = leaf.querySelector('.tx'), o = 1 - ss(.03, .075, p); T.style.opacity = o.toFixed(3); T.style.transform = 'scale(' + (1 + (1 - o) * .06).toFixed(3) + ')'; T.style.visibility = o ? 'visible' : 'hidden';
    var end = p > .945, id = end ? n : cur; if (id !== lastN) { lastN = id; var s = $('srv'), v = end ? ['ಊಟಕ್ಕೆ ಬನ್ನಿ', 'Saturday and Sunday, 12:30 to 3 pm, ₹320'] : id < 0 ? ['', ''] : L[LK[id]]; s.firstElementChild.textContent = v[0]; s.lastElementChild.textContent = v[1]; if (!calm && s.animate && id > -1) s.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.2,1)' }) }
    if (narrow) { var c = function (i) { var v = L[LK[clamp(i, 0, n - 1)]]; return v[2] + v[4] / 2 }, f = clamp(q - .3, 0, n - 1), i = Math.floor(f), x = end ? .5 : q < 0 ? .5 : mix(c(i), c(i + 1), ss(0, 1, f - i)); ele.style.setProperty('--x', clamp((.5 - x) * 225, -62, 62).toFixed(2) + 'vw') }
  }
  function frame() {
    raf = 0; var go = false; if (!calm) { [['way', way, drawWay], ['leaf', leaf, drawLeaf]].forEach(function (k) { var r = k[1].getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; var t = prog(k[1]), d = t - P[k[0]]; if (Math.abs(d) > .00015) { P[k[0]] = Math.abs(d) > .25 ? t : P[k[0]] + d * .16; go = true } else P[k[0]] = t; k[2](P[k[0]]) }) }
    band.forEach(function (b) { b() }); if (go) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame) }
  var lastY = 0, LT = $$('[data-lt]');
  function onScroll() { var h = $('hero').getBoundingClientRect(), y = scrollY, B = $('bar').classList; B.toggle('in', h.bottom < innerHeight * .55); if (Math.abs(y - lastY) > 7) { B.toggle('up', y > lastY && h.bottom < innerHeight * .5); lastY = y } B.toggle('lt', LT.some(function (e) { var r = e.getBoundingClientRect(); return r.top < 36 && r.bottom > 36 })); R.classList.toggle('onhero', h.bottom > innerHeight * .35); wake() }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', function () { lastN = -2; onScroll() });
  if (!calm) { drawWay(0); drawLeaf(0) }

  /* ---------- Kasuti: counted-thread embroidery that stitches itself in as it comes into view ---------- */
  var M = {
    gopura: ['........#........', '.......###.......', '.......#x#.......', '......#####......', '......#x#x#......', '.....#######.....', '.....#x#x#x#.....', '....#########....', '....#x#x#x#x#....', '...###########...', '...#x#x#x#x#x#...', '..#############..', '..#x#x#x#x#x#x#..', '.###############.', '.#####.....#####.', '.#x#x#.ooo.#x#x#.', '.#####.ooo.#####.', '#####..ooo..#####', '#################'],
    star: ['........#........', '.......###.......', '..##...#x#...##..', '..###.##x##.###..', '...###xxoxx###...', '....#xxo#oxx#....', '...##xo###ox##...', '.####o##x##o####.', '##xxo##xxx##oxx##', '.####o##x##o####.', '...##xo###ox##...', '....#xxo#oxx#....', '...###xxoxx###...', '..###.##x##.###..', '..##...#x#...##..', '.......###.......', '........#........'],
    lamp: ['....x....', '...xox...', '...xox...', '....x....', '##.###.##', '#########', '.#xxxxx#.', '..#####..', '....#....', '...###...', '....#....', '...#x#...', '....#....', '...###...', '..##x##..', '.#######.'],
    anne: ['.......########.........', '....##############......', '...################.###.', '..########################'.slice(0, 24), '..##oooooooo####x#######', '.###oxxoxxoo############', '.#.#ooxxxooo#######..###', '.#.#oxxoxxoo######....##', '.#.#oooooooo#####.....##', '...##############.....##', '...####..####.####....##', '...####..####.####...###', '...####..####.####...##.', '...####..####.####......', '...#x##..#x##.#x##......'],
    ratha: ['........#........', '........##.......', '........#........', '.......###.......', '......##x##......', '.....#######.....', '....##x#x#x##....', '...###########...', '.....#######.....', '....#xxx#xxx#....', '....#xox#xox#....', '....#xxx#xxx#....', '..#############..', '.##x#x#x#x#x#x##.', '.###############.', '..###.......###..', '.#xxx#.....#xxx#.', '.#xox#.....#xox#.', '.#xxx#.....#xxx#.', '..###.......###..']
  };
  function motif(m, ox, oy, S) {
    var h = m.length, w = m[0].length, at = function (x, y) { return y < 0 || x < 0 || y >= h || x >= w ? '.' : m[y][x] || '.' };
    for (var y = 0; y < h; y++)for (var x = 0; x < w; x++) { var c = at(x, y); if (c === '.') continue; var X = ox + x, Y = oy + y; if (at(x, y - 1) === '.') S.push([X, Y, X + 1, Y, 0]); if (at(x, y + 1) === '.') S.push([X, Y + 1, X + 1, Y + 1, 0]); if (at(x - 1, y) === '.') S.push([X, Y, X, Y + 1, 0]); if (at(x + 1, y) === '.') S.push([X + 1, Y, X + 1, Y + 1, 0]); if (c === 'x') { S.push([X + .16, Y + .16, X + .84, Y + .84, 1]); S.push([X + .84, Y + .16, X + .16, Y + .84, 1]) } if (c === 'o') { S.push([X + .05, Y + .3, X + .95, Y + .3, 2]); S.push([X + .05, Y + .7, X + .95, Y + .7, 2]) } }
  }
  function stitches(kind, W) {
    var S = [], x, seq = kind === 'herd' ? ['ratha', 'anne', 'lamp', 'anne'] : ['gopura', 'lamp', 'star', 'lamp'], mid = 15, i = 0;
    for (x = 0; x < W; x++) { S.push([x, 1, x + 1, 1, 0], [x, 29, x + 1, 29, 0]); var z = x % 4; [[2.2, 1], [27.8, -1]].forEach(function (e) { var a = z < 2 ? z : 4 - z, b = z < 2 ? z + 1 : 3 - z; S.push([x, e[0] + a * .8 * e[1], x + 1, e[0] + b * .8 * e[1], z < 2 ? 1 : 2]) }) }
    x = 4; while (x < W - 2) { var m = M[seq[i++ % 4]]; motif(m, x, Math.round(mid - m.length / 2), S); x += m[0].length + 4 }
    return S.map(function (s, n) { s[5] = Math.min(s[0], s[2]) + (Math.sin(n * 12.9898) * 43758.5453 % 1) * 1.6; return s }).sort(function (a, b) { return a[5] - b[5] });
  }
  function weave(c, a) { var p = make('canvas'), n = 128, g; p.width = p.height = n; g = p.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, n, n); for (var y = 0; y < n; y += 2)for (var x = 0; x < n; x += 2) { var v = ((x + y) / 2) % 2 ? 1 : -1, r = Math.random(); g.fillStyle = v > 0 ? 'rgba(255,190,150,' + (.035 + r * .05) + ')' : 'rgba(20,0,0,' + (.08 + r * .1) + ')'; g.fillRect(x, y, 2, 2) } for (var i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,200,170,.05)'; g.fillRect(0, Math.floor(Math.random() * 64) * 2, n, 2) } return a.createPattern(p, 'repeat') }
  $$('.cloth').forEach(function (el) {
    var cv = el.firstElementChild, g = cv.getContext('2d'), S, done, k, C = [['#f8eedb', '#fff'], ['#e6a730', '#ffdf8c'], ['#d8552b', '#ff9a6a']];
    function one(s) { var x1 = s[0] * k, y1 = s[1] * k, x2 = s[2] * k, y2 = s[3] * k, lw = Math.max(1.5, k * (s[4] ? .2 : .25)), dx = (x2 - x1) * .1, dy = (y2 - y1) * .1, c = C[s[4]]; x1 += dx; x2 -= dx; y1 += dy; y2 -= dy; function l(o, col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1 + o, y1 + o); g.lineTo(x2 + o, y2 + o); g.stroke() } l(k * .09, '#22030580', lw * 1.15); l(0, c[0], lw); l(-lw * .18, c[1] + '99', lw * .32) }
    function size() { var r = Math.min(devicePixelRatio || 1, 2); cv.width = el.clientWidth * r; cv.height = el.clientHeight * r; k = cv.height / 30; g.fillStyle = weave('#5d1519', g); g.fillRect(0, 0, cv.width, cv.height); g.lineCap = 'round'; S = stitches(el.dataset.stitch, Math.ceil(cv.width / k)); done = 0; step(true) }
    function step(f) { var r = el.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; var p = calm ? 1 : ss(0, 1, (innerHeight - r.top) / (innerHeight * (el.dataset.stitch === 'herd' ? .72 : .86))), n = Math.floor(S.length * p), cap = f === true ? 1e9 : done + Math.ceil(S.length / 26); n = Math.min(n, cap); while (done < n) one(S[done++]); if (!calm && done < Math.floor(S.length * p)) wake() }
    size(); var w = innerWidth; addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; size() } }); band.push(step);
  });

  /* ---------- first picture: moving leaf light, dust, steam, and the light of the hour ---------- */
  (function () {
    var host = $('hero'), cv = host.querySelector('.air'), img = host.querySelector('.pic'), gl = cv.getContext('webgl', { antialias: false, alpha: false }); R.classList.add('onhero'); requestAnimationFrame(function () { requestAnimationFrame(function () { host.classList.add('go') }) }); if (!gl || calm) return;
    var F = 'precision highp float;uniform sampler2D T;uniform vec2 R;uniform vec4 M;uniform float t;uniform vec2 P;uniform vec3 C;uniform vec4 G;uniform float A;' +
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float b(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}' +
      'void main(){vec2 s=gl_FragCoord.xy/R;s.y=1.-s.y;vec2 u=s*M.xy+M.zw;vec2 v=u+P*(u.y-.45)*.014;vec3 c=texture2D(T,v).rgb;float l=dot(c,vec3(.3,.59,.11));' +
      /* light through the trees outside the shutters */
      'float w=smoothstep(.2,.52,l)*(.35+.65*smoothstep(.36,.5,u.y));float q=b(u*vec2(6.,9.)+vec2(t*.07,-t*.045)),r=n(u*vec2(19.,26.)+vec2(-t*.22,t*.16));c*=mix(1.,mix(.66,1.28,smoothstep(.3,.66,q*.8+r*.2)),w*.8);' +
      /* the hour */
      'float win=smoothstep(.2,.17,u.x/A)*smoothstep(.47,.42,u.y)*smoothstep(.3,.6,l);c=mix(c,pow(c,vec3(.9))*vec3(1.07,1.05,1.03),G.y);c=mix(c,c*vec3(1.16,.86,.66),G.z);vec3 ni=c*vec3(.74,.56,.47)*(.62+1.05*exp(-3.2*dot((u-C.xy+vec2(.1,.1))*vec2(A>.9?1.:.6,.8),(u-C.xy+vec2(.1,.1))*vec2(A>.9?1.:.6,.8))));ni=mix(ni,l*vec3(.1,.16,.3),win);c=mix(c,ni,G.w);' +
      /* beam and dust */
      'float m=smoothstep(.26,0.,abs((u.y-.2)-(u.x-.06)*1.15))*smoothstep(.02,.2,u.x)*smoothstep(.72,.3,u.x)*(1.-G.w)*step(.9,A);c+=vec3(1.,.72,.44)*m*(.045+.05*b(u*4.+t*.05));for(int i=0;i<2;i++){float k=float(i);vec2 g=u*vec2(34.,20.)*(1.+k*.7)+vec2(t*(.16+k*.1)+sin(t*.2+k)*.4,t*(.1+k*.05));vec2 id=floor(g),f=fract(g)-.5;float z=h(id+k*9.);vec2 o=vec2(h(id+3.)-.5,h(id+5.)-.5)*.7;c+=vec3(1.,.85,.6)*step(.74,z)*smoothstep(.07*z,.0,length((f-o)*vec2(1.,1.)))*m*(1.1+.8*sin(t*1.3+z*40.));}' +
      /* steam */
      'vec2 e=vec2((u.x-C.x)/C.z,(C.y-u.y)/(C.z*M.x/M.y*R.y/R.x));float y=e.y;if(y>-.2&&y<6.){float sw=(n(vec2(y*.55-t*.33,3.))-.5)*y*1.05+P.x*.35*y*y*.12;float x=(e.x-sw)/(.62+.3*y);vec2 d=vec2(x*1.25,y*.7-t*.5);d+=.75*vec2(b(d*1.35+vec2(1.7,t*.12)),b(d*1.35+vec2(8.3,-t*.1)))-.4;float a=b(d*1.55),f=b(d*3.2+5.);a=smoothstep(.34,.74,a*.74+f*.3);a*=exp(-x*x*1.9)*smoothstep(-.1,.55,y)*smoothstep(5.8,1.1,y);c=mix(c,vec3(1.,.94,.86)*(.62+.38*smoothstep(1.,-1.,x))*mix(1.,.72,G.w),a*.6);}' +
      'gl_FragColor=vec4(c,1.);}';
    function sh(k, s) { var o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o } var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return } gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); var al = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 'M', 't', 'P', 'C', 'G', 'A'].forEach(function (k) { U[k] = gl.getUniformLocation(p, k) });
    var tex = gl.createTexture(), ia = 1.777, ready = false, seen = true, run = 0, px = 0, py = 0, tx = 0, ty = 0, q = 1, t0 = 0, slow = 0, last = 0;
    function load() { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ia = img.naturalWidth / img.naturalHeight; ready = true; size(); go() }
    function size() { var w = host.clientWidth, h = host.clientHeight, s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (w * h))) * q; cv.width = w * s; cv.height = h * s; gl.viewport(0, 0, cv.width, cv.height); var sm = ia < 1.3, fx = sm ? .82 : .5, va = w / h, z = sm ? .86 : 1, mx = Math.min(1, va / ia) * z, my = Math.min(1, ia / va) * z; gl.uniform2f(U.R, cv.width, cv.height); gl.uniform4f(U.M, mx, my, (1 - mx) * fx, (1 - my) * (sm ? 1 : .5)); gl.uniform1f(U.A, sm ? .55 : 1); if (sm) gl.uniform3f(U.C, .7285, .487, .168); else gl.uniform3f(U.C, .738, .487, .094) }
    function light() { var k = look; look = null; var m = now().m / 60; look = k; var e = ss(15.5, 17.2, m) * (1 - ss(18.4, 19.2, m)), g = Math.max(ss(18.4, 19.2, m), 1 - ss(5.2, 6.1, m)), o = ss(9.5, 11.5, m) * (1 - ss(15, 16.4, m)); gl.uniform4f(U.G, 0, o, e, g) }
    function draw(ms) { run = 0; if (!ready) return; if (!t0) { t0 = ms; cv.classList.add('on') } if (last && ms - last > 42 && ++slow > 14 && q > .5) { q *= .75; slow = 0; size() } last = ms; px += (tx - px) * .05; py += (ty - py) * .05; gl.uniform1f(U.t, (ms - t0) / 1000 + 20); gl.uniform2f(U.P, px, py); gl.drawArrays(gl.TRIANGLES, 0, 3); go() }
    function go() { if (!run && seen && !D.hidden) run = requestAnimationFrame(draw); else if (!seen) last = 0 }
    var im2 = new Image(); im2.onload = load; function src() { var s = img.currentSrc || img.src; if (im2.src !== s) { img = im2; im2.src = s } } var pic = host.querySelector('.pic'); if (pic.complete && pic.naturalWidth) { im2.src = pic.currentSrc; img = im2 } else pic.addEventListener('load', function () { im2.src = pic.currentSrc; img = im2 }, { once: true });
    pic.addEventListener('load', function () { if (im2.src !== pic.currentSrc) im2.src = pic.currentSrc });
    light(); setInterval(light, 60000); new ResizeObserver(size).observe(host); new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go() }).observe(host); D.addEventListener('visibilitychange', function () { last = 0; go() });
    host.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1 }, { passive: true });
  })();

  /* ---------- pull a coffee (3D, loaded when someone gets near) ---------- */
  var liftBest = 0;
  window.haadiCheer = function (cm) {
    if (cm != null) liftBest = cm; var c = liftBest, k = c < 4 ? null : c < 35 ? ['ಇನ್ನೂ ಮೇಲೆ!', 'Higher!'] : c < 70 ? ['ಚೆನ್ನಾಗಿದೆ', 'Good froth'] : c < 99 ? ['ಭಲೇ!', 'The regulars are watching'] : ['ಒಂದು ಮೀಟರ್ ಕಾಫಿ!', 'A one-metre coffee. That one is on us.'];
    var e = $('cheer'), key = k ? k[0] + KN : ''; if (e.dataset.k === key) return; e.dataset.k = key; e.replaceChildren(); if (k) { var b = make('b', '', k[0]); b.lang = 'kn'; b.style.fontWeight = 400; e.append(b, make('span', 'en', k[1])); if (!calm && e.animate) e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.75,.2,1)' }) }
  };
  var lz = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; lz.disconnect(); var s = make('script'); s.src = 'pull.js'; D.body.append(s) }, { rootMargin: '900px 0px' }); lz.observe($('pull'));
  $('lift').addEventListener('input', function () { cmText(+this.value) }); function cmText(v) { $('cm').textContent = KN ? kd(Math.round(v)) + ' ಸೆಂ.ಮೀ' : Math.round(v) + ' cm' } window.haadiCm = cmText;

  /* ---------- rangoli: eight hands drawing at once, in powder ---------- */
  (function () {
    var cv = $('rangoli'), g = cv.getContext('2d'), N = 1040, col = '#fbf6ea', grains = {}, held = false, last = null, mine = false, auto = 0; cv.width = cv.height = N;
    function grain(c) { if (grains[c]) return grains[c]; return grains[c] = [0, 1, 2, 3, 4, 5].map(function () { var k = make('canvas'), s = 22, x = k.getContext('2d'); k.width = k.height = s; x.fillStyle = c; for (var i = 0; i < 60; i++) { var a = Math.random() * 6.283, r = Math.pow(Math.random(), .8) * 7.6; x.globalAlpha = .28 + Math.random() * .6 * (1 - r / 10); x.fillRect(11 + Math.cos(a) * r, 11 + Math.sin(a) * r, 1 + Math.random() * 1.4, 1 + Math.random() * 1.4) } for (i = 0; i < 5; i++) { a = Math.random() * 6.283; r = 7 + Math.random() * 4; x.globalAlpha = .22; x.fillRect(11 + Math.cos(a) * r, 11 + Math.sin(a) * r, 1, 1) } return k }) }
    function dot(x, y, s, c) { var G = grain(c || col), a = Math.atan2(y, x), r = Math.hypot(x, y); if (r > N * .487) return; for (var k = 0; k < 8; k++)for (var m = -1; m < 2; m += 2) { var b = m * a + k * Math.PI / 4, i = G[(Math.random() * 6) | 0], z = 22 * s * (.85 + Math.random() * .3); g.drawImage(i, N / 2 + Math.cos(b) * r - z / 2, N / 2 + Math.sin(b) * r - z / 2, z, z) } }
    function line(a, b, s, c) { var d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, d / 2.6 | 0); for (var i = 0; i < n; i++) { var t = i / n; dot(mix(a[0], b[0], t) + (Math.random() - .5), mix(a[1], b[1], t) + (Math.random() - .5), s, c) } }
    function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N - N / 2, (e.clientY - r.top) / r.height * N - N / 2] }
    function chukki() { for (var r = 1; r < 6; r++)for (var k = 0; k < 2; k++) dot(Math.cos(k * Math.PI / 8) * r * 78, Math.sin(k * Math.PI / 8) * r * 78, .62) }
    function wash() { g.clearRect(0, 0, N, N); cancelAnimationFrame(auto) }
    cv.addEventListener('pointerdown', function (e) { if (!mine) { mine = true; wash(); chukki() } held = true; last = at(e); dot(last[0], last[1], 1); cv.setPointerCapture(e.pointerId); e.preventDefault() });
    cv.addEventListener('pointermove', function (e) { if (!held) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (v) { var p = at(v); line(last, p, 1); last = p }) });
    ['pointerup', 'pointercancel'].forEach(function (k) { cv.addEventListener(k, function () { held = false }) });
    $$('#pudi button').forEach(function (b) { b.style.setProperty('--c', b.dataset.c); b.onclick = function () { col = b.dataset.c; $$('#pudi button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)) }) } });
    $('wash').onclick = function () { mine = true; wash(); chukki() };
    /* one traditional-looking flower draws itself until somebody touches the stone */
    var C = [[.9, function (t) { var a = t * Math.PI / 8; return [a, 74 + 46 * Math.cos(8 * a)] }, 0], [1, function (t) { var a = t * Math.PI / 8; return [a, 168 + 86 * Math.pow(Math.abs(Math.cos(4 * a)), 1.5)] }, 0], [1, function (t) { var a = t * Math.PI / 8; return [a, 168 + 86 * Math.pow(Math.abs(Math.sin(4 * a)), 1.5)] }, 0], [.95, function (t) { var a = t * Math.PI / 8; return [a, 300 + 112 * Math.pow(Math.abs(Math.cos(4 * a)), 2.4) * (1 - .1 * Math.sin(t * 9))] }, 0], [.9, function (t) { var a = Math.PI / 8 + (t - .5) * .36; return [a, 372 - 300 * Math.pow(t - .5, 2) * 2] }, 0], [.8, function (t) { var a = t * 6.283; return ['xy', 462 + Math.cos(a) * 24, Math.sin(a) * 24] }, 0], [.8, function (t) { var a = t * 6.283, c = Math.PI / 8; return ['xy', Math.cos(c) * 440 + Math.cos(a) * 15, Math.sin(c) * 440 + Math.sin(a) * 15] }, 0], [1.5, function (t) { return [0, 182 + t * 46] }, 1], [1.5, function (t) { return [Math.PI / 8, 182 + t * 46] }, 2], [1.7, function (t) { return [0, 322 + t * 62] }, 2], [1.3, function (t) { return [t * Math.PI / 8, 26] }, 1], [1.5, function (t) { return [0, 456 + t * 12] }, 1]];
    function show() { wash(); chukki(); var i = 0, t = 0, prev = null, B = ['#fbf6ea', '#e7a51f', '#b3202a']; function pt(f, t) { var v = f(t); return v[0] === 'xy' ? [v[1], v[2]] : [Math.cos(v[0]) * v[1], Math.sin(v[0]) * v[1]] } function step() { if (mine) return; for (var k = 0; k < (calm ? 1e4 : 1); k++) { var c = C[i]; if (!c) return; var nt = Math.min(1, t + (calm ? .02 : .022)), p = pt(c[1], nt); if (!prev) prev = pt(c[1], t); line(prev, p, c[0], B[c[2]]); prev = p; t = nt; if (t >= 1) { i++; t = 0; prev = null } } auto = requestAnimationFrame(step) } step() }
    var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); if (!mine) show() } }, { threshold: .35 }); o.observe(cv);
  })();

  /* ---------- ask us: ready questions, answered from the page's own facts ---------- */
  var chat = $('chat'), ask = $('ask'), log = $('log');
  var QS = [['Are you open now?', 'ಈಗ ತೆರೆದಿದೆಯಾ?'], ['What is hot right now?', 'ಈಗ ಏನು ಬಿಸಿ ಇದೆ?'], ['Is by-two okay?', 'ಬೈ-ಟು ಸಿಗುತ್ತಾ?'], ['When is the leaf meal?', 'ಎಲೆ ಊಟ ಯಾವಾಗ?'], ['Can you keep a table?', 'ಟೇಬಲ್ ಇಡ್ತೀರಾ?'], ['Where are you?', 'ಎಲ್ಲಿದ್ದೀರಾ?']];
  function answer(q) {
    var k = look, lang = KN; look = null; KN = KN || /[\u0C80-\u0CFF]/.test(q); var t = now(), h = hoursOf(t.d), o = isOpen(t), s = q.toLowerCase(), has = function (r) { return r.test(s) }, x = '', on = Object.keys(ITEM).map(function (i) { return ITEM[i] }).filter(function (i) { return state(i, t)[0] === 'hot' || state(i, t)[0] === 'last' });
    var nm = function (i) { return KN ? i.kn : i.en }, item = Object.keys(ITEM).map(function (i) { return ITEM[i] }).filter(function (i) { return s.indexOf(i.en.toLowerCase().split(' ').slice(-1)[0]) > -1 && i.en !== 'By-two coffee' || s.indexOf(i.kn) > -1 || (i.id === 'dose' && /dosa|dose|ದೋಸೆ/.test(s)) || (i.id === 'idli' && /\bidl[iy]\b|ಇಡ್ಲಿ/.test(s)) })[0];
    if (has(/by.?two|ಬೈ/)) x = say('Always. One coffee in two tumblers, ₹50.', 'ಖಂಡಿತ. ಒಂದು ಕಾಫಿ, ಎರಡು ಲೋಟ, ₹೫೦.');
    else if (has(/open|close|timing|time.*(shut|open)|ತೆರೆ|ಮುಚ್ಚ|ಸಮಯ/)) x = o ? say('Yes, until ' + clock(h[1]) + ' today. Come in.', 'ಹೌದು, ಇವತ್ತು ' + clock(h[1]) + ' ರವರೆಗೆ. ಬನ್ನಿ.') : say('Not just now. We open at 6:30 am Tuesday to Friday, 6 am on weekends, and rest on Monday.', 'ಈಗ ಇಲ್ಲ. ಮಂಗಳವಾರದಿಂದ ಶುಕ್ರವಾರ ಬೆಳಿಗ್ಗೆ ೬:೩೦, ಶನಿ ಭಾನು ೬ ಕ್ಕೆ. ಸೋಮವಾರ ರಜೆ.');
    else if (has(/leaf|meal|lunch|oota|ಊಟ|ಎಲೆ/)) x = say('Saturday and Sunday, 12:30 to 3 pm, ₹320 a leaf. Come by 2 if you want holige.', 'ಶನಿವಾರ, ಭಾನುವಾರ ಮಧ್ಯಾಹ್ನ ೧೨:೩೦ ರಿಂದ ೩. ಒಂದು ಎಲೆಗೆ ₹೩೨೦. ಹೋಳಿಗೆ ಬೇಕಿದ್ದರೆ ೨ ರೊಳಗೆ ಬನ್ನಿ.');
    else if (has(/hot|special|today|ಬಿಸಿ|ವಿಶೇಷ|ಇವತ್ತು/)) x = on.length ? say('Hot right now: ', 'ಈಗ ಬಿಸಿ: ') + on.slice(0, 5).map(nm).join(', ') + '.' : say('The stove is resting. The first idlis come out at 6:30 am.', 'ಒಲೆಗೆ ವಿಶ್ರಾಂತಿ. ಬೆಳಿಗ್ಗೆ ೬:೩೦ ಕ್ಕೆ ಮೊದಲ ಇಡ್ಲಿ.');
    else if (has(/table|book|reserve|seat|ಟೇಬಲ್|ಜಾಗ/)) x = say('Yes, for four or more. Tell me the time and how many of you, and the counter will confirm.', 'ಹೌದು, ನಾಲ್ಕು ಜನರಿಗಿಂತ ಹೆಚ್ಚಿದ್ದರೆ. ಸಮಯ ಮತ್ತು ಎಷ್ಟು ಜನ ಹೇಳಿ, ಕೌಂಟರ್‌ನವರು ಖಚಿತಪಡಿಸುತ್ತಾರೆ.');
    else if (has(/where|address|location|direction|park|ಎಲ್ಲಿ|ವಿಳಾಸ|ದಾರಿ|ಪಾರ್ಕ್/)) x = say('DVG Road, Basavanagudi. Two-wheelers fit outside, cars do better on the side streets.', 'ಡಿ.ವಿ.ಜಿ. ರಸ್ತೆ, ಬಸವನಗುಡಿ. ಬೈಕ್ ಹೊರಗೆ ನಿಲ್ಲಿಸಬಹುದು, ಕಾರು ಪಕ್ಕದ ರಸ್ತೆಯಲ್ಲಿ.');
    else if (has(/egg|meat|chicken|veg|onion|ಮೊಟ್ಟೆ|ಸಸ್ಯ/)) x = say('The kitchen is fully vegetarian.', 'ಅಡುಗೆ ಪೂರ್ತಿ ಸಸ್ಯಾಹಾರಿ.');
    else if (has(/pay|upi|card|cash|ಹಣ/)) x = say('Cash or UPI at the counter. Take your token after that.', 'ಕೌಂಟರಿನಲ್ಲಿ ನಗದು ಅಥವಾ ಯುಪಿಐ. ಆಮೇಲೆ ಟೋಕನ್ ತೆಗೆದುಕೊಳ್ಳಿ.');
    else if (item) { var z = state(item, t); x = nm(item) + ': ' + z[1] + '. ' + rs(item.rs) + '.' }
    else if (has(/coffee|kaapi|ಕಾಫಿ/)) x = say('Filter coffee is ₹45, all day. ' + state(ITEM.coffee, t)[1] + '.', 'ಫಿಲ್ಟರ್ ಕಾಫಿ ₹೪೫, ದಿನವಿಡೀ. ' + state(ITEM.coffee, t)[1] + '.');
    else if (has(/^(hi|hello|hey|namask|ನಮಸ್ಕಾರ)/)) x = say('Namaskara! What can I get you?', 'ನಮಸ್ಕಾರ! ಏನು ಬೇಕು?');
    else x = say('I am not sure about that one. The counter will know, so I would pass it on to them.', 'ಅದು ನನಗೆ ಗೊತ್ತಿಲ್ಲ. ಕೌಂಟರ್‌ನವರಿಗೆ ತಿಳಿಸುತ್ತೇನೆ.');
    look = k; KN = lang; return x;
  }
  function bubble(c, x) { log.append(make('p', c, x)); log.scrollTop = 1e6 }
  function put(q) { bubble('u', q); setTimeout(function () { bubble('', answer(q)) }, calm ? 0 : 520) }
  function asks() { $('qs').replaceChildren.apply($('qs'), QS.map(function (q) { var b = make('button', '', say(q[0], q[1])); b.type = 'button'; b.onclick = function () { put(b.textContent) }; return b })) }
  ask.onclick = function () { chat.hidden = false; ask.hidden = true; if (!log.children.length) bubble('', say('Namaskara! Ask me about the menu, timings or the leaf meal.', 'ನಮಸ್ಕಾರ! ಪಟ್ಟಿ, ಸಮಯ, ಎಲೆ ಊಟ, ಏನು ಬೇಕಾದರೂ ಕೇಳಿ.')); $('ci').focus({ preventScroll: true }) };
  function bye() { chat.hidden = true; ask.hidden = false; ask.focus({ preventScroll: true }) } $('cx').onclick = bye; chat.addEventListener('keydown', function (e) { if (e.key === 'Escape') bye() });
  $('cf').addEventListener('submit', function (e) { e.preventDefault(); var q = $('ci').value.trim(); if (q) { $('ci').value = ''; put(q) } });

  /* ---------- start ---------- */
  var L0 = 'en'; try { L0 = /[?&]kn/.test(location.search) ? 'kn' : localStorage.haadiL || 'en' } catch (e) { }
  speak(L0 === 'kn' ? 'kn' : 'en'); onScroll(); setInterval(function () { strip(); if (look == null && !$$('#rows :focus').length) board() }, 30000);
})();
