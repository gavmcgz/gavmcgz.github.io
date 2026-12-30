/* Game data for the Ezra and Nehemiah setup helper.
   Tile effects are short paraphrases; the rulebook (pages 38-39) is the authority.
   Positions are fractions of the Main Board image (0-1 across, 0-1 down). */
(function (root) {
  'use strict';

  // ---- Promo packs -------------------------------------------------------
  // Official names as listed on BoardGameGeek.
  var PACKS = [
    { id: 'a', name: 'KS Promo \u2013 Scroll Tiles',
      desc: 'Six extra wood Scroll Tiles from the Kickstarter campaign (2024).',
      url: 'https://boardgamegeek.com/boardgameexpansion/405664/ezra-and-nehemiah-ks-promo-scroll-tiles',
      hint: '6 wood scroll tiles. Each has a star in the bottom-left corner.' },
    { id: 'b', name: 'Spielbox Scroll Tiles',
      desc: 'Six extra Scroll Tiles, four wood and two gold (2025).',
      url: 'https://boardgamegeek.com/boardgameexpansion/440054/ezra-and-nehemiah-spielbox-scroll-tiles',
      hint: '6 scroll tiles with a star in the corner. The first two have gold backs.' },
    { id: 'c', name: 'Altar Card Promo',
      desc: 'Two double-sided Altar Cards with new blessings and judgments for the Prophets (2026).',
      url: 'https://boardgamegeek.com/boardgameexpansion/467934/ezra-and-nehemiah-altar-card-promo',
      hint: '2 extra Altar Cards. They use the scales, round token and tucked-card icons.' }
  ];

  // ---- Scroll tiles ------------------------------------------------------
  // type: gold | wood | stone.  pack: undefined for the base game.
  var TILES = {
    g1: { type: 'gold', text: 'Game end: score 1VP per 3 Silver instead of per 5 Silver.' },
    g2: { type: 'gold', text: 'Game end: 1VP per complete set of 3 different Blessings.' },
    g3: { type: 'gold', text: '1VP now. Game end: 1VP per 3 Workers you have on the Main Board.' },
    g4: { type: 'gold', text: '1VP now. Game end: 1VP per 3 Gates and Walls you have built.' },
    g5: { type: 'gold', text: '1VP now. Game end: 1VP per filled Temple row.' },
    g6: { type: 'gold', text: 'Game end: 1VP per Scribe you have in the bottom 3 rows.' },
    g7: { type: 'gold', text: 'Game end: 2VP per Scribe you have in the top row, this one included.' },
    g8: { type: 'gold', text: 'Game end: score the card left in your hand as if it were a Sabbath.' },

    w1: { type: 'wood', text: 'Your Farmers and Labourers need no Food at each Sabbath.' },
    w2: { type: 'wood', text: 'Your Traders and Gatekeepers need no Food at each Sabbath.' },
    w3: { type: 'wood', text: 'Lose 1VP now. Your Scribes need no Food at each Sabbath.' },
    w4: { type: 'wood', text: 'Whenever your Tent moves 2 or more spaces at once, move it 1 extra space.' },
    w5: { type: 'wood', text: 'Preparing for each Sabbath: gain 1 Worker and 1 Stone, Wood or Cinders.' },
    w6: { type: 'wood', text: 'Preparing for each Sabbath: move 3 spaces on the Altar Track.' },
    w7: { type: 'wood', text: 'Preparing for each Sabbath: move your Tent 2 spaces.' },
    w8: { type: 'wood', text: 'Preparing for each Sabbath: gain 1 Silver per Levite.' },
    w9: { type: 'wood', text: '1VP now. Preparing for each Sabbath: gain 2 Silver and take 1 Auxiliary Action (any visible Trade if trading).' },
    w10: { type: 'wood', text: '1VP now. Pay 2 fewer Food whenever you place Levites.' },
    w11: { type: 'wood', text: 'Gain any 1 Blessing whenever you place a Scribe.' },
    w12: { type: 'wood', text: '1VP now. Gain any 1 Blessing and 1 Food whenever you place a Gatekeeper.' },
    w13: { type: 'wood', text: 'Pay 1 fewer Stone when building Gates and Walls.' },
    w14: { type: 'wood', text: 'After building a Wall, also gain the printed benefit of 1 adjacent Wall.' },
    w15: { type: 'wood', text: '1VP now. Gain 1 Food and 1 Silver when you move onto a golden Altar Track space.' },
    w16: { type: 'wood', text: '1VP now. Gain 2 extra Banners and 1 Silver when placing Elders.' },
    w17: { type: 'wood', text: 'After resolving a Trader, you may pay 1 Silver to resolve it again.' },
    w18: { type: 'wood', text: '1VP now. No limit on Character Cards per pile. Your hand size is 1 larger.' },
    w19: { type: 'wood', text: '1VP now. When Trading, use any 1 visible Trade on your Player Board.' },
    w20: { type: 'wood', text: 'Pay 2 fewer Silver for the bottom (dearer) Trade on a Character Card.' },
    w21: { type: 'wood', text: '1VP now. After Trading, gain 1 Silver or pay to turn over a Development Tile.' },
    w22: { type: 'wood', text: 'Gain 1 Gold after turning over each Development Tile.' },

    s1: { type: 'stone', text: 'Nehemiah. Take his Hero Card and gain its rewards once: those for the current round and for any earlier rounds, as shown below. Then tuck it under your Player Aid with only its Banner showing. It gives no more rewards for the rest of the game; only that Banner stays.',
      hero: ['1 Stone', '1 Gold', 'any 1 Blessing'] },
    s2: { type: 'stone', text: 'Zerubbabel. Take his Hero Card and gain its rewards once: those for the current round and for any earlier rounds, as shown below. Then tuck it under your Player Aid with only its Banner showing. It gives no more rewards for the rest of the game; only that Banner stays.',
      hero: ['2 Food', '1 Gold', 'any 1 Blessing'] },
    s3: { type: 'stone', text: 'Ezra. Take his Hero Card and gain its rewards once: those for the current round and for any earlier rounds, as shown below. Then tuck it under your Player Aid with only its Banner showing. It gives no more rewards for the rest of the game; only that Banner stays.',
      hero: ['1 Cinders', '1 Gold', 'any 1 Blessing'] },

    pa1: { type: 'wood', pack: 'a', text: 'Lose 1VP now. At each Sabbath, score your lowest tucked Character Card twice.' },
    pa2: { type: 'wood', pack: 'a', text: 'Turning over Development Tiles costs 1 fewer resource, or 2 fewer Silver.' },
    pa3: { type: 'wood', pack: 'a', text: 'Gain 1 extra Banner per Silver you spend when taking a Main Action.' },
    pa4: { type: 'wood', pack: 'a', text: 'Gain 2VP instead of 1VP when placing Wood in the Temple.' },
    pa5: { type: 'wood', pack: 'a', text: 'Cinders may replace Stone or Wood when building Gates and Walls.' },
    pa6: { type: 'wood', pack: 'a', text: 'Main Actions: each pair of 1 Red and 1 Grey Banner also counts as 1 extra Blue Banner.' },

    pb1: { type: 'gold', pack: 'b', text: '1VP now. Game end: 1VP per set of 1 flipped Development Tile and 1 golden Altar space reached.' },
    pb2: { type: 'gold', pack: 'b', text: 'Game end: 1VP per Farmer and Labourer you have (those placed during the final Prepare for Sabbath step).' },
    pb3: { type: 'wood', pack: 'b', text: 'Preparing for each Sabbath: gain the printed benefit of up to 2 different Walls you built.' },
    pb4: { type: 'wood', pack: 'b', text: '1VP now. Gain 1 Silver when placing Stone in the Temple.' },
    pb5: { type: 'wood', pack: 'b', text: '1VP now. Any 2 of Cinders, Stone or Wood may replace Gold when placing Scribes.' },
    pb6: { type: 'wood', pack: 'b', text: 'Gain the immediate reward a second time when turning over each Development Tile.' }
  };

  // Clarifications gathered from the designers (Sam Macdonald, Shem Phillips) on the
  // BoardGameGeek forums and the Garphill Games Discord, and a few from BGG players.
  // Each is [text, source] or [text, source, [BoardGameGeek thread numbers]]. They are paraphrased, not quoted.
  var DESIGNER_BGG = 'Designer, BoardGameGeek', DESIGNER_DISCORD = 'Designer, Discord', PLAYERS = 'Players on BoardGameGeek';
  // Notes with these two sources were worked out from the rulebook for this helper. They are not designer rulings.
  var RULEBOOK = 'Rulebook', FOLLOWS = 'Follows from the rulebook (not confirmed by a designer)';
  var NOTES = {
    g1: [['Resources are converted to Silver first (the first step of final scoring), then this tile scores the total.', PLAYERS + ', citing rulebook p.29', [3444895]]],
    g2: [['Your lowest Blessing Marker decides it. With 5 Purple, 3 Red and 4 Orange you score 3VP. All three maxed out scores 6VP.', PLAYERS, [3338129]]],
    g3: [['Gatekeepers are Workers on the Main Board, so they count, including the ones placed on corner Gates during setup.', FOLLOWS + '; matches the designer answers for the Lookout and the Gates and Walls tile']],
    g4: [['The Gatekeeper you placed on a corner Gate during setup counts as well.', DESIGNER_BGG + ' and Discord', [3309133, 3345794]]],
    g8: [['After the final Sabbath you always have exactly 1 card left in your hand, and that is the card scored.', PLAYERS, [3753836]],
      ['The last card you tuck still comes from the cards on your Player Board, not from your hand.', PLAYERS, [3753836]]],
    w2: [['Without this tile every Gatekeeper must be fed, including the ones you placed during setup.', DESIGNER_BGG, [3316246]]],
    w4: [['It counts Tent moves across your whole turn, even from different sources (such as a Blue action plus a Development Tile).', DESIGNER_DISCORD],
      ['It triggers once per turn, and also once in each Prepare for Sabbath phase.', DESIGNER_DISCORD]],
    w6: [['You gain the Altar Track rewards you move onto or pass, as with any other Altar move.', DESIGNER_BGG, [3419757]]],
    w9: [['The Auxiliary Action can be turning over a Development Tile instead of Trading.', DESIGNER_DISCORD],
      ['If you Trade, choose from the gate Trades on your visible Character Cards. Trader tiles are not what this means.', DESIGNER_BGG, [3557601]]],
    w11: [['The Scribe you place to take this tile does not trigger it. It works from your next Scribe onwards.', PLAYERS + ', citing the rulebook', [3429665]]],
    w12: [['Gatekeepers placed on corner Gates during setup do not trigger this, because nobody has the tile yet.', FOLLOWS]],
    w14: [['Only Wall Cards that have been built count. A Blessing printed on an empty Wall space of the board does not.', DESIGNER_BGG, [3355811]],
      ['The Wall must be immediately next to the one you just built.', DESIGNER_BGG, [3355811]]],
    w15: [['The golden spaces are every third space of the Altar Track. They give nothing without this tile.', DESIGNER_BGG, [3294669, 3173274]]],
    w16: [['The 2 extra Banners can be any colour. They do not have to match the Elder you placed.', DESIGNER_BGG + ' and Discord', [3449615]],
      ['It only works for Elders placed after you have the tile, not one you already placed earlier in the same turn.', DESIGNER_DISCORD]],
    w21: [['Normally you may do only ONE of these on a turn: Trade, or turn over a Development Tile. With this tile you can do both.', DESIGNER_BGG, [3316246, 3492221]],
      ['You must actually exchange something. Choosing to Trade but swapping nothing does not earn the Silver.', DESIGNER_BGG, [3330021]],
      ['Turning over a Development Tile this way costs the normal amount. There is no discount.', DESIGNER_BGG, [3330021]]],
    s1: [['Taken in a later round, you gain the rewards for that round and for the earlier rounds too.', DESIGNER_BGG + ' and Discord', [3282997]],
      ['The rewards are gained once, when you take the card. Its Banner then lasts for the rest of the game, and counts on the turn you take it.', DESIGNER_BGG, [3282997, 3311138]],
      ['You may hold more than one Hero Card.', PLAYERS, [3364534]]],
    s2: [['Taken in a later round, you gain the rewards for that round and for the earlier rounds too.', DESIGNER_BGG + ' and Discord', [3282997]],
      ['The rewards are gained once, when you take the card. Its Banner then lasts for the rest of the game, and counts on the turn you take it.', DESIGNER_BGG, [3282997, 3311138]],
      ['You may hold more than one Hero Card.', PLAYERS, [3364534]]],
    s3: [['Taken in a later round, you gain the rewards for that round and for the earlier rounds too.', DESIGNER_BGG + ' and Discord', [3282997]],
      ['The rewards are gained once, when you take the card. Its Banner then lasts for the rest of the game.', DESIGNER_BGG, [3282997, 3311138]],
      ['His Blue Banner counts straight away, so it can pay for a Tent move in the same action.', DESIGNER_BGG + ' and Discord', [3311138]],
      ['You may hold more than one Hero Card.', PLAYERS, [3364534]]],
    pa3: [['You may spend Silver purely for this, any number of times, on any Main Action. Nothing else needs to cost Silver.', DESIGNER_BGG, [3309177]],
      ['Silver you spend on other effects does not count towards it.', DESIGNER_BGG, [3309177]]],
    pa5: [['This applies to building only, not to clearing rubble.', PLAYERS, [3407917]]],
    pa6: [['It works on the same turn you take the tile.', DESIGNER_BGG, [3334162]]],
    pb1: [['The golden spaces are every third space of the Altar Track.', DESIGNER_BGG + ' (answered for the Carpenter and another tile)', [3294669, 3173274]]],
    pb3: [['Walls only. Gates you have built are not Walls, so their benefits cannot be chosen.', FOLLOWS + '; the rulebook always names Gates and Walls separately']]
  };
  Object.keys(NOTES).forEach(function (id) { TILES[id].notes = NOTES[id]; });

  // Scroll rows on the board, highest first. `type` is the tile back used.
  var SCROLL_ROWS = [
    { type: 'gold', label: '4VP row', y: 0.2680, xs: [0.4250, 0.4955, 0.5665, 0.6375, 0.7080, 0.7790] },
    { type: 'wood', label: '3VP row', y: 0.3465, xs: [0.4600, 0.5305, 0.6015, 0.6725, 0.7435] },
    { type: 'wood', label: '2VP row', y: 0.4245, xs: [0.4955, 0.5660, 0.6370, 0.7075] },
    { type: 'stone', label: '1VP row', y: 0.5010, xs: [0.5305, 0.6015, 0.6725] }
  ];
  var SCROLL_TILE_W = 0.0690;   // tile width as a fraction of board width

  // ---- Altar Card sides --------------------------------------------------
  // prophets: the two starting Altar Track spaces (top number on each red flag).
  // prophets: where Zechariah and Haggai stand in Rounds 1-3 (the numbers on the red flags; the first pair is the setup).
  // rows: the Prophets' Judgment for Rounds 1-3, each [behind Zechariah, between the Prophets, ahead of Haggai].
  // A leading '-' marks a penalty, '+' a reward.
  var ALTAR = [
    { id: 'a1', prophets: [2, 6], flags: [[2, 6], [5, 10], [9, 15]], rows: [
      ['-Lose 1 Food', '+Gain 1 Food', '+Gain 2 Food'],
      ['-Lose 2 Food', '-Lose 1 Food', '+Gain 2VP'],
      ['-Lose 6VP', '-Lose 2 Food', '+Gain 4VP']] },
    { id: 'a2', prophets: [4, 7], flags: [[4, 7], [8, 12], [12, 16]], rows: [
      ['-Lose 1VP', '+Gain 1 Red Blessing', '+Gain any 1 Blessing'],
      ['-Lose 2VP', '+Gain 1 Purple Blessing', '+Gain any 1 Blessing and 1VP'],
      ['-Lose 3VP', '+Gain 1 Orange Blessing', '+Gain any 1 Blessing and 3VP']] },
    { id: 'a3', prophets: [1, 11], flags: [[1, 11], [4, 14], [7, 17]], rows: [
      ['+Gain 1 Cinders', '+Move your Tent 1 space', '+Turn over 1 Development Tile for free'],
      ['-Lose 2VP', '+Gain 1 Wood', '+Move your Tent 1 space and gain 1VP'],
      ['-Lose 4VP', '-Lose 2VP', '+Gain 3VP']] },
    { id: 'a4', prophets: [3, 9], flags: [[3, 9], [6, 11], [10, 14]], rows: [
      ['+Gain 1 Food', '+Retrieve 1 Trader or Elder', '+Gain 1 Worker'],
      ['-Lose 1 Food', '+Retrieve 1 Trader or Elder', '+Gain 1 Worker'],
      ['-Lose 3VP', '-Lose 1 Food', '+Gain 5VP']] },
    { id: 'ap1', prophets: [2, 12], pack: 'c', flags: [[2, 12], [4, 10], [6, 8]], rows: [
      ['-Lose 3VP', '+Gain 1 Food', '+Move your Tent 3 spaces'],
      ['-Lose 3VP', '-Lose 1 Food', '+Move your Tent 2 spaces'],
      ['-Lose 3VP', '-Lose 1VP', '+Move your Tent 1 space']] },
    { id: 'ap2', prophets: [7, 8], pack: 'c', flags: [[7, 8], [6, 12], [5, 17]], rows: [
      ['+Gain 1 Silver', '+Make 1 Trade', '+Gain 1 Silver and make 1 Trade'],
      ['-Lose 2 Food', '+Gain 1 Silver', '+Take 1 Auxiliary Action'],
      ['-Lose 5VP', '-Lose 1 Food', '+Take 1 Auxiliary Action and gain 2VP']] },
    { id: 'ap3', prophets: [5, 6], pack: 'c', flags: [[5, 6], [8, 9], [11, 12]], rows: [
      ['-Lose 2VP', '+Move 1 space on the Altar Track', '+Gain 4VP'],
      ['-Lose 3VP', '+Move 1 space on the Altar Track', '+Gain 3VP'],
      ['-Lose 4VP', '+Move 1 space on the Altar Track', '+Gain 2VP']] },
    { id: 'ap4', prophets: [5, 9], pack: 'c', flags: [[5, 9], [9, 12], [14, 18]], rows: [
      ['-Lose 2 Food', '+Gain 1 Food', '+Gain 3VP'],
      ['-Lose 1 Food', '+Gain 1 Gold', '+Score your best tucked Character Card again'],
      ['-Lose 1 Food', '+Gain 3VP', '+Score your best tucked Character Card again']] }
  ];

  // ---- Rubble ------------------------------------------------------------
  var RESOURCES = {
    S: { name: 'Stone', total: 30 }, W: { name: 'Wood', total: 30 },
    G: { name: 'Gold', total: 20 }, C: { name: 'Cinders', total: 24 }
  };
  var SUPPLY_EACH = 10;         // set aside per resource before filling the bag

  // Wall and Gate spaces, read off the rubble icons printed on the board.
  // counts[i] = resources drawn onto space i. pos = centre along the wall.
  // Order: top and bottom run left to right; left and right run top to bottom.
  var WALLS = [
    { id: 'top', name: 'Top wall', counts: [2, 2, 3, 1, 2, 2, 3, 1, 2, 2],
      pos: [0.169, 0.242, 0.320, 0.3925, 0.466, 0.539, 0.6125, 0.685, 0.7585, 0.8315],
      gates: { 3: 'Muster Gate', 7: 'East Gate' } },
    { id: 'right', name: 'Right wall', counts: [2, 3, 1, 1, 2],
      pos: [0.278, 0.390, 0.502, 0.613, 0.7245], gates: { 2: 'Water Gate' } },
    { id: 'bottom', name: 'Bottom wall', counts: [2, 2, 1, 1, 3, 2, 1, 3, 2, 2],
      pos: [0.1725, 0.246, 0.320, 0.3925, 0.465, 0.539, 0.6125, 0.685, 0.7585, 0.8315],
      gates: { 3: 'Valley Gate', 6: 'Dung Gate' } },
    { id: 'left', name: 'Left wall', counts: [2, 2, 1, 1, 2],
      pos: [0.278, 0.390, 0.502, 0.613, 0.7245], gates: { 2: 'Fish Gate' } }
  ];

  // Setup differences by player count (all on the top wall).
  // neutral: spaces covered by Neutral Wall Cards. built: gates that start built.
  var PLAYER_SETUP = {
    '1-2': { neutral: [1, 2, 4, 5, 6, 8], built: [3, 7] },
    '3': { neutral: [4, 5, 6], built: [] },
    '4': { neutral: [], built: [] }
  };

  // ---- Character Cards (helper) ------------------------------------------
  // Every player's deck holds the same 10 cards. banners: top, middle, bottom.
  // gatekeeper: true when the Trade first costs 1 Silver to the owner of the named Gate.
  var BANNERS = {
    red: { name: 'Red', use: 'working on the Temple and keeping the Altar burning' },
    grey: { name: 'Grey', use: 'clearing rubble and building Walls and Gates' },
    blue: { name: 'Blue', use: 'teaching the Torah and moving your Tent' }
  };
  var CHARACTERS = [
    { id: 'mason', name: 'Mason', banners: ['grey', 'grey', 'grey'], gate: 'Horse Gate', gatekeeper: false,
      score: 'Gain 1VP per Wall you have built.',
      trades: ['Spend 1 Stone to gain 2 Silver.'] },
    { id: 'singer', name: 'Singer', banners: ['red', 'red', 'red'], gate: 'Old Gate', gatekeeper: false,
      score: 'Gain 1VP per Levite you have.',
      trades: ['Spend 1 Gold to gain 3 Silver.'] },
    { id: 'musician', name: 'Musician', banners: ['red', 'red', 'blue'], gate: 'Water Gate', gatekeeper: true,
      score: 'Gain 1VP per Orange Blessing you have.',
      trades: ['Top: spend 3 Silver to gain 4 Food.', 'Bottom: spend 5 Silver to gain 6 Food.'] },
    { id: 'carpenter', name: 'Carpenter', banners: ['red', 'red', 'grey'], gate: 'Dung Gate', gatekeeper: true,
      score: 'Gain 1VP per golden space of the Altar Track that you have reached or passed.',
      trades: ['Top: gain 1 Wood.', 'Bottom: spend 2 Silver to gain 2 Wood.'] },
    { id: 'gatherer', name: 'Gatherer', banners: ['grey', 'blue', 'red'], gate: 'Muster Gate', gatekeeper: true,
      score: 'Gain 1VP, plus 1VP per Development Tile that you have turned over.',
      trades: ['Top: spend 1 Silver to gain 1 Stone and 1 Wood.', 'Bottom: spend 5 Silver to gain 2 Stone and 2 Wood.'] },
    { id: 'jeweller', name: 'Jeweller', banners: ['grey', 'grey', 'red'], gate: 'East Gate', gatekeeper: true,
      score: 'Gain 1VP per Purple Blessing you have.',
      trades: ['Top: spend 1 Silver to gain 1 Gold.', 'Bottom: spend 4 Silver to gain 2 Gold.'] },
    { id: 'lookout', name: 'Lookout', banners: ['grey', 'grey', 'blue'], gate: 'Fountain Gate', gatekeeper: false,
      score: 'Gain 1VP, plus 1VP per Gatekeeper you have.',
      trades: ['Spend 1 Cinders to gain 1 Silver.', 'Spend 1 Wood to gain 2 Silver.'] },
    { id: 'scholar', name: 'Scholar', banners: ['blue', 'blue', 'red'], gate: 'Valley Gate', gatekeeper: true,
      score: 'Gain 1VP, plus 1VP per Scribe you have.',
      trades: ['Top: gain 1 Stone.', 'Bottom: spend 2 Silver to gain 2 Stone.'] },
    { id: 'soldier', name: 'Soldier', banners: ['blue', 'blue', 'grey'], gate: 'Fish Gate', gatekeeper: true,
      score: 'Gain 1VP per Red Blessing you have.',
      trades: ['Top: spend 2 Silver to gain 1 Worker.', 'Bottom: spend 6 Silver to gain 2 Workers.'] },
    { id: 'teacher', name: 'Teacher', banners: ['blue', 'blue', 'blue'], gate: 'Sheep Gate', gatekeeper: false,
      score: 'Gain VP equal to the row value of your 2 highest Scroll Tiles. If you have only 1 Scribe on a Scroll Tile, it scores once.',
      trades: ['Spend 1 Food to gain 2 Silver.'] }
  ];
  // Filters for the "All Scroll Tiles" view. A tile can sit under several.
  // ---- Development Tiles ----------------------------------------------------
  // One tile of each type, spot by spot. m: [left %, top %, width %, height %, what is printed, what it means],
  // measured on the picture of that side. others: the rest of that type, from the rulebook's pictures (pages 23 and 37).
  var VP2 = 'Worth 2VP at the end of the game, like every turned-over Development Tile.';
  var BASIC = 'Stone, Wood or Cinders';
  var DEV_TILES = [
    { id: 'guards', name: 'Guards', one: 'Guards Tile',
      front: { w: 560, h: 574, m: [
        [1, 2, 23, 17, '7 and a coin', 'Cost: pay 7 Silver to the Main Supply to turn this tile over.'],
        [1, 21, 21, 17, 'Tent with a 1, on green', 'Reward for turning it over: move the Tent 1 space.'],
        [20, 22, 77, 72, '8 outlined squares', 'Storage spaces. Between turns the player may keep only one Resource on each, so 8 on this tile. Any extra go back to the Main Supply.'],
        [2, 71, 17, 27, '2 black cubes', 'Starting Resources: this tile begins the game with 2 Cinders on its spaces.']] },
      back: { w: 560, h: 574, m: [
        [2, 2, 14, 18, 'Gold banner with a 2', VP2],
        [53, 2, 45, 18, 'Sundial, arrow, Worker with a hand', 'When preparing for each Sabbath, the player may retrieve 1 Trader or Elder, and must then assign it as a Farmer or Labourer.']],
        note: 'The storage spaces are gone: once turned over there is no limit on Resources.' },
      // others: every tile of this type, laid out from the tile artwork.
      others: { s: 'dev/guards-others', w: 1356, h: 773, cap: 'The 4 Guards Tile fronts, left to right, and the back they all share',
        list: ['First: costs 7 Silver, starts with 1 Wood and 1 Stone, 7 storage spaces.',
          'Second: costs 7 Silver, starts with 2 Cinders, 8 storage spaces. This is the tile explained above.',
          'Third: costs 8 Silver, starts with 1 Gold and 1 Stone, 6 storage spaces.',
          'Fourth: costs 6 Silver, starts with 1 Wood and 1 Cinders, 7 storage spaces.',
          'Every one gives 1 Tent movement when turned over, and every back is the same.'],
        src: 'The tiles themselves' },
      clar: ['The storage limit only applies between turns: at the end of every turn, other players\u2019 turns and the Sabbath included. During a turn a player may hold more.',
        'The player chooses which extra Resources go back to the Main Supply.'], src: 'Rulebook: Guards Tiles Restriction' },
    { id: 'labourers', name: 'Labourers', one: 'Labourers Tile', icon: 'labourers',
      front: { w: 560, h: 358, m: [
        [2, 4, 22, 25, '4 and a brown cube', 'Cost: pay 4 Wood to the Main Supply to turn this tile over.'],
        [1, 33, 19, 28, 'Gold cube, on green', 'Reward for turning it over: gain 1 Gold.'],
        [51, 20, 34, 25, '2 three-coloured cubes', 'First option for each Labourer: gain 2 Resources, each one ' + BASIC + '.'],
        [45, 53, 40, 29, 'Three-coloured cube and 2 coins', 'Second option for each Labourer: gain 1 ' + BASIC + ', and 2 Silver.']] },
      back: { w: 560, h: 358, m: [
        [3, 4, 17, 33, 'Gold banner with a 2', VP2],
        [46, 18, 38, 27, 'Gold cube and 2 coins', 'First option for each Labourer: gain 1 Gold and 2 Silver.'],
        [38, 52, 46, 30, '2 three-coloured cubes and a coin', 'Second option for each Labourer: gain 2 Resources, each one ' + BASIC + ', and 1 Silver.']] },
      others: { s: 'dev/labourers-others', w: 1396, h: 502, cap: 'The 4 Labourers Tile fronts, left to right, and the back they all share',
        list: ['Every front costs 4 Wood and has the same two options. Only the reward on the green bar differs:',
          'First: 1 Orange Blessing.', 'Second: 1 Purple Blessing.', 'Third: 1 Red Blessing.', 'Fourth: 1 Gold. This is the tile explained above.'],
        src: 'The tiles themselves' },
      clar: ['Each Labourer chooses one of the two options for itself. Two Labourers may choose differently.',
        'The three-coloured cube never means Gold.'], src: 'Rulebook: Prepare for Sabbath' },
    { id: 'farmers', name: 'Farmers', one: 'Farmers Tile', icon: 'farmers',
      front: { w: 390, h: 706, m: [
        [5, 2, 40, 16, '5 and a black cube', 'Cost: pay 5 Cinders to the Main Supply to turn this tile over.'],
        [48, 2, 48, 16, 'Bread and 2 coins, on green', 'Reward for turning it over: gain 1 Food and 2 Silver.'],
        [13, 51, 77, 30, '2 coins, arrow, bread, with an endless loop', 'This tile\u2019s own ability: at any time, and as often as wanted, its player may spend 2 Silver as 1 Food.'],
        [20, 83, 63, 15, 'Bread and 2 coins, on the scroll', 'Each Farmer produces 1 Food and 2 Silver.']] },
      back: { w: 390, h: 706, m: [
        [36, 1, 29, 18, 'Gold banner with a 2', VP2],
        [14, 27, 76, 20, 'Sundial, arrow, bread', 'When preparing for each Sabbath, gain 1 Food. This comes whether or not any Farmer was assigned.'],
        [13, 51, 77, 30, '2 coins, arrow, bread, with an endless loop', 'The same ability as on the front: spend 2 Silver as 1 Food at any time.'],
        [20, 83, 63, 15, '2 bread and a coin, on the scroll', 'Each Farmer now produces 2 Food and 1 Silver.']] },
      others: { s: 'dev/farmers-others', w: 1749, h: 1522, cap: 'The 4 Farmers Tiles, each shown front then turned over',
        list: ['Every one costs 5 Cinders. Only the top-left tile has an ability of its own: spend 2 Silver as 1 Food.',
          'Top left: reward 1 Food and 2 Silver. Each Farmer produces 1 Food and 2 Silver. Turned over: 1 Food at each Sabbath, and each Farmer produces 2 Food and 1 Silver. This is the tile explained above.',
          'Top right: reward 1 Food. Each Farmer produces 2 Food. Turned over: 1 Food at each Sabbath, and each Farmer produces 3 Food.',
          'Bottom left: reward 1 Food. Each Farmer produces 2 Food and 1 Silver. Turned over: 2 Food at each Sabbath, and each Farmer still produces 2 Food and 1 Silver.',
          'Bottom right: reward 3 Food. Each Farmer produces 2 Food. Turned over: 1 Food at each Sabbath, and each Farmer produces 2 Food and 1 ' + BASIC + '.'],
        src: 'The tiles themselves' },
      clar: ['Farmers produce at once, when they are assigned while preparing for the Sabbath.'], src: 'Rulebook: Prepare for Sabbath' },
    { id: 'traders', name: 'Traders', one: 'Traders Tile', icon: 'traders',
      front: { w: 343, h: 706, m: [
        [4, 2, 44, 17, '4 and a white cube', 'Cost: pay 4 Stone to the Main Supply to turn this tile over.'],
        [58, 2, 36, 17, 'White Worker, on green', 'Reward for turning it over: gain 1 Worker from the Main Supply.'],
        [14, 21, 70, 19, '2 coins and bread', 'First Trader space: gain 2 Silver and 1 Food.'],
        [14, 41, 60, 17, 'Three-coloured cube and bread', 'Second Trader space: gain 1 ' + BASIC + ', and 1 Food.'],
        [10, 60, 80, 37, '2 empty rows', 'Third and fourth Trader spaces: nothing is printed here until the tile is turned over.']] },
      back: { w: 343, h: 706, m: [
        [34, 1, 32, 18, 'Gold banner with a 2', VP2],
        [14, 21, 70, 19, '2 coins and bread', 'First Trader space: gain 2 Silver and 1 Food, as on the front.'],
        [14, 41, 60, 17, 'Three-coloured cube and bread', 'Second Trader space: gain 1 ' + BASIC + ', and 1 Food, as on the front.'],
        [14, 59, 34, 17, 'Gold cube', 'Third Trader space: gain 1 Gold. This row is the same on every Traders Tile.'],
        [14, 78, 52, 18, 'Flame and black cube', 'Fourth Trader space: move 1 space on the Altar Track and gain 1 Cinders. This row is different on each Traders Tile.']] },
      others: { s: 'dev/traders-others', w: 1380, h: 758, cap: 'The front every Traders Tile shares, and the 4 backs, left to right',
        list: ['Every front is the same, and the third row of every back gives 1 Gold. Only the last row differs:',
          'First: any 1 Blessing.',
          'Second: move 1 space on the Altar Track and gain 1 Cinders. This is the tile explained above.',
          'Third: 3 Banners of any colour. It works like an Elder, and an Elder may still be used in the same turn.',
          'Fourth: move the Tent 1 space.'],
        src: 'The tiles themselves' },
      clar: ['A player may use 1 Trader per turn, as well as their Main Action.',
        'Each Trader space holds one Worker, and Traders stay until after the Sabbath.',
        'A Trader placed before the tile was turned over stays where it is and gains nothing extra.'], src: 'Rulebook: Traders and Elders; Turn Over a Development Tile' },
    { id: 'elders', name: 'Elders', one: 'Elders Tile', icon: 'elders',
      front: { w: 343, h: 706, m: [
        [4, 2, 44, 17, '3 and a gold cube', 'Cost: pay 3 Gold to the Main Supply to turn this tile over.'],
        [56, 2, 38, 17, 'Worker with a hand, on green', 'Reward for turning it over: retrieve 1 Trader or Elder at once.'],
        [16, 21, 34, 19, 'Blue banner with a 2', 'First Elder space: 2 Blue Banners.'],
        [16, 40, 34, 18, 'Red banner with a 2', 'Second Elder space: 2 Red Banners.'],
        [16, 58, 34, 18, 'Grey banner with a 3', 'Third Elder space: 3 Grey Banners.'],
        [10, 78, 80, 19, 'An empty row', 'Fourth Elder space: nothing is printed here until the tile is turned over.']] },
      back: { w: 343, h: 706, m: [
        [34, 1, 32, 18, 'Gold banner with a 2', VP2],
        [16, 21, 64, 19, 'Blue banner with a 3, and bread', 'First Elder space: 3 Blue Banners and 1 Food.'],
        [16, 40, 66, 18, 'Red banner with a 3, and a coin', 'Second Elder space: 3 Red Banners and 1 Silver.'],
        [16, 58, 34, 18, 'Grey banner with a 4', 'Third Elder space: 4 Grey Banners.'],
        [16, 77, 68, 20, 'Three-coloured banner with a 2, and a black cube', 'Fourth Elder space: 2 Banners of any colour, and 1 Cinders.']] },
      others: { s: 'dev/elders-others', w: 1555, h: 1522, cap: 'The 4 Elders Tiles, each shown front then turned over',
        list: ['Every one costs 3 Gold and lets the player retrieve 1 Trader or Elder when turned over.',
          'Top left, front: 2 Blue, 2 Red, 3 Grey. Turned over: 3 Blue and 1 Food, 3 Red and 1 Silver, 4 Grey, 2 of any colour and 1 Cinders. This is the tile explained above.',
          'Top right, front: 2 Blue, 3 Red, 2 Grey. Turned over: 3 Blue and 1 Cinders, 4 Red, 3 Grey and 1 Silver, 2 of any colour and 1 Food.',
          'Bottom left, front: 2 Blue and 1 Silver, 2 Red and 1 Food, 2 Grey and 1 Cinders. Turned over: 3 Blue and 1 Silver, 3 Red and 1 Food, 3 Grey and 1 Cinders, 3 of any colour.',
          'Bottom right, front: 3 Blue, 2 Red, 2 Grey. Turned over: 4 Blue, 3 Red and 1 Cinders, 3 Grey and 1 Food, 2 of any colour and 1 Silver.'],
        src: 'The tiles themselves' },
      clar: ['A player may use 1 Elder per turn. Its Banners count towards that turn\u2019s Main Action.',
        'Each Elder space holds one Worker, and Elders stay until after the Sabbath.',
        'An Elder placed before the tile was turned over stays where it is and gains nothing extra. For example, if its space changes from 2 Red Banners to 3 Red Banners and 1 Cinders, that Elder gains neither.'], src: 'Rulebook: Traders and Elders; Turn Over a Development Tile' }
  ];

  // The 4 tiles of each type, as told apart on the table (solo setup draws one of each). how: what to look for.
  // back: the fronts are all the same, so the picture and the words are of the back. From the tiles themselves.
  var DEV_SETUP = {
    guards: [
      { how: 'Costs 7 Silver and shows 1 Wood and 1 Stone at its bottom-left.' },
      { how: 'Costs 7 Silver and shows 2 Cinders at its bottom-left.' },
      { how: 'Costs 8 Silver and shows 1 Gold and 1 Stone at its bottom-left.' },
      { how: 'Costs 6 Silver and shows 1 Wood and 1 Cinders at its bottom-left.' }],
    labourers: [
      { how: 'An Orange Blessing on its green bar.' },
      { how: 'A Purple Blessing on its green bar.' },
      { how: 'A Red Blessing on its green bar.' },
      { how: 'A Gold cube on its green bar.' }],
    farmers: [
      { how: '1 Food and 2 Silver on its green bar.' },
      { how: '1 Food on its green bar, and 2 Food on its scroll.' },
      { how: '1 Food on its green bar, and 2 Food and 1 Silver on its scroll.' },
      { how: '3 Food on its green bar.' }],
    traders: [
      { how: 'Every front is the same, so look at the back: its last row shows a Blessing jar of three colours.', back: true },
      { how: 'Every front is the same, so look at the back: its last row shows a flame and a Cinders cube.', back: true },
      { how: 'Every front is the same, so look at the back: its last row shows a Banner of three colours with a 3.', back: true },
      { how: 'Every front is the same, so look at the back: its last row shows a Tent.', back: true }],
    elders: [
      { how: '2 Blue, 2 Red and 3 Grey, with nothing beside the Banners.' },
      { how: '2 Blue, 3 Red and 2 Grey, with nothing beside the Banners.' },
      { how: '2 Blue, 2 Red and 2 Grey, with Silver, Food and Cinders beside them.' },
      { how: '3 Blue, 2 Red and 2 Grey, with nothing beside the Banners.' }]
  };

  var TILE_FILTERS = [
    { id: 'heroes', name: 'Heroes', wide: true, tiles: ['s1', 's2', 's3'] },
    { id: 'workers', name: 'Workers', tiles: ['g3', 'g4', 'w1', 'w2', 'w5', 'w12', 'w16', 'w17', 'pb2'] },
    { id: 'farmers', name: 'Farmers', tiles: ['w1', 'pb2'] },
    { id: 'labourers', name: 'Labourers', tiles: ['w1', 'pb2'] },
    { id: 'traders', name: 'Traders', tiles: ['w2', 'w17'] },
    { id: 'elders', name: 'Elders', tiles: ['w16'] },
    { id: 'gatekeepers', name: 'Gatekeepers', tiles: ['g4', 'w2', 'w12'] },
    { id: 'levites', name: 'Levites', tiles: ['w8', 'w10'] },
    { id: 'scribes', name: 'Scribes', tiles: ['g6', 'g7', 'w3', 'w11', 'pb5'] },
    { id: 'sabbath', name: 'Sabbath', tiles: ['w1', 'w2', 'w3', 'w5', 'w6', 'w7', 'w8', 'w9', 'pa1', 'pb3'] },
    { id: 'development', name: 'Development', tiles: ['w21', 'w22', 'pa2', 'pb1', 'pb6'] },
    { id: 'altar', name: 'Altar', tiles: ['w6', 'w15', 'pb1'] },
    { id: 'temple', name: 'Temple', tiles: ['g5', 'pa4', 'pb4'] },
    { id: 'tent', name: 'Tent', tiles: ['w4', 'w7'] },
    { id: 'building', name: 'Gates & Walls', tiles: ['g4', 'w2', 'w12', 'w13', 'w14', 'pa5', 'pb3'] },
    { id: 'trade', name: 'Trade', tiles: ['w9', 'w17', 'w19', 'w20', 'w21'] },
    // An Auxiliary Action is either a Trade or turning over a Development Tile.
    { id: 'auxiliary', name: 'Auxiliary Action', tiles: ['w9', 'w19', 'w20', 'w21', 'w22', 'pa2', 'pb1', 'pb6'] },
    { id: 'cards', name: 'Cards', tiles: ['g8', 'w18', 'w19', 'w20', 'pa1'] },
    { id: 'banners', name: 'Banners', tiles: ['w16', 'pa3', 'pa6'] },
    { id: 'blessings', name: 'Blessings', tiles: ['g2', 'w11', 'w12'] },
    { id: 'silver', name: 'Silver', tiles: ['g1', 'w8', 'w9', 'w15', 'w16', 'w17', 'w20', 'w21', 'pa2', 'pa3', 'pb4'] },
    { id: 'food', name: 'Food', tiles: ['w1', 'w2', 'w3', 'w10', 'w12', 'w15'] },
    { id: 'resources', name: 'Resources', tiles: ['w5', 'w13', 'w22', 'pa2', 'pa4', 'pa5', 'pb4', 'pb5'] }
  ];
  // The two parts of a card the helper explains.
  var CARD_SPOTS = [
    { id: 'score', title: 'Sabbath scoring', help: [
      'This only scores if the card is tucked under your Player Aid. It then scores at that Sabbath and again at every later Sabbath.',
      'You tuck 1 card in Rounds 1 and 3, and 2 cards in Round 2, chosen from the 6 cards on your Player Board.'] },
    { id: 'trade', title: 'Trade', help: [
      'Trading is an Auxiliary Action (1 per turn), and you can only use a card\u2019s Trade on the turn you play that card. A tucked card loses its Trade.',
      'You may Trade before, after or part-way through your Main Action, and use what you gain to finish that action.',
      'Cards with a loop symbol are Trades for Silver with no Gatekeeper to pay. The loop means no limit: use the Trade as many times as you like in the same action.',
      'On the other cards you first pay 1 Silver to the Gatekeeper of the named Gate, then take ONE of the two options, once. Any Silver spent on the option itself goes to the Main Supply.'] }
  ];
  // Card clarifications, in the same [text, source] form as the Scroll Tile notes.
  var THEME = ['The gate name on this card is only there for theme. It has no effect on the Trade.', DESIGNER_DISCORD + '; ' + PLAYERS + ', liked by S J Macdonald', [3308720, 3350077]];
  var NEUTRAL = ['If this gate is a neutral one (as in a 2-player game), there is no Gatekeeper to pay, so the 1 Silver Gatekeeper fee goes to the Main Supply instead. You then pay for the Trade option as normal.', DESIGNER_DISCORD];
  var UNBUILT = ['If the named Gate has not been built yet, the 1 Silver goes on its Gate Card beside the board. Whoever builds that Gate takes the Silver.', RULEBOOK + ', Trade and building a Gate'];
  var OWN_GATE = ['If your own Gatekeeper is on the named Gate, you do not pay the 1 Silver.', RULEBOOK + ', Trade'];
  var CARD_NOTES = {
    mason: { score: [['Walls only. Gates you have built, and the corner Gates you hold from setup, do not count.', RULEBOOK + ' wording (“per Wall”); not confirmed by a designer']], trade: [THEME] },
    musician: { trade: [UNBUILT, OWN_GATE] },
    scholar: { trade: [UNBUILT, OWN_GATE] },
    singer: { trade: [THEME] },
    carpenter: { score: [['The golden spaces are every third space of the Altar Track.', DESIGNER_BGG, [3294669, 3173274]]], trade: [UNBUILT, OWN_GATE] },
    gatherer: { trade: [['The bottom option gives 2 Stone and 2 Wood. The designers call this the most asked about card.', DESIGNER_BGG + ' and Discord; also the back page of the rulebook', [3310790, 3317935]], NEUTRAL, UNBUILT, OWN_GATE] },
    jeweller: { trade: [NEUTRAL, UNBUILT, OWN_GATE] },
    lookout: { score: [['Gatekeepers placed on corner Gates during setup count, including both of them in a solo or 2-player game.', DESIGNER_BGG, [3345794]]],
      trade: [['Cinders and Wood can be mixed freely. For example, 3 Cinders and 2 Wood gain 7 Silver.', PLAYERS + ', citing rulebook p.22', [3355451]], THEME] },
    soldier: { trade: [['You take ONE option or the other, for 1 or 2 Workers. You cannot pay for both to gain 3.', DESIGNER_BGG, [3343996]],
      ['If there are not enough of your Workers left in the Main Supply, you may still make this Trade. For each Worker you cannot take, move your Tent 1 space instead.', DESIGNER_BGG + ' and Discord', [3309206]], UNBUILT, OWN_GATE] },
    teacher: { score: [['A row\u2019s value is the VP shown at its right-hand end: 1, 2, 3 and 4 from the bottom up. The most this can score is 8VP.', DESIGNER_BGG + ' and Discord', [3173230, 3332789]]],
      trade: [THEME] }
  };
  CHARACTERS.forEach(function (c) { c.notes = CARD_NOTES[c.id] || {}; });

  // ---- Wall Cards (benefits) ---------------------------------------------
  // The 12 Wall Cards are the same in every player colour. vp = end-of-game VP in the corner.
  var WALL_CARDS = [
    { id: 'w1', vp: 1, text: 'Gain 1 Worker.' },
    { id: 'w2', vp: 3, text: 'Move 1 space on the Altar Track.' },
    { id: 'w3', vp: 2, text: 'Gain 1 Gold.' },
    { id: 'w4', vp: 2, text: 'Gain 3 Silver.' },
    { id: 'w5', vp: 2, text: 'Gain 1 Stone.' },
    { id: 'w6', vp: 2, text: 'Gain 1 Wood.' },
    { id: 'w7', vp: 2, text: 'Gain 2 Food.' },
    { id: 'w8', vp: 2, text: 'Gain 3 Cinders.' },
    { id: 'w9', vp: 2, text: 'Gain any 1 Blessing.' },
    { id: 'w10', vp: 2, text: 'Move your Tent 1 space.' },
    { id: 'w11', vp: 3, text: 'Gain 1 Food and 1 Silver.' },
    { id: 'w12', vp: 3, text: 'Gain 1VP now.' }
  ];

  var DATA = {
    PACKS: PACKS, TILES: TILES, SCROLL_ROWS: SCROLL_ROWS, SCROLL_TILE_W: SCROLL_TILE_W,
    ALTAR: ALTAR, DEV_TILES: DEV_TILES, DEV_SETUP: DEV_SETUP, RESOURCES: RESOURCES, SUPPLY_EACH: SUPPLY_EACH, WALLS: WALLS, PLAYER_SETUP: PLAYER_SETUP,
    BANNERS: BANNERS, CHARACTERS: CHARACTERS, CARD_SPOTS: CARD_SPOTS, TILE_FILTERS: TILE_FILTERS, WALL_CARDS: WALL_CARDS,
    SOURCES: { DESIGNER_BGG: DESIGNER_BGG, DESIGNER_DISCORD: DESIGNER_DISCORD, PLAYERS: PLAYERS, RULEBOOK: RULEBOOK, FOLLOWS: FOLLOWS }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.EN_DATA = DATA;
})(typeof window !== 'undefined' ? window : this);
