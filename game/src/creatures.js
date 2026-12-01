import { distance, nightAt } from './config.js';
import { canWalk } from './world.js';
import { sounds } from './audio.js';

export function makeShade(x, y, variant = 0) {
  return { x, y, hp: 48, bite: 0.8, hit: 0, angle: 0, step: variant * 6, variant };
}
export function updateCreatures(game, dt) {
  const night = nightAt(game.phase), p = game.player;
  if (!night) {
    p.stats.shadesTurned += game.creatures.filter(s => s.hp > 0).length;
    game.creatures.length = 0; game.spawnTimer = 3;
    return;
  }
  game.spawnTimer -= dt;
  if (game.spawnTimer <= 0 && game.creatures.length < Math.min(10, 3 + game.day)) {
    const edge = game.world.edges[Math.floor(game.world.rng() * game.world.edges.length)];
    if (edge) { game.creatures.push(makeShade(edge.x, edge.y, game.world.rng())); sounds.shade(); }
    game.spawnTimer = Math.max(4, 13 - game.day);
  }
  for (const s of game.creatures) {
    if (s.hp <= 0) continue;
    s.bite -= dt; s.hit = Math.max(0, s.hit - dt); s.step += dt * 9;
    let dx = p.x - s.x, dy = p.y - s.y;
    for (const f of game.world.structures) {
      if (f.kind === 'wall' || f.fuel <= 0) continue;
      const d = distance(f, s), radius = f.kind === 'campfire' ? 155 : 100;
      if (d < radius) {
        dx += (s.x - f.x) / Math.max(d, 1) * 560;
        dy += (s.y - f.y) / Math.max(d, 1) * 560;
        if (d < 45) { s.hp -= dt * 8; if (s.hp <= 0) p.stats.shadesTurned++; }
      }
    }
    const length = Math.hypot(dx, dy) || 1;
    s.angle = Math.atan2(dy, dx);
    const speed = (62 + game.day * 4) * dt;
    const nx = s.x + dx / length * speed, ny = s.y + dy / length * speed;
    if (canWalk(game.world, nx, s.y, 9)) s.x = nx;
    if (canWalk(game.world, s.x, ny, 9)) s.y = ny;
    const wall = game.world.structures.find(w => w.kind === 'wall' && distance(w, s) < 48);
    if (wall && s.bite <= 0) { wall.hp -= 12; s.bite = 1.2; }
    if (distance(s, p) < 29 && s.bite <= 0) {
      p.hp -= 13; p.hurt = 0.35; s.bite = 1.1;
      game.shake = 0.18; sounds.hit();
      game.message('A Shade bites. Face it and swing!', 'red');
    }
  }
  game.creatures = game.creatures.filter(s => s.hp > 0);
}
