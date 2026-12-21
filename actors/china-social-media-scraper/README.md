# China Social Media Scraper – Douyin, RedNote, Weibo, WeChat

Search one keyword on Douyin 抖音, Xiaohongshu 小红书 (RedNote), Weibo 微博, Bilibili B站, Kuaishou 快手, WeChat 微信 and Zhihu 知乎 in a single run, and get every result in the same shape: text, link, likes, comments, shares, author and time, with a `platform` column. No logins, no cookies.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

想让 AI agent 拿到国内社媒的实时数据，可以用 okdata 社媒数据 API 的这个多平台 Actor：一个关键词同时搜抖音、小红书、微博、B站、快手、微信和知乎，运行时现查，每个平台返回同一套字段（标题、正文、点赞、评论、作者、发布时间）。AI agent 可以通过 Apify 的 MCP 服务器（https://mcp.apify.com）把它当工具调用；okdata 自己也有 API 和 MCP 服务器，一个 key 能查的平台更多。

按条计费，每条的价格（美元）：

- 抖音视频：$0.0045
- 小红书笔记：$0.0045
- 微博：$0.001
- B站视频：$0.001
- 快手视频：$0.003
- 微信文章或视频号作品：$0.002
- 知乎回答或文章：$0.001

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

已经有 okdata API key 的话，填进 **okdata API key (optional)**，这次运行就按 okdata 的按次价格从 okdata 余额扣费，不再按条计费，也没有 Apify 免费版的条数上限。新注册的 key 带 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-china-social-media-scraper)。

## What you can do with it

- See how a brand, product or topic is discussed across Chinese social media in one table.
- Compare where a topic is hottest: Douyin videos, RedNote notes, Weibo posts, Bilibili videos, WeChat articles.
- Feed cross-platform social listening into a dashboard, a spreadsheet or an AI summary.
- Find creators and content to work with on each platform.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Search keywords | Douyin videos | `douyin-video` |
| Search keywords | Xiaohongshu notes | `xiaohongshu-note` |
| Search keywords | Weibo posts | `weibo-post` |
| Search keywords | Bilibili videos | `bilibili-video` |
| Search keywords | Kuaishou videos | `kuaishou-video` |
| Search keywords | WeChat articles and Channels videos | `wechat-result` |
| Search keywords | Zhihu answers and articles | `zhihu-post` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "post",
    "input": "露营",
    "platform": "weibo",
    "id": "5368058466010071",
    "url": "https://weibo.com/1761179351/RsyvIpduD",
    "type": "image",
    "text": "深圳人的生活方式：\n随便找地方挖个坑，铺点沙子，10天后就会有100个二胎家庭，驱车十几公里去度假。\n如果你挖个坑，里面浇点水，旁边再铺块草皮，一半的深圳人会去那里露营。 ​",
    "lang": "zh",
    "published_at": "2026-11-22T06:18:55.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 12543344,
      "verified": true
    },
    "metrics": {
      "views": null,
      "likes": 1458,
      "comments": 225,
      "reposts": 70
    },
    "images": [
      "https://wx3.sinaimg.cn/orh960/001VbJczgy1ijaxyyhg39j63b04eokjq02.jpg",
      "https://wx1.sinaimg.cn/orh960/001VbJczgy1ijay03f5paj61401dk1kx02.jpg"
    ],
    "hashtags": null,
    "fetched_at": "2026-12-17T19:40:58.821Z"
  },
  {
    "kind": "post",
    "input": "露营",
    "platform": "bilibili",
    "id": "BV1icmozREty",
    "url": "https://www.bilibili.com/video/BV1icmozREty",
    "type": "video",
    "title": "房车不止能装五人，直接1080p！异环房车盲盒露营环游记全方位测评！",
    "text": "房车礼包一会发！\n省流：不太推荐奔着赠品抽，只推荐喜欢房车的玩家抽取\n载具界面的同乘五人只影响你开车时同乘的角色\n开启露营模式后可以通过牵手疯狂拉人\n牵手拉来的角色同意会和房车交互\n家具可以DIY，有初始家具包，额外的家具可以在地图上通过方斯购买\n离房车过远后，异环为了优化会把你家具收回去，等你靠近后重新加载，部分家具可能会加载失败，需要再次手动摆放（如视频 04:50 所示）\n房车还有偶遇剧情，但我脸黑反反复复调时间刷新地图没刷出来，…",
    "lang": "zh",
    "published_at": "2026-12-17T08:52:38.000Z",
    "author": {
      "id": "(hidden)",
      "username": null,
      "name": "(hidden)",
      "avatar_url": "(hidden)"
    },
    "metrics": {
      "views": 34359,
      "likes": 1548,
      "comments": 372,
      "favorites": 233
    },
    "images": [
      "https://i0.hdslb.com/bfs/archive/df64d1b9d220fa741e34363c0a0178f0eaadb84d.jpg"
    ],
    "hashtags": [
      "露营环游记",
      "异环1.6版本创作激励",
      "异环妮夏",
      "异环",
      "手游情报"
    ],
    "fetched_at": "2026-12-17T19:41:00.370Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, one per line, and the platforms to search.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "露营"
  ],
  "platforms": [
    "douyin",
    "xiaohongshu",
    "weibo",
    "bilibili"
  ],
  "maxResultsPerPlatform": 20
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `douyin-video` | One Douyin video found for a keyword. | $0.0045 |
| `xiaohongshu-note` | One Xiaohongshu (RedNote) note found for a keyword. | $0.0045 |
| `weibo-post` | One Weibo post found for a keyword. | $0.001 |
| `bilibili-video` | One Bilibili video found for a keyword. | $0.001 |
| `kuaishou-video` | One Kuaishou video found for a keyword. | $0.003 |
| `wechat-result` | One WeChat article or Channels video found for a keyword. | $0.002 |
| `zhihu-post` | One Zhihu answer or article found for a keyword. | $0.001 |

