// Screenshot scenes (?shot=cover|map|reward|boss&seed=N). Each one stages a
// real run through the engine — a grown deck, relics in the satchel, a map
// half-walked — so every frame is a moment a player could actually reach,
// showing the deck, the hand, the nectar counter, foe intents and the map.
import { gainRelic, makeCard, newRun, reachableIds, startCombat } from './state.js';

function grownRun(seed) {
  const state = newRun(seed);
  state.deck.push(
    makeCard('swarmcall'), makeCard('royaljelly'), makeCard('pollenburst', true),
    makeCard('deepcell'), makeCard('venomtip'), makeCard('amberlance'),
  );
  gainRelic(state, 'brasssmoker');
  gainRelic(state, 'honeyjar');
  gainRelic(state, 'amberlens');
  state.amber = 137;
  return state;
}

function setHand(state, ids) {
  const c = state.combat;
  c.hand = ids.map((entry) => {
    const [id, mark] = entry.split('+');
    return makeCard(id, mark === '');
  });
  c.drawPile = state.deck.slice(0, 7).map((card) => ({ ...card }));
  c.discard = state.deck.slice(7, 11).map((card) => ({ ...card }));
}

export function stageShot(name, seed) {
  const state = grownRun(seed);
  if (name === 'map') {
    // Walk a plausible path down the first four floors, then stop to choose.
    state.hp = 54;
    state.floor = 4;
    let current = null;
    for (let row = 0; row < 4; row += 1) {
      const options = row === 0
        ? state.map.nodes.filter((n) => n.row === 0)
        : current.next.map((id) => state.map.nodes.find((n) => n.id === id));
      current = options[Math.min(1, options.length - 1)];
      current.visited = true;
      state.map.currentId = current.id;
    }
    state.screen = 'map';
    state.message = 'Four floors down, deck grown, satchel rattling with relics. The glowing rooms are yours to choose — the Thorn Queen waits at the top.';
    return state;
  }
  if (name === 'reward') {
    state.hp = 61;
    state.floor = 5;
    state.screen = 'reward';
    state.reward = { cards: ['thousandstings', 'hivemind', 'queensguard', 'lastlight'], amber: 38, relic: 'thornbracelet', kind: 'elite' };
    state.message = 'The elite falls. Take its relic and a card.';
    return state;
  }
  if (name === 'boss') {
    state.hp = 47;
    state.floor = 9;
    startCombat(state, 'boss', 8);
    const c = state.combat;
    c.turn = 3;
    c.energy = 2;
    c.block = 9;
    c.strength = 2;
    c.thorns = 3;
    c.foes[0].hp = 68;
    c.foes[0].venom = 4;
    c.foes[0].cracked = 1;
    setHand(state, ['amberlance', 'waxwall+', 'swarmcall', 'nectarsip', 'guardbee']);
    c.log = [
      'The Thorn Queen rises from the oldest hive.',
      'Royal Jelly: you gain 2 Strength.',
      'Venom bites The Thorn Queen for 4.',
      'Your wax holds: 11 damage blocked.',
    ];
    state.message = 'Turn 3 against the Queen. Her intent says what comes next — spend your nectar well.';
    return state;
  }
  // cover: a mid-run skirmish, hand full of choices, intents on show.
  state.hp = 58;
  state.floor = 5;
  const first = reachableIds(state)[0];
  void first;
  startCombat(state, 'fight', 4);
  const c = state.combat;
  c.turn = 2;
  c.energy = 3;
  c.block = 6;
  c.strength = 1;
  if (c.foes[0]) { c.foes[0].hp = Math.max(6, c.foes[0].hp - 9); c.foes[0].venom = 3; }
  if (c.foes[1]) { c.foes[1].cracked = 2; }
  setHand(state, ['sting+', 'pollenburst+', 'royaljelly', 'waxwall', 'waggle']);
  c.log = [
    'Wings in the wet grass. Read their intents, keeper.',
    'Forager hits for 5. You draw a card.',
    'Venom bites for 3 at the start of its turn.',
  ];
  state.message = 'Play cards with mouse or keys 1–9. Click a foe to aim an attack.';
  return state;
}
