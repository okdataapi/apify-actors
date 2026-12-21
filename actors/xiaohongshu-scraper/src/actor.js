// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, extractUrl, opt, xhsNoteId, xhsUserId } from './lib/links.js';

const noteIdOrThrow = (entry) => {
    const id = xhsNoteId(entry);
    if (!id) throw new InputError(`Paste a full note link (xiaohongshu.com/explore/…) or the 24-character note ID: ${entry.slice(0, 80)}`);
    return id;
};

export default {
    name: 'xiaohongshu-scraper',
    title: 'Xiaohongshu (RedNote) 小红书 Scraper – Notes, Comments, No Login',
    description: 'Scrape Xiaohongshu (RedNote, 小红书) notes by keyword or account, full note details and comments. No login, no cookies. Likes, saves, comments, images, hashtags and author for every note.',
    seoTitle: 'Xiaohongshu (RedNote) Scraper – Notes & Comments API',
    seoDescription: 'Scrape Xiaohongshu / RedNote (小红书) notes by keyword or account, note details and comments without login. Export JSON, CSV or Excel.',
    platformName: 'Xiaohongshu (RedNote, 小红书)',
    categories: ['SOCIAL_MEDIA', 'DEVELOPER_TOOLS', 'AUTOMATION'],
    order: 1,
    views: ['posts', 'comments'],
    events: {
        'search-note': { title: 'Note from a keyword search', description: 'One note returned for one of your search keywords.', priceUsd: 0.0045 },
        'profile-note': { title: 'Note from an account', description: 'One note from the account pages you gave.', priceUsd: 0.003 },
        'note-detail': { title: 'Note detail', description: 'Full text, all images and counts of one note you gave.', priceUsd: 0.06 },
        'note-comment': { title: 'Comment', description: 'One comment on a note you gave.', priceUsd: 0.006 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords as you would type them into the Xiaohongshu search box, one per line. Each keyword returns notes with likes, saves, comments, images and the author.',
            prefill: ['防晒霜 推荐'],
            sectionCaption: 'Search notes',
            sectionDescription: 'Find notes by keyword.',
        },
        sort: {
            title: 'Sort search results',
            type: 'string',
            editor: 'select',
            enum: ['general', 'latest', 'popular'],
            enumTitles: ['Most relevant', 'Newest first', 'Most popular'],
            default: 'general',
            description: 'Order of the search results.',
        },
        noteType: {
            title: 'Note type',
            type: 'string',
            editor: 'select',
            enum: ['all', 'video', 'image'],
            enumTitles: ['All notes', 'Video notes only', 'Image notes only'],
            default: 'all',
            description: 'Keep all notes, or only video or image notes.',
        },
        publishedWithin: {
            title: 'Published within',
            type: 'string',
            editor: 'select',
            enum: ['all', 'day', 'week', 'half_year'],
            enumTitles: ['Any time', 'Last day', 'Last week', 'Last 6 months'],
            default: 'all',
            description: 'Only notes published in this period.',
        },
        maxNotesPerQuery: {
            title: 'Max notes per keyword',
            type: 'integer',
            default: 20,
            minimum: 20,
            maximum: 1000,
            description: 'At least 20. Notes come in pages of about 20 (the first page often holds fewer) and the last page is kept whole, so a keyword can return up to 19 more than this number.',
        },
        profileUrls: {
            title: 'Account links or user IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Profile links (xiaohongshu.com/user/profile/…) or 24-character user IDs, one per line. Returns each account\'s notes, newest first.',
            sectionCaption: 'Notes from accounts',
            sectionDescription: 'All notes an account has posted.',
        },
        maxNotesPerProfile: {
            title: 'Max notes per account',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 1000,
            description: 'Notes come in pages of about 20; the last page is kept whole.',
        },
        noteUrls: {
            title: 'Note links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Note links (share links work) or 24-character note IDs, one per line. Returns the full text, all images, likes, saves, comment count and hashtags of each note.',
            sectionCaption: 'Note details',
            sectionDescription: 'Full detail of notes you already have.',
        },
        commentNoteUrls: {
            title: 'Note links or IDs for comments',
            type: 'array',
            editor: 'stringList',
            description: 'Full note links (xiaohongshu.com/explore/…) or 24-character note IDs, one per line. Returns the comments on each note.',
            sectionCaption: 'Comments',
            sectionDescription: 'Comments on notes, with likes, reply counts and IP region.',
        },
        commentSort: {
            title: 'Sort comments',
            type: 'string',
            editor: 'select',
            enum: ['latest', 'most_liked'],
            enumTitles: ['Newest first', 'Most liked first'],
            default: 'latest',
            description: 'Order of the comments.',
        },
        maxCommentsPerNote: {
            title: 'Max comments per note',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 5000,
            description: 'Comments come in pages of about 10; the last page is kept whole.',
        },
    },
    sections: [
        {
            key: 'search',
            title: 'Search keywords',
            field: 'searchQueries',
            maxField: 'maxNotesPerQuery',
            kind: 'note',
            event: 'search-note',
            path: '/v1/xiaohongshu/search/notes',
            callPrice: 0.045,
            pageSize: 20,
            example: '防晒霜 推荐',
            plan: (entry, input) => ({ params: { query: entry, sort: opt(input.sort), type: opt(input.noteType), time: opt(input.publishedWithin) } }),
        },
        {
            key: 'profile',
            title: 'Account links or user IDs',
            field: 'profileUrls',
            maxField: 'maxNotesPerProfile',
            kind: 'note',
            event: 'profile-note',
            path: '/v1/xiaohongshu/list/user_notes',
            callPrice: 0.035,
            pageSize: 20,
            example: 'https://www.xiaohongshu.com/user/profile/5f1234567890abcdef123456',
            plan: (entry) => {
                const id = xhsUserId(entry);
                if (!id) throw new InputError(`Paste a profile link (xiaohongshu.com/user/profile/…) or the 24-character user ID: ${entry.slice(0, 80)}`);
                return { params: { id } };
            },
        },
        {
            key: 'detail',
            title: 'Note links or IDs',
            field: 'noteUrls',
            kind: 'note',
            event: 'note-detail',
            path: '/v1/xiaohongshu/get/note',
            callPrice: 0.045,
            single: true,
            example: 'https://www.xiaohongshu.com/explore/6650a1b2000000001e00abcd',
            plan: (entry) => {
                const url = extractUrl(entry);
                return url ? { params: { url } } : { params: { id: noteIdOrThrow(entry) } };
            },
        },
        {
            key: 'comments',
            title: 'Note links or IDs for comments',
            field: 'commentNoteUrls',
            maxField: 'maxCommentsPerNote',
            kind: 'comment',
            event: 'note-comment',
            path: '/v1/xiaohongshu/list/note_comments',
            callPrice: 0.045,
            pageSize: 10,
            example: '6650a1b2000000001e00abcd',
            plan: (entry, input) => ({ params: { id: noteIdOrThrow(entry), sort: opt(input.commentSort) } }),
        },
    ],
    readme: {
        intro: 'Get Xiaohongshu (RedNote, 小红书) notes by keyword or from any account, the full detail of notes you already have, and their comments. No Xiaohongshu account, no cookies, no browser: paste keywords or links and click Start.',
        zh: {
            intro: '批量获取小红书笔记数据，可以用 okdata 社媒数据 API 的这个小红书 Actor：不用登录小红书，不用 Cookie，也不用开浏览器。一次可以填多个关键词（按综合、最新或最热排序，可以只要视频或图文，也可以限定发布时间）、多个账号主页链接，或者一批笔记链接。笔记链接还能用来拿评论，每条评论带点赞数、回复数、IP 属地和时间。',
            events: {
                'search-note': '关键词搜到的笔记',
                'profile-note': '账号主页里的笔记',
                'note-detail': '笔记详情（全文、全部图片和各项计数）',
                'note-comment': '评论',
            },
        },
        uses: [
            'Find what people say about a product, brand or category on RedNote, with likes and saves to rank it.',
            'Track a competitor\'s or a creator\'s notes and how each one performs.',
            'Collect comments under your own or a competitor\'s notes for feedback and FAQ ideas.',
            'Feed RedNote notes into an AI agent, a spreadsheet or a dashboard on a schedule.',
        ],
        returns: {
            search: 'Notes: title, text, likes, saves, comments, shares, images, hashtags, author, time',
            profile: 'The account\'s notes, newest first, with the same fields',
            detail: 'Full text, all images and every count of each note',
            comments: 'Comments: text, likes, reply count, IP region, time',
        },
        exampleInput: { searchQueries: ['防晒霜 推荐'], sort: 'popular', maxNotesPerQuery: 40 },
        costExample: '40 notes from one keyword: 40 × $0.0045 = $0.18.',
        singleNoun: 'note details',
        faq: [
            ['Can I use a share link?', 'Yes for note details: share links and full links both work. For comments and accounts, paste the full xiaohongshu.com link or the ID.'],
            ['Why does a search return fewer notes than I asked for?', 'Xiaohongshu shows a limited number of results per keyword. Try a narrower keyword, another sort order, or a time filter to reach different notes.'],
        ],
    },
};
