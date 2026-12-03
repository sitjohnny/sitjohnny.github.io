const TYPE_COLORS = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  electric: '#F8D030',
  grass: '#78C850',
  ice: '#98D8D8',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  psychic: '#F85888',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  dragon: '#7038F8',
  dark: '#705848',
  steel: '#B8B8D0',
  fairy: '#EE99AC',
};

/*
 * CAUGHT is the player's collection for this prototype. The team builder is
 * data-driven, so a real save can hand it any number of caught Pokémon.
 */
const CAUGHT = [
  {
    id: 12,
    name: 'Butterfree',
    types: ['bug'],
    sprite: './assets/butterfree.png',
    arenaSprite: './assets/butterfree-arena.png',
    damage: 1,
    stamp: 'SOLID HIT!',
    label: 'A solid hit!',
    note: 'Bug is resisted by Poison, so this is only a solid hit.',
    match: 'Solid hit',
  },
  {
    id: 16,
    name: 'Pidgey',
    types: ['normal'],
    sprite: './assets/pidgey.png',
    arenaSprite: './assets/pidgey-arena.png',
    flip: true,
    damage: 1,
    stamp: 'SOLID HIT!',
    label: 'A solid hit!',
    note: 'Normal damage is a solid hit.',
    match: 'Solid hit',
  },
  {
    id: 4,
    name: 'Charmander',
    types: ['fire'],
    sprite: './assets/charmander.png',
    arenaSprite: './assets/charmander-arena.png',
    flip: true,
    damage: 2,
    stamp: 'SUPER EFFECTIVE!',
    label: 'Super effective!',
    note: 'Fire is super effective against Grass.',
    match: 'Super effective',
  },
  {
    id: 21,
    name: 'Spearow',
    types: ['flying'],
    sprite: './assets/spearow.png',
    arenaSprite: './assets/spearow-arena.png',
    flip: true,
    damage: 2,
    stamp: 'SUPER EFFECTIVE!',
    label: 'Super effective!',
    note: 'Flying is super effective against Grass.',
    match: 'Super effective',
  },
  {
    id: 10,
    name: 'Caterpie',
    types: ['bug'],
    sprite: './assets/caterpie.png',
    arenaSprite: './assets/caterpie-arena.png',
    flip: true,
    damage: 1,
    stamp: 'SOLID HIT!',
    label: 'A solid hit!',
    note: 'Bug is resisted by Poison, so this is only a solid hit.',
    match: 'Solid hit',
  },
  {
    id: 19,
    name: 'Rattata',
    types: ['normal'],
    sprite: './assets/rattata.png',
    arenaSprite: './assets/rattata-arena.png',
    flip: true,
    damage: 1,
    stamp: 'SOLID HIT!',
    label: 'A solid hit!',
    note: 'Normal damage is a solid hit.',
    match: 'Solid hit',
  },
  {
    id: 43,
    name: 'Oddish',
    types: ['grass'],
    sprite: './assets/oddish.png',
    arenaSprite: './assets/oddish-arena.png',
    flip: true,
    damage: 1,
    stamp: 'GLANCING HIT!',
    label: 'A glancing hit!',
    note: 'Grass is resisted by Fern’s Grass/Poison team, so this only chips a heart.',
    match: 'Resisted',
  },
  {
    id: 60,
    name: 'Poliwag',
    types: ['water'],
    sprite: './assets/poliwag.png',
    arenaSprite: './assets/poliwag-arena.png',
    flip: true,
    damage: 1,
    stamp: 'GLANCING HIT!',
    label: 'A glancing hit!',
    note: 'Water is resisted by Grass, so this only chips a heart.',
    match: 'Resisted',
  },
];

const DEFAULT_TEAM = [0, 1, 2];

const WARDEN = {
  name: 'Fern',
  title: 'Keeper of the Green Trail',
  sprite: './assets/warden-fern.png',
};

