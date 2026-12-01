export const WORLD = { width: 2400, height: 2000, tile: 40 };
export const DAY_LENGTH = 180;
export const FIXED_STEP = 1 / 60;
export const PLAYER = { speed: 153, radius: 12, hungerDrain: 0.43, starvingDamage: 4, gatherReach: 76, swingReach: 74, swingDamage: 24 };
export const COSTS = [{ wood: 5, stone: 3 }, { wood: 2, fiber: 1 }, { wood: 3 }, { berries: 3 }];
export const COLORS = {
  water: '#203e49', deep: '#172e3a', sand: '#9b9672', grass: '#556e50', ink: '#14272b',
  cream: '#ece3c9', muted: '#a2b6a8', gold: '#e8bb74', orange: '#e88c47', red: '#c67565', pine: '#294b43',
};
export const ITEMS = ['wood', 'stone', 'berries', 'fiber', 'essence'];
export const nightAt = phase => phase >= 0.66 || phase < 0.08;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
