// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does charging and the free-plan limit.
import { InputError, bilibiliVideoId, douyinVideoId, extractUrl, kuaishouVideoId, xhsNoteId } from './lib/links.js';

const DOUYIN = { platform: 'douyin', event: 'douyin-transcript', path: '/v1/douyin/get/video_transcript', callPrice: 0.06 };
const XHS = { platform: 'xiaohongshu', event: 'xiaohongshu-transcript', path: '/v1/xiaohongshu/get/video_transcript', callPrice: 0.095 };
const KUAISHOU = { platform: 'kuaishou', event: 'kuaishou-transcript', path: '/v1/kuaishou/get/video_transcript', callPrice: 0.06 };
const BILI_ASR = { platform: 'bilibili', event: 'bilibili-transcript', path: '/v1/bilibili/videos/asr/get', callPrice: 0.065 };
const BILI_SUBS = { platform: 'bilibili', event: 'bilibili-subtitles', path: '/v1/bilibili/get/video_transcript', callPrice: 0.005 };

const HOSTS = [
    [/douyin\.com/i, DOUYIN, douyinVideoId],
    [/xiaohongshu\.com|xhslink\.com/i, XHS, xhsNoteId],
    [/kuaishou\.com|chenzhongtech\.com/i, KUAISHOU, kuaishouVideoId],
    [/bilibili\.com|b23\.tv/i, null, bilibiliVideoId],
];

/** Which platform an entry is from, and the id or url param to send. */
export function route(entry) {
    const url = extractUrl(entry);
    if (url) {
        for (const [re, target, idOf] of HOSTS) {
            if (!re.test(url)) continue;
            const id = idOf(url);
            return { target, params: id ? { id } : { url } };
        }
        throw new InputError(`Only Douyin, Xiaohongshu, Kuaishou and Bilibili links are supported: ${url.slice(0, 80)}`);
    }
    const text = entry.trim();
    if (bilibiliVideoId(text) === text) return { target: null, params: { id: text } };
    if (/^\d{15,21}$/.test(text)) return { target: DOUYIN, params: { id: text } };
    if (/^[0-9a-f]{24}$/i.test(text)) return { target: XHS, params: { id: text } };
    if (/^3x[0-9a-z]{8,18}$/i.test(text)) return { target: KUAISHOU, params: { id: text } };
    throw new InputError(`Not a supported video link or ID: ${text.slice(0, 80)}`);
}

export default {
    name: 'video-to-text',
    order: 9,
    title: 'Video to Text – Douyin 抖音, Xiaohongshu 小红书, Kuaishou 快手, Bilibili Transcripts',
    description: 'Turn Douyin, Xiaohongshu (RedNote), Kuaishou and Bilibili videos into text: the full transcript with timed segments, from a link or ID. No login, no downloads.',
    seoTitle: 'Video to Text – Douyin, RedNote & Bilibili Transcripts',
    seoDescription: 'Transcribe Douyin (抖音), Xiaohongshu (小红书), Kuaishou (快手) and Bilibili videos to text with timestamps, from links. Chinese speech to text, JSON or CSV.',
    platformName: 'Video transcripts',
    categories: ['VIDEOS', 'AI', 'SOCIAL_MEDIA'],
    multiPlatform: true,
    views: ['transcripts'],
    events: {
        'douyin-transcript': { title: 'Douyin transcript', description: 'The transcript of one Douyin video.', priceUsd: 0.08 },
        'xiaohongshu-transcript': { title: 'Xiaohongshu transcript', description: 'The transcript of one Xiaohongshu (RedNote) video note.', priceUsd: 0.12 },
        'kuaishou-transcript': { title: 'Kuaishou transcript', description: 'The transcript of one Kuaishou video.', priceUsd: 0.08 },
        'bilibili-subtitles': { title: 'Bilibili subtitles', description: 'The subtitles of one Bilibili video, as a transcript.', priceUsd: 0.007 },
        'bilibili-transcript': { title: 'Bilibili transcript', description: 'The transcript of one Bilibili video without subtitles, by speech recognition.', priceUsd: 0.085 },
    },
    input: {
        videoUrls: {
            title: 'Video links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Douyin, Xiaohongshu, Kuaishou or Bilibili video links (share links and share texts work) or video IDs, one per line. Videos up to 30 minutes.',
            prefill: ['https://www.bilibili.com/video/BV1KjoxBoEQJ'],
        },
        bilibiliSpeech: {
            title: 'Bilibili: speech recognition when there are no subtitles',
            type: 'boolean',
            default: true,
            description: 'Bilibili videos are read from their subtitles first. When a video has none, transcribe its sound instead (a Bilibili transcript event). Turn off to get subtitles only.',
        },
    },
    sections: [
        {
            key: 'transcript',
            title: 'Video links or IDs',
            field: 'videoUrls',
            kind: 'transcript',
            events: ['douyin-transcript', 'xiaohongshu-transcript', 'kuaishou-transcript', 'bilibili-subtitles', 'bilibili-transcript'],
            single: true,
            examples: ['https://www.bilibili.com/video/BV1KjoxBoEQJ', 'https://b23.tv/abcdef', '7616698712974233253', 'https://v.douyin.com/abcdef/',
                '64c8df3b000000001700cdbc', 'https://xhslink.com/abcdef', '3xv88urbnic5abk', 'https://v.kuaishou.com/abcdef'],
            plan: (entry, input) => {
                const { target, params } = route(entry);
                if (target) return { ...target, params };
                const speech = input.bilibiliSpeech !== false;
                if (!params.id) return { ...BILI_ASR, params };
                return { ...BILI_SUBS, params, fallback: speech ? { ...BILI_ASR, params } : null };
            },
        },
    ],
    readme: {
        intro: 'Paste Douyin 抖音, Xiaohongshu 小红书 (RedNote), Kuaishou 快手 or Bilibili B站 video links and get what is said in each video as text: the whole transcript plus timed segments. Mandarin speech is transcribed from the video\'s sound; Bilibili videos use their subtitles when they have them.',
        uses: [
            'Turn competitor and creator videos into text you can search, summarize or translate.',
            'Build scripts, hooks and talking points from top-performing short videos.',
            'Feed video content into AI agents, RAG and research notes.',
            'Make subtitles: every segment has start and end times in seconds.',
        ],
        returns: { transcript: 'The transcript: full text, language and timed segments' },
        howTo: 'video links, share texts or IDs, one per line',
        exampleInput: { videoUrls: ['https://www.bilibili.com/video/BV1KjoxBoEQJ', 'https://www.douyin.com/video/7653421528251687673'] },
        costExample: '10 Douyin videos: 10 × $0.08 = $0.80. 10 Bilibili videos with subtitles: 10 × $0.007 = $0.07.',
        singleNoun: 'transcripts',
        sampleNote: 'segments cut to the first few',
        faq: [
            ['Which videos work?', 'Douyin, Xiaohongshu (video notes), Kuaishou and Bilibili videos up to 30 minutes. Image notes have no transcript.'],
            ['Which languages?', 'Mandarin Chinese is the main case; other languages are transcribed as spoken. Bilibili subtitles come in the language the video has.'],
        ],
    },
};
