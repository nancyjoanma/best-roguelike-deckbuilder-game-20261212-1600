// Hollowmere Apiary — the run engine. Pure-ish state transitions: the map,
// combat, rewards, market, resting hive and strange blooms. Rendering and
// input live elsewhere; everything here can be driven from a test script.
import { CARDS, ENCOUNTERS, EVENTS, FOES, RELICS, REWARD_POOL, STARTER_DECK, TUNING, cardDef } from './config.js';
import { makeRng } from './random.js';

let uidCounter = 1;
const uid = () => uidCounter++;

export function makeCard(id, upgraded = false) {
  return { uid: uid(), id, up: upgraded };
}

function weightedCard(rng, rareBoost = 0) {
  const roll = rng.next();
  const rarity = roll < 0.06 + rareBoost ? 'rare' : roll < 0.38 + rareBoost ? 'uncommon' : 'common';
  const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity);
  return rng.pick(pool.length ? pool : REWARD_POOL);
}

export function randomRelic(state) {
  const pool = Object.keys(RELICS).filter((id) => !state.relics.includes(id));
  return pool.length ? state.rng.pick(pool) : null;
}

function nodeKindFor(rng, row) {
  if (row === 0) return 'fight';
  if (row === TUNING.mapRows - 1) return rng.chance(0.55) ? 'rest' : 'elite';
  const roll = rng.next();
  if (row >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.36) return 'shop';
  if (roll < 0.48) return 'rest';
  return 'fight';
}

export function generateMap(rng) {
  const nodes = [];
  const rows = [];
  for (let row = 0; row < TUNING.mapRows; row += 1) {
    const count = row === 0 ? 3 : rng.int(2, 3);
    const cols = rng.sample([0, 1, 2, 3], count).sort((a, b) => a - b);
    const rowNodes = cols.map((col) => {
      const node = {
        id: `n${row}-${col}`, row, col, kind: nodeKindFor(rng, row),
        x: ((col + 0.5) / TUNING.mapCols) * 100 + rng.int(-4, 4),
        next: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
    rows.push(rowNodes);
  }
  // Guarantee one resting hive and one market somewhere in the middle rows.
  const middle = nodes.filter((n) => n.row >= 2 && n.row <= 5);
  if (!middle.some((n) => n.kind === 'rest')) rng.pick(middle).kind = 'rest';
  if (!middle.some((n) => n.kind === 'shop')) rng.pick(middle.filter((n) => n.kind !== 'rest')).kind = 'shop';
  for (let row = 0; row < rows.length - 1; row += 1) {
    for (const node of rows[row]) {
      const near = rows[row + 1].filter((n) => Math.abs(n.col - node.col) <= 1);
      const targets = near.length ? near : [rows[row + 1].reduce((a, b) => (Math.abs(b.col - node.col) < Math.abs(a.col - node.col) ? b : a))];
      node.next = rng.sample(targets, Math.min(targets.length, rng.int(1, 2))).map((n) => n.id);
    }
    // No orphan rooms: every node above keeps at least one path in.
    for (const above of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(above.id))) {
        const below = rows[row].reduce((a, b) => (Math.abs(b.col - above.col) < Math.abs(a.col - above.col) ? b : a));
        below.next.push(above.id);
      }
    }
  }
  const boss = { id: 'boss', row: TUNING.mapRows, col: 1.5, kind: 'boss', x: 50, next: [], visited: false };
  nodes.push(boss);
  for (const node of rows[rows.length - 1]) node.next = ['boss'];
  return { nodes, currentId: null };
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, screen: 'map', overlay: null,
    hp: TUNING.startHp, maxHp: TUNING.startHp, amber: TUNING.startAmber,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], floor: 0, map: generateMap(rng),
    combat: null, reward: null, shop: null, event: null, pick: null,
    message: 'The orchard gate creaks open. Choose your first room.',
    won: false, dead: false,
    stats: { fightsWon: 0, cardsPlayed: 0, damageDealt: 0, turns: 0, amberEarned: 0, foesFelled: 0 },
  };
  return state;
}

export function nodeById(state, id) {
  return state.map.nodes.find((n) => n.id === id) ?? null;
}

export function reachableIds(state) {
  if (!state.map.currentId) return state.map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  const current = nodeById(state, state.map.currentId);
  return current ? current.next : [];
}

function log(state, line) {
  if (!state.combat) return;
  state.combat.log.push(line);
  if (state.combat.log.length > 7) state.combat.log.shift();
}

