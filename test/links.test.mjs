import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../shared/links.js';
import { route } from '../actors/video-to-text/src/actor.js';

test('extractUrl finds the link inside a share text', () => {
    assert.equal(L.extractUrl('7.43 复制打开抖音，看看【某某的作品】 https://v.douyin.com/iAbCdEf/ 好看'), 'https://v.douyin.com/iAbCdEf/');
    assert.equal(L.extractUrl('no link'), null);
});

test('platform ID parsers', () => {
    assert.equal(L.xhsNoteId('https://www.xiaohongshu.com/explore/6650a1b2000000001e00abcd?xsec_token=x'), '6650a1b2000000001e00abcd');
    assert.equal(L.xhsUserId('https://www.xiaohongshu.com/user/profile/5f1234567890abcdef123456'), '5f1234567890abcdef123456');
    assert.equal(L.douyinVideoId('https://www.douyin.com/video/7301234567890123456'), '7301234567890123456');
    assert.equal(L.douyinVideoId('https://www.douyin.com/jingxuan?modal_id=7301234567890123456'), '7301234567890123456');
    assert.equal(L.douyinUserId('https://www.douyin.com/user/MS4wLjABAAAAabc-DEF_1'), 'MS4wLjABAAAAabc-DEF_1');
    assert.equal(L.kuaishouVideoId('https://www.kuaishou.com/short-video/3xv88urbnic5abk'), '3xv88urbnic5abk');
    assert.equal(L.bilibiliVideoId('https://www.bilibili.com/video/BV1xx411c7mD/?p=1'), 'BV1xx411c7mD');
    assert.equal(L.bilibiliUserId('https://space.bilibili.com/8047632/video'), '8047632');
    assert.equal(L.weiboUserId('https://weibo.com/u/2803301701'), '2803301701');
    assert.equal(L.zhihuQuestionId('https://www.zhihu.com/question/55043447/answer/1'), '55043447');
    assert.equal(L.instagramShortcode('https://www.instagram.com/reel/DeCPVhERA8e/'), 'DeCPVhERA8e');
    assert.equal(L.wechatAccountId('gh_363b924965e9'), 'gh_363b924965e9');
    assert.equal(L.wechatAccountId('36氪'), null);
    assert.equal(L.channelsAccountId('v2_abc@finder'), 'v2_abc@finder');
    assert.equal(L.wechatArticleUrl('https://mp.weixin.qq.com/s/abc'), 'https://mp.weixin.qq.com/s/abc');
});

test('idOrUrl and opt', () => {
    assert.deepEqual(L.idOrUrl('3xv88urbnic5abk', L.kuaishouVideoId, 'v'), { id: '3xv88urbnic5abk' });
    assert.deepEqual(L.idOrUrl('https://v.kuaishou.com/abc', L.kuaishouVideoId, 'v'), { url: 'https://v.kuaishou.com/abc' });
    assert.throws(() => L.idOrUrl('nonsense', L.kuaishouVideoId, 'v'), L.InputError);
    assert.equal(L.opt('any'), undefined);
    assert.equal(L.opt('latest'), 'latest');
});

test('video-to-text routes links and IDs to the right platform', () => {
    assert.equal(route('https://v.douyin.com/abc/').target.platform, 'douyin');
    assert.equal(route('64c8df3b000000001700cdbc').target.platform, 'xiaohongshu');
    assert.equal(route('3xv88urbnic5abk').target.platform, 'kuaishou');
    assert.deepEqual(route('BV1KjoxBoEQJ'), { target: null, params: { id: 'BV1KjoxBoEQJ' } });
    assert.deepEqual(route('https://b23.tv/xyz'), { target: null, params: { url: 'https://b23.tv/xyz' } });
    // The Actor has its own copy of the shared lib, so match by name, not by class.
    assert.throws(() => route('https://youtube.com/watch?v=1'), { name: 'InputError' });
});
