// Hollowmere Apiary — the catalogue. Every card, foe, relic and wayside
// happening in the drowned orchard, as plain data the engine interprets.
// Card fields the engine reads: dmg, hits, block, draw, energy, venom,
// cracked (takes +50% damage), drowsy (deals 25% less), strength, thorns,
// heal, amber, exhaust, all (hits every foe). `up` overrides fields when
// the card is upgraded at a resting hive.

export const TUNING = {
  startHp: 80,
  startAmber: 55,
  nectarPerTurn: 3,
  handSize: 5,
  mapRows: 8,
  mapCols: 4,
};

export const CARDS = {
  sting: { name: 'Sting', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: '✦', hue: 42, dmg: 6, text: 'Deal 6 damage.', up: { dmg: 9 }, upText: 'Deal 9 damage.' },
  waxwall: { name: 'Wax Wall', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: '⬡', hue: 46, block: 6, text: 'Gain 6 Block.', up: { block: 9 }, upText: 'Gain 9 Block.' },
  forager: { name: 'Forager', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: '❀', hue: 96, dmg: 4, draw: 1, text: 'Deal 4 damage. Draw 1 card.', up: { dmg: 6 }, upText: 'Deal 6 damage. Draw 1 card.' },
  smokepuff: { name: 'Smoke Puff', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: '☁', hue: 210, drowsy: 2, text: 'Apply 2 Drowsy. (Deals 25% less damage.)', up: { drowsy: 3 }, upText: 'Apply 3 Drowsy.' },
  honeycomb: { name: 'Honeycomb', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: '⬢', hue: 38, block: 4, heal: 2, text: 'Gain 4 Block. Heal 2 HP.', up: { block: 6, heal: 3 }, upText: 'Gain 6 Block. Heal 3 HP.' },
  pollenburst: { name: 'Pollen Burst', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: '✿', hue: 320, dmg: 4, all: true, text: 'Deal 4 damage to ALL foes.', up: { dmg: 6 }, upText: 'Deal 6 damage to ALL foes.' },
  doublewing: { name: 'Double Wingbeat', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: '≋', hue: 190, dmg: 3, hits: 2, text: 'Deal 3 damage twice.', up: { dmg: 4 }, upText: 'Deal 4 damage twice.' },
  propolis: { name: 'Propolis Seal', cost: 2, type: 'skill', rarity: 'common', target: 'self', art: '◆', hue: 28, block: 11, text: 'Gain 11 Block.', up: { block: 15 }, upText: 'Gain 15 Block.' },
  venomtip: { name: 'Venom Tip', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: '☠', hue: 130, dmg: 3, venom: 3, text: 'Deal 3 damage. Apply 3 Venom.', up: { venom: 5 }, upText: 'Deal 3 damage. Apply 5 Venom.' },
  waggle: { name: 'Waggle Dance', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: '∞', hue: 52, draw: 2, exhaust: true, text: 'Draw 2 cards. Exhaust.', up: { draw: 3 }, upText: 'Draw 3 cards. Exhaust.' },
  nectarsip: { name: 'Nectar Sip', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: '◐', hue: 48, energy: 1, exhaust: true, text: 'Gain 1 Nectar. Exhaust.', up: { energy: 2 }, upText: 'Gain 2 Nectar. Exhaust.' },
  crackedcomb: { name: 'Cracked Comb', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: '✕', hue: 16, cracked: 2, text: 'Apply 2 Cracked. (Takes 50% more damage.)', up: { cracked: 3 }, upText: 'Apply 3 Cracked.' },
  guardbee: { name: 'Guard Bee', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: '♞', hue: 44, dmg: 5, block: 4, text: 'Deal 5 damage. Gain 4 Block.', up: { dmg: 7, block: 6 }, upText: 'Deal 7 damage. Gain 6 Block.' },
  swarmcall: { name: 'Swarm Call', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: '✺', hue: 40, dmg: 2, hits: 4, text: 'Deal 2 damage 4 times.', up: { hits: 5 }, upText: 'Deal 2 damage 5 times.' },
  royaljelly: { name: 'Royal Jelly', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', art: '♛', hue: 50, strength: 2, text: 'Gain 2 Strength. (Attacks deal +2.)', up: { strength: 3 }, upText: 'Gain 3 Strength.' },
  thorncoat: { name: 'Thorn Coat', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: '♜', hue: 110, thorns: 3, text: 'Gain 3 Thorns. (Attackers take 3.)', up: { thorns: 5 }, upText: 'Gain 5 Thorns.' },
  deepcell: { name: 'Deep Cell', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', art: '▦', hue: 36, block: 8, draw: 2, text: 'Gain 8 Block. Draw 2 cards.', up: { block: 11 }, upText: 'Gain 11 Block. Draw 2 cards.' },
  amberlance: { name: 'Amber Lance', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: '➤', hue: 32, dmg: 14, text: 'Deal 14 damage.', up: { dmg: 19 }, upText: 'Deal 19 damage.' },
  mistveil: { name: 'Mist Veil', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: '≈', hue: 200, drowsy: 1, all: true, block: 3, text: 'Gain 3 Block. ALL foes gain 1 Drowsy.', up: { block: 6 }, upText: 'Gain 6 Block. ALL foes gain 1 Drowsy.' },
  queensguard: { name: "Queen's Guard", cost: 3, type: 'skill', rarity: 'rare', target: 'self', art: '♕', hue: 46, block: 16, strength: 1, text: 'Gain 16 Block and 1 Strength.', up: { block: 22 }, upText: 'Gain 22 Block and 1 Strength.' },
  thousandstings: { name: 'Thousand Stings', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: '✹', hue: 8, dmg: 9, all: true, venom: 2, text: 'Deal 9 damage and apply 2 Venom to ALL foes.', up: { dmg: 12 }, upText: 'Deal 12 damage and apply 2 Venom to ALL foes.' },
  goldencomb: { name: 'Golden Comb', cost: 1, type: 'skill', rarity: 'rare', target: 'self', art: '⬣', hue: 50, amber: 18, exhaust: true, text: 'Gain 18 Amber. Exhaust.', up: { amber: 28 }, upText: 'Gain 28 Amber. Exhaust.' },
  hivemind: { name: 'Hive Mind', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: '✧', hue: 270, drawPerTurn: 1, text: 'At the start of your turn, draw 1 extra card.', up: { cost: 1 }, upText: 'At the start of your turn, draw 1 extra card.' },
  lastlight: { name: 'Last Light', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: '☀', hue: 24, dmg: 10, heal: 4, text: 'Deal 10 damage. Heal 4 HP.', up: { dmg: 14, heal: 6 }, upText: 'Deal 14 damage. Heal 6 HP.' },
};

export const STARTER_DECK = [
  'sting', 'sting', 'sting', 'sting',
  'waxwall', 'waxwall', 'waxwall', 'waxwall',
  'forager', 'smokepuff',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Foes of the mere. `moves` is the intent cycle the keeper can read:
// attack / multi / defend / buff / hex (a status on you) / summon.
export const FOES = {
  mite: { name: 'Grain Mite', hp: [14, 18], kind: 'mite', hue: 28, desc: 'It eats the stores and apologises to no one.', moves: [
    { kind: 'attack', dmg: 5 }, { kind: 'attack', dmg: 6 }, { kind: 'defend', block: 5 },
  ] },
  wasp: { name: 'Paper Wasp', hp: [20, 25], kind: 'wasp', hue: 44, desc: 'A landlord with a stinger and a grudge.', moves: [
    { kind: 'attack', dmg: 7 }, { kind: 'multi', dmg: 3, hits: 2 }, { kind: 'attack', dmg: 8 },
  ] },
  beetle: { name: 'Silt Beetle', hp: [26, 32], kind: 'beetle', hue: 150, desc: 'Armoured in river mud and old coins.', moves: [
    { kind: 'defend', block: 8 }, { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 7 },
  ] },
  moth: { name: 'Dusk Moth', hp: [18, 23], kind: 'moth', hue: 275, desc: 'Its wings dust your eyes with sleep.', moves: [
    { kind: 'hex', status: 'drowsy', amount: 1 }, { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 7 },
  ] },
  ant: { name: 'Amber Ant', hp: [16, 20], kind: 'ant', hue: 18, desc: 'It has already told the others about you.', moves: [
    { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 5 }, { kind: 'attack', dmg: 6 },
  ] },
  spider: { name: 'Reed Spider', hp: [24, 29], kind: 'spider', hue: 210, desc: 'It weaves between the hives at night.', moves: [
    { kind: 'hex', status: 'venom', amount: 2 }, { kind: 'attack', dmg: 8 }, { kind: 'multi', dmg: 4, hits: 2 },
  ] },
  hornet: { name: 'Cinder Hornet', hp: [34, 40], kind: 'hornet', hue: 10, elite: true, desc: 'An elite. It burns a little as it flies.', moves: [
    { kind: 'attack', dmg: 12 }, { kind: 'multi', dmg: 5, hits: 2 }, { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 14 },
  ] },
  mantis: { name: 'Glass Mantis', hp: [38, 44], kind: 'mantis', hue: 165, elite: true, desc: 'An elite. Beautiful, patient, and entirely unfair.', moves: [
    { kind: 'attack', dmg: 10 }, { kind: 'defend', block: 12 }, { kind: 'multi', dmg: 6, hits: 2 }, { kind: 'hex', status: 'cracked', amount: 1 },
  ] },
  queen: { name: 'The Thorn Queen', hp: [88, 88], kind: 'queen', hue: 335, boss: true, desc: 'She nested in the oldest hive and crowned herself with thorns.', moves: [
    { kind: 'attack', dmg: 10 }, { kind: 'summon' }, { kind: 'multi', dmg: 4, hits: 3 },
    { kind: 'defend', block: 12 }, { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 14 },
  ] },
};

export const ENCOUNTERS = {
  early: [['mite', 'mite'], ['wasp'], ['mite', 'ant'], ['moth', 'mite']],
  mid: [['wasp', 'mite'], ['beetle'], ['spider'], ['ant', 'ant'], ['moth', 'wasp']],
  late: [['wasp', 'wasp'], ['beetle', 'moth'], ['spider', 'ant'], ['beetle', 'wasp']],
  elite: [['hornet'], ['mantis'], ['hornet', 'mite']],
  boss: [['queen']],
};

export const RELICS = {
  brasssmoker: { name: 'Brass Smoker', icon: '♨', desc: 'Start each fight with 6 Block.' },
  queenscrown: { name: "Spare Crown", icon: '♛', desc: 'Start each fight with 1 Strength.' },
  deeppocket: { name: 'Deep Pocket', icon: '◍', desc: 'Gain 25 Amber whenever you win a fight.' },
  thornbracelet: { name: 'Thorn Bracelet', icon: '❧', desc: 'Start each fight with 2 Thorns.' },
  widebrim: { name: 'Wide-Brim Veil', icon: '◎', desc: 'Draw 1 extra card on turn 1 of each fight.' },
  honeyjar: { name: 'Honey Jar', icon: '⬢', desc: 'Heal 4 HP after each fight.' },
  amberlens: { name: 'Amber Lens', icon: '◉', desc: 'Card rewards offer 4 cards instead of 3.' },
  ironcomb: { name: 'Iron Comb', icon: '▦', desc: '+10 Max HP, and heal 10 now.' },
};

export const NODE_KINDS = {
  fight: { icon: '⚔', label: 'Skirmish', hint: 'Win Amber and a card' },
  elite: { icon: '♞', label: 'Elite', hint: 'Hard fight, wins a relic' },
  rest: { icon: '⬡', label: 'Resting Hive', hint: 'Heal, or upgrade a card' },
  shop: { icon: '◍', label: 'Wayside Market', hint: 'Spend Amber' },
  event: { icon: '?', label: 'Strange Bloom', hint: 'Something is growing here' },
  boss: { icon: '♕', label: 'The Thorn Queen', hint: 'End the run, one way or the other' },
};

export const EVENTS = [
  {
    id: 'bloom', title: 'The Singing Bloom', art: '❀',
    body: 'A flower the size of a door hums in a key your bees know. Its pollen glitters like ground amber. The hum could mend you — or teach the hive a new trick.',
    choices: [
      { label: 'Breathe it in — heal 14 HP', effect: 'heal14' },
      { label: 'Shake the petals — gain 45 Amber', effect: 'amber45' },
      { label: 'Listen closely — upgrade a random card', effect: 'upgradeRandom' },
    ],
  },
  {
    id: 'ferry', title: 'The Moth Ferryman', art: '☾',
    body: 'A moth in a waistcoat poles a leaf across the mere. "One fare," it says. "A memory, a coin, or a little of your warmth. I am not particular."',
    choices: [
      { label: 'Pay 30 Amber — gain a relic', effect: 'buyRelic' },
      { label: 'Give warmth — lose 6 HP, gain a rare card', effect: 'bloodRare' },
      { label: 'Walk around — nothing happens', effect: 'nothing' },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of the First Keeper', art: '♜',
    body: 'Stone gloves, folded. A bowl of rainwater that never empties. Keepers before you left wax, words, and warnings carved into the lintel.',
    choices: [
      { label: 'Drink — heal to full, lose 20 Amber', effect: 'shrineHeal' },
      { label: 'Leave wax — remove a card from your deck', effect: 'removeCard' },
      { label: 'Read the warnings — gain 8 Max HP', effect: 'maxHp8' },
    ],
  },
  {
    id: 'cache', title: 'A Drowned Cache', art: '▦',
    body: 'Under the boardwalk: a tin box, still sealed with propolis. Something shifts inside when you tilt it. It might be treasure. It might be teeth.',
    choices: [
      { label: 'Pry it open — gain 60 Amber, take 5 damage', effect: 'cache' },
      { label: 'Shake it gently — gain a random card', effect: 'randomCard' },
      { label: 'Leave it sealed', effect: 'nothing' },
    ],
  },
];

export function cardDef(id, upgraded) {
  const base = CARDS[id];
  if (!base) return null;
  if (!upgraded) return { id, upgraded: false, ...base };
  return { id, upgraded: true, ...base, ...(base.up ?? {}), name: `${base.name}+`, text: base.upText ?? base.text };
}

export function intentText(move, foe) {
  const strength = foe?.strength ?? 0;
  switch (move.kind) {
    case 'attack': return { icon: '⚔', label: `Attack ${move.dmg + strength}`, tone: 'bad' };
    case 'multi': return { icon: '⚔', label: `Attack ${move.dmg + strength}×${move.hits}`, tone: 'bad' };
    case 'defend': return { icon: '⬡', label: `Defend ${move.block}`, tone: 'calm' };
    case 'buff': return { icon: '▲', label: `Strength +${move.strength}`, tone: 'warn' };
    case 'hex': return { icon: '✦', label: `${move.status === 'venom' ? 'Venom' : move.status === 'cracked' ? 'Cracked' : 'Drowsy'} ${move.amount} on you`, tone: 'warn' };
    case 'summon': return { icon: '✺', label: 'Summon a wasp', tone: 'warn' };
    default: return { icon: '?', label: 'Unknown', tone: 'calm' };
  }
}
