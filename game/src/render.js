// Hollowmere Apiary — rendering. Every screen is a string of HTML built
// from state; main.js swaps it into #app and listens for clicks by
// data-action. Art is inline SVG and CSS: no images, no fonts, no network.
import { CARDS, NODE_KINDS, RELICS, cardDef, intentText } from './config.js';
import { deckSummary, foeIntent, livingFoes, nodeById, reachableIds } from './state.js';

export function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function beeSvg(x, y, scale, flip = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale * flip} ${scale})" class="bee-drift">
    <ellipse cx="-4" cy="-9" rx="9" ry="5" fill="#ffffff" opacity="0.55" transform="rotate(-24)"/>
    <ellipse cx="5" cy="-9" rx="8" ry="4.5" fill="#ffffff" opacity="0.4" transform="rotate(20)"/>
    <ellipse cx="0" cy="0" rx="13" ry="9" fill="#f2b63c"/>
    <path d="M-4 -8.4 L-4 8.4 M3 -8.8 L3 8.8" stroke="#3a2a16" stroke-width="3.4"/>
    <circle cx="10" cy="-2" r="1.7" fill="#2b1d0d"/>
    <path d="M-13 0 L-19 2 L-13 4 Z" fill="#3a2a16"/>
  </g>`;
}

export function keeperSvg() {
  return `<svg viewBox="0 0 160 190" class="keeper-art" role="img" aria-label="The keeper of Hollowmere, veiled and calm">
    <ellipse cx="80" cy="178" rx="46" ry="8" fill="#000" opacity="0.28"/>
    <path d="M48 176 L56 96 Q80 84 104 96 L112 176 Q80 186 48 176Z" fill="#e8ddc0"/>
    <path d="M56 96 Q80 84 104 96 L108 140 Q80 150 52 140Z" fill="#d9c9a3"/>
    <path d="M80 92 L80 178" stroke="#b49b6b" stroke-width="3"/>
    <circle cx="80" cy="118" r="4" fill="#8a6d3b"/><circle cx="80" cy="138" r="4" fill="#8a6d3b"/>
    <path d="M52 108 Q28 128 34 152" stroke="#e8ddc0" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M108 108 Q134 122 130 146" stroke="#e8ddc0" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g><rect x="118" y="140" width="26" height="30" rx="4" fill="#9a743f"/>
    <path d="M118 150 L144 150 M118 160 L144 160" stroke="#6f5227" stroke-width="3"/>
    <path d="M124 140 Q131 128 138 140" stroke="#6f5227" stroke-width="3" fill="none"/>
    <path d="M126 132 Q131 120 128 112" stroke="#cfd8dc" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/></g>
    <ellipse cx="80" cy="62" rx="34" ry="38" fill="#f4ecd8" opacity="0.92"/>
    <ellipse cx="80" cy="62" rx="34" ry="38" fill="none" stroke="#cbb98a" stroke-width="2" opacity="0.6"/>
    <circle cx="68" cy="58" r="3.4" fill="#2b1d0d"/><circle cx="92" cy="58" r="3.4" fill="#2b1d0d"/>
    <path d="M70 76 Q80 83 90 76" stroke="#8a5a3b" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="70" r="5" fill="#e8a37c" opacity="0.55"/><circle cx="102" cy="70" r="5" fill="#e8a37c" opacity="0.55"/>
    <path d="M38 44 Q80 22 122 44 L128 34 Q80 6 32 34Z" fill="#c99b4a"/>
    <ellipse cx="80" cy="42" rx="52" ry="9" fill="#b98a3e"/>
    <path d="M44 42 Q40 84 54 104 M116 42 Q120 84 106 104" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.35"/>
    ${beeSvg(126, 58, 0.8)}${beeSvg(30, 88, 0.65, -1)}${beeSvg(112, 22, 0.55)}
  </svg>`;
}

export function foeSvg(foe) {
  const h = foe.hue;
  const body = `hsl(${h} 62% 52%)`;
  const dark = `hsl(${h} 55% 30%)`;
  const pale = `hsl(${h} 75% 78%)`;
  const wings = foe.kind === 'beetle' || foe.kind === 'ant' || foe.kind === 'mite' || foe.kind === 'spider'
    ? '' : `<ellipse cx="52" cy="34" rx="30" ry="13" fill="#fff" opacity="0.4" transform="rotate(-26 52 34)"/>
       <ellipse cx="112" cy="34" rx="30" ry="13" fill="#fff" opacity="0.32" transform="rotate(26 112 34)"/>`;
  const stripes = foe.kind === 'wasp' || foe.kind === 'hornet' || foe.kind === 'queen'
    ? `<path d="M66 44 L66 104 M84 40 L84 108 M102 44 L102 104" stroke="${dark}" stroke-width="9"/>` : '';
  const shell = foe.kind === 'beetle'
    ? `<path d="M82 38 L82 112" stroke="${dark}" stroke-width="4"/><circle cx="62" cy="66" r="6" fill="${pale}"/><circle cx="102" cy="84" r="7" fill="${pale}"/>` : '';
  const legs = foe.kind === 'spider' || foe.kind === 'ant' || foe.kind === 'mantis'
    ? `<path d="M44 84 L16 108 M48 96 L24 126 M120 84 L148 108 M116 96 L140 126 M52 70 L20 66 M112 70 L144 66" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>` : '';
  const crown = foe.kind === 'queen'
    ? `<path d="M58 30 L66 8 L78 26 L88 4 L98 26 L108 10 L110 32 Q84 40 58 30Z" fill="#f2c94c" stroke="#b98a1e" stroke-width="2"/>
       <path d="M40 118 Q82 138 124 118 L132 140 Q82 156 32 140Z" fill="hsl(335 55% 42%)"/>` : '';
  const antennae = `<path d="M70 34 Q58 14 44 12 M94 34 Q106 14 120 12" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="43" cy="12" r="5" fill="${pale}"/><circle cx="121" cy="12" r="5" fill="${pale}"/>`;
  const stinger = foe.kind === 'wasp' || foe.kind === 'hornet' || foe.kind === 'queen'
    ? `<path d="M82 112 L74 134 L90 134Z" fill="${dark}"/>` : '';
  return `<svg viewBox="0 0 164 150" class="foe-art" role="img" aria-label="${esc(foe.name)}">
    <ellipse cx="82" cy="138" rx="48" ry="8" fill="#000" opacity="0.3"/>
    ${legs}${wings}
    <ellipse cx="82" cy="76" rx="42" ry="38" fill="${body}"/>
    <ellipse cx="82" cy="88" rx="30" ry="24" fill="${pale}" opacity="0.5"/>
    ${stripes}${shell}${antennae}${crown}${stinger}
    <circle cx="66" cy="64" r="7" fill="#fff"/><circle cx="98" cy="64" r="7" fill="#fff"/>
    <circle cx="67" cy="66" r="3.6" fill="#241708"/><circle cx="97" cy="66" r="3.6" fill="#241708"/>
    <path d="M58 52 L74 58 M106 52 L90 58" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
    <path d="M72 90 Q82 84 92 90" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function cardHtml(inst, opts = {}) {
  const def = typeof inst === 'string' ? cardDef(inst, false) : cardDef(inst.id, inst.up);
  const uidAttr = typeof inst === 'string' ? '' : ` data-uid="${inst.uid}"`;
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.small) classes.push('small');
  const action = opts.action ?? 'play-card';
  const extra = opts.extra ?? '';
  const keyHint = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<button type="button" class="${classes.join(' ')}" data-action="${action}"${uidAttr} ${extra}
    style="--hue:${def.hue}" aria-label="${esc(def.name)}, costs ${def.cost} nectar. ${esc(def.text)}">
    <span class="card-cost" title="Nectar cost">${def.cost}</span>${keyHint}
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art"><span class="card-glyph">${def.art}</span></span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(def.text)}</span>
  </button>`;
}

function statusPills(entity, isPlayer = false) {
  const pills = [];
  if (entity.block > 0) pills.push(`<span class="pill block" title="Block absorbs damage">⬡ ${entity.block} Block</span>`);
  if (entity.strength > 0) pills.push(`<span class="pill buff" title="Attacks deal more">▲ ${entity.strength} Strength</span>`);
  if (entity.thorns > 0) pills.push(`<span class="pill buff" title="Attackers take damage">❧ ${entity.thorns} Thorns</span>`);
  if (entity.venom > 0) pills.push(`<span class="pill bad" title="Takes this damage each turn">☠ ${entity.venom} Venom</span>`);
  if (entity.cracked > 0) pills.push(`<span class="pill bad" title="Takes 50% more damage">✕ ${entity.cracked} Cracked</span>`);
  if (entity.drowsy > 0) pills.push(`<span class="pill bad" title="Deals 25% less damage">☁ ${entity.drowsy} Drowsy</span>`);
  if (isPlayer && entity.drawPerTurn > 0) pills.push(`<span class="pill buff">✧ +${entity.drawPerTurn} draw</span>`);
  return pills.length ? `<div class="pills">${pills.join('')}</div>` : '';
}

function hpBar(hp, maxHp, label) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar" role="img" aria-label="${esc(label)} ${hp} of ${maxHp} HP">
    <div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp} HP</span></div>`;
}

