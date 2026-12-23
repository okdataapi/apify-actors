// Generates each Actor's README.md (the Apify Store page) from its definition and a real sample.
import { FREE_PLAN_MAX_CALLS, FREE_PLAN_MAX_RESULTS, siteUrl, TRIAL_CREDIT } from '../shared/runner.js';
import { hasKeywordSearch, isKeywordSection, KEYWORD_COMPARISON_KEY } from '../shared/keywords.js';
import { accountOf, freePlanSentence, freeSampleSentence, PER_RESULT_PRICING, PUBLIC_ACTORS, VIEWS } from './schemas.mjs';

const price = (usd) => `$${String(usd)}`;

const FIELD_NOTES = {
    posts: [
        ['`id`, `url`', 'The item\'s ID and link on the platform.'],
        ['`type`, `title`, `text`', 'Format (video, image, article…), title where there is one, and the caption or body as plain text.'],
        ['`published_at`', 'When it was published, ISO 8601 in UTC.'],
        ['`author`', 'Who posted it: `id`, `username`, `name`, `avatar_url`, `followers`, `verified`.'],
        ['`metrics`', 'Counts at fetch time: `views`, `likes`, `comments`, `shares`, `favorites` (saves), `reposts`. A count the platform hides is `null`.'],
        ['`images`, `hashtags`', 'Image URLs and hashtags or topics, where the platform has them.'],
    ],
    comments: [
        ['`id`, `post_id`, `parent_id`', 'The comment, the post it is under, and the comment it replies to (`null` for top-level comments).'],
        ['`text`, `published_at`', 'What it says and when it was posted.'],
        ['`author`', 'Who wrote it: `id`, `name`, `avatar_url`.'],
        ['`likes`, `replies`, `ip_location`', 'Likes, reply count and the region the platform shows next to it.'],
    ],
    trends: [
        ['`rank`, `name`, `heat`', 'Position on the board, the topic or hashtag, and the heat score the platform shows.'],
        ['`url`', 'Link to the topic page, where there is one.'],
    ],
    transcripts: [
        ['`video_id`, `lang`', 'The video and the language of the transcript.'],
        ['`text`', 'Everything said in the video, as plain text.'],
        ['`segments`', 'Timed segments: `start` and `end` in seconds, and `text`.'],
    ],
};

const commonFaq = (perResult) => [
    ['Do I need an account, cookies or a proxy?', 'No. You do not log in to the platform and you do not need cookies or proxies. Paste keywords, links or IDs and click Start.'],
    ['How fresh is the data?', 'It is fetched live when the run starts. Every row carries `fetched_at`.'],
    ['What happens when an input returns nothing?', 'The run carries on with the next input, and the `OUTPUT` record of the run lists the inputs that returned nothing, with the reason.'
        + (perResult ? ' When priced per result, a run stops early if many inputs in a row return nothing (a list of dead links, for example); check those inputs and run again.' : '')],
    ['Can I run it on a schedule or send the results somewhere?', 'Yes. Use Apify Schedules to run it daily or hourly, and integrations or webhooks to send results to Google Sheets, Slack, Make, Zapier, n8n or your own API.'],
    ['What data does it return?', 'Public posts, comments and counts as the platform shows them. It does not return private messages, contact details or follower lists. Use the data in line with the platform\'s terms and the laws that apply to you.'],
];

function table(header, rows) {
    return [`| ${header.join(' | ')} |`, `| ${header.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
}

function inputTable(def, perResult) {
    const rows = Object.entries(def.input).map(([key, p]) => {
        const extra = p.enum ? ` Options: ${p.enum.map((v, i) => `\`${v}\`${p.enumTitles ? ` (${p.enumTitles[i]})` : ''}`).join(', ')}.` : '';
        const dflt = p.default !== undefined ? ` Default: \`${JSON.stringify(p.default)}\`.` : '';
        return [`\`${key}\``, p.title, `${p.description}${extra}${dflt}`.replace(/\|/g, '\\|')];
    });
    rows.push(['`okdataApiKey`', 'okdata API key (optional)', perResult
        ? 'Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify.'
        : 'Your own okdata API key (secret). Lifts the free-sample limit; the run is billed to your okdata balance.']);
    return table(['Field', 'Name', 'What it does'], rows);
}

function eventsTable(def) {
    const rows = [['Actor start', 'Charged once when a run starts (per GB of memory).', '$0.00005']];
    for (const [name, ev] of Object.entries(def.events)) rows.push([`\`${name}\``, ev.description, price(ev.priceUsd)]);
    return table(['Event', 'What it is', 'Price (USD)'], rows);
}

function getTable(def, perResult) {
    const rows = def.sections.map((s) => {
        const prop = def.input[s.field];
        const what = def.readme.returns?.[s.key] ?? '';
        const events = (s.events ?? [s.event]).map((e) => `\`${e}\``).join(', ');
        return perResult ? [prop?.title ?? s.title, what, events] : [prop?.title ?? s.title, what];
    });
    return table(perResult ? ['You give', 'You get', 'Event'] : ['You give', 'You get'], rows);
}

