import { Game, cues, selection } from './game.mjs';
import { Renderer } from './view.mjs';
const $ = (id) => document.getElementById(id);
const icon = (shape) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + shape + '</svg>';
const path = (d) => icon('<path d="' + d + '"/>');
const go = icon('<path d="M6 4L20 12L6 20Z" fill="currentColor"/>');
const pause = icon('<path d="M7 5H10V19H7ZM14 5H17V19H14Z" fill="currentColor"/>');
const car = path('M3 14v-2l2-1 2-5h10l2 5 2 1v6h-3v-2H6v2H3z M5 11h14 M7 13.5h1m8 0h1');
const sliders = path('M3 6h7m4 0h7M3 12h2m4 0h12M3 18h11m4 0h3M12 4v4M7 10v4m9 2v4');
$('reset').innerHTML = path('M4 10a8 8 0 1 1 1 7M4 4v6h6');
$('close').innerHTML = path('M6 6l12 12M6 18 18 6');
$('ink').innerHTML = icon(
  '<circle cx="12" cy="12" r="9"/><path d="M12 3A9 9 0 0 0 12 21Z" fill="currentColor"/>',
);
for (const [id, d] of Object.entries({
  left: 'M20 12H4l7-7m-7 7 7 7',
  right: 'M4 12h16l-7-7m7 7-7 7',
  jump: 'M12 20V4l-7 7m7-7 7 7',
  brake: 'M12 4v16l-7-7m7 7 7-7',
}))
  $(id).querySelector('kbd').innerHTML = path(d);
let renderer;
try {
  renderer = new Renderer($);
} catch (e) {
  $('warning').hidden = false;
  $('warning').textContent =
    'WebGL 2 is unavailable. Open the demo in a browser with hardware acceleration enabled.';
  throw e;
}
let game = new Game(3),
  cue = 0,
  enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches,
  isOpen = false;
const holds = { boost: false, brake: false };
const name = () => (cue ? cues[cue - 1][0] : 'Combined ' + game.mode + 'D');
let lastView = '',
  lastHud = '',
  chosen = new Set();