function topBar(state, ui) {
  const relics = state.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].desc)}">${RELICS[id].icon}</span>`).join('');
  return `<header class="topbar">
    <div class="brand"><span class="brand-hex">⬡</span> Hollowmere Apiary</div>
    <div class="top-stats">
      <span class="stat hp" title="Your health">♥ ${state.hp}/${state.maxHp}</span>
      <span class="stat amber" title="Amber, the orchard's coin">◍ ${state.amber}</span>
      <span class="stat" title="Floor of the mere">⌂ Floor ${Math.max(1, state.floor)}/9</span>
      <button type="button" class="stat as-button" data-action="open-deck" title="View your deck (D)">▦ Deck ${state.deck.length}</button>
      <span class="relics">${relics}</span>
    </div>
    <div class="top-actions">
      <span class="seed" title="Run seed">seed ${esc(state.seed)}</span>
      <button type="button" class="ghost" data-action="toggle-mute">${ui.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
      <button type="button" class="ghost" data-action="open-help">? Help</button>
      <button type="button" class="ghost" data-action="abandon">↺ New run</button>
    </div>
  </header>`;
}

function titleScreen(ui) {
  return `<main class="screen title-screen">
    <div class="title-bees" aria-hidden="true">${Array.from({ length: 14 }, (_, i) =>
      `<span class="float-bee" style="--i:${i}">🐝</span>`).join('')}</div>
    <p class="eyebrow">A beekeeper's roguelike deckbuilder</p>
    <h1>Hollowmere<br><span>Apiary</span></h1>
    <p class="lede">The orchard drowned, the wasps moved in, and the Thorn Queen crowned herself
    in your oldest hive. Build a deck of bees, spend your <strong>nectar</strong>, read every
    foe's <strong>intent</strong>, and climb the branching map of rooms to take it back.</p>
    <div class="title-cards" aria-hidden="true">
      ${['swarmcall', 'royaljelly', 'thousandstings'].map((id) => cardHtml(id, { action: 'noop', small: true })).join('')}
    </div>
    <form class="seed-form" data-form="start">
      <label>Run seed <input name="seed" value="${esc(ui.seedInput)}" maxlength="24" autocomplete="off"
        aria-label="Run seed"></label>
      <button type="submit" class="primary big">▶ Begin the climb</button>
      <button type="button" class="secondary big" data-action="daily">☀ Daily mere</button>
    </form>
    <div class="howto">
      <div><strong>⬡ The map</strong><span>Pick a room each floor: skirmishes, elites, resting hives, markets and strange blooms — then the Queen.</span></div>
      <div><strong>◐ Nectar</strong><span>You get 3 nectar a turn. Cards cost 0–3. Unspent nectar does not keep.</span></div>
      <div><strong>⚔ Intents</strong><span>The pill above each foe is exactly what it will do. Block the big hits, race the rest.</span></div>
      <div><strong>▦ Your deck</strong><span>Win a card after every fight, upgrade or thin the deck at hives, and grow strange relics.</span></div>
    </div>
    <p class="keys">Mouse, or keys <kbd>1</kbd>–<kbd>9</kbd> to pick a card, click a foe to aim,
    <kbd>Enter</kbd> to end turn, <kbd>D</kbd> for deck, <kbd>Esc</kbd> to cancel.</p>
  </main>`;
}

