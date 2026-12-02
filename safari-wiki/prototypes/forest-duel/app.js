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

const TEAM = [
  {
    id: 12,
    name: 'Butterfree',
    types: ['bug'],
    sprite: './assets/butterfree.png',
    damage: 1,
    label: 'A solid hit!',
    note: 'Poison resists Bug, so this is only a solid hit.',
    match: 'Solid hit',
  },
  {
    id: 16,
    name: 'Pidgey',
    types: ['normal'],
    sprite: './assets/pidgey.png',
    damage: 1,
    label: 'A solid hit!',
    note: 'Normal damage is a solid hit.',
    match: 'Solid hit',
  },
  {
    id: 4,
    name: 'Charmander',
    types: ['fire'],
    sprite: './assets/charmander.png',
    damage: 2,
    label: 'Super effective!',
    note: 'Fire is super effective against Grass.',
    match: 'Super effective',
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
    subject: 'Sudden death',
    prompt: '9 + 8 = ?',
    type: 'number',
    correct: '17',
    explain: '9 + 8 = 17.',
  },
];

const NODES = [
  { x: 75, y: 250 },
  { x: 180, y: 196 },
  { x: 275, y: 135 },
];

const STATE = {
  view: 'intro',
  round: 1,
  qIndex: 0,
  wardenHearts: 3,
  playerHearts: 3,
  selected: 0,
  used: [false, false, false],
  answer: '',
  feedback: null,
  result: null,
  lastHit: null,
  lastDamage: 0,
  sudden: false,
};

