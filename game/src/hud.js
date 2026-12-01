import { COLORS, ITEMS, nightAt } from './config.js';
import { RECIPES, affordable } from './crafting.js';
import { ellipse, line, fire } from './render.js';

export function text(c, value, x, y, size = 14, color = COLORS.cream, align = 'left', font = 'sans-serif') {
  c.font = `${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.fillText(value, x, y);
}
function tracked(c, value, x, y, size = 11, color = COLORS.muted, spacing = 2) {
  c.font = `${size}px sans-serif`; c.fillStyle = color; c.textAlign = 'left';
  for (const letter of value) { c.fillText(letter, x, y); x += c.measureText(letter).width + spacing; }
}
function panel(c, x, y, w, h, border = '#a7ad813b') {
  c.fillStyle = '#11272be8'; c.fillRect(x, y, w, h);
  c.strokeStyle = border; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  line(c, [[x + 5, y], [x + 23, y]], '#d5b47b', 2);
}
export function icon(c, kind, x, y, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  if (kind === 'wood') {
    line(c, [[-10, 5], [8, -6]], '#9c7850', 9); line(c, [[-8, -3], [8, 7]], '#ba9663', 8);
    ellipse(c, 9, 7, 4, 4, '#d8b77e'); ellipse(c, 9, 7, 2, 2, '#90704e');
  } else if (kind === 'stone') {
    c.fillStyle = '#8f9c91'; c.beginPath(); c.moveTo(-12, 5); c.lineTo(-9, -6); c.lineTo(1, -12); c.lineTo(11, -5); c.lineTo(14, 6); c.lineTo(3, 10); c.closePath(); c.fill();
    line(c, [[-9, -6], [1, -3], [11, -5]], '#c3c8ac', 2);
  } else if (kind === 'berries' || kind === 'meal') {
    line(c, [[-4, -4], [2, -14], [8, -11]], '#8da274', 2);
    for (const [x, y] of [[-6, 1], [6, 1], [0, 8]]) {
      ellipse(c, x, y, 6, 6, '#b86760'); ellipse(c, x - 2, y - 2, 1.5, 1.5, '#e6aa87');
    }
  } else if (kind === 'fiber') {
    for (let i = 0; i < 3; i++) {
      line(c, [[-3 + i * 4, 11], [-6 + i * 5, -11]], '#a7b584', 2);
      line(c, [[-4 + i * 5, -3], [-10 + i * 5, -9]], '#899a6c', 2);
    }
    line(c, [[-5, 5], [8, 3]], '#dfbe80', 3);
  } else if (kind === 'essence') {
    c.shadowColor = '#daa669'; c.shadowBlur = 12;
    c.fillStyle = '#d0ab73'; c.beginPath(); c.moveTo(0, -14); c.lineTo(8, 0); c.lineTo(0, 12); c.lineTo(-8, 0); c.closePath(); c.fill();
    line(c, [[0, -8], [0, 5]], '#fae1a1', 2);
  } else if (kind === 'campfire') {
    line(c, [[-10, 9], [10, 4]], '#a2835b', 4); line(c, [[-10, 4], [10, 9]], '#a2835b', 4); fire(c, 0, 6, 1.3, 0.48);
  } else if (kind === 'torch') {
    line(c, [[-3, 11], [2, -5]], '#b99b67', 4); fire(c, 2, -5, 1.3, 0.36);
  } else if (kind === 'wall') {
    for (let i = -1; i <= 1; i++) line(c, [[i * 8, 10], [i * 8, -12]], '#a28c63', 5);
    line(c, [[-12, 2], [12, 2]], '#d1b37b', 3);
  }
  c.restore();
}
function key(c, label, x, y, width = 25) {
  c.strokeStyle = '#c0c3a85c'; c.lineWidth = 1; c.strokeRect(x, y - 16, width, 23);
  text(c, label, x + width / 2, y, 11, '#d5d9be', 'center');
}
function bar(c, x, y, value, label, color, symbol) {
  text(c, symbol, x, y + 15, 23, color, 'left', 'Georgia');
  tracked(c, label, x + 30, y, 9, '#b8c3ae', 1.5);
  text(c, `${Math.ceil(Math.max(0, value))} / 100`, x + 216, y, 10, '#d3d6bc', 'right');
  c.fillStyle = '#081d21'; c.fillRect(x + 30, y + 9, 187, 7);
  c.fillStyle = color; c.fillRect(x + 30, y + 9, 187 * Math.max(0, value) / 100, 7);
  c.fillStyle = '#ffffff22'; c.fillRect(x + 30, y + 9, 187 * Math.max(0, value) / 100, 2);
}
function title(c, game, w, h) {
  const veil = c.createLinearGradient(0, 0, w * 0.85, 0);
  veil.addColorStop(0, '#0c2027fc'); veil.addColorStop(0.46, '#10272bf5'); veil.addColorStop(0.74, '#132b3066'); veil.addColorStop(1, '#10232a00');
  c.fillStyle = veil; c.fillRect(0, 0, w, h);
  const left = 78, top = Math.max(145, h * 0.215);
  fire(c, 90, 65, game.visualTime, 0.5);
  tracked(c, 'THE KEEPER’S JOURNAL', 116, 61, 10, '#b7bda1', 2.2);
  line(c, [[78, 91], [315, 91]], '#71827455');
  tracked(c, 'A TWILIGHT SURVIVAL TALE', left + 3, top, 11, '#d3b77e', 2.8);
  text(c, 'EMBER', left - 4, top + 110, 112, '#f0e4c8', 'left', 'Georgia');
  text(c, 'WATCH', left - 4, top + 207, 112, '#f0e4c8', 'left', 'Georgia');
  line(c, [[left + 3, top + 235], [left + 68, top + 235]], '#d4aa69', 2);
  text(c, 'Keep the light alive.', left + 3, top + 277, 26, '#d4bd92', 'left', 'Georgia');
  text(c, 'A small island. A fading sun. And you,', left + 3, top + 317, 15, '#a9b9ab');
  text(c, 'the last warm thing between the dark and dawn.', left + 3, top + 341, 15, '#a9b9ab');
  const by = top + 378;
  game.startButton = { x: left, y: by, width: 332, height: 58 };
  c.fillStyle = '#d5b17b'; c.fillRect(left, by, 332, 58);
  tracked(c, 'BEGIN YOUR WATCH', left + 24, by + 34, 11, '#213033', 2);
  text(c, '↵', left + 299, by + 38, 25, '#35423c', 'center');
  text(c, 'ENTER OR CLICK TO BEGIN', left + 166, by + 82, 9, '#96a998', 'center');
  const foot = h - 88;
  line(c, [[left, foot - 28], [513, foot - 28]], '#97a38b44');
  for (const [x, k, label] of [[left, 'WASD', 'Explore'], [left + 156, 'E', 'Gather'], [left + 294, 'B', 'Build']]) {
    key(c, k, x, foot, k === 'WASD' ? 46 : 25);
    text(c, label, x + (k === 'WASD' ? 58 : 38), foot, 12, '#b6c1aa');
  }
  tracked(c, 'GATHER. BUILD. ENDURE.', w - 359, h - 68, 10, '#d6c59a', 2);
  text(c, 'Every dawn is a small victory.', w - 78, h - 43, 15, '#a6b5a0', 'right', 'Georgia');
  const sx = (1135 - game.renderer.camera.x) * game.renderer.camera.zoom;
  const sy = (977 - game.renderer.camera.y) * game.renderer.camera.zoom;
  line(c, [[sx + 10, sy - 77], [sx + 50, sy - 119], [sx + 162, sy - 119]], '#dbbc7877');
  tracked(c, 'YOUR FIRST LIGHT', sx + 59, sy - 129, 9, '#e5d2a2', 1.5);
  text(c, 'A refuge from what follows.', sx + 59, sy - 103, 11, '#c5cfb2');
  tracked(c, '01 / THE ARRIVAL', w - 250, 61, 10, '#d2c7a4', 1.8);
}
export function drawHUD(c, game, dimensions) {
  const { width: w, height: h } = dimensions;
  c.save();
  if (game.mode === 'title') { title(c, game, w, h); c.restore(); return; }
  const p = game.player;
  panel(c, 28, 26, 276, 111);
  bar(c, 46, 52, p.hp, 'VITALITY', '#ba7968', '♡');
  bar(c, 46, 98, p.hunger, 'NOURISHMENT', '#c8ad6d', '◒');
  // The dial makes the approaching night visible even without reading a number.
  const cx = w / 2, cy = 66;
  ellipse(c, cx, cy, 45, 45, '#10262be6');
  c.strokeStyle = '#c4bd8b66'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, 38, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    line(c, [[cx + Math.cos(a) * 33, cy + Math.sin(a) * 33], [cx + Math.cos(a) * 36, cy + Math.sin(a) * 36]], '#aeb193');
  }
  const a = game.phase * Math.PI * 2 - Math.PI / 2;
  line(c, [[cx, cy], [cx + Math.cos(a) * 27, cy + Math.sin(a) * 27]], '#d6b57d', 1.5);
  ellipse(c, cx, cy, 3, 3, '#d8b780');
  text(c, nightAt(game.phase) ? '☾' : '☀', cx, cy + 8, 26, '#e1c48c', 'center', 'Georgia');
  tracked(c, `DAY ${String(game.day).padStart(2, '0')}`, cx + 62, 60, 15, '#e9dfbd', 2);
  const state = nightAt(game.phase) ? 'The Shades are here' : game.phase > 0.52 ? 'Dusk approaches' : game.phase < 0.28 ? 'A new beginning' : 'The quiet hours';
  text(c, state, cx + 62, 83, 11, '#b7c2a6');
  const watchedFire = game.world.structures.filter(s => s.kind === 'campfire')
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  const hasFire = watchedFire && watchedFire.fuel > 0;
  panel(c, w - 300, 26, 272, watchedFire ? 140 : 92);
  tracked(c, 'THE WATCH', w - 280, 51, 9, '#d1b580', 2);
  text(c, hasFire ? 'Keep the embers fed' : watchedFire ? 'Cold ash. Rekindle your refuge.' : 'Build a campfire before dusk', w - 280, 76, 17, '#e1dbc0', 'left', 'Georgia');
  text(c, watchedFire ? 'E near the fire · 1 wood adds 45s' : '5 wood + 3 stone · B to craft', w - 280, 98, 11, '#9fb29e');
  if (watchedFire) {
    text(c, `Nearest fire · health ${Math.ceil(watchedFire.hp)}%`, w - 280, 116, 10, '#afbaa5');
    c.fillStyle = '#081d21'; c.fillRect(w - 280, 121, 232, 4);
    c.fillStyle = '#95aa81'; c.fillRect(w - 280, 121, 232 * watchedFire.hp / 100, 4);
    c.fillStyle = '#081d21'; c.fillRect(w - 280, 131, 232, 3);
    c.fillStyle = watchedFire.fuel < 30 ? '#d38c64' : '#ddba77';
    c.fillRect(w - 280, 131, 232 * Math.min(1, watchedFire.fuel / 180), 3);
    text(c, `Fuel ${Math.ceil(watchedFire.fuel)}s${game.rain ? ' · rain ×1.22 drain' : ''}`, w - 280, 152, 10, '#c6b68d');
  }
  if (game.rain && !watchedFire) text(c, 'DRIZZLE / fires burn faster', w - 30, 141, 10, '#a7bfc0', 'right');
  const slot = 78, gap = 8, total = ITEMS.length * (slot + gap) - gap, ix = (w - total) / 2;
  for (let i = 0; i < ITEMS.length; i++) {
    const x = ix + i * (slot + gap), y = h - 112;
    panel(c, x, y, slot, 78, i === 4 ? '#bc9b6744' : '#9fad8540');
    icon(c, ITEMS[i], x + 26, y + 30, 1.04);
    text(c, `${p.inventory[ITEMS[i]]}`, x + 61, y + 39, 21, p.inventory[ITEMS[i]] ? '#e9dfbd' : '#738979', 'center', 'Georgia');
    text(c, ITEMS[i].toUpperCase(), x + slot / 2, y + 65, 8, '#b8c2aa', 'center');
  }
  tracked(c, 'SATCHEL', ix, h - 126, 8, '#bdc7a9', 1.6);
  key(c, 'Q', ix + total - 89, h - 127, 20); text(c, 'Eat berry', ix + total - 62, h - 127, 10, '#bec8ad');
  key(c, 'WASD', 30, h - 73, 43); text(c, 'Move', 84, h - 73, 11, '#bbc7b1');
  key(c, 'E', 30, h - 39, 25); text(c, 'Gather / tend fire', 66, h - 39, 11, '#bbc7b1');
  key(c, 'SPACE', 186, h - 73, 48); text(c, 'Swing', 246, h - 73, 11, '#bbc7b1');
  text(c, 'Mouse to aim · P pause', 187, h - 39, 10, '#9baf9c');
  panel(c, w - 224, h - 96, 196, 60, '#c4a57166');
  key(c, 'B', w - 207, h - 62, 27);
  tracked(c, game.buildMode ? 'CLOSE CRAFTING' : 'BUILD & CRAFT', w - 166, h - 62, 9, '#e1c28c', 1.1);
  const message = game.messages.at(-1);
  if (message && message.life > 0 && !game.buildMode) {
    const color = message.color === 'gold' ? '#e4c78e' : message.color === 'red' ? '#e5a08c' : '#d6dfbf';
    c.font = '15px Georgia';
    const tw = c.measureText(message.text).width;
    c.globalAlpha = Math.min(1, message.life);
    panel(c, w / 2 - tw / 2 - 24, h - 196, tw + 48, 44);
    text(c, message.text, w / 2, h - 168, 15, color, 'center', 'Georgia');
    c.globalAlpha = 1;
  }
  if (game.buildMode) drawBuild(c, game, w, h);
  if (game.dawnBanner > 0 && game.mode === 'playing') {
    c.save(); c.globalAlpha = Math.min(1, game.dawnBanner, (4 - game.dawnBanner) * 3);
    panel(c, w / 2 - 235, 155, 470, 76, '#d6bd7e88');
    text(c, `Day ${game.day} — you endured`, w / 2, 203, 30, '#efdfb1', 'center', 'Georgia');
    c.restore();
  }
  if (game.mode === 'dead' || game.paused) {
    c.fillStyle = '#081a23cc'; c.fillRect(0, 0, w, h);
    const dead = game.mode === 'dead';
    fire(c, w / 2, h / 2 - 117, game.visualTime, 0.9);
    tracked(c, dead ? 'THE WATCH HAS ENDED' : 'A MOMENT OF STILLNESS', w / 2 - (dead ? 114 : 147), h / 2 - 61, 11, '#c9ab78', 2);
    text(c, dead ? 'Even embers rest.' : 'The island can wait.', w / 2, h / 2 + 5, 52, '#ede0bd', 'center', 'Georgia');
    if (dead) {
      const stats = p.stats;
      text(c, `${stats.daysSurvived} days survived   ·   ${stats.shadesTurned} Shades turned away   ·   ${stats.woodGathered} wood gathered`, w / 2, h / 2 + 55, 16, '#b5c1a7', 'center', 'Georgia');
      game.restartButton = { x: w / 2 - 170, y: h / 2 + 88, width: 340, height: 54 };
      c.fillStyle = '#d5b17b'; c.fillRect(game.restartButton.x, game.restartButton.y, 340, 54);
      text(c, 'KEEP WATCH AGAIN', w / 2, h / 2 + 121, 13, '#213033', 'center');
      text(c, 'R / ENTER TO RESTART', w / 2, h / 2 + 170, 10, '#e0c18b', 'center');
    } else {
      text(c, 'Take a breath. Your fire is safe for now.', w / 2, h / 2 + 50, 17, '#b5c1a7', 'center', 'Georgia');
      text(c, 'PRESS P TO RETURN', w / 2, h / 2 + 111, 11, '#e0c18b', 'center');
    }
  }
  c.restore();
}
function drawBuild(c, game, w, h) {
  const x = w - 358, y = 170;
  panel(c, x, y, 330, 407, '#d2b37788');
  tracked(c, 'BY YOUR OWN HAND', x + 22, y + 29, 9, '#c4a979', 1.8);
  text(c, 'Build a little hope.', x + 22, y + 62, 24, '#e5dabc', 'left', 'Georgia');
  game.recipeButtons = [];
  RECIPES.forEach((recipe, i) => {
    const ry = y + 82 + i * 65;
    game.recipeButtons.push({ x: x + 12, y: ry, width: 306, height: 59 });
    if (i === game.recipe) {
      c.fillStyle = '#d7b4741d'; c.fillRect(x + 12, ry, 306, 59);
      c.fillStyle = '#d0ab74'; c.fillRect(x + 12, ry, 2, 59);
    }
    key(c, String(i + 1), x + 24, ry + 30, 21);
    icon(c, recipe.kind, x + 72, ry + 28, 0.85);
    text(c, recipe.name, x + 100, ry + 23, 17, '#e1d7b8', 'left', 'Georgia');
    const cost = Object.entries(recipe.cost).map(([k, n]) => `${n} ${k}`).join(' · ');
    text(c, cost, x + 100, ry + 44, 10, affordable(game.player, recipe) ? '#aebe97' : '#bb8270');
  });
  text(c, RECIPES[game.recipe].description, x + 22, y + 365, 11, '#c9c7a6');
  text(c, 'Click to craft / place · Esc to close', x + 22, y + 389, 10, '#9bac99');
}
