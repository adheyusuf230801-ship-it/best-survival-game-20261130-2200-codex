import { PLAYER, ITEMS, distance } from './config.js';
import { canWalk, nearestObject } from './world.js';
import { sounds } from './audio.js';
import { floatingText, particles } from './render.js';

export function createPlayer() {
  return { x: 1200, y: 1000, hp: 100, hunger: 100, inventory: Object.fromEntries(ITEMS.map(k => [k, 0])), stats: { daysSurvived: 0, shadesTurned: 0, woodGathered: 0 }, aim: 0.6, swing: 0, cooldown: 0, gatherCooldown: 0, hurt: 0, step: 0, moving: false };
}
export function movePlayer(player, world, input, dt) {
  let x = Number(input.down('KeyD', 'ArrowRight')) - Number(input.down('KeyA', 'ArrowLeft'));
  let y = Number(input.down('KeyS', 'ArrowDown')) - Number(input.down('KeyW', 'ArrowUp'));
  const length = Math.hypot(x, y);
  player.moving = length > 0;
  if (length) {
    x *= PLAYER.speed * dt / length; y *= PLAYER.speed * dt / length;
    if (canWalk(world, player.x + x, player.y)) player.x += x;
    if (canWalk(world, player.x, player.y + y)) player.y += y;
    player.step += dt * 10;
  }
  player.cooldown = Math.max(0, player.cooldown - dt);
  player.swing = Math.max(0, player.swing - dt);
  player.hurt = Math.max(0, player.hurt - dt);
  player.gatherCooldown = Math.max(0, player.gatherCooldown - dt);
  player.hunger = Math.max(0, player.hunger - PLAYER.hungerDrain * dt);
  if (player.hunger <= 0) player.hp -= PLAYER.starvingDamage * dt;
  if (player.hunger > 70) player.hp = Math.min(100, player.hp + dt * 0.7);
}
export function gather(game) {
  const p = game.player;
  if (p.gatherCooldown > 0) return;
  const fire = game.world.structures.find(s => s.kind !== 'wall' && distance(p, s) < 68);
  if (fire && p.inventory.wood > 0) {
    p.inventory.wood--; fire.fuel += 45; p.gatherCooldown = 0.5;
    sounds.fire(); floatingText(game, fire.x, fire.y - 20, '+45s Fuel');
    game.message('The flame holds. +45s of light', 'gold'); return;
  }
  const o = nearestObject(game.world, p);
  if (!o) { p.gatherCooldown = 0.5; game.message('Get closer to a tree, rock, bush or wildflower.'); return; }
  const item = { pine: 'wood', rock: 'stone', bush: 'berries', flower: 'fiber' }[o.kind];
  o.amount--; o.regrow = 0; p.inventory[item]++; p.gatherCooldown = 0.38;
  if (item === 'wood') p.stats.woodGathered++;
  sounds.gather();
  floatingText(game, o.x, o.y - 25, '+1 ' + { wood: 'Wood', stone: 'Stone', berries: 'Berry', fiber: 'Fiber' }[item]);
  particles(game, o.x, o.y - 15, '#ddc28a');
}
export function eat(game) {
  const p = game.player;
  if (!p.inventory.berries) { game.message('Find the red berry bushes. E to pick.'); return; }
  if (p.hunger >= 100) { game.message('You are already full.'); return; }
  p.inventory.berries--; p.hunger = Math.min(100, p.hunger + 16);
  game.message('A little sweetness. +16 hunger');
}
export function swing(game) {
  const p = game.player;
  if (p.cooldown > 0) return;
  p.cooldown = 0.42; p.swing = 0.22;
  sounds.swing();
  for (const shade of game.creatures) {
    if (shade.hp <= 0) continue;
    const angle = Math.atan2(shade.y - p.y, shade.x - p.x);
    const delta = Math.atan2(Math.sin(angle - p.aim), Math.cos(angle - p.aim));
    if (distance(p, shade) < PLAYER.swingReach && Math.abs(delta) < 1.25) {
      shade.hp -= PLAYER.swingDamage; shade.hit = 0.18;
      sounds.hit(); particles(game, shade.x, shade.y, '#f4e9cf');
      const x = Math.cos(angle) * 20, y = Math.sin(angle) * 20;
      if (canWalk(game.world, shade.x + x, shade.y + y)) { shade.x += x; shade.y += y; }
      if (shade.hp <= 0) {
        p.inventory.essence++;
        p.stats.shadesTurned++;
        sounds.pickup(); floatingText(game, shade.x, shade.y, '+1 Essence');
      }
    }
  }
}
