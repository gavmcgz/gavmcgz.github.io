/* Solo Mode section of the Ezra and Nehemiah helper: screens and clicks.
   The rules live in solo-logic.js; this file only shows what they return.
   app.js calls EN_SOLO.html() to draw the section and EN_SOLO.click() for every click while it is showing. */
(function () {
  'use strict';
  var D = window.EN_SOLO_DATA, L = window.EN_SOLO_LOGIC;
  var KEY = 'en-solo-v1';
  var store = load() || { S: null, tab: 'play', side: 'A' };
  var tiles = null;     // the Scroll Tiles as the player has tapped them so far, while the grid question is open
  var temple = null;    // the Temple as the player has tapped it so far, while the Temple question is open
  var picked = [];      // rows ticked so far in a "choose several" question
  var corners = [];     // the corner Gates tapped so far for the human's Gatekeepers, while a game is being started
  var okNew = false;    // "Start a new game" was already confirmed from the menu, so Start solo game does not ask again
  if (store.tab === 'log') store.tab = 'play';      // the Log is a pop-up of the menu now
  // An action that was waiting for an answer when the page closed: work out its question again.
  if (store.S && store.S.pending) { try { L.resume(store.S); } catch (e) { store.S.pending = null; } }

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function save() {
    // The question in progress is worked out again from its answers, so it is not stored.
    var copy = JSON.parse(JSON.stringify(store, function (k, v) { return k === 'res' ? undefined : v; }));
    try { localStorage.setItem(KEY, JSON.stringify(copy)); } catch (e) { /* private mode: carry on unsaved */ }
  }
  function A() { return window.EN_APP; }
  function esc(s) { return A().esc(s); }
  // Step text: ONE is emphasised, and Gold and Silver get their small coloured marks.
  function fmt(t) {
    // [[words]] in a step are shown bold and underlined.
    return A().rich(t).replace(/\[\[(.+?)\]\]/g, '<b><u>$1</u></b>').replace(/(\d+) Gold\b/g, '$1 <span class="sq sq--gold"></span>Gold').replace(/(\d+) Silver\b/g, '$1 <span class="sq sq--silver"></span>Silver');
  }
  // key: one help topic, or several joined with commas, shown together in one pop-up.
  function helpBtn(key, label) {
    if (key && key.indexOf(',') >= 0) label = label || D.HELP[key.split(',')[0]].title;
    return key ? '<button type="button" class="icon-btn helpbtn" data-solo-help="' + key + '" aria-label="Rules: ' + esc(label || D.HELP[key].title) + '"><span class="q">?</span></button>' : '';
  }
  function stars(side) { return D.SIDES[side].stars === 1 ? '\u2605' : '\u2605\u2605'; }

  // ---- All steps, or only what is moved on the board ----------------------
  // store.lean: the automa's own book-keeping (their Supply, VP and Blessings) is left to the helper, and only the
  // steps that change the Main Board, or that the human has to act on, are shown.
  function leanHtml(noHelp) {
    var b = function (v, label) { return '<button type="button" data-solo-lean="' + v + '" aria-pressed="' + (!!store.lean === !!v) + '">' + label + '</button>'; };
    return '<div class="lean"><span class="lean-l">Show</span><div class="seg seg--lean" role="group" aria-label="Automa steps shown">' + b(0, 'Every automa step') + b(1, 'Only what to move') + '</div>' + (noHelp ? '' : helpBtn('lean')) + '</div>';
  }
  // The title of a Solo Helper screen, with the Automa Settings button beside it (the only way to the Log, the seed, a new game and the Show choice).
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700"/><circle cx="12" cy="12" r="6.800"/></svg>';
  function headHtml(eyebrow, title, sub) {
    return '<div class="stephead stephead--solo"><div class="txt"><div class="eyebrow">' + eyebrow + '</div><h1>' + title + '</h1>' + (sub ? '<p class="small muted">' + sub + '</p>' : '') + '</div>' +
      '<div class="tools"><button type="button" class="btn setbtn" data-solo="menu">' + GEAR + 'Automa Settings</button></div></div>';
  }
  // The steps to show. A step saved before this choice existed has no mark, so it is always shown.
  function seen(steps) { return store.lean ? steps.filter(function (s) { return s.b === undefined || (s.b && !/^Move (their|the automa\u2019s) Tent/.test(s.b)); }) : steps; }
  function words(s) { return store.lean && typeof s.b === 'string' ? s.b : s.t; }
  var NOTHING = '<p class="lean-none">Nothing to move on the board.</p>';

  // ---- Player colours ----------------------------------------------------
  // Only for showing whose Scribe is whose: yours and the automa's are never the same colour.
  function colourOf(who) {
    var C = D.PLAYER_COLOURS, you = C[store.you] ? store.you : 'teal';
    var opp = C[store.opp] && store.opp !== you ? store.opp : (you === 'red' ? 'teal' : 'red');
    return who === 'you' ? you : opp;
  }
  function setColour(who, id) {
    var other = who === 'you' ? 'opp' : 'you', was = colourOf(who);
    if (colourOf(other) === id) store[other] = was;      // picking the other side's colour swaps the two
    store[who] = id; store[other] = store[other] || colourOf(other);
  }
  // A Worker as a small figure. who: 'you', 'opp' or 'w' (a White Worker), or a colour id.
  function worker(who) {
    var fill = who === 'w' ? '#FFFFFF' : D.PLAYER_COLOURS[D.PLAYER_COLOURS[who] ? who : colourOf(who)][1];
    return '<svg class="wk" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1.5a5.6 5.6 0 0 1 3.6 9.9c3.3 1.7 4.9 6.300 4.9 15.6v1.500h-17v-1.500c0-9.300 1.600-13.900 4.900-15.600A5.600 5.600 0 0 1 12 1.500z" fill="' +
      fill + '" stroke="#2A2018" stroke-width="1.600" stroke-linejoin="round"/></svg>';
  }
  function coloursHtml() {
    var row = function (who, label) {
      return '<div class="cpick"><span>' + label + '</span><div class="cpick-opts" role="group" aria-label="' + label + ' colour">' + Object.keys(D.PLAYER_COLOURS).map(function (id) {
        return '<button type="button" class="cpick-btn" data-solo-colour="' + who + '-' + id + '" aria-pressed="' + (colourOf(who) === id) + '" aria-label="' + D.PLAYER_COLOURS[id][0] + '">' + worker(id) + '</button>';
      }).join('') + '</div></div>';
    };
    return '<div class="solo-panel"><div class="note-head"><b>Player colours</b></div>' + row('you', 'Human') + row('opp', 'Automa') +
      '<p class="small muted">Used to show whose Scribe is on each Scroll Tile.</p></div>';
  }

  // ---- Start screen ------------------------------------------------------
  // The Altar Card side and the Heroes (bottom row of Scroll Tiles, left to right) of the next game: as the seed drew them in Setup.
  function altarId() {
    var ids = D.ALTAR.map(function (a) { return a.id; }), id = A().altar();
    return ids.indexOf(id) >= 0 ? id : ids[0];
  }
  function heroOrder() {
    var all = Object.keys(D.HEROES), byTile = {};
    all.forEach(function (id) { byTile[D.HEROES[id].tile] = id; });
    var o = (A().heroes() || []).map(function (t) { return byTile[t]; });
    return o.length === 3 && all.every(function (id) { return o.indexOf(id) >= 0; }) ? o : all;
  }
  function startHtml() {
    var s = D.SIDES[store.side].start, has = !!store.S;
    return '<div class="solo-start">' +
      headHtml('Solo Mode', 'New solo game', 'The helper draws the automa\u2019s cards, works out the automa\u2019s action and says what to move.') +
      '<div class="solo-panel solo-panel--promos"><div class="note-head"><b>Promos in play</b></div>' + A().packsHtml() + '</div>' +
      '<div class="solo-panel"><div class="note-head"><b>Solo Board side</b></div>' +
      '<div class="seg" role="group" aria-label="Solo Board side">' + ['A', 'B'].map(function (id) {
        return '<button type="button" data-solo-side="' + id + '" aria-pressed="' + (store.side === id) + '">' + stars(id) + '</button>';
      }).join('') + '</div>' +
      '<p class="small muted">' + (store.side === 'A' ? 'The side with 1 star on the brown banner. Use it for first games.' : 'The side with 2 stars: a harder automa.') + '</p></div>' +
      coloursHtml() +
      '<div class="solo-panel solo-panel--setup"><div class="note-head"><b>Set up the automa</b>' + helpBtn('setup') + '</div><ul class="solo-list">' +
      '<li>' + fmt(s.workers + ' Worker' + (s.workers > 1 ? 's' : '') + ', ' + s.silver + ' Silver and ' + s.gold + ' Gold in the automa\u2019s Supply.') + '</li>' +
      '<li>1 Levite: 1 automa Worker from the Main Supply on the bottom space of the automa\u2019s column of the Levite Track, near the bottom-left of the Main Board. The human places 1 the same way.</li>' +
      '<li>2 Gatekeepers: 1 automa Worker from the Main Supply on each of the two corner Gates the human does not take. The helper asks which when the game starts.</li>' +
      '<li>VP Marker on 10. Altar Marker on 0, on top of the human\u2019s. Tent on the top-centre space of the Map.</li>' +
      '<li>Blessing Markers on 0. The automa\u2019s 12 Wall Cards beside the Solo Board.</li>' +
      '<li>The automa holds the Shofar and takes the first turn.</li></ul></div>' +
      A().seedPickHtml() +
      '<div class="solo-actions"><button type="button" class="btn btn--primary btn--big" data-solo="new">Start solo game</button>' +
      (has ? '<button type="button" class="btn btn--big" data-solo="tab-play">Back to the current game</button>'
        : store.setting ? '<button type="button" class="btn btn--big" data-cat="setup">Back to the Setup</button>' : '') + '</div></div>';
  }

  // ---- Game screen -------------------------------------------------------
  // What the automa has, as one even grid: an icon with its number underneath.
  function stats(g) {
    var img = function (id) { return '<img src="img/icons/' + id + '.webp" alt="">'; };
    // One line per group: score and progress, their Supply, their placed Workers, their Blessings.
    return [['VP', g.vp, '<span class="dash-vp">VP</span>'], ['Wall Cards built', g.walls.length, img('building')], ['Altar Track space', g.altar, img('altar')],
      ['Gold', g.gold, img('resources')], ['Silver', g.silver, img('silver')], ['Workers in the automa\u2019s Supply', g.workers, img('workers')],
      ['Levites', g.levites, img('levites')], ['Gatekeepers', g.gatekeepers, img('gatekeepers')], ['Scribes', g.scribes.length, img('scribes')],
      ['Orange Blessing', g.bless.orange, img('blessing-orange')], ['Purple Blessing', g.bless.purple, img('blessing-purple')], ['Red Blessing', g.bless.red, img('blessing-red')]];
  }
  // was: the game before the action just shown. A number that went up is green, one that went down is red.
  function statusHtml(g, was) {
    var old = was ? stats(was) : null;
    return '<div class="dash" aria-label="What the automa has"><div class="dash-head">The automa</div><div class="dash-grid">' +
      stats(g).map(function (x, i) {
        var d = old ? x[1] - old[i][1] : 0;
        return '<span class="dash-it' + (d > 0 ? ' is-up' : d < 0 ? ' is-down' : '') + '" role="img" aria-label="' + x[0] + ': ' + x[1] + (d ? ' (' + (d > 0 ? 'up ' : 'down ') + Math.abs(d) + ')' : '') + '" title="' + x[0] + '">' + x[2] + '<b>' + x[1] + '</b>' +
          (d ? '<span class="dash-d">' + (d > 0 ? '+' : '\u2212') + Math.abs(d) + '</span>' : '') + '</span>';
      }).join('') + '</div></div>';
  }
  // Only what the action just shown changed: the number before it, then what was added or taken away.
  function changesHtml(g, was) {
    var old = stats(was), rows = stats(g).map(function (x, i) {
      var d = x[1] - old[i][1];
      return d ? '<span class="chg-it" role="img" aria-label="' + x[0] + ': ' + old[i][1] + (d > 0 ? ' plus ' : ' minus ') + Math.abs(d) + ' is ' + x[1] + '" title="' + x[0] + '">' + x[2] +
        '<b>' + old[i][1] + '</b><span class="chg-d ' + (d > 0 ? 'chg-up' : 'chg-down') + '">' + (d > 0 ? '+' : '\u2212') + Math.abs(d) + '</span><span class="chg-eq">=</span>' +
        '<b class="chg-now ' + (d > 0 ? 'chg-up' : 'chg-down') + '">' + x[1] + '</b></span>' : '';
    }).join('');
    return rows ? '<div class="dash dash--chg" aria-label="What changed for the automa"><div class="dash-head">The automa</div><div class="chg-list">' + rows + '</div></div>' : '';
  }
  // The Focus Card only matters on screen when it aims the action (which space, or which Scroll Tile).
  // The helper works out the Trade itself, so that part of the card is never shown.
  function usesFocus(steps, question) {
    var aims = function (h) { return h === 'target'; };      // a Scroll Tile is shown on the grid instead
    return steps.some(function (s) { return aims(s.help); }) || !!(question && aims(question.help));
  }
  // The help topics of a set of steps, each once, after any given first: one "?" then covers them all.
  function helpKeys(first, steps) {
    var keys = first.slice();
    steps.forEach(function (s) { if (s.help && keys.indexOf(s.help) < 0) keys.push(s.help); });
    return keys.join(',');
  }
  var TILE_SHAPE = 1.4;      // a Scroll Tile space: width / height
  var TILE = { '': 'empty', you: 'the human\u2019s Scribe', opp: 'the automa\u2019s Scribe', w: 'a White Worker' };
  // The Scroll Tiles as plain spaces, top row first, each Scribe as a Worker in its player's colour.
  // edit: tiles can be tapped. mark: [row, index] of the tile to ring. move: a White Worker's move, { from, to }, drawn as an arrow.
  function gridHtml(t, edit, mark, move) {
    // A tile's centre, in tile widths from the middle of the grid (x) and from the top row (y).
    var at = function (p) { return [p[1] - (t[p[0]].length - 1) / 2, 4 - p[0]]; };
    var arrow = '';
    if (move && move.to) {
      var a = at(move.from), b = at(move.to), dx = b[0] - a[0], dy = b[1] - a[1];
      // A row is 1 / TILE_SHAPE as tall as a tile is wide (the same number as in style.css).
      dy /= TILE_SHAPE;
      arrow = '<span class="tarrow" style="--x:' + a[0] + ';--y:' + a[1] + ';--len:' + Math.sqrt(dx * dx + dy * dy).toFixed(3) +
        ';--turn:' + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1) + 'deg" aria-hidden="true"><i></i></span>';
    }
    return '<div class="tgrid' + (edit ? '' : ' tgrid--small') + '">' + [4, 3, 2, 1].map(function (r) {
      return '<div class="tgrid-row tgrid-row--' + r + '">' + t[r].map(function (v, i) {
        var cls = 'tt' + (v ? ' tt--' + v : '') + (mark && mark[0] === r && mark[1] === i ? ' is-new' : '');
        return edit ? '<button type="button" class="' + cls + '" data-solo-tile="' + r + '-' + i + '"' + (v === 'opp' ? ' disabled' : '') +
          ' aria-label="Row ' + r + ', tile ' + (i + 1) + ': ' + TILE[v] + '">' + (v ? worker(v) : '') + '</button>'
          : '<span class="' + cls + '">' + (v ? worker(v) : '') + '</span>';
      }).join('') + '</div>';
    }).join('') + arrow + '</div>' +
      '<p class="tkey">' + ['you', 'opp', 'w'].map(function (v) { return '<span>' + worker(v) + (v === 'you' ? 'Human' : v === 'opp' ? 'Automa' : 'White Worker') + '</span>'; }).join('') + '</p>';
  }
  // The Temple (1-2 player Temple Mount) with a tappable square over each space. marks: [row, column] spaces to ring.
  function templeHtml(t, edit, marks) {
    var P = D.TEMPLE_AT, cells = '';
    [5, 4, 3, 2, 1].forEach(function (r) {
      for (var i = 0; i < 3; i++) {
        var full = !!t[r][i], isNew = (marks || []).some(function (m) { return m[0] === r && m[1] === i; });
        var cls = 'tc' + (full ? ' is-full' : '') + (isNew ? ' is-new' : ''), pos = ' style="left:' + P.cols[i] + '%;top:' + P.rows[r] + '%"';
        cells += edit ? '<button type="button" class="' + cls + '"' + pos + ' data-solo-temple="' + r + '-' + i + '" aria-pressed="' + full +
          '" aria-label="Row ' + r + ', column ' + (i + 1) + ': ' + (full ? 'filled' : 'empty') + '"></button>' : '<span class="' + cls + '"' + pos + '></span>';
      }
    });
    return '<div class="tmpl' + (edit ? '' : ' tmpl--small') + '"><img src="img/solo/temple.webp" alt="The Temple: 3 columns of 5 spaces">' + cells + '</div>';
  }
  // The Altar Track around a move of the automa's Marker: 1 space before where it stands, and 4 after where it lands.
  // The Marker glows where it stands, an arrow points on, and a faded Marker shows where it lands.
  // Everything is in pixels of img/solo/altar-track.webp at its cut size (3600 x 505): space 0 is the first flame,
  // centred 227px in, and the spaces are 141.67px apart. FLAME is the outline of a space, about its centre.
  var TRACK = { w: 3600, h: 505, x0: 227, step: 425 / 3, y: 235 };
  var FLAME = 'M-20-92C-14-60 62-30 62 30C62 62 45 84 22 92L12 90Q3 74-6 90L-18 92C-45 84-62 62-62 30C-62-10-24-40-20-92Z';
  function altarHtml(a) {
    var T = TRACK, d = a.to - a.from, left = T.x0 + (a.from - 1.5) * T.step, w = (d + 6) * T.step, fill = D.PLAYER_COLOURS[colourOf('opp')][1];
    var x0 = 1.5 * T.step, x1 = x0 + d * T.step, at = function (x) { return ' transform="translate(' + x.toFixed(1) + ' ' + T.y + ') scale(.93)"'; };
    var arc = 'M' + (x0 + 6).toFixed(1) + ' 122Q' + ((x0 + x1) / 2 - 7).toFixed(1) + ' ' + Math.max(20, 70 - d * 22) + ' ' + (x1 - 30).toFixed(1) + ' 118';
    return '<div class="atrack" style="aspect-ratio:' + w.toFixed(1) + '/' + T.h + '" role="img" aria-label="The Altar Track: the automa\u2019s Marker moves from space ' + a.from + ' to space ' + a.to + '">' +
      '<img src="img/solo/altar-track.webp" alt="" style="width:' + (T.w / w * 100).toFixed(2) + '%;left:' + (-left / w * 100).toFixed(2) + '%">' +
      '<svg viewBox="0 0 ' + w.toFixed(1) + ' ' + T.h + '" aria-hidden="true"><defs>' +
      '<marker id="atip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker>' +
      '<filter id="aglow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs>' +
      '<path' + at(x1) + ' d="' + FLAME + '" fill="' + fill + '" fill-opacity=".5" stroke="#fff" stroke-width="7" stroke-dasharray="13 10" stroke-linejoin="round"/>' +
      '<path' + at(x0) + ' d="' + FLAME + '" fill="none" stroke="#FFD24A" stroke-width="34" stroke-linejoin="round" filter="url(#aglow)"/>' +
      '<path' + at(x0) + ' d="' + FLAME + '" fill="none" stroke="#FFE27A" stroke-width="16" stroke-linejoin="round"/>' +
      '<path' + at(x0) + ' d="' + FLAME + '" fill="' + fill + '" stroke="#2A2018" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="' + arc + '" fill="none" stroke="#2A2018" stroke-width="19" stroke-linecap="round"/>' +
      '<path d="' + arc + '" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" marker-end="url(#atip)"/>' +
      '</svg></div>';
  }
  // A Wall Card as it is printed, in its player's colour. who: 'you' or 'opp'.
  function wallSrc(id, who) { return 'walls/' + colourOf(who) + '/' + id; }
  // Character Cards in a row, numbered in order.
  function charOf(id) { return D.CHARACTERS.filter(function (x) { return x.id === id; })[0]; }
  function stripHtml(ids, plain) {
    return '<div class="cardstrip">' + ids.map(function (id, i) {
      return '<span class="cs"><img src="img/cards/' + id + '.webp" alt="' + (plain ? '' : (i + 1) + ': ') + charOf(id).name + '">' + (plain ? '' : '<b>' + (i + 1) + '</b>') + '</span>'; }).join('') + '</div>';
  }
  function picOf(s) { return s.grid ? gridHtml(s.grid.t, false, s.grid.mark, s.grid.move) : s.temple ? templeHtml(s.temple.t, false, s.temple.marks) : ''; }
  // noPic: the step's picture is drawn elsewhere (beside the steps that follow it).
  function stepLi(s, withHelp, noPic) {
    return '<li class="step step--' + s.kind + '">' + (s.hero ? '<img class="step-thumb" src="img/tiles/' + D.HEROES[s.hero].tile + '.webp" alt="">' : '') + '<span class="t">' + fmt(words(s)) + '</span>' + (withHelp ? helpBtn(s.help) : '') + '</li>' +
      (s.wall ? '<li class="step step--grid step--pic"><img class="wallpic" src="img/' + wallSrc(s.wall, s.kind === 'you' ? 'you' : 'opp') + '.webp" alt=""></li>' : '') +
      (s.cards ? '<li class="step step--grid step--pic">' + stripHtml(s.cards, s.plain) + '</li>' : '') + (s.altar ? '<li class="step step--grid step--altar">' + altarHtml(s.altar) + '</li>' : '') + (noPic ? '' :
      (s.grid ? '<li class="step step--grid">' + gridHtml(s.grid.t, false, s.grid.mark, s.grid.move) + '</li>' : '') +
      (s.temple ? '<li class="step step--grid">' + templeHtml(s.temple.t, false, s.temple.marks) + '</li>' : ''));
  }
  // An automa turn on the play screen, in the order it is carried out: the Trade, then the Scheme Card.
  // Each part has its piece of card on the left and what to do on the right.
  // rows: what happened to each row of the Scheme Card so far.
  // qHtml: the question the turn is waiting on, shown in the part that asks it.
  function turnHtml(steps, rows, focus, scheme, question, qHtml, cardsOnly) {
    var f = D.FOCUS[focus];
    // Only what to move: no cards, no headings, no parts. Just the steps, with their pictures.
    if (store.lean && !question && !cardsOnly) return leanList(steps, false);
    steps = seen(steps);
    var of = function (sec) { return steps.filter(function (s) { return (s.sec || '') === sec; }); };
    var list = function (sec) {
      var li = of(sec).map(function (s) { return stepLi(s, false); }).join('');
      return li ? '<ol class="steps-list">' + li + '</ol>' : '';
    };
    var shade = (rows || []).map(function (r, i) {
      return '<span class="srow srow--' + i + (r.ok ? ' is-taken' : ' is-skipped') + '">' + (r.ok ? '' : '<b>' + esc(r.why) + '</b>') + '</span>';
    }).join('');
    // Once a row is taken, the rows under it play no part in this turn: fade them, with no words.
    if (rows && rows.length && rows[rows.length - 1].ok) for (var k = rows.length; k < 3; k++) shade += '<span class="srow srow--' + k + ' is-later"></span>';
    // While a row is still being worked out, the rows under it are not in play yet either.
    else if (question && question.sec === 'scheme') for (var m = (rows || []).length + 1; m < 3; m++) shade += '<span class="srow srow--' + m + ' is-later"></span>';
    var part = function (n, sec, media, first) {
      var q = question && question.sec === sec ? qHtml : '';
      // On a narrow screen a part with a question or two cards puts its cards in a row and the rest underneath.
      // The card keeps its steps beside it. A picture among the steps (Scroll Tiles, Temple) goes on the left of
      // the steps that follow it. The question comes last. Only two cards, or a question with no steps yet,
      // put the cards in a row with everything else underneath.
      var all = of(sec), at = -1;
      all.some(function (s, k) { if (s.grid || s.temple) { at = k; return true; } return false; });
      var ol = function (arr) { var li = arr.map(function (s) { return stepLi(s, false, true); }).join(''); return li ? '<ol class="steps-list">' + li + '</ol>' : ''; };
      // The Scroll Tiles go full width under the card and all of its steps; the Temple keeps its later steps beside it.
      var wide = at >= 0 && !!all[at].grid;
      var before = at < 0 || wide ? all : all.slice(0, at + 1), after = at < 0 || wide ? [] : all.slice(at + 1);
      var stack = (sec === 'scheme' && aim) || (q && !all.length);
      return '<section class="turn-sec' + (stack ? ' turn-sec--stack' + (all.length ? '' : ' turn-sec--center') : '') + '"><h3><span>' + n + '. ' + SECTIONS[sec] + '</span>' + helpBtn(helpKeys(first, all)) + '</h3>' +
        '<div class="turn-media">' + media + '</div><div class="turn-steps">' + (ol(before) || (store.lean && !q ? NOTHING : '')) + '</div>' +
        (at < 0 ? '' : '<div class="turn-pic' + (wide ? ' turn-pic--wide' : '') + '"><div class="turn-pic-img">' + picOf(all[at]) + '</div>' + ol(after) + '</div>') +
        (q ? '<div class="turn-q">' + q + '</div>' : '') + '</section>';
    };
    var picks = steps.some(function (s) { return s.help === 'pick'; });      // the Focus Card chose between tiles
    // Once a row is taken the card is cut off just under it: the rows below play no part in this turn.
    // (The number is how far down the card that row ends.)
    var taken = rows && rows.length && rows[rows.length - 1].ok ? rows.length : 0, cut = taken === 1 ? 0.375 : taken === 2 ? 0.655 : 0;
    var qs = question ? question.sec : '', aim = usesFocus(steps, question), trade = list('trade') || qs === 'trade', started = trade || list('scheme') || (rows || []).length || qs === 'scheme';
    // In the question pop-up only the Focus Card is shown, and only when the question is about where it points.
    if (cardsOnly) return question && question.help === 'target' ? '<div class="qcards"><button type="button" class="pcard pcard--btn" data-solo="fullcard" aria-label="Show the full Focus Card">' +
      '<img src="img/solo/focus-' + focus + '.webp" alt="Focus Card: ' + esc(f.name + ', ' + L.dirWords(f)) + '">' +
      '<span class="srow srow--trades is-later"></span>' + aimMark(f) + '<span class="fsnip-more" aria-hidden="true">Full card</span></button></div>' : '';
    return (cardsOnly ? '' : list('')) +
      (trade ? part(1, 'trade', snippet(focus, 'trade', 'the Trades of the ' + f.name + ' card'), ['trade']) : '') +
      (started ? part(trade ? 2 : 1, 'scheme',
        '<button type="button" class="pcard pcard--btn' + (cut ? ' pcard--cut" style="aspect-ratio:508/' + Math.round(792 * cut) : '') + '" data-solo="fullscheme" aria-label="Show the full Scheme Card">' +
        '<span class="pcard-in"><img src="img/solo/scheme-' + scheme + '.webp" alt="Scheme Card">' + shade + '</span><span class="fsnip-more" aria-hidden="true">Full card</span></button>' +
        (aim ? '<button type="button" class="pcard pcard--btn" data-solo="fullcard" aria-label="Show the full Focus Card">' +
          '<img src="img/solo/focus-' + focus + '.webp" alt="Focus Card: ' + esc(f.name + ', ' + L.dirWords(f)) + '">' +
          '<span class="srow srow--trades is-later"></span>' + aimMark(f) + '<span class="fsnip-more" aria-hidden="true">Full card</span></button>'
          : picks ? '<button type="button" class="btn btn--small" data-solo="fullcard">Focus Card</button>' : ''), aim || picks ? ['scheme', 'focus'] : ['scheme']) : '');
  }
  // A ring round the black box of a Focus Card and an arrow along the wall, the way they go from that Gate.
  function aimMark(f) {
    var ring = D.GATE_RING, n = ring.length, at = D.FOCUS_BOX[f.id];
    var to = D.FOCUS_BOX[ring[(ring.indexOf(f.id) + (f.dir === 'cw' ? 1 : n - 1)) % n]];
    var dx = to[0] - at[0], dy = to[1] - at[1];
    var turn = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 180) : (dy > 0 ? 90 : 270);
    return '<span class="aim" style="left:' + at[0] + '%;top:' + at[1] + '%;--turn:' + turn + 'deg" aria-hidden="true"><i class="aim-ring"></i>' +
      '<svg class="aim-arrow" viewBox="0 0 44 26"><path d="M3 9h21V3l17 10-17 10v-6H3z"/></svg></span>';
  }
  // One part of the Focus Card: 'aim' (the Gate and the arrow) or 'trade' (the two Trades). Tapping it shows the whole card.
  function snippet(focus, part, alt) {
    return '<button type="button" class="pcard fsnip fsnip--' + part + '" data-solo="fullcard" aria-label="Show the full Focus Card">' +
      '<img src="img/solo/focus-' + focus + '.webp" alt="Focus Card: ' + esc(alt) + '"><span class="fsnip-more" aria-hidden="true">Full card</span></button>';
  }
  var SECTIONS = { trade: 'Trade', scheme: 'Scheme Card' };
  function leanList(steps, withHelp) {
    var v = seen(steps), moves = v.filter(function (s) { return s.altar; });
    // Several moves of the Altar Marker in one turn are one move on the table.
    if (moves.length > 1) {
      var n = moves[moves.length - 1].altar.to - moves[0].altar.from, to = moves[moves.length - 1].altar.to;
      var one = { kind: 'do', help: 'altar', t: 'Move the automa\u2019s Altar Marker ' + n + ' spaces, to space ' + to + '.', altar: { from: moves[0].altar.from, to: to } };
      v = v.filter(function (s) { return !s.altar || s === moves[0]; }).map(function (s) { return s === moves[0] ? one : s; });
    }
    return v.length ? '<div class="lean-steps"><ol class="steps-list">' + v.map(function (s) { return stepLi(s, withHelp); }).join('') + '</ol></div>' : NOTHING;
  }
  function stepsHtml(steps, rows, scheme, withHelp, focus) {
    if (store.lean) return leanList(steps, withHelp);
    var out = '', sec = null, open = false;
    var close = function () { if (open) { out += '</ol>'; open = false; } };
    var skipped = function () {
      return (rows || []).map(function (r, i) {
        // On the play screen the reason sits on the card itself; the Log has no card, so it gets a line.
        return r.ok || withHelp ? '' : '<p class="skip">Row ' + (i + 1) + ': ' + esc(r.why) + '.</p>';
      }).join('');
    };
    var heads = false, any = steps.length > 0;
    steps = seen(steps);
    steps.forEach(function (s) {
      if (s.sec && s.sec !== sec) {
        close(); sec = s.sec; heads = true;
        out += '<h3>' + SECTIONS[sec] + '</h3>' + (sec === 'scheme' ? skipped() : '') +
          (sec === 'trade' && focus ? snippet(focus, 'trade', 'the Trades of the ' + D.FOCUS[focus].name + ' card') : '');
      }
      if (!open) { out += '<ol class="steps-list">'; open = true; }
      out += stepLi(s, withHelp);
    });
    close();
    // A turn that stopped at a question before the Scheme Card produced anything still shows why rows were skipped.
    if (rows && rows.length && scheme && sec !== 'scheme') out += '<h3>' + SECTIONS.scheme + '</h3>' + skipped();
    void heads;
    if (any && !steps.length) out += NOTHING;
    return out;
  }
  // Anything that is not an automa turn (Sabbath, scoring): its steps under one title with one "?".
  function otherHtml(title, steps) {
    return '<div class="note-head"><div class="eyebrow">' + esc(title) + '</div>' + helpBtn(helpKeys([], seen(steps))) + '</div>' + stepsHtml(steps, null, false, false);
  }
  // How a question's answers are laid out: short ones as equal buttons in even rows.
  // Answer buttons are all as wide as the longest answer needs, no wider, and sit centred.
  // --ch: letters in the longest answer. --n / --h: how many fit on one line / on each of two even lines.
  function optsClass(options) {
    var n = options.length, longest = Math.max.apply(null, options.map(function (o) { return o.label.length; }));
    var num = longest < 3;
    if (options[0].icon) return ' opts--icon';
    if (options[0].img) return ' opts--cards' + (options[0].tall ? ' opts--tall' : '');
    return (num ? ' opts--num' : ' opts--text') + (n === 2 && !num ? ' opts--pair' : '') + '" style="--ch:' + longest + ';--n:' + n + ';--h:' + (n <= 4 ? n : Math.ceil(n / 2));
  }
  function questionHtml(q, canBack) {
    var btn = function (o) {
      // An answer that is a symbol on the board is shown as that symbol.
      var face = o.icon ? '<img src="img/icons/' + o.icon + '.webp" alt="' + esc(o.label) + '">' : o.img ? '<img src="img/' + (o.img.indexOf('walls/') ? o.img : wallSrc(o.v, /^hWall/.test(q.id) ? 'you' : 'opp')) + '.webp" alt=""><span>' + esc(o.label) + '</span>' : esc(o.label), tip = o.icon ? ' title="' + esc(o.label) + '"' : '';
      return q.multi
        ? '<button type="button" class="opt" data-solo-tick="' + o.v + '" aria-pressed="' + (picked.indexOf(o.v) >= 0) + '"' + tip + '>' + face + '</button>'
        : '<button type="button" class="opt" data-solo-answer="' + esc(JSON.stringify(o.v)) + '"' + tip + '>' + face + '</button>';
    };
    // zero: the answer 0 goes under its own line of explanation, beside the last answer.
    var main = q.zero ? q.options.filter(function (o) { return o.v !== 0; }) : q.options, opts = main.map(btn).join('');
    // Where to look, then the question itself on a line of its own.
    var parts = /^(.+[.!]) ([^.!?]+\?)$/.exec(q.text);
    var text = parts ? '<span class="q-lead">' + fmt(parts[1]) + '</span><span class="q-ask">' + fmt(parts[2]) + '</span>' : fmt(q.text);
    var other = q.other ? '<button type="button" class="btn opt-other" data-solo-answer="' + esc(JSON.stringify(q.other.v)) + '">' + esc(q.other.label) + '</button>' : '';
    return '<div class="solo-q" id="solo-q"><div class="note-head"><b>' + text + '</b>' + helpBtn(q.help) + '</div>' +
      (q.note ? '<p class="small muted">' + fmt(q.note) + '</p>' : '') +
 (q.grid ? gridHtml(tiles || q.grid, true) : q.temple ? templeHtml(temple || q.temple, true)
        : q.zero ? '<div class="q-answers"><div class="opts' + optsClass(main) + '">' + opts + '</div></div><p class="small muted q-zero">' + fmt(q.zero) + '</p>' +
          '<div class="q-answers"><div class="opts' + optsClass([q.options[0]]) + '">' + btn(q.options[0]) + '</div>' + other + '</div>'
        : '<div class="q-answers"><div class="opts' + optsClass(q.options) + '">' + opts + '</div>' + other + '</div>') +
      (q.grid || q.temple ? other : '') +
      '<div class="q-foot">' +
      (q.grid ? '<button type="button" class="btn btn--yes" data-solo="tiles">Confirm</button>' : '') +
      (q.temple ? '<button type="button" class="btn btn--yes" data-solo="templeok">Confirm</button>' : '') +
      (q.multi ? '<button type="button" class="btn btn--yes" data-solo="ticks"' + ((q.count ? picked.length === q.count : picked.length) ? '' : ' disabled') + '>Done' + (q.count ? ' (' + picked.length + ' of ' + q.count + ')' : '') + '</button>' : '') +
      (canBack ? '<button type="button" class="btn" data-solo="back">Previous question</button>' : '') +
      '<button type="button" class="btn btn--cancel" data-solo="undo">Cancel</button></div></div>';
  }
  function whoFirst(g) {
    return g.first === 'opp' ? 'The automa has the Shofar: the automa takes the first turn each day.' : 'The human has the Shofar: the human takes the first turn each day.';
  }
  var EVENTS = ['paid', 'connected', 'youFilled', 'hWall', 'hBig'];
  // One human turn follows each automa turn (and opens the day when the human has the Shofar).
  function turnKey(g) { return g.round + '-' + g.turn + '-' + g.phase; }
  function yoursHtml() {
    var list = store.S.g.hw ? YOURS.concat([['hWall', 'The human built a Wall', 'The helper shows the 3 Wall Cards the seed draws for the human.', 'solo/ev-wall-' + colourOf('you')]]) : YOURS;
    // A Scroll Tile in this setup that changes the human's cards: offered until the human has a Scribe on it.
    var hc = store.S.g.hc;
    if (hc && hc.bigTile && !hc.big) list = list.concat([['hBig', 'The human placed a Scribe on this Scroll Tile', 'The human\u2019s hand is 1 card larger from now on.', 'tiles/w18']]);
    // Each thing to log is a tile with a small picture of it.
    return '<div class="yours">' + list.map(function (y) {
      return '<button type="button" class="btn yours-btn" data-solo-event="' + y[0] + '"><span class="yours-pic"><img src="img/' + y[3] + '.webp" alt=""></span>' +
        '<span class="yours-txt"><b>' + y[1] + '</b><span class="small muted">' + y[2] + '</span></span></button>';
    }).join('') + '</div>';
  }
  // fin: the human has finished the turn. Only then is the Character Card to draw shown, so it cannot sway the turn.
  function humanHtml(fin) {
    if (fin) return '<div class="solo-panel" id="solo-human"><div class="note-head"><div class="eyebrow">Human turn finished</div>' + helpBtn('yours') + '</div>' +
      '<p class="hplay-q">Which Character Card did the human play this turn?</p><div class="hplay">' + L.humanHand(store.S.g).map(function (id) {
        return '<button type="button" class="opt hplay-c" data-solo-played="' + id + '" aria-pressed="' + (store.hplayed === id) + '"><img src="img/cards/' + id + '.webp" alt=""><span>' + charOf(id).name + '</span></button>';
      }).join('') + '</div>' + drawHtml() + '</div>';
    return '<div class="solo-panel" id="solo-human"><div class="note-head"><div class="eyebrow">Human turn</div>' + helpBtn('yours') + '</div>' +
      '<p class="small muted">Take the human\u2019s turn on the table. If any of these happened, tap it so the automa gets what it is owed.</p>' + yoursHtml() + '</div>';
  }
  // In a game where the seed draws the human's cards: the Character Card to draw at the end of this human turn.
  function drawHtml() {
    var g = store.S.g, ids = L.humanDraw(g);
    if (!g.hc) return '';
    return '<div class="hdraw">' + (ids.length ? ids.map(function (id) { return '<img src="img/cards/' + id + '.webp" alt="">'; }).join('') +
      '<p><b>Draw</b>The human draws the ' + ids.map(function (id) { return charOf(id).name; }).join(' and the ') + ', as the seed decides.</p>'
      : '<p><b>Draw</b>The human\u2019s Draw Pile is empty, so there is no Character Card to draw.</p>') + '</div>';
  }
  function playHtml() {
    var S = store.S, g = S.g, p = S.pending, last = S.last, n = L.next(S), body = '';
    var head = g.phase === 'over' ? 'Game over' : 'Round ' + g.round + ' of ' + D.ROUNDS;
    var sub = g.phase === 'turn' ? (g.turn ? g.turn + ' of ' + D.TURNS + ' automa turns taken.' : '')
      : g.phase === 'prepare' ? 'All 6 automa turns are taken. Finish the human\u2019s turns, then prepare for the Sabbath.'
        : g.phase === 'over' ? 'The automa finished on ' + g.vp + 'VP. The human wins by scoring more; if tied, only as the Altar Leader.' : '';
    var human = !p && store.human === turnKey(g);
    // With seed-drawn human cards the turn is finished first, and only then is the card to draw shown.
    var fin = human && !!g.hc && store.hdone === turnKey(g), ask = human && !!g.hc && !fin;
    // The card the human played must be picked before the game moves on.
    var need = fin && L.humanHand(g).indexOf(store.hplayed) < 0;
    var top = '';
    if (p) {
      // Questions are asked in a pop-up (see syncQ); the action is shown here once every answer is in.
      top = statusHtml(g);
    } else {
      // Between automa turns comes the human's turn: a step for logging what the human did that affects the automa.
      var wasEvent = !!last && EVENTS.indexOf(last.kind) >= 0;
      // (When the human took the first turn of the Round, the automa's 6th turn ends it: no human turn follows.)
      var owed = !human && g.phase !== 'over' && ((!!last && last.kind === 'turn' && !(g.first === 'you' && g.turn >= D.TURNS)) || (g.phase === 'turn' && g.turn === 0 && g.first === 'you'));
      var show = last && (!human || wasEvent), was = show && S.history.length ? JSON.parse(S.history[S.history.length - 1]) : null;
      top = show && was ? '' : human ? '' : statusHtml(g);
      body = (show ? '<div class="solo-panel solo-result">' +
        (last.focus ? '<div class="eyebrow">' + esc(last.title) + '</div>' + turnHtml(last.steps, last.rows, last.focus, last.scheme) : otherHtml(last.title, last.steps)) + '</div>' : '') +
        (show && was ? statusHtml(g, was) : '') +
        (human ? humanHtml(fin) : '') +
        '<div class="solo-actions">' +
        (owed ? '<button type="button" class="btn btn--primary btn--big" data-solo="human">Next human turn</button>'
          : ask ? '<button type="button" class="btn btn--primary btn--big" data-solo="hdone">Finished human turn</button>'
          : n ? '<button type="button" class="btn btn--primary btn--big" data-solo="go"' + (need ? ' disabled' : '') + '>' + esc(n.label) + '</button>'
            : '<button type="button" class="btn btn--primary btn--big" data-solo="tab-new">New solo game</button>') +
        '<button type="button" class="btn btn--big" data-solo="undo"' + (S.history.length || fin ? '' : ' disabled') + '>Undo</button></div>';
    }
    // The title belongs to the column under it, so it sits inside that column and lines up with it.
    return '<div class="solo-play"><div class="solo-main">' +
      headHtml('Solo Mode ' + stars(g.side), head, sub ? esc(sub) : '') +
      top + body + '</div></div>';
  }
  function logHtml() {
    var log = store.S ? store.S.g.log : [];
    return log.length ? '<div class="solo-log">' + log.map(function (e) {
      return '<div class="solo-panel"><div class="eyebrow">' + esc(e.title) + '</div>' +
        (e.focus && !store.lean ? '<p class="small muted">Focus Card: ' + D.FOCUS[e.focus].name + '. Scheme Card row ' + (e.rows.length) + '.</p>' : '') +
        stepsHtml(e.steps, e.rows, !!e.focus, false) + '</div>';
    }).join('') + '</div>' : '<p class="muted">Nothing has happened yet.</p>';
  }

  function html() {
    var tab = store.S ? store.tab : 'new';
    setTimeout(syncQ, 0);
    return '<div class="setup solo">' + A().navHtml('solo', '') + (tab === 'new' ? startHtml() : playHtml()) + '</div>';
  }

  // ---- Dialogs -----------------------------------------------------------
  // The question pop-up: every question of an action is asked here, one after another, and it closes when
  // the last one is answered. Only then does the page show what the automa did.
  function qDialog() {
    var d = document.getElementById('dlg-solo-q');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'dlg-solo-q'; d.className = 'dlg dlg--q'; d.setAttribute('aria-labelledby', 'dlg-solo-q-title');
      d.innerHTML = '<div class="dlg-head"><h2 id="dlg-solo-q-title"></h2></div><div class="dlg-scroll" id="dlg-solo-q-body"></div>';
      d.addEventListener('cancel', function (e) { e.preventDefault(); });      // Esc does not lose the question; Cancel undoes
      document.body.appendChild(d);
    }
    return d;
  }
  function syncQ() {
    var S = store.S, p = S && S.pending, on = !!p && store.tab === 'play' && !!document.querySelector('.solo-play'), d = qDialog();
    if (!on) { if (d.open) d.close(); return; }
    var res = p.res, body = document.getElementById('dlg-solo-q-body'), at = body.scrollTop;
    document.getElementById('dlg-solo-q-title').textContent = res.title;
    body.innerHTML = (p.kind === 'turn' && res.question.sec ? turnHtml(res.steps, res.rows, p.base.focus, p.base.scheme, res.question, '', true) : '') +
      questionHtml(res.question, p.answers.length > 0);
    if (!d.open) d.showModal(); else body.scrollTop = at;
  }

  // ---- The solo game menu ---------------------------------------------------
  // One pop-up for the menu and for what each of its entries shows.
  var CLOSE = '<button type="button" class="icon-btn" data-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3 15 15M15 3 3 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button>';
  var MENU = [['log', 'Automa Log'], ['seed', 'Seed Details'], ['newgame', 'New Solo Game'], ['lean', 'Automa Details to show']];
  function menuDlg(title, body, kind) {
    var d = document.getElementById('dlg-solo-menu');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'dlg-solo-menu'; d.setAttribute('aria-labelledby', 'dlg-solo-menu-title');
      d.innerHTML = '<div class="dlg-head"><h2 id="dlg-solo-menu-title"></h2>' + CLOSE + '</div><div class="dlg-scroll" id="dlg-solo-menu-body"></div>';
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      document.body.appendChild(d);
    }
    d.className = 'dlg dlg--menu dlg--menu-' + kind; d.dataset.kind = kind;
    document.getElementById('dlg-solo-menu-title').textContent = title;
    var b = document.getElementById('dlg-solo-menu-body'), at = b.scrollTop;
    b.innerHTML = body;
    if (!d.open) d.showModal(); else b.scrollTop = at;
    return b;
  }
  function showMenu() {
    menuDlg('Automa Settings', '<div class="q-foot q-foot--stack">' + MENU.map(function (m) {
      return '<button type="button" class="btn" data-solo="menu-' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>', 'list');
  }
  function showLog() {
    var b = menuDlg('Automa Log', logHtml(), 'log');
    b.scrollTop = b.scrollHeight;      // it runs from the first turn down to the latest, and opens at the latest
  }
  function showSeed() {
    var code = store.S ? store.S.g.seed : store.setting ? A().seed() : null;
    menuDlg('Seed Details', code ? A().seedHtml(code) + '<p class="small muted">Anyone who enters this seed gets the same Setup and the same automa cards, turn by turn.</p>'
      : '<p class="muted">' + (store.S ? 'This solo game was started without a seed.' : 'No solo game has been started yet.') + '</p>', 'seed');
  }
  function showLean() {
    var h = D.HELP.lean;
    menuDlg('Automa Details to show', leanHtml(true) + h.rule.map(function (t) { return '<p>' + A().rich(t) + '</p>'; }).join(''), 'lean');
  }
  function closeMenu() { var d = document.getElementById('dlg-solo-menu'); if (d && d.open) d.close(); }

  // key: one help topic, or several joined with commas. The first gives the title; the rest follow under their own headings.
  function showHelp(key) {
    var keys = key.split(',');
    document.getElementById('dlg-tile-title').textContent = D.HELP[keys[0]].title;
    document.getElementById('dlg-tile-body').innerHTML = keys.map(function (k, i) {
      var h = D.HELP[k];
      return (i ? '<h3 class="help-h">' + esc(h.title) + '</h3>' : '') + h.rule.map(function (t) { return '<p>' + A().rich(t) + '</p>'; }).join('') +
        '<p class="src-line">' + esc(h.page) + '</p>' + A().clarHtml(h.notes);
    }).join('');
    if (!document.getElementById('dlg-tile').open) document.getElementById('dlg-tile').showModal();
    document.getElementById('dlg-tile-body').scrollTop = 0;
  }
  // One row of a Scheme Card in words: what they need to have, then what they do.
  function rowWords(row) {
    var need = [];
    [['w', 'Workers'], ['g', 'Gold']].forEach(function (k) {
      var r = row.need && row.need[k[0]];
      if (r) need.push((r[0] === 0 ? '0 or ' + r[1] : r[0] + '+') + ' ' + k[1]);
    });
    var gain = row.gain ? L.rewardText(row.gain) : '';
    var act = row.act === 'gain' ? (row.pay ? 'pay ' + row.pay + ' Gold and gain ' : 'gain ') + gain + '.'
      : D.ACT_NAMES[row.act].replace(/^Scribe/, 'Place a Scribe') + (gain ? ', then gain ' + gain : '') + '.';
    return (need.length ? 'If the automa has ' + need.join(' and ') + ': ' : 'Otherwise: ') + act.charAt(0).toLowerCase() + act.slice(1);
  }
  // The whole card of the turn in progress or just taken: 'focus' or 'scheme', with nothing covered.
  function showCard(kind) {
    var S = store.S, t = S.pending && S.pending.kind === 'turn' ? S.pending.base : S.last, id = t && t[kind];
    if (!id) return;
    var f = kind === 'focus' ? D.FOCUS[id] : null;
    document.getElementById('dlg-tile-title').textContent = f ? 'Focus Card: ' + f.name : 'Scheme Card';
    var pic = '<img class="fullcard" src="img/solo/' + kind + '-' + id + '.webp" alt="' + (f ? 'Focus Card: ' + esc(f.name) : 'Scheme Card') + '">';
    // The Scheme Card can explain itself: a "?" covers each row with what it means.
    if (!f) pic = '<div class="cardwrap">' + pic + D.SCHEME[id].rows.map(function (row, i) {
      return '<span class="srow srow--' + i + ' is-explain"><b>' + esc(rowWords(row)) + '</b></span>';
    }).join('') + '<button type="button" class="icon-btn helpbtn cardwrap-q" data-solo="explain" aria-pressed="false" aria-label="Explain each row"><span class="q">?</span></button></div>';
    document.getElementById('dlg-tile-body').innerHTML = pic +
      '<p class="small muted">' + (f ? 'The arrow points ' + esc(L.dirWords(f)) + '.' : 'The automa takes the top-most row it can complete.') + '</p>';
    document.getElementById('dlg-tile').showModal();
  }
  var YOURS = [['paid', 'The human paid the automa Silver', 'A Gatekeeper fee at a Gate the automa holds, or for branching off the automa\u2019s Scribes.', 'solo/ev-paid'],
    ['connected', 'The human connected a Wall and a Gate, and the automa owns that Wall or that Gate', 'Log it only then: the automa gains the connection reward too.', 'solo/ev-connected'],
    ['youFilled', 'The human filled a Temple Sector', 'The automa gains Silver for its Levites, and perhaps 2VP.', 'solo/ev-filled']];
  // Shown once when a game starts: what to log on the human's turns.
  function showReminder() {
    tileDlg('Remember the human\u2019s turns', '<p>On each <b>Human turn</b> step, log when the human:</p>' +
      '<ul class="solo-list"><li>pays the automa Silver: a Gatekeeper fee at a Gate the automa holds, or for branching off the automa\u2019s Scribes</li>' +
      '<li>connects a Wall and a Gate, but only when the automa owns that Wall or that Gate</li><li>fills a Temple Sector</li></ul>' +
      '<div class="q-foot"><button type="button" class="btn btn--yes" data-solo="shofar">Got it</button></div>');
  }
  function tileDlg(title, body) {
    document.getElementById('dlg-tile-title').textContent = title;
    document.getElementById('dlg-tile-body').innerHTML = body;
    if (!document.getElementById('dlg-tile').open) document.getElementById('dlg-tile').showModal();
  }
  // A game is still running: starting another one replaces it.
  // from: 'start' (Start solo game was pressed) or 'menu'.
  function showReplace(from) {
    tileDlg('Start a new solo game?', '<p>A solo game is still in progress. A new game <b>replaces</b> it, and it cannot be brought back.</p>' +
      '<div class="q-foot q-foot--stack"><button type="button" class="btn btn--yes" data-solo="new-yes" data-from="' + from + '">Start a new game</button>' +
      '<button type="button" class="btn" data-solo="keep">Continue the current game</button>' +
      '<button type="button" class="btn btn--cancel" data-close>Cancel</button></div>');
  }
  // The four corner Gates, where they sit on the Main Board. who: { gate: 'you' | 'opp' }. pick: the Gates can be tapped.
  var CORNERS = [['sheep', 'tl'], ['horse', 'tr'], ['old', 'bl'], ['fountain', 'br']];
  function cornersHtml(who, pick) {
    return '<div class="gk"><span class="gk-wall" aria-hidden="true"></span><span class="gk-mid" aria-hidden="true">Main Board</span>' + CORNERS.map(function (c) {
      var w = who[c[0]], name = D.GATES[c[0]].name, inner = '<span class="gk-fig">' + (w ? worker(w) : '') + '</span><b>' + name.replace(' Gate', '') + '<br>Gate</b>';
      var cls = 'gk-gate gk-gate--' + c[1] + (w ? ' is-' + w : '');
      return pick ? '<button type="button" class="' + cls + '" data-solo-corner="' + c[0] + '" aria-pressed="' + (w === 'you') + '" aria-label="' + name + (w ? ': the human\u2019s Gatekeeper' : '') + '">' + inner + '</button>'
        : '<span class="' + cls + '" role="img" aria-label="' + name + ': ' + (w === 'you' ? 'the human' : 'the automa') + '">' + inner + '</span>';
    }).join('') + '</div>';
  }
  function gkKey(list) {
    return '<p class="tkey">' + list.map(function (v) { return '<span>' + worker(v) + (v === 'you' ? 'Human' : 'Automa') + '</span>'; }).join('') + '</p>';
  }
  // First start pop-up: which two corner Gates hold the human's Gatekeepers.
  function showCorners() {
    var who = {};
    corners.forEach(function (id) { who[id] = 'you'; });
    tileDlg('The human\u2019s Gatekeepers', '<p>Place the human\u2019s 2 Gatekeepers on any 2 corner Gates, then tap those 2 Gates here.</p>' + cornersHtml(who, true) +
      '<div class="q-foot"><button type="button" class="btn btn--yes" data-solo="corners-ok"' + (corners.length === 2 ? '' : ' disabled') + '>Confirm</button>' +
      '<button type="button" class="btn btn--cancel" data-close>Cancel</button></div>');
  }
  // Second start pop-up: the automa's Gatekeepers go on the other two.
  function showAutomaCorners() {
    var who = store.S.g.corners, theirs = CORNERS.map(function (c) { return c[0]; }).filter(function (id) { return who[id] === 'opp'; });
    tileDlg('The automa\u2019s Gatekeepers', '<p>Place 1 of the automa\u2019s Workers from the Main Supply on each of the other 2 corner Gates: the <b>' +
      D.GATES[theirs[0]].name + '</b> and the <b>' + D.GATES[theirs[1]].name + '</b>.</p>' + cornersHtml(who, false) + gkKey(['you', 'opp']) +
      '<div class="q-foot"><button type="button" class="btn btn--yes" data-solo="reminder">Done</button></div>');
  }
  // The last start pop-up: who has the Shofar.
  function showShofar() {
    var opp = store.S.g.first === 'opp';
    document.getElementById('dlg-tile-title').textContent = opp ? 'The automa goes first' : 'The human goes first';
    document.getElementById('dlg-tile-body').innerHTML = '<p>' + (opp ? 'The automa has the <b>Shofar</b>, so the automa takes the first turn of the Round.' : 'The human has the <b>Shofar</b>, so the human takes the first turn of the Round.') + '</p>' +
      '<div class="q-foot"><button type="button" class="btn btn--yes" data-close>Got it</button></div>';
  }

  // ---- Clicks ------------------------------------------------------------
  function done(scroll) {
    picked = []; tiles = null; temple = null;
    save(); A().render();
    var q = document.getElementById('solo-q');
    if (q && scroll !== false) q.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function inProgress() { return !!store.S && store.S.g.phase !== 'over'; }
  function startNow() {
    okNew = false; store.S = null; store.setting = true; store.tab = 'play'; store.human = null;
    picked = []; tiles = null; temple = null; save();
    A().startSetup();
  }
  // Returns true when the click was for this section.
  function click(d) {
    var S = store.S;
    if (d.soloHelp) { showHelp(d.soloHelp); return true; }
    if (d.soloLean) {
      var md = document.getElementById('dlg-solo-menu'), inMenu = md && md.open;
      store.lean = d.soloLean === '1'; save(); A().render();
      if (inMenu) showLean();
      return true;
    }
    if (d.soloCorner) {
      // Tapping a third Gate lets go of the first one tapped.
      var ci = corners.indexOf(d.soloCorner);
      if (ci >= 0) corners.splice(ci, 1); else { corners.push(d.soloCorner); if (corners.length > 2) corners.shift(); }
      showCorners(); return true;
    }
    if (d.soloSide) { store.side = d.soloSide; save(); A().reseed(); done(); return true; }
    if (d.soloAnswer !== undefined) { L.answer(S, JSON.parse(d.soloAnswer)); done(); return true; }
    if (d.soloTick) {
      var v = +d.soloTick, i = picked.indexOf(v);
      if (i >= 0) picked.splice(i, 1); else picked.push(v);
      A().render(); return true;
    }
    if (d.soloTile) {
      // Each tap moves a tile on: empty, your Scribe, White Worker.
      var at = d.soloTile.split('-'), q = S.pending.res.question;
      if (!tiles) tiles = JSON.parse(JSON.stringify(q.grid));
      tiles[at[0]][+at[1]] = { '': 'you', you: 'w', w: '' }[tiles[at[0]][+at[1]]];
      A().render(); return true;
    }
    if (d.soloTemple) {
      var sp = d.soloTemple.split('-');
      if (!temple) temple = JSON.parse(JSON.stringify(S.pending.res.question.temple));
      temple[sp[0]][+sp[1]] = temple[sp[0]][+sp[1]] ? 0 : 1;
      A().render(); return true;
    }
    if (d.soloColour) { var wc = d.soloColour.split('-'); setColour(wc[0], wc[1]); save(); A().render(); return true; }
    if (d.soloPlayed) { store.hplayed = d.soloPlayed; done(false); return true; }
    if (d.soloEvent) { document.getElementById('dlg-tile').close(); L.start(S, d.soloEvent); store.tab = 'play'; done(); return true; }
    switch (d.solo) {
      case 'shofar': showShofar(); return true;
      case 'menu': showMenu(); return true;
      case 'menu-log': showLog(); return true;
      case 'menu-seed': showSeed(); return true;
      case 'menu-lean': showLean(); return true;
      case 'menu-newgame':
        closeMenu();
        if (inProgress()) showReplace('menu'); else { store.tab = 'new'; save(); A().go('solo'); }
        return true;
      // Start solo game: the old game ends here, and Setup is shown one step after another.
      case 'new':
        if (!A().seedOk()) return true;
        if (inProgress() && !okNew) showReplace('start'); else startNow();
        return true;
      case 'new-yes':
        document.getElementById('dlg-tile').close();
        if (d.from === 'start') startNow(); else { okNew = true; store.tab = 'new'; save(); A().go('solo'); }
        return true;
      case 'keep': document.getElementById('dlg-tile').close(); okNew = false; store.tab = 'play'; save(); A().go('solo'); return true;
      // The last Setup step is done: the Gatekeepers, then the game.
      case 'begin': corners = []; showCorners(); return true;
      case 'corners-ok':
        if (corners.length !== 2) return true;
        var held = {};
        CORNERS.forEach(function (c) { held[c[0]] = corners.indexOf(c[0]) >= 0 ? 'you' : 'opp'; });
        store.S = L.newSession(store.side, null, altarId(), heroOrder(), held, A().seed(), A().humanCards() ? { w18: A().hasTile('w18') } : null); store.setting = false; store.tab = 'play'; store.human = null; picked = []; tiles = null; temple = null; save(); A().go('solo');
        showAutomaCorners(); return true;
      case 'reminder': showReminder(); return true;
      case 'human':
        store.human = turnKey(S.g); store.hdone = null; done(false);
        var hp = document.getElementById('solo-human');
        if (hp) hp.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return true;
      case 'tab-play': case 'tab-new':
        store.tab = d.solo.slice(4); okNew = false; done(false); window.scrollTo(0, 0); return true;
      case 'hdone': store.hdone = turnKey(S.g); store.hplayed = null; done(false); return true;
      case 'go':
        // After a finished human turn, the card played and the cards drawn are recorded with the next action.
        var played = S.g.hc && store.hdone === turnKey(S.g) ? store.hplayed : null;
        if (S.g.hc && store.hdone === turnKey(S.g) && L.humanHand(S.g).indexOf(played) < 0) return true;
        store.hdone = null; store.hplayed = null;
        L.start(S, L.next(S).kind, null, played ? function (g) { L.humanPlay(g, played); } : null); done(); if (!S.pending) window.scrollTo(0, 0); return true;
      case 'tiles': L.answer(S, tiles || S.pending.res.question.grid); done(); return true;
      case 'templeok': L.answer(S, temple || S.pending.res.question.temple); done(); return true;
      case 'ticks': L.answer(S, picked.slice()); done(); return true;
      case 'back': L.back(S); done(); return true;
      case 'undo':
        // Straight after Finished human turn, Undo goes back to the turn itself.
        if (store.hdone) store.hdone = null; else L.undo(S);
        done(false); return true;
      case 'explain':
        var wrap = document.querySelector('.cardwrap'), on = wrap.classList.toggle('is-explained');
        wrap.querySelector('.cardwrap-q').setAttribute('aria-pressed', on);
        return true;
      case 'fullcard': showCard('focus'); return true;
      case 'fullscheme': showCard('scheme'); return true;
    }
    return false;
  }

  window.EN_SOLO = { html: html, click: click, colour: colourOf, side: function () { return store.side; }, setSide: function (s) { store.side = s; save(); }, hasGame: inProgress,
    setting: function () { return !!store.setting && !store.S; },      // Start solo game was pressed and Setup is not finished
    // A solo game or its Setup is under way. any: or one that is over (its Log can still be read).
    started: function (any) { return inProgress() || (!!store.setting && !store.S) || (!!any && !!store.S); },
    showNew: function () { store.tab = 'new'; save(); }, showPlay: function () { store.tab = 'play'; save(); } };
})();