Example: one keyword, about 20 results on each of Douyin, Xiaohongshu, Weibo and Bilibili: 21 × $0.0045 + 20 × $0.0045 + 20 × $0.001 + 20 × $0.001 = $0.22.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-china-social-media-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords, one per line, as people would type them in Chinese apps. Each keyword is searched on every platform you choose. |
| `platforms` | Platforms | Where to search. Leave all selected to search everywhere. Default: `["douyin","xiaohongshu","weibo","bilibili","kuaishou","wechat","zhihu"]`. |
| `sort` | Sort | Most relevant (or hottest, on Weibo) first, or newest first, on every platform. Options: `relevance` (Most relevant), `latest` (Newest first). Default: `"relevance"`. |
| `maxResultsPerPlatform` | Max results per keyword and platform | At least 20. Results come in pages (7 to 20 depending on the platform) and the last page is kept whole, so a platform can return a few more than this number. Default: `20`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify. |

## Output

Each row is one result. The default view of the Output tab shows posts; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `platform` | Platform of the row, where the Actor reads several. |
| `id`, `url` | The item's ID and link on the platform. |
| `type`, `title`, `text` | Format (video, image, article…), title where there is one, and the caption or body as plain text. |
| `published_at` | When it was published, ISO 8601 in UTC. |
| `author` | Who posted it: `id`, `username`, `name`, `avatar_url`, `followers`, `verified`. |
| `metrics` | Counts at fetch time: `views`, `likes`, `comments`, `shares`, `favorites` (saves), `reposts`. A count the platform hides is `null`. |
| `images`, `hashtags` | Image URLs and hashtags or topics, where the platform has them. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~china-social-media-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["露营"],"platforms":["douyin","xiaohongshu","weibo","bilibili"],"maxResultsPerPlatform":20}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Are the fields the same on every platform?**

Yes: `title`, `text`, `url`, `author`, `metrics` and `published_at` mean the same everywhere; a count a platform does not show is `null`.

**Can I search only some platforms?**

Yes. Pick them in "Platforms". Each platform you pick is searched for every keyword.

**Do I need an account, cookies or a proxy?**

No. You do not log in to the platform and you do not need cookies or proxies. Paste keywords, links or IDs and click Start.

**How fresh is the data?**

It is fetched live when the run starts. Every row carries `fetched_at`.

**What happens when an input returns nothing?**

The run carries on with the next input, and the `OUTPUT` record of the run lists the inputs that returned nothing, with the reason. When priced per result, a run stops early if many inputs in a row return nothing (a list of dead links, for example); check those inputs and run again.

**Can I run it on a schedule or send the results somewhere?**

Yes. Use Apify Schedules to run it daily or hourly, and integrations or webhooks to send results to Google Sheets, Slack, Make, Zapier, n8n or your own API.

**What data does it return?**

Public posts, comments and counts as the platform shows them. It does not return private messages, contact details or follower lists. Use the data in line with the platform's terms and the laws that apply to you.

## More okdata Actors

- [Xiaohongshu (RedNote) 小红书 Scraper – Notes, Comments, No Login](https://apify.com/okdata/xiaohongshu-scraper)
- [Douyin 抖音 Scraper – Videos, Comments, Accounts, No Login](https://apify.com/okdata/douyin-scraper)
- [WeChat Official Account 公众号 Scraper – Articles, Reads](https://apify.com/okdata/wechat-official-account-articles)
- [WeChat Channels 视频号 Scraper – Videos, Comments, No Login](https://apify.com/okdata/wechat-channels-scraper)
- [Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login](https://apify.com/okdata/kuaishou-scraper)
- [Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login](https://apify.com/okdata/bilibili-scraper)
- [Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login](https://apify.com/okdata/weibo-scraper)
- [Video to Text – Douyin, Xiaohongshu, Kuaishou & Bilibili](https://apify.com/okdata/video-to-text)
- [Zhihu 知乎 Scraper – Answers, Articles, Questions, No Login](https://apify.com/okdata/zhihu-scraper)
- [Xiaohongshu (RedNote) 小红书 Comments Scraper – No Login](https://apify.com/okdata/xiaohongshu-comments)
- [Douyin 抖音 Comments Scraper – No Login](https://apify.com/okdata/douyin-comments)
- [Bilibili B站 Comments Scraper – No Login](https://apify.com/okdata/bilibili-comments)
- [Instagram Comments Scraper – Posts & Reels, No Login](https://apify.com/okdata/instagram-comments)
- [WeChat Article 公众号 Comments Scraper – No Login](https://apify.com/okdata/wechat-article-comments)
- [TikTok Trending Hashtags Scraper – By Country & Industry](https://apify.com/okdata/tiktok-trending-hashtags)
- [X (Twitter) Trends Scraper – Worldwide & by Country](https://apify.com/okdata/x-twitter-trends)
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdata/douyin-hot-search)

---

Built by [okdata](https://okdata.online/?src=apify-china-social-media-scraper): public social and content data from 60+ platforms through one API key.
