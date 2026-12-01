import { COLORS, distance, nightAt } from './config.js';
import { nearestObject } from './world.js';
import { placement, RECIPES } from './crafting.js';

export function floatingText(game, x, y, text) {
  game.floaters.push({ x, y, text, life: 1.4 });
}
export function particles(game, x, y, color) {
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.399 + game.visualTime;
    game.particles.push({ x, y, vx: Math.cos(angle) * 32, vy: Math.sin(angle) * 30 - 22, color, life: .45 });
  }
}

export function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
export function line(c, points, color, width = 1) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
}
function polygon(c, points, color, stroke) {
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  c.fillStyle = color; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); }
}
export function fire(c, x, y, time, size = 1) {
  c.save(); c.translate(x, y); c.scale(size, size);
  const glow = c.createRadialGradient(0, -8, 1, 0, -8, 78);
  glow.addColorStop(0, '#e6a44a44'); glow.addColorStop(1, '#e6a44a00');
  ellipse(c, 0, -8, 78, 59, glow);
  const sway = Math.sin(time * 9) * 4;
  polygon(c, [[-14, 0], [-16, -15], [-7, -30], [-5, -19], [sway + 3, -49], [10, -30], [12, -17], [17, -23], [18, -7], [10, 3]], '#e38a46');
  polygon(c, [[-9, 0], [-8, -17], [-2, -12], [sway + 3, -32], [9, -11], [8, 2]], '#f2be6f');
  polygon(c, [[-3, 1], [-3, -10], [2, -18], [5, -6], [4, 2]], '#fff0b3');
  for (let i = 0; i < 8; i++) {
    const age = (time * (0.4 + i * 0.014) + i * 0.137) % 1;
    c.globalAlpha = (1 - age) * 0.8;
    ellipse(c, Math.sin(i * 8 + age * 4) * 15, -20 - age * 77, 1.2, 2, '#f1c57d');
  }
  c.restore();
}
export function drawObject(c, o, time) {
  c.save(); c.translate(o.x, o.y);
  const v = o.variant;
  if (o.kind === 'pine') {
    ellipse(c, 8, 8, o.amount ? 35 : 17, 10, '#102f3038');
    polygon(c, [[-7, 7], [-5, -63], [4, -65], [8, 7]], '#655b43', '#34483d');
    line(c, [[-2, 4], [0, -60]], '#a28b5c', 2);
    if (o.amount > 0) {
      const sway = Math.sin(time * 1.3 + v * 10) * 1.4;
      for (let tier = 0; tier < 4; tier++) {
        const y = -24 - tier * 23, width = 45 - tier * 9;
        polygon(c, [[-width, y + 5], [-width * 0.6, y - 12], [-width * 0.7, y - 11], [sway, y - 51], [width * 0.63, y - 13], [width * 0.53, y - 13], [width, y + 4], [width * 0.42, y + 2], [width * 0.54, y + 8], [0, y + 3], [-width * 0.6, y + 11], [-width * 0.46, y + 4]], ['#294c43', '#31574a', '#365d4c', '#406552'][tier]);
        line(c, [[-width + 6, y + 2], [-9, y - 12], [sway, y - 44]], '#63826655', 1.5);
        line(c, [[4, y - 22], [width - 7, y + 1]], '#132f3433', 2);
      }
    } else ellipse(c, 0, -9, 8, 4, '#b29b70');
  } else if (o.kind === 'rock') {
    ellipse(c, 5, 7, 28, 10, '#203d3c44');
    const scale = o.amount ? 1 : 0.5; c.scale(scale, scale);
    polygon(c, [[-25, 1], [-23, -16], [-8, -29], [12, -25], [26, -8], [23, 5], [2, 9]], '#747e73', '#465e57');
    polygon(c, [[-23, -16], [-8, -29], [12, -25], [6, -11], [-8, -6]], '#96a095');
    polygon(c, [[6, -11], [12, -25], [26, -8], [23, 5]], '#5c7068');
    line(c, [[-17, 0], [-8, -6], [6, -11]], '#b9bb9b77', 1.5);
    line(c, [[10, 1], [17, -2]], '#b7bf9d', 2);
    ellipse(c, -14, 3, 7, 3, '#677c50');
  } else if (o.kind === 'bush') {
    ellipse(c, 0, 7, 26, 9, '#193c3340');
    for (let i = 0; i < 7; i++) {
      const x = Math.sin(i * 2.4) * 19, y = -10 + Math.cos(i * 2.4) * 9;
      ellipse(c, x, y, 12, 10, i % 2 ? '#3b6547' : '#486e4b');
      line(c, [[x - 3, y + 1], [x + 3, y - 4]], '#799263', 1.3);
    }
    for (let i = 0; i < o.amount * 3; i++) {
      const x = Math.sin(i * 2.7) * 21, y = -15 + Math.cos(i * 3.7) * 8;
      ellipse(c, x, y, 3.7, 3.7, '#b26660'); ellipse(c, x - 1, y - 1.1, 1.1, 1, '#e0a180');
    }
  } else {
    for (let i = 0; i < (o.amount ? 7 : 2); i++) {
      const x = Math.sin(i * 2.4 + v) * 15, y = Math.cos(i * 4) * 8;
      line(c, [[x - 3, 4], [x, y - 20]], '#7d9564', 1.4);
      line(c, [[x, y - 8], [x - 6, y - 12]], '#97a272', 2);
      if (o.amount) {
        for (let k = 0; k < 5; k++) ellipse(c, x + Math.cos(k * 1.26) * 3, y - 21 + Math.sin(k * 1.26) * 3, 2.5, 2, '#d1c89b');
        ellipse(c, x, y - 21, 1.7, 1.7, '#c69e61');
      }
    }
  }
  c.restore();
}
export function drawStructure(c, s, time) {
  c.save(); c.translate(s.x, s.y);
  if (s.kind === 'campfire') {
    ellipse(c, 1, 4, 33, 19, '#24352f66');
    ellipse(c, 0, 0, 25, 13, '#514d3b');
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      ellipse(c, Math.cos(a) * 27, Math.sin(a) * 14, 6.5, 4.5, i % 2 ? '#a3a18b' : '#7d897d');
    }
    line(c, [[-15, -1], [14, 7]], '#654937', 7);
    line(c, [[-14, 7], [13, -5]], '#926c46', 7);
    if (s.fuel > 0) fire(c, 0, 0, time);
    else {
      ellipse(c, 0, 0, 20, 9, '#777c75');
      line(c, [[-14, -1], [14, 5]], '#3e4443', 5);
      line(c, [[-12, 5], [12, -4]], '#555c59', 4);
    }
  } else if (s.kind === 'torch') {
    ellipse(c, 2, 5, 13, 5, '#152c2c44');
    line(c, [[0, 2], [0, -38]], '#8c714b', 5);
    line(c, [[-4, -32], [4, -32]], '#cfb27b', 4);
    if (s.fuel > 0) fire(c, 0, -37, time, 0.6);
  } else {
    ellipse(c, 2, 4, 37, 9, '#19332e44');
    for (let i = -2; i <= 2; i++) {
      polygon(c, [[i * 12 - 5, 3], [i * 12 - 5, -34], [i * 12, -41], [i * 12 + 5, -35], [i * 12 + 5, 3]], '#8e7955', '#4c5140');
      line(c, [[i * 12 - 2, -30], [i * 12 - 2, -3]], '#b09b69', 1.5);
    }
    line(c, [[-29, -22], [29, -22]], '#5c5140', 5);
    line(c, [[-29, -8], [29, -8]], '#5c5140', 5);
  }
  c.restore();
}
export function drawKeeper(c, p, time) {
  c.save(); c.translate(p.x, p.y);
  ellipse(c, 1, 7, 18, 7, '#112f3455');
  const stride = p.moving ? Math.sin(p.step) * 4 : 0;
  line(c, [[-5, -5], [-7, 6 + stride]], '#272e31', 6);
  line(c, [[5, -5], [7, 6 - stride]], '#272e31', 6);
  polygon(c, [[-9, -29], [-14, -9], [-10, 0], [10, 0], [14, -10], [8, -29]], p.hurt > 0 ? '#dba58c' : '#b57249', '#614b3c');
  polygon(c, [[-9, -28], [-14, -9], [-10, 0], [-3, -3], [-3, -26]], '#8d5c42');
  line(c, [[-10, -7], [10, -7]], '#dab37a', 2);
  ellipse(c, 0, -32, 9.2, 10, '#dbc19b');
  polygon(c, [[-9, -31], [-10, -39], [-3, -46], [7, -42], [10, -34], [3, -37], [-4, -35]], '#49463b');
  polygon(c, [[-10, -29], [1, -26], [10, -30], [8, -23], [-5, -22]], '#e0ad67');
  line(c, [[-7, -25], [-13, -16], [-18, -19]], '#d5a269', 4);
  const angle = p.aim + (p.swing ? -1.2 + p.swing * 10 : 0);
  const hx = Math.cos(angle) * 14, hy = Math.sin(angle) * 8 - 15;
  line(c, [[6, -23], [hx, hy]], '#c28a5a', 7);
  ellipse(c, hx, hy, 4, 4, '#d8b78c');
  line(c, [[hx, hy], [hx + Math.cos(angle) * 27, hy + Math.sin(angle) * 27]], '#6b5740', 6);
  line(c, [[hx + Math.cos(angle) * 21, hy + Math.sin(angle) * 21], [hx + Math.cos(angle) * 30, hy + Math.sin(angle) * 30]], '#9b8457', 8);
  if (p.swing) {
    const end = p.aim - 1.2 + p.swing * 10;
    for (let i = 0; i < 4; i++) {
      c.globalAlpha = (1 - i / 4) * Math.min(1, p.swing / .06);
      c.strokeStyle = '#f1d79b'; c.lineWidth = 3 - i * .5;
      c.beginPath(); c.arc(0, -10, 49 + i, end, end + .55 + i * .15); c.stroke();
    }
  }
  c.restore();
}
export function drawShade(c, s) {
  c.save(); c.translate(s.x, s.y); c.rotate(s.angle);
  const gait = Math.sin(s.step) * 4;
  ellipse(c, 0, 6, 27, 10, '#0a172677');
  line(c, [[-17, 0], [-32, -4], [-40, -13]], '#1e2938', 6);
  for (const [x, y] of [[-11, -9], [-11, 9], [12, -8], [12, 8]]) line(c, [[x, y], [x + (y > 0 ? gait : -gait), y * 1.8]], '#152331', 5);
  ellipse(c, 0, 0, 24, 12, s.hit ? '#fff7e7' : '#202c3a');
  polygon(c, [[4, -8], [8, -20], [16, -12], [22, -15], [27, -6], [36, -4], [36, 3], [24, 8], [13, 11], [8, 6]], s.hit ? '#fff7e7' : '#182432');
  line(c, [[-18, -6], [-5, -10], [6, -9]], '#3b4650', 2);
  c.shadowColor = '#ffb558'; c.shadowBlur = 14;
  ellipse(c, 23, -6, 3.3, 1.9, '#ffd087'); ellipse(c, 23, 5, 3.3, 1.9, '#ffd087');
  c.shadowBlur = 0; c.restore();
}

