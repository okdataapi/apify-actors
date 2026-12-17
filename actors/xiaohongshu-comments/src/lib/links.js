// Turn what people paste (links, share texts, IDs) into the IDs okdata endpoints take.
// Every helper returns a string or null; none of them makes a network call.

export class InputError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InputError';
    }
}

const URL_RE = /https?:\/\/[^\s"'<>，。！？、；：（）【】《》「」]+/i;

/** The first http(s) link in a pasted text (share texts carry one), or null. */
export function extractUrl(text) {
    const match = String(text ?? '').match(URL_RE);
    return match ? match[0].replace(/[),.;!?]+$/, '') : null;
}

const firstMatch = (text, regexes) => {
    for (const re of regexes) {
        const m = String(text ?? '').match(re);
        if (m) return m[1];
    }
    return null;
};

const queryParam = (url, name) => {
    try {
        return new URL(url).searchParams.get(name);
    } catch {
        return null;
    }
};

// Xiaohongshu (RedNote)
export const xhsNoteId = (text) => firstMatch(text, [
    /xiaohongshu\.com\/(?:explore|discovery\/item|note)\/([0-9a-f]{24})/i,
    /^\s*([0-9a-f]{24})\s*$/i,
]);
export const xhsUserId = (text) => firstMatch(text, [
    /xiaohongshu\.com\/user\/profile\/([0-9a-f]{24})/i,
    /^\s*([0-9a-f]{24})\s*$/i,
]);
export const xsecToken = (text) => {
    const url = extractUrl(text);
    return url ? queryParam(url, 'xsec_token') : null;
};

// Douyin
export const douyinVideoId = (text) => firstMatch(text, [
    /douyin\.com\/(?:video|note)\/(\d{15,21})/i,
    /iesdouyin\.com\/share\/(?:video|note|slides)\/(\d{15,21})/i,
    /[?&](?:modal_id|aweme_id|vid)=(\d{15,21})/i,
    /^\s*(\d{15,21})\s*$/,
]);
export const douyinUserId = (text) => firstMatch(text, [
    /douyin\.com\/user\/(MS4wLjABAAAA[\w-]+)/i,
    /[?&]sec_uid=(MS4wLjABAAAA[\w-]+)/i,
    /^\s*(MS4wLjABAAAA[\w-]+)\s*$/,
]);

// Kuaishou
export const kuaishouVideoId = (text) => firstMatch(text, [
    /kuaishou\.com\/(?:short-video|fw\/photo|photo)\/([0-9a-z]{10,20})/i,
    /^\s*(3x[0-9a-z]{8,18})\s*$/i,
]);
export const kuaishouUserId = (text) => firstMatch(text, [/^\s*(\d{4,15})\s*$/]);

// Bilibili
export const bilibiliVideoId = (text) => firstMatch(text, [/(BV[0-9A-Za-z]{10})/]);
export const bilibiliUserId = (text) => firstMatch(text, [
    /space\.bilibili\.com\/(\d{1,15})/i,
    /^\s*(\d{1,15})\s*$/,
]);

// Weibo
export const weiboUserId = (text) => firstMatch(text, [
    /weibo\.(?:com|cn)\/(?:u|profile)\/(\d{5,12})/i,
    /weibo\.com\/(\d{5,12})(?:[/?#]|$)/i,
    /[?&]uid=(\d{5,12})/i,
    /^\s*(\d{5,12})\s*$/,
]);

// Zhihu
export const zhihuQuestionId = (text) => firstMatch(text, [
    /zhihu\.com\/question\/(\d{4,15})/i,
    /^\s*(\d{4,15})\s*$/,
]);
export const zhihuAnswerId = (text) => firstMatch(text, [
    /zhihu\.com\/(?:question\/\d+\/)?answer\/(\d{4,15})/i,
    /^\s*(\d{4,15})\s*$/,
]);

// WeChat
export const wechatArticleUrl = (text) => {
    const url = extractUrl(text);
    return url && /mp\.weixin\.qq\.com\/s/i.test(url) ? url : null;
};
export const wechatAccountId = (text) => firstMatch(text, [
    /^\s*(gh_[0-9a-f]{12})\s*$/i,
    /^\s*([a-zA-Z][\w-]{5,19})\s*$/,
]);
export const channelsAccountId = (text) => firstMatch(text, [/^\s*(v2_[\w-]+@finder)\s*$/]);
export const channelsVideoId = (text) => firstMatch(text, [/^\s*(\d{10,25})\s*$/]);

// Instagram
export const instagramShortcode = (text) => firstMatch(text, [
    /instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]{5,20})/i,
    /^\s*([\w-]{8,14})\s*$/,
]);

/** Drop the "any" choice of a select, so the endpoint's own default applies. */
export const opt = (value) => (value == null || value === '' || value === 'any' ? undefined : value);

/** Pick an `{ id }` or `{ url }` param from a pasted entry, or throw InputError. */
export function idOrUrl(entry, idParser, what) {
    const id = idParser(entry);
    if (id) return { id };
    const url = extractUrl(entry);
    if (url) return { url };
    throw new InputError(`Not a ${what} link or ID: ${String(entry).slice(0, 80)}`);
}
