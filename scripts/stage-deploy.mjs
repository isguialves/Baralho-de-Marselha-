import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'deploy-bundle');
const DIST_SRC = path.join(ROOT, 'dist');
const SERVER_SRC = path.join(ROOT, 'server.js');
const NM_SRC = path.join(ROOT, 'node_modules');

if (!fs.existsSync(DIST_SRC)) {
  console.error('dist/ not found. Run "bun run build" first.');
  process.exit(1);
}

// 1. Clean deploy-bundle directory
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

// 2. Copy dist/ including dist/cards/ (78 public-domain Jean Dodal WebP scans) and dist/sounds/
fs.cpSync(DIST_SRC, path.join(OUT_DIR, 'dist'), {
  recursive: true,
});

// 3. Copy server.js, firebase-applet-config.json and emit minimal runtime package.json
fs.copyFileSync(SERVER_SRC, path.join(OUT_DIR, 'server.js'));
const FB_CFG_SRC = path.join(ROOT, 'firebase-applet-config.json');
if (fs.existsSync(FB_CFG_SRC)) {
  fs.copyFileSync(FB_CFG_SRC, path.join(OUT_DIR, 'firebase-applet-config.json'));
}
fs.writeFileSync(
  path.join(OUT_DIR, 'package.json'),
  JSON.stringify(
    {
      name: 'lamina-tarot-marselha',
      version: '1.0.0',
      private: true,
      type: 'module',
      scripts: { start: 'node server.js' },
      dependencies: { express: '^5.1.0' },
    },
    null,
    2
  )
);

// 4. Copy ONLY express + its transitive runtime dependencies
const visited = new Set();
const queue = ['express'];

while (queue.length > 0) {
  const pkg = queue.pop();
  if (visited.has(pkg)) continue;
  const pkgDir = path.join(NM_SRC, pkg);
  const pkgJsonPath = path.join(pkgDir, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) continue;
  visited.add(pkg);

  const meta = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
  const deps = { ...(meta.dependencies || {}) };
  for (const dep of Object.keys(deps)) {
    if (!visited.has(dep)) queue.push(dep);
  }
}

const outNm = path.join(OUT_DIR, 'node_modules');
fs.mkdirSync(outNm, { recursive: true });

for (const pkg of visited) {
  const src = path.join(NM_SRC, pkg);
  const dest = path.join(outNm, pkg);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, {
    recursive: true,
    dereference: true,
    filter: (filePath) => {
      const base = path.basename(filePath);
      if (base.endsWith('.map') || base.endsWith('.d.ts') || base === 'CHANGELOG.md') return false;
      return true;
    },
  });
}

function dirSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSize(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

const mb = (dirSize(OUT_DIR) / (1024 * 1024)).toFixed(2);
console.log(`Staged Lâmina Cloud Run bundle in deploy-bundle/ (${visited.size} runtime pkgs, ${mb} MB)`);