const WARDEN_TEAM = [
  {
    name: 'Bulbasaur',
    types: ['grass', 'poison'],
    arenaSprite: './assets/bulbasaur-arena.png',
    maxHearts: 1,
    role: 'LEAD',
  },
  {
    name: 'Ivysaur',
    types: ['grass', 'poison'],
    arenaSprite: './assets/ivysaur-arena.png',
    maxHearts: 2,
    role: 'MID',
  },
  {
    name: 'Venusaur',
    types: ['grass', 'poison'],
    arenaSprite: './assets/venusaur-arena.png',
    maxHearts: 3,
    role: 'ACE',
  },
];

const QUESTIONS = [
  {
    subject: 'Math',
    prompt: '7 × 6 = ?',
    type: 'number',
    correct: '42',
    explain: '7 groups of 6 make 42.',
  },
  {
    subject: 'Science',
    prompt: 'Which part of a plant takes in water?',
    type: 'choice',
    choices: ['Roots', 'Leaves', 'Flowers'],
    correct: 'Roots',
    explain: 'Roots take in water from the soil.',
  },
  {
    subject: 'World',
    prompt: 'Which ocean lies between Africa and Australia?',
    type: 'choice',
    choices: ['Indian Ocean', 'Atlantic Ocean', 'Arctic Ocean'],
    correct: 'Indian Ocean',
    explain: 'The Indian Ocean lies between Africa, Asia, and Australia.',
  },
  {
    subject: 'Math',
    prompt: '8 × 4 = ?',
    type: 'number',
    correct: '32',
    explain: '8 groups of 4 make 32.',
  },
  {
    subject: 'Science',
    prompt: 'Which planet is closest to the Sun?',
    type: 'choice',
    choices: ['Mercury', 'Earth', 'Mars'],
    correct: 'Mercury',
    explain: 'Mercury is the closest planet to the Sun.',
  },
  {
    subject: 'World',
    prompt: 'Which tool tells you direction?',
    type: 'choice',
    choices: ['Compass', 'Ruler', 'Scale'],
    correct: 'Compass',
    explain: 'A compass points north.',
  },
];

const SAVE_KEY = 'forest-duel-progress';

function loadCleared() {
  try {
    return Boolean(JSON.parse(localStorage.getItem(SAVE_KEY))?.cleared);
  } catch {
    return false;
  }
}

const STATE = {
  view: 'intro',
  round: 1,
  wardenIndex: 0,
  qIndex: 0,
  wardenHearts: WARDEN_TEAM[0].maxHearts,
  playerHearts: 3,
  team: [...DEFAULT_TEAM],
  selected: 0,
  swapping: false,
  wardenSwapping: false,
  answer: '',
  feedback: null,
  result: null,
  lastHit: null,
  lastDamage: 0,
  cleared: loadCleared(),
};

const stage = document.getElementById('stage');

const HEART_SVG =
  '<svg viewBox="0 0 7 6" aria-hidden="true"><path class="heart-fill" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>';
const LOCK_SVG =
  '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 5V3.5a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="3" y="5" width="6" height="5" rx="0.8" fill="currentColor"/></svg>';
const ARROW_SVG =
  '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h7M6.5 3.5 9 6l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
  });
}

function cap(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function typeInk(hex) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55 ? 'var(--ink)' : '#fff';
}

function typeBadge(type) {
  const color = TYPE_COLORS[type] ?? '#787878';
  return `<span class="type-badge" style="--type:${color};color:${typeInk(color)}">${cap(type)}</span>`;
}

function hearts(count, label, side, hit = false, total = 3) {
  const totalHearts = Math.max(1, total);
  const filled = Math.min(count, totalHearts);
  const cls = ['hearts', side, hit ? 'is-hit' : ''].filter(Boolean).join(' ');
  const noun = totalHearts === 1 ? 'heart' : 'hearts';
  return `<span class="${cls}" role="img" aria-label="${esc(label)}: ${filled} of ${totalHearts} ${noun}">${Array.from(
    { length: totalHearts },
    (_, i) => `<span class="heart ${i < filled ? 'is-full' : ''}" aria-hidden="true">${HEART_SVG}</span>`,
  ).join('')}</span>`;
}

