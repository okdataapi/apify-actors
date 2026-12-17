// Prints the body of PUT https://api.apify.com/v2/acts/<id> for one Actor: pay-per-event
// prices, SEO title and description, and Store categories. The owner applies it once
// monetization is set up, e.g.:
//   node scripts/actor-settings.mjs xiaohongshu-scraper > body.json
//   curl -X PUT "https://api.apify.com/v2/acts/okdata~xiaohongshu-scraper" \
//     -H "Authorization: Bearer $APIFY_TOKEN" -H 'Content-Type: application/json' --data-binary @body.json
// Pass --no-pricing to leave the prices out.
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pricingInfos } from './schemas.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const name = process.argv[2];
if (!name) {
    console.error('usage: node scripts/actor-settings.mjs <actor-name> [--no-pricing]');
    process.exit(2);
}
const def = (await import(pathToFileURL(join(ROOT, 'actors', name, 'src', 'actor.js')).href)).default;
const body = {
    seoTitle: def.seoTitle,
    seoDescription: def.seoDescription,
    categories: def.categories ?? ['SOCIAL_MEDIA', 'DEVELOPER_TOOLS', 'AUTOMATION'],
};
if (!process.argv.includes('--no-pricing')) body.pricingInfos = pricingInfos(def);
console.log(JSON.stringify(body, null, 2));
