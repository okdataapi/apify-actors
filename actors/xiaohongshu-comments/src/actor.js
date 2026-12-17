// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, opt, xhsNoteId } from './lib/links.js';

export default {
    name: 'xiaohongshu-comments',
    order: 11,
    title: 'Xiaohongshu (RedNote) 小红书 Comments Scraper – No Login',
    description: 'Scrape the comments on Xiaohongshu (RedNote, 小红书) notes: text, likes, reply counts, IP region and time. Paste note links, no login, no cookies.',
    seoTitle: 'Xiaohongshu (RedNote) Comments Scraper (小红书评论)',
    seoDescription: 'Export the comments on Xiaohongshu / RedNote (小红书) notes with likes, replies, IP region and time. No login. JSON, CSV or Excel.',
    platformName: 'Xiaohongshu comments',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'AUTOMATION'],
    views: ['comments'],
    events: {
        comment: { title: 'Comment', description: 'One comment on a note you gave.', priceUsd: 0.006 },
    },
    input: {
        noteUrls: {
            title: 'Note links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Full note links (xiaohongshu.com/explore/…) or 24-character note IDs, one per line.',
            prefill: ['https://www.xiaohongshu.com/explore/688f78f0000000002203a87b'],
        },
        sort: {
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
    sections: [{
        key: 'comments',
        title: 'Note links or IDs',
        field: 'noteUrls',
        maxField: 'maxCommentsPerNote',
        kind: 'comment',
        event: 'comment',
        path: '/v1/xiaohongshu/list/note_comments',
        callPrice: 0.045,
        pageSize: 10,
        example: '6650a1b2000000001e00abcd',
        plan: (entry, input) => {
            const id = xhsNoteId(entry);
            if (!id) throw new InputError(`Paste a full note link (xiaohongshu.com/explore/…) or the 24-character note ID: ${entry.slice(0, 80)}`);
            return { params: { id, sort: opt(input.sort) } };
        },
    }],
    readme: {
        intro: 'Export the comments on any Xiaohongshu (RedNote, 小红书) note: what people say, how many liked each comment, how many replies it has, the IP region and the time. Paste note links and click Start; no account or cookies.',
        uses: [
            'Read what buyers ask and complain about under product and review notes.',
            'Measure reactions to your own or a competitor\'s campaign notes.',
            'Feed comments into sentiment analysis or an AI summary.',
        ],
        returns: { comments: 'Comments: text, likes, reply count, IP region, time, commenter' },
        howTo: 'note links or IDs, one per line',
        exampleInput: { noteUrls: ['https://www.xiaohongshu.com/explore/688f78f0000000002203a87b'], sort: 'most_liked', maxCommentsPerNote: 50 },
        costExample: '50 comments: 50 × $0.006 = $0.30.',
        faq: [['Do share links (xhslink.com) work?', 'Not here: open the share link and paste the full xiaohongshu.com/explore/… link, or the note ID.']],
    },
};