function activeTeam() {
  return STATE.team.map((index) => CAUGHT[index]).filter(Boolean);
}

function activeMember() {
  return CAUGHT[STATE.team[STATE.selected]] ?? CAUGHT[0];
}

function activeWarden() {
  return WARDEN_TEAM[STATE.wardenIndex] ?? WARDEN_TEAM[WARDEN_TEAM.length - 1];
}

function currentQuestion() {
  return QUESTIONS[STATE.qIndex % QUESTIONS.length];
}

function roundLabel() {
  return `WARDEN ${STATE.round} OF ${WARDEN_TEAM.length}`;
}

function questionSubject() {
  return currentQuestion().subject.toUpperCase();
}

function nextLabel() {
  if (!STATE.feedback) return '';
  if (STATE.playerHearts <= 0) return 'See result';
  if (STATE.wardenHearts <= 0) {
    if (STATE.wardenIndex >= WARDEN_TEAM.length - 1) return 'See result';
    return `Face ${WARDEN_TEAM[STATE.wardenIndex + 1].name}`;
  }
  return 'Next question';
}

function phone(content) {
  return `<div class="phone"><div class="phone-bg" aria-hidden="true"></div>${content}</div>`;
}

/* ---------- shared intro / result shell ---------- */

function shellTeamCard(member, rosterIndex) {
  return `<button
    class="shell-member"
    type="button"
    data-action="toggle-member"
    data-index="${rosterIndex}"
    aria-label="Remove ${esc(member.name)} from your team"
  >
    <span class="shell-member-x" aria-hidden="true">×</span>
    <img src="${member.arenaSprite}" alt="" width="42" height="42" />
    <strong>${member.name}</strong>
    ${typeBadge(member.types[0])}
    <span class="shell-match">${member.match}</span>
  </button>`;
}

function shellEmptySlot(slot) {
  return `<div class="shell-member is-empty" aria-label="Team slot ${slot + 1}, open">
    <span class="shell-slot-plus" aria-hidden="true">+</span>
    <strong>Open slot</strong>
    <span class="shell-match">Pick a fighter</span>
  </div>`;
}

function shellWardenCard(member) {
  return `<div class="shell-ace" role="listitem" aria-label="${esc(member.name)}, ${member.maxHearts} of ${member.maxHearts} ${member.maxHearts === 1 ? 'heart' : 'hearts'}">
    <span class="shell-ace-role">${member.role}</span>
    <img src="${member.arenaSprite}" alt="" width="34" height="34" />
    <strong>${member.name}</strong>
    ${hearts(member.maxHearts, member.name, 'warden', false, member.maxHearts)}
  </div>`;
}

