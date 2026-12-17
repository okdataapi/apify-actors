// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, wechatArticleUrl } from './lib/links.js';

export default {
    name: 'wechat-article-comments',
    order: 15,
    title: 'WeChat Article 公众号 Comments Scraper – No Login',
    description: 'Scrape the featured comments (精选留言) on WeChat Official Account articles: text, likes, reply counts, IP region and time. Paste article links, no QR login.',
    seoTitle: 'WeChat Article Comments Scraper (公众号留言)',
    seoDescription: 'Export the featured comments (精选留言) on WeChat Official Account (公众号) articles with likes, replies, IP region and time. No QR login.',
    platformName: 'WeChat article comments',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'AUTOMATION'],
    views: ['comments'],
    events: {
        comment: { title: 'Comment', description: 'One featured comment on an article you gave.', priceUsd: 0.006 },
    },
    input: {
        articleUrls: {
            title: 'Article links',
            type: 'array',
            editor: 'stringList',
            description: 'Article links (short mp.weixin.qq.com/s/… links or long links with __biz, mid, idx and sn), one per line.',
            prefill: ['https://mp.weixin.qq.com/s?__biz=MjM5MjAxNDM4MA==&mid=2667044935&idx=1&sn=05212d520417484f4402bdad73f527ec'],
        },
        maxCommentsPerArticle: {
            title: 'Max comments per article',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 2000,
            description: 'Comments come in pages of about 20; the last page is kept whole.',
        },
    },
    sections: [{
        key: 'comments',
        title: 'Article links',
        field: 'articleUrls',
        maxField: 'maxCommentsPerArticle',
        kind: 'comment',
        event: 'comment',
        path: '/v1/wechat_mp/list/article_comments',
        callPrice: 0.035,
        pageSize: 20,
        example: 'https://mp.weixin.qq.com/s/xxxxxxxx',
        plan: (entry) => {
            const url = wechatArticleUrl(entry);
            if (!url) throw new InputError(`Not a WeChat article link (mp.weixin.qq.com/s…): ${entry.slice(0, 80)}`);
            return { params: { url } };
        },
    }],
    readme: {
        intro: 'Export the featured comments (精选留言) under WeChat Official Account (微信公众号) articles: what readers say, likes, reply counts, pinned comments, the IP region and the time. Paste article links and click Start; no QR login.',
        uses: [
            'Read reader reactions to your own or competitors\' articles.',
            'Find questions and objections to answer in your next article.',
            'Feed comments into sentiment analysis or an AI summary.',
        ],
        returns: { comments: 'Featured comments: text, likes, reply count, IP region, time, commenter' },
        howTo: 'article links, one per line',
        exampleInput: { articleUrls: ['https://mp.weixin.qq.com/s?__biz=MjM5MjAxNDM4MA==&mid=2667044935&idx=1&sn=05212d520417484f4402bdad73f527ec'] },
        costExample: '20 comments: 20 × $0.006 = $0.12.',
        faq: [['Why are there fewer comments than the article shows?', 'WeChat shows only the comments the author featured (精选留言); those are the ones you get.']],
    },
};