function makeFoe(state, defId, row) {
  const def = FOES[defId];
  const hp = state.rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : Math.floor(row * 0.9));
  return {
    uid: uid(), defId, name: def.name, kind: def.kind, hue: def.hue, desc: def.desc,
    hp, maxHp: hp, block: 0, strength: 0, venom: 0, cracked: 0, drowsy: 0,
    moveIdx: state.rng.int(0, def.moves.length - 1), dmgBonus: Math.floor(row / 3),
    elite: Boolean(def.elite), boss: Boolean(def.boss), flash: 0,
  };
}

export function foeIntent(state, foe) {
  const def = FOES[foe.defId];
  let move = def.moves[foe.moveIdx % def.moves.length];
  if (move.kind === 'summon' && state.combat.foes.filter((f) => f.hp > 0).length >= 3) {
    move = { kind: 'attack', dmg: 13 };
  }
  if (move.kind === 'attack' || move.kind === 'multi') {
    return { ...move, dmg: move.dmg + foe.dmgBonus };
  }
  return move;
}

export function startCombat(state, kind, row) {
  const tier = kind === 'boss' ? 'boss' : kind === 'elite' ? 'elite' : row <= 1 ? 'early' : row <= 4 ? 'mid' : 'late';
  const group = state.rng.pick(ENCOUNTERS[tier]);
  const combat = {
    kind, row, turn: 1, energy: TUNING.nectarPerTurn, maxEnergy: TUNING.nectarPerTurn,
    block: 0, strength: 0, thorns: 0, drawPerTurn: 0,
    venom: 0, cracked: 0, drowsy: 0,
    foes: group.map((id) => makeFoe(state, id, row)),
    drawPile: state.rng.shuffle(state.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [], selectedUid: null, log: [], over: false,
  };
  state.combat = combat;
  state.screen = 'combat';
  if (state.relics.includes('brasssmoker')) combat.block += 6;
  if (state.relics.includes('queenscrown')) combat.strength += 1;
  if (state.relics.includes('thornbracelet')) combat.thorns += 2;
  drawCards(state, TUNING.handSize + (state.relics.includes('widebrim') ? 1 : 0));
  log(state, kind === 'boss' ? 'The Thorn Queen rises from the oldest hive.' : 'Wings in the wet grass. Read their intents, keeper.');
  state.message = 'Play cards with mouse or keys 1–9. Click a foe to aim an attack.';
}

export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i += 1) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = state.rng.shuffle(c.discard);
      c.discard = [];
      log(state, 'The discard pile is shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageFoe(state, foe, raw) {
  let dmg = Math.max(0, Math.floor(raw));
  if (foe.cracked > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  dmg -= blocked;
  foe.hp -= dmg;
  foe.flash = Date.now();
  state.stats.damageDealt += dmg;
  if (foe.hp <= 0 && !foe.counted) {
    foe.counted = true;
    state.stats.foesFelled += 1;
    log(state, `${foe.name} folds its wings and is still.`);
  }
  return dmg;
}

function damagePlayer(state, raw, sourceName) {
  const c = state.combat;
  let dmg = Math.max(0, Math.floor(raw));
  if (c.cracked > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  state.hp -= dmg;
  if (dmg > 0) log(state, `${sourceName} hits you for ${dmg}${blocked ? ` (${blocked} blocked)` : ''}.`);
  else if (blocked > 0) log(state, `Your wax holds: ${blocked} damage blocked.`);
  if (state.hp <= 0) {
    state.hp = 0;
    state.dead = true;
    state.screen = 'end';
    state.message = 'The hive goes quiet under the mere.';
  }
  return dmg;
}

function applyToFoe(state, foe, def) {
  const c = state.combat;
  if (def.venom) foe.venom += def.venom;
  if (def.cracked) foe.cracked += def.cracked;
  if (def.drowsy) foe.drowsy += def.drowsy;
  if (def.dmg) {
    const hits = def.hits ?? 1;
    for (let i = 0; i < hits && foe.hp > 0; i += 1) {
      let raw = def.dmg + c.strength;
      if (c.drowsy > 0) raw = Math.floor(raw * 0.75);
      const dealt = damageFoe(state, foe, raw);
      log(state, `${def.name} hits ${foe.name} for ${dealt}.`);
    }
  }
}

export function livingFoes(state) {
  return state.combat ? state.combat.foes.filter((f) => f.hp > 0) : [];
}

export function playCard(state, cardUid, targetUid = null) {
  const c = state.combat;
  if (!c || c.over || state.screen !== 'combat') return { ok: false, why: 'No fight is running.' };
  const idx = c.hand.findIndex((card) => card.uid === cardUid);
  if (idx < 0) return { ok: false, why: 'That card is not in your hand.' };
  const inst = c.hand[idx];
  const def = cardDef(inst.id, inst.up);
  if (def.cost > c.energy) return { ok: false, why: `Not enough nectar: ${def.name} costs ${def.cost}.` };
  let target = null;
  if (def.target === 'enemy') {
    target = livingFoes(state).find((f) => f.uid === targetUid) ?? (livingFoes(state).length === 1 ? livingFoes(state)[0] : null);
    if (!target) return { ok: false, why: 'Choose a foe to aim at.' , needsTarget: true };
  }
  c.energy -= def.cost;
  c.hand.splice(idx, 1);
  c.selectedUid = null;
  state.stats.cardsPlayed += 1;
  if (def.block) c.block += def.block;
  if (def.strength) c.strength += def.strength;
  if (def.thorns) c.thorns += def.thorns;
  if (def.drawPerTurn) c.drawPerTurn += def.drawPerTurn;
  if (def.energy) c.energy += def.energy;
  if (def.heal) state.hp = Math.min(state.maxHp, state.hp + def.heal);
  if (def.amber) { state.amber += def.amber; state.stats.amberEarned += def.amber; }
  if (def.all) {
    for (const foe of [...livingFoes(state)]) applyToFoe(state, foe, def);
    if (def.drowsy && !def.dmg) log(state, `${def.name} settles over every foe.`);
  } else if (target) {
    applyToFoe(state, target, def);
  } else {
    log(state, `You play ${def.name}.`);
  }
  if (def.draw) drawCards(state, def.draw);
  if (def.exhaust || def.type === 'power') c.exhaust.push(inst);
  else c.discard.push(inst);
  checkCombatEnd(state);
  return { ok: true, def };
}

function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over || state.dead) return false;
  if (livingFoes(state).length > 0) return false;
  c.over = true;
  state.stats.fightsWon += 1;
  if (c.kind === 'boss') {
    state.won = true;
    state.screen = 'end';
    state.message = 'The Thorn Queen bows her crowned head. The orchard is yours again.';
    return true;
  }
  let amber = c.kind === 'elite' ? state.rng.int(32, 44) : state.rng.int(16, 28);
  if (state.relics.includes('deeppocket')) amber += 25;
  state.amber += amber;
  state.stats.amberEarned += amber;
  if (state.relics.includes('honeyjar')) state.hp = Math.min(state.maxHp, state.hp + 4);
  const choices = state.relics.includes('amberlens') ? 4 : 3;
  const cards = [];
  while (cards.length < choices) {
    const id = weightedCard(state.rng, c.kind === 'elite' ? 0.08 : 0);
    if (!cards.includes(id)) cards.push(id);
  }
  state.reward = { cards, amber, relic: c.kind === 'elite' ? randomRelic(state) : null, kind: c.kind };
  state.screen = 'reward';
  state.message = c.kind === 'elite' ? 'The elite falls. Take its relic and a card.' : 'The room is quiet. Choose a card for your deck.';
  return true;
}