function shellIntro() {
  const team = activeTeam();
  const teamReady = team.length === 3;
  const cleared = STATE.cleared;
  return `<section class="shell" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="shell-card">
      <div class="shell-top">
        <span class="shell-kicker">GREEN TRAIL · FIELD NOTE 03</span>
        <span class="shell-rule">3 POKÉMON</span>
      </div>

      <div class="shell-warden">
        <div class="shell-art is-warden">
          <img src="${WARDEN.sprite}" alt="Warden Fern" />
        </div>
        <div>
          <p class="shell-label">WARDEN</p>
          <h1 id="duel-title">${WARDEN.name}</h1>
          <p class="shell-sub">${WARDEN.title}</p>
        </div>
      </div>

      <blockquote class="shell-quote">“This trail is older than the trees. Show me you can read it.”</blockquote>

      <div class="shell-rules">
        <div><strong>3</strong><span>Warden Pokémon</span></div>
        <div><strong>3</strong><span>your hearts</span></div>
        <div><strong>2×</strong><span>super effective</span></div>
      </div>

      <div class="shell-trail" role="group" aria-label="Trail progress">
        <div class="shell-trail-stop ${cleared ? 'is-earned' : 'is-locked'}">
          <span class="shell-trail-emblem" aria-hidden="true">
            <img src="./assets/green-trail-badge.png" alt="" width="26" height="26" />
          </span>
          <div class="shell-trail-copy">
            <span>GREEN TRAIL</span>
            <strong>${cleared ? 'Badge earned' : 'Badge unclaimed'}</strong>
          </div>
        </div>
        <div class="shell-trail-stop ${cleared ? 'is-open' : 'is-locked'}">
          <span class="shell-trail-pin" aria-hidden="true">${cleared ? ARROW_SVG : LOCK_SVG}</span>
          <div class="shell-trail-copy">
            <span>LAKE TRAIL</span>
            <strong>${cleared ? 'Open' : 'Locked'}</strong>
          </div>
        </div>
      </div>
      ${cleared ? '<button class="shell-trail-reset" type="button" data-action="reset-trail">Reset trail</button>' : ''}

      <div class="shell-team-head">
        <span>FERN'S TEAM</span>
        <span>HEARTS 1 · 2 · 3</span>
      </div>
      <div class="shell-warden-team" role="list" aria-label="Fern's team">${WARDEN_TEAM.map(shellWardenCard).join('')}</div>

      <div class="shell-team-head">
        <span>YOUR TEAM</span>
        <button class="shell-edit" type="button" data-action="open-builder">EDIT · ${team.length} OF 3</button>
      </div>
      <div class="shell-team">${[0, 1, 2]
        .map((slot) => {
          const rosterIndex = STATE.team[slot];
          return rosterIndex === undefined
            ? shellEmptySlot(slot)
            : shellTeamCard(CAUGHT[rosterIndex], rosterIndex);
        })
        .join('')}</div>

      <div class="shell-actions">
        <button class="pixel-btn" type="button" data-action="${teamReady ? 'challenge' : 'open-builder'}">${teamReady ? 'Challenge the Warden' : 'Choose 3 fighters'}</button>
      </div>
      <p class="shell-note">Math · Science · World · Wrong answers cost a heart.</p>
    </div>
  </section>`;
}

function builderCard(member, index) {
  const inTeam = STATE.team.includes(index);
  const full = STATE.team.length >= 3;
  return `<button
    class="builder-pick${inTeam ? ' is-picked' : ''}"
    type="button"
    data-action="toggle-member"
    data-index="${index}"
    aria-pressed="${inTeam}"
    aria-label="${inTeam ? `Remove ${esc(member.name)} from your team` : `Add ${esc(member.name)} to your team`}"
    ${!inTeam && full ? 'disabled' : ''}
  >
    <span class="builder-check" aria-hidden="true">${inTeam ? '✓' : '+'}</span>
    <img src="${member.arenaSprite}" alt="" width="36" height="36" />
    <span class="builder-name">${member.name}</span>
    ${typeBadge(member.types[0])}
    <span class="builder-match">${member.match}</span>
  </button>`;
}

function builderView() {
  const team = activeTeam();
  const teamReady = team.length === 3;
  return `<section class="builder" role="dialog" aria-modal="true" aria-labelledby="builder-title" tabindex="-1">
    <div class="builder-card">
      <div class="builder-top">
        <span class="shell-kicker">GREEN TRAIL · TEAM</span>
        <button class="pixel-btn ghost builder-back" type="button" data-action="close-builder">Back</button>
      </div>

      <div class="builder-heading">
        <h1 id="builder-title">Your team</h1>
        <span>${team.length} / 3</span>
      </div>
      <p class="builder-copy">Pick any three caught Pokémon. Tap a chosen one to swap it out.</p>

      <div class="shell-team builder-slots">${[0, 1, 2]
        .map((slot) => {
          const rosterIndex = STATE.team[slot];
          return rosterIndex === undefined
            ? shellEmptySlot(slot)
            : shellTeamCard(CAUGHT[rosterIndex], rosterIndex);
        })
        .join('')}</div>

      <div class="builder-subhead">
        <span>CAUGHT · ${CAUGHT.length}</span>
        <span>${teamReady ? 'READY' : `${3 - team.length} MORE`}</span>
      </div>
      <div class="builder-grid" role="group" aria-label="Caught Pokémon">${CAUGHT.map(builderCard).join('')}</div>
      <p class="builder-status" role="status" aria-live="polite">${teamReady ? 'Three chosen. Lock in when ready.' : 'Any caught Pokémon is available.'}</p>

      <button class="pixel-btn" type="button" data-action="close-builder" ${teamReady ? '' : 'disabled'}>Lock in team</button>
    </div>
  </section>`;
}

