import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
function filesIn(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : entry.isFile() ? [path] : [];
  });
}
const imageFiles = (directory: string) => filesIn(directory).filter(path => /\.(png|jpe?g|webp|gif)$/i.test(path));
for (const [path, directory] of [['game/index.html', false], ['game/src/main.js', false], ['vendor/makefun-game.ts', false], ['screenshots', true]] as const) {
  let valid = false;
  try {
    const info = statSync(join(repository, path));
    valid = directory ? info.isDirectory() : info.isFile();
  } catch { /* The error below names the missing prerequisite. */ }
  if (!valid) throw new Error(`EMBERWATCH cannot be packaged: expected ${directory ? 'directory' : 'file'} ${path} in the repository.`);
}
if (output === repository || output.startsWith(join(repository, 'game') + '/') || output === join(repository, 'game') || output === join(repository, 'screenshots') || output.startsWith(join(repository, 'screenshots') + '/')) {
  throw new Error('EMBERWATCH output must be separate from the source game and screenshots.');
}
const screenshotCount = imageFiles(join(repository, 'screenshots')).length;
if (screenshotCount < 3) {
  console.error(`EMBERWATCH hand-in refused: screenshots/ holds ${screenshotCount} images; at least 3 are required.`);
  process.exit(1);
}
const { buildDossier, DossierError } = await import('./vendor/makefun-game.ts');
try {
  mkdirSync(output, { recursive: true });
  for (const tree of ['game', 'screenshots']) {
    rmSync(join(output, tree), { recursive: true, force: true });
    cpSync(join(repository, tree), join(output, tree), { recursive: true });
  }
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }));
  console.log(`EMBERWATCH handed in ${filesIn(join(output, 'game')).length} game files and ${imageFiles(join(output, 'screenshots')).length} screenshots.`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`EMBERWATCH hand-in refused: ${error.message}`);
  process.exitCode = 1;
}