function outputFields(def) {
    const lines = ['| Field | Meaning |', '| --- | --- |',
        '| `kind` | What the row is: note, video, comment, trend, transcript… |',
        '| `input` | The keyword, link, ID or board of your input the row came from. |'];
    if (hasKeywordSearch(def)) {
        lines.push('| `matched_keywords` | Keyword searches: every keyword that found the row, with its rank there (1 is the first result). `input` is the first of them in your list. |');
    }
    if (def.views.length > 1 || def.multiPlatform) lines.push('| `platform` | Platform of the row, where the Actor reads several. |');
    for (const view of def.views) for (const [f, m] of FIELD_NOTES[view]) lines.push(`| ${f} | ${m} |`);
    lines.push('| `fetched_at` | When the row was fetched. |');
    return lines.join('\n');
}

function relatedList(def, allDefs) {
    return allDefs.filter((d) => d.name !== def.name && PUBLIC_ACTORS.includes(d.name)).map((d) => `- [${d.title}](https://apify.com/${accountOf(d)}/${d.name})`).join('\n');
}

// Searches with several keywords: each item once with matched_keywords, and the KEYWORD_COMPARISON record.
function keywordSection(def, perResult, comparisonSample) {
    const search = def.sections.find(isKeywordSection);
    if (!search) return [];
    const noun = search.kind ?? 'result';
    const maxTitle = def.input[search.maxField]?.title;
    const parts = [
        '## Several keywords in one run',
        `Give two or more keywords and each ${noun} comes back once${def.multiPlatform ? ' per platform' : ''}, however many keywords found it. `
            + 'Its `matched_keywords` field lists every keyword that found it and its rank there (1 is the first result); `input` is the first of them in your list. '
            + `Each keyword is searched to the same depth${maxTitle ? ` (**${maxTitle}**)` : ''}, counting ${noun}s an earlier keyword already found, so the counts compare fairly and a keyword can add fewer new rows than that.`,
        `The run also saves a keyword comparison${def.multiPlatform ? ', one per platform,' : ''} in the key-value store record \`${KEYWORD_COMPARISON_KEY}\`: for each keyword, how many results it found and how many no other keyword found; for each pair of keywords, how many results both found and what share of each keyword's results that is.`,
        perResult
            ? 'On the Apify free plan, the keywords share the free-plan limit evenly, so each is searched as deep as the others.'
            : 'A run without your own okdata API key is a free sample (see Pricing); the keywords share it evenly, so each is searched as deep as the others.',
    ];
    if (comparisonSample) {
        parts.push('A real comparison from a test run:', `\`\`\`json\n${JSON.stringify(comparisonSample, null, 2)}\n\`\`\``);
    }
    return parts;
}

function zhKeywords(def, perResult) {
    if (!hasKeywordSearch(def)) return [];
    const freeShare = perResult ? 'Apify 免费版的条数上限由几个词平分' : '免费试用时几个词平分额度';
    return [`一次填多个关键词时，同一条结果${def.multiPlatform ? '在每个平台' : ''}只返回一次：\`matched_keywords\` 写明它被哪几个关键词搜到、在每个词下排第几。`
        + '每个词都搜到同样的深度，前面的词已经搜到的也算在内，所以几个词的数字可以直接比。'
        + `运行结束还会在 \`${KEYWORD_COMPARISON_KEY}\` 记录里存一份关键词对比${def.multiPlatform ? '（每个平台一份）' : ''}：每个词搜到多少条、其中多少条只有这个词搜得到、每两个词重合多少条。`
        + `${freeShare}，每个词搜得一样深。`];
}

// Optional Chinese section (readme.zh): an intro written for the Actor, then what a run costs: the free
// sample, or (with per-result pricing) the price of every event under a Chinese name, so Chinese questions
// find the page and read the terms in place.
const ZH_HOW_TO = '怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。';

function zhSection(def, perResult) {
    const zh = def.readme.zh;
    if (!zh) return [];
    const names = Object.keys(def.events);
    const missing = names.filter((n) => !zh.events?.[n]);
    const unknown = Object.keys(zh.events ?? {}).filter((n) => !def.events[n]);
    if (missing.length || unknown.length) {
        throw new Error(`${def.name}: readme.zh.events must name every event (missing: ${missing.join(', ') || 'none'}; unknown: ${unknown.join(', ') || 'none'})`);
    }
    if (!perResult) {
        const single = def.readme.singleNoun ? `（按链接或 ID 取详情、全文或字幕的，最多 ${FREE_PLAN_MAX_CALLS} 条）` : '';
        return [
            '## 中文说明',
            zh.intro,
            ...zhKeywords(def, perResult),
            `不填 key 也能免费试用：每次运行最多返回 ${FREE_PLAN_MAX_RESULTS} 条${single}。`,
            ZH_HOW_TO,
            `要拿全部数据，把 okdata API key 填进 **okdata API key (optional)**：这次运行按 okdata 的按次价格从 okdata 余额扣费，没有条数上限。新账户第一次登录送 $0.20 试用额度：[okdata.online](${siteUrl(def)})。`,
        ];
    }
    return [
        '## 中文说明',
        zh.intro,
        ...zhKeywords(def, perResult),
        '按条计费，每条的价格（美元）：',
        names.map((n) => `- ${zh.events[n]}：${price(def.events[n].priceUsd)}`).join('\n'),
        ZH_HOW_TO,
        `已经有 okdata API key 的话，填进 **okdata API key (optional)**，这次运行就按 okdata 的按次价格从 okdata 余额扣费，不再按条计费，也没有 Apify 免费版的条数上限。新账户第一次登录送 $0.20 试用额度：[okdata.online](${siteUrl(def)})。`,
    ];
}