function mapScreen(state) {
  const reachable = new Set(reachableIds(state));
  const yFor = (row) => 94 - row * 10.6;
  const pos = (node) => ({ x: node.x, y: yFor(node.row) });
  const lines = [];
  for (const node of state.map.nodes) {
    for (const nextId of node.next) {
      const next = nodeById(state, nextId);
      const a = pos(node); const b = pos(next);
      const live = reachable.has(nextId) && state.map.currentId === node.id;
      const walked = node.visited && next.visited;
      lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line${live ? ' live' : ''}${walked ? ' walked' : ''}"/>`);
    }
  }
  const nodes = state.map.nodes.map((node) => {
    const kind = NODE_KINDS[node.kind];
    const isReachable = reachable.has(node.id);
    const isCurrent = state.map.currentId === node.id;
    const p = pos(node);
    return `<button type="button" class="map-node kind-${node.kind}${isReachable ? ' reachable' : ''}${node.visited ? ' visited' : ''}${isCurrent ? ' current' : ''}"
      style="left:${p.x}%;top:${p.y}%" data-action="enter-node" data-node="${node.id}" ${isReachable ? '' : 'disabled'}
      title="${kind.label} — ${kind.hint}" aria-label="${kind.label}, floor ${node.row + 1}${isReachable ? ', reachable' : ''}">
      <span class="node-icon">${kind.icon}</span><span class="node-label">${kind.label}</span>
    </button>`;
  }).join('');
  const legend = Object.entries(NODE_KINDS).map(([id, kind]) =>
    `<span class="legend-item kind-${id}"><b>${kind.icon}</b> ${kind.label}<small>${kind.hint}</small></span>`).join('');
  return `<main class="screen map-screen">
    <div class="panel map-panel">
      <h2>The mere, room by room</h2>
      <p class="message">${esc(state.message)}</p>
      <div class="map-board">
        <svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>
        ${nodes}
        <div class="map-keeper" style="left:${state.map.currentId ? pos(nodeById(state, state.map.currentId)).x : 50}%;top:${state.map.currentId ? pos(nodeById(state, state.map.currentId)).y : 99}%" aria-hidden="true">🐝</div>
      </div>
      <div class="legend">${legend}</div>
    </div>
    <aside class="panel side-panel">
      <h3>Your satchel</h3>
      ${hpBar(state.hp, state.maxHp, 'Your health')}
      <p><strong>◍ ${state.amber} Amber</strong> · <strong>▦ ${state.deck.length} cards</strong></p>
      <h4>Relics</h4>
      ${state.relics.length ? `<ul class="relic-list">${state.relics.map((id) =>
        `<li><span>${RELICS[id].icon}</span><div><strong>${esc(RELICS[id].name)}</strong><small>${esc(RELICS[id].desc)}</small></div></li>`).join('')}</ul>`
        : '<p class="muted">None yet. Elites guard them.</p>'}
      <h4>Deck at a glance</h4>
      <ul class="mini-deck">${deckSummary(state).slice(0, 9).map(({ def, count }) =>
        `<li><span class="mini-cost">${def.cost}</span> ${esc(def.name)} <small>×${count}</small></li>`).join('')}</ul>
      <button type="button" class="secondary" data-action="open-deck">View whole deck (D)</button>
      <p class="muted">Glowing rooms are reachable. The run ends at the Thorn Queen, one way or the other.</p>
    </aside>
  </main>`;
}

