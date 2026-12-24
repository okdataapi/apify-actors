// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.

const TREND_BOARDS = ['hot', 'seeding', 'entertainment', 'society', 'challenge'];
const HOTSPOT_BOARDS = { rising: 'rising', searches: 'searches' };
const BOARDS = [...TREND_BOARDS, ...Object.keys(HOTSPOT_BOARDS)];

export default {
    name: 'douyin-hot-search',
    account: 'okdataapi',
    order: 18,
    title: 'Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics',
    description: 'Get the Douyin (抖音) hot search list (热搜榜) and other boards: rising hotspots, most searched, entertainment, society, seeding and challenges, with rank and heat.',
    seoTitle: 'Douyin Hot Search Scraper (抖音热搜榜)',
    seoDescription: 'Get the Douyin (抖音) hot search list and trending boards with rank and heat. Track China\'s trending topics hourly. JSON, CSV or Excel.',
    platformName: 'Douyin hot search',
    categories: ['SOCIAL_MEDIA', 'NEWS', 'MARKETING'],
    views: ['trends'],
    events: {
        'trend-entry': { title: 'Board entry', description: 'One entry of a Douyin board, with rank and heat.', priceUsd: 0.001 },
    },
    input: {
        boards: {
            title: 'Boards',
            type: 'array',
            editor: 'select',
            items: {
                type: 'string',
                enum: BOARDS,
                enumTitles: ['Hot search 热搜榜', 'Seeding 种草榜', 'Entertainment 娱乐榜', 'Society 社会榜', 'Challenges 挑战榜', 'Rising hotspots 上升热点', 'Most searched 搜索榜'],
            },
            default: ['hot'],
            prefill: ['hot', 'rising'],
            description: 'Boards to read, each about 50 entries with rank and heat.',
        },
        maxEntriesPerBoard: {
            title: 'Max entries per board',
            type: 'integer',
            default: 50,
            minimum: 1,
            maximum: 100,
            description: 'A board has about 50 entries.',
        },
    },
    sections: [{
        key: 'boards',
        title: 'Boards',
        fixedEntries: (input) => {
            const list = Array.isArray(input.boards) && input.boards.length ? input.boards : ['hot'];
            return [...new Set(list.filter((b) => BOARDS.includes(b)))];
        },
        maxField: 'maxEntriesPerBoard',
        defaultMax: 50,
        kind: 'trend',
        event: 'trend-entry',
        path: '/v1/douyin/list/trends',
        callPrice: 0.0025,
        pageSize: 50,
        example: 'hot',
        plan: (board) => (HOTSPOT_BOARDS[board]
            ? { path: '/v1/douyin/hotspots/list', params: { board: HOTSPOT_BOARDS[board] } }
            : { params: { board } }),
    }],
    readme: {
        intro: 'Get the Douyin (抖音) hot search list (热搜榜) and the other Douyin boards as they are now: rising hotspots, most searched words, entertainment, society, seeding (products and brands) and challenges, each entry with its rank and heat.',
        zh: {
            intro: '抖音热搜榜和其他几个榜单的实时数据，可以用 okdata 社媒数据 API 的这个抖音热榜 Actor 拿，不用登录抖音，不用 Cookie。可以选热搜榜、上升热点、搜索榜、娱乐榜、社会榜、种草榜和挑战榜，每个榜大约 50 条，每条带排名、话题、热度和链接。用 Apify 的 Schedules 每小时跑一次，就能攒下一份抖音热点的历史记录；种草榜上能看到正在走红的商品和品牌。',
            events: { 'trend-entry': '榜单上的一条' },
        },
        uses: [
            'Know what China is watching and searching today, and plan content around it.',
            'Keep an hourly history of Douyin trends with Apify Schedules.',
            'Spot products and brands rising on the seeding board (种草榜).',
        ],
        returns: { boards: 'Board entries: rank, topic, heat, link' },
        howTo: 'the boards you want',
        exampleInput: { boards: ['hot', 'rising'] },
        costExample: 'the hot search list and the rising board (about 100 entries): 100 × $0.001 = $0.10.',
    },
};
