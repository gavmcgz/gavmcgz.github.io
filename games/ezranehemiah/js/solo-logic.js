/* Solo Mode rules. No DOM in here, so it can be tested with Node.
   An action (an automa turn, a Sabbath step, something that happened on your turn) is a script.
   A script is run from the state the action started in, with the answers given so far. When it needs
   something only the physical board shows, it stops with a question; the answer is added and it runs again.
   So one action is always: the same start + a list of answers = the same result. */
(function (root) {
  'use strict';
  var D = (typeof module !== 'undefined' && module.exports) ? require('./solo-data.js') : root.EN_SOLO_DATA;
  var SETUP = (typeof module !== 'undefined' && module.exports) ? require('./logic.js') : root.EN_LOGIC;   // for the seeded random numbers

  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---- Game state --------------------------------------------------------
  // altar: the id of the Altar Card side in play (it says where the Prophets stand each Round), if known.
  // heroes: the Heroes on the bottom row of Scroll Tiles, left to right, if known.
  // corners: who has a Gatekeeper on each corner Gate, { sheep: 'you' or 'opp', ... }, if known.
  // seed: the 8-character solo seed, if the game has one. Then every shuffle comes from the seed, never from rnd,
  // and the helper says which Wall Card the automa draws instead of asking.
  function seeded(seed, what) { return SETUP.rng(seed.slice(1) + '|' + what); }
  // The human's own cards as the seed draws them: the starting hand of 4 Character Cards, the Draw Pile of the other 6
  // (top card first), and the 12 Wall Cards (top card first).
  function humanCards(seed) {
    var ch = shuffle(D.CHARACTERS.map(function (x) { return x.id; }), seeded(seed, 'hchars0'));
    return { hand: ch.slice(0, 4), pile: ch.slice(4), walls: shuffle(D.WALL_CARDS.map(function (w) { return w.id; }), seeded(seed, 'hwalls')) };
  }
  // The human's Character Cards, when the seed draws them (g.hc): pile = the Draw Pile, top card first; hand = the cards
  // in hand; board = the cards played this Round; tucked = the cards under the Player Aid; big = the hand holds 5, not 4.
  // A game saved before the helper kept track of the hand only counted it (hand was a number). hcOf brings such a game
  // up to date: it cannot tell the hand from the played cards, so it keeps them together (loose), with their count in n,
  // until the next After Sabbath asks which are in hand.
  function hcOf(g) {
    var hc = g.hc;
    if (!hc || typeof hc.hand !== 'number') return hc;
    var done = g.phase === 'turn' ? Math.max(0, g.first === 'opp' ? g.turn - 1 : g.turn) : g.phase === 'prepare' && g.first === 'opp' ? D.TURNS - 1 : D.TURNS;
    var h = hc.hand, pos = 0;
    for (var t = 0; t < done; t++) {
      h -= 1;
      var d = Math.max(0, Math.min((hc.big && t >= hc.bigAt ? 5 : 4) - h, hc.pile.length - pos));
      pos += d; h += d;
    }
    var pile = hc.pile.slice(pos);
    g.hc = { pile: pile, hand: D.CHARACTERS.map(function (x) { return x.id; }).filter(function (id) { return pile.indexOf(id) < 0 && hc.tucked.indexOf(id) < 0; }),
      board: [], tucked: hc.tucked, big: !!hc.big, bigTile: !!hc.bigTile, loose: true, n: Math.max(0, h) };
    return g.hc;
  }
  // The Character Cards the human draws once this turn's card is played: enough to fill the hand again, if the Draw Pile has them.
  function humanDraw(g) {
    var hc = hcOf(g);
    if (!hc) return [];
    var n = hc.loose ? hc.n : hc.hand.length;
    return hc.pile.slice(0, Math.max(0, Math.min((hc.big ? 5 : 4) - (n - 1), hc.pile.length)));
  }
  // The cards the human could have played this turn.
  function humanHand(g) { var hc = hcOf(g); return hc ? hc.hand.slice() : []; }
  // The human played this card and drew.
  function humanPlay(g, id) {
    var hc = hcOf(g), d = humanDraw(g);
    hc.hand = hc.hand.filter(function (x) { return x !== id; }).concat(d); hc.board.push(id); hc.pile = hc.pile.slice(d.length);
    if (hc.loose) hc.n = hc.n - 1 + d.length;
  }
  function charName(id) { return D.CHARACTERS.filter(function (x) { return x.id === id; })[0].name; }
  // human: the seed draws the human's Character Cards and Wall Cards too (g.hc, g.hw). human.w18: the Scroll Tile that
  // makes a hand 1 larger is in this setup, so the human may take it.
  function newGame(side, rnd, altar, heroes, corners, seed, human) {
    var g = newGame0(side, rnd, altar, heroes, corners, seed);
    if (seed && human) { var h = humanCards(seed); g.hc = { pile: h.pile, hand: h.hand, board: [], tucked: [], big: false, bigTile: !!human.w18 }; g.hw = h.walls; g.hwBuilt = []; }
    return g;
  }
  function newGame0(side, rnd, altar, heroes, corners, seed) {
    rnd = rnd || Math.random;
    var s = D.SIDES[side].start;
    return { side: side, round: 1, turn: 0, phase: 'turn', first: 'opp', seed: seed || null, deals: 0,
      focusDeck: shuffle(Object.keys(D.FOCUS), seed ? seeded(seed, 'focus0') : rnd), focusDiscard: [],
      schemeDeck: shuffle(Object.keys(D.SCHEME), seed ? seeded(seed, 'scheme0') : rnd), schemeDiscard: [],
      focus: null, scheme: null,
      workers: s.workers, silver: s.silver, gold: s.gold, vp: D.START_VP,
      levites: D.START_LEVITES, gatekeepers: D.START_GATEKEEPERS, scribes: [], torah: freshTorah(), temple: freshTemple(), altarCard: altar || null,
      bless: { orange: 0, purple: 0, red: 0 }, altar: 0, tent: 0,
      wallPile: shuffle(D.WALL_CARDS.map(function (w) { return w.id; }), seed ? seeded(seed, 'walls') : rnd), walls: [],
      gates: { fish: null, water: null, valley: null, dung: null },   // null = not known to be built, 'opp', 'you'
      heroes: [], heroAt: heroes ? heroes.slice() : [null, null, null], corners: corners || null, templeFull: false, log: [] };
  }
  // Their Workers still in the Main Supply.
  function mainWorkers(g) { return D.WORKERS_TOTAL - g.workers - g.levites - g.gatekeepers - g.scribes.length; }
  function minBless(g) { return Math.min(g.bless.orange, g.bless.purple, g.bless.red); }
  function gateIds(g, who) { return Object.keys(g.gates).filter(function (id) { return g.gates[id] === who; }); }
  function wallCard(id) { return D.WALL_CARDS.filter(function (w) { return w.id === id; })[0]; }

  // ---- Running a script --------------------------------------------------
  function Need(q) { this.q = q; }
  function Skip(reason) { this.reason = reason; }

  function run(kind, base, answers, arg) {
    var i = 0;
    var c = { g: clone(base), steps: [], rows: [], sec: '', title: '',
      // text: what to do on the table. help: a key of D.HELP. kind: 'do' (default), 'note' (nothing to move) or 'you' (something for the player).
      // board: does the step change the Main Board, or anything else the human has to move? true, or the step in
      // fewer words (just the part to move). Left out for the automa's own book-keeping, which the helper counts.
      say: function (text, help, kind, board) { c.steps.push({ t: text, help: help || (kind && kind !== 'do' ? null : helpFor(text)), kind: kind || 'do', sec: c.sec, b: board || (kind === 'you' ? true : 0) }); },
      ask: function (q) {
        if (i < answers.length) return answers[i++];
        q.sec = c.sec; // which part of the turn is asking, so the question can sit beside its card
        throw new Need(q);
      } };
    try { SCRIPTS[kind](c, arg); } catch (e) {
      if (!(e instanceof Need)) throw e;
      return { done: false, question: e.q, steps: c.steps, rows: c.rows, g: c.g, title: c.title };
    }
    return { done: true, steps: c.steps, rows: c.rows, g: c.g, title: c.title };
  }

  // ---- Gaining things ----------------------------------------------------
  var NAMES = { gold: 'Gold', silver: 'Silver', food: 'Food', stone: 'Stone', wood: 'Wood', cinders: 'Cinders' };
  // Every instruction has help behind it: a plain gain is explained by where it came from.
  var HELP_BY_SOURCE = [['Altar space', 'altar'], ['Tent', 'tent'], ['Connected', 'connect'], ['Full set', 'blessing'],
    ['1 Silver per Levite', 'sector'], ['Most Levites', 'sector'], ['For placing', 'sector'], ['Levite reward', 'temple'],
    ['Row bonus', 'rowBonus'], ['Row ', 'temple'], ['Wall Card', 'wall'], ['Silver from the Gate Card', 'gate'],
    ['Gatekeeper reward', 'gate'], ['Hero Card', 'hero'], ['Prophets', 'judgment']];
  function helpFor(text) {
    for (var i = 0; i < HELP_BY_SOURCE.length; i++) if (text.indexOf(HELP_BY_SOURCE[i][0]) === 0) return HELP_BY_SOURCE[i][1];
    return text.indexOf(' in the automa\u2019s Supply: ') > 0 ? 'sabbath' : 'convert';
  }
  function gainVP(c, n, src) {
    c.g.vp += n;
    c.say(src + (n < 0 ? 'Lose ' + (-n) : 'Gain ' + n) + 'VP.', null);
  }
  function gainWorkers(c, n, src) {
    var got = Math.min(n, mainWorkers(c.g)), missed = n - got;
    if (got) { c.g.workers += got; c.say(src + 'Gain ' + plural(got, 'Worker') + ' from the Main Supply.', 'worker'); }
    if (missed) moveTent(c, missed, src + 'No Worker left in the Main Supply. ');
  }
  function gainBlessing(c, colour, src, help) {
    var g = c.g;
    if (g.bless[colour] >= D.BLESSING_MAX) { moveTent(c, 1, src + cap(colour) + ' Blessing is already on ' + D.BLESSING_MAX + '. '); return; }
    var before = minBless(g);
    g.bless[colour]++;
    c.say(src + 'Move the automa\u2019s ' + cap(colour) + ' Blessing Marker to ' + g.bless[colour] + '.', help || 'blessing');
    var after = minBless(g);
    if (after > before) reward(c, D.COLUMN_BONUS[after], 'Full set of Blessings, column ' + after + ': ');
  }
  function gainWild(c, src) {
    var g = c.g, pick = null;
    D.BLESSINGS.forEach(function (b) { if (g.bless[b] < D.BLESSING_MAX && (pick === null || g.bless[b] < g.bless[pick])) pick = b; });
    if (pick === null) { moveTent(c, 1, src + 'All Blessings are on ' + D.BLESSING_MAX + '. '); return; }
    gainBlessing(c, pick, src + 'Wild Blessing. ', 'wild');
  }
  function moveAltar(c, n, src) {
    var g = c.g, moved = Math.min(n, D.ALTAR_MAX - g.altar), over = n - moved, from = g.altar;
    if (moved) {
      g.altar += moved;
      c.say(src + 'Move the automa\u2019s Altar Marker ' + plural(moved, 'space') + ', to space ' + g.altar + '.', 'altar', 'do', 'Move the automa\u2019s Altar Marker ' + plural(moved, 'space') + ', to space ' + g.altar + '.');
      c.steps[c.steps.length - 1].altar = { from: from, to: g.altar };
      // A reward can itself move the Marker on, so the end of this move is fixed before the rewards are given.
      for (var p = from + 1, to = g.altar; p <= to; p++) if (D.ALTAR_REWARDS[p]) reward(c, D.ALTAR_REWARDS[p], 'Altar space ' + p + ': ');
    }
    if (over) { g.silver += over; c.say(src + 'End of the Altar Track. Gain ' + over + ' Silver instead.', 'altar'); }
  }
  function moveTent(c, n, src) {
    // The Tent only decides what the automa gains, which the helper counts, so it is book-keeping.
    c.say(src + 'Move the automa\u2019s Tent ' + plural(n, 'space') + ' clockwise.', 'tent', 'do');
    for (var k = 0; k < n; k++) {
      c.g.tent = (c.g.tent + 1) % D.TENT.length;
      reward(c, D.TENT[c.g.tent], 'Tent: ');
    }
  }
  // A printed reward, in printed order, with the automa's swaps applied.
  function reward(c, list, src) {
    src = src || '';
    list.forEach(function (r) {
      var what = r[0], n = r[1], g = c.g;
      if (what === 'gold') { g.gold += n; c.say(src + 'Gain ' + n + ' Gold.', null); }
      else if (what === 'silver') { g.silver += n; c.say(src + 'Gain ' + n + ' Silver.', null); }
      else if (what === 'food') { g.silver += n; c.say(src + 'Gain ' + n + ' Silver (instead of ' + n + ' Food).', 'convert'); }
      else if (what === 'stone' || what === 'wood' || what === 'cinders') { g.gold += n; c.say(src + 'Gain ' + n + ' Gold (instead of ' + n + ' ' + NAMES[what] + ').', 'convert'); }
      else if (what === 'vp') gainVP(c, n, src);
      else if (what === 'worker') gainWorkers(c, n, src);
      else if (what === 'altar') moveAltar(c, n, src);
      else if (what === 'tent') moveTent(c, n, src);
      else if (what === 'retrieve') moveTent(c, n, src + 'No Elder or Trader to retrieve. ');
      else if (what === 'wild') { for (var k = 0; k < n; k++) gainWild(c, src); }
      else { for (var j = 0; j < n; j++) gainBlessing(c, what, src); }
    });
  }
  function rewardText(list) {
    return list.map(function (r) {
      var what = r[0], n = r[1];
      return what === 'vp' ? n + 'VP' : what === 'worker' ? plural(n, 'Worker') : what === 'altar' ? plural(n, 'Altar Track space')
        : what === 'tent' ? plural(n, 'Tent space') : what === 'wild' ? 'any 1 Blessing' : NAMES[what] ? n + ' ' + NAMES[what] : n + ' ' + cap(what) + ' Blessing';
    }).join(' and ');
  }

  // ---- Focus Card helpers ------------------------------------------------
  function dirWords(f) {
    var ring = D.GATE_RING, n = ring.length, i = ring.indexOf(f.id);
    var next = ring[(i + (f.dir === 'cw' ? 1 : n - 1)) % n];
    return (f.dir === 'cw' ? 'clockwise' : 'counter-clockwise') + ' (towards the ' + D.GATES[next].name + ')';
  }
  // The Gates that can still be built, in the order the Focus Card reaches them.
  function gateOrder(f) {
    var ring = D.GATE_RING, n = ring.length, i = ring.indexOf(f.id), out = [];
    for (var k = 0; k < n; k++) {
      var id = ring[((i + (f.dir === 'cw' ? k : -k)) % n + n) % n];
      if (!D.GATES[id].corner && !D.GATES[id].neutral) out.push(id);
    }
    return out;
  }
  // Which of `count` tiles (1 = left-most) the black box in column `col` (1-4) points at.
  function pickOption(count, col) {
    if (count <= 1) return 1;
    if (count === 2) return col <= 2 ? 1 : 2;
    if (count === 3) return col === 1 ? 1 : col === 4 ? 3 : 2;
    if (count === 4) return col;
    return [1, 2, count - 1, count][col - 1];      // 5 or 6: the middle one or two are ignored
  }
  function yesNo(yes, no) { return [{ v: true, label: yes || 'Yes' }, { v: false, label: no || 'No' }]; }
  function numbers(from, to) { var o = []; for (var n = from; n <= to; n++) o.push({ v: n, label: String(n) }); return o; }

  // ---- Step 2 of a turn: Trade, or move the Tent --------------------------
  function FEE_CARD(f) { return 'Gatekeeper fee: put 1 of the automa\u2019s Silver on the ' + f.name + ' card'; }
  function trade(c, f) {
    var g = c.g, lo = f.opts[0], hi = f.opts[1];
    // Only a Gate they hold themselves is free, and the helper always knows about those.
    var fee = f.fee && g.gates[f.id] !== 'opp' ? 1 : 0;
    var pick = g.silver >= hi.cost + fee ? hi : g.silver >= lo.cost + fee ? lo : null;
    if (!pick) { moveTent(c, 1, 'The automa cannot afford a Trade (' + g.silver + ' Silver). '); return; }
    if (f.fee) {
      // Where the fee goes never changes what they do, so the helper does not ask who holds the Gate.
      var owner = D.GATES[f.id].neutral ? 'neutral' : g.gates[f.id];
      if (fee) g.silver -= 1;
      c.say(owner === 'opp' ? 'The automa holds the ' + f.name + ', so there is no Gatekeeper fee.'
        : owner === 'you' ? 'Gatekeeper fee: the automa pays 1 Silver to the human, who holds the ' + f.name + '.'
          : owner === 'neutral' ? 'Gatekeeper fee: pay 1 Silver to the Main Supply (neutral Gate).'
            : FEE_CARD(f) + ', or pay it to the human if the human holds that Gate.', 'trade', owner === 'opp' ? 'note' : 'do', owner !== 'opp' && owner !== 'neutral');
      // If the Scheme Card then asks whether this Gate is built, the answer settles where the fee went (see ACTIONS.gate).
      if (!owner) c.fee = { gate: f.id, step: c.steps[c.steps.length - 1] };
    }
    g.silver -= pick.cost;
    // What the Trade gives is said once, by the line that follows.
    c.say((pick === hi ? 'Bottom' : 'Top') + ' Trade: pay ' + pick.cost + ' Silver to the Main Supply.', 'trade');
    reward(c, pick.gain, '');
  }

  // ---- Scheme Card actions -----------------------------------------------
  function needFail(g, need) {
    if (!need) return null;
    var say = function (have, r, word) {
      if (have >= r[0] && have <= r[1]) return null;
      // Kept short: it is shown on top of the row of the Scheme Card.
      return have < r[0] ? 'Not enough ' + word : word === 'Gold' ? 'Too much Gold' : 'Too many Workers';
    };
    return (need.w && say(g.workers, need.w, 'Workers')) || (need.g && say(g.gold, need.g, 'Gold')) || null;
  }

  // Everyone's part of a filled Temple Sector. placer: 'opp' or 'you'.
  function sector(c, placer) {
    var g = c.g;
    c.say('That fills a Temple Sector.', 'sector', 'note');
    if (placer === 'opp') reward(c, [['food', 2]], 'For placing the last piece: ');
    // Levites are never removed, so the last answer is the least it can be now; at 6 there is nothing to ask.
    var least = g.youLevites || 1;
    var yours = least >= D.LEVITES_MAX ? D.LEVITES_MAX : c.ask({ id: 'yourLevites', help: 'sector', text: 'How many Levites does the human have?',
      note: 'A filled Sector gives 2VP to whoever has the most Levites, and each player 1 Silver per Levite. The automa has ' + g.levites + '.', options: numbers(least, D.LEVITES_MAX) });
    g.youLevites = yours;
    var most = g.levites > yours ? 'opp' : g.levites < yours ? 'you'
      : c.ask({ id: 'ahead', help: 'altar', text: 'The human and the automa both have ' + yours + ' Levites. Who is ahead on the Altar Track? The automa is on space ' + g.altar + '.',
        note: 'On the same space, the lower Marker is ahead.', options: [{ v: 'opp', label: 'The automa' }, { v: 'you', label: 'The human' }] });
    if (most === 'opp') gainVP(c, 2, 'Most Levites: ');
    else c.say('The human has the most Levites and gains 2VP.', 'sector', 'you');
    reward(c, [['silver', g.levites]], '1 Silver per Levite: ');
    c.say('The human gains ' + yours + ' Silver, 1 per Levite.', 'sector', 'you');
  }

  var ACTIONS = {};

  ACTIONS.gain = function (c, row) {
    if (row.pay) { c.g.gold -= row.pay; c.say('Pay ' + row.pay + ' Gold to the Main Supply.', 'scheme'); }
    reward(c, row.gain, '');
  };

  ACTIONS.temple = function (c) {
    var g = c.g;
    if (g.levites < D.LEVITES_MAX) {
      g.gold -= 2; g.workers -= 1; g.levites += 1;
      c.say('Pay 2 Gold to the Main Supply and place 1 automa Worker as the automa\u2019s ' + ['', '', '2nd', '3rd', '4th', '5th', '6th'][g.levites] + ' Levite.', 'temple', 'do',
        'Place 1 automa Worker as the automa\u2019s ' + ['', '', '2nd', '3rd', '4th', '5th', '6th'][g.levites] + ' Levite.');
      reward(c, D.LEVITE_REWARDS[g.levites], 'Levite reward: ');
    } else c.say('The automa already has 6 Levites, so no Levite is placed.', 'temple', 'note');
    // The Temple as last marked. They are asked to check it once, the first time a Levite has Gold to place.
    if (!g.temple) g.temple = freshTemple(g.templeFull);
    var n = g.levites, asked = false, marks = [], last = -1;
    for (var k = 1; k <= n; k++) {
      var who = 'Levite ' + k + ' of ' + n + ': ';
      if (g.gold >= 1 && !asked && templeSpace(g.temple)) {
        g.temple = cleanTemple(c.ask({ id: 'temple', help: 'temple', temple: clone(g.temple), options: [],
          text: 'Make the Temple match the board', note: 'The automa is about to place in the Temple. Tap a space to mark it filled, and again to empty it.' }));
        asked = true;
      }
      var at = g.gold >= 1 ? templeSpace(g.temple) : null;
      if (at) {
        var r = at[0];
        g.temple[r][at[1]] = 1; g.gold -= 1; marks.push(at);
        c.say(who + 'place 1 Gold on the ringed Temple space, in row ' + r + '.', 'temple', 'do', 'Place 1 Gold on the ringed Temple space, in row ' + r + '.');
        last = c.steps.length - 1;
        gainVP(c, D.GOLD_VP, 'Gold in the Temple: ');
        reward(c, D.TEMPLE_ROWS[r], 'Row ' + r + ' reward: ');
        if (templeColumnFull(g.temple, at[1])) sector(c, 'opp');
      } else if (g.silver >= 1) {
        g.silver -= 1; g.gold += 1;
        c.say(who + 'spend 1 Silver to gain 1 Gold.', 'temple');
      } else moveAltar(c, 1, who);
    }
    g.templeFull = !templeSpace(g.temple);
    // One picture of the Temple, after their last Gold, with every space they filled this turn ringed.
    if (last >= 0) c.steps[last].temple = { t: clone(g.temple), marks: marks };
  };

  // Clear a space: n pieces of rubble become n Gold. A Wall space also gives its Blessing.
  function clearSpace(c, n, isWall) {
    if (!n) return;
    var colour = isWall ? c.ask({ id: 'blessing', help: 'clear', text: 'Which Blessing is printed on that Wall space?',
      options: [{ v: 'red', label: 'Red', icon: 'blessing-red' }, { v: 'purple', label: 'Purple', icon: 'blessing-purple' }, { v: 'orange', label: 'Orange', icon: 'blessing-orange' }] }) : null;
    c.g.gold += n;
    c.say('Clear all the rubble from it: the automa gains ' + n + ' Gold.', 'clear', 'do', 'Clear all the rubble from it.');
    if (colour) gainBlessing(c, colour, 'Wall space cleared: ');
  }

  function targetWords(f, rubble) {
    return 'The automa\u2019s space: the first ' + (rubble ? 'Wall space with rubble' : 'empty Wall space') + ', ' + dirWords(f).replace(/ \(.*/, '') + ' from the ' + f.name + '.';
  }
  ACTIONS.clear = function (c, row, f) {
    // Rubble is never added during the game, so "none left" is remembered for good.
    var n = c.g.noRubble ? 0 : c.ask({ id: 'rubble', help: 'target',
      text: 'Start at the ' + f.name + ' and go ' + dirWords(f) + ' to the first Wall space with rubble. How many pieces of rubble are on it?',
      note: 'Gate spaces do not count.', options: numbers(1, 3), other: { v: 0, label: 'No Wall space has rubble' } });
    if (n) { c.say(targetWords(f, true), 'target', 'note', true); clearSpace(c, n, true); }
    else { c.g.noRubble = true; c.say('No Wall space has rubble, so there is nothing to clear.', 'clear', 'note'); }
    if (row.gain) reward(c, row.gain, '');
  };

  ACTIONS.wall = function (c, row, f) {
    var g = c.g;
    if (g.noWallSpace) throw new Skip('No Wall space left');
    if (!g.wallPile.length) throw new Skip('No Wall Cards left');
    // With no rubble anywhere they need the full 3 Gold, so there is nothing to ask if they do not have it.
    if (g.noRubble && g.gold < D.WALL_COST) throw new Skip('Not enough Gold');
    var n = g.noRubble ? (c.ask({ id: 'wallLeft', help: 'target', text: 'Is there a Wall space with nothing built on it?',
      note: 'No Wall space has rubble any more. The automa builds on the first empty Wall space, going ' + dirWords(f) + ' from the ' + f.name + '.', options: yesNo() }) ? 0 : 'none')
      : c.ask({ id: 'rubbleBuild', help: 'target',
      text: 'Start at the ' + f.name + ' and go ' + dirWords(f) + ' to the first Wall space with rubble. How many pieces of rubble are on it?',
      note: 'Gate spaces and built spaces do not count.',
      // zero: the answer 0 is shown apart, under this line, beside the last answer.
      zero: 'If no Wall space has rubble, use the first empty Wall space instead and answer 0.',
      options: numbers(0, 3), other: { v: 'none', label: 'No unbuilt Wall spaces' } });
    if (n === 'none') { g.noWallSpace = g.noRubble = true; throw new Skip('No Wall space left'); }
    if (n === 0) g.noRubble = true;
    if (g.gold + n < D.WALL_COST) throw new Skip('Not enough Gold');
    c.say(targetWords(f, n > 0), 'target', 'note', true);
    clearSpace(c, n, true);
    g.gold -= D.WALL_COST;
    // The human draws the top card of the automa's shuffled, facedown pile and says which one it is.
    // In a game with a seed the pile's order comes from the seed, so the helper names the card.
    var card = g.seed ? wallCard(g.wallPile[0]) : wallCard(c.ask({ id: 'wallCard', help: 'wall', text: 'Draw the top Wall Card of the automa\u2019s facedown pile. Which card is it?',
      options: g.wallPile.slice().sort(function (a, b) { return +a.slice(1) - +b.slice(1); }).map(function (id) {
        return { v: id, label: wallCard(id).text.replace(/\.$/, ''), img: 'walls/' + id }; }) }));
    g.wallPile.splice(g.wallPile.indexOf(card.id), 1);
    g.walls.push(card.id);
    var drawn = 'uild the Wall Card just drawn there: \u201c' + card.text.replace(/\.$/, '') + '\u201d (' + card.vp + 'VP in the corner).';
    if (g.seed) {
      drawn = 'uild this Wall Card there: \u201c' + card.text.replace(/\.$/, '') + '\u201d (' + card.vp + 'VP in the corner).';
      c.say('The seed decides the automa\u2019s Wall Card. Find this card in the automa\u2019s pile: \u201c' + card.text.replace(/\.$/, '') + '\u201d (' + card.vp + 'VP in the corner).', 'wall', 'note', true);
      c.steps[c.steps.length - 1].wall = card.id;      // the step is shown with the card's picture
    }
    c.say('Pay 3 Gold to the Main Supply and b' + drawn, 'wall', 'do', 'B' + drawn);
    if (!g.seed) c.steps[c.steps.length - 1].wall = card.id;
    reward(c, D.WALL_REWARDS[card.id], 'Wall Card: ');
    var ids = D.GATE_RING.filter(function (id) { return !D.GATES[id].neutral; });
    var gate = c.ask({ id: 'wallGate', help: 'connect', text: 'Is the new Wall right next to a built Gate?', note: 'Corner Gates are always built.',
      options: ids.map(function (id) { return { v: id, label: D.GATES[id].name.replace(' Gate', '') }; }), other: { v: 'none', label: 'No' } });
    if (gate !== 'none') {
      if (!D.GATES[gate].corner && g.gates[gate] !== 'opp') g.gates[gate] = 'you';
      c.say('The new Wall connects to the ' + D.GATES[gate].name + ', which gives ' + rewardText(D.GATES[gate].connect) + ':', 'connect', 'note');
      reward(c, D.GATES[gate].connect, '');
      // A corner Gate has held the same Gatekeeper since setup, so the helper knows whose it is.
      var held = D.GATES[gate].corner ? (g.corners || {})[gate] : g.gates[gate];
      if (D.GATES[gate].corner && held === 'you') c.say('The human holds the ' + D.GATES[gate].name + ', so the human gains ' + rewardText(D.GATES[gate].connect) + ' too.', 'connect', 'you');
      else if (held !== 'opp') c.say('If the human holds the ' + D.GATES[gate].name + ', the human gains ' + rewardText(D.GATES[gate].connect) + ' too.', 'connect', 'you');
    }
  };

  ACTIONS.gate = function (c, row, f) {
    var g = c.g, target = null, own = D.GATES[f.id];
    // Why the Gate on the Focus Card is not the one being asked about, when it is not.
    var passed = own.corner ? 'The ' + f.name + ' on the automa\u2019s Focus Card is a corner Gate, built since setup, so the automa looks ' + dirWords(f) + '.'
      : own.neutral ? 'The ' + f.name + ' on the automa\u2019s Focus Card is a neutral Gate, built since setup, so the automa looks ' + dirWords(f) + '.'
        : 'The ' + f.name + ' on the automa\u2019s Focus Card is already built, so the automa looks ' + dirWords(f) + '.';
    gateOrder(f).some(function (id) {
      if (g.gates[id]) return false;
      var built = c.ask({ id: 'built', help: 'target', text: 'Is the ' + D.GATES[id].name + ' built?',
        note: id === f.id ? 'It is the Gate on the automa\u2019s Focus Card, so the automa builds it first if it can.' : passed, options: yesNo('Yes, by the human', 'No') });
      // The answer also says where this turn's Gatekeeper fee went, when it was for this Gate.
      var fee = c.fee && c.fee.gate === id ? c.fee : null;
      if (fee) fee.step.t = built ? 'Gatekeeper fee: the automa pays 1 Silver to the human, who holds the ' + D.GATES[id].name + '.' : FEE_CARD(f) + '.';
      if (built) { g.gates[id] = 'you'; return false; }
      if (fee) fee.onCard = true;
      target = id; return true;
    });
    if (!target) throw new Skip('All Gates built');
    var gate = D.GATES[target];
    var n = c.ask({ id: 'gateRubble', help: 'clear', text: 'How many pieces of rubble are on the ' + gate.name + ' space?', options: numbers(0, 1) });
    if (g.gold + n < D.GATE_COST) throw new Skip('Not enough Gold');
    // The questions come before the steps, so the fee they pay this turn is not on the card yet: the helper adds it.
    var feeHere = c.fee && c.fee.gate === target && c.fee.onCard ? 1 : 0;
    var coins = c.ask({ id: 'gateSilver', help: 'gate', text: 'How much Silver is on the ' + gate.name + ' card' + (feeHere ? ' right now?' : '?'),
      note: feeHere ? 'Do not count the 1 Silver the automa pays as a Gatekeeper fee this turn: the helper adds it.' : undefined, options: numbers(0, 7) }) + feeHere;
    var walls = c.ask({ id: 'gateWalls', help: 'connect', text: 'How many built Walls are right next to the ' + gate.name + '?', options: numbers(0, 2) });
    c.say('The automa builds the ' + gate.name + (target === f.id ? ', the Gate on the automa\u2019s Focus Card.' : ', the first unbuilt Gate ' + dirWords(f).replace(/ \(.*/, '') + ' from the ' + f.name + (own.corner ? ' (a corner Gate, built since setup).' : own.neutral ? ' (a neutral Gate, built since setup).' : ' (already built).')), 'target', 'note', true);
    clearSpace(c, n, false);
    g.gold -= D.GATE_COST; g.workers -= 1; g.gatekeepers += 1; g.gates[target] = 'opp';
    var put = 'ut the ' + gate.name + ' card on its space and place 1 automa Worker on it as a Gatekeeper.';
    c.say('Pay 3 Gold to the Main Supply. P' + put, 'gate', 'do', 'P' + put);
    if (coins) {
      g.silver += coins;
      c.say('Silver from the Gate Card' + (feeHere ? ', with the fee the automa just put on it: ' : ': ') + 'Gain ' + coins + ' Silver.', 'gate', 'do', 'Take the ' + coins + ' Silver off the Gate Card.');
    }
    reward(c, gate.now, 'Gatekeeper reward: ');
    for (var k = 0; k < walls; k++) {
      c.say('Connection to ' + (walls > 1 ? 'Wall ' + (k + 1) + ' of ' + walls : 'the Wall next to it') + ', which gives ' + rewardText(gate.connect) + ':', 'connect', 'note');
      reward(c, gate.connect, '');
    }
    if (walls) c.say('For each of those Walls that is the human\u2019s, the human gains ' + rewardText(gate.connect) + ' too.', 'connect', 'you');
  };

  // ---- The Scroll Tiles ----------------------------------------------------
  // g.torah holds every tile, by row (1 is the bottom row) from left to right:
  // '' empty, 'you' your Scribe, 'opp' their Scribe, 'w' a White Worker.
  // The Temple under the 1-2 player Temple Mount: rows 1 (bottom) to 5, each with 3 spaces, left to right. 1 = filled.
  function freshTemple(full) {
    var t = {}, v = full ? 1 : 0;
    for (var r = 1; r <= 5; r++) t[r] = [v, v, v];
    return t;
  }
  // What came back from the screen, as a clean grid.
  function cleanTemple(m) {
    var t = freshTemple();
    for (var r = 1; r <= 5; r++) for (var i = 0; i < 3; i++) t[r][i] = m && m[r] && m[r][i] ? 1 : 0;
    return t;
  }
  // Where their next Gold goes: the left-most column that is not full, lowest empty space first. null when the Temple is full.
  function templeSpace(t) {
    for (var i = 0; i < 3; i++) for (var r = 1; r <= 5; r++) if (!t[r][i]) return [r, i];
    return null;
  }
  function templeColumnFull(t, i) {
    for (var r = 1; r <= 5; r++) if (!t[r][i]) return false;
    return true;
  }
  function freshTorah() {
    var t = {};
    Object.keys(D.SCROLL).forEach(function (r) { t[r] = []; for (var i = 0; i < D.SCROLL[r].tiles; i++) t[r].push(''); });
    t[1][0] = 'w'; t[1][t[1].length - 1] = 'w';      // 1-2 players: a White Worker on each outer tile of the bottom row
    return t;
  }
  // What the player marked, made safe: their own Scribes are the helper's to place, so those stay as they were.
  function mergeTorah(old, marked) {
    var t = freshTorah();
    Object.keys(t).forEach(function (r) {
      t[r] = t[r].map(function (x, i) {
        if (old[r][i] === 'opp') return 'opp';
        var v = marked && marked[r] ? marked[r][i] : old[r][i];
        return v === 'you' || v === 'w' ? v : '';
      });
    });
    return t;
  }
  var BRANCH_RANK = { opp: 0, w: 1, you: 2 };      // their own Scribes first, then White Workers, then yours
  // The way down from a tile to the bottom row, as the list of what they branch off, or null if there is none
  // they can pay for. Each White Worker on the way costs 1 Silver.
  function branchPath(t, r, i, silver) {
    var ways = function (r, i) {
      if (r === 1) return [[]];
      var out = [];
      [i - 1, i].forEach(function (j) {
        var v = t[r - 1][j];
        if (v) ways(r - 1, j).forEach(function (w) { out.push([v].concat(w)); });
      });
      return out;
    };
    var whites = function (w) { return w.filter(function (v) { return v === 'w'; }).length; };
    var ok = ways(+r, i).filter(function (w) { return whites(w) <= silver; });
    ok.sort(function (a, b) {
      for (var k = 0; k < a.length; k++) if (a[k] !== b[k]) return BRANCH_RANK[a[k]] - BRANCH_RANK[b[k]];
      return 0;
    });
    return ok.length ? ok[0] : null;
  }
  // The tiles of a row they can place on: no Scribe there (a White Worker alone does not block) and a way down.
  function reachable(t, r, silver) {
    var out = [];
    t[r].forEach(function (v, i) { if ((v === '' || v === 'w') && branchPath(t, r, i, silver)) out.push(i); });
    return out;
  }
  // Rows below r in which every tile holds a player's Scribe.
  function filledBelow(t, r) {
    var n = 0;
    for (var q = 1; q < r; q++) if (t[q].every(function (v) { return v === 'you' || v === 'opp'; })) n++;
    return n;
  }
  // A White Worker pushed off tile i of row r goes up the same outside edge to the next free tile below the top row.
  // Returns the row it lands in, or 0 if it goes back to the box.
  function bumpWhite(t, r, i) {
    var left = i < t[r].length / 2;
    for (var q = +r + 1; q < 4; q++) {
      var j = left ? 0 : t[q].length - 1;
      if (!t[q][j]) { t[q][j] = 'w'; return q; }
    }
    return 0;
  }

  function torah(c, row, f, high) {
    var g = c.g;
    if (!g.torah) g.torah = freshTorah();
    var t = g.torah = mergeTorah(g.torah, c.ask({ id: 'tiles', help: 'torah', grid: clone(g.torah), options: [],
      text: 'Make the Scroll Tiles match the board',
      note: 'The automa is about to place a Scribe. Tap a tile to change it: empty, the human\u2019s Scribe, White Worker.' }));
    // Highest (or lowest) row with a tile in reach that they can pay for.
    var order = high ? [4, 3, 2, 1] : [1, 2, 3, 4], r = 0, cost = 0, tiles = null, any = false;
    for (var k = 0; k < order.length && !r; k++) {
      var can = reachable(t, order[k], g.silver);
      if (!can.length) continue;
      any = true;
      cost = order[k] - filledBelow(t, order[k]);
      if (cost <= g.gold) { r = order[k]; tiles = can; }
      else if (!high) break;      // the lowest is the only one they look at
    }
    if (!r) throw new Skip(any ? 'Not enough Gold' : 'No Scroll Tile in reach');
    var count = tiles.length, at = tiles[pickOption(count, f.col) - 1];
    var path = branchPath(t, r, at, g.silver);
    var whites = path.filter(function (v) { return v === 'w'; }).length, yours = path.filter(function (v) { return v === 'you'; }).length;
    var first = r > 1 && !t[r].some(function (v) { return v === 'you' || v === 'opp'; });
    var hadWhite = t[r][at] === 'w', hero = null;
    if (r === 1) {
      // The Hero tiles never move, so each place is asked about once at most (never, when the order was given at the start).
      // The Heroes the automa already holds, and those known to be elsewhere, are ruled out; with one left there is nothing to ask.
      var seen = g.heroAt || (g.heroAt = [null, null, null]);
      var left = Object.keys(D.HEROES).filter(function (id) { return g.heroes.indexOf(id) < 0 && seen.indexOf(id) < 0; });
      hero = seen[at] = seen[at] || (left.length === 1 ? left[0] : c.ask({ id: 'hero', help: 'hero', text: 'Which Hero is on the ' + (['left', 'middle', 'right'][at]) + ' tile of the bottom row?',
        note: 'It matters in Round 1 only: Zerubbabel\u2019s 2 Food become 2 Silver for the automa, while Nehemiah\u2019s Stone and Ezra\u2019s Cinders each become 1 Gold.',
        options: left.map(function (id) { return { v: id, label: D.HEROES[id].name }; }) }));
    }
    t[r][at] = 'opp';
    var landed = hadWhite ? bumpWhite(t, r, at) : 0;
    g.gold -= cost; g.workers -= 1; g.scribes.push(r);
    c.say('Pay ' + cost + ' Gold to the Main Supply, then place 1 automa Worker as a Scribe on the ringed Scroll Tile.', count > 1 ? 'pick' : 'torah', 'do', 'Place 1 automa Worker as a Scribe on the ringed Scroll Tile.');
    c.steps[c.steps.length - 1].grid = { t: clone(t), mark: [r, at] };
    // Where the White Worker they displaced went, so the screen can draw an arrow to it.
    if (landed) c.steps[c.steps.length - 1].grid.move = { from: [r, at], to: [landed, at < t[r].length / 2 ? 0 : t[landed].length - 1] };
    if (hadWhite) {
      c.say(landed ? 'Move the White Worker from that tile up the ' + (at < t[r].length / 2 ? 'left' : 'right') + ' edge to row ' + landed + '.'
        : 'Return the White Worker from that tile to the box.', 'torah', 'do', true);
    }
    if (whites) { g.silver -= whites; c.say('Pay ' + whites + ' Silver to the Main Supply for branching off ' + plural(whites, 'White Worker') + '.', 'branch'); }
    if (yours) c.say('The automa branched off ' + yours + ' of the human\u2019s Scribes: the human gains ' + yours + ' Silver [[from the Main Supply]]. The automa pays nothing.', 'branch', 'you');
    if (first) {
      var food = D.SCROLL[r].food;
      g.silver += food;
      c.say('Row bonus: return the Food from the end of the row. Gain ' + food + ' Silver (instead of ' + food + ' Food).', 'rowBonus', 'do', 'Row bonus: return the Food from the end of row ' + r + ' to the Main Supply.');
    }
    if (hero) {
      g.heroes.push(hero);
      c.say('Remove the ' + D.HEROES[hero].name + ' Hero Card from beside the Main Board: the automa takes it, gains its rewards now and gains nothing from it later.', 'hero', 'do',
        'Remove the ' + D.HEROES[hero].name + ' Hero Card from beside the Main Board: the automa takes it.');
      c.steps[c.steps.length - 1].hero = hero;      // the screen shows that Hero beside the step
      for (var n = 0; n < g.round; n++) reward(c, D.HEROES[hero].rewards[n], 'Hero Card, Round ' + (n + 1) + ': ');
    }
    if (row.gain) reward(c, row.gain, '');
  }
  ACTIONS.torahHigh = function (c, row, f) { torah(c, row, f, true); };
  ACTIONS.torahLow = function (c, row, f) { torah(c, row, f, false); };

  // ---- Scripts -----------------------------------------------------------
  var SCRIPTS = {};

  // One automa turn. The Focus and Scheme Cards were already drawn into g.focus and g.scheme.
  SCRIPTS.turn = function (c) {
    var g = c.g, f = D.FOCUS[g.focus], rows = D.SCHEME[g.scheme].rows;
    c.title = 'Round ' + g.round + ', automa turn ' + g.turn;
    c.sec = 'trade';
    trade(c, f);
    c.sec = 'scheme';
    for (var i = 0; i < rows.length; i++) {
      var why = needFail(g, rows[i].need);
      if (!why) {
        // An action that turns out not to be possible must leave no trace, apart from what was learnt about the board.
        var keep = { g: clone(g), n: c.steps.length };
        try { ACTIONS[rows[i].act](c, rows[i], f); c.rows.push({ ok: true }); break; } catch (e) {
          if (!(e instanceof Skip)) throw e;
          var gates = g.gates, tiles = g.torah, facts = { noRubble: g.noRubble, noWallSpace: g.noWallSpace, youLevites: g.youLevites, temple: g.temple };
          Object.keys(g).forEach(function (k) { delete g[k]; });
          Object.keys(keep.g).forEach(function (k) { g[k] = keep.g[k]; });
          g.gates = gates; if (tiles) g.torah = tiles; c.steps.length = keep.n;
          if (facts.noRubble) g.noRubble = true;
          if (facts.noWallSpace) g.noWallSpace = true;
          if (facts.youLevites) g.youLevites = facts.youLevites;
          why = e.reason;
        }
      }
      c.rows.push({ ok: false, why: why });
    }
    if (g.turn >= D.TURNS) g.phase = 'prepare';
  };

  // Step 2 of a turn on its own (used by the tests).
  SCRIPTS.trade = function (c) { trade(c, D.FOCUS[c.g.focus]); };

  // Where Zechariah and Haggai stand in a Round, from the Altar Card in play. null if the card is not known.
  function prophets(g, round) {
    var card = D.ALTAR.filter(function (a) { return a.id === g.altarCard; })[0];
    return card ? card.flags[round - 1] : null;
  }
  SCRIPTS.prepare = function (c) {
    var g = c.g;
    c.title = 'Round ' + g.round + ', Prepare for Sabbath';
    var flags = prophets(g, g.round), where;
    // The Prophets stand over the gaps before their numbered spaces: a Marker on that space or beyond is ahead of them.
    if (flags) {
      where = g.altar < flags[0] ? 0 : g.altar >= flags[1] ? 2 : 1;
      c.say('Zechariah is at ' + flags[0] + ' and Haggai at ' + flags[1] + '. The automa\u2019s Altar Marker is on space ' + g.altar + ': ' +
        ['behind Zechariah', 'between the Prophets', 'ahead of Haggai'][where] + '.', 'judgment', 'note');
    } else where = c.ask({ id: 'judgment', help: 'judgment', text: 'The automa\u2019s Altar Marker is on space ' + g.altar + '. Where is that?',
      options: [{ v: 0, label: 'Behind Zechariah' }, { v: 1, label: 'Between the Prophets' }, { v: 2, label: 'Ahead of Haggai' }] });
    reward(c, D.SIDES[g.side].judgment[where], 'Prophets\u2019 Judgment: ');
    g.phase = 'sabbath';
  };

  SCRIPTS.sabbath = function (c) {
    var g = c.g, side = D.SIDES[g.side];
    c.title = 'Round ' + g.round + ', Sabbath';
    if (g.workers) reward(c, [['silver', g.workers * side.silverPerWorker]], plural(g.workers, 'Worker') + ' in the automa\u2019s Supply: ');
    else c.say('No Workers in the automa\u2019s Supply, so no Silver.', 'sabbath', 'note');
    var top = g.scribes.length ? Math.max.apply(null, g.scribes) : 0;
    if (top) gainVP(c, top, 'Highest Scribe is in row ' + top + ': ');
    else c.say('The automa has no Scribes, so no VP for Scroll Tiles.', 'sabbath', 'note');
    var counts = [['Gatekeeper', g.gatekeepers], ['Scribe', g.scribes.length], ['Levite', g.levites]];
    if (side.allTypes) gainVP(c, g.gatekeepers + g.scribes.length + g.levites, counts.map(function (x) { return plural(x[1], x[0]); }).join(', ') + ': ');
    else {
      var best = counts.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
      gainVP(c, best[1], 'Most of one type, ' + plural(best[1], best[0]) + ': ');
    }
    var bless = Math.max(g.bless.orange, g.bless.purple, g.bless.red), golden = Math.floor(g.altar / 3);
    if (bless) gainVP(c, bless, 'Right-most Blessing is on ' + bless + ': ');
    if (golden) gainVP(c, golden, plural(golden, 'golden Altar space') + ' reached: ');
    c.say('The automa does not feed its Workers.', 'sabbath', 'note');
    g.phase = g.round < D.ROUNDS ? 'after' : 'final';
  };

  var LEADER = { id: 'leader', help: 'after', text: 'Altar Leader: whose Altar Marker is further along the Altar Track?', note: '',
    options: [{ v: 'opp', label: 'The automa\u2019s' }, { v: 'you', label: 'The human\u2019s' }] };
  function leader(c) {
    var q = clone(LEADER);
    q.note = 'The automa\u2019s Marker is on space ' + c.g.altar + '. If both Markers are on the same space, the lower one is ahead.';
    return c.ask(q);
  }

  // After the Sabbath of Rounds 1 and 2. The decks are reshuffled by commit(), which has the random numbers.
  SCRIPTS.after = function (c) {
    var g = c.g;
    c.title = 'Round ' + g.round + ', After Sabbath';
    if (leader(c) === 'opp') gainWorkers(c, 1, 'Altar Leader: ');
    else c.say('The human is the Altar Leader and gains 1 Worker.', 'after', 'you');
    var next = prophets(g, g.round + 1);
    c.say(next ? 'Move the Prophets for Round ' + (g.round + 1) + ': Zechariah to ' + next[0] + ', Haggai to ' + next[1] + '.'
      : 'Move the Prophets to the spaces for Round ' + (g.round + 1) + '.', 'after', 'do', true);
    g.first = g.first === 'opp' ? 'you' : 'opp';
    c.say(g.first === 'you' ? 'The Shofar passes to the human, who takes the first turn of Round ' + (g.round + 1) + '.'
      : 'The Shofar passes to the automa, who takes the first turn of Round ' + (g.round + 1) + '.', 'after', 'do', true);
    c.say('The automa\u2019s Focus and Scheme Cards are shuffled again.', 'after', 'note');
    if (g.hc) {
      // The human's new Draw Pile: the Character Cards played this Round that were not tucked. The seed decides its order,
      // and the helper keeps that order to itself: the human must not know which cards are coming.
      var hc = hcOf(g), all = D.CHARACTERS.map(function (x) { return x.id; });
      var opt = function (id) { return { v: all.indexOf(id), label: charName(id), img: 'cards/' + id, tall: true }; };
      var ids = function (list) { return list.slice().sort(function (a, b) { return a - b; }).map(function (i) { return all[i]; }); };
      var inAll = function (list) { return all.filter(function (id) { return list.indexOf(id) >= 0; }); };
      var can = inAll(hc.loose ? hc.hand.concat(hc.board) : hc.board), nT = Math.min(g.round === 1 ? 1 : 2, can.length);
      var now = nT ? ids(c.ask({ id: 'hTuck', help: 'after', multi: true, count: nT,
        text: nT === 1 ? 'Which Character Card did the human tuck under the Player Aid at this Sabbath?' : 'Which 2 Character Cards did the human tuck under the Player Aid at this Sabbath?',
        note: hc.loose ? 'Tucked cards stay out of the new Draw Pile.' : 'These are the cards the human played this Round. Tucked cards stay out of the new Draw Pile.', options: can.map(opt) })) : [];
      var left = can.filter(function (id) { return now.indexOf(id) < 0; }), hand = hc.hand.slice(), board = left;
      if (hc.loose) {
        var hn = Math.min(hc.n, left.length);
        hand = hn ? ids(c.ask({ id: 'hHand', help: 'after', multi: true, count: hn, text: 'Which ' + plural(hn, 'Character Card') + (hn === 1 ? ' is' : ' are') + ' in the human\u2019s hand?',
          note: 'Cards in hand stay there.', options: left.map(opt) })) : [];
        board = left.filter(function (id) { return hand.indexOf(id) < 0; });
      }
      var pile = hc.pile.concat(shuffle(board, seeded(g.seed, 'hchars' + g.round)));
      if (board.length) c.say('The human makes a new Draw Pile from the ' + plural(board.length, 'played Character Card') + ' that ' + (board.length === 1 ? 'was' : 'were') +
        ' not tucked, in any order. The helper shows which card to draw after each human turn.', 'after', 'you');
      var d = Math.max(0, Math.min((hc.big ? 5 : 4) - hand.length, pile.length));
      if (d) {
        c.say('The human draws to hand, as the seed decides: the ' + pile.slice(0, d).map(charName).join(' and the ') + '.', 'after', 'you');
        var st = c.steps[c.steps.length - 1]; st.cards = pile.slice(0, d); st.plain = true;
      }
      g.hc = { pile: pile.slice(d), hand: hand.concat(pile.slice(0, d)), board: [], tucked: hc.tucked.concat(now), big: hc.big, bigTile: hc.bigTile };
    }
    g.round += 1; g.turn = 0; g.phase = 'turn'; g.focus = g.scheme = null;
  };

  SCRIPTS.final = function (c) {
    var g = c.g;
    c.title = 'End game scoring';
    var lead = leader(c);
    var silver = g.silver + g.gold * 3;
    c.say(g.gold + ' Gold becomes ' + (g.gold * 3) + ' Silver, for ' + silver + ' Silver in all.', 'final', 'note');
    g.silver = silver; g.gold = 0;
    if (silver >= 5) gainVP(c, Math.floor(silver / 5), '1VP per 5 Silver: ');
    if (lead === 'opp') gainVP(c, 3, 'Altar Leader: ');
    else c.say('The human is the Altar Leader and gains 3VP.', 'final', 'you');
    var wallVP = g.walls.reduce(function (n, id) { return n + wallCard(id).vp; }, 0);
    if (g.walls.length) gainVP(c, wallVP, plural(g.walls.length, 'Wall Card') + ': ');
    var theirs = gateIds(g, 'opp');
    if (theirs.length) gainVP(c, theirs.reduce(function (n, id) { return n + D.GATES[id].vp; }, 0), plural(theirs.length, 'Gate Card') + ': ');
    if (g.scribes.length) gainVP(c, g.scribes.reduce(function (n, r) { return n + r; }, 0), plural(g.scribes.length, 'Scribe') + ' by row: ');
    c.say('The automa finishes on ' + g.vp + 'VP.', 'final', 'note', true);
    g.phase = 'over';
  };

  // Things that happen on the player's own turn.
  SCRIPTS.paid = function (c) {
    c.title = 'The human paid the automa Silver';
    var n = c.ask({ id: 'paid', help: 'yours', text: 'How much Silver did the human pay the automa?', options: numbers(1, 4) });
    c.g.silver += n;
    c.say('Move ' + n + ' Silver from the human\u2019s Supply to the automa\u2019s.', 'yours', 'do', 'The human pays ' + n + ' Silver from the human\u2019s Supply.');
  };
  SCRIPTS.connected = function (c) {
    c.title = 'The human made a connection';
    var ids = D.GATE_RING.filter(function (id) { return !D.GATES[id].neutral; });
    var gate = c.ask({ id: 'connGate', help: 'connect', text: 'Which Gate is in the connection?', note: 'Only log a connection when the Wall or the Gate is the automa\u2019s.',
      options: ids.map(function (id) { return { v: id, label: D.GATES[id].name.replace(' Gate', '') }; }) });
    if (!D.GATES[gate].corner && !c.g.gates[gate]) c.g.gates[gate] = 'you';
    c.say('The connection to the ' + D.GATES[gate].name + ' gives ' + rewardText(D.GATES[gate].connect) + '. The automa gains it too:', 'connect', 'note');
    reward(c, D.GATES[gate].connect, '');
  };
  SCRIPTS.youFilled = function (c) {
    c.title = 'The human filled a Temple Sector';
    sector(c, 'you');
  };

  // The human builds a Wall, in a game where the seed draws the human's Wall Cards: 3 are drawn, 1 is built,
  // and of the other 2 the human puts one back on top of the Draw Pile and one on the bottom (rulebook: Building Walls).
  SCRIPTS.hWall = function (c) {
    var g = c.g, top = g.hw.slice(0, 3);
    var words = function (id) { var w = wallCard(id); return '\u201c' + w.text.replace(/\.$/, '') + '\u201d (' + w.vp + 'VP in the corner)'; };
    var opt = function (id) { return { v: id, label: wallCard(id).text.replace(/\.$/, ''), img: 'walls/' + id }; };
    c.title = 'The human built a Wall';
    if (!top.length) { c.say('The human has no Wall Cards left to draw.', 'yours', 'note', true); return; }
    var pick = top.length === 1 ? top[0] : c.ask({ id: 'hWallPick', help: 'yours', text: 'The seed draws these ' + top.length + ' Wall Cards for the human. Which one does the human build?',
      note: 'Find them in the human\u2019s Wall Cards.', options: top.map(opt) });
    var rest = top.filter(function (id) { return id !== pick; });
    var up = rest.length === 2 ? c.ask({ id: 'hWallTop', help: 'yours', text: 'Which of the other 2 Wall Cards goes back on top of the human\u2019s Draw Pile?',
      note: 'The other one goes to the bottom of the pile.', options: rest.map(opt) }) : rest[0];
    var down = rest.filter(function (id) { return id !== up; })[0];
    g.hw = g.hw.slice(top.length);
    if (up) g.hw.unshift(up);
    if (down) g.hw.push(down);
    g.hwBuilt.push(pick);
    c.say('The human builds this Wall Card: ' + words(pick) + '.', 'yours', 'you');
    c.steps[c.steps.length - 1].wall = pick;
    if (down) c.say('On top of the human\u2019s Draw Pile: ' + words(up) + '. On the bottom: ' + words(down) + '.', 'yours', 'you');
    else if (up) c.say('Back on the human\u2019s Draw Pile: ' + words(up) + '.', 'yours', 'you');
  };

  // The human placed a Scribe on the Scroll Tile that makes the hand 1 larger (rulebook: +1 Hand Size).
  SCRIPTS.hBig = function (c) {
    var g = c.g;
    c.title = 'The human\u2019s hand is 1 card larger';
    hcOf(g).big = true;
    var n = humanDraw(g).length;
    c.say('The human\u2019s hand size is now 5 Character Cards. ' + (n ? 'When this turn is finished the human draws ' + plural(n, 'card') + '.' : 'The human\u2019s Draw Pile has no card left to draw this Round.'), 'yours', 'you');
  };

  // ---- Session: the game, what is in progress, and the undo history ------
  var TITLES = { prepare: 'Prepare for Sabbath', sabbath: 'Sabbath', after: 'After Sabbath', final: 'End game scoring' };
  function newSession(side, rnd, altar, heroes, corners, seed, human) { return { g: newGame(side, rnd, altar, heroes, corners, seed, human), pending: null, last: null, history: [] }; }

  // Start an action. kind: 'turn', one of the phase names, or a "your turn" event.
  // pre: a change to make to the game first, as part of this action (so Undo takes both back together).
  function start(S, kind, rnd, pre) {
    var base = clone(S.g);
    if (pre) pre(base);
    if (kind === 'turn') {
      base.focus = base.focusDeck.shift(); base.focusDiscard.push(base.focus);
      base.scheme = base.schemeDeck.shift(); base.schemeDiscard.push(base.scheme);
      base.turn += 1;
    }
    S.pending = { kind: kind, base: base, answers: [] };
    return advance(S, rnd);
  }
  function advance(S, rnd) {
    var p = S.pending, res = run(p.kind, p.base, p.answers);
    if (!res.done) { p.res = res; return res; }
    var g = res.g;
    if (p.kind === 'after') {
      rnd = rnd || Math.random;
      g.deals = (g.deals || 0) + 1;   // which reshuffle this is, so a seeded game shuffles the same way every time
      g.focusDeck = shuffle(Object.keys(D.FOCUS), g.seed ? seeded(g.seed, 'focus' + g.deals) : rnd); g.focusDiscard = [];
      g.schemeDeck = shuffle(Object.keys(D.SCHEME), g.seed ? seeded(g.seed, 'scheme' + g.deals) : rnd); g.schemeDiscard = [];
    }
    g.log.push({ title: res.title, focus: p.kind === 'turn' ? g.focus : null, scheme: p.kind === 'turn' ? g.scheme : null,
      rows: res.rows, steps: res.steps.map(function (s) { var o = { t: s.t, kind: s.kind, sec: s.sec, b: s.b }; if (s.wall) o.wall = s.wall; if (s.cards) o.cards = s.cards; if (s.plain) o.plain = true; return o; }) });
    S.history.push(JSON.stringify(S.g));
    if (S.history.length > 80) S.history.shift();
    S.last = { kind: p.kind, title: res.title, steps: res.steps, rows: res.rows, focus: p.kind === 'turn' ? g.focus : null, scheme: p.kind === 'turn' ? g.scheme : null };
    S.g = g; S.pending = null;
    return res;
  }
  function answer(S, value, rnd) { S.pending.answers.push(value); return advance(S, rnd); }
  // Take back the last answer, or the whole action if nothing was answered yet.
  function back(S) {
    if (!S.pending) return;
    if (S.pending.answers.length) { S.pending.answers.pop(); advance(S); } else S.pending = null;
  }
  // Undo the last finished action (or drop the one in progress).
  function undo(S) {
    if (S.pending) { S.pending = null; return true; }
    if (!S.history.length) return false;
    S.g = JSON.parse(S.history.pop()); S.last = null;
    return true;
  }
  // What the main button does next.
  function next(S) {
    var g = S.g;
    if (g.phase === 'over') return null;
    if (g.phase === 'turn') return { kind: 'turn', label: g.round === 1 && g.turn === 0 ? 'First automa turn' : 'Next automa turn' };
    return { kind: g.phase, label: TITLES[g.phase] };
  }

  var LOGIC = { shuffle: shuffle, newGame: newGame, newSession: newSession, run: run, start: start, resume: advance, answer: answer, back: back, undo: undo, next: next,
    mainWorkers: mainWorkers, pickOption: pickOption, gateOrder: gateOrder, dirWords: dirWords, rewardText: rewardText, wallCard: wallCard, gateIds: gateIds, humanCards: humanCards, humanDraw: humanDraw, humanHand: humanHand, humanPlay: humanPlay,
    freshTemple: freshTemple, templeSpace: templeSpace, freshTorah: freshTorah, reachable: reachable, branchPath: branchPath, bumpWhite: bumpWhite };
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  else root.EN_SOLO_LOGIC = LOGIC;
})(typeof window !== 'undefined' ? window : this);
