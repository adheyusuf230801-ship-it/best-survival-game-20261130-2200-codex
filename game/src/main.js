import { DAY_LENGTH, FIXED_STEP, nightAt } from './config.js';
import { createWorld, updateWorld } from './world.js';
import { createPlayer, movePlayer, gather, swing, eat } from './player.js';
import { updateCreatures } from './creatures.js';
import { craft } from './crafting.js';
import { createRenderer } from './render.js';
import { drawHUD } from './hud.js';
import { createInput } from './input.js';
import { shotOptions, setupShot, markShotReady } from './shots.js';
import { initAudio, setAudioMuted, sounds } from './audio.js';

const canvas = document.querySelector('#game');
const dimensions = { width: 1440, height: 900 };
const options = shotOptions();
const screenshotMode = new URLSearchParams(location.search).has('shot');
setAudioMuted(screenshotMode);
addEventListener('pointerdown', initAudio);
addEventListener('keydown', initAudio);
function resize() {
  dimensions.height = Math.max(720, Math.round(1440 * innerHeight / innerWidth));
  canvas.width = dimensions.width; canvas.height = dimensions.height;
}
addEventListener('resize', resize); resize();
const input = createInput(canvas, dimensions), renderer = createRenderer(canvas, dimensions);
let game;
function fresh(title = false) {
  game = {
    world: createWorld(options.seed), player: createPlayer(), creatures: [], floaters: [], messages: [],
    mode: title ? 'title' : 'playing', buildMode: false, recipe: 0, paused: false,
    time: 36, phase: 0.2, day: 1, visualTime: 12, spawnTimer: 3, rain: false,
    input, renderer, shotFrozen: false, particles: [], shake: 0, dawnBanner: 0, fireTick: 0,
    message(value, color = 'cream') { this.messages.push({ text: value, color, life: 4.5 }); if (this.messages.length > 5) this.messages.shift(); },
  };
  if (title) {
    game.world.structures.push({ kind: 'campfire', x: 1135, y: 977, hp: 100, fuel: 150 });
    game.player.x = 1210; game.player.y = 1010; game.player.aim = -2.4;
  } else {
    game.world.structures.push({ kind: 'campfire', central: true, x: 1135, y: 977, hp: 100, fuel: 90 });
    game.message('Your first fire is fading. Gather wood and tend it with E.', 'gold');
  }
}
fresh(true);
setupShot(game, options.shot);
game.phase = game.time / DAY_LENGTH;
game.rain = options.shot === 'night';
game.shotFrozen = screenshotMode;

const inRect = (m, r) => r && m.x >= r.x && m.x <= r.x + r.width && m.y >= r.y && m.y <= r.y + r.height;
function actions() {
  if (game.mode === 'title' || game.mode === 'dead') {
    if (input.take('Enter') || (game.mode === 'dead' && input.take('KeyR')) || (input.mouse.clicked && inRect(input.mouse, game.mode === 'dead' ? game.restartButton : game.startButton))) { fresh(); input.clear(); }
    return;
  }
  if (game.shotFrozen) {
    if (input.take('Enter') || input.mouse.clicked || input.down('KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight')) {
      game.shotFrozen = false; game.rain = false; input.clear();
    } else return;
  }
  if (input.take('KeyP')) game.paused = !game.paused;
  if (game.paused) { input.clear(); return; }
  if (input.take('KeyB')) game.buildMode = !game.buildMode;
  if (input.take('Escape')) game.buildMode = false;
  for (let i = 0; i < 4; i++) if (input.take(`Digit${i + 1}`)) { game.recipe = i; game.buildMode = true; }
  if (input.take('KeyQ')) eat(game);
  const m = input.mouse;
  let usedClick = false;
  if (m.clicked && inRect(m, { x: dimensions.width - 224, y: dimensions.height - 96, width: 196, height: 60 })) {
    game.buildMode = !game.buildMode; usedClick = true;
  }
  if (game.buildMode && m.clicked && !usedClick) {
    const clickedRecipe = game.recipeButtons?.findIndex(r => inRect(m, r)) ?? -1;
    if (clickedRecipe >= 0) game.recipe = clickedRecipe;
    else if (!inRect(m, { x: dimensions.width - 358, y: 170, width: 330, height: 407 }) && m.y < dimensions.height - 135 && m.y > 140) {
      const point = renderer.toWorld(m.x, m.y); craft(game, point.x, point.y);
    }
  } else if (!usedClick && (input.take('Space') || m.clicked)) swing(game);
  input.clear();
}
function update(dt) {
  if (game.shotFrozen || game.paused) return;
  game.visualTime += dt;
  if (game.mode !== 'playing') return;
  const previousNight = nightAt(game.phase), previousDay = game.day;
  game.time += dt;
  game.phase = (game.time % DAY_LENGTH) / DAY_LENGTH;
  game.day = 1 + Math.max(0, Math.floor((game.time - DAY_LENGTH * 0.08) / DAY_LENGTH));
  game.rain = game.day % 3 === 0 && game.phase > 0.3 && game.phase < 0.76;
  if (game.day > previousDay) {
    game.player.stats.daysSurvived++;
    game.dawnBanner = 4; sounds.dawn();
    game.message(`Day ${game.day} — you endured`, 'gold');
  }
  if (!previousNight && nightAt(game.phase)) game.message('Night falls. Stay close to the light.', 'gold');
  if (input.mouse.active) {
    const point = renderer.toWorld(input.mouse.x, input.mouse.y);
    game.player.aim = Math.atan2(point.y - game.player.y + 12, point.x - game.player.x);
  }
  movePlayer(game.player, game.world, input, dt);
  if (input.down('KeyE')) gather(game);
  updateWorld(game.world, dt, game.rain);
  updateCreatures(game, dt);
  game.shake = Math.max(0, game.shake - dt);
  game.dawnBanner = Math.max(0, game.dawnBanner - dt);
  game.fireTick -= dt;
  if (game.fireTick <= 0) {
    game.fireTick = 0.55;
    if (game.world.structures.some(s => s.kind !== 'wall' && s.fuel > 0 && Math.hypot(s.x - game.player.x, s.y - game.player.y) < 230)) sounds.fire();
  }
  for (const p of game.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 35 * dt; }
  game.particles = game.particles.filter(p => p.life > 0);
  for (const f of game.floaters) f.life -= dt;
  game.floaters = game.floaters.filter(f => f.life > 0);
  for (const m of game.messages) m.life -= dt;
  if (game.player.hp <= 0) { game.player.hp = 0; game.mode = 'dead'; game.buildMode = false; sounds.death(); }
}
let previous = null, accumulator = 0;
function frame(timestamp) {
  if (previous === null) previous = timestamp;
  accumulator += Math.min(0.1, (timestamp - previous) / 1000); previous = timestamp;
  actions();
  while (accumulator >= FIXED_STEP) { update(FIXED_STEP); accumulator -= FIXED_STEP; }
  const context = renderer.draw(game); drawHUD(context, game, dimensions);
  if (options.shot && !window.__shotReady) markShotReady();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