const stage = document.getElementById('stage');
const picker = document.querySelector('.proto-picker');
const highlight = picker.querySelector('.proto-picker-highlight');
const pickerItems = [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');

const HEART_SVG =
  '<svg viewBox="0 0 7 6" aria-hidden="true"><path class="heart-fill" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>';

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

function hearts(count, label, side, hit = false) {
  const cls = ['hearts', side, hit ? 'is-hit' : ''].filter(Boolean).join(' ');
  return `<span class="${cls}" role="img" aria-label="${label}: ${count} of 3">${[0, 1, 2]
    .map((i) => `<span class="heart ${i < count ? 'is-full' : ''}" aria-hidden="true">${HEART_SVG}</span>`)
    .join('')}</span>`;
}

function roundLabel() {
  return STATE.sudden ? 'SUDDEN DEATH' : `ROUND ${STATE.round} OF 3`;
}

function nextLabel() {
  if (!STATE.feedback) return '';
  if (STATE.feedback.sudden) return 'See result';
  if (STATE.playerHearts <= 0 || STATE.wardenHearts <= 0) return 'See result';
  if (STATE.round >= 3) {
    return STATE.playerHearts === STATE.wardenHearts ? 'Sudden death' : 'See result';
  }
  return 'Next round';
}

function phone(content) {
  return `<div class="phone"><div class="phone-bg" aria-hidden="true"></div>${content}</div>`;
}

/* ---------- shared intro / result shell ---------- */

function shellTeamCard(member) {
  return `<div class="shell-member">
    <img src="${member.sprite}" alt="" width="42" height="42" />
    <strong>${member.name}</strong>
    ${typeBadge(member.types[0])}
    <span class="shell-match">${member.match}</span>
  </div>`;
}

function shellIntro() {
  return `<section class="shell" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="shell-card">
      <div class="shell-top">
        <span class="shell-kicker">GREEN TRAIL · FIELD NOTE 03</span>
        <span class="shell-rule">3 ROUNDS</span>
      </div>

      <div class="shell-warden">
        <div class="shell-art">
          <img src="./assets/venusaur-art.png" alt="Venusaur, Warden Fern's partner" />
        </div>
        <div>
          <p class="shell-label">WARDEN</p>
          <h1 id="duel-title">Fern</h1>
          <p class="shell-sub">Keeper of the Green Trail</p>
          <div class="shell-types">${typeBadge('grass')}${typeBadge('poison')}</div>
        </div>
      </div>

      <blockquote class="shell-quote">“This trail is older than the trees. Show me you can read it.”</blockquote>

      <div class="shell-rules">
        <div><strong>3</strong><span>hearts each</span></div>
        <div><strong>3</strong><span>rounds</span></div>
        <div><strong>2×</strong><span>super effective</span></div>
      </div>

      <div class="shell-team-head">
        <span>YOUR FIXED TEAM</span>
        <span>TYPE MATTERS</span>
      </div>
      <div class="shell-team">${TEAM.map(shellTeamCard).join('')}</div>

      <div class="shell-actions">
        <button class="pixel-btn" type="button" data-action="challenge">Challenge the Warden</button>
      </div>
      <p class="shell-note">Math · Science · World · Wrong answers cost a heart.</p>
    </div>
  </section>`;
}

function shellResult() {
  const win = STATE.result === 'win';
  return `<section class="shell" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="shell-card shell-result ${win ? 'win' : 'lose'}">
      <div class="shell-top">
        <span class="shell-kicker">GREEN TRAIL · FIELD NOTE 03</span>
        <span class="shell-rule">${roundLabel()}</span>
      </div>

      <div class="result-stamp">${win ? 'TRAIL CERTIFIED' : 'TRAIL UNFINISHED'}</div>
      <div class="result-badge ${win ? '' : 'lose'}">${win ? 'GT' : '—'}</div>
      <h1 id="duel-title">${win ? 'Green Trail Badge' : 'The trail keeps its secrets'}</h1>
      <p>${win ? 'Fern steps aside. A rare Pokémon is waiting in the grass, and the Lake road opens behind her.' : 'Fern nods. “Grow your team and come back.”'}</p>

      <div class="result-hearts">
        <div><span>WARDEN</span>${hearts(STATE.wardenHearts, 'Warden', 'warden')}</div>
        <div><span>YOU</span>${hearts(STATE.playerHearts, 'You', 'player')}</div>
      </div>

      <div class="shell-actions">
        <button class="pixel-btn" type="button" data-action="rematch">Rematch</button>
        <button class="pixel-btn ghost" type="button" data-action="intro">Back to intro</button>
      </div>
    </div>
  </section>`;
}

/* ---------- variant 1: field guide ---------- */

function fgTeam() {
  return `<div class="fg-team">${TEAM.map((member, index) => {
    const selected = index === STATE.selected;
    const used = STATE.used[index];
    return `<button
      class="fg-member"
      type="button"
      data-action="member"
      data-index="${index}"
      aria-pressed="${selected}"
      aria-label="Choose ${member.name}"
      ${used || STATE.sudden ? 'disabled' : ''}
    >
      <img src="${member.sprite}" alt="" width="42" height="42" />
      <span class="fg-member-name">${member.name}</span>
      ${typeBadge(member.types[0])}
      ${used ? '<span class="fg-used">USED</span>' : ''}
    </button>`;
  }).join('')}</div>`;
}

function fgQuestion() {
  const q = QUESTIONS[STATE.qIndex];
  const input = q.type === 'number'
    ? `<label class="fg-input-label" for="fg-answer">Your answer</label>
       <input id="fg-answer" class="fg-input" data-answer-input inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" enterkeyhint="done" value="${esc(STATE.answer)}" />
       <button class="pixel-btn" type="button" data-action="submit" ${STATE.answer ? '' : 'disabled'}>Check answer</button>`
    : `<div class="fg-choices">${q.choices.map((choice, index) => `<button class="fg-choice" type="button" data-action="choice" data-value="${esc(choice)}"><span>${'ABC'[index]}</span>${esc(choice)}</button>`).join('')}</div>`;

  return `<div class="fg-question">
    <div class="fg-q-head"><span>${roundLabel()}</span><span>${q.subject.toUpperCase()}</span></div>
    <h2 class="fg-prompt ${q.type === 'number' ? 'numeral' : ''}">${q.prompt}</h2>
    ${input}
  </div>`;
}

function fgFeedback() {
  const fb = STATE.feedback;
  return `<div class="fg-feedback ${fb.kind}" role="status" aria-live="polite">
    <span class="fg-stamp">${fb.stamp}</span>
    <p>${fb.text}</p>
    <div class="fg-hearts-row">
      <span>WARDEN ${hearts(STATE.wardenHearts, 'Warden', 'warden', STATE.lastHit === 'warden')}</span>
      <span>YOU ${hearts(STATE.playerHearts, 'You', 'player', STATE.lastHit === 'player')}</span>
    </div>
    <button class="pixel-btn" type="button" data-action="next">${nextLabel()}</button>
  </div>`;
}

function roundFieldGuide() {
  return `<section class="round fg" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="fg-inner">
      <div class="fg-head">
        <div>
          <span class="fg-kicker">GREEN TRAIL · FIELD NOTE 03</span>
          <span class="fg-place">${STATE.sudden ? 'Sudden death' : 'Warden Duel'}</span>
        </div>
        <span class="fg-round">${roundLabel()}</span>
      </div>

      <div class="fg-warden-row">
        <div class="fg-art"><img src="./assets/venusaur-art.png" alt="Venusaur" /></div>
        <div class="fg-warden-copy">
          <span class="fg-label">WARDEN FERN</span>
          <h1 id="duel-title">Venusaur</h1>
          <div class="fg-types">${typeBadge('grass')}${typeBadge('poison')}</div>
          <div class="fg-hearts-row"><span>WARDEN</span>${hearts(STATE.wardenHearts, 'Warden', 'warden', STATE.lastHit === 'warden')}</div>
        </div>
      </div>

      <div class="fg-versus"><span>VS</span></div>

      <div class="fg-team-head">
        <span>YOUR TEAM · ${TEAM[STATE.selected].name.toUpperCase()}</span>
        <span>YOU ${hearts(STATE.playerHearts, 'You', 'player', STATE.lastHit === 'player')}</span>
      </div>
      ${fgTeam()}

      ${STATE.feedback ? fgFeedback() : fgQuestion()}
    </div>
  </section>`;
}

/* ---------- variant 2: arcade ---------- */

function arcTeam() {
  return `<div class="arc-dock">${TEAM.map((member, index) => {
    const selected = index === STATE.selected;
    const used = STATE.used[index];
    return `<button
      class="arc-member"
      type="button"
      data-action="member"
      data-index="${index}"
      aria-pressed="${selected}"
      aria-label="Choose ${member.name}"
      ${used || STATE.sudden ? 'disabled' : ''}
    >
      <img src="${member.sprite}" alt="" width="34" height="34" />
      <span class="arc-member-name">${member.name}</span>
      ${typeBadge(member.types[0])}
    </button>`;
  }).join('')}</div>`;
}

function arcQuestion() {
  const q = QUESTIONS[STATE.qIndex];
  const input = q.type === 'number'
    ? `<div class="arc-input-row">
         <input id="arc-answer" class="arc-input" data-answer-input inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" enterkeyhint="done" aria-label="Your answer" value="${esc(STATE.answer)}" />
         <button class="pixel-btn" type="button" data-action="submit" ${STATE.answer ? '' : 'disabled'}>Check</button>
       </div>`
    : `<div class="arc-choices">${q.choices.map((choice, index) => `<button class="arc-choice" type="button" data-action="choice" data-value="${esc(choice)}"><span>${'ABC'[index]}</span>${esc(choice)}</button>`).join('')}</div>`;

  return `<div class="arc-q-label">${STATE.sudden ? 'SUDDEN DEATH' : `${q.subject.toUpperCase()} · ROUND ${STATE.round}`}</div>
    <h2 class="arc-prompt ${q.type === 'number' ? 'numeral' : ''}">${q.prompt}</h2>
    ${input}`;
}

function arcFeedback() {
  const fb = STATE.feedback;
  return `<div class="arc-q-label">${fb.stamp}</div>
    <h2 class="arc-feedback-title ${fb.kind === 'wrong' ? 'wrong' : ''}">${fb.title}</h2>
    <p class="arc-feedback-copy">${fb.text}</p>
    <div class="arc-feedback-hearts">
      <span>WARDEN ${hearts(STATE.wardenHearts, 'Warden', 'warden')}</span>
      <span>YOU ${hearts(STATE.playerHearts, 'You', 'player')}</span>
    </div>
    <button class="pixel-btn" type="button" data-action="next">${nextLabel()}</button>`;
}

function roundArcade() {
  const member = TEAM[STATE.selected];
  const wardenHit = STATE.lastHit === 'warden';
  const playerHit = STATE.lastHit === 'player';
  return `<section class="round arc" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="arc-frame">
      <span class="arc-round">${roundLabel()}</span>
      <h1 id="duel-title" class="sr-only">Warden Fern duel</h1>

      <div class="arc-field">
        <div class="arc-combatant arc-warden ${wardenHit ? 'is-hit' : ''}">
          <div class="arc-panel">
            <span class="arc-name">VENUSAUR</span><span class="arc-lv">Lv. 32</span>
            <div class="arc-hearts"><span>WARDEN</span>${hearts(STATE.wardenHearts, 'Warden', 'warden')}</div>
          </div>
          <div class="arc-sprite"><img src="./assets/venusaur.png" alt="Venusaur" /></div>
        </div>
        ${STATE.feedback && wardenHit ? `<div class="arc-damage warden">-${STATE.lastDamage}</div>` : ''}

        <div class="arc-combatant arc-player ${playerHit ? 'is-hit' : ''}">
          <div class="arc-sprite"><img src="${member.sprite}" alt="${member.name}" /></div>
          <div class="arc-panel">
            <span class="arc-name">${member.name.toUpperCase()}</span><span class="arc-lv">Lv. 12</span>
            <div class="arc-hearts"><span>YOU</span>${hearts(STATE.playerHearts, 'You', 'player')}</div>
          </div>
        </div>
        ${STATE.feedback && playerHit ? `<div class="arc-damage player">-${STATE.lastDamage}</div>` : ''}
      </div>

      <div class="arc-dialogue">${STATE.feedback ? arcFeedback() : arcQuestion()}</div>
      ${arcTeam()}
    </div>
  </section>`;
}

/* ---------- variant 3: trail map ---------- */

function tmTeam() {
  return `<div class="tm-team">${TEAM.map((member, index) => {
    const selected = index === STATE.selected;
    const used = STATE.used[index];
    return `<button
      class="tm-member"
      type="button"
      data-action="member"
      data-index="${index}"
      aria-pressed="${selected}"
      aria-label="Choose ${member.name}"
      ${used || STATE.sudden ? 'disabled' : ''}
    >
      <span class="tm-token"><img src="${member.sprite}" alt="" width="38" height="38" /></span>
      <span class="tm-member-name">${member.name}</span>
    </button>`;
  }).join('')}</div>`;
}

function tmQuestion() {
  const q = QUESTIONS[STATE.qIndex];
  const input = q.type === 'number'
    ? `<input id="tm-answer" class="tm-input" data-answer-input inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" enterkeyhint="done" aria-label="Your answer" value="${esc(STATE.answer)}" />
       <button class="pixel-btn" type="button" data-action="submit" ${STATE.answer ? '' : 'disabled'}>Check answer</button>`
    : `<div class="tm-choices">${q.choices.map((choice, index) => `<button class="tm-choice" type="button" data-action="choice" data-value="${esc(choice)}">${esc(choice)}</button>`).join('')}</div>`;

  return `<div class="tm-question">
    <div class="tm-q-head"><span>${roundLabel()}</span><span>${q.subject.toUpperCase()}</span></div>
    <h2 class="tm-prompt ${q.type === 'number' ? 'numeral' : ''}">${q.prompt}</h2>
    ${input}
  </div>`;
}

function tmFeedback() {
  const fb = STATE.feedback;
  return `<div class="tm-feedback ${fb.kind}" role="status" aria-live="polite">
    <span class="tm-stamp-inline">${fb.stamp}</span>
    <p>${fb.text}</p>
    <div class="tm-heart-line">
      <span>WARDEN ${hearts(STATE.wardenHearts, 'Warden', 'warden', STATE.lastHit === 'warden')}</span>
      <span>YOU ${hearts(STATE.playerHearts, 'You', 'player', STATE.lastHit === 'player')}</span>
    </div>
    <button class="pixel-btn" type="button" data-action="next">${nextLabel()}</button>
  </div>`;
}

function roundTrailMap() {
  const marker = STATE.sudden ? { x: 300, y: 88 } : NODES[Math.min(STATE.round - 1, 2)];
  const pctX = (x) => `${((x / 390) * 100).toFixed(2)}%`;
  const pctY = (y) => `${((y / 350) * 100).toFixed(2)}%`;
  const path = 'M 35 301 C 55 285, 55 265, 75 249 S 150 220, 180 196 S 250 165, 275 135 S 315 100, 330 80';
  const nodes = NODES.map((node, index) => {
    const done = STATE.sudden || index < STATE.round - 1;
    const current = !STATE.sudden && index === STATE.round - 1;
    const cls = done ? 'done' : current ? 'current' : 'future';
    return `<div class="tm-node ${cls}" style="left:${pctX(node.x)};top:${pctY(node.y)}" aria-hidden="true">${done ? '✓' : index + 1}</div>`;
  }).join('');

  return `<section class="round tm" role="dialog" aria-modal="true" aria-labelledby="duel-title" tabindex="-1">
    <div class="tm-map">
      <div class="tm-top">
        <span class="tm-sign">GREEN TRAIL</span>
        <span class="tm-round">${roundLabel()}</span>
      </div>
      <svg class="tm-path" viewBox="0 0 390 350" aria-hidden="true">
        <path d="${path}" fill="none" stroke="rgba(245,251,239,0.86)" stroke-width="13" stroke-linecap="round" />
        <path d="${path}" fill="none" stroke="#2f7a4b" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round" />
      </svg>
      ${nodes}
      <div class="tm-warden"><img src="./assets/venusaur.png" alt="Venusaur" /><span>WARDEN FERN</span></div>
      <div class="tm-marker" style="left:${pctX(marker.x)};top:${pctY(marker.y)}"><img src="./assets/red-down-0.png" alt="" /></div>
      <div class="tm-hearts"><span>WARDEN</span>${hearts(STATE.wardenHearts, 'Warden', 'warden', STATE.lastHit === 'warden')}</div>
      ${STATE.feedback ? `<div class="tm-stamp ${STATE.feedback.kind}">${STATE.feedback.stamp}</div>` : ''}
      <h1 id="duel-title" class="sr-only">Warden Fern duel</h1>
    </div>

    <div class="tm-drawer">
      <div class="tm-handle"></div>
      <div class="tm-drawer-head">
        <span>${STATE.sudden ? 'SUDDEN DEATH' : `ROUND ${STATE.round} OF 3`}</span>
        <span class="tm-player-hearts">YOU ${hearts(STATE.playerHearts, 'You', 'player', STATE.lastHit === 'player')}</span>
      </div>
      ${tmTeam()}
      ${STATE.feedback ? tmFeedback() : tmQuestion()}
    </div>
  </section>`;
}

/* ---------- duel state ---------- */

const variants = [roundFieldGuide, roundArcade, roundTrailMap];
let current = 0;

function firstUnused() {
  const index = STATE.used.findIndex((used) => !used);
  return index === -1 ? 0 : index;
}

function render() {
  let content;
  if (STATE.view === 'intro') content = shellIntro();
  else if (STATE.view === 'result') content = shellResult();
  else content = variants[current]();
  stage.innerHTML = phone(content);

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
  STATE.view = 'round';
  STATE.round = 1;
  STATE.qIndex = 0;
  STATE.wardenHearts = 3;
  STATE.playerHearts = 3;
  STATE.selected = 0;
  STATE.used = [false, false, false];
  STATE.answer = '';
  STATE.feedback = null;
  STATE.result = null;
  STATE.lastHit = null;
  STATE.lastDamage = 0;
  STATE.sudden = false;
  render();
}

function selectMember(index) {
  if (STATE.feedback || STATE.sudden || STATE.used[index]) return;
  STATE.selected = index;
  render();
}

function submitAnswer(raw) {
  if (STATE.feedback) return;
  const question = QUESTIONS[STATE.qIndex];
  const answer = String(raw ?? '').trim();
  if (!answer) return;

  const correct = answer.toLowerCase() === question.correct.toLowerCase();

  if (STATE.sudden) {
    STATE.feedback = {
      kind: correct ? 'correct' : 'wrong',
      stamp: correct ? 'TRAIL DECIDED' : 'TRAIL LOST',
      title: correct ? 'The trail is yours.' : 'The Warden holds the trail.',
      text: correct ? `${question.explain} The trail is yours.` : `The answer was ${question.correct}. ${question.explain} The Warden holds the trail.`,
      damage: 0,
      correct,
      sudden: true,
    };
    render();
    return;
  }

  const member = TEAM[STATE.selected];
  STATE.used[STATE.selected] = true;

  if (correct) {
    const damage = member.damage;
    STATE.wardenHearts = Math.max(0, STATE.wardenHearts - damage);
    STATE.lastHit = 'warden';
    STATE.lastDamage = damage;
    STATE.feedback = {
      kind: 'correct',
      stamp: damage === 2 ? 'SUPER EFFECTIVE!' : 'SOLID HIT!',
      title: member.label,
      text: `${question.explain} ${member.note} Venusaur loses ${damage} heart${damage === 1 ? '' : 's'}.`,
      damage,
      correct: true,
      sudden: false,
    };
  } else {
    STATE.playerHearts = Math.max(0, STATE.playerHearts - 1);
    STATE.lastHit = 'player';
    STATE.lastDamage = 1;
    STATE.feedback = {
      kind: 'wrong',
      stamp: 'MISSED',
      title: 'Not quite.',
      text: `The answer was ${question.correct}. ${question.explain} Venusaur strikes back — you lose 1 heart.`,
      damage: 1,
      correct: false,
      sudden: false,
    };
  }

  STATE.answer = '';
  render();
}

function next() {
  if (!STATE.feedback) return;

  if (STATE.feedback.sudden) {
    finish(STATE.feedback.correct ? 'win' : 'lose');
    return;
  }
  if (STATE.playerHearts <= 0) {
    finish('lose');
    return;
  }
  if (STATE.wardenHearts <= 0) {
    finish('win');
    return;
  }
  if (STATE.round < 3) {
    STATE.round += 1;
    STATE.qIndex += 1;
    STATE.selected = firstUnused();
    STATE.answer = '';
    STATE.feedback = null;
    STATE.lastHit = null;
    STATE.lastDamage = 0;
    render();
    return;
  }
  if (STATE.playerHearts > STATE.wardenHearts) {
    finish('win');
    return;
  }
  if (STATE.playerHearts < STATE.wardenHearts) {
    finish('lose');
    return;
  }

  STATE.sudden = true;
  STATE.qIndex = 3;
  STATE.answer = '';
  STATE.feedback = null;
  STATE.lastHit = null;
  STATE.lastDamage = 0;
  render();
}

function finish(result) {
  STATE.view = 'result';
  STATE.result = result;
  STATE.feedback = null;
  STATE.answer = '';
  render();
}

/* ---------- picker and input wiring ---------- */

function moveHighlight() {
  const item = pickerItems[current];
  if (!item) return;
  highlight.style.width = `${item.offsetWidth}px`;
  highlight.style.transform = `translateX(${item.offsetLeft}px)`;
}

function setActive(index, updateUrl = true) {
  if (index < 0 || index >= variants.length) return;
  current = index;
  pickerItems.forEach((item, i) => {
    item.toggleAttribute('data-active', i === index);
    if (i === index) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('v', String(index + 1));
    history.replaceState(null, '', url);
  }
  moveHighlight();
  render();
}

pickerItems.forEach((item, index) => item.addEventListener('click', () => setActive(index)));
replay.addEventListener('click', () => render());
window.addEventListener('resize', moveHighlight);

document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.matches('input, textarea, select') || target.isContentEditable)
  ) {
    return;
  }
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  const number = Number.parseInt(event.key, 10);
  if (number >= 1 && number <= variants.length) {
    event.preventDefault();
    setActive(number - 1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    setActive((current + 1) % variants.length);
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    setActive((current - 1 + variants.length) % variants.length);
  } else if (event.key === 'r' || event.key === 'R') {
    event.preventDefault();
    render();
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
  else if (action === 'member') selectMember(Number(target.dataset.index));
  else if (action === 'choice') submitAnswer(target.dataset.value);
  else if (action === 'submit') submitAnswer(STATE.answer);
  else if (action === 'next') next();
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

const initialVariant = Number.parseInt(new URLSearchParams(location.search).get('v') ?? '1', 10);
setActive(Number.isFinite(initialVariant) ? Math.min(Math.max(initialVariant - 1, 0), variants.length - 1) : 0, false);
requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
