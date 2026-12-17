// Checks every Actor against the okdata catalog (free, no key): endpoint paths, parameter
// names and values for every select option, call prices, page sizes, and that each event
// price covers its share of a call after Apify's 20%.
// Usage: node scripts/check-catalog.mjs [--file catalog.json]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { APIFY_SHARE } from '../shared/runner.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_URL = 'https://api.okdata.online/v1/catalog';
const ALWAYS = new Set(['view', 'fields', 'cursor']);

async function loadCatalog() {
    const i = process.argv.indexOf('--file');
    const body = i > 0 ? JSON.parse(readFileSync(process.argv[i + 1], 'utf8')) : await (await fetch(CATALOG_URL)).json();
    const byPath = new Map(body.data.endpoints.map((e) => [e.path, e]));
    return { byPath, revision: body.data.revision };
}

function defaultsOf(def) {
    const out = {};
    for (const [k, p] of Object.entries(def.input)) if (p.default !== undefined) out[k] = p.default;
    return out;
}

/** Every input to try: defaults, then each option of each select field. */
function inputVariants(def) {
    const base = defaultsOf(def);
    const variants = [base];
    for (const [k, p] of Object.entries(def.input)) {
        const options = p.enum ?? p.items?.enum;
        if (!options) continue;
        for (const v of options) variants.push({ ...base, [k]: p.type === 'array' ? [v] : v });
    }
    return variants;
}

function checkParams(problems, where, ep, params) {
    const known = new Map(ep.params.map((p) => [p.name, p]));
    for (const [name, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === '') continue;
        const spec = known.get(name);
        if (!spec && !ALWAYS.has(name)) problems.push(`${where}: unknown param "${name}" for ${ep.id}`);
        if (spec?.enum && !spec.enum.includes(value)) problems.push(`${where}: ${name}=${value} not in ${spec.enum.join('/')} (${ep.id})`);
    }
    for (const spec of ep.params) {
        if (spec.required && (params[spec.name] === undefined || params[spec.name] === '')) problems.push(`${where}: missing required "${spec.name}" (${ep.id})`);
    }
    const oneOf = ep.oneOf ?? [];
    if (oneOf.length && !oneOf.some((group) => group.some((name) => params[name] !== undefined))) {
        problems.push(`${where}: needs one of ${JSON.stringify(oneOf)} (${ep.id})`);
    }
}

function checkPrice(problems, where, def, ep, plan) {
    const catalogPrice = Number(ep.price);
    if (plan.callPrice + 1e-9 < catalogPrice) problems.push(`${where}: callPrice ${plan.callPrice} < catalog ${catalogPrice} (${ep.id})`);
    if (!plan.single && plan.pageSize !== ep.pageSize) problems.push(`${where}: pageSize ${plan.pageSize} != catalog ${ep.pageSize} (${ep.id})`);
    const event = def.events[plan.event];
    if (!event) {
        problems.push(`${where}: event "${plan.event}" has no price`);
        return null;
    }
    const perItem = plan.callPrice / (plan.single ? 1 : plan.pageSize);
    const floor = perItem / APIFY_SHARE;
    if (event.priceUsd + 1e-9 < floor) problems.push(`${where}: ${plan.event} $${event.priceUsd} < floor $${floor.toFixed(5)}`);
    return { event: plan.event, price: event.priceUsd, perItem, floor, endpoint: ep.id };
}

async function checkDef(def, byPath) {
    const problems = [];
    const rows = [];
    for (const section of def.sections) {
        const examples = section.examples ?? [section.example];
        if (!examples[0]) problems.push(`${def.name}/${section.key}: no example`);
        for (const input of inputVariants(def)) {
            const entries = section.fixedEntries ? section.fixedEntries(input) : examples.filter(Boolean);
            for (const example of entries) {
                const lookups = [];
                const ctx = { input, lookup: async (path, params) => { lookups.push([path, params]); return { items: [{ id: 'LOOKED_UP_ID' }] }; } };
                const where = `${def.name}/${section.key} "${example}"`;
                let plan;
                try {
                    const extra = (await section.plan(example, input, ctx)) ?? {};
                    plan = { path: section.path, event: section.event, callPrice: section.callPrice, pageSize: section.pageSize, single: Boolean(section.single), ...extra };
                } catch (err) {
                    problems.push(`${where}: plan threw ${err.message}`);
                    continue;
                }
                for (const [path, params] of lookups) {
                    const ep = byPath.get(path);
                    if (!ep) problems.push(`${where}: lookup path ${path} not in catalog`);
                    else checkParams(problems, `${where} lookup`, ep, params);
                }
                for (const p of [plan, plan.fallback ? { ...plan, ...plan.fallback } : null].filter(Boolean)) {
                    const ep = byPath.get(p.path);
                    if (!ep) {
                        problems.push(`${where}: path ${p.path} not in catalog`);
                        continue;
                    }
                    if (ep.paused) problems.push(`${where}: ${ep.id} is paused`);
                    checkParams(problems, where, ep, p.params ?? {});
                    const row = checkPrice(problems, where, def, ep, p);
                    if (row && !rows.some((r) => r.event === row.event && r.endpoint === row.endpoint)) rows.push(row);
                }
            }
        }
    }
    return { problems: [...new Set(problems)], rows };
}

const { byPath, revision } = await loadCatalog();
const names = readdirSync(join(ROOT, 'actors')).filter((n) => existsSync(join(ROOT, 'actors', n, 'src', 'actor.js'))).sort();
let failed = 0;
console.log(`catalog ${revision}`);
for (const name of names) {
    const def = (await import(pathToFileURL(join(ROOT, 'actors', name, 'src', 'actor.js')).href)).default;
    const { problems, rows } = await checkDef(def, byPath);
    for (const r of rows) console.log(`  ${name.padEnd(34)} ${r.event.padEnd(24)} $${String(r.price).padEnd(7)} floor $${r.floor.toFixed(5)}  okdata/item $${r.perItem.toFixed(5)}  ${r.endpoint}`);
    for (const p of problems) console.log(`  PROBLEM ${p}`);
    failed += problems.length;
}
console.log(failed ? `${failed} problem(s)` : 'all sections match the catalog');
process.exitCode = failed ? 1 : 0;
