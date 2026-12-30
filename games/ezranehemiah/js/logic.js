/* Randomizer rules. No DOM in here, so it can be tested with Node. */
(function (root) {
  'use strict';
  var D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.EN_DATA;

  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Rubble: fill the bag with everything not set aside, then draw onto each space.
  function drawRubble(players, rnd) {
    rnd = rnd || Math.random;
    var setup = D.PLAYER_SETUP[players];
    var bag = [];
    Object.keys(D.RESOURCES).forEach(function (k) {
      for (var i = 0; i < D.RESOURCES[k].total - D.SUPPLY_EACH; i++) bag.push(k);
    });
    bag = shuffle(bag, rnd);
    var spaces = [];
    D.WALLS.forEach(function (wall) {
      wall.counts.forEach(function (n, i) {
        var top = wall.id === 'top';
        var status = top && setup.neutral.indexOf(i) >= 0 ? 'neutral'
          : top && setup.built.indexOf(i) >= 0 ? 'built' : 'rubble';
        spaces.push({ wall: wall.id, index: i, gate: wall.gates[i] || null, status: status,
          cubes: status === 'rubble' ? bag.splice(0, n) : [] });
      });
    });
    var leftover = { S: 0, W: 0, G: 0, C: 0 };
    bag.forEach(function (k) { leftover[k]++; });
    return { players: players, spaces: spaces, leftover: leftover };
  }

  function tilePool(type, promos) {
    return Object.keys(D.TILES).filter(function (id) {
      var t = D.TILES[id];
      return t.type === type && (!t.pack || promos[t.pack]);
    });
  }

  // Scroll tiles: one random tile of the right back on every space of every row.
  function drawScrolls(promos, rnd) {
    rnd = rnd || Math.random;
    var pools = { gold: shuffle(tilePool('gold', promos), rnd), wood: shuffle(tilePool('wood', promos), rnd),
      stone: shuffle(tilePool('stone', promos), rnd) };
    return D.SCROLL_ROWS.map(function (row) { return pools[row.type].splice(0, row.xs.length); });
  }

  function altarPool(promos) {
    return D.ALTAR.filter(function (a) { return !a.pack || promos[a.pack]; }).map(function (a) { return a.id; });
  }

  function drawAltar(promos, rnd) {
    rnd = rnd || Math.random;
    var pool = altarPool(promos);
    return pool[Math.floor(rnd() * pool.length)];
  }

  // ---- Share link ---------------------------------------------------------
  // A whole setup written as a short code: version, players, Altar Card side, the 18 Scroll Tiles, then the rubble (3 cubes per letter).
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var RES = ['S', 'W', 'G', 'C'], PLAYERS = ['1-2', '3', '4'];
  function encodeSetup(s) {
    var ids = Object.keys(D.TILES);
    var out = '1' + PLAYERS.indexOf(s.rubble.players) + B64.charAt(D.ALTAR.map(function (a) { return a.id; }).indexOf(s.altar));
    s.scrolls.forEach(function (row) { row.forEach(function (id) { out += B64.charAt(ids.indexOf(id)); }); });
    var cubes = [];
    s.rubble.spaces.forEach(function (sp) { sp.cubes.forEach(function (k) { cubes.push(RES.indexOf(k)); }); });
    for (var i = 0; i < cubes.length; i += 3) out += B64.charAt((cubes[i] || 0) * 16 + (cubes[i + 1] || 0) * 4 + (cubes[i + 2] || 0));
    return out;
  }
  // Returns { players, rubble, scrolls, altar }, or null when the code is not a real setup.
  function decodeSetup(code) {
    code = String(code || '');
    if (code.charAt(0) !== '1') return null;
    var players = PLAYERS[+code.charAt(1)], altar = D.ALTAR[B64.indexOf(code.charAt(2))], setup = D.PLAYER_SETUP[players];
    if (!setup || !altar) return null;
    var ids = Object.keys(D.TILES), at = 3, seen = {}, ok = true;
    var scrolls = D.SCROLL_ROWS.map(function (row) {
      return row.xs.map(function () {
        var id = ids[B64.indexOf(code.charAt(at++))];
        if (!id || seen[id] || D.TILES[id].type !== row.type) ok = false;
        seen[id] = true;
        return id;
      });
    });
    var cubes = [];
    for (; at < code.length; at++) {
      var v = B64.indexOf(code.charAt(at));
      if (v < 0) return null;
      cubes.push(RES[v >> 4], RES[(v >> 2) & 3], RES[v & 3]);
    }
    var left = {}, spaces = [], used = 0;
    Object.keys(D.RESOURCES).forEach(function (k) { left[k] = D.RESOURCES[k].total - D.SUPPLY_EACH; });
    D.WALLS.forEach(function (wall) {
      wall.counts.forEach(function (n, i) {
        var top = wall.id === 'top';
        var status = top && setup.neutral.indexOf(i) >= 0 ? 'neutral' : top && setup.built.indexOf(i) >= 0 ? 'built' : 'rubble';
        var mine = status === 'rubble' ? cubes.slice(used, used + n) : [];
        if (status === 'rubble' && mine.length !== n) ok = false;
        used += mine.length;
        mine.forEach(function (k) { if (--left[k] < 0) ok = false; });
        spaces.push({ wall: wall.id, index: i, gate: wall.gates[i] || null, status: status, cubes: mine });
      });
    });
    if (!ok || Math.ceil(used / 3) * 3 !== cubes.length) return null;
    return { players: players, rubble: { players: players, spaces: spaces, leftover: left }, scrolls: scrolls, altar: altar.id };
  }

  // ---- Seed ---------------------------------------------------------------
  // A solo seed is 8 characters. The first holds the choices that change what can be drawn (the promo packs owned and
  // the Solo Board side); the other 7 are random. Everything random in a solo game is worked out from those 7, each
  // part from its own stream of numbers, so the same seed always gives the same game on any device.
  var B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';   // no I, L, O or U, which are easy to misread
  // A stream of random numbers that always comes out the same for the same text.
  function rng(text) {
    var h = 1779033703 ^ text.length, i;
    for (i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    var a = function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }();
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seedFlags(promos, side) { return (promos.a ? 1 : 0) + (promos.b ? 2 : 0) + (promos.c ? 4 : 0) + (side === 'B' ? 8 : 0); }
  function newSeed(promos, side, rnd) {
    rnd = rnd || Math.random;
    var out = B32.charAt(seedFlags(promos, side));
    for (var i = 0; i < 7; i++) out += B32.charAt(Math.floor(rnd() * 32));
    return out;
  }
  // The same seed with other promo packs or the other Solo Board side.
  function reflagSeed(seed, promos, side) { return B32.charAt(seedFlags(promos, side)) + seed.slice(1); }
  // What someone typed or pasted, as { seed, promos, side }, or null when it is not a seed.
  function parseSeed(text) {
    var t = String(text || '').toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/[^0-9A-Z]/g, '');
    if (t.length !== 8) return null;
    for (var i = 0; i < 8; i++) if (B32.indexOf(t.charAt(i)) < 0) return null;
    var f = B32.indexOf(t.charAt(0));
    if (f > 15) return null;
    return { seed: t, promos: { a: !!(f & 1), b: !!(f & 2), c: !!(f & 4) }, side: f & 8 ? 'B' : 'A' };
  }
  function showSeed(seed) { return seed.slice(0, 4) + '-' + seed.slice(4); }
  // One random Development Tile of each type, as its number in D.DEV_SETUP.
  function drawDev(rnd) {
    rnd = rnd || Math.random;
    var out = {};
    Object.keys(D.DEV_SETUP).forEach(function (type) { out[type] = Math.floor(rnd() * D.DEV_SETUP[type].length); });
    return out;
  }
  // The whole solo setup a seed stands for.
  function seedSetup(seed) {
    var p = parseSeed(seed), key = p.seed.slice(1);
    return { players: '1-2', promos: p.promos, side: p.side, rubble: drawRubble('1-2', rng(key + '|rubble')), scrolls: drawScrolls(p.promos, rng(key + '|scrolls')),
      altar: drawAltar(p.promos, rng(key + '|altar')), dev: drawDev(rng(key + '|dev')) };
  }

  var LOGIC = { shuffle: shuffle, rng: rng, newSeed: newSeed, reflagSeed: reflagSeed, parseSeed: parseSeed, showSeed: showSeed, drawDev: drawDev, seedSetup: seedSetup, drawRubble: drawRubble, drawScrolls: drawScrolls, drawAltar: drawAltar,
    tilePool: tilePool, altarPool: altarPool, encodeSetup: encodeSetup, decodeSetup: decodeSetup };
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  else root.EN_LOGIC = LOGIC;
})(typeof window !== 'undefined' ? window : this);
