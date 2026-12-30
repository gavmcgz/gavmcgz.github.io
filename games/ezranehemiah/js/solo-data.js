/* Solo Mode data for the Ezra and Nehemiah helper.
   Everything here was read off the rulebook (pages 30-36), the Solo Board (both sides), the Solo Player Aid,
   the 10 Focus Cards, the 6 Scheme Cards and the Main Board. The rulebook is the authority.
   A reward is a list of [what, how many]. Stone, Wood, Cinders and Food are written as printed;
   the logic turns them into Gold or Silver for the automa. */
(function (root) {
  'use strict';
  var BASE = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.EN_DATA;
  var SRC = BASE.SOURCES;

  // ---- Solo Board --------------------------------------------------------
  // start: what the automa begins with. judgment: Prophets' Judgment, [behind Zechariah, between, ahead of Haggai].
  // silverPerWorker and allTypes are the two Sabbath differences.
  var SIDES = {
    A: { stars: 1, name: '1 star', start: { workers: 1, silver: 2, gold: 0 },
      judgment: [[['vp', -2]], [['gold', 1]], [['vp', 1]]], silverPerWorker: 1, allTypes: false },
    B: { stars: 2, name: '2 stars', start: { workers: 2, silver: 2, gold: 2 },
      judgment: [[['vp', -1]], [['gold', 1]], [['vp', 2]]], silverPerWorker: 2, allTypes: true }
  };
  var START_VP = 10, WORKERS_TOTAL = 16, START_LEVITES = 1, START_GATEKEEPERS = 2, TURNS = 6, ROUNDS = 3;

  // Blessing Tracks on the Solo Board (the same on both sides): the reward under columns 1-6,
  // gained each time the automa completes another full set of the three Blessings.
  var BLESSINGS = ['orange', 'purple', 'red'];      // also the tie-break order for a "wild" Blessing
  var BLESSING_MAX = 6;
  var COLUMN_BONUS = [null, [['altar', 1]], [['altar', 1]], [['gold', 1]], [['gold', 1]], [['vp', 2]], [['vp', 5]]];

  // ---- Main Board --------------------------------------------------------
  // Altar Track: spaces 0-18. Every third space is golden. Rewards sit under the other spaces.
  var ALTAR_MAX = 18;
  var ALTAR_REWARDS = { 1: [['food', 1]], 2: [['silver', 1]], 4: [['orange', 1]], 5: [['gold', 1]], 7: [['purple', 1]], 8: [['food', 1]],
    10: [['red', 1]], 11: [['silver', 1]], 13: [['tent', 1]], 14: [['food', 1]], 16: [['gold', 1]], 17: [['vp', 2]] };

  // Map of the City: 9 Tent spaces in a ring. Space 0 is the top-centre starting space.
  // TENT[i] is the reward crossed when moving onto space i (clockwise).
  var TENT = [[['vp', 2]], [['red', 1]], [['silver', 2]], [['gold', 1]], [['purple', 1]], [['food', 2]], [['worker', 1]], [['orange', 1]], [['altar', 1]]];

  // Levite column: the reward to the right of rows 2-6 (row 1 is the Levite placed during setup).
  var LEVITE_REWARDS = { 2: [['cinders', 1]], 3: [['stone', 1]], 4: [['wood', 1]], 5: [['wild', 1], ['vp', 2]], 6: [['vp', 3], ['retrieve', 1]] };
  var LEVITES_MAX = 6;

  // Temple (with the 1-2 player Temple Mount: 3 columns of 5 rows, each column is a Sector).
  var TEMPLE_ROWS = { 1: [], 2: [['silver', 1]], 3: [['food', 1]], 4: [['tent', 1]], 5: [['worker', 1]] };
  var GOLD_VP = 2;

  // Scroll rows, bottom to top: number of tiles, and the Food stacked at the end during setup.
  var SCROLL = { 1: { tiles: 3, food: 0 }, 2: { tiles: 4, food: 1 }, 3: { tiles: 5, food: 2 }, 4: { tiles: 6, food: 3 } };
  // Hero Cards: the rewards for Rounds 1, 2 and 3. tile: the Stone Scroll Tile that gives the card (its picture is in img/tiles).
  var HEROES = {
    nehemiah: { tile: 's1', name: 'Nehemiah', rewards: [[['stone', 1]], [['gold', 1]], [['wild', 1]]] },
    zerubbabel: { tile: 's2', name: 'Zerubbabel', rewards: [[['food', 2]], [['gold', 1]], [['wild', 1]]] },
    ezra: { tile: 's3', name: 'Ezra', rewards: [[['cinders', 1]], [['gold', 1]], [['wild', 1]]] }
  };

  // The 10 Gates, clockwise from the top-left corner.
  // connect: reward when a Wall and this Gate become connected. now: reward for placing the Gatekeeper (Gate Cards only).
  // corner Gates are built from the start. Muster and East are neutral in a solo game.
  var GATE_RING = ['sheep', 'muster', 'east', 'horse', 'water', 'fountain', 'dung', 'valley', 'old', 'fish'];
  var GATES = {
    sheep: { name: 'Sheep Gate', corner: true, connect: [['silver', 3]] },
    muster: { name: 'Muster Gate', neutral: true, connect: [['cinders', 1], ['stone', 1]] },
    east: { name: 'East Gate', neutral: true, connect: [['cinders', 2]] },
    horse: { name: 'Horse Gate', corner: true, connect: [['stone', 1], ['silver', 1]] },
    water: { name: 'Water Gate', vp: 4, now: [['wild', 1]], connect: [['food', 2]] },
    fountain: { name: 'Fountain Gate', corner: true, connect: [['cinders', 1], ['wood', 1]] },
    dung: { name: 'Dung Gate', vp: 4, now: [['tent', 1]], connect: [['wood', 1], ['silver', 1]] },
    valley: { name: 'Valley Gate', vp: 4, now: [['worker', 1]], connect: [['food', 1], ['silver', 1]] },
    old: { name: 'Old Gate', corner: true, connect: [['gold', 1]] },
    fish: { name: 'Fish Gate', vp: 4, now: [['silver', 1]], connect: [['worker', 1]] }
  };
  var GATE_COST = 3, WALL_COST = 3;      // Gold the automa pays to build

  // Wall Cards: the benefit of each of the 12 cards (ids and VP are in data.js).
  var WALL_REWARDS = { w1: [['worker', 1]], w2: [['altar', 1]], w3: [['gold', 1]], w4: [['silver', 3]], w5: [['stone', 1]], w6: [['wood', 1]],
    w7: [['food', 2]], w8: [['cinders', 3]], w9: [['wild', 1]], w10: [['tent', 1]], w11: [['food', 1], ['silver', 1]], w12: [['vp', 1]] };

  // ---- Focus Cards -------------------------------------------------------
  // dir: the way the white arrow points around the board. col: which of the 4 columns of the card the black box is in.
  // fee: the Trade first costs 1 Silver to the Gatekeeper of this Gate. opts: [cheaper Trade, dearer Trade].
  function focus(id, dir, col, fee, a, b) { return { id: id, name: GATES[id].name, dir: dir, col: col, fee: fee, opts: [a, b] }; }
  var GOLD_TRADE = [{ cost: 1, gain: [['gold', 1]] }, { cost: 4, gain: [['gold', 2]] }];
  var WORKER_TRADE = [{ cost: 2, gain: [['worker', 1]] }, { cost: 5, gain: [['worker', 2]] }];
  function blessTrade(c) { return [{ cost: 1, gain: [[c, 1]] }, { cost: 4, gain: [[c, 1], ['tent', 1]] }]; }
  var FOCUS = {};
  [focus('dung', 'ccw', 3, true, GOLD_TRADE[0], GOLD_TRADE[1]),
    focus('east', 'ccw', 3, true, GOLD_TRADE[0], GOLD_TRADE[1]),
    focus('fish', 'cw', 1, true, WORKER_TRADE[0], WORKER_TRADE[1]),
    focus('fountain', 'cw', 4, false, blessTrade('orange')[0], blessTrade('orange')[1]),
    focus('horse', 'cw', 4, false, blessTrade('purple')[0], blessTrade('purple')[1]),
    focus('muster', 'cw', 2, true, WORKER_TRADE[0], WORKER_TRADE[1]),
    focus('old', 'ccw', 1, false, { cost: 3, gain: [['vp', 2]] }, { cost: 5, gain: [['vp', 4]] }),
    focus('sheep', 'ccw', 1, false, blessTrade('red')[0], blessTrade('red')[1]),
    focus('valley', 'cw', 2, true, GOLD_TRADE[0], GOLD_TRADE[1]),
    focus('water', 'ccw', 4, true, { cost: 1, gain: [['altar', 1]] }, { cost: 3, gain: [['altar', 2]] })
  ].forEach(function (f) { FOCUS[f.id] = f; });

  // Where the black box sits on each Focus Card picture, as [% from the left, % from the top] of the card.
  // The little map on the card has the Gates in the same places as GATE_RING, clockwise from the top-left corner.
  var FOCUS_BOX = { sheep: [18, 33.8], muster: [38.3, 33.8], east: [61.8, 33.8], horse: [82, 33.8], water: [82, 46],
    fountain: [82, 58.4], dung: [61.8, 58.4], valley: [38.3, 58.4], old: [18, 58.4], fish: [18, 46] };

  // Where each Temple space sits on img/solo/temple.webp (the 1-2 player Temple Mount), as % of the picture:
  // cols: the three columns from the left; rows: by row number, 5 at the top.
  var TEMPLE_AT = { cols: [35, 50, 65.2], rows: { 5: 13.4, 4: 31.9, 3: 49.9, 2: 68.3, 1: 86.7 } };
  // The four player colours in the box (the rulebook's examples name them), for showing whose Scribe is whose.
  var PLAYER_COLOURS = { teal: ['Teal', '#2FA39A'], purple: ['Purple', '#7D4FA8'], red: ['Red', '#C4382C'], yellow: ['Yellow', '#E6BC3C'] };

  // ---- Scheme Cards ------------------------------------------------------
  // Three rows each, top first. need: Workers (w) and Gold (g) in their Supply, as [least, most].
  // act: temple | gate | wall | clear | torahHigh | torahLow | gain. pay and gain are in printed order.
  var ANY = 99;
  var SCHEME = {
    s1: { rows: [
      { need: { w: [2, ANY], g: [2, ANY] }, act: 'temple' },
      { need: { w: [0, 1] }, act: 'gain', gain: [['worker', 2]] },
      { act: 'clear' }] },
    s2: { rows: [
      { need: { w: [2, ANY], g: [2, ANY] }, act: 'temple' },
      { need: { g: [0, 1] }, act: 'gain', gain: [['gold', 2]] },
      { act: 'gain', gain: [['altar', 3], ['worker', 1]] }] },
    s3: { rows: [
      { need: { w: [1, ANY], g: [2, ANY] }, act: 'gate' },
      { need: { g: [2, ANY] }, act: 'wall' },
      { act: 'gain', gain: [['worker', 1], ['gold', 1]] }] },
    s4: { rows: [
      { need: { g: [2, ANY] }, act: 'wall' },
      { need: { w: [0, 1] }, act: 'gain', gain: [['worker', 1], ['gold', 1]] },
      { act: 'clear', gain: [['altar', 1]] }] },
    s5: { rows: [
      { need: { w: [2, ANY], g: [2, ANY] }, act: 'torahHigh' },
      { need: { g: [2, ANY] }, act: 'wall' },
      { act: 'gain', gain: [['gold', 1], ['altar', 1]] }] },
    s6: { rows: [
      { need: { w: [1, ANY], g: [1, ANY] }, act: 'torahLow', gain: [['silver', 1]] },
      { need: { g: [2, ANY] }, act: 'gain', pay: 2, gain: [['worker', 1], ['altar', 2]] },
      { act: 'gain', gain: [['worker', 1], ['gold', 1]] }] }
  };
  var ACT_NAMES = { temple: 'Build the Temple', gate: 'Clear rubble and build a Gate', wall: 'Clear rubble and build a Wall',
    clear: 'Clear rubble from a Wall space', torahHigh: 'Scribe on the highest Scroll Tile', torahLow: 'Scribe on the lowest Scroll Tile', gain: 'Gain' };

  // ---- Help --------------------------------------------------------------
  // rule: the rulebook in plain words. notes: clarifications as [text, source], paraphrased, never quoted.
  var P = function (n) { return SRC.RULEBOOK + ' p.' + n; };
  var HELP = {
    setup: { title: 'Solo setup', page: P(30), rule: [
      'Set up the Main Board and the human\u2019s own area as for 1-2 players. The automa gets the Shofar, so it takes the first turn of Round 1.',
      'Give the automa the Solo Board, with the Focus Cards shuffled facedown on the Lion and the Scheme Cards on the Lamb. This helper draws both decks, so the real cards can stay in the box.',
      'In any colour not used by the human the automa gets: the Workers, Silver and Gold printed on the Solo Board; a Tent on the top-centre space of the Map; a VP Marker on 10; an Altar Marker on 0, on top of the human\u2019s; the automa\u2019s 12 Wall Cards; and the three Blessing Markers on 0.',
      'The automa starts with 1 Levite. Place the human\u2019s 2 Gatekeepers on any two corner Gates and one of the automa\u2019s Workers on each of the other two. Place the White Workers on the two outer Scroll Tiles of the bottom row.'] },
    focus: { title: 'Focus Card', page: P(32), rule: [
      'Each automa turn starts with a Focus Card. Its Gate, and the black box with the white arrow, decide which Gate, Wall or Scroll Tile the automa goes for later in the turn.',
      'The bottom of the card has two Trades. The automa makes ONE, the one that spends the most Silver, before the Scheme Card is revealed. If the automa can make neither, it moves its Tent 1 space instead.'] },
    trade: { title: 'Automa Trade', page: P(32), rule: [
      'The automa makes ONE Trade, and always the one that spends the most Silver it can afford.',
      'If the card shows a Gatekeeper, the automa first pays 1 Silver to whoever holds the named Gate: to the human if it is the human\u2019s, onto the Gate Card if the Gate is not built yet, to the Main Supply if it is a neutral Gate, and nothing if the automa holds it itself.',
      'The rest of the Silver goes to the Main Supply.',
      'If the automa cannot afford any Trade, it moves its Tent 1 space instead.'],
      notes: [['The Muster Gate and East Gate are neutral in a solo game, so the Gatekeeper fee for either goes to the Main Supply.', SRC.RULEBOOK + ' p.22 and p.32'],
        ['Trades at the four corner Gates never have a Gatekeeper fee, for the human or for the automa.', SRC.PLAYERS + '; rulebook p.22', [3414909]],
        ['A fee is only paid when the Focus Card shows the Gatekeeper symbol.', SRC.PLAYERS, [3338112]],
        ['This helper counts the Gatekeeper fee when checking which Trade the automa can afford.', SRC.FOLLOWS],
        ['If a Trade gives a Worker or Blessing the automa cannot take, it still counts as its Trade and it moves its Tent 1 space for each one missed.', SRC.FOLLOWS + '. The Tent rule itself is rulebook p.31; the designers gave the same answer for the Soldier card', [3309206]]] },
    scheme: { title: 'Scheme Card', page: P(32) + '-33', rule: [
      'A Scheme Card has three rows. The automa takes ONE action: the top-most row the automa can complete in full.',
      'Left of the arrow is what the automa needs to have in its Supply. It is not what the automa spends. The action itself says what is spent.',
      'If a row cannot be completed, move down to the next row.',
      'All 6 Scheme Cards are used every Round.'],
      notes: [['\u201c0-1\u201d is a maximum: with 2 or more the automa skips that row.', SRC.PLAYERS + '; rulebook p.33', [3592374, 3328591]],
        ['The bottom row never has a requirement, so there is always something the automa can do.', SRC.PLAYERS, [3406661]]] },
    convert: { title: 'What the automa collects', page: P(31), rule: [
      'The automa takes Gold and Silver from the Main Supply and scores VP like a player.',
      'The automa never keeps Stone, Wood or Cinders. Each one goes back to the Main Supply and the automa takes 1 Gold instead.',
      'The automa never keeps Food. Each one goes back to the Main Supply and the automa takes 1 Silver instead.',
      'The automa does not feed its Workers at the Sabbath.'] },
    worker: { title: 'Gaining Workers', page: P(31), rule: [
      'A gained Worker comes from the automa\u2019s Workers in the Main Supply and goes to its Supply.',
      'The automa has 16 Workers in all. If none are left in the Main Supply, the automa moves its Tent 1 space instead.'] },
    blessing: { title: 'Blessings', page: SRC.RULEBOOK + ' p.24 and p.31', rule: [
      'Move the matching Blessing Marker 1 space to the right on the Solo Board.',
      'Each time the automa completes another full set (all three Markers have reached a new column), it gains the reward printed under that column.',
      'If the Marker is already on 6, the automa moves its Tent 1 space instead.'] },
    wild: { title: 'Wild Blessing', page: P(31), rule: [
      'A Blessing of any colour moves the automa\u2019s left-most Marker. If two or three are level, Orange beats Purple and Red, and Purple beats Red.'] },
    tent: { title: 'Moving the automa\u2019s Tent', page: P(31), rule: [
      'The Tent moves clockwise around the Map and the automa gains every reward it crosses. 2 Food becomes 2 Silver.',
      'Whenever the automa would gain a Worker or a Blessing but cannot, it moves its Tent 1 space instead. The same goes for retrieving an Elder or Trader, which the automa never has.'] },
    altar: { title: 'Altar Track', page: SRC.RULEBOOK + ' p.17 and p.31', rule: [
      'The automa gains the reward under every space it moves onto or past. Food becomes Silver.',
      'If the automa\u2019s Marker lands on a space that already has a Marker, it goes on top. The lower Marker counts as ahead.',
      'At the end of the track, each move the automa cannot make gives 1 Silver instead.'],
      notes: [['The golden spaces are every third space. They give nothing when landed on; they count at the Sabbath.', SRC.DESIGNER_BGG, [3294669, 3173274]]] },
    temple: { title: 'Building the Temple', page: P(34), rule: [
      'First the automa pays 2 Gold to place 1 Levite, if it has fewer than 6. The automa ignores the Food cost but gains the reward for that row.',
      'Then each Levite the automa has does ONE thing, in this order of preference: place 1 Gold from the automa\u2019s Supply in the Temple; or spend 1 Silver to gain 1 Gold; or move 1 space on the Altar Track.',
      'Levites are resolved one at a time, so a reward from one can pay for the next.',
      'Gold goes in the left-most column that is not full, lowest empty space first. Each Gold scores 2VP and gains the reward for its row.',
      'The helper keeps a picture of the Temple. Before the automa\u2019s first Gold it asks for it to be checked: tap any space that has been filled since, by the human or by the automa. It remembers the Temple for next time.'],
      notes: [['If the automa could not pay for the action, it would skip it and move down to the next row. The row already needs 2+ Gold, so the Levite can always be paid for.', SRC.PLAYERS, [3408224]]] },
    sector: { title: 'Filled Temple Sector', page: SRC.RULEBOOK + ' p.16 and p.34', rule: [
      'With the 1-2 player Temple Mount, each column is a Sector. Resolve it as soon as its last space is filled.',
      'Whoever placed the last piece gains 2 Food (2 Silver for the automa).',
      'Whoever has the most Levites gains 2VP. If tied, the one further ahead on the Altar Track.',
      'Then each player gains 1 Silver per Levite that player has.'] },
    clear: { title: 'Clearing rubble', page: P(34), rule: [
      'The automa clears everything on the space. Gold goes to the automa\u2019s Supply. Stone, Wood and Cinders go back to the Main Supply and the automa takes 1 Gold for each.',
      'Clearing a Wall space also gains the Blessing printed on it.',
      'The automa only clears a Gate space when it is building that Gate. Gate spaces give no Blessing.'] },
    target: { title: 'Which space the automa targets', page: P(34), rule: [
      'Start at the Gate named on the Focus Card. Move around the board the way the white arrow points and stop at the first space that fits.',
      'For a Wall: the first Wall space that has rubble. Only if no Wall space has rubble, the first empty Wall space.',
      'For a Gate: the named Gate itself if it is not built, otherwise the next Gate that is not built.',
      'The four corner Gates (Sheep, Horse, Fountain, Old) hold Gatekeepers from setup, and the Muster and East Gates are neutral with 1-2 players. All six are already built, so only the Fish, Water, Valley and Dung Gates can be built. A Focus Card naming one of the six always sends the automa on to the next Gate.',
      'Spaces covered by Neutral Wall Cards and built spaces are skipped.'] },
    wall: { title: 'Building a Wall', page: P(34), rule: [
      'After clearing the rubble the automa pays 3 Gold to the Main Supply. The cost printed on the board is ignored. Gold just gained from the rubble can be used.',
      'The automa builds the top Wall Card of its pile and gains its benefit.',
      'If no Wall space has rubble, the automa only builds if it has 3 Gold.'],
      notes: [['Keep the automa\u2019s 12 Wall Cards shuffled in a facedown pile. When the automa builds, the helper asks the human to draw the top card and say which one it is.', 'How this helper works']] },
    gate: { title: 'Building a Gate', page: SRC.RULEBOOK + ' p.19 and p.34', rule: [
      'After clearing the rubble the automa pays 3 Gold to the Main Supply and places 1 automa Worker on the Gate Card as a Gatekeeper.',
      'The automa takes any Silver on the Gate Card, then gains the reward printed next to the Gatekeeper.',
      'If every Gate is already built, the automa moves down to the next row of the Scheme Card.'],
      notes: [['If the automa cannot reach 3 Gold even with the rubble on that Gate, this helper moves down to the next row rather than looking for another Gate.', SRC.FOLLOWS + '. Players on BoardGameGeek play it as moving on to a Gate that still has rubble, and building a Wall if no unbuilt Gate has any', [3328007]],
        ['Told to build a Gate, the automa looks for the next Gate space, never a Wall space.', SRC.DESIGNER_BGG + ' (Shem Phillips)', [3308033]],
        ['The 2+ Gold on the Scheme Card is what the automa needs, not what it pays. Gold from the Gate\u2019s rubble counts towards the 3.', SRC.RULEBOOK + ' p.33 and p.34']] },
    connect: { title: 'Connecting Walls and Gates', page: SRC.RULEBOOK + ' p.20 and p.31', rule: [
      'When a built Wall and a built Gate end up side by side, the owner of the Wall and the owner of the Gate each gain the reward printed above the Gate.',
      'A player who owns both gains it once. A Gate between two Walls can connect twice.',
      'The automa gains these rewards just as the human would, with Stone, Wood and Cinders becoming Gold and Food becoming Silver.'] },
    torah: { title: 'Teaching the Torah', page: P(35), rule: [
      'The automa places 1 automa Worker as a Scribe on the highest or lowest Scroll Tile it can reach.',
      'A tile can be reached if no Scribe is on it and it is in the bottom row, or it sits diagonally above a tile holding any Scribe or White Worker.',
      'The automa ignores the cost printed on the board and pays Gold equal to the row (1 to 4 from the bottom up), less 1 for every row below it that is completely filled with players\u2019 Scribes. White Workers do not fill a row.',
      'If the automa cannot afford the highest tile, it takes a lower one it can afford. If the automa can afford none, it moves down to the next row of the Scheme Card.',
      'The automa ignores everything printed on the tile, including VP.',
      'The helper works all of this out from the Scroll Tiles as they are marked. It places the automa\u2019s Scribes on the grid itself; mark the human\u2019s Scribes and any White Worker the human moves.'],
      notes: [['Rows are worth 1, 2, 3 and 4 from the bottom up.', SRC.DESIGNER_BGG + ' and Discord (answered for the Teacher card)', [3173230, 3332789]],
        ['A tile holding only a White Worker can be taken, bumping the White Worker.', SRC.DESIGNER_BGG + ' (Shem Phillips)', [3288813]],
        ['A bumped White Worker moves up the same outside edge to the next free tile, never inwards. If every higher tile on that edge is taken, or it would reach the top row, it goes back to the box.', SRC.DESIGNER_BGG + ' (S J Macdonald and Shem Phillips); rulebook p.21', [3182639, 3288104]],
        ['When the automa wants the lowest tile and a White Worker is on the lowest row, the automa bumps the White Worker rather than paying Silver to branch off it.', SRC.DESIGNER_BGG + ' (Shem Phillips)', [3288813]],
        ['Order: find the highest (or lowest) row, check the Gold, let the Focus Card pick the tile, and only then choose which Scribes to branch off.', SRC.PLAYERS, [3408580]],
        ['The highest row is the highest one with a tile the automa can branch up to, not just the dearest row its Gold covers.', SRC.PLAYERS, [3733545]]] },
    pick: { title: 'Choosing between tiles', page: P(35), rule: [
      'When several tiles in the row can be reached, the black box on the Focus Card decides. It is always in one of 4 columns of the card.',
      'With 2 tiles: box on the left half takes the left tile, right half the right tile.',
      'With 3 tiles: the outer columns take the outer tiles, the two centre columns take the middle tile.',
      'With 4 tiles: one column each. With 5, ignore the middle tile. With 6, ignore the middle two.'] },
    branch: { title: 'Branching off Scribes', page: P(35), rule: [
      'To reach a higher tile the automa branches down through Scribes to the bottom row. The automa uses its own Scribes whenever it can.',
      'The automa only uses a White Worker if it can pay 1 Silver for it, and prefers that to using the human\u2019s Scribes.',
      'If the automa must use the human\u2019s Scribes it pays nothing, but the human still gains 1 Silver from the Main Supply for each.',
      'When the human branches off the automa\u2019s Scribes, the human pays the automa 1 Silver each.'],
      notes: [['The human gains 1 Silver from the Main Supply for each of the human\u2019s Scribes the automa branches off, not 1 in total.', SRC.PLAYERS, [3408580, 3599949]],
        ['At each step down the helper takes the automa\u2019s own Scribe if there is one, then a White Worker it can pay for, then the human\u2019s Scribe.', SRC.FOLLOWS],
        ['If the only way to a tile is past a White Worker and the automa has no Silver, this helper treats the tile as out of reach.', SRC.FOLLOWS + '. Asked on BoardGameGeek, not yet answered', [3288813]]] },
    rowBonus: { title: 'Row bonus', page: SRC.RULEBOOK + ' p.21 and p.35', rule: [
      'The first Scribe placed in each of the top three rows takes the Food stacked at the end of that row. The automa takes 1 Silver for each Food instead.'] },
    hero: { title: 'Hero Cards', page: P(35), rule: [
      'The automa takes the Hero Card and resolves its immediate rewards. The card gives the automa nothing afterwards.'],
      notes: [['Taken in a later Round, a Hero Card gives the rewards for that Round and for the earlier Rounds too.', SRC.DESIGNER_BGG + ' (Shem Phillips, answered for players); rulebook p.39 and, for the automa, p.35', [3282997]]] },
    judgment: { title: 'Prophets\u2019 Judgment', page: P(36), rule: [
      'In Prepare for Sabbath the automa only resolves the Prophets\u2019 Judgment, using the three icons in the top-left corner of the Solo Board instead of the Altar Card.',
      'Left icon if the automa\u2019s Altar Marker is behind Zechariah, middle if it is between the Prophets, right if it is ahead of Haggai.',
      'The automa has no Farmers or Labourers.',
      'The helper knows where the Prophets stand each Round from the Altar Card chosen at the start, so it works out which icon applies.'],
      notes: [['The Prophets stand over the gaps between spaces, so a Marker is always clearly behind or ahead of each one, never level with it.', SRC.PLAYERS + ', liked by Shem Phillips', [3318952]]] },
    sabbath: { title: 'Automa Sabbath', page: P(36), rule: [
      'The automa gains Silver for each Worker still in its Supply (1 each on the 1-star side, 2 each on the 2-star side).',
      'The automa gains VP equal to the row of its highest Scribe.',
      '1-star side: 1VP per Gatekeeper, Scribe or Levite, for whichever of the three the automa has most of. 2-star side: 1VP for every one of all three.',
      'The automa gains VP equal to the number under its right-most Blessing Marker, and 1VP for each golden Altar Track space it has reached or passed.',
      'The automa does not feed its Workers.'],
      notes: [['Gatekeepers placed on corner Gates during setup count as Gatekeepers.', SRC.DESIGNER_BGG + ' (both designers, answered for the Lookout card and a Scroll Tile)', [3345794, 3309133]],
        ['The golden spaces are every third space of the Altar Track.', SRC.DESIGNER_BGG, [3294669, 3173274]]] },
    after: { title: 'After Sabbath', page: P(36), rule: [
      'In Rounds 1 and 2: shuffle all 10 Focus Cards and all 6 Scheme Cards back into their piles. This helper does that itself.',
      'The Prophets move, and the Shofar passes to the other player, who takes the first turn of the next Round.',
      'The Altar Leader gains 1 Worker from the Main Supply. On the same space, the lower Marker is the leader.'] },
    final: { title: 'End game scoring', page: P(36), rule: [
      'Every Gold becomes 3 Silver, then the automa scores 1VP per 5 Silver.',
      '3VP if the automa is the Altar Leader.',
      'The VP printed on the automa\u2019s Wall Cards and Gate Cards.',
      'The row value of each of the automa\u2019s Scribes.',
      'The automa scores no Development Tiles and none of the scoring printed on Scroll Tiles.',
      'The human wins by scoring more. If tied, the human wins only as the Altar Leader.'] },
    lean: { title: 'Every step, or only what to move', page: 'How this helper works', rule: [
      'The helper counts everything the automa owns: its Silver, Gold and Workers, its VP and its three Blessing Markers. Those numbers are in the panel headed The Automa, which also shows what the last action added and took away.',
      'So the automa\u2019s Supply, VP Marker and Blessing Markers do not have to be kept up to date on the table. \u201cOnly what to move\u201d hides every step that only changes those numbers, along with the cards and the Trade and Scheme Card headings.',
      'What stays is everything the human still has to move, because it changes the Main Board or the human\u2019s own Supply: Workers placed as Levites, Scribes and Gatekeepers, Gold placed in the Temple, rubble cleared, Walls and Gates built, Silver put on or taken off a Gate Card, White Workers, Hero Cards, the Altar Marker, the Prophets and the Shofar, and anything the human gains or pays.',
      'The Altar Marker stays because the Altar Track settles ties and the helper asks about it: when two Markers share a space, only the table shows which is underneath.',
      'The Tent is hidden. It only decides what the automa gains, and the helper counts those gains.',
      'With \u201cOnly what to move\u201d, take pieces the automa places from the box or the Main Supply as needed.',
      '\u201cEvery automa step\u201d shows the cards and every payment and gain as well, for moving all of the automa\u2019s pieces by hand or checking the helper\u2019s count.'] },
    yours: { title: 'Things on the human\u2019s turn', page: P(31), rule: [
      'Some things the human does change what the automa has, so tell the helper when these happen.',
      'Silver the human owes the automa (for using a Gate it holds, or branching off its Scribes) is paid from the human\u2019s Supply to the automa\u2019s.',
      'If the human builds a Wall next to a Gate the automa holds, or a Gate next to one of the automa\u2019s Walls, the automa gains the connection reward too. A connection between a Wall and a Gate that are both the human\u2019s gives the automa nothing, so it is not logged.',
      'If the human fills a Temple Sector, the automa still gains 1 Silver per Levite, and 2VP if it has the most Levites.'] }
  };

  var DATA = { SIDES: SIDES, START_VP: START_VP, WORKERS_TOTAL: WORKERS_TOTAL, START_LEVITES: START_LEVITES, START_GATEKEEPERS: START_GATEKEEPERS,
    TURNS: TURNS, ROUNDS: ROUNDS, BLESSINGS: BLESSINGS, BLESSING_MAX: BLESSING_MAX, COLUMN_BONUS: COLUMN_BONUS,
    ALTAR_MAX: ALTAR_MAX, ALTAR_REWARDS: ALTAR_REWARDS, TENT: TENT, LEVITE_REWARDS: LEVITE_REWARDS, LEVITES_MAX: LEVITES_MAX,
    TEMPLE_ROWS: TEMPLE_ROWS, GOLD_VP: GOLD_VP, SCROLL: SCROLL, HEROES: HEROES, GATE_RING: GATE_RING, GATES: GATES,
    GATE_COST: GATE_COST, WALL_COST: WALL_COST, WALL_REWARDS: WALL_REWARDS, WALL_CARDS: BASE.WALL_CARDS, CHARACTERS: BASE.CHARACTERS, ALTAR: BASE.ALTAR,
    FOCUS: FOCUS, FOCUS_BOX: FOCUS_BOX, TEMPLE_AT: TEMPLE_AT, PLAYER_COLOURS: PLAYER_COLOURS, SCHEME: SCHEME, ACT_NAMES: ACT_NAMES, HELP: HELP };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.EN_SOLO_DATA = DATA;
})(typeof window !== 'undefined' ? window : this);
