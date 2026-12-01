import { WORLD, distance } from './config.js';
import { mulberry32, noise } from './random.js';

export function createWorld(seed) {
  const rng = mulberry32(seed), tiles = [], objects = [], decor = [], edges = [];
  const center = { x: WORLD.width / 2, y: WORLD.height / 2 };
  const terrain = (x, y) => {
    const dx = (x - center.x) / 1020, dy = (y - center.y) / 820;
    const angle = Math.atan2(dy, dx);
    const edge = 0.91 + Math.sin(angle * 5 + seed) * 0.06 + (noise(x / 210, y / 210, seed) - 0.5) * 0.2;
    const radius = Math.hypot(dx, dy);
    return radius > edge ? 'water' : radius > edge - 0.105 ? 'sand' : 'grass';
  };
  for (let y = 0; y < WORLD.height; y += WORLD.tile) {
    for (let x = 0; x < WORLD.width; x += WORLD.tile) {
      const kind = terrain(x + 20, y + 20);
      tiles.push({ x, y, kind, tint: rng() });
      if (kind === 'sand' && terrain(x + 70, y + 20) === 'water') edges.push({ x: x + 20, y: y + 20 });
      for (let j = 0; j < 3; j++) decor.push({ x: x + rng() * 40, y: y + rng() * 40, kind, n: rng() });
    }
  }
  for (let i = 0; i < 390; i++) {
    const x = 160 + rng() * 2080, y = 140 + rng() * 1720;
    if (terrain(x, y) !== 'grass' || Math.hypot(x - center.x, y - center.y) < 112 || objects.some(o => Math.hypot(x - o.x, y - o.y) < 47)) continue;
    const n = rng(), kind = n < 0.46 ? 'pine' : n < 0.66 ? 'rock' : n < 0.83 ? 'bush' : 'flower';
    objects.push({ x, y, kind, amount: kind === 'pine' ? 5 : kind === 'rock' ? 4 : 3, max: kind === 'pine' ? 5 : kind === 'rock' ? 4 : 3, regrow: 0, variant: rng() });
  }
  // A dependable first clearing, independent of the island's random scatter.
  objects.push(
    { x: 1095, y: 1050, kind: 'bush', amount: 3, max: 3, regrow: 0, variant: 0.4 },
    { x: 1280, y: 1095, kind: 'flower', amount: 3, max: 3, regrow: 0, variant: 0.7 },
    { x: 1310, y: 950, kind: 'rock', amount: 4, max: 4, regrow: 0, variant: 0.2 },
    { x: 1095, y: 900, kind: 'pine', amount: 5, max: 5, regrow: 0, variant: 0.8 },
  );
  // Derive animation data after generation without consuming the layout RNG.
  const grass = decor.filter(d => d.kind === 'grass');
  return { seed, rng, tiles, objects, decor, grass, edges, terrain, center, structures: [] };
}
export function nearestObject(world, point, reach = 76) {
  return world.objects.filter(o => o.amount > 0 && distance(o, point) < reach).sort((a, b) => distance(a, point) - distance(b, point))[0];
}
export function canWalk(world, x, y, radius = 12) {
  if ([[-radius, 0], [radius, 0], [0, -radius], [0, radius]].some(([dx, dy]) => world.terrain(x + dx, y + dy) === 'water')) return false;
  return !world.structures.some(s => s.kind === 'wall' && s.hp > 0 && Math.abs(x - s.x) < 25 + radius && Math.abs(y - s.y) < 10 + radius);
}
export function updateWorld(world, dt, rain) {
  for (const o of world.objects) {
    if (o.amount < o.max) {
      o.regrow += dt;
      if (o.regrow > (o.kind === 'pine' || o.kind === 'rock' ? 110 : 52)) { o.amount++; o.regrow = 0; }
    }
  }
  for (const s of world.structures) {
    if (s.kind !== 'wall') s.fuel = Math.max(0, s.fuel - dt * (rain ? 1.22 : 1));
  }
  world.structures = world.structures.filter(s => s.hp > 0);
}