export function endTurn(state) {
  const c = state.combat;
  if (!c || c.over || state.screen !== 'combat') return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selectedUid = null;
  state.stats.turns += 1;
  // Foes act on the intents they showed.
  for (const foe of [...c.foes]) {
    if (foe.hp <= 0 || state.dead) continue;
    if (foe.venom > 0) {
      const tick = foe.venom;
      foe.venom -= 1;
      foe.hp -= tick;
      foe.flash = Date.now();
      log(state, `Venom bites ${foe.name} for ${tick}.`);
      if (foe.hp <= 0) {
        if (!foe.counted) { foe.counted = true; state.stats.foesFelled += 1; }
        log(state, `${foe.name} succumbs to the venom.`);
        continue;
      }
    }
    foe.block = 0;
    const move = foeIntent(state, foe);
    foe.moveIdx += 1;
    if (move.kind === 'attack' || move.kind === 'multi') {
      const hits = move.hits ?? 1;
      for (let i = 0; i < hits && !state.dead; i += 1) {
        let raw = move.dmg + foe.strength;
        if (foe.drowsy > 0) raw = Math.floor(raw * 0.75);
        damagePlayer(state, raw, foe.name);
        if (c.thorns > 0 && foe.hp > 0) {
          foe.hp -= c.thorns;
          log(state, `Thorns prick ${foe.name} for ${c.thorns}.`);
          if (foe.hp <= 0 && !foe.counted) { foe.counted = true; state.stats.foesFelled += 1; }
        }
      }
    } else if (move.kind === 'defend') {
      foe.block += move.block;
      log(state, `${foe.name} hunkers down (+${move.block} Block).`);
    } else if (move.kind === 'buff') {
      foe.strength += move.strength;
      log(state, `${foe.name} grows bolder (+${move.strength} Strength).`);
    } else if (move.kind === 'hex') {
      c[move.status] += move.amount;
      log(state, `${foe.name} hexes you: ${move.amount} ${move.status}.`);
    } else if (move.kind === 'summon') {
      const wasp = makeFoe(state, 'wasp', c.row);
      c.foes.push(wasp);
      log(state, 'The Thorn Queen calls a Paper Wasp to her side.');
    }
    if (foe.cracked > 0) foe.cracked -= 1;
    if (foe.drowsy > 0) foe.drowsy -= 1;
  }
  if (state.dead) return;
  if (checkCombatEnd(state)) return;
  // Your next turn: block fades, venom ticks, nectar refills.
  c.turn += 1;
  c.block = 0;
  if (c.venom > 0) {
    state.hp -= c.venom;
    log(state, `Venom bites you for ${c.venom}.`);
    c.venom -= 1;
    if (state.hp <= 0) {
      state.hp = 0; state.dead = true; state.screen = 'end';
      state.message = 'The venom finishes what the wings began.';
      return;
    }
  }
  if (c.cracked > 0) c.cracked -= 1;
  if (c.drowsy > 0) c.drowsy -= 1;
  c.energy = c.maxEnergy;
  drawCards(state, TUNING.handSize + c.drawPerTurn);
  state.message = `Turn ${c.turn}. The intents above each foe are what they will do next.`;
}

