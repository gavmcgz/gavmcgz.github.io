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

  var LOGIC = { shuffle: shuffle, drawRubble: drawRubble, drawScrolls: drawScrolls, drawAltar: drawAltar,
    tilePool: tilePool, altarPool: altarPool, encodeSetup: encodeSetup, decodeSetup: decodeSetup };
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  else root.EN_LOGIC = LOGIC;
})(typeof window !== 'undefined' ? window : this);