function shellResult() {
  const win = STATE.result === 'win';
  const down = Math.min(3, STATE.wardenIndex + (STATE.wardenHearts <= 0 ? 1 : 0));
  return `<section class="shell" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="shell-card shell-result ${win ? 'win' : 'lose'}">
      <div class="shell-top">
        <span class="shell-kicker">GREEN TRAIL · FIELD NOTE 03</span>
        <span class="shell-rule">${win ? 'VICTORY' : 'DEFEAT'}</span>
      </div>

      <div class="result-stamp">${win ? 'TRAIL CERTIFIED' : 'TRAIL UNFINISHED'}</div>
      <div class="result-badge ${win ? '' : 'lose'}" role="img" aria-label="${win ? 'Green Trail Badge, earned' : 'Green Trail Badge, not earned'}">
        <span class="result-badge-face">
          <img class="result-badge-art" src="./assets/green-trail-badge.png" alt="" width="60" height="60" />
        </span>
      </div>
      <h1 id="duel-title">${win ? 'Green Trail Badge' : 'The trail keeps its secrets'}</h1>
      <p>${win ? 'Fern steps aside. A rare Pokémon is waiting in the grass, and the Lake road opens behind her.' : 'Fern nods. “Grow your team and come back.”'}</p>

      <div class="result-hearts">
        <div><span>FERN'S TEAM</span><strong>${win ? 'ALL 3 DOWN' : `${down} OF 3 DOWN`}</strong></div>
        <div><span>YOUR HEARTS</span>${hearts(STATE.playerHearts, 'You', 'player')}</div>
      </div>

      <div class="shell-actions">
        <button class="pixel-btn" type="button" data-action="rematch">Rematch</button>
        <button class="pixel-btn ghost" type="button" data-action="intro">Back to intro</button>
      </div>
    </div>
  </section>`;
}

/* ---------- arcade ---------- */

function arcTeam() {
  return `<div class="arc-dock" role="group" aria-label="Your team">${activeTeam().map((member, index) => {
    const selected = index === STATE.selected;
    return `<button
      class="arc-member"
      type="button"
      data-action="member"
      data-index="${index}"
      aria-pressed="${selected}"
      aria-label="Choose ${esc(member.name)}"
      ${STATE.feedback ? 'disabled' : ''}
    >
      <img src="${member.arenaSprite}" alt="" width="38" height="38" />
      <span class="arc-member-name">${member.name}</span>
      ${typeBadge(member.types[0])}
    </button>`;
  }).join('')}</div>`;
}

function arcQuestion() {
  const q = currentQuestion();
  const input = q.type === 'number'
    ? `<div class="arc-input-row">
         <input id="arc-answer" class="arc-input" data-answer-input inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" enterkeyhint="done" aria-label="Your answer" value="${esc(STATE.answer)}" />
         <button class="pixel-btn" type="button" data-action="submit" ${STATE.answer ? '' : 'disabled'}>Check</button>
       </div>`
    : `<div class="arc-choices">${q.choices.map((choice, index) => `<button class="arc-choice" type="button" data-action="choice" data-value="${esc(choice)}"><span>${'ABC'[index]}</span>${esc(choice)}</button>`).join('')}</div>`;

  return `<div class="arc-q-label">${questionSubject()} · WARDEN ${STATE.round}</div>
    <h2 class="arc-prompt ${q.type === 'number' ? 'numeral' : ''}">${q.prompt}</h2>
    ${input}
    <p class="arc-question-hint">Pick any teammate, then answer to attack.</p>`;
}