function makeGround(world) {
  const ground = document.createElement('canvas'); ground.width = 2400; ground.height = 2000;
  const c = ground.getContext('2d'); c.fillStyle = COLORS.water; c.fillRect(0, 0, 2400, 2000);
  for (const tile of world.tiles) {
    if (tile.kind === 'water') continue;
    ellipse(c, tile.x + 20, tile.y + 20, 43, 38, '#789089');
  }
  for (const tile of world.tiles) {
    if (tile.kind === 'water') continue;
    ellipse(c, tile.x + 20, tile.y + 20, 34, 32, '#a29d78');
  }
  for (const tile of world.tiles) {
    if (tile.kind !== 'grass') continue;
    ellipse(c, tile.x + 20, tile.y + 20, 33, 32, '#607755');
  }
  for (const tile of world.tiles) {
    if (tile.kind !== 'grass') continue;
    c.globalAlpha = 0.08 + tile.tint * 0.09;
    ellipse(c, tile.x + 20, tile.y + 20, 37, 34, tile.tint < 0.5 ? '#203f3e' : '#b2af72');
  }
  c.globalAlpha = 1;
  for (const d of world.decor) {
    const { x, y, n } = d;
    if (d.kind === 'grass') {
      if (n > 0.84) { ellipse(c, x + 5, y + 2, 2, 1, '#b6ad7a66'); }
    } else if (d.kind === 'sand') {
      ellipse(c, x, y, n * 2 + 0.5, 0.7, '#675f4e66');
    } else if (n > 0.5) {
      line(c, [[x, y], [x + 6 + n * 10, y]], '#76938c26', 1);
    }
  }
  return ground;
}