// One line under the intro on what a run costs, so the price is on the first screen of the Store page.
function costLine(def, perResult) {
    if (!perResult) {
        return `**Cost:** free to try. ${freeSampleSentence(def)} With your own okdata API key you get everything you ask for, billed to your okdata balance per call; ${TRIAL_CREDIT}.`;
    }
    const lowest = Math.min(...Object.values(def.events).map((e) => e.priceUsd));
    return `**Cost:** priced per result, from ${price(lowest)} a row, with no Apify compute charge on top. See [Pricing](#pricing) for each type.`;
}

function pricingSection(def, perResult) {
    if (!perResult) {
        return [
            '## Pricing',
            `Free to try. ${freeSampleSentence(def)} This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.`,
            '### Use your own okdata API key',
            `Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; ${TRIAL_CREDIT}: [get a key at okdata.online](${siteUrl(def)}).`,
        ];
    }
    return [
        '## Pricing',
        'This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.',
        eventsTable(def),
        def.readme.costExample ? `Example: ${def.readme.costExample}` : '',
        'To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.',
        '### Apify free plan',
        `${freePlanSentence(def)} To lift it, upgrade to any paid Apify plan or use your own okdata API key.`,
        '### Use your own okdata API key',
        `Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server; ${TRIAL_CREDIT}: [get a key at okdata.online](${siteUrl(def)}).`,
    ];
}

export function buildReadme(def, sample, allDefs, { perResult = PER_RESULT_PRICING, comparisonSample = null } = {}) {
    const r = def.readme;
    const exampleInput = JSON.stringify(r.exampleInput, null, 2);
    const firstView = VIEWS[def.views[0]].title.toLowerCase();
    // The first screen answers what the Actor does, what it returns and what it costs (Apify's README advice, 12-23).
    const parts = [
        `# ${def.title}`,
        r.intro,
        costLine(def, perResult),
        '## What you get',
        getTable(def, perResult),
        `Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.`,
        ...zhSection(def, perResult),
        '## What you can do with it',
        r.uses.map((u) => `- ${u}`).join('\n'),
        ...keywordSection(def, perResult, comparisonSample),
    ];
    if (sample?.length) {
        parts.push('## Sample result', `A real row from a test run${r.sampleNote ? ` (${r.sampleNote})` : ''}. Names are hidden here; your results include them.`,
            `\`\`\`json\n${JSON.stringify(sample, null, 2)}\n\`\`\``);
    }
    parts.push(
        '## How to use',
        [
            `1. Fill in one or more sections of the input: ${r.howTo ?? 'keywords, links or IDs, one per line'}.`,
            '2. Set how many results you want per entry.',
            '3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.',
        ].join('\n'),
        'Example input:',
        `\`\`\`json\n${exampleInput}\n\`\`\``,
        ...pricingSection(def, perResult),
        '## Input',
        inputTable(def, perResult),
        '## Output',
        `Each row is one result. The default view of the Output tab shows ${firstView}; the same fields come back on every okdata Actor.`,
        outputFields(def),
        'Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.'
            + (hasKeywordSearch(def) ? ` Runs with search keywords also save the keyword comparison in \`${KEYWORD_COMPARISON_KEY}\` (see "Several keywords in one run").` : ''),
        '## Use it from code or an AI agent',
        `Run it through the Apify API and get the rows back in one call (replace \`<APIFY_TOKEN>\` with your Apify API token):`,
        `\`\`\`bash\ncurl -X POST "https://api.apify.com/v2/acts/${accountOf(def)}~${def.name}/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \\\n  -H 'Content-Type: application/json' \\\n  -d '${JSON.stringify(r.exampleInput)}'\n\`\`\``,
        'AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.',
        '## FAQ',
        [...(r.faq ?? []), ...commonFaq(perResult)].map(([q, a]) => `**${q}**\n\n${a}`).join('\n\n'),
        '## More okdata Actors',
        relatedList(def, allDefs),
        '---',
        `Built by [okdata](${siteUrl(def)}): public social and content data from 130+ platforms through one API key.`,
    );
    return `${parts.filter(Boolean).join('\n\n')}\n`;
}