function arcFeedback() {
  const fb = STATE.feedback;
  const warden = activeWarden();
  return `<div class="arc-q-label">${fb.stamp}</div>
    <h2 class="arc-feedback-title ${fb.kind === 'wrong' ? 'wrong' : ''}">${fb.title}</h2>
    <p class="arc-feedback-copy">${fb.text}</p>
    <div class="arc-feedback-hearts">
      <span>${warden.name.toUpperCase()} ${hearts(STATE.wardenHearts, warden.name, 'warden', STATE.lastHit === 'warden')}</span>
      <span>YOU ${hearts(STATE.playerHearts, 'You', 'player', STATE.lastHit === 'player')}</span>
    </div>
    <button class="pixel-btn" type="button" data-action="next">${nextLabel()}</button>`;
}

function arcWardenTeam(wardenHit) {
  return `<div class="arc-warden-roster" role="list" aria-label="Fern's team">${WARDEN_TEAM.map((mate, index) => {
    const current = index === STATE.wardenIndex;
    const down = index < STATE.wardenIndex || (current && STATE.wardenHearts <= 0);
    const active = current && !down;
    const count = down ? 0 : active ? STATE.wardenHearts : mate.maxHearts;
    const state = down ? 'DOWN' : active ? 'ACTIVE' : mate.role;
    return `<div class="arc-team-chip${active ? ' is-active' : ''}${down ? ' is-down' : ''}" role="listitem" aria-label="${esc(mate.name)}, ${count} of ${mate.maxHearts} ${mate.maxHearts === 1 ? 'heart' : 'hearts'}${down ? ', down' : active ? ', active' : ''}">
      <span class="arc-team-role">${state}</span>
      <img src="${mate.arenaSprite}" alt="" width="24" height="24" />
      <span class="arc-team-name">${mate.name}</span>
      ${hearts(count, mate.name, 'warden', active && wardenHit, mate.maxHearts)}
    </div>`;
  }).join('')}</div>`;
}

function roundArcade() {
  const member = activeMember();
  const warden = activeWarden();
  const wardenHit = STATE.lastHit === 'warden';
  const playerHit = STATE.lastHit === 'player';
  const wardenDown = STATE.wardenHearts <= 0;
  const wardenGlow = `--aura:${TYPE_COLORS.grass};--aura-2:${TYPE_COLORS.poison};`;
  const playerGlow = `--aura:${TYPE_COLORS[member.types[0]] || TYPE_COLORS.normal};`;
  const swapClass = STATE.swapping ? ' is-swapping' : '';
  const wardenSwapClass = STATE.wardenSwapping ? ' is-swapping' : '';
  return `<section class="round arc" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="arc-frame">
      <h1 id="duel-title" class="sr-only">Warden Fern duel</h1>

      <div class="arc-field">
        <span class="arc-round">${roundLabel()}</span>
        <div class="arc-motes" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
        <div class="arc-versus" aria-hidden="true"><span>VS</span></div>

        <div class="arc-combatant arc-warden ${wardenHit ? 'is-hit' : ''} ${playerHit ? 'is-countering' : ''}">
          <div class="arc-trainer" aria-hidden="true"><img src="${WARDEN.sprite}" alt="" /></div>
          <div class="arc-warden-card" style="${wardenGlow}">
            <span class="arc-warden-role">WARDEN</span>
            <span class="arc-warden-name">${WARDEN.name}</span>
            ${arcWardenTeam(wardenHit)}
          </div>
          <div class="arc-sprite${wardenSwapClass}${wardenHit && wardenDown ? ' is-fainted' : ''}" style="${wardenGlow}"><img src="${warden.arenaSprite}" alt="${esc(warden.name)}, Fern's ${warden.role.toLowerCase()}" /></div>
        </div>
        ${STATE.feedback && wardenHit ? `<div class="arc-damage warden">-${STATE.lastDamage}</div>` : ''}

        <div class="arc-combatant arc-player ${playerHit ? 'is-hit' : ''} ${wardenHit ? 'is-attacking' : ''}">
          <div class="arc-sprite${member.flip ? ' is-flipped' : ''}${swapClass}" style="${playerGlow}"><img src="${member.arenaSprite}" alt="${esc(member.name)}" /></div>
          <div class="arc-panel" style="${playerGlow}">
            <span class="arc-name">${member.name.toUpperCase()}</span>
            <div class="arc-hearts"><span>YOU</span>${hearts(STATE.playerHearts, 'You', 'player')}</div>
            <div class="arc-panel-types">${typeBadge(member.types[0])}</div>
          </div>
        </div>
        ${STATE.feedback && playerHit ? `<div class="arc-damage player">-${STATE.lastDamage}</div>` : ''}
      </div>

      <div class="arc-dialogue">${STATE.feedback ? arcFeedback() : arcQuestion()}</div>
      ${arcTeam()}
    </div>
  </section>`;
}

