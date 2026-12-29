/* Ezra and Nehemiah helper: rulebook terms that can be tapped anywhere in the helper.
   Every topic is a summary of the rulebook section named in its `from`. */
(function () {
  'use strict';
  var SD = window.EN_SOLO_DATA || {};

  // match: the words that open the topic (regular expression source, case sensitive).
  // text: paragraphs; an array inside is a list. icon: a picture already used by the Tiles filter.
  var TOPICS = {
    round: { title: 'Rounds and turns', from: 'Gameplay Overview', match: ['Rounds?', 'Work Days?'], text: [
      'The game lasts 3 Rounds. Each Round is a week: 6 Work Days, then the Sabbath.',
      'On each Work Day every player takes one turn, clockwise from the player holding the Shofar. On a turn a player:',
      ['plays 1 Character Card from hand to their Player Board', 'takes 1 of the 3 Main Actions', 'draws 1 Character Card, if they can'],
      'At any point in the turn they may also take 1 Auxiliary Action, use 1 Trader and use 1 Elder.',
      'The game ends after the third Sabbath, with End Game Scoring.'] },
    shofar: { title: 'Shofar', from: 'Main Board Setup; After Sabbath', match: ['Shofar'], text: [
      'The first player marker. Turns run clockwise from the player holding it.',
      'After the Sabbath in Rounds 1 and 2 it passes to the next player clockwise.'] },
    character: { title: 'Character Cards', icon: 'cards', from: 'Playing Character Cards; Hand Limit', match: ['Character Cards?', 'Draw Piles?'], text: [
      'Every player has 10 cards in their colour and holds 4 in hand between turns, while their Draw Pile lasts.',
      'Each turn a player must play 1 card to one of the 3 piles on their Player Board, before their Main Action. A pile holds 2 cards at most, and the second card covers the first completely.',
      'A card has three parts:',
      ['3 Banners, which count for Main Actions for as long as the card is visible', 'a Trade, usable only on the turn the card is played', 'a scoring condition, which counts at each Sabbath once the card is tucked'],
      'A player may look at their own covered cards at any time.'] },
    banner: { title: 'Banners', icon: 'banners', from: 'Main Actions', match: ['(?:Red |Grey |Blue )?Banners?'], text: [
      'Banners are what a player spends on a Main Action. Each Main Action uses one colour only:',
      ['Red: the Temple and the Altar', 'Grey: clearing rubble, building Walls and Gates', 'Blue: teaching the Torah and moving the Tent'],
      'A Banner with no number is worth 1. Count the Banners on:',
      ['visible Character Cards on the Player Board (not covered ones)', 'the top Banner of each tucked Character Card and Hero Card', 'any Trader or Elder used this turn', 'Scroll Tiles that give Banners'],
      'Banners gained during the action can be spent too. Unused Banners are lost. The 3 Banners printed on the Player Aid do not count.'] },
    mainaction: { title: 'Main Actions', from: 'Main Actions', match: ['Main Actions?'], text: [
      'On each turn a player must take exactly 1 of the 3 Main Actions, paying with Banners of one colour:',
      ['Red Banners: place one or more Resources in the Temple, on the Altar, or both', 'Grey Banners: clear rubble, build, or both, on one Wall or Gate space', 'Blue Banners: place 1 Scribe on a Scroll Tile, move the Tent, or both'],
      'A player may use fewer Banners than they have.'] },
    aux: { title: 'Auxiliary Action', icon: 'auxiliary', from: 'Auxiliary Actions', match: ['Auxiliary Actions?'], text: [
      'Once per turn, at any point in the turn, a player may take 1 Auxiliary Action. It is one of:',
      ['a Trade on the Character Card played this turn', 'turning over a Development Tile by paying its cost'] ] },
    trade: { title: 'Trades', icon: 'trade', from: 'Auxiliary Actions: Trade', match: ['(?:Top |Bottom )?Trades?', 'Trading'], text: [
      'A Trade is an Auxiliary Action that uses the Character Card played this turn. There are two kinds.',
      'Silver into Resources: first pay 1 Silver to the Gatekeeper of the Gate named on the card, then take the top or the bottom option. Any further Silver goes to the Main Supply.',
      'Resources into Silver: no Gatekeeper is paid. Spend any number of the Resources shown to gain the Silver shown for each, as many times as wanted.'] },
    gatekeeper: { title: 'Gatekeepers', icon: 'gatekeepers', from: 'Gatekeeper Setup; Building Gates; Trade', match: ['Gatekeepers?(?: fee)?'], text: [
      'A Gatekeeper is a Worker standing on a built Gate. That player owns the Gate for the rest of the game.',
      'At setup each player places 1 Gatekeeper on a corner Gate (2 each with 1-2 players). Building a Gate later adds another.',
      'When a Trade shows the Gatekeeper symbol (the Trades that turn Silver into Resources), 1 Silver is paid first:',
      ['to the player whose Gatekeeper is on that Gate', 'onto the Gate Card beside the board, if the Gate is not built yet', 'to the Main Supply, if the Gate is neutral (the Muster Gate and East Gate with 1-2 players)', 'to nobody, if the player trading owns the Gate'],
      'Gatekeepers must be fed at each Sabbath.'] },
    silver: { title: 'Silver', icon: 'silver', from: 'Components; Trade; Teaching the Torah; End Game Scoring', match: ['Silver'], text: [
      'Silver is the money of the game: a Coin is 1 Silver and a Pouch is 5. It never runs out.',
      'It pays for Trades, Gatekeepers, Scribes on the two lowest Scroll rows, branching off another player\u2019s Scribes or a White Worker, and turning over a Guards Tile.',
      'At the end of the game every 5 Silver is worth 1VP.'] },
    food: { title: 'Food', icon: 'food', from: 'Components; Sabbath', match: ['Food'], text: [
      'A Bread is 1 Food and a Basket is 5. It never runs out.',
      'Food pays for placing Levites, and at each Sabbath a player pays 1 Food for each of their Workers except Levites. Each Worker left unfed costs 2VP.',
      'At the end of the game each Food left counts as 2 Silver.'] },
    resources: { title: 'Resources', icon: 'resources', from: 'Main Board Setup; Main Actions; End Game Scoring', match: ['Resources?', 'Stone', 'Wood', 'Gold', 'Cinders'], text: [
      'The four Resources are Stone, Wood, Gold and Cinders. They never run out.',
      ['Stone and Wood: build Walls and Gates; 1VP each when placed in the Temple. Wood on the Altar moves 2 spaces on the Altar Track.', 'Gold: 2VP when placed in the Temple; pays for Scribes on the two highest Scroll rows; 1 Gold replaces 1 Stone or Wood when building.', 'Cinders: placed on the Altar to move 1 space on the Altar Track. Cinders cannot go in the Temple.'],
      'Clearing them as rubble costs Grey Banners: 1 for Cinders, 2 for Stone or Wood, 3 for Gold.',
      'At the end of the game Gold counts as 3 Silver, Stone and Wood as 2 and Cinders as 1.'] },
    supply: { title: 'Main Supply', from: 'Main Board Setup', match: ['Main Supply'], text: [
      'The shared stock beside the Main Board: 10 of each Resource, whatever is left in the Rubble Bag after setup, and all the Silver and Food.',
      'Workers a player has not gained yet also wait here. Workers never go back to it.'] },
    rubble: { title: 'Rubble', icon: 'building', from: 'Main Board Setup; Clearing Rubble', match: ['Rubble Bag', '[Rr]ubble'], text: [
      'Setup: 10 of each Resource form the Main Supply and the other 64 go in the Rubble Bag. Draw them at random onto each Wall and Gate space, as many as the icons printed there. What is left over joins the Main Supply.',
      'Rubble must be cleared before its space can be built. A player works on one Wall or Gate space per turn and may clear as much or as little as their Grey Banners allow:',
      ['Cinders: 1 Grey Banner each', 'Stone or Wood: 2 Grey Banners each', 'Gold: 3 Grey Banners each'],
      'Cleared rubble goes to that player as Resources and can be used straight away, even to build on the same space.',
      'Clearing the last piece from a Wall space gives the Blessing shown there. Gate spaces give no Blessing.'] },
    wall: { title: 'Walls', icon: 'building', from: 'Building Walls; Discounts When Building; Scoring Walls and Gates', match: ['Wall Cards?', 'Wall spaces?', 'Walls?'], text: [
      'A Wall space can be built once its rubble is cleared. The player needs the Grey Banners and Resources printed on the space. Banners spent clearing rubble cannot be reused to build.',
      'They draw 3 of their Wall Cards, place 1 on the space and gain the benefit in its centre straight away. Of the other two, one goes back on top of their pile and one on the bottom.',
      'Discount: 3 Grey Banners or 1 Gold pay for 1 Stone or Wood, as many times as wanted.',
      'The VP in the bottom-left corner of a Wall Card are scored at the end of the game.'] },
    gate: { title: 'Gates', icon: 'building', from: 'Gatekeeper Setup; Building Gates; Discounts When Building; Connecting Walls and Gates', match: ['(?:Old|Sheep|Horse|Fountain|Muster|East|Water|Valley|Dung|Fish) Gate', 'Gate Cards?', 'Gate spaces?', 'Gates?'], text: [
      'There are 10 Gates: the 4 corner Gates (Old, Sheep, Horse, Fountain), which are built from the start, and 6 with Gate Cards (Muster, East, Water, Valley, Dung, Fish).',
      'Building a Gate needs its rubble cleared, then 3 Grey Banners, 1 Wood and 2 Stone. The same discount as for Walls applies.',
      'The builder moves the Gate Card onto the space, takes any Silver lying on the card, places 1 Worker from their Supply on it as a Gatekeeper and gains the reward printed on that space. With no Worker in their Supply they cannot build a Gate.',
      'The rewards across the top of a Gate are gained only when a connection is made. The VP on the Gate Card are scored at the end of the game.'] },
    connect: { title: 'Connecting Walls and Gates', icon: 'building', from: 'Connecting Walls and Gates', match: ['[Cc]onnect(?:ion|ing|ed|s)?(?: a Wall and a Gate)?'], text: [
      'A connection is made when a Wall is built next to a built Gate, or a Gate next to a built Wall. Corner Gates count too.',
      'The owner of the Wall and the owner of the Gate each gain the reward shown across the top of that Gate. A player who owns both gains it once.',
      'A Gate built between two built Walls connects twice. Each Gate can connect twice in the game.',
      'With 3 players, the Muster Gate and East Gate do not connect to the Neutral Walls beside them.'] },
    neutral: { title: 'Neutral Walls and Gates', from: 'Main Board Setup; Neutral Walls and Gates', match: ['Neutral Wall Cards?', 'Neutral Walls?', '[Nn]eutral Gates?'], text: [
      'With fewer than 4 players part of the top wall starts built, and nobody can use those spaces.',
      ['1-2 players: the Muster Gate and East Gate start built, turned over to their 1-2 player side, and 6 Neutral Wall Cards cover the Wall spaces beside and between them, plus the one to their left. Each Gate Card still beside the board starts with 2 Silver.', '3 players: 3 Neutral Wall Cards cover the Wall spaces between the Muster Gate and East Gate. Each Gate Card beside the board starts with 1 Silver. One corner Gate has no Gatekeeper and is neutral; a White Worker may be placed on it.'],
      'With 1-2 players, a Gatekeeper fee for the Muster Gate or East Gate is paid to the Main Supply.'] },
    worker: { title: 'Workers', icon: 'workers', from: 'Player Board Setup; Component Limits', match: ['Workers?'], text: [
      'Each player has 16 Workers: 6 in their own Supply at the start and the rest in the Main Supply until gained. Nobody can ever have more than 16.',
      'A Worker becomes what it is placed as:',
      ['Levite, Scribe or Gatekeeper: stays for the rest of the game', 'Trader or Elder: stays until the end of the Round', 'Farmer or Labourer: assigned when preparing for the Sabbath'],
      'At each Sabbath every Worker except Levites, and those still in the Main Supply, needs 1 Food.',
      'A player who would gain a Worker but cannot moves their Tent 1 space instead.'] },
    levite: { title: 'Levites', icon: 'levites', from: 'Main Action: Temple and Altar', match: ['Levites?'], text: [
      'Each player starts with 1 Levite and can have up to 6, placed from the bottom of their column on the Levite Track.',
      'With the Temple and Altar action a player may place 1 Worker from their Supply as a Levite, before or after the action, never during it. They pay the Food shown to the left of the next space and gain the reward shown to its right.',
      'During the action each Levite does one thing:',
      ['places 1 Resource in the Temple or on the Altar', 'or gives 1 extra Red Banner'],
      'Levites are never fed.'] },
    temple: { title: 'The Temple', icon: 'temple', from: 'Main Board Setup; Placing Resources in the Temple', match: ['Temple Mount', 'Temple rows?', 'Temple spaces?', 'Temple'], text: [
      'With Red Banners, each Levite can place 1 Resource in the Temple. The row sets the cost, from 1 to 5 Red Banners, and the Resource goes in the left-most empty space of that row.',
      'Stone or Wood scores 1VP and Gold scores 2VP, straight away. Cinders cannot be placed. Once the Temple is full, nothing more can be placed.',
      'The row also gives a reward:',
      ['5 Banners: 1 Worker', '4 Banners: move the Tent 1 space', '3 Banners: 1 Food', '2 Banners: 1 Silver', '1 Banner: nothing'],
      'With fewer than 4 players the Temple Mount covers the Temple, with the side for the player count face up.'] },
    sector: { title: 'Temple Sectors', icon: 'temple', from: 'Filling Temple Sectors', match: ['Temple Sectors?', 'Sectors?'], text: [
      'The Temple is split into 3 Sectors. When the last space of a Sector is filled, resolve these straight away:',
      ['the player who placed the last Resource gains 2 Food', 'the player with the most Levites gains 2VP', 'the player with the fewest Levites loses 1VP (ignored with 1-2 players)', 'every player gains 1 Silver for each of their Levites'],
      'If tied: the tied player furthest ahead on the Altar Track gains the 2VP; the tied player furthest behind loses the 1VP.'] },
    altar: { title: 'Altar and Altar Track', icon: 'altar', from: 'Placing Resources on the Altar; After Sabbath; End Game Scoring', match: ['Altar Track', 'Altar Markers?', 'Altar Leader', 'Altar'], text: [
      'With Red Banners, each Levite can place 1 Resource on the Altar:',
      ['Wood: 3 Red Banners, move 2 spaces on the Altar Track', 'Cinders: 1 Red Banner, move 1 space'],
      'A player gains the reward under every space they move onto or past. Movement gained at the end of the Track is 1 Silver per space instead.',
      'Tie-break for everything in the game: the player further along the Altar Track is ahead. On the same space, the lower Altar Marker is ahead, so a Marker that arrives goes on top.',
      'The Altar Leader is the player furthest along. After the Sabbath in Rounds 1 and 2 they gain 1 Worker; at the end of the game they score 3VP.'] },
    judgment: { title: 'Altar Card and the Prophets', icon: 'altar', from: 'Main Board Setup; Prophets\u2019 Judgment', match: ['Altar Cards?', 'Prophets\u2019 Judgment', 'Prophets?', 'Zechariah', 'Haggai'], text: [
      'One side of one Altar Card is used each game. Its red flags give the Altar Track spaces where the two Prophets, Zechariah and Haggai, stand in each Round.',
      'When preparing for each Sabbath, every player resolves one space of the card: the row for the current Round, and',
      ['the left column if they are behind Zechariah', 'the middle column if they are between the Prophets', 'the right column if they are ahead of Haggai'],
      'For each Food a player must lose and cannot, they lose 2VP instead. A Trader or Elder retrieved here must be assigned at once as a Farmer or Labourer.',
      'The Prophets move on after the Sabbath in Rounds 1 and 2.'] },
    torah: { title: 'Scribes and teaching the Torah', icon: 'scribes', from: 'Teaching the Torah', match: ['Scribes?', 'Torah', '[Bb]ranch(?:ing|es)?(?: off)?'], text: [
      'With Blue Banners a player may place 1 Worker from their Supply on a Scroll Tile as a Scribe. It stays for the rest of the game, and a tile holds one Scribe.',
      'Only the bottom row is open at the start. A Scribe opens the 2 tiles above it for every player; tiles beside it are not opened.',
      'Cost by row, from the top:',
      ['4VP row: 7 Blue Banners and 2 Gold', '3VP row: 6 Blue Banners and 1 Gold', '2VP row: 5 Blue Banners and 3 Silver', '1VP row: 3 Blue Banners and 2 Silver'],
      'Branching off: a player also pays 1 Silver to the owner of each other player\u2019s Scribe they pass through to reach the tile. Their own Scribes are free. With a choice of two players to branch off, they choose whom to pay.',
      'At the end of the game each Scribe scores the VP of its row.'] },
    scroll: { title: 'Scroll Tiles', icon: 'scribes', from: 'Main Board Setup; Teaching the Torah', match: ['(?:Gold |Wood |Stone )?[Ss]croll [Tt]iles?', 'Row [Bb]onus', 'Scroll rows?'], text: [
      'Setup places 6 Gold tiles on the top row, 9 Wood tiles on the two middle rows and the 3 Stone tiles on the bottom row. The rest go back in the box.',
      'A player with a Scribe on a tile has its effect for the rest of the game. Gold tiles score at the end of the game, on top of the 4VP for their row. Stone tiles give a Hero Card.',
      'Row Bonus: Food is stacked at the right end of the rows during setup, 3 on the 4VP row, 2 on the 3VP row and 1 on the 2VP row. The first player to place a Scribe in a row takes its Food.'] },
    white: { title: 'White Workers', from: 'White Workers (1-2 Players); Gatekeeper Setup', match: ['White Workers?'], text: [
      'With 1-2 players, a White Worker starts on each of the 2 outer Scroll Tiles of the bottom row.',
      'A player may branch off a White Worker by paying 1 Silver to the Main Supply.',
      'A player may place a Scribe on a tile holding a White Worker at no extra cost. The White Worker then moves up to the next row, staying on the outside edge. When it reaches the top row it leaves the game.',
      'White Workers do not affect the Row Bonus.', 'With 3 players, a White Worker may be placed on the empty corner Gate at setup; it is not required.'] },
    hero: { title: 'Hero Cards', icon: 'heroes', from: 'Stone Scroll Tiles', match: ['Hero Cards?', 'Hero tiles?', 'Hero(?:es)?', 'Nehemiah', 'Zerubbabel', 'Ezra'], text: [
      'The 3 Stone Scroll Tiles each match a Hero Card: Zerubbabel, Ezra and Nehemiah.',
      'A player who places a Scribe on one takes that Hero Card and gains its rewards: the left one only in Round 1, the left and centre ones in Round 2, all three in Round 3.',
      'The card is then tucked under their Player Aid so only its top shows. Its top Banner counts for the rest of the game.'] },
    tent: { title: 'Tent and the Map of the City', icon: 'tent', from: 'Tenting Around the City', match: ['Tents?', 'Map(?: of the City)?'], text: [
      'With Blue Banners a player may move their Tent 1 to 4 spaces clockwise around the Map. The costs are printed above the Map; moving 3 or 4 spaces also costs 1 Cinders, Stone or Wood.',
      'They gain every reward they cross. Any number of Tents can share a space.',
      'The move is one single action: it cannot be split or combined to go further.',
      'Whenever a player would gain a Worker or a Blessing but cannot, they move their Tent 1 space instead.'] },
    blessing: { title: 'Blessings', icon: 'blessings', from: 'Blessings', match: ['(?:Red |Purple |Orange |[Ww]ild |\u201c[Ww]ild\u201d )?Blessings?(?: Markers?)?'], text: [
      'Each player has a Red, a Purple and an Orange Blessing Marker. Gaining a Blessing moves that Marker 1 space to the right; a wild Blessing moves the Marker of the player\u2019s choice.',
      'Column bonus: each time a player completes a set of all three, they gain the bonus above their left-most Marker. The three Markers do not have to be in the same column.',
      'A player who would gain a Blessing but cannot moves their Tent 1 space instead.'] },
    development: { title: 'Development Tiles', icon: 'development', from: 'Turn Over a Development Tile; Development Tiles', match: ['Development Tiles?', 'Guards Tiles?'], text: [
      'Each player has 5: Guards, Labourers, Farmers, Traders and Elders.',
      'As an Auxiliary Action a player may pay the cost at the top-left of a tile to the Main Supply, gain the reward on its green bar and turn it over to its better side. Each turned-over tile is worth 2VP at the end of the game.',
      'Workers already on a tile stay put and gain nothing extra when it is turned over.',
      'Guards Tile: it limits how many Resources a player can keep between turns; any extra go back to the Main Supply at the end of every turn. Turned over, the limit is gone and the player may retrieve 1 Trader or Elder when preparing for each Sabbath, and must assign it as a Farmer or Labourer.'] },
    traders: { title: 'Traders and Elders', icon: 'traders', from: 'Traders and Elders', match: ['Traders?', 'Elders?'], text: [
      'Once per turn a player may place 1 Worker as a Trader, and 1 as an Elder, on a free space of their Player Board.',
      ['Traders give Silver, Food or Resources', 'Elders give extra Banners, and sometimes Cinders, Food or Silver'],
      'Each space holds one Worker. They stay until the end of the Round, then return to the player\u2019s Supply.'] },
    farmers: { title: 'Farmers and Labourers', icon: 'farmers', from: 'Prepare for Sabbath', match: ['Farmers?', 'Labourers?'], text: [
      'When preparing for the Sabbath, every Worker still in a player\u2019s Supply must be assigned as a Farmer or a Labourer.',
      'Each produces what is printed beside it at once. A Labourer chooses 1 of its 2 options.'] },
    prepare: { title: 'Prepare for Sabbath', icon: 'sabbath', from: 'Prepare for Sabbath', match: ['Prepar(?:e|ing) for (?:the |each )?Sabbath'], text: [
      'After every player has taken 6 turns, all players do this at the same time, in any order they like:',
      ['assign the Workers left in their Supply as Farmers and Labourers', 'resolve the Prophets\u2019 Judgment on the Altar Card', 'resolve any of their effects that happen at this point'],
      'If the order matters, go clockwise from the player holding the Shofar.'] },
    sabbath: { title: 'Sabbath', icon: 'sabbath', from: 'Sabbath; After Sabbath', match: ['Sabbaths?', '[Tt]uck(?:ed|ing|s)?'], text: [
      'The seventh day of each Round. All players, at the same time:',
      ['feed their Workers: 1 Food each, except Levites. Each Worker left unfed costs 2VP.', 'tuck Character Cards from their Player Board under their Player Aid: 1 in Rounds 1 and 3, 2 in Round 2', 'score every tucked Character Card'],
      'A tucked card scores at this and every later Sabbath, and its top Banner counts for the rest of the game. Its Trade is lost. Cards in hand are never tucked; they carry over to the next Round.',
      'After the Sabbath in Rounds 1 and 2: the Prophets move, the Shofar passes clockwise, Traders, Elders, Farmers and Labourers return to their owners, the Altar Leader gains 1 Worker, and each player shuffles their untucked played cards into a new Draw Pile. After Round 2 each player also draws 1 card.'] },
    endgame: { title: 'End Game Scoring', from: 'End Game Scoring', match: ['End [Gg]ame [Ss]coring', 'Victory Points?', 'Score Track'], text: [
      'After the third Sabbath, each player first turns what they hold into Silver: Gold 3, Stone, Wood and Food 2, Cinders 1. Then they score:',
      ['1VP per 5 Silver', '2VP per turned-over Development Tile', '3VP for the Altar Leader', 'the VP printed on their Walls and Gates', 'the row VP of each of their Scribes', 'the scoring conditions of their Scroll Tiles in the top row'],
      'Most VP wins. A tie goes to the player further along the Altar Track.',
      'VP on a silver icon are scored straight away; VP on a gold icon are scored at the end of the game.'] },
    focus: { solo: 'focus', match: ['Focus Cards?'] },
    scheme: { solo: 'scheme', match: ['Scheme Cards?'] }
  };

  // Pictures from the game for each topic. s: file under img/. size: w = full width (a wide strip of the board), q = a squarer part of the board, c = a card or tile, t = a token.
  // m: numbered callouts, each [left, top, width, height (all % of the picture), what it is].
  var CARD = { s: 'cards/mason', size: 'c' }, TEMPLE_M = [
    [22, 8, 55, 14, 'Stone or Wood scores 1VP, Gold scores 2VP'],
    [5, 21, 13, 52, 'Red Banners needed for each row'],
    [77, 22, 17, 42, 'The reward for placing in that row'],
    [16, 72, 70, 25, 'What happens when a Sector is filled, left to right']];
  function card(m) { return { s: CARD.s, size: 'c', m: m }; }
  var PICS = {
    shofar: [{ s: 'help/shofar', size: 't' }],
    character: [card([[3, 1, 19, 36, 'Its 3 Banners'], [26, 2, 42, 15, 'Scoring condition, used at each Sabbath once tucked'], [2, 71, 42, 10, 'The Gate named on the card'], [2, 82, 96, 16, 'Its Trade']])],
    banner: [card([[3, 1, 19, 36, 'This card\u2019s 3 Banners. A Banner with no number is worth 1.']])],
    trade: [card([[2, 71, 42, 10, 'The Gate named on the card. No fee here: this Trade has no Gatekeeper symbol.'], [2, 82, 96, 16, 'The Trade. This one turns Stone into Silver, as often as wanted (the \u221e sign).']])],
    gatekeeper: [{ s: 'help/gate-valley', size: 'c', m: [[38, 58, 26, 25, 'The Gatekeeper stands here once the Gate is built'], [28, 5, 44, 13, 'Connection reward: gained by the Gate\u2019s owner, and by the owner of the Wall beside it if that is another player']] }],
    silver: [{ s: 'help/coin', cap: '1 Silver', size: 't' }, { s: 'help/pouch', cap: '5 Silver', size: 't' }],
    food: [{ s: 'help/bread', cap: '1 Food', size: 't' }, { s: 'help/basket', cap: '5 Food', size: 't' }],
    rubble: [{ s: 'help/wall-spaces', size: 'w', m: [[8, 75, 9, 13, 'How many pieces of rubble the space starts with'], [8, 42, 8, 18, 'The Blessing for clearing the last piece from a Wall space'], [76, 3, 24, 92, 'A Gate space: no Blessing for clearing it']] }],
    wall: [{ s: 'help/wall-spaces', size: 'w', m: [[1, 59, 22, 15, 'Cost to build: Grey Banners and Resources'], [8, 42, 8, 18, 'Blessing for clearing the rubble, not for building'], [24, 3, 25, 92, 'One Wall space; the Wall Card goes on top']] }],
    gate: [{ s: 'help/gate-valley', size: 'c', m: [[28, 5, 44, 13, 'Connection reward: gained by the Gate\u2019s owner, and by the owner of the Wall beside it if that is another player'], [38, 58, 26, 25, 'Space for the builder\u2019s Gatekeeper'], [50, 78, 28, 15, 'Reward for building the Gate'], [3, 76, 34, 22, 'VP at the end of the game']] }],
    connect: [{ s: 'help/gate-muster', size: 'c', m: [[28, 5, 44, 13, 'Connection reward: gained by the Gate\u2019s owner, and by the owner of the Wall beside it if that is another player']] }],
    neutral: [{ s: 'help/gate-neutral', size: 'c', m: [[56, 77, 44, 19, 'The side used with 1-2 players, when this Gate starts built']] }],
    levite: [{ s: 'help/levites', size: 'q', m: [[9, 3, 20, 86, 'Food cost of each row'], [80, 3, 20, 86, 'Reward for placing there'], [27, 89, 55, 11, 'Each player\u2019s first Levite starts here'], [27, 3, 53, 86, 'One column for each player, filled from the bottom']] }],
    temple: [{ s: 'help/temple', size: 'q', m: TEMPLE_M }, { s: 'help/temple-mount', size: 'c', m: [[78, 62, 22, 14, 'The Temple Mount: this side is for 1-2 players']] }],
    sector: [{ s: 'help/temple', size: 'q', m: [[23, 20, 53, 52, 'The three Sectors are the three shades of stone'], [16, 72, 70, 25, 'The effects of a filled Sector, resolved left to right']] }],
    altar: [{ s: 'help/altar-track', size: 'w', m: [[2, 27, 96, 15, 'Spaces 1 to 18. Markers start on 0, to the left.'], [16, 42, 7, 27, 'A golden space'], [2, 70, 96, 20, 'The reward for moving onto or past each space'], [82, 6, 16, 22, 'Past the end: 1 Silver for each space instead']] },
      { s: 'help/altar', size: 'c', m: [[7, 8, 52, 14, 'Wood: 3 Red Banners, move 2 spaces'], [7, 23, 44, 14, 'Cinders: 1 Red Banner, move 1 space']] }],
    judgment: [{ s: 'altar/a1', size: 'q', m: [[27, 1, 12, 96, 'Zechariah\u2019s space in Rounds 1, 2 and 3'], [62, 1, 12, 96, 'Haggai\u2019s space in Rounds 1, 2 and 3'], [1, 3, 25, 26, 'Round 1, behind Zechariah'], [40, 3, 21, 26, 'Round 1, between the Prophets'], [75, 3, 24, 26, 'Round 1, ahead of Haggai']] }],
    torah: [{ s: 'help/scrolls', size: 'w', m: [[2, 2, 7, 22, 'Cost of the row: Blue Banners plus Gold or Silver'], [92, 2, 7, 20, 'VP for each Scribe in the row'], [21, 74, 57, 24, 'The bottom row: the only one open at the start']] }],
    scroll: [{ s: 'help/scrolls', size: 'w', m: [[10, 2, 82, 22, 'Top row: 6 Gold Scroll Tiles'], [15, 26, 77, 46, 'Two middle rows: 9 Wood Scroll Tiles'], [28, 74, 50, 24, 'Bottom row: the 3 Stone Scroll Tiles'], [92, 2, 7, 20, 'Row VP. The Row Bonus Food is stacked beside it.']] }],
    hero: [{ s: 'help/heroes', size: 'w', m: [[0, 1, 9, 15, 'Top Banner: counts once the card is tucked'], [0, 80, 33, 19, 'Rewards: left in Round 1, left and centre in Round 2, all three in Round 3']] }],
    tent: [{ s: 'help/map', size: 'q', m: [[69, 25, 12, 13, 'A reward, gained when the Tent crosses it'], [37, 43, 30, 14, 'Cannot gain a Worker or a Blessing? Move the Tent 1 space instead']] },
      { s: 'help/map-costs', size: 'c', m: [[31, 9, 22, 86, 'Blue Banners needed'], [59, 12, 22, 84, 'Spaces moved'], [13, 55, 18, 40, 'Plus 1 Cinders, Stone or Wood']] }],
    blessing: [{ s: 'help/blessings', size: 'w', m: [[2, 18, 10, 20, 'Orange'], [2, 44, 10, 20, 'Purple'], [2, 69, 10, 20, 'Red'], [26, 0, 72, 13, 'Column bonuses. A full set of three gains the one above the left-most Marker.']] }],
    development: [{ s: 'help/pb-all', size: 'w', m: [[0, 1, 30, 47, 'Guards'], [31, 0, 20, 63, 'Farmers'], [52, 0, 20, 52, 'Traders'], [77, 0, 21, 52, 'Elders'], [0, 66, 38, 32, 'Labourers']] },
      { s: 'help/dev-farmers-both', cap: 'A Farmers Tile, front and turned over', size: 'c', m: [[1, 1, 21, 21, 'Cost to turn it over'], [23, 1, 25, 21, 'Reward for turning it over'], [66, 1, 20, 21, '2VP at the end of the game'], [56, 29, 40, 20, 'The better side: this one adds 1 Food before each Sabbath']] }],
    traders: [{ s: 'help/pb-traders', cap: 'The top of the Player Board with a Traders Tile and an Elders Tile in place', size: 'w', m: [[2, 16, 15, 70, 'Trader spaces: one Worker each'], [18, 15, 32, 70, 'What a Worker on each space gives'], [3, 85, 13, 14, 'Trader'], [52, 16, 14, 70, 'Elder spaces: one Worker each'], [68, 15, 31, 70, 'What a Worker on each space gives'], [53, 85, 13, 14, 'Elder'], [18, 0, 32, 15, 'Cost and reward for turning the tile over']] }],
    farmers: [{ s: 'help/pb-farmers', cap: 'A Farmers Tile on the Player Board', size: 'c', m: [[10, 66, 78, 15, 'What each Farmer produces'], [32, 80, 36, 17, 'Farmers stand here'], [15, 39, 72, 26, 'This tile\u2019s own ability']] },
      { s: 'help/pb-labourers', cap: 'A Labourers Tile on the Player Board', size: 'w', m: [[37, 22, 32, 62, 'Each Labourer takes 1 of these 2 options'], [80, 36, 16, 34, 'Labourers stand here']] }],
    sabbath: [{ s: 'help/sabbath', size: 'w', m: [[0, 5, 11, 92, 'Rounds 1, 2 and 3'], [12, 3, 49, 94, 'The Altar Card sits here, under the Prophets\u2019 flags'], [62, 5, 20, 92, 'Cards to tuck: 1, 2, then 1'], [82, 5, 18, 92, 'Altar Leader: 1 Worker after Rounds 1 and 2, 3VP after Round 3']] }],
    focus: [{ s: 'solo/focus-fish', size: 'c', m: [[14, 9, 72, 12, 'The Gate targeted first'], [11, 41, 15, 10, 'Black box: which way to move on, and which column of Scroll Tiles'], [3, 72, 94, 27, 'The two Trade options']] }],
    scheme: [{ s: 'solo/scheme-s1', size: 'c', m: [[14, 7, 38, 24, 'What the automa needs'], [58, 9, 28, 22, 'The action taken'], [10, 36, 82, 22, 'Second row, used if the first cannot be done'], [10, 65, 82, 22, 'Third row']] }]
  };
  function picsHtml(id) {
    var list = PICS[id];
    if (!list) return '';
    return '<div class="help-pics">' + list.map(function (p) {
      var m = p.m || [];
      return '<figure class="help-pic help-pic--' + p.size + (m.length ? ' help-pic--m' : '') + '"><span class="pic-wrap"><img src="img/' + p.s + '.webp" alt="">' +
        m.map(function (k, i) { return '<span class="mk" style="left:' + k[0] + '%;top:' + k[1] + '%;width:' + k[2] + '%;height:' + k[3] + '%"><b>' + (i + 1) + '</b></span>'; }).join('') + '</span>' +
        (p.cap || m.length ? '<figcaption>' + (p.cap ? '<span class="pic-cap">' + esc(p.cap) + '</span>' : '') +
          (m.length ? '<ol class="mk-list">' + m.map(function (k, i) { return '<li><b>' + (i + 1) + '</b><span>' + esc(k[4]) + '</span></li>'; }).join('') + '</ol>' : '') + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }

  // ---- Finding the terms in the page ---------------------------------------
  var parts = [], owner = {};
  Object.keys(TOPICS).forEach(function (id) {
    TOPICS[id].match.forEach(function (m) { parts.push({ id: id, src: m }); });
  });
  parts.sort(function (a, b) { return b.src.length - a.src.length; });
  var FIND = new RegExp('(?:^|[^A-Za-z0-9])(' + parts.map(function (p) { return p.src; }).join('|') + ')(?![A-Za-z0-9])');
  var ONE = parts.map(function (p) { return { id: p.id, re: new RegExp('^(?:' + p.src + ')$') }; });
  function topicOf(word) {
    if (owner[word]) return owner[word];
    for (var i = 0; i < ONE.length; i++) if (ONE[i].re.test(word)) return (owner[word] = ONE[i].id);
    return null;
  }
  // Text is never linked inside these: controls, headings and navigation.
  var SKIP = 'button, a, label, select, input, textarea, h1, h2, h3, .note-head, .term, .eyebrow, .topbar, .steps, .chips, .cell, .hint, .supply, [aria-hidden="true"], [data-noterm], script, style';
  var BLOCK = 'p, li, .p, .jcell, figcaption, td, div, span.t';
  var current = null;   // the topic on show: its own words are not linked inside it

  function linkText(node, seen) {
    var skipId = node.parentNode.closest('#dlg-help-body') ? current : null;
    var block = node.parentNode.closest(BLOCK) || node.parentNode;
    var done = seen.get(block);
    if (!done) { done = {}; seen.set(block, done); }
    var text = node.nodeValue, m, from = 0, out = null;
    while ((m = FIND.exec(text.slice(from)))) {
      var word = m[1], at = from + m.index + m[0].length - word.length, id = topicOf(word);
      if (id && id !== skipId && !done[id]) {
        done[id] = true;
        out = out || document.createDocumentFragment();
        var before = text.slice(out._at || 0, at);
        if (before) out.appendChild(document.createTextNode(before));
        var s = document.createElement('span');
        s.className = 'term'; s.setAttribute('role', 'button'); s.tabIndex = 0; s.dataset.term = id; s.textContent = word;
        out.appendChild(s);
        out._at = at + word.length;
      }
      from = at + word.length;
    }
    if (!out) return;
    if (out._at < text.length) out.appendChild(document.createTextNode(text.slice(out._at)));
    node.parentNode.replaceChild(out, node);
  }
  function link(root) {
    if (root.nodeType === 3) root = root.parentNode;
    if (!root || root.nodeType !== 1 || !root.isConnected || root.closest(SKIP)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.nodeValue.length > 2 && !n.parentNode.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      } });
    var nodes = [], n, seen = new WeakMap();
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) { linkText(t, seen); });
  }
  var watcher = new MutationObserver(function (list) {
    watcher.disconnect();
    list.forEach(function (rec) { Array.prototype.forEach.call(rec.addedNodes, link); });
    watch();
  });
  function watch() { watcher.observe(document.body, { childList: true, subtree: true }); }

  // ---- The pop-up, with its trail of topics ---------------------------------
  var dlg = document.getElementById('dlg-help'), body = document.getElementById('dlg-help-body');
  var trail = [];   // [{ id, y }]
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show() {
    var id = trail[trail.length - 1].id, t = TOPICS[id], h = t.solo ? SD.HELP[t.solo] : null;
    current = id;
    document.getElementById('dlg-help-title').textContent = h ? h.title : t.title;
    document.getElementById('dlg-help-back').hidden = trail.length < 2;
    body.innerHTML = (PICS[id] ? picsHtml(id) : t.icon ? '<img class="help-icon" src="img/icons/' + t.icon + '.webp" alt="">' : '') +
      (h ? h.rule.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<p class="src-line">' + esc(h.page) + '</p>'
        : t.text.map(function (x) {
          return typeof x === 'string' ? '<p>' + esc(x) + '</p>' : '<ul class="solo-list">' + x.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>';
        }).join('') + '<p class="src-line">Rulebook: ' + esc(t.from) + '</p>');
    if (!dlg.open) dlg.showModal();
    body.scrollTop = trail[trail.length - 1].y || 0;
  }
  function open(id) {
    if (!TOPICS[id]) return;
    if (dlg.open && trail.length) trail[trail.length - 1].y = body.scrollTop; else trail = [];
    trail.push({ id: id, y: 0 });
    show();
  }
  function back() { if (trail.length > 1) { trail.pop(); show(); } }

  // Before the helper's own click handling, so a term inside a card or panel only opens its topic.
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.term, [data-help-back]') : null;
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.dataset.term) open(t.dataset.term); else back();
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('term')) { e.preventDefault(); open(e.target.dataset.term); }
  });
  dlg.addEventListener('close', function () { trail = []; current = null; });

  window.EN_HELP = { open: open, topics: TOPICS };
  link(document.body);
  watch();
})();
