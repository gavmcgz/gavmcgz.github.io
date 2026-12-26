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

  var LOGIC = { shuffle: shuffle, drawRubble: drawRubble, drawScrolls: drawScrolls, drawAltar: drawAltar,
    tilePool: tilePool, altarPool: altarPool };
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  else root.EN_LOGIC = LOGIC;
})(typeof window !== 'undefined' ? window : this);
