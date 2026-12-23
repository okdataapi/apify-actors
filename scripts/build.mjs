// Copies shared/ into every Actor and regenerates its Apify files from src/actor.js:
// .actor/*.json, README.md, Dockerfile, package.json and src/main.js.
// Usage: node scripts/build.mjs [actor-name ...]
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { actorJson, datasetSchema, inputSchema, outputSchema } from './schemas.mjs';
import { buildReadme } from './readme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHARED = join(ROOT, 'shared');
const ACTORS = join(ROOT, 'actors');

const DOCKERFILE = `FROM apify/actor-node:22

COPY --chown=myuser:myuser package*.json ./
RUN npm --quiet set progress=false \\
    && npm install --omit=dev --omit=optional --no-audit --no-fund \\
    && echo "Node.js $(node --version), npm $(npm --version)" \\
    && rm -rf ~/.npm

COPY --chown=myuser:myuser . ./

CMD ["node", "src/main.js"]
`;

const MAIN_JS = `// Entry point. What this Actor reads is defined in ./actor.js; the run loop is shared.
import { Actor, log } from 'apify';
import def from './actor.js';
import { runActor } from './lib/runner.js';

await runActor(def, { Actor, log });
`;

const ACTORIGNORE = `node_modules
storage
.env
`;

const writeJson = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 4)}\n`);

function syncShared(dir) {
    const lib = join(dir, 'src', 'lib');
    mkdirSync(lib, { recursive: true });
    for (const file of readdirSync(SHARED).filter((f) => f.endsWith('.js'))) {
        copyFileSync(join(SHARED, file), join(lib, file));
    }
}

function packageJson(def) {
    return {
        name: def.name,
        version: '1.0.0',
        private: true,
        description: def.description,
        type: 'module',
        engines: { node: '>=20' },
        scripts: { start: 'node src/main.js' },
        dependencies: { apify: '^3.8.0' },
        license: 'MIT',
    };
}

async function loadDef(name) {
    const mod = await import(pathToFileURL(join(ACTORS, name, 'src', 'actor.js')).href);
    return mod.default;
}

function readSample(name, file = 'sample.json') {
    const path = join(ACTORS, name, file);
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

const all = readdirSync(ACTORS).filter((n) => existsSync(join(ACTORS, n, 'src', 'actor.js'))).sort();
const only = process.argv.slice(2);
for (const name of all) syncShared(join(ACTORS, name));
const defs = [];
for (const name of all) defs.push(await loadDef(name));
const order = (d) => (d.order ?? 100);
const sorted = [...defs].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));

for (const def of sorted) {
    if (only.length && !only.includes(def.name)) continue;
    const dir = join(ACTORS, def.name);
    mkdirSync(join(dir, '.actor'), { recursive: true });
    writeJson(join(dir, '.actor', 'actor.json'), actorJson(def));
    writeJson(join(dir, '.actor', 'input_schema.json'), inputSchema(def));
    writeJson(join(dir, '.actor', 'dataset_schema.json'), datasetSchema(def));
    writeJson(join(dir, '.actor', 'output_schema.json'), outputSchema(def));
    writeJson(join(dir, 'package.json'), packageJson(def));
    writeFileSync(join(dir, 'Dockerfile'), DOCKERFILE);
    writeFileSync(join(dir, '.actorignore'), ACTORIGNORE);
    writeFileSync(join(dir, 'src', 'main.js'), MAIN_JS);
    const comparisonSample = readSample(def.name, 'sample-comparison.json');
    writeFileSync(join(dir, 'README.md'), buildReadme(def, readSample(def.name), sorted, { comparisonSample }));
    console.log(`built ${def.name}`);
}
