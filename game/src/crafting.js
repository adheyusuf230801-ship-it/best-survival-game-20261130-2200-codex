import { COSTS, distance } from './config.js';

export const RECIPES = [
  { name: 'Campfire', kind: 'campfire', cost: COSTS[0], description: '150s of refuge. Feed wood to keep Shades back.' },
  { name: 'Torch', kind: 'torch', cost: COSTS[1], description: 'A small light to mark your path.' },
  { name: 'Wall', kind: 'wall', cost: COSTS[2], description: 'A sturdy barrier. Buys you time.' },
  { name: 'Berry Mash', kind: 'meal', cost: COSTS[3], description: 'Restore 60 hunger and 15 health.' },
];
export const affordable = (p, recipe) => Object.entries(recipe.cost).every(([item, n]) => p.inventory[item] >= n);
export function placement(game, x, y) {
  const kind = RECIPES[game.recipe].kind;
  if (kind === 'meal') return { valid: true, x, y };
  x = Math.round(x / 24) * 24; y = Math.round(y / 24) * 24;
  const point = { x, y };
  const valid = distance(point, game.player) < 150 && distance(point, game.player) > 27
    && game.world.terrain(x, y) !== 'water'
    && !game.world.structures.some(s => distance(s, point) < 55)
    && !game.world.objects.some(o => o.amount > 0 && o.kind !== 'flower' && distance(o, point) < 36);
  return { valid, x, y };
}
export function craft(game, x, y) {
  const recipe = RECIPES[game.recipe], p = game.player;
  if (!affordable(p, recipe)) { game.message('More supplies needed. Gather with E.', 'red'); return; }
  const spot = placement(game, x, y);
  if (!spot.valid) { game.message('Choose clear land within the dotted circle.'); return; }
  for (const [item, amount] of Object.entries(recipe.cost)) p.inventory[item] -= amount;
  if (recipe.kind === 'meal') {
    p.hunger = Math.min(100, p.hunger + 60); p.hp = Math.min(100, p.hp + 15);
    game.message('Berry mash. A meal worth slowing down for.', 'gold');
  } else {
    game.world.structures.push({ kind: recipe.kind, x: spot.x, y: spot.y, hp: 100, fuel: recipe.kind === 'campfire' ? 150 : 110 });
    game.message(`${recipe.name} built.${recipe.kind === 'wall' ? '' : ' E nearby to feed it wood.'}`, 'gold');
  }
}