/* ---------- flow ---------- */

function render() {
  const builderScroll = stage.querySelector('.builder-grid')?.scrollTop ?? 0;
  let content;
  if (STATE.view === 'intro') content = shellIntro();
  else if (STATE.view === 'builder') content = builderView();
  else if (STATE.view === 'result') content = shellResult();
  else content = roundArcade();
  stage.innerHTML = phone(content);

  if (STATE.view === 'builder') {
    const grid = stage.querySelector('.builder-grid');
    if (grid) grid.scrollTop = builderScroll;
  }

  requestAnimationFrame(() => {
    const dialog = stage.querySelector('[role="dialog"]');
    if (!dialog) return;
    if (STATE.feedback) {
      const feedback = stage.querySelector('[role="status"]');
      feedback?.scrollIntoView({ block: 'nearest' });
    }
    dialog.focus({ preventScroll: true });
  });
}

function startDuel() {
  if (STATE.team.length !== 3) return;
  STATE.view = 'round';
  STATE.round = 1;
  STATE.wardenIndex = 0;
  STATE.qIndex = 0;
  STATE.wardenHearts = WARDEN_TEAM[0].maxHearts;
  STATE.playerHearts = 3;
  STATE.selected = 0;
  STATE.answer = '';
  STATE.feedback = null;
  STATE.result = null;
  STATE.lastHit = null;
  STATE.lastDamage = 0;
  STATE.swapping = false;
  STATE.wardenSwapping = false;
  render();
}

function toggleMember(index) {
  if (STATE.view !== 'intro' && STATE.view !== 'builder') return;
  if (!Number.isInteger(index) || !CAUGHT[index]) return;
  const at = STATE.team.indexOf(index);
  if (at >= 0) {
    STATE.team.splice(at, 1);
  } else if (STATE.team.length < 3) {
    STATE.team.push(index);
  } else {
    return;
  }
  STATE.selected = 0;
  render();
}

function openBuilder() {
  STATE.view = 'builder';
  render();
}

function closeBuilder() {
  STATE.view = 'intro';
  render();
}

function selectMember(index) {
  if (STATE.feedback) return;
  if (STATE.selected === index) return;
  STATE.selected = index;
  STATE.swapping = true;
  render();
  STATE.swapping = false;
}

function submitAnswer(raw) {
  if (STATE.feedback) return;
  const question = currentQuestion();
  const answer = String(raw ?? '').trim();
  if (!answer) return;

  const correct = answer.toLowerCase() === question.correct.toLowerCase();
  const warden = activeWarden();

  if (correct) {
    const member = activeMember();
    const before = STATE.wardenHearts;
    const damage = Math.min(member.damage, before);
    STATE.wardenHearts = Math.max(0, before - member.damage);
    STATE.lastHit = 'warden';
    STATE.lastDamage = damage;
    const down = STATE.wardenHearts <= 0;
    const nextWarden = WARDEN_TEAM[STATE.wardenIndex + 1];
    STATE.feedback = {
      kind: 'correct',
      stamp: down ? `${warden.name.toUpperCase()} DOWN!` : member.stamp,
      title: down ? `${warden.name} faints!` : member.label,
      text: `${question.explain} ${member.note} ${warden.name} loses ${damage} heart${damage === 1 ? '' : 's'}.${down ? (nextWarden ? ` Fern sends out ${nextWarden.name}.` : ' Fern is out of Pokémon.') : ''}`,
      damage,
      correct: true,
    };
  } else {
    STATE.playerHearts = Math.max(0, STATE.playerHearts - 1);
    STATE.lastHit = 'player';
    STATE.lastDamage = 1;
    STATE.feedback = {
      kind: 'wrong',
      stamp: 'MISSED',
      title: 'Not quite.',
      text: `The answer was ${question.correct}. ${question.explain} ${warden.name} strikes back — you lose 1 heart.`,
      damage: 1,
      correct: false,
    };
  }

  STATE.answer = '';
  render();
}