export function createRenderer(canvas, dimensions) {
  const c = canvas.getContext('2d', { alpha: false });
  const dark = document.createElement('canvas');
  let terrain = null, terrainWorld = null;
  const camera = { x: 0, y: 0, zoom: 1 };
  const toWorld = (x, y) => ({ x: x / camera.zoom + camera.x, y: y / camera.zoom + camera.y });
  function draw(game) {
    const { width: w, height: h } = dimensions, time = game.visualTime;
    const title = game.mode === 'title';
    camera.zoom = title ? 0.82 : 1.18;
    camera.x = game.player.x - w * (title ? 0.71 : 0.5) / camera.zoom;
    camera.y = game.player.y - h * (title ? 0.58 : 0.52) / camera.zoom;
    if (game.shake > 0) {
      camera.x += Math.sin(time * 143) * 2.5 / camera.zoom;
      camera.y += Math.cos(time * 117) * 2.5 / camera.zoom;
    }
    if (terrainWorld !== game.world) { terrain = makeGround(game.world); terrainWorld = game.world; }
    c.fillStyle = COLORS.deep; c.fillRect(0, 0, w, h);
    c.save(); c.scale(camera.zoom, camera.zoom); c.translate(-camera.x, -camera.y);
    c.drawImage(terrain, 0, 0);
    for (const tuft of game.world.grass) {
      if (tuft.x < camera.x - 10 || tuft.x > camera.x + w / camera.zoom + 10 || tuft.y < camera.y || tuft.y > camera.y + h / camera.zoom + 15) continue;
      const { x, y, n } = tuft, sway = Math.sin(time * 1.8 + x * .02 + y * .01) * 2;
      line(c, [[x - 3, y], [x - 5 + sway, y - 5 - n * 3], [x, y], [x + 1 + sway, y - 8], [x + 3, y]], n < .5 ? '#8a9b695e' : '#2b503e50');
    }
    for (let i = 0; i < 45; i++) {
      const x = (i * 181 + 11) % 2400, y = (i * 337 + 83) % 2000;
      if (game.world.terrain(x, y) !== 'water') continue;
      const shift = Math.sin(time * 0.7 + i) * 7;
      line(c, [[x + shift, y], [x + shift + 18, y], [x + shift + 24, y - 2]], '#a7c2af2c', 1.3);
    }
    // Old stepping stones in the keeper's clearing.
    for (let i = 0; i < 7; i++) {
      const x = 1180 + Math.sin(i * 0.6) * 23, y = 1100 + i * 26;
      ellipse(c, x, y, 13 + i % 3, 6, '#8f947459');
    }
    const objects = game.world.objects.filter(o => o.x > camera.x - 100 && o.x < camera.x + w / camera.zoom + 100 && o.y > camera.y - 40 && o.y < camera.y + h / camera.zoom + 150);
    const entities = objects.map(o => ({ y: o.y, draw: () => drawObject(c, o, time) }));
    for (const s of game.world.structures) entities.push({ y: s.y, draw: () => drawStructure(c, s, time) });
    for (const s of game.creatures) entities.push({ y: s.y, draw: () => drawShade(c, s) });
    entities.push({ y: game.player.y, draw: () => drawKeeper(c, game.player, time) });
    entities.sort((a, b) => a.y - b.y).forEach(e => e.draw());
    if (!nightAt(game.phase)) {
      for (let i = 0; i < 9; i++) {
        const x = ((i * 419 + time * 12) % 3100) - 350, y = (i * 283) % 2000;
        const shadow = c.createRadialGradient(x, y, 20, x, y, 245);
        shadow.addColorStop(0, '#142c3020'); shadow.addColorStop(1, '#142c3000');
        ellipse(c, x, y, 245, 150, shadow);
      }
    }
    c.restore();

    const phase = game.phase;
    const darkness = nightAt(phase) ? 0.79 : phase > 0.52 ? (phase - 0.52) / 0.14 * 0.62 : phase < 0.18 ? (0.18 - phase) / 0.1 * 0.6 : 0.03;
    dark.width = w; dark.height = h;
    const d = dark.getContext('2d');
    d.fillStyle = `rgba(8,18,35,${Math.min(0.82, darkness)})`; d.fillRect(0, 0, w, h);
    d.globalCompositeOperation = 'destination-out';
    const light = (x, y, radius, strength = 1) => {
      const sx = (x - camera.x) * camera.zoom, sy = (y - camera.y) * camera.zoom;
      const g = d.createRadialGradient(sx, sy, radius * 0.14, sx, sy, radius);
      g.addColorStop(0, `rgba(0,0,0,${strength})`); g.addColorStop(0.5, `rgba(0,0,0,${strength * 0.8})`); g.addColorStop(1, 'transparent');
      d.fillStyle = g; d.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
    };
    light(game.player.x, game.player.y, 140, 0.75);
    for (const s of game.world.structures) if (s.kind !== 'wall' && s.fuel > 0) light(s.x, s.y - 15, (s.kind === 'campfire' ? 265 : 180) + Math.sin(time * 6) * 4);
    c.drawImage(dark, 0, 0);
    // Repaint emissive eyes and fire above the darkness.
    c.save(); c.scale(camera.zoom, camera.zoom); c.translate(-camera.x, -camera.y);
    for (const s of game.world.structures) if (s.kind !== 'wall' && s.fuel > 0) fire(c, s.x, s.y - (s.kind === 'torch' ? 37 : 0), time, s.kind === 'torch' ? 0.6 : 1);
    for (const s of game.creatures) {
      c.save(); c.translate(s.x, s.y); c.rotate(s.angle);
      c.shadowColor = '#eeb064'; c.shadowBlur = 13;
      ellipse(c, 23, -6, 2.8, 1.5, '#ffd087'); ellipse(c, 23, 5, 2.8, 1.5, '#ffd087'); c.restore();
      if (s.hp < 48) {
        c.fillStyle = '#091923'; c.fillRect(s.x - 19, s.y - 33, 38, 5);
        c.fillStyle = '#c39179'; c.fillRect(s.x - 18, s.y - 32, 36 * Math.max(0, s.hp / 48), 3);
      }
    }
    if (nightAt(game.phase)) for (const s of game.world.structures) {
      if (s.kind === 'wall' || s.fuel <= 0) continue;
      for (let i = 0; i < 10; i++) {
        const a = i * 2.399 + time * .16;
        const x = s.x + Math.cos(a) * (45 + i * 7), y = s.y - 15 + Math.sin(a * 1.3 + i) * 65;
        c.save(); c.globalAlpha = .3 + .7 * Math.pow(Math.sin(time * 1.1 + i), 2);
        c.shadowColor = '#e4df89'; c.shadowBlur = 9; ellipse(c, x, y, 1.4, 1.4, '#e6e5a0'); c.restore();
      }
    }
    for (const p of game.particles) {
      c.save(); c.globalAlpha = p.life / .45; ellipse(c, p.x, p.y, 1.8, 1.8, p.color); c.restore();
    }
    if (game.buildMode) {
      c.setLineDash([3, 7]); c.strokeStyle = '#e6c88b66'; c.lineWidth = 1;
      c.beginPath(); c.arc(game.player.x, game.player.y, 150, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      const cursor = toWorld(game.input.mouse.x, game.input.mouse.y);
      const spot = placement(game, cursor.x, cursor.y);
      if (RECIPES[game.recipe].kind !== 'meal') {
        c.globalAlpha = 0.65;
        drawStructure(c, { ...spot, kind: RECIPES[game.recipe].kind, fuel: 1 }, time);
        c.globalAlpha = 1;
        ellipse(c, spot.x, spot.y + 10, 5, 3, spot.valid ? '#c7d4a0' : '#dd8067');
      }
    }
    if (game.mode === 'playing' && !game.buildMode) {
      const near = nearestObject(game.world, game.player);
      const target = game.world.structures.find(s => s.kind !== 'wall' && distance(s, game.player) < 68) ?? near;
      if (target) {
        const label = target.fuel !== undefined ? '[E] Feed fire · 1 wood' : `[E] ${ { pine: 'Chop pine', rock: 'Mine stone', bush: 'Pick berries', flower: 'Gather fiber' }[target.kind]}`;
        c.font = '12px Georgia'; c.textAlign = 'center';
        const tw = c.measureText(label).width;
        c.fillStyle = '#142a2ce8'; c.fillRect(target.x - tw / 2 - 10, target.y + 17, tw + 20, 25);
        c.fillStyle = '#e9dabb'; c.fillText(label, target.x, target.y + 34);
      }
    }
    c.font = 'bold 14px Georgia'; c.textAlign = 'center';
    for (const f of game.floaters) { c.globalAlpha = Math.min(1, f.life); c.fillStyle = '#f3d9a4'; c.fillText(f.text, f.x, f.y - (1.4 - f.life) * 27); }
    c.restore();
    if (game.rain) {
      c.strokeStyle = '#b8d5d133'; c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < 190; i++) {
        const x = (i * 83 + time * 100) % (w + 100) - 50;
        const y = (i * 137 + time * 510) % (h + 60) - 30;
        c.moveTo(x, y); c.lineTo(x - 5, y + 17);
      }
      c.stroke();
    }
    const vignette = c.createRadialGradient(w / 2, h * 0.48, h * 0.25, w / 2, h / 2, w * 0.66);
    vignette.addColorStop(0, '#081c2200'); vignette.addColorStop(1, '#08161e88'); c.fillStyle = vignette; c.fillRect(0, 0, w, h);
    return c;
  }
  return { draw, camera, toWorld };
}