function clearHeld() {
  for (const k of Object.keys(holds)) {
    holds[k] = false;
    $(k).classList.remove('down');
  }
}
function menu(open) {
  isOpen = open;
  $('panel').hidden = !open;
  $('picker').setAttribute('aria-expanded', open);
  clearHeld();
  if (open) {
    $('tip').textContent = description(cue);
    $('panel').querySelector('[aria-current=true]')?.focus({ preventScroll: true });
  }
}
function description(n) {
  if (n === 3 && renderer.ink) return 'The flexible antenna follows the cube with a delay.';
  return n > 0
    ? cues[n - 1][1]
    : 'Layer the effects for this view. Press E to compare the same run with the effects off.';
}
for (let mode of [2, 3]) {
  const sec = document.createElement('section');
  sec.innerHTML = '<div class="tag">' + mode + 'D / ' + (mode === 2 ? 'SIDE' : 'CHASE') + '</div>';
  const ids = selection(mode, 0, true);
  for (let i of [0, ...ids]) {
    const btn = document.createElement('button');
    btn.dataset.cue = i || 'all' + mode;
    btn.dataset.mode = mode;
    btn.innerHTML =
      '<b>' +
      (i ? String(i).padStart(2, '0') : '✦') +
      '</b>' +
      (i ? cues[i - 1][0] : 'Combined ' + mode + 'D');
    btn.onclick = () => select(i, mode);
    btn.onfocus = btn.onpointerenter = () => ($('tip').textContent = description(i));
    sec.appendChild(btn);
  }
  $('lists').appendChild(sec);
}
function sync() {
  const side = game.mode === 2;
  $('view2').setAttribute('aria-pressed', side);
  $('view3').setAttribute('aria-pressed', !side);
  $('fx').setAttribute('aria-pressed', enabled);
  $('picker').innerHTML = sliders + '<span>' + name() + '</span>' + path('M6 15l6-6 6 6');
  $('picker').title = description(cue);
  $('play').innerHTML = game.auto ? go + 'Play run' : car + 'Auto drive';
  $('play').title = game.auto ? 'Collect 10 rings' : 'Return to the automatic demo';
  $('jump').hidden = !side;
  $('steer').hidden = side;
  $('pause').innerHTML = game.paused ? go : pause;
  $('pause').setAttribute('aria-label', game.paused ? 'Resume' : 'Pause');
  $('pause').title = game.paused ? 'Resume (P)' : 'Pause (P)';
  $('hint').textContent = game.auto ? 'AUTO DRIVE' : 'COLLECT 10 RINGS';
  $('modal').hidden = !(game.paused || game.won);
  $('headline').textContent = game.won ? 'Run complete' : 'Paused';
  $('message').textContent = game.won
    ? '10 rings in ' + game.t.toFixed(1) + ' seconds'
    : name() + '  /  ' + (enabled ? 'FX on' : 'FX off');
  $('again').textContent = game.won ? 'Play again' : 'Resume';
  chosen = new Set(selection(game.mode, cue, enabled));
  renderer.solo = cue;
  for (const btn of document.querySelectorAll('[data-cue]'))
    btn.setAttribute('aria-current', btn.dataset.cue === (cue ? String(cue) : 'all' + game.mode));
  lastView = '';
}
function select(id, mode = id <= 8 ? 2 : 3, restore = true) {
  if (mode !== game.mode) {
    const oldAuto = game.auto,
      wasPaused = game.paused;
    game = new Game(mode);
    game.auto = oldAuto;
    game.paused = wasPaused;
  }
  cue = id;
  if (restore) enabled = true;
  menu(false);
  sync();
}
function restart() {
  clearHeld();
  game.reset();
  menu(false);
  sync();
}
function togglePause() {
  if (game.won) return;
  menu(false);
  clearHeld();
  game.paused = !game.paused;
  sync();
}
function toggleDrive() {
  clearHeld();
  menu(false);
  if (game.auto || game.won) game.play();
  else {
    game.auto = true;
    game.reset();
  }
  sync();
}
$('play').onclick = toggleDrive;
$('reset').onclick = restart;
$('pause').onclick = togglePause;
$('ink').onclick = () => {
  renderer.ink = !renderer.ink;
  document.body.classList.toggle('ink', renderer.ink);
  $('ink').setAttribute('aria-pressed', renderer.ink);
  menu(false);
  sync();
};
$('again').onclick = () => (game.won ? restart() : togglePause());
$('view2').onclick = () => select(0, 2, false);
$('view3').onclick = () => select(0, 3, false);
$('picker').onclick = () => menu(!isOpen);
$('close').onclick = () => {
  menu(false);
  $('picker').focus();
};
$('fx').onclick = () => {
  enabled = !enabled;
  sync();
};
document.addEventListener('pointerdown', (e) => {
  if (isOpen && !$('picker').contains(e.target) && !$('panel').contains(e.target)) menu(false);
});
function input(action, on) {
  if (!on) {
    if (action in holds) {
      holds[action] = false;
      $(action).classList.remove('down');
    }
    return;
  }
  if (isOpen || game.paused || game.won) return;
  if (
    (action === 'jump' && game.mode !== 2) ||
    ((action === 'left' || action === 'right') && game.mode !== 3)
  )
    return;
  if (game.auto) {
    game.play();
    sync();
  }
  if (action === 'left' || action === 'right') game.move(action === 'left' ? -1 : 1);
  if (action === 'jump') game.jump();
  if (action in holds) {
    holds[action] = true;
    $(action).classList.add('down');
  }
}
for (let act of ['left', 'right', 'jump', 'brake', 'boost']) {
  const button = $(act);
  button.onpointerdown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    input(act, true);
  };
  button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => input(act, false);
  button.onclick = (e) => {
    if (!e.detail) {
      input(act, true);
      input(act, false);
    }
  };
}
const bindings = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'brake',
  KeyS: 'brake',
  Space: 'boost',
};
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' && isOpen) {
    menu(false);
    $('picker').focus();
    return;
  }
  if (isOpen) return;
  if (e.code in bindings) {
    e.preventDefault();
    if (!e.repeat) input(bindings[e.code], true);
    return;
  }
  if (e.repeat) return;
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  if (e.code === 'KeyR') restart();
  if (e.code === 'KeyE') $('fx').click();
  if (e.code === 'KeyI') $('ink').click();
  if (e.code === 'Digit2') $('view2').click();
  if (e.code === 'Digit3') $('view3').click();
});
window.addEventListener('keyup', (e) => {
  if (bindings[e.code]) input(bindings[e.code], false);
});
window.addEventListener('blur', clearHeld);
document.addEventListener('visibilitychange', () => {
  clearHeld();
  if (document.hidden && !game.auto && !game.paused && !game.won) togglePause();
});
const resize = new ResizeObserver(() => {
  renderer.resize();
  lastView = '';
});
resize.observe($('stage'));
const fx = (id) => chosen.has(id);
let prev = performance.now();
function frame(now) {
  const dt = Math.max(0, (now - prev) * 0.001);
  prev = now;
  if (!isOpen) game.update(dt, holds);
  const key = game.t + '-' + game.mode;
  if (lastView !== key) {
    if (game.won && $('modal').hidden) {
      clearHeld();
      sync();
    }
    renderer.render(game, fx);
    lastView = key;
    const km = Math.round(game.speed * 3.6),
      hud = km + '-' + game.score + '-' + game.auto;
    if (lastHud !== hud) {
      lastHud = hud;
      $('speed').textContent = km;
      $('score').textContent = game.score;
      $('meter').firstChild.style.clipPath = 'inset(0 ' + (100 - clampedSpeed(game.speed)) + '% 0 0)';
    }
    $('hint').hidden = game.won || game.paused || (!game.auto && game.t > 3);
  }
  requestAnimationFrame(frame);
}
function clampedSpeed(s) {
  return Math.min(100, Math.round((s / 39) * 20) * 5);
}
window.lab = {
  read: () => ({
    mode: game.mode,
    ink: !!renderer.ink,
    cue,
    auto: game.auto,
    d: game.d,
    speed: game.speed,
    score: game.score,
    lane: game.lane,
    y: game.y,
    enabled,
    paused: game.paused,
    won: game.won,
    active: [...chosen],
  }),
  select,
};
sync();
requestAnimationFrame(frame);