function combatScreen(state) {
  const c = state.combat;
  const selected = c.hand.find((card) => card.uid === c.selectedUid);
  const selectedDef = selected ? cardDef(selected.id, selected.up) : null;
  const aiming = selectedDef?.target === 'enemy';
  const foes = c.foes.map((foe) => {
    if (foe.hp <= 0) {
      return `<div class="foe dead" aria-hidden="true"><div class="foe-ghost">✿</div><p>${esc(foe.name)}<br><small>felled</small></p></div>`;
    }
    const intent = intentText(foeIntent(state, foe), foe);
    const fresh = Date.now() - foe.flash < 450;
    return `<button type="button" class="foe${aiming ? ' targetable' : ''}${fresh ? ' flash' : ''}${foe.elite ? ' elite' : ''}${foe.boss ? ' boss' : ''}"
      data-action="target-foe" data-uid="${foe.uid}" title="${esc(foe.desc)}"
      aria-label="${esc(foe.name)}, ${foe.hp} of ${foe.maxHp} HP, intends to ${esc(intent.label)}">
      <span class="intent tone-${intent.tone}" title="Intent: what it will do on its turn">${intent.icon} ${esc(intent.label)}</span>
      ${foeSvg(foe)}
      <span class="foe-name">${esc(foe.name)}${foe.elite ? ' <em>elite</em>' : ''}${foe.boss ? ' <em>boss</em>' : ''}</span>
      ${hpBar(foe.hp, foe.maxHp, foe.name)}
      ${statusPills(foe)}
    </button>`;
  }).join('');
  const nectar = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="nectar${i < c.energy ? ' full' : ''}" title="Nectar">${i < c.energy ? '◐' : '○'}</span>`).join('');
  const hand = c.hand.map((inst, i) => {
    const def = cardDef(inst.id, inst.up);
    return cardHtml(inst, {
      selected: inst.uid === c.selectedUid,
      unaffordable: def.cost > c.energy,
      keyHint: i < 9 ? String(i + 1) : '',
    });
  }).join('');
  return `<main class="screen combat-screen">
    <section class="arena">
      <div class="combatant keeper-side">
        <span class="intent tone-calm">⬡ You · turn ${c.turn}</span>
        ${keeperSvg()}
        <span class="foe-name">The Keeper</span>
        ${hpBar(state.hp, state.maxHp, 'Your health')}
        ${statusPills(c, true)}
      </div>
      <div class="versus" aria-hidden="true">⚔</div>
      <div class="foes">${foes}</div>
    </section>
    <p class="message combat-message">${esc(state.message)}${aiming ? ` <strong>Aiming ${esc(selectedDef.name)} — click a foe (Esc to cancel).</strong>` : ''}</p>
    <section class="hand-zone">
      <div class="pile draw-pile" title="Draw pile: cards still to draw">
        <span class="pile-count">${c.drawPile.length}</span><small>Draw<br>deck</small></div>
      <div class="energy" title="Nectar: spend it on cards, it refills each turn">
        <div class="nectar-row">${nectar}</div>
        <strong>${c.energy} / ${c.maxEnergy} Nectar</strong>
      </div>
      <div class="hand" role="group" aria-label="Your hand of cards">${hand || '<p class="muted hand-empty">Your hand is empty. End the turn and draw fresh.</p>'}</div>
      <div class="turn-controls">
        <button type="button" class="primary big" data-action="end-turn">End turn ⏎</button>
        <div class="pile-row">
          <div class="pile" title="Discard pile"><span class="pile-count">${c.discard.length}</span><small>Discard</small></div>
          <div class="pile" title="Exhausted: gone for this fight"><span class="pile-count">${c.exhaust.length}</span><small>Exhaust</small></div>
        </div>
      </div>
    </section>
    <aside class="combat-log" aria-label="Fight log">
      <h4>Fight log</h4>
      <ul>${c.log.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
    </aside>
  </main>`;
}

function rewardScreen(state) {
  const r = state.reward;
  return `<main class="screen center-screen">
    <div class="panel wide">
      <p class="eyebrow">${r.kind === 'elite' ? 'Elite felled' : 'Room cleared'}</p>
      <h2>The spoils of the room</h2>
      <p class="message">${esc(state.message)}</p>
      <p class="spoils">◍ <strong>+${r.amber} Amber</strong> gathered${r.relic ? ` · relic claimed: <strong>${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</strong> — ${esc(RELICS[r.relic].desc)}` : ''}</p>
      <h3>Add one card to your deck (${state.deck.length} cards now)</h3>
      <div class="card-row">${r.cards.map((id) => cardHtml(id, { action: 'take-reward', extra: `data-card="${id}"` })).join('')}</div>
      <button type="button" class="secondary" data-action="skip-reward">Skip — keep the deck lean</button>
    </div>
  </main>`;
}

function shopScreen(state) {
  const s = state.shop;
  return `<main class="screen center-screen">
    <div class="panel wide">
      <p class="eyebrow">Wayside market</p>
      <h2>The beetle in the scarf</h2>
      <p class="message">${esc(state.message)} You carry <strong>◍ ${state.amber} Amber</strong>.</p>
      <div class="card-row shop-row">${s.cards.map((item, i) => `
        <div class="shop-item${item.sold ? ' sold' : ''}">
          ${cardHtml(item.id, { action: 'noop' })}
          <button type="button" class="primary" data-action="buy-card" data-index="${i}" ${item.sold || state.amber < item.price ? 'disabled' : ''}>
            ${item.sold ? 'Sold' : `Buy · ◍ ${item.price}`}</button>
        </div>`).join('')}
      </div>
      <div class="shop-extras">
        ${s.relic ? `<div class="shop-extra"><span class="big-icon">${RELICS[s.relic.id].icon}</span>
          <div><strong>${esc(RELICS[s.relic.id].name)}</strong><small>${esc(RELICS[s.relic.id].desc)}</small></div>
          <button type="button" class="primary" data-action="buy-relic" ${s.relic.sold || state.amber < s.relic.price ? 'disabled' : ''}>
          ${s.relic.sold ? 'Sold' : `Buy · ◍ ${s.relic.price}`}</button></div>` : ''}
        <div class="shop-extra"><span class="big-icon">✕</span>
          <div><strong>Compost a card</strong><small>Remove one card from your deck forever.</small></div>
          <button type="button" class="primary" data-action="shop-remove" ${s.removed || state.amber < s.removePrice ? 'disabled' : ''}>
          ${s.removed ? 'Done' : `Remove · ◍ ${s.removePrice}`}</button></div>
      </div>
      <button type="button" class="secondary big" data-action="leave-shop">Leave the market →</button>
    </div>
  </main>`;
}

function restScreen(state) {
  const heal = Math.floor(state.maxHp * 0.3);
  return `<main class="screen center-screen">
    <div class="panel wide rest-panel">
      <p class="eyebrow">Resting hive</p>
      <h2>Warm wax, low hum</h2>
      <p class="message">${esc(state.message)}</p>
      ${hpBar(state.hp, state.maxHp, 'Your health')}
      <div class="choice-row">
        <button type="button" class="choice" data-action="rest-heal">
          <span class="big-icon">♥</span><strong>Sleep in the wax</strong>
          <small>Heal ${heal} HP (30% of max). Currently ${state.hp}/${state.maxHp}.</small></button>
        <button type="button" class="choice" data-action="rest-upgrade">
          <span class="big-icon">⬆</span><strong>Teach a better trick</strong>
          <small>Upgrade one card in your deck (${state.deck.length} cards) for the rest of the run.</small></button>
      </div>
    </div>
  </main>`;
}

function eventScreen(state) {
  const ev = state.event;
  return `<main class="screen center-screen">
    <div class="panel wide event-panel">
      <p class="eyebrow">Strange bloom</p>
      <div class="event-art" aria-hidden="true">${ev.def.art}</div>
      <h2>${esc(ev.def.title)}</h2>
      <p class="event-body">${esc(ev.def.body)}</p>
      ${ev.done ? `<p class="message result">${esc(ev.result)}</p>
        <button type="button" class="primary big" data-action="leave-event">Walk on →</button>`
        : `<div class="event-choices">${ev.def.choices.map((choice, i) =>
          `<button type="button" class="choice wide-choice" data-action="event-choice" data-index="${i}">${esc(choice.label)}</button>`).join('')}</div>`}
    </div>
  </main>`;
}

function pickScreen(state) {
  const purpose = state.pick.purpose;
  const cards = state.deck
    .filter((card) => purpose !== 'upgrade' || !card.up)
    .map((card) => cardHtml(card, { action: 'apply-pick', small: true }))
    .join('');
  return `<main class="screen center-screen">
    <div class="panel wide">
      <p class="eyebrow">${purpose === 'upgrade' ? 'Upgrade a card' : 'Remove a card'}</p>
      <h2>${purpose === 'upgrade' ? 'Which card learns a better trick?' : 'Which card feeds the mere?'}</h2>
      <p class="message">${esc(state.message)}</p>
      <div class="card-grid">${cards || '<p class="muted">Nothing here can change.</p>'}</div>
      ${state.pick.backTo === 'shop' ? '<button type="button" class="secondary" data-action="cancel-pick">Back to the market</button>' : ''}
    </div>
  </main>`;
}

function endScreen(state) {
  const s = state.stats;
  return `<main class="screen center-screen end-screen">
    <div class="panel wide">
      <p class="eyebrow">${state.won ? 'The orchard is yours' : 'The run ends'}</p>
      <div class="event-art" aria-hidden="true">${state.won ? '♕' : '✿'}</div>
      <h2>${state.won ? 'The Thorn Queen bows' : 'The hive goes quiet'}</h2>
      <p class="message">${esc(state.message)}</p>
      <div class="end-stats">
        <div><strong>${state.floor}</strong><small>floor reached</small></div>
        <div><strong>${s.fightsWon}</strong><small>fights won</small></div>
        <div><strong>${s.foesFelled}</strong><small>foes felled</small></div>
        <div><strong>${s.cardsPlayed}</strong><small>cards played</small></div>
        <div><strong>${s.damageDealt}</strong><small>damage dealt</small></div>
        <div><strong>${state.deck.length}</strong><small>cards in deck</small></div>
        <div><strong>${state.relics.length}</strong><small>relics held</small></div>
        <div><strong>${esc(state.seed)}</strong><small>run seed</small></div>
      </div>
      <h3>The deck you built</h3>
      <ul class="mini-deck end-deck">${deckSummary(state).map(({ def, count }) =>
        `<li><span class="mini-cost">${def.cost}</span> ${esc(def.name)} <small>×${count}</small></li>`).join('')}</ul>
      <div class="choice-row">
        <button type="button" class="primary big" data-action="again-same">↺ Same seed again</button>
        <button type="button" class="secondary big" data-action="abandon">New seed…</button>
      </div>
    </div>
  </main>`;
}

function deckOverlay(state) {
  return `<div class="overlay" role="dialog" aria-label="Your deck">
    <div class="panel overlay-panel">
      <div class="overlay-head"><h2>Your deck · ${state.deck.length} cards</h2>
      <button type="button" class="ghost" data-action="close-overlay">✕ Close (Esc)</button></div>
      <p class="muted">Drawn five at a time, shuffled when the draw pile runs out. Upgraded cards carry a +.</p>
      <div class="card-grid">${deckSummary(state).map(({ id, up, count }) =>
        `<div class="deck-cell">${cardHtml({ uid: 0, id, up }, { action: 'noop', small: true })}<span class="count-badge">×${count}</span></div>`).join('')}
      </div>
    </div>
  </div>`;
}

function helpOverlay() {
  return `<div class="overlay" role="dialog" aria-label="How to play">
    <div class="panel overlay-panel help-panel">
      <div class="overlay-head"><h2>How to keep bees, briefly</h2>
      <button type="button" class="ghost" data-action="close-overlay">✕ Close (Esc)</button></div>
      <ul class="help-list">
        <li><strong>Goal.</strong> Climb 8 floors of rooms and defeat the Thorn Queen. If your HP reaches 0, the run ends.</li>
        <li><strong>Nectar.</strong> 3 per turn, shown as ◐ orbs. Cards cost 0–3 nectar; leftovers vanish at end of turn.</li>
        <li><strong>Hand &amp; deck.</strong> Draw 5 cards a turn. Played cards go to the discard; powers and Exhaust cards leave the fight. An empty draw pile reshuffles the discard.</li>
        <li><strong>Intents.</strong> The pill above a foe is its next move: ⚔ attack, ⬡ defend, ▲ grow stronger, ✦ hex you, ✺ summon help.</li>
        <li><strong>Block.</strong> ⬡ Block absorbs damage, then fades at the start of your next turn. Foe block fades when it acts.</li>
        <li><strong>Statuses.</strong> ☠ Venom ticks each turn. ✕ Cracked takes 50% more damage. ☁ Drowsy deals 25% less. ▲ Strength adds to every hit. ❧ Thorns prick attackers.</li>
        <li><strong>Rooms.</strong> ⚔ skirmish (card + amber), ♞ elite (relic too), ⬡ resting hive (heal or upgrade), ◍ market, ? strange bloom, ♕ the Queen.</li>
        <li><strong>Keys.</strong> 1–9 pick a card, click a foe to aim, Enter ends the turn, D opens the deck, Esc cancels.</li>
      </ul>
    </div>
  </div>`;
}

export function render(state, ui) {
  if (!state) return titleScreen(ui);
  let screen = '';
  switch (state.screen) {
    case 'map': screen = mapScreen(state); break;
    case 'combat': screen = combatScreen(state); break;
    case 'reward': screen = rewardScreen(state); break;
    case 'shop': screen = shopScreen(state); break;
    case 'rest': screen = restScreen(state); break;
    case 'event': screen = eventScreen(state); break;
    case 'pick': screen = pickScreen(state); break;
    case 'end': screen = endScreen(state); break;
    default: screen = mapScreen(state);
  }
  const overlay = state.overlay === 'deck' ? deckOverlay(state)
    : state.overlay === 'help' ? helpOverlay() : '';
  void livingFoes; void CARDS;
  return `${topBar(state, ui)}${screen}${overlay}`;
}
