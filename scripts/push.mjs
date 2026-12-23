// Pushes Actors to an Apify account with the Apify CLI, then checks the build through the API.
// Works the same for a personal account and an organization: the token decides where Actors go.
// The token is read from a file at run time. It is never printed and never put on a command line;
// the CLI gets it through its environment only.
//
//   node scripts/push.mjs --token-file <file> [--okdata-key-file <file>] [--store-settings] <actor-name> [...]
//
// --okdata-key-file <file>  Make sure the Actor has the secret OKDATA_API_KEY, the key that runs without
//                           the user's own key use. Builds snapshot environment variables, so when the
//                           secret was missing it is added and the Actor is built once more.
// --store-settings          Also apply the title, description, SEO title, SEO description and Store
//                           categories from src/actor.js (the CLI sets title and description only when
//                           it creates an Actor). Never prices: those stay the owner's step.
// Each Actor goes only to the account its definition names (`account`, default okdata), because
// its README links to that account. Pushing never makes an Actor public.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { accountOf, storeSettings } from './schemas.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.apify.com/v2';
const CLI = 'apify-cli@1.15.0';
const REGISTRY = 'https://registry.npmjs.org';
const SECRET_NAME = 'OKDATA_API_KEY';
const BUILD_WAIT_SECONDS = 600;
const API_ATTEMPTS = 3;
const USAGE = 'usage: node scripts/push.mjs --token-file <file> [--okdata-key-file <file>] [--store-settings] <actor-name> [...]';

function parseArgs(argv) {
    const opts = { names: [], storeSettings: false };
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--token-file') opts.tokenFile = argv[++i];
        else if (arg === '--okdata-key-file') opts.keyFile = argv[++i];
        else if (arg === '--store-settings') opts.storeSettings = true;
        else if (arg.startsWith('--')) throw new Error(`Unknown option ${arg}. ${USAGE}`);
        else opts.names.push(arg);
    }
    if (!opts.tokenFile || !opts.names.length) throw new Error(USAGE);
    return opts;
}

function readSecretFile(file, what) {
    const path = resolve(file.replace(/^~(?=\/)/, homedir()));
    const value = readFileSync(path, 'utf8').trim();
    if (!value || /\s/.test(value)) throw new Error(`The ${what} file must hold exactly one value: ${file}`);
    return value;
}

function apiClient(token) {
    return async function api(method, path, body) {
        for (let attempt = 1; ; attempt += 1) {
            let res;
            try {
                res = await fetch(`${API}${path}`, {
                    method,
                    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
                    body: body ? JSON.stringify(body) : undefined,
                    signal: AbortSignal.timeout(120_000),
                });
            } catch (err) {
                if (attempt < API_ATTEMPTS) continue;
                throw new Error(`${method} ${path}: could not reach Apify (${err?.cause?.code ?? err?.name ?? 'error'})`);
            }
            const text = await res.text();
            if (res.status >= 500 && attempt < API_ATTEMPTS) continue;
            const data = text ? JSON.parse(text) : {};
            if (!res.ok) throw new Error(`${method} ${path}: HTTP ${res.status} ${data.error?.type ?? ''} ${data.error?.message ?? ''}`.trim());
            return data.data ?? data;
        }
    };
}

async function loadDef(name) {
    const file = join(ROOT, 'actors', name, 'src', 'actor.js');
    if (!existsSync(file)) throw new Error(`No Actor named ${name} (no ${file})`);
    return (await import(pathToFileURL(file).href)).default;
}

function cliPush(dir, token) {
    const res = spawnSync('npx', ['-y', '--registry', REGISTRY, CLI, 'push', '--force', '--wait-for-finish', String(BUILD_WAIT_SECONDS)], {
        cwd: dir,
        env: { ...process.env, APIFY_TOKEN: token },
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: (BUILD_WAIT_SECONDS + 300) * 1000,
    });
    const scrub = (text) => String(text ?? '').split(token).join('***');
    return { ok: res.status === 0, output: `${scrub(res.stdout)}\n${scrub(res.stderr)}`.trim() };
}

async function rebuild(api, actorId, version) {
    let build = await api('POST', `/acts/${actorId}/builds?version=${version}&tag=latest&waitForFinish=60`);
    while (['READY', 'RUNNING'].includes(build.status)) build = await api('GET', `/actor-builds/${build.id}?waitForFinish=60`);
    return build;
}

/** Adds the secret when the version lacks it. Returns whether it was added. */
async function ensureSecret(api, actorId, version, key) {
    const vars = await api('GET', `/acts/${actorId}/versions/${version}/env-vars`);
    if ((vars.items ?? []).some((v) => v.name === SECRET_NAME)) return false;
    await api('POST', `/acts/${actorId}/versions/${version}/env-vars`, { name: SECRET_NAME, value: key, isSecret: true });
    return true;
}

async function pushOne(name, { api, account, token, key, withStoreSettings }) {
    const def = await loadDef(name);
    if (accountOf(def) !== account) {
        throw new Error(`${name} belongs to the account ${accountOf(def)} (its README links there), not ${account}; set \`account\` in its src/actor.js to move it`);
    }
    const dir = join(ROOT, 'actors', name);
    const version = JSON.parse(readFileSync(join(dir, '.actor', 'actor.json'), 'utf8')).version;
    const pushed = cliPush(dir, token);
    console.log(pushed.output.split('\n').slice(-6).join('\n'));
    if (!pushed.ok) throw new Error(`apify push failed for ${name}`);
    const actor = await api('GET', `/acts/${account}~${name}`);
    let build = await api('GET', `/actor-builds/${actor.taggedBuilds.latest.buildId}`);
    if (key && await ensureSecret(api, actor.id, version, key)) {
        console.log(`${name}: added the secret ${SECRET_NAME}; building again so the build has it`);
        build = await rebuild(api, actor.id, version);
    }
    if (withStoreSettings) await api('PUT', `/acts/${actor.id}`, storeSettings(def));
    const vars = await api('GET', `/acts/${actor.id}/versions/${version}/env-vars`);
    const hasSecret = (vars.items ?? []).some((v) => v.name === SECRET_NAME && v.isSecret);
    const fresh = await api('GET', `/acts/${actor.id}`);
    console.log(`${account}/${name}: build ${build.buildNumber} ${build.status}, ${fresh.isPublic ? 'public' : 'private'}, `
        + `${SECRET_NAME} ${hasSecret ? 'set' : 'not set'}, https://console.apify.com/actors/${actor.id}`);
    if (build.status !== 'SUCCEEDED') throw new Error(`The build of ${name} ended ${build.status}`);
}

const opts = parseArgs(process.argv.slice(2));
const token = readSecretFile(opts.tokenFile, 'Apify token');
const key = opts.keyFile ? readSecretFile(opts.keyFile, 'okdata key') : null;
if (key && !key.startsWith('okd_')) throw new Error('The okdata key file does not hold an okdata API key (okd_…)');
const api = apiClient(token);
const { username: account } = await api('GET', '/users/me');
console.log(`Apify account: ${account}`);
const build = spawnSync(process.execPath, [join(ROOT, 'scripts', 'build.mjs'), ...opts.names], { stdio: 'inherit' });
if (build.status !== 0) throw new Error('npm run build failed');
let failed = 0;
for (const name of opts.names) {
    try {
        await pushOne(name, { api, account, token, key, withStoreSettings: opts.storeSettings });
    } catch (err) {
        failed += 1;
        console.error(`FAILED ${name}: ${err.message}`);
    }
}
process.exitCode = failed ? 1 : 0;
