import { makeShade } from './creatures.js';

export function shotOptions() {
  const query = new URLSearchParams(location.search);
  const number = Number(query.get('seed') ?? 1);
  return { seed: Number.isFinite(number) ? number >>> 0 : 1, shot: ['start', 'play', 'night'].includes(query.get('shot')) ? query.get('shot') : null };
}
export function setupShot(game, shot) {
  if (shot === 'start') { game.mode = 'title'; game.time = 36; return; }
  if (!shot) return;
  game.mode = 'playing';
  game.time = shot === 'night' ? 139 : 72;
  const p = game.player;
  p.x = 1212; p.y = 1015; p.aim = -0.5;
  Object.assign(p.inventory, { wood: 14, stone: 8, berries: 6, fiber: 4, essence: shot === 'night' ? 2 : 0 });
  game.world.structures.push({ kind: 'campfire', x: 1135, y: 977, hp: 100, fuel: 125 }, { kind: 'wall', x: 1296, y: 1080, hp: 100, fuel: 0 });
  game.world.objects.find(o => o.kind === 'bush' && o.x === 1095).amount = 1;
  if (shot === 'night') {
    p.hunger = 24; p.hp = 76;
    game.creatures.push(makeShade(1390, 950, 0.3), makeShade(1305, 829, 0.8));
    for (const s of game.creatures) s.angle = Math.atan2(p.y - s.y, p.x - s.x);
    game.message('The fire is your refuge. Keep it burning.', 'gold');
  } else game.message('A little shelter. A little hope.', 'gold');
}
export function markShotReady() { window.__shotReady = true; }