export function takeRewardCard(state, cardId) {
  if (!state.reward) return;
  if (cardId) state.deck.push(makeCard(cardId));
  if (state.reward.relic) gainRelic(state, state.reward.relic);
  state.reward = null;
  state.combat = null;
  state.screen = 'map';
  state.message = cardId ? `${CARDS[cardId].name} joins your deck (${state.deck.length} cards). Choose the next room.` : 'You leave the cards in the grass. Choose the next room.';
}

export function gainRelic(state, relicId) {
  if (!relicId || state.relics.includes(relicId)) return;
  state.relics.push(relicId);
  if (relicId === 'ironcomb') {
    state.maxHp += 10;
    state.hp = Math.min(state.maxHp, state.hp + 10);
  }
}

function openShop(state) {
  const price = (id) => ({ common: 45, uncommon: 70, rare: 110 }[CARDS[id].rarity] ?? 50) + state.rng.int(-6, 8);
  const cards = [];
  while (cards.length < 4) {
    const id = weightedCard(state.rng, 0.04);
    if (!cards.some((c) => c.id === id)) cards.push({ id, price: price(id), sold: false });
  }
  const relicId = randomRelic(state);
  state.shop = {
    cards,
    relic: relicId ? { id: relicId, price: 140, sold: false } : null,
    removePrice: 50, removed: false,
  };
  state.screen = 'shop';
  state.message = 'The market keeper is a beetle in a scarf. Prices are firm, the scarf is not.';
}

export function buyShopCard(state, index) {
  const item = state.shop?.cards[index];
  if (!item || item.sold || state.amber < item.price) return false;
  state.amber -= item.price;
  item.sold = true;
  state.deck.push(makeCard(item.id));
  state.message = `${CARDS[item.id].name} is yours. The beetle bows.`;
  return true;
}

export function buyShopRelic(state) {
  const item = state.shop?.relic;
  if (!item || item.sold || state.amber < item.price) return false;
  state.amber -= item.price;
  item.sold = true;
  gainRelic(state, item.id);
  state.message = `${RELICS[item.id].name} settles into your satchel.`;
  return true;
}

export function enterNode(state, nodeId) {
  if (!reachableIds(state).includes(nodeId)) return false;
  const node = nodeById(state, nodeId);
  node.visited = true;
  state.map.currentId = nodeId;
  state.floor = node.row + 1;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(state, node.kind, node.row);
  } else if (node.kind === 'shop') {
    openShop(state);
  } else if (node.kind === 'rest') {
    state.screen = 'rest';
    state.message = 'A resting hive, warm as a held hand. Heal, or teach a card a better trick.';
  } else if (node.kind === 'event') {
    state.event = { def: state.rng.pick(EVENTS), done: false, result: '' };
    state.screen = 'event';
    state.message = 'Something is growing here.';
  }
  return true;
}

export function leaveToMap(state, message) {
  state.screen = 'map';
  state.shop = null;
  state.event = null;
  state.pick = null;
  if (message) state.message = message;
}

