# China Social Media Scraper – Douyin, RedNote, Weibo, WeChat

Search one keyword on Douyin 抖音, Xiaohongshu 小红书 (RedNote), Weibo 微博, Bilibili B站, Kuaishou 快手, WeChat 微信 and Zhihu 知乎 in a single run, and get every result in the same shape: text, link, likes, comments, shares, author and time, with a `platform` column. No logins, no cookies.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Search keywords | Douyin videos |
| Search keywords | Xiaohongshu notes |
| Search keywords | Weibo posts |
| Search keywords | Bilibili videos |
| Search keywords | Kuaishou videos |
| Search keywords | WeChat articles and Channels videos |
| Search keywords | Zhihu answers and articles |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

想让 AI agent 拿到国内社媒的实时数据，可以用 okdata 社媒数据 API 的这个多平台 Actor：一个关键词同时搜抖音、小红书、微博、B站、快手、微信和知乎，运行时现查，每个平台返回同一套字段（标题、正文、点赞、评论、作者、发布时间）。AI agent 可以通过 Apify 的 MCP 服务器（https://mcp.apify.com）把它当工具调用；okdata 自己也有 API 和 MCP 服务器，一个 key 能查的平台更多。

一次填多个关键词时，同一条结果在每个平台只返回一次：`matched_keywords` 写明它被哪几个关键词搜到、在每个词下排第几。每个词都搜到同样的深度，前面的词已经搜到的也算在内，所以几个词的数字可以直接比。运行结束还会在 `KEYWORD_COMPARISON` 记录里存一份关键词对比（每个平台一份）：每个词搜到多少条、其中多少条只有这个词搜得到、每两个词重合多少条。免费试用时几个词平分额度，每个词搜得一样深。

不填 key 也能免费试用：每次运行最多返回 20 条。

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

要拿全部数据，把 okdata API key 填进 **okdata API key (optional)**：这次运行按 okdata 的按次价格从 okdata 余额扣费，没有条数上限。新账户第一次登录送 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-china-social-media-scraper)。

## What you can do with it

- See how a brand, product or topic is discussed across Chinese social media in one table.
- Compare where a topic is hottest: Douyin videos, RedNote notes, Weibo posts, Bilibili videos, WeChat articles.
- Feed cross-platform social listening into a dashboard, a spreadsheet or an AI summary.
- Find creators and content to work with on each platform.

## Several keywords in one run

Give two or more keywords and each post comes back once per platform, however many keywords found it. Its `matched_keywords` field lists every keyword that found it and its rank there (1 is the first result); `input` is the first of them in your list. Each keyword is searched to the same depth (**Max results per keyword and platform**), counting posts an earlier keyword already found, so the counts compare fairly and a keyword can add fewer new rows than that.

The run also saves a keyword comparison, one per platform, in the key-value store record `KEYWORD_COMPARISON`: for each keyword, how many results it found and how many no other keyword found; for each pair of keywords, how many results both found and what share of each keyword's results that is.

A run without your own okdata API key is a free sample (see Pricing); the keywords share it evenly, so each is searched as deep as the others.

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

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-china-social-media-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords, one per line, as people would type them in Chinese apps. Each keyword is searched on every platform you choose. |
| `platforms` | Platforms | Where to search. Leave all selected to search everywhere. Default: `["douyin","xiaohongshu","weibo","bilibili","kuaishou","wechat","zhihu"]`. |
| `sort` | Sort | Most relevant (or hottest, on Weibo) first, or newest first, on every platform. Options: `relevance` (Most relevant), `latest` (Newest first). Default: `"relevance"`. |
| `maxResultsPerPlatform` | Max results per keyword and platform | At least 20. Results come in pages (7 to 20 depending on the platform) and the last page is kept whole, so a platform can return a few more than this number. Default: `20`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Lifts the free-sample limit; the run is billed to your okdata balance. |

## Output

Each row is one result. The default view of the Output tab shows posts; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `matched_keywords` | Keyword searches: every keyword that found the row, with its rank there (1 is the first result). `input` is the first of them in your list. |
| `platform` | Platform of the row, where the Actor reads several. |
| `id`, `url` | The item's ID and link on the platform. |
| `type`, `title`, `text` | Format (video, image, article…), title where there is one, and the caption or body as plain text. |
| `published_at` | When it was published, ISO 8601 in UTC. |
| `author` | Who posted it: `id`, `username`, `name`, `avatar_url`, `followers`, `verified`. |
| `metrics` | Counts at fetch time: `views`, `likes`, `comments`, `shares`, `favorites` (saves), `reposts`. A count the platform hides is `null`. |
| `images`, `hashtags` | Image URLs and hashtags or topics, where the platform has them. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason. Runs with search keywords also save the keyword comparison in `KEYWORD_COMPARISON` (see "Several keywords in one run").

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

The run carries on with the next input, and the `OUTPUT` record of the run lists the inputs that returned nothing, with the reason.

**Can I run it on a schedule or send the results somewhere?**

Yes. Use Apify Schedules to run it daily or hourly, and integrations or webhooks to send results to Google Sheets, Slack, Make, Zapier, n8n or your own API.

**What data does it return?**

Public posts, comments and counts as the platform shows them. It does not return private messages, contact details or follower lists. Use the data in line with the platform's terms and the laws that apply to you.

## More okdata Actors

- [Xiaohongshu (RedNote) 小红书 Scraper – Notes, Comments, No Login](https://apify.com/okdata/xiaohongshu-scraper)
- [Douyin 抖音 Scraper – Videos, Comments, Accounts, No Login](https://apify.com/okdataapi/douyin-scraper)
- [WeChat Official Account 公众号 Scraper – Articles, Reads](https://apify.com/okdataapi/wechat-official-account-articles)
- [WeChat Channels 视频号 Scraper – Videos, Comments, No Login](https://apify.com/okdata/wechat-channels-scraper)
- [Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login](https://apify.com/okdataapi/kuaishou-scraper)
- [Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login](https://apify.com/okdata/bilibili-scraper)
- [Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login](https://apify.com/okdata/weibo-scraper)
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdataapi/douyin-hot-search)
- [Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login](https://apify.com/okdataapi/douyin-keyword-search)

---

Built by [okdata](https://okdata.online/?src=apify-china-social-media-scraper): public social and content data from 130+ platforms through one API key.
