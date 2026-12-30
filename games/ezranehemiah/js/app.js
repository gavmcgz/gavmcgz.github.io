/* Ezra and Nehemiah setup helper: screens and state. */
(function () {
  'use strict';
  var D = window.EN_DATA, L = window.EN_LOGIC;
  var KEY = 'en-setup-v1';
  var app = document.getElementById('app');
  var STEPS3 = [['rubble', 'Rubble'], ['scrolls', 'Scroll tiles'], ['altar', 'Altar Card']];
  // A solo setup has a fourth step: the human's own Development Tiles.
  // With the human's cards drawn by the seed too, a fifth: the human's starting hand.
  function steps() { return !state.solo ? STEPS3 : STEPS3.concat([['dev', 'Development Tiles']], state.humanCards ? [['cards', 'Human\u2019s cards']] : []); }

  var state = load() || { players: '4', promos: { a: false, b: false, c: false }, view: 'home', step: 'rubble',
    zoomed: false, rubble: null, scrolls: null, altar: null, stale: false };
  // solo: the player count picked on the home page is Solo, not 2. Both use the 1-2 player setup, but only Solo shows the Solo Helper.
  // (A helper saved before that choice existed keeps the Solo Helper if it was set to 1-2 players.)
  if (state.solo === undefined) state.solo = state.players === '1-2';
  if (!state.solo && state.view === 'solo') state.view = 'home';
  // The Promos page is gone: its tiles are under Scroll Tiles and its cards under Altar Cards.
  if (state.view === 'promos') state.view = 'altars';
  if (state.ref === 'promos') state.ref = 'altars';
  // state.dev used to hold the type showing on the Development Tiles reference page; that is state.devRef now.
  if (typeof state.dev === 'string') { state.devRef = state.dev; state.dev = null; }
  if (!state.solo && state.step === 'dev') state.step = 'rubble';
  if (state.step === 'cards' && !(state.solo && state.humanCards)) state.step = 'rubble';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: carry on unsaved */ }
  }
  // A shared link (#s=code) replaces the setup with the one it carries.
  function takeLink() {
    var sm = /^#seed=([\w-]+)/.exec(location.hash);
    if (sm) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* keep the address as it is */ }
      if (!L.parseSeed(sm[1])) return false;
      useSeed(L.parseSeed(sm[1]).seed); state.seedRandom = false; window.EN_SOLO.showNew(); state.view = 'solo'; save();
      return true;
    }
    var m = /^#s=([\w-]+)/.exec(location.hash), got = m && L.decodeSetup(m[1]);
    if (!m) return false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* keep the address as it is */ }
    if (!got) return false;
    state.players = got.players; if (got.players !== '1-2') state.solo = false; state.rubble = got.rubble; state.scrolls = got.scrolls; state.altar = got.altar; state.seed = null; state.dev = null;
    state.stale = false; state.view = 'setup'; state.step = 'rubble'; state.zoomed = false; state.pan = null; state.only = null;
    save();
    return true;
  }
  function shareUrl() {
    return location.href.split('#')[0] + (seed() ? '#seed=' + L.showSeed(state.seed) : '#s=' + L.encodeSetup(state));
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function pct(n) { return (n * 100).toFixed(3) + '%'; }

  // ---- Drawing -----------------------------------------------------------
  // ---- Solo seed ---------------------------------------------------------
  // The seed of the solo setup on screen, if it has one.
  function seed() { return state.solo && state.seed ? state.seed : null; }
  function soloSide() { return window.EN_SOLO ? window.EN_SOLO.side() : 'A'; }
  // Lay out everything the seed stands for: Rubble, Scroll Tiles, Altar Card, Development Tiles, promo packs, Solo Board side.
  function useSeed(code) {
    var s = L.seedSetup(code);
    state.seed = code; state.solo = true; state.players = '1-2'; state.promos = s.promos;
    state.rubble = s.rubble; state.scrolls = s.scrolls; state.altar = s.altar; state.dev = s.dev; state.stale = false;
    if (window.EN_SOLO) window.EN_SOLO.setSide(s.side);
  }
  // The promo packs or the Solo Board side changed: same seed, new first character.
  function reseed() { if (seed()) useSeed(L.reflagSeed(state.seed, state.promos, soloSide())); }
  function drawAll() {
    if (state.solo) { useSeed(L.newSeed(state.promos, soloSide())); return; }
    state.seed = null; state.dev = null;
    state.rubble = L.drawRubble(state.players);
    state.scrolls = L.drawScrolls(state.promos);
    state.altar = L.drawAltar(state.promos);
    state.stale = false;
  }
  // After a promo change: redraw anything that uses a pack no longer ticked,
  // and flag the rest so the user can choose to draw again.
  function promosChanged() {
    var ok = function (pack) { return !pack || state.promos[pack]; };
    if (seed()) { reseed(); save(); render(); return; }
    if (state.scrolls) {
      var bad = state.scrolls.some(function (row) { return row.some(function (id) { return !ok(D.TILES[id].pack); }); });
      if (bad) state.scrolls = L.drawScrolls(state.promos); else state.stale = true;
    }
    if (state.altar) {
      var side = D.ALTAR.filter(function (a) { return a.id === state.altar; })[0];
      if (!ok(side.pack)) state.altar = L.drawAltar(state.promos); else state.stale = true;
    }
    save(); render();
  }

  // ---- Shared pieces -----------------------------------------------------
  function packsHtml() {
    return '<div class="packs">' + D.PACKS.map(function (p) {
      return '<div class="pack"><div class="packrow"><label><input type="checkbox" data-pack="' + p.id + '"' + (state.promos[p.id] ? ' checked' : '') + '>' +
        '<span class="name">' + esc(p.name) + '</span></label>' +
        '<button type="button" class="icon-btn" data-pack-info="' + p.id + '" aria-label="Show everything in ' + esc(p.name) + '"><span class="q">?</span></button></div>' +
        '</div>';
    }).join('') + '</div>';
  }
  function segHtml() {
    // Solo and 2 players share one setup; the difference is whether the Solo Helper is offered.
    var now = state.players === '1-2' ? (state.solo ? 'solo' : '2') : state.players;
    return '<div class="seg" role="group" aria-label="Players">' + [['solo', 'Solo'], ['2', '2'], ['3', '3'], ['4', '4']].map(function (p) {
      return '<button type="button" data-players="' + p[0] + '" aria-pressed="' + (now === p[0]) + '">' + p[1] + '</button>';
    }).join('') + '</div>';
  }
  function cube(k) { return '<span class="cube cube--' + k + '" title="' + D.RESOURCES[k].name + '"></span>'; }

  // ---- Home --------------------------------------------------------------
  function homeHtml() {
    var has = !!state.rubble;
    return '<div class="home">' +
      '<div class="group"><div class="eyebrow">Setup helper</div><h1>Ezra &amp; Nehemiah</h1>' +
      '<p class="muted">Randomises the scroll tiles, the rubble on the walls and the Altar Card.</p></div>' +
      '<div class="group"><h2>Players</h2>' + segHtml() + '</div>' +
      '<div class="group"><h2>Promos you own</h2>' + packsHtml() +
      '</div>' +
      '<div class="spacer"></div><div class="actions">' +
      (state.solo ? '<button type="button" class="btn btn--primary btn--big" data-act="solo-new">New solo game</button>' +
        (window.EN_SOLO.started() ? '<button type="button" class="btn btn--big" data-act="solo-go">Continue the solo game</button>' : '')
      : '<button type="button" class="btn btn--primary btn--big" data-act="new">' + (has ? 'New setup' : 'Start setup') + '</button>' +
        (has ? '<button type="button" class="btn btn--big" data-act="resume">Back to the current setup</button>' : '')) +
      '</div>' +
      '<div class="group"><h2>Reference</h2>' + Object.keys(REF).map(function (g) {
        return '<div class="refrow"><b>' + REF[g].name + '</b><div class="refs">' + REF[g].pages.map(function (p) {
          return '<button type="button" class="btn" data-ref="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<a class="sitelink" href="../../" target="_top">&larr; MyAutoma home</a></div>';
  }

  // ---- Reference: Character Cards ---------------------------------------
  // Only what is particular to this card; the general rules sit behind the "?" button.
  function spotText(c, id) {
    if (id === 'score') return [c.score];
    return (c.gatekeeper ? ['Pay the Gatekeeper of the ' + c.gate + ' 1 Silver, then take ONE option:'] : []).concat(c.trades);
  }
  // A choice of a single option is written as ONE in the text and shown bold and underlined.
  function rich(t) { return esc(t).replace(/\bONE\b/g, '<strong class="one">ONE</strong>'); }
  function clarHtml(notes) {
    return notes && notes.length ? '<div class="clar"><h3>Clarifications</h3><ul>' + notes.map(function (n) {
      // n[2], when present, lists the BoardGameGeek threads the note came from.
      var links = (n[2] || []).map(function (id, i, all) {
        return '<a class="ext" href="https://boardgamegeek.com/thread/' + id + '" target="_blank" rel="noopener">BGG thread' + (all.length > 1 ? ' ' + (i + 1) : '') + '</a>'; }).join(' ');
      return '<li>' + rich(n[0]) + ' <span class="src">' + esc(n[1]) + (links ? ' <span class="src-links">' + links + '</span>' : '') + '</span></li>'; }).join('') + '</ul></div>' : '';
  }
  // Top navigation: Home, then the three sections, then the pages of the section you are in.
  var HOME_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11 12 3.5 20.5 11"/><path d="M5.5 9.5V20h4.8v-5.5h3.4V20h4.8V9.5"/></svg>';
  function navHtml(cat, subs) {
    var cur = function (on) { return on ? ' aria-current="step"' : ''; };
    return '<div class="topbar"><button type="button" class="btn navhome" data-act="home" aria-label="Home">' + HOME_ICON + '</button>' +
      '<div class="steps cats"><button type="button" data-cat="setup"' + cur(cat === 'setup') + '>Setup</button>' +
      '<button type="button" data-cat="ref"' + cur(cat === 'ref') + '>Reference</button>' +
      (state.solo ? '<button type="button" data-cat="solo"' + cur(cat === 'solo') + '>Solo Helper</button>' : '') + '</div>' +
      '<div class="steps subs">' + subs + '</div></div>';
  }
  // Reference has two groups, each with its own pages.
  var REF = {
    cards: { name: 'Cards', pages: [['cards', 'Character Cards'], ['walls', 'Wall Cards'], ['altars', 'Altar Cards']] },
    tiles: { name: 'Tiles', pages: [['tiles', 'Scroll Tiles'], ['dev', 'Development Tiles']] } };
  function refGroup(view) { return Object.keys(REF).filter(function (g) { return REF[g].pages.some(function (p) { return p[0] === view; }); })[0]; }
  function refTop(title) {
    var g = refGroup(state.view), cur = function (on) { return on ? ' aria-current="step"' : ''; };
    return navHtml('ref', Object.keys(REF).map(function (k) { return '<button type="button" data-ref-group="' + k + '"' + cur(k === g) + '>' + REF[k].name + '</button>'; }).join('')) +
      '<div class="steps packtabs reftabs" role="group" aria-label="' + REF[g].name + '">' + REF[g].pages.map(function (p) {
        return '<button type="button" data-ref="' + p[0] + '"' + cur(p[0] === state.view) + '>' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="stephead"><div class="txt"><div class="eyebrow">Reference: ' + REF[g].name + '</div><h1>' + title + '</h1></div></div>';
  }
  function cardsHtml() {
    var c = D.CHARACTERS.filter(function (x) { return x.id === state.card; })[0] || D.CHARACTERS[0];
    return '<div class="setup">' + refTop('Character Cards') +
      '<p class="small muted">Every player has the same 10 cards. Pick a card to see how it scores at each Sabbath and what its Trade does.</p>' +
      '<div class="chips" role="group" aria-label="Choose a card">' + D.CHARACTERS.map(function (x) {
        return '<button type="button" data-card="' + x.id + '" aria-pressed="' + (x.id === c.id) + '"><span>' + x.name + '</span><span class="flags" aria-hidden="true">' +
          x.banners.map(function (b) { return '<i class="flag flag--' + b + '"></i>'; }).join('') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="cardhelp"><div class="bigcard"><img src="img/cards/' + c.id + '.webp" alt="The ' + c.name + ' Character Card"></div>' +
      '<div class="notes">' + D.CARD_SPOTS.map(function (s) {
        return '<div class="note"><div class="note-head"><b>' + s.title + '</b>' +
          '<button type="button" class="icon-btn" data-spot-help="' + s.id + '" aria-label="How ' + s.title + ' works"><span class="q">?</span></button></div>' +
          spotText(c, s.id).map(function (t) { return '<span class="p">' + rich(t) + '</span>'; }).join('') + clarHtml(c.notes[s.id]) + '</div>';
      }).join('') + '</div></div></div>';
  }

  // ---- Reference: Wall Cards ---------------------------------------------
  function wallsHtml() {
    return '<div class="setup">' + refTop('Wall Cards') +
      '<p class="small muted">Each player has the same 12 Wall Cards. When you build a Wall you draw 3, place 1 on the board and gain its benefit straight away. ' +
      'One of the other two goes back on top of your pile and one on the bottom.</p>' +
      '<div class="wallgrid">' + D.WALL_CARDS.map(function (w) {
        return '<div class="wallitem"><img src="img/walls/' + w.id + '.webp" alt=""><b>' + esc(w.text) + '</b></div>';
      }).join('') + '</div></div>';
  }

  // ---- Reference: every Scroll Tile -------------------------------------
  function tilesHtml() {
    var f = D.TILE_FILTERS.filter(function (x) { return x.id === state.filter; })[0];
    var order = { gold: 0, wood: 1, stone: 2 };
    var ids = Object.keys(D.TILES).filter(function (id) { return !f || f.tiles.indexOf(id) >= 0; })
      .sort(function (a, b) { return order[D.TILES[a].type] - order[D.TILES[b].type]; });
    return '<div class="setup">' + refTop('Scroll Tiles') +
      '<p class="small muted">Every Scroll Tile in the game, promos included. Pick a symbol to show only the tiles that involve it, and tap a tile to see what it does.</p>' +
      '<div class="filters" role="group" aria-label="Filter the tiles">' + D.TILE_FILTERS.map(function (x) {
        return '<button type="button" class="filter' + (x.wide ? ' filter--wide' : '') + '" data-filter="' + x.id + '" aria-pressed="' + (f === x) + '">' +
          '<img src="img/icons/' + x.id + '.webp" alt=""><span>' + esc(x.name) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="tilecount"><b>' + (f ? esc(f.name) + ': ' : 'All tiles: ') + ids.length + '</b>' +
      (f ? '<button type="button" class="btn btn--small" data-filter="' + f.id + '">Show all</button>' : '') + '</div>' +
      '<div class="tilegrid">' + ids.map(function (id) {
        var t = D.TILES[id];
        return '<button type="button" class="tile" data-tile="' + id + '" aria-label="' + esc(t.text) + '"><img src="img/tiles/' + id + '.webp" alt="" loading="lazy">' +
          '<span class="tileq" aria-hidden="true">?</span></button>';
      }).join('') + '</div></div>';
  }

  // ---- Reference: Altar Cards -------------------------------------------
  function altarName(a) { var same = D.ALTAR.filter(function (x) { return !x.pack === !a.pack; }); return (a.pack ? 'Promo side ' : 'Side ') + (same.indexOf(a) + 1); }
  function altarsHtml() {
    var a = D.ALTAR.filter(function (x) { return x.id === state.altarRef; })[0] || D.ALTAR[0];
    var pack = a.pack ? D.PACKS.filter(function (p) { return p.id === a.pack; })[0] : null;
    var cols = ['Behind Zechariah', 'Between the Prophets', 'Ahead of Haggai'];
    return '<div class="setup">' + refTop('Altar Cards') +
      '<p class="small muted">The game has 2 double-sided Altar Cards, and the Altar Card Promo adds 2 more: 8 sides in all. One side is used each game. ' +
      'Pick a side to see where it puts the Prophets and what its Prophets\u2019 Judgment gives.</p>' +
      '<div class="altarpick" role="group" aria-label="Choose an Altar Card side">' + D.ALTAR.map(function (x) {
        return '<button type="button" data-altar-ref="' + x.id + '" aria-pressed="' + (x === a) + '"><img src="img/altar/' + x.id + '.webp" alt=""><span>' + altarName(x) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="cardhelp cardhelp--altar"><div class="bigcard bigcard--wide"><img src="img/altar/' + a.id + '.webp" alt="Altar Card, ' + altarName(a) + '"></div>' +
      '<div class="notes">' +
      '<div class="note"><div class="note-head"><b>Where the Prophets stand</b></div>' +
      '<span class="p">The numbers on the two red flags are Altar Track spaces. The top numbers are for Round 1, the middle for Round 2 and the bottom for Round 3.</span>' +
      '<table class="ptable"><tr><th></th><th>Zechariah</th><th>Haggai</th></tr>' + a.flags.map(function (f, i) {
        return '<tr><th>Round ' + (i + 1) + '</th><td>Space ' + f[0] + '</td><td>Space ' + f[1] + '</td></tr>'; }).join('') + '</table>' +
      '<span class="p">The Prophets are placed at setup and move on after each Sabbath.</span></div>' +
      '<div class="note"><div class="note-head"><b>Prophets\u2019 Judgment</b></div>' +
      '<span class="p">When preparing for each Sabbath, every player resolves one space of the card: the row for the current Round, in the column for where their Altar Marker is.</span>' +
      '<div class="jtable"><span></span>' + cols.map(function (c) { return '<span class="jh"><span>' + c + '</span></span>'; }).join('') + a.rows.map(function (row, i) {
        return '<span class="jh jh--row"><span>Round ' + (i + 1) + '</span></span>' + row.map(function (c) {
          return '<span class="jcell jcell--' + (c.charAt(0) === '-' ? 'bad' : 'good') + '"><span>' + esc(c.slice(1)) + '</span></span>'; }).join(''); }).join('') + '</div>' +
      '<span class="p jkey"><i class="jdot jdot--good"></i>Reward <i class="jdot jdot--bad"></i>Penalty</span>' +
      judgmentNotes(a).map(function (t) { return '<span class="p">' + esc(t) + '</span>'; }).join('') + '</div>' +
      (pack ? '<div class="note"><div class="note-head"><b>' + esc(pack.name) + '</b></div><span class="p">' + packHint(pack) + '</span></div>' : '') +
      '</div></div></div>';
  }

  // ---- Reference: Development Tiles -------------------------------------
  // One side of a tile: its picture with numbered boxes, and beside it what each box holds and means.
  function devSide(t, side, title) {
    var f = t[side];
    return '<div class="devside' + (f.w > f.h * 1.2 ? ' devside--wide' : '') + (f.w > f.h * 0.9 ? ' devside--stack' : '') + '"><h3>' + title + '</h3><div class="devfig"><span class="pic-wrap" style="--ar:' + (f.w / f.h).toFixed(3) + '"><img src="img/dev/' + t.id + '-' + side + '.webp" alt="' + t.one + ', ' + title.toLowerCase() + '">' +
      f.m.map(function (k, i) { return '<span class="mk" style="left:' + k[0] + '%;top:' + k[1] + '%;width:' + k[2] + '%;height:' + k[3] + '%"><b>' + (i + 1) + '</b></span>'; }).join('') + '</span>' +
      '<ol class="mk-list devlist">' + f.m.map(function (k, i) { return '<li><b>' + (i + 1) + '</b><span><i>' + esc(k[4]) + '</i>' + esc(k[5]) + '</span></li>'; }).join('') +
      (f.note ? '<li class="devnote"><span>' + esc(f.note) + '</span></li>' : '') + '</ol></div></div>';
  }
  function devHtml() {
    var t = D.DEV_TILES.filter(function (x) { return x.id === state.devRef; })[0] || D.DEV_TILES[0], o = t.others;
    return '<div class="setup">' + refTop('Development Tiles') +
      '<p class="small muted">Each player has 5 Development Tiles on their Player Board, one of each type. A player may pay the cost at the top-left of a tile to turn it over to its better side. Pick a type to see what every spot on it means.</p>' +
      '<div class="chips chips--dev" role="group" aria-label="Choose a type">' + D.DEV_TILES.map(function (x) {
        return '<button type="button" data-dev="' + x.id + '" aria-pressed="' + (x === t) + '">' + (x.icon ? '<img src="img/icons/' + x.icon + '.webp" alt="">' : '') + '<span>' + x.name + '</span></button>'; }).join('') + '</div>' +
      '<div class="devbody">' + devSide(t, 'front', 'Front') + devSide(t, 'back', 'Turned over') +
      '<div class="note devothers"><div class="note-head"><b>' + 'All 4 ' + t.name + ' Tiles' + '</b></div>' +
      '<img src="img/' + o.s + '.webp" alt="' + esc(o.cap) + '" width="' + o.w + '" height="' + o.h + '" loading="lazy"><span class="src devcap">' + esc(o.cap) + '</span>' +
      '<ul>' + o.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><span class="src">' + esc(o.src) + '</span></div>' +
      '<div class="note"><div class="note-head"><b>Clarifications</b></div><ul>' + t.clar.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><span class="src">' + esc(t.src) + '</span></div>' +
      '</div></div>';
  }

  // ---- Setup -------------------------------------------------------------
  var CHEVRON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function glass(plus) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6' + (plus ? 'M10.5 7.5v6' : '') + '"/></svg>';
  }
  var EYE = '<svg class="eye" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.7 7.4-4.4M8.3 13.3l7.4 4.4"/></svg>';
  function shareBtn() { return '<button type="button" class="btn sharebtn" data-act="share">' + SHARE + 'Share</button>'; }
  function boardHtml(inner, key, plain) {
    return '<div class="board-wrap' + (plain ? ' is-plain' : '') + '"' + (plain && state.only ? ' data-only="' + state.only + '"' : '') + '><div class="board-scroll" id="board-scroll">' +
      (inner.indexOf('tilestage') > 0 ? inner : '<div class="board stage"><img class="board-bg" src="img/board.webp" alt="">' + inner + '</div>') + '</div>' + (key || '') +
      '<button type="button" class="pan pan--l" data-pan="-1" aria-label="Show the part of the board to the left" hidden>' + CHEVRON + '</button>' +
      '<button type="button" class="pan pan--r" data-pan="1" aria-label="Show the part of the board to the right" hidden>' + CHEVRON + '</button></div>';
  }
  function zoomBtn() {
    return '<div class="zoomset" role="group" aria-label="Zoom">' +
      '<button type="button" class="btn" data-act="zoom-out" aria-label="Zoom out">' + glass(false) + '</button>' +
      '<button type="button" class="btn" data-act="zoom-in" aria-label="Zoom in">' + glass(true) + '</button></div>';
  }

  // Board size. Zoomed out, the whole board fits. Zoomed in, it is as tall as
  // the screen allows and wide enough that three views (left, middle, right) cover it.
  var anim = 0;
  function moveBoard(sc, board, toW, toX, animate, done) {
    cancelAnimationFrame(anim);
    var fromW = board.offsetWidth, fromX = sc.scrollLeft, t0 = null;
    // The panel hugs the board: narrower than the page when the board is, the full width otherwise.
    var edge = sc.offsetWidth - sc.clientWidth, room = sc.parentNode.clientWidth - edge;
    var still = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = still ? 1 : Math.min(1, (t - t0) / 340), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var w = fromW + (toW - fromW) * e;
      board.style.width = w + 'px';
      sc.style.width = w < room - 0.5 ? (w + edge) + 'px' : '';
      sc.scrollLeft = fromX + (toX - fromX) * e;
      if (p < 1) anim = requestAnimationFrame(frame); else { updatePan(); if (!still && done) done(); }
    }
    if (still) frame(0); else anim = requestAnimationFrame(frame);
  }
  function layoutBoard(animate, keep) {
    var sc = document.getElementById('board-scroll');
    if (!sc) return;
    // The room for the board is the page column, not the panel, which shrinks to fit a board held back by the screen's height.
    var board = sc.querySelector('.stage'), cw = sc.parentNode.clientWidth - (sc.offsetWidth - sc.clientWidth), zoomed = !!state.zoomed;
    var top = sc.getBoundingClientRect().top + window.scrollY;
    var tiles = board.classList.contains('tilestage'), ratio = board.offsetWidth / board.offsetHeight;
    var fit = tiles ? cw : Math.min(cw, Math.max(Math.min(cw, 320), (window.innerHeight - 190) * ratio));
    // Nearly the full width: fill it, so the board's edges line up with everything else.
    if (fit > cw * 0.92) fit = cw;
    var z = Math.min(tiles ? 4 : 2.6, Math.max(tiles ? 1.2 : 1.3, (window.innerHeight - top - 14) / (cw / ratio)));
    var toW = Math.round(zoomed ? cw * z : fit), nowW = board.offsetWidth;
    var frac = keep != null ? keep : nowW > cw + 1 ? sc.scrollLeft / (nowW - cw) : 0.5;
    sc.parentNode.classList.toggle('is-zoomed', zoomed);
    document.querySelectorAll('[data-act="zoom-in"]').forEach(function (b) { b.disabled = zoomed; });
    document.querySelectorAll('[data-act="zoom-out"]').forEach(function (b) { b.disabled = !zoomed; });
    // Once the animation ends, measure again: a page scrollbar may have come or gone.
    moveBoard(sc, board, toW, Math.max(0, toW - cw) * frac, animate, function () { layoutBoard(false); });
    // Zoomed out and filling the frame: hand the width back to CSS so the edges always line up.
    if (!animate && !zoomed && fit >= cw) { board.style.width = ''; sc.scrollLeft = 0; }
  }
  function updatePan() {
    var sc = document.getElementById('board-scroll'), l = document.querySelector('.pan--l'), r = document.querySelector('.pan--r');
    if (!sc || !l) return;
    var max = sc.scrollWidth - sc.clientWidth;
    l.hidden = !state.zoomed || sc.scrollLeft <= 4; r.hidden = !state.zoomed || sc.scrollLeft >= max - 4;
  }
  function pan(dir) {
    var sc = document.getElementById('board-scroll'), board = sc.querySelector('.stage'), max = sc.scrollWidth - sc.clientWidth, x = sc.scrollLeft;
    var n = Math.max(3, Math.ceil(sc.scrollWidth / sc.clientWidth - 0.05)), stops = [];
    for (var i = 0; i < n; i++) stops.push(max * i / (n - 1));
    var to = dir > 0
      ? stops.filter(function (v) { return v > x + 4; })[0]
      : stops.filter(function (v) { return v < x - 4; }).pop();
    if (to !== undefined) moveBoard(sc, board, board.offsetWidth, to, true);
  }

  function rubbleHtml() {
    var r = state.rubble, cells = '';
    // Corner gates: left/top edge, size; x0-x1 and y0-y1 are the runs between them.
    var G = { left: 0.8, top: 1.4, w: 10.6, h: 15.4, x0: 11.4, x1: 88.6, y0: 16.8, y1: 83.2, gap: 0.3, gapY: 0.46 };
    r.spaces.forEach(function (sp) {
      var wall = D.WALLS.filter(function (w) { return w.id === sp.wall; })[0];
      // Spaces are spread evenly between the corner gates (all numbers are % of the board).
      var horiz = sp.wall === 'top' || sp.wall === 'bottom', n = wall.counts.length;
      var cw = (G.x1 - G.x0 - G.gap * (n + 1)) / n, ch = (G.y1 - G.y0 - G.gapY * (n + 1)) / n;
      var box = horiz
        ? 'left:' + (G.x0 + G.gap + sp.index * (cw + G.gap)).toFixed(3) + '%;top:' + (sp.wall === 'top' ? G.top : G.y1) + '%;width:' + cw.toFixed(3) + '%;height:' + G.h + '%'
        : 'left:' + (sp.wall === 'left' ? G.left : G.x1) + '%;top:' + (G.y0 + G.gapY + sp.index * (ch + G.gapY)).toFixed(3) + '%;width:' + G.w + '%;height:' + ch.toFixed(3) + '%';
      // The panel as it is really printed on the board (% of the board), used by the Show board view.
      var real = horiz
        ? '--rl:' + (13.75 + sp.index * 7.32).toFixed(2) + '%;--rt:' + (sp.wall === 'top' ? 1.7 : 82.1) + '%;--rw:7.06%;--rh:16.2%'
        : '--rl:' + (sp.wall === 'left' ? 1.1 : 88.35) + '%;--rt:' + (22.7 + sp.index * 11.09).toFixed(2) + '%;--rw:10.55%;--rh:10.45%';
      var label = sp.status === 'neutral' ? 'Neutral Wall' : sp.status === 'built' ? sp.gate.replace(' ', '<br>') : (sp.gate || '');
      var short = sp.status === 'neutral' ? 'Neutral' : sp.gate ? sp.gate.split(' ')[0] : '';
      var cls = 'cell' + (horiz ? ' cell--v' : '') + (sp.status === 'neutral' ? ' cell--neutral' : sp.status === 'built' ? ' cell--built' : sp.gate ? ' cell--gate' : '') +
        (sp.gate ? ' gm gm--' + sp.wall : '');   // gm: a Gate, badged on its outer edge
      var said = wall.name + ', space ' + (sp.index + 1) + (sp.gate ? ' (' + sp.gate + ')' : '') + ': ' +
        (sp.cubes.length ? sp.cubes.map(function (k) { return D.RESOURCES[k].name; }).join(', ') : sp.status === 'built' ? 'gate to build' : label);
      cells += '<div class="' + cls + '" style="' + box + ';' + real + '"' + (sp.index === 0 ? ' data-wall="' + sp.wall + '"' : '') + ' role="img" aria-label="' + esc(said) + '">' +
        (sp.cubes.length ? '<div class="cubes' + (sp.cubes.length === 3 ? ' cubes--3' : '') + '">' + sp.cubes.map(cube).join('') + '</div>' : '') +
        (label ? '<span class="cell-label">' + label + '</span><span class="cell-label short">' + short + '</span>' : '') + '</div>';
    });
    [['Sheep Gate', '0.8%', '1.4%', 1.1, 1.7, 'tl'], ['Horse Gate', '88.6%', '1.4%', 86.9, 1.7, 'tr'], ['Old Gate', '0.8%', '83.2%', 1.1, 78.2, 'bl'], ['Fountain Gate', '88.6%', '83.2%', 86.9, 78.2, 'br']].forEach(function (c) {
      cells += '<div class="cell cell--gate gm gm--' + c[5] + '" style="left:' + c[1] + ';top:' + c[2] + ';width:10.6%;height:15.4%;--rl:' + c[3] + '%;--rt:' + c[4] + '%;--rw:12%;--rh:20.1%"><span class="cell-label">' + c[0] + '</span><span class="cell-label short">' + c[0].split(' ')[0] + '</span></div>';
    });
    // Setup reminders, drawn in the same style as the spaces they are about.
    // 1-2 players: two reminders share a row above the board. 3 players: the one reminder sits beside the buttons.
    var hintN = '<div class="hint cell cell--neutral"><span>Neutral Wall Cards go here.</span></div>';
    var hints = r.players === '1-2' ? '<div class="hints">' + hintN +
      '<div class="hint cell cell--built"><span>Muster &amp; East Gate cards go here, face down.</span></div></div>' : '';
    // The key doubles as a filter: tap a resource to see only that one, tap it again to see them all.
    var key = '<div class="keys"><div class="key" role="group" aria-label="Show one resource only">' + '<div class="keygate"><span>Gate spaces</span><i class="gateswatch"></i></div>' + ['S', 'W', 'G', 'C'].map(function (k) {
      return '<button type="button" class="keybtn" data-only="' + k + '" aria-pressed="' + (state.only === k) + '">' + cube(k) + '<b>' + D.RESOURCES[k].name + '</b>' + EYE + '</button>'; }).join('') + '</div></div>';
    var supply = '<div class="supply"><h3>Main Supply after setup</h3><div class="supply-row">' + ['S', 'W', 'G', 'C'].map(function (k) {
      return '<span>' + cube(k) + '<span class="nm">' + D.RESOURCES[k].name + '</span><b>' + (D.SUPPLY_EACH + r.leftover[k]) + '</b></span>'; }).join('') + '</div></div>';
    return stepHead('Rubble on the walls', '',
        zoomBtn() + redrawBtn() + shareBtn() +
        (r.players === '3' ? hintN : ''),
        ' tools--row') + hints +
      // The rubble board always uses the clean view: cubes on the printed spaces, thin outlines, no labels.
      boardHtml(cells, key, true) + supply;
  }

  function scrollsHtml() {
    var stage = '<div class="tilestage stage">' + D.SCROLL_ROWS.map(function (row, ri) {
      return '<div class="trow">' + state.scrolls[ri].map(function (id, i) {
        return '<button type="button" class="tile" data-tile="' + id + '" aria-label="' + esc(row.label + ', space ' + (i + 1) + ': ' + D.TILES[id].text) +
          '"><img src="img/tiles/' + id + '.webp" alt=""><span class="tileq">?</span></button>';
      }).join('') + '</div>';
    }).join('') + '</div>';
    return stepHead('Scroll tiles',
        'Place each tile faceup on the matching space of the board. Tap a tile to see what it does.',
        zoomBtn() + redrawBtn() + shareBtn()) +
      staleHtml() + boardHtml(stage);
  }

  function altarHtml() {
    var side = D.ALTAR.filter(function (a) { return a.id === state.altar; })[0];
    return stepHead('Altar Card',
        'Place this side faceup below the Altar and return the other Altar Card to the box.',
        redrawBtn() + shareBtn()) +
      staleHtml() +
      '<div class="altar">' + altarCardHtml(side, 'The chosen Altar Card side', true) + '</div>';
  }
  // An Altar Card with a "?" button that swaps it for the explanation grid.
  function altarCardHtml(side, alt, foot) {
    return '<div class="altarcard">' +
      '<button type="button" class="flipbtn" data-act="flip" aria-expanded="false" aria-label="Explain this Altar Card">' +
      '<span class="q0" aria-hidden="true">?</span><span class="x" aria-hidden="true">\u2715</span></button>' +
      '<div class="flipper"><div class="face"><img src="img/altar/' + side.id + '.webp" alt="' + esc(alt) + '"></div>' +
      '<div class="face face--back" aria-hidden="true">' + judgmentHtml(side, foot) + '</div></div></div>';
  }

  function judgmentNotes(side) {
    var all = side.rows.join(' '), foot = [];
    if (/Lose \d Food/.test(all)) foot.push('For each Food you cannot lose, lose 2VP instead.');
    if (/Retrieve/.test(all)) foot.push('A retrieved Trader or Elder must be assigned straight away as a Farmer or Labourer.');
    return foot;
  }
  // The back of the flipped Altar Card: what each of its nine spaces means.
  function judgmentHtml(side, withFoot) {
    var foot = judgmentNotes(side);
    return '<div class="jgrid">' + side.rows.map(function (row) {
      return row.map(function (c) { return '<span class="jcell jcell--' + (c.charAt(0) === '-' ? 'bad' : 'good') + '">' + esc(c.slice(1)) + '</span>'; }).join('');
    }).join('') + '</div>' + (!withFoot ? '' :
      '<p class="jfoot">In each Prepare for Sabbath, use the row for the current Round: left if you are behind Zechariah, middle if you are between the Prophets, right if you are ahead of Haggai. ' + foot.join(' ') + '</p>');
  }
  function staleHtml() {
    return state.stale ? '<div class="notice"><span>Your promos changed. Draw the scroll tiles and Altar Card again to mix the new ones in.</span>' +
      '<button type="button" class="btn" data-act="redraw-promo">Draw both again</button></div>' : '';
  }
  // With a seed, one part cannot be drawn again on its own: a new seed draws everything.
  function redrawBtn() { return seed() ? '' : '<button type="button" class="btn btn--dark" data-act="redraw">Draw again</button>'; }
  // A seed with its Copy button: above every solo setup step, and in the solo game menu. code: a seed other than the one in Setup.
  function seedHtml(code) {
    code = code || seed();
    return !code ? '' : '<div class="seedbar"><span class="seedgrp"><span class="seedlabel">Seed</span><b class="seedcode">' + L.showSeed(code) + '</b>' +
      '<button type="button" class="btn" data-act="seed-copy" data-seed="' + L.showSeed(code) + '">Copy</button></span></div>' + seedWarnHtml(code);
  }
  // The promo packs a seed was drawn with.
  function promoNames(code) {
    var got = code && L.parseSeed(code);
    return got ? D.PACKS.filter(function (p) { return got.promos[p.id]; }).map(function (p) { return p.name; }) : [];
  }
  // A seed drawn with promos ticked can only be set up by someone who owns those promos.
  function seedWarnHtml(code) {
    var names = promoNames(code || seed());
    return names.length ? '<p class="seedwarn" role="note">' + WARN + '<span><b>This seed uses promos</b>' + names.map(esc).join(', ') + '. Anyone without ' + (names.length > 1 ? 'them' : 'it') +
      ' may not have the components to play this seed.</span></p>' : '';
  }
  // New solo game: a random seed, or one typed in. The box opens on the seed drawn last.
  function seedPickHtml() {
    var rnd = state.seedRandom !== false;
    return '<div class="seedpick"><div class="seedpick-row"><label class="switch"><input type="checkbox" id="seed-random"' + (rnd ? ' checked' : '') + '><span class="switch-track" aria-hidden="true"></span><span>Random Seed</span></label>' +
      (rnd ? '' : '<input type="text" id="seed-box" class="seedbox" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" aria-label="Seed" value="' + (state.seed ? L.showSeed(state.seed) : '') + '">') + '</div>' +
      '<div class="seedpick-row"><label class="switch"><input type="checkbox" id="human-cards"' + (state.humanCards ? ' checked' : '') + '><span class="switch-track" aria-hidden="true"></span><span>Seed also draws the human\u2019s Character and Wall Cards</span></label></div>' +
      (rnd ? '' : '<p id="seed-err" class="seed-err small" hidden>That is not a seed. A seed is 8 letters and numbers, such as 3K7M-92QX.</p>' + seedWarnHtml()) + '</div>';
  }
  // The typed seed can be used (always true for a random seed). If not, say so under the box.
  function seedOk() {
    var box = document.getElementById('seed-box');
    if (state.seedRandom !== false || !box || L.parseSeed(box.value)) return true;
    document.getElementById('seed-err').hidden = false; box.focus();
    return false;
  }
  var WARN = '<svg class="warnicon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500 22.500 21h-21z" fill="#F2B824" stroke="#7A2317" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 9v6" stroke="#7A2317" stroke-width="2.400" stroke-linecap="round"/><circle cx="12" cy="18" r="1.300" fill="#7A2317"/></svg>';
  // The same warning as a pop-up, once for each seed that uses promos, when its Setup is first shown.
  function promoWarn() {
    var code = state.view === 'setup' ? seed() : null, names = promoNames(code);
    if (!names.length) return;
    var key = names.join('|') + code.slice(1);   // the Solo Board side changes only the first character: no second warning
    if (state.warned === key) return;
    state.warned = key; save();
    var dlg = document.getElementById('dlg-tile');
    document.getElementById('dlg-tile-title').textContent = 'This seed uses promos';
    document.getElementById('dlg-tile-body').innerHTML = '<div class="promowarn">' + WARN + '<ul>' + names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
      '<p>Anyone without ' + (names.length > 1 ? 'these promos' : 'this promo') + ' may not have the components to play this seed.</p>' +
      '<div class="q-foot"><button type="button" class="btn btn--yes" data-close>Got it</button></div></div>';
    dlg.classList.add('dlg--warn');
    dlg.addEventListener('close', function () { dlg.classList.remove('dlg--warn'); }, { once: true });
    if (!dlg.open) dlg.showModal();
  }
  function devStepHtml() {
    var d = state.dev;
    return stepHead('Development Tiles', 'The human takes these 5 tiles, undeveloped side faceup, and returns the rest to the box. The automa uses none.', '') +
      (!d ? '<div class="notice"><span>This setup was drawn before seeds existed, so it has no Development Tiles. A new seed draws everything again.</span></div>' :
      devBoardHtml(d));
  }
  // The human's Player Board with the 5 drawn tiles in their places (left, top, width, as % of img/dev/board.webp).
  // Every Traders Tile has the same front, so the row that tells the drawn one apart is shown from its back, above it.
  var PB = { guards: [1.39, 4.23, 28.91], farmers: [33.36, 2.63, 15.99], traders: [58.47, 1.71, 14.01], elders: [81.68, 1.71, 14.09], labourers: [1.39, 67.09, 28.91] };
  function devBoardHtml(d) {
    return '<div class="pboard"><div class="pboard-top"><span class="pb-res"><b>Starting Resources</b>The human starts with the Resources circled on the Guards Tile.</span>' +
      '<img src="img/dev/pick/traders-row-' + (d.traders + 1) + '.webp" alt="The last row on the back of the drawn Traders Tile">' +
      '<span class="pb-trd"><b>Traders Tile</b>Every front is the same. Find the tile with this row on its <b>back</b>.</span></div>' +
      '<div class="pboard-in"><img class="pboard-bg" src="img/dev/board.webp" alt="The human\u2019s Player Board">' + D.DEV_TILES.map(function (t) {
        var at = PB[t.id], src = t.id === 'traders' ? 'traders-front' : 'pick/' + t.id + '-' + (d[t.id] + 1);
        return '<img class="pb-t" style="left:' + at[0] + '%;top:' + at[1] + '%;width:' + at[2] + '%" src="img/dev/' + src + '.webp" alt="' + t.name + ' Tile">';
      }).join('') +
      '<svg class="pb-arrow" viewBox="0 0 24 60" aria-hidden="true"><path d="M12 57V14" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M12 2 23 18H1z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M12 57V14" fill="none" stroke="#A8321F" stroke-width="5" stroke-linecap="round"/><path d="M12 2 22 17H2z" fill="#A8321F"/></svg>' +
      '<svg class="pb-circle" viewBox="0 0 62 170" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round"><ellipse cx="41.7" cy="150" rx="16.5" ry="22" stroke-width="5.5"/><path d="M25 150H18Q10 150 10 142V14" stroke-width="7"/></g><path d="M10 1 21 17H-1z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<g fill="none" stroke="#A8321F" stroke-linecap="round"><ellipse cx="41.7" cy="150" rx="16.5" ry="22" stroke-width="3"/><path d="M25 150H18Q10 150 10 142V14" stroke-width="3.6"/></g><path d="M10 1 20 16H0z" fill="#A8321F"/></svg></div></div>';
  }
  // The human's Character Cards and Wall Cards, when the seed draws them too.
  function humanStepHtml() {
    var h = seed() ? window.EN_SOLO_LOGIC.humanCards(seed()) : null;
    var name = function (id) { return D.CHARACTERS.filter(function (x) { return x.id === id; })[0].name; };
    return stepHead('The human\u2019s cards', 'The seed draws the human\u2019s Character Cards and Wall Cards, so they are not shuffled.', '') +
      (!h ? '' : '<div class="hcards"><div class="note"><div class="note-head"><b>Starting hand</b></div><div class="cardstrip cardstrip--big">' + h.hand.map(function (id) {
        return '<span class="cs"><img src="img/cards/' + id + '.webp" alt="' + name(id) + '"></span>'; }).join('') + '</div>' +
      '<p>The human takes these 4 Character Cards to hand. Keep the other 6 as a pile in any order: the helper shows which one to draw when each human turn is finished.</p></div>' +
      '<div class="note"><div class="note-head"><b>Wall Cards</b></div><div class="wfan">' + [1, 4, 8, 2, 11].map(function (n) {
        return '<img src="img/walls/' + window.EN_SOLO.colour('you') + '/w' + n + '.webp" alt="">'; }).join('') + '</div>' +
      '<p>Keep the human\u2019s 12 Wall Cards as a pile in any order. Each time the human builds a Wall, tap \u201cThe human built a Wall\u201d on the Human turn step: the helper shows the 3 Wall Cards drawn.</p></div></div>');
  }
  function stepHead(title, text, tools, toolsCls) {
    var all = steps(), n = all.map(function (s) { return s[0]; }).indexOf(state.step) + 1;
    return '<div class="stephead"><div class="txt"><div class="eyebrow">Step ' + n + ' of ' + all.length + '</div><h1>' + title + '</h1>' +
      (text ? '<p class="small muted">' + esc(text) + '</p>' : '') + '</div><div class="tools' + (toolsCls || '') + '">' + tools + '</div></div>';
  }
  function setupHtml() {
    var body = state.step === 'rubble' ? rubbleHtml() : state.step === 'scrolls' ? scrollsHtml() : state.step === 'dev' && state.solo ? devStepHtml() : state.step === 'cards' && state.solo ? humanStepHtml() : altarHtml();
    return '<div class="setup">' + navHtml('setup', steps().map(function (s, i) {
      return '<button type="button" data-step="' + s[0] + '"' + (state.step === s[0] ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + s[1] + '</button>';
    }).join('')) + (state.solo ? seedHtml() : '') + body + nextHtml() + '</div>';
  }
  // While a new solo game is being set up, each step leads on to the next, and the last one starts the game.
  function nextHtml() {
    if (!state.solo || !window.EN_SOLO.setting()) return '';
    var all = steps(), nx = all[all.map(function (x) { return x[0]; }).indexOf(state.step) + 1];
    return '<div class="solo-actions">' + (nx ? '<button type="button" class="btn btn--primary btn--big" data-step="' + nx[0] + '">Next: ' + nx[1] + '</button>'
      : '<button type="button" class="btn btn--primary btn--big" data-solo="begin">Finish setup</button>') + '</div>';
  }
  // Open the Solo Helper: the game or Setup in progress, else New solo game.
  function goSolo(fresh) {
    var E = window.EN_SOLO;
    leaveSection();
    if (!fresh && E.setting()) state.view = 'setup';
    else { if (fresh || !E.hasGame()) E.showNew(); else E.showPlay(); state.view = 'solo'; }
    save(); render(); window.scrollTo(0, 0);
  }
  // ---- Copying a seed -----------------------------------------------------
  function copyText(text, b) {
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
    var old = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { if (document.execCommand('copy')) done(); } catch (e) { /* nothing more to try */ }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old); else old();
  }

  function render() {
    // Remember where a zoomed board was scrolled to, so a redraw keeps the same view.
    // (state.pan is kept up to date by the board's scroll listener, so it also survives a visit to another section.)
    var keep = state.zoomed && state.pan != null ? state.pan : null;
    app.innerHTML = state.view === 'home' ? homeHtml() : state.view === 'cards' ? cardsHtml() : state.view === 'walls' ? wallsHtml() : state.view === 'tiles' ? tilesHtml() : state.view === 'altars' ? altarsHtml() : state.view === 'dev' ? devHtml() : state.view === 'solo' ? window.EN_SOLO.html() : setupHtml();
    document.getElementById('dlg-promos-body').innerHTML = packsHtml();
    layoutBoard(false, keep);
    var sc = document.getElementById('board-scroll');
    if (sc) sc.addEventListener('scroll', function () {
      updatePan();
      var max = sc.scrollWidth - sc.clientWidth;
      if (state.zoomed && max > 1) state.pan = sc.scrollLeft / max;
    });
    promoWarn();
  }

  // ---- Dialogs -----------------------------------------------------------
  var openPack = null;
  function packItems(id, cards) {
    return (id === 'c'
      ? D.ALTAR.filter(function (a) { return a.pack === 'c'; }).map(function (a) {
        if (cards) return altarCardHtml(a, 'Promo Altar Card side', false);
        return '<div class="packitem"><img src="img/altar/' + a.id + '.webp" alt=""><span>Prophets start on spaces ' + a.prophets.join(' and ') + '.</span></div>';
      })
      : Object.keys(D.TILES).filter(function (t) { return D.TILES[t].pack === id; }).map(function (t) {
        var words = '<span>' + esc(D.TILES[t].text) + (D.TILES[t].type === 'gold' ? ' <b>Gold back.</b>' : '') + '</span>';
        // A promo tile opens the same pop-up as any other Scroll Tile.
        return '<button type="button" class="packitem packitem--btn" data-tile="' + t + '" aria-label="' + esc(D.TILES[t].text) + ' Show the details.">' +
          '<span class="pimg"><img src="img/tiles/' + t + '.webp" alt=""><span class="tileq" aria-hidden="true">?</span></span>' + words + '</button>';
      })).join('');
  }
  function packHint(p) {
    return esc(p.desc) + ' <a class="ext" href="' + p.url + '" target="_blank" rel="noopener">BGG Listing</a>';
  }
  function showPack(id) {
    var p = D.PACKS.filter(function (x) { return x.id === id; })[0];
    openPack = id;
    document.getElementById('dlg-pack-title').textContent = p.name;
    document.getElementById('dlg-pack-hint').innerHTML = packHint(p);
    document.getElementById('dlg-pack-body').innerHTML = packItems(id);
    document.getElementById('dlg-pack-own').checked = !!state.promos[id];
    document.getElementById('dlg-pack').showModal();
  }
  function showSpotHelp(id) {
    var sp = D.CARD_SPOTS.filter(function (x) { return x.id === id; })[0];
    document.getElementById('dlg-tile-title').textContent = sp.title;
    document.getElementById('dlg-tile-body').innerHTML = sp.help.map(function (t) { return '<p>' + rich(t) + '</p>'; }).join('');
    document.getElementById('dlg-tile').showModal();
  }
  function showTile(id) {
    var t = D.TILES[id];
    document.getElementById('dlg-tile-title').textContent = t.type.charAt(0).toUpperCase() + t.type.slice(1) + ' scroll tile' + (t.pack ? ' (promo)' : '');
    document.getElementById('dlg-tile-body').innerHTML = '<img src="img/tiles/' + id + '.webp" alt=""><p>' + esc(t.text) + '</p>' +
      (t.hero ? '<div class="herostrip"><div class="herostrip-h"><span>Round 1</span><span>Round 2</span><span>Round 3</span></div>' +
        '<img src="img/tiles/hero-' + id + '.webp" alt=""></div><p class="herolines">' + t.hero.map(function (x, i) {
          return '<span><b>Round ' + (i + 1) + ':</b> ' + t.hero.slice(0, i + 1).map(esc).join(' <b><u>AND</u></b> ') + '</span>';
        }).join('') + '</p>' : '') +
      clarHtml(t.notes);
    document.getElementById('dlg-tile').showModal();
  }
  function showShare() {
    var url = shareUrl(), box = document.getElementById('dlg-share-url');
    box.value = url;
    document.getElementById('dlg-share-copy').textContent = 'Copy link';
    document.getElementById('dlg-share-send').hidden = !navigator.share;
    document.getElementById('dlg-share').showModal();
  }
  function copyShare() {
    var box = document.getElementById('dlg-share-url'), b = document.getElementById('dlg-share-copy');
    var done = function () { b.textContent = 'Copied'; };
    box.focus(); box.select();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value).then(done, function () { if (document.execCommand('copy')) done(); });
    else if (document.execCommand('copy')) done();
  }
  // ---- Events ------------------------------------------------------------
  // Remember how far down the page each section was scrolled, for when the user comes back to it.
  function leaveSection() {
    if (state.view === 'home') return;
    state.scrollY = state.scrollY || {};
    state.scrollY[section()] = window.scrollY;
  }
  function flipAltar(ac) {
    var on = ac.classList.toggle('is-flipped'), b = ac.querySelector('.flipbtn');
    b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Show the Altar Card' : 'Explain this Altar Card');
    ac.querySelector('.face--back').setAttribute('aria-hidden', !on);
  }
  function section() { return state.view === 'setup' || state.view === 'solo' || state.view === 'home' ? state.view : 'ref'; }
  window.addEventListener('pagehide', function () { leaveSection(); save(); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-close]');
    // On the Promos page the Altar Card itself flips to its explanation, as its "?" does.
    var pc = !t && e.target.closest('.packlist--altar .altarcard');
    if (pc) { flipAltar(pc); return; }
    if (!t) return;
    var d = t.dataset;
    if ('close' in d) { t.closest('dialog').close(); return; }
    if (state.solo && window.EN_SOLO.click(d)) return;
    if (d.only) {
      state.only = state.only === d.only ? null : d.only; save();
      var bw = t.closest('.board-wrap');
      if (state.only) bw.setAttribute('data-only', state.only); else bw.removeAttribute('data-only');
      bw.querySelectorAll('.keybtn').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.only === state.only); });
      return;
    }
    if (d.players) { if (state.step === 'dev') state.step = 'rubble'; state.solo = d.players === 'solo'; state.players = d.players === 'solo' || d.players === '2' ? '1-2' : d.players; if (state.solo) { goSolo(false); return; } save(); render(); return; }
    if (d.packInfo) { showPack(d.packInfo); return; }
    if (d.altarRef) { state.altarRef = d.altarRef; save(); render(); return; }
    if (d.dev) { state.devRef = d.dev; save(); render(); return; }
    if (d.refGroup) {
      if (d.refGroup === refGroup(state.view)) return;
      leaveSection(); state.ref = state.view = (state.refLast || {})[d.refGroup] || REF[d.refGroup].pages[0][0]; save(); render(); window.scrollTo(0, 0); return;
    }
    if (d.tile) { showTile(d.tile); return; }
    if (d.spotHelp) { showSpotHelp(d.spotHelp); return; }
    if (d.step) { state.step = d.step; state.zoomed = false; state.pan = null; save(); render(); window.scrollTo(0, 0); return; }
    if (d.pan) { pan(+d.pan); return; }
    if (d.ref) { leaveSection(); state.ref = state.view = d.ref; state.refLast = state.refLast || {}; state.refLast[refGroup(d.ref)] = d.ref; save(); render(); window.scrollTo(0, 0); return; }
    if (d.cat) {
      if (d.cat === section()) return;
      leaveSection();
      state.view = d.cat === 'ref' ? (state.ref || 'cards') : d.cat === 'solo' ? 'solo' : state.rubble ? 'setup' : 'home';
      save(); render(); window.scrollTo(0, (state.scrollY || {})[section()] || 0); return;
    }
    if (d.card) { state.card = d.card; save(); render(); return; }
    if (d.filter) { state.filter = state.filter === d.filter ? null : d.filter; save(); render(); return; }
    if (d.altar) { state.altar = d.altar; save(); render(); return; }
    switch (d.act) {
      case 'seed-copy': copyText(d.seed, t); return;
      case 'solo-new': goSolo(true); return;
      case 'solo-go': goSolo(false); return;
      case 'new': drawAll(); state.view = 'setup'; state.step = 'rubble'; state.zoomed = false; state.pan = null; break;
      case 'resume': state.view = 'setup'; break;
      case 'home': leaveSection(); state.view = 'home'; break;
      case 'share': showShare(); return;
      case 'share-copy': copyShare(); return;
      case 'share-send':
        navigator.share({ title: 'Ezra & Nehemiah setup', url: document.getElementById('dlg-share-url').value }).catch(function () { /* cancelled */ });
        return;
      case 'flip':
        flipAltar(t.closest('.altarcard'));
        return;
      case 'zoom-in': case 'zoom-out': state.zoomed = d.act === 'zoom-in'; state.pan = null; save(); layoutBoard(true); return;
      case 'redraw':
        if (seed()) return;
        if (state.step === 'rubble') state.rubble = L.drawRubble(state.rubble.players);
        else if (state.step === 'scrolls') state.scrolls = L.drawScrolls(state.promos);
        else state.altar = L.drawAltar(state.promos);
        break;
      case 'redraw-promo': state.scrolls = L.drawScrolls(state.promos); state.altar = L.drawAltar(state.promos); state.stale = false; break;
      default: return;
    }
    save(); render();
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.pack) { state.promos[t.dataset.pack] = t.checked; promosChanged(); }
    else if (t.id === 'dlg-pack-own' && openPack) { state.promos[openPack] = t.checked; promosChanged(); }
    else if (t.id === 'human-cards') { state.humanCards = t.checked; save(); }
    else if (t.id === 'seed-random') {
      state.seedRandom = t.checked;
      if (!t.checked && !seed()) useSeed(L.newSeed(state.promos, soloSide()));
      save(); render();
    }
  });
  // A whole seed typed into the box takes effect at once: its promo packs and Solo Board side show on the page.
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'seed-box') return;
    var got = L.parseSeed(e.target.value);
    document.getElementById('seed-err').hidden = true;
    if (!got || got.seed === state.seed) return;
    useSeed(got.seed); save(); render();
    var box = document.getElementById('seed-box');
    if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
  });
  // Clicking the dark area outside a dialog closes it.
  document.querySelectorAll('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  });

  window.addEventListener('resize', function () { layoutBoard(false); });
  // What the Solo Mode section (solo.js) borrows from this file.
  window.EN_APP = { esc: esc, rich: rich, clarHtml: clarHtml, navHtml: navHtml, render: render,
    seed: seed, seedHtml: seedHtml, seedPickHtml: seedPickHtml, seedOk: seedOk, packsHtml: packsHtml, reseed: function () { reseed(); save(); },
    humanCards: function () { return !!state.humanCards; },
    hasTile: function (id) { return !!state.scrolls && state.scrolls.some(function (row) { return row.indexOf(id) >= 0; }); },
    go: function (view) { leaveSection(); state.view = view; save(); render(); window.scrollTo(0, 0); },
    // Start solo game: draw the seed (or take the typed one) and open the first Setup step.
    startSetup: function () {
      var box = document.getElementById('seed-box'), got = state.seedRandom === false && box && L.parseSeed(box.value);
      useSeed(got ? got.seed : state.seedRandom === false && state.seed ? state.seed : L.newSeed(state.promos, soloSide()));
      state.view = 'setup'; state.step = 'rubble'; state.zoomed = false; state.pan = null; state.only = null;
      save(); render(); window.scrollTo(0, 0);
    },
    altar: function () { return state.altar; },      // the Altar Card side drawn in Setup, if any
    // The Stone Scroll Tiles (the Heroes) drawn in Setup, left to right, if any.
    heroes: function () { return state.scrolls ? state.scrolls[D.SCROLL_ROWS.map(function (r) { return r.type; }).indexOf('stone')] : null; } };
  window.addEventListener('hashchange', function () { if (takeLink()) { render(); window.scrollTo(0, 0); } });
  takeLink();
  render();
})();

// Inside the MyAutoma home page this helper runs in a frame that is as tall as the phone's largest screen
// (100vh), which is taller than what shows while the browser's address bar is on screen, so the bottom of
// every page was cut off. Keep the frame exactly as tall as the space that is really visible.
(function () {
  try {
    var frame = window.frameElement, host = window.parent;
    if (!frame || host === window) return;
    var fit = function () {
      var vv = host.visualViewport, h = vv ? vv.height : host.innerHeight;
      frame.style.height = Math.max(240, Math.floor(h - frame.getBoundingClientRect().top)) + 'px';
    };
    fit();
    host.addEventListener('resize', fit);
    if (host.visualViewport) host.visualViewport.addEventListener('resize', fit);
    window.addEventListener('pagehide', function () {
      host.removeEventListener('resize', fit);
      if (host.visualViewport) host.visualViewport.removeEventListener('resize', fit);
      frame.style.height = '';
    });
  } catch (e) { /* a frame on another site: nothing to do */ }
})();