export function restHeal(state) {
  const amount = Math.floor(state.maxHp * 0.3);
  state.hp = Math.min(state.maxHp, state.hp + amount);
  leaveToMap(state, `You sleep in the wax and wake mended (+${amount} HP). Choose the next room.`);
}

export function startPick(state, purpose, backTo) {
  state.pick = { purpose, backTo };
  state.screen = 'pick';
  state.message = purpose === 'upgrade' ? 'Choose a card to upgrade.' : 'Choose a card to remove from your deck forever.';
}

export function applyPick(state, cardUid) {
  const pick = state.pick;
  if (!pick) return false;
  const inst = state.deck.find((c) => c.uid === cardUid);
  if (!inst) return false;
  if (pick.purpose === 'upgrade') {
    if (inst.up) return false;
    inst.up = true;
    leaveToMap(state, `${CARDS[inst.id].name} is upgraded. The hive hums approval. Choose the next room.`);
    return true;
  }
  if (pick.backTo === 'shop') {
    if (state.amber < state.shop.removePrice || state.shop.removed) return false;
    state.amber -= state.shop.removePrice;
    state.shop.removed = true;
  }
  state.deck = state.deck.filter((c) => c.uid !== cardUid);
  if (pick.backTo === 'shop') {
    state.pick = null;
    state.screen = 'shop';
    state.message = `${CARDS[inst.id].name} is composted. The beetle nods solemnly.`;
  } else {
    leaveToMap(state, `${CARDS[inst.id].name} is left for the mere. Your deck is leaner now.`);
  }
  return true;
}

export function applyEventChoice(state, index) {
  const ev = state.event;
  if (!ev || ev.done) return;
  const choice = ev.def.choices[index];
  if (!choice) return;
  const done = (result) => { ev.done = true; ev.result = result; state.message = result; };
  switch (choice.effect) {
    case 'heal14':
      state.hp = Math.min(state.maxHp, state.hp + 14);
      done('The hum knits you back together (+14 HP).');
      break;
    case 'amber45':
      state.amber += 45; state.stats.amberEarned += 45;
      done('Pollen rains down as spendable amber (+45).');
      break;
    case 'upgradeRandom': {
      const pool = state.deck.filter((c) => !c.up);
      if (pool.length) {
        const card = state.rng.pick(pool);
        card.up = true;
        done(`The bloom teaches your ${CARDS[card.id].name} a better trick (upgraded).`);
      } else done('Every card already knows its best trick.');
      break;
    }
    case 'buyRelic':
      if (state.amber >= 30) {
        state.amber -= 30;
        const relic = randomRelic(state);
        if (relic) { gainRelic(state, relic); done(`The ferryman pockets the amber and hands you the ${RELICS[relic].name}.`); }
        else done('The ferryman has nothing left to sell you, and refunds the fare with a shrug.');
      } else done('You cannot pay the fare. The moth poles away, unbothered.');
      break;
    case 'bloodRare': {
      state.hp = Math.max(1, state.hp - 6);
      const rares = REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare');
      const id = state.rng.pick(rares);
      state.deck.push(makeCard(id));
      done(`Warmth given. ${CARDS[id].name} joins your deck.`);
      break;
    }
    case 'shrineHeal':
      if (state.amber >= 20) {
        state.amber -= 20;
        state.hp = state.maxHp;
        done('Rainwater, somehow, tastes of summer. You are whole.');
      } else done('The bowl stays still. It wants wax you do not have (20 Amber).');
      break;
    case 'removeCard':
      startPick(state, 'remove', 'map');
      break;
    case 'maxHp8':
      state.maxHp += 8;
      state.hp += 8;
      done('The warnings are kind, in the end (+8 Max HP).');
      break;
    case 'cache':
      state.amber += 60; state.stats.amberEarned += 60;
      state.hp = Math.max(1, state.hp - 5);
      done('Treasure — and teeth. +60 Amber, −5 HP. Worth it, probably.');
      break;
    case 'randomCard': {
      const id = weightedCard(state.rng, 0.05);
      state.deck.push(makeCard(id));
      done(`Inside: a card, dry as a kept secret. ${CARDS[id].name} joins your deck.`);
      break;
    }
    default:
      done('You leave it be. The mere keeps its own counsel.');
  }
}

export function deckSummary(state) {
  const counts = new Map();
  for (const card of state.deck) {
    const key = `${card.id}${card.up ? '+' : ''}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, count]) => {
      const up = key.endsWith('+');
      const id = up ? key.slice(0, -1) : key;
      return { id, up, count, def: cardDef(id, up) };
    })
    .sort((a, b) => a.def.cost - b.def.cost || a.def.name.localeCompare(b.def.name));
}
