// Hollowmere Apiary — input and flow. Holds the one run state, renders it
// after every action, and translates clicks and keys into engine calls.
import { CARDS, cardDef } from './config.js';
import { dailySeed } from './random.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import {
  applyEventChoice, applyPick, buyShopCard, buyShopRelic, endTurn, enterNode,
  leaveToMap, livingFoes, newRun, playCard, restHeal, startPick, takeRewardCard,
} from './state.js';
import { isMuted, setMuted, sfx, startHum } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const ui = { seedInput: params.get('seed') ?? 'mere-7', muted: isMuted() };
let state = null;

if (params.has('shot')) {
  state = stageShot(params.get('shot'), params.get('seed') ?? 'mere-7');
}

function draw() {
  app.innerHTML = render(state, ui);
  if (state?.message) status.textContent = state.message;
}

function begin(seed) {
  state = newRun(seed || 'mere-7');
  ui.seedInput = state.seed;
  startHum();
  sfx.reward();
  draw();
}

function tryPlay(cardUid) {
  const c = state.combat;
  const inst = c.hand.find((card) => card.uid === cardUid);
  if (!inst) return;
  const def = cardDef(inst.id, inst.up);
  if (c.selectedUid === cardUid) {
    c.selectedUid = null;
    state.message = 'You lower the card. Choose another, or end the turn.';
    draw();
    return;
  }
  if (def.cost > c.energy) {
    state.message = `Not enough nectar: ${def.name} costs ${def.cost}, you have ${c.energy}.`;
    sfx.hurt();
    draw();
    return;
  }
  if (def.target === 'enemy' && livingFoes(state).length > 1) {
    c.selectedUid = cardUid;
    sfx.click();
    draw();
    return;
  }
  resolvePlay(cardUid, livingFoes(state)[0]?.uid ?? null);
}

function resolvePlay(cardUid, targetUid) {
  const before = state.screen;
  const result = playCard(state, cardUid, targetUid);
  if (!result.ok) {
    state.message = result.why;
    draw();
    return;
  }
  if (result.def.dmg) sfx.sting();
  else if (result.def.block) sfx.block();
  else if (result.def.amber) sfx.coin();
  else sfx.play();
  if (state.screen === 'reward') sfx.reward();
  if (state.screen === 'end' && before !== 'end') (state.won ? sfx.win : sfx.death)();
  draw();
}

const actions = {
  noop() {},
  daily() { begin(dailySeed()); },
  abandon() { state = null; sfx.click(); draw(); },
  'again-same'() { begin(state.seed); },
  'toggle-mute'() { ui.muted = setMuted(!ui.muted); draw(); },
  'open-deck'() { state.overlay = 'deck'; sfx.click(); draw(); },
  'open-help'() { if (state) state.overlay = 'help'; draw(); },
  'close-overlay'() { state.overlay = null; draw(); },
  'enter-node'(el) {
    if (enterNode(state, el.dataset.node)) {
      sfx.draw();
      if (state.screen === 'combat') sfx.turn();
    }
    draw();
  },
  'play-card'(el) { tryPlay(Number(el.dataset.uid)); },
  'target-foe'(el) {
    const c = state.combat;
    const foeUid = Number(el.dataset.uid);
    if (c.selectedUid) {
      resolvePlay(c.selectedUid, foeUid);
      return;
    }
    const foe = c.foes.find((f) => f.uid === foeUid);
    if (foe) state.message = `${foe.name}: ${foe.desc} Its intent pill shows its next move.`;
    sfx.click();
    draw();
  },
  'end-turn'() {
    const hpBefore = state.hp;
    endTurn(state);
    if (state.dead) sfx.death();
    else if (state.screen === 'reward') sfx.reward();
    else if (state.hp < hpBefore) sfx.hurt();
    else sfx.turn();
    draw();
  },
  'take-reward'(el) { takeRewardCard(state, el.dataset.card); sfx.coin(); draw(); },
  'skip-reward'() { takeRewardCard(state, null); sfx.click(); draw(); },
  'buy-card'(el) { if (buyShopCard(state, Number(el.dataset.index))) sfx.coin(); draw(); },
  'buy-relic'() { if (buyShopRelic(state)) sfx.reward(); draw(); },
  'shop-remove'() { startPick(state, 'remove', 'shop'); draw(); },
  'leave-shop'() { leaveToMap(state, 'The beetle waves a foreleg. Choose the next room.'); sfx.click(); draw(); },
  'rest-heal'() { restHeal(state); sfx.reward(); draw(); },
  'rest-upgrade'() { startPick(state, 'upgrade', 'map'); draw(); },
  'event-choice'(el) { applyEventChoice(state, Number(el.dataset.index)); sfx.play(); draw(); },
  'leave-event'() { leaveToMap(state, 'You walk on, a little stranger than before. Choose the next room.'); draw(); },
  'apply-pick'(el) { if (applyPick(state, Number(el.dataset.uid))) sfx.reward(); draw(); },
  'cancel-pick'() { state.pick = null; state.screen = 'shop'; draw(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

app.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form="start"]');
  if (!form) return;
  event.preventDefault();
  const seed = new FormData(form).get('seed');
  begin(String(seed ?? '').trim() || 'mere-7');
});

document.addEventListener('keydown', (event) => {
  if (!state) return;
  if (event.key === 'Escape') {
    if (state.overlay) state.overlay = null;
    else if (state.combat?.selectedUid) state.combat.selectedUid = null;
    else return;
    draw();
    return;
  }
  if (state.overlay) return;
  if (event.key.toLowerCase() === 'd') {
    state.overlay = 'deck';
    draw();
    return;
  }
  if (state.screen !== 'combat') return;
  if (event.key === 'Enter' || event.key === ' ') {
    // Space/Enter on a focused button already clicks it; only end the
    // turn when focus is not on a card or control.
    if (event.target.closest?.('button, input')) return;
    event.preventDefault();
    actions['end-turn']();
    return;
  }
  const index = Number(event.key) - 1;
  const card = state.combat.hand[index];
  if (card) tryPlay(card.uid);
});

// First gesture anywhere wakes the hive hum (browser autoplay rules).
document.addEventListener('pointerdown', () => { if (state) startHum(); }, { once: true });

void CARDS;
draw();