function next() {
  if (!STATE.feedback) return;

  if (STATE.playerHearts <= 0) {
    finish('lose');
    return;
  }
  if (STATE.wardenHearts <= 0) {
    if (STATE.wardenIndex >= WARDEN_TEAM.length - 1) {
      finish('win');
      return;
    }
    STATE.wardenIndex += 1;
    STATE.round = STATE.wardenIndex + 1;
    STATE.wardenHearts = WARDEN_TEAM[STATE.wardenIndex].maxHearts;
    STATE.qIndex += 1;
    STATE.answer = '';
    STATE.feedback = null;
    STATE.lastHit = null;
    STATE.lastDamage = 0;
    STATE.wardenSwapping = true;
    render();
    STATE.wardenSwapping = false;
    return;
  }

  STATE.qIndex += 1;
  STATE.answer = '';
  STATE.feedback = null;
  STATE.lastHit = null;
  STATE.lastDamage = 0;
  render();
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ cleared: STATE.cleared }));
  } catch {
    // Storage can be unavailable; progress still lasts for this session.
  }
}

function resetTrail() {
  STATE.cleared = false;
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Storage can be unavailable; the session still resets.
  }
  render();
}

function finish(result) {
  STATE.view = 'result';
  STATE.result = result;
  if (result === 'win') {
    STATE.cleared = true;
    saveProgress();
  }
  STATE.feedback = null;
  STATE.answer = '';
  render();
}

/* ---------- input wiring ---------- */

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && STATE.view === 'builder') {
    event.preventDefault();
    closeBuilder();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const dialog = stage.querySelector('[role="dialog"]');
  if (!dialog) return;
  const active = document.activeElement;
  if (active !== dialog && !(active instanceof Node && dialog.contains(active))) return;

  const focusables = [...dialog.querySelectorAll('button, input, [href], [tabindex]:not([tabindex="-1"])')]
    .filter((element) => element instanceof HTMLElement && !element.hasAttribute('disabled') && element.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (active === dialog) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
});

stage.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'challenge' || action === 'rematch') startDuel();
  else if (action === 'open-builder') openBuilder();
  else if (action === 'close-builder') closeBuilder();
  else if (action === 'toggle-member') toggleMember(Number(target.dataset.index));
  else if (action === 'member') selectMember(Number(target.dataset.index));
  else if (action === 'choice') submitAnswer(target.dataset.value);
  else if (action === 'submit') submitAnswer(STATE.answer);
  else if (action === 'next') next();
  else if (action === 'reset-trail') resetTrail();
  else if (action === 'intro') {
    STATE.view = 'intro';
    render();
  }
});

stage.addEventListener('input', (event) => {
  const input = event.target.closest('[data-answer-input]');
  if (!input) return;
  const cleaned = input.value.replace(/\D/g, '').slice(0, 4);
  input.value = cleaned;
  STATE.answer = cleaned;
  const submit = stage.querySelector('[data-action="submit"]');
  if (submit) submit.disabled = !cleaned;
});

stage.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  if (!(event.target instanceof HTMLElement) || !event.target.matches('[data-answer-input]')) return;
  event.preventDefault();
  if (STATE.answer.trim()) submitAnswer(STATE.answer);
});

render();
