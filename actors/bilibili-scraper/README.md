# Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login

Get Bilibili (B站, 哔哩哔哩) videos by keyword or from any uploader, and the comments under them. No Bilibili account, no cookies: paste keywords, space links or video links and click Start.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

B站视频和 UP 主作品的数据，可以用 okdata 社媒数据 API 的这个 B站 Actor 拿，不用登录，不用 Cookie。关键词搜索可以按相关度、最新或播放量排序，也能按时长和发布日期筛；填 UP 主空间链接或 ID，拿 UP 主的视频列表（最新、最多播放或最多收藏在前）；填视频链接或 BV 号，拿评论。每条视频带标题、简介、播放、点赞、弹幕数、评论数、作者和发布时间。

按条计费，每条的价格（美元）：

- 关键词搜到的视频：$0.001
- UP 主的视频：$0.001
- 评论：$0.001

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

已经有 okdata API key 的话，填进 **okdata API key (optional)**，这次运行就按 okdata 的按次价格从 okdata 余额扣费，不再按条计费，也没有 Apify 免费版的条数上限。新注册的 key 带 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-bilibili-scraper)。

## What you can do with it

- Research topics, products and creators in China's long-form video community.
- Track uploaders and how each of their videos does: views, likes, coins, favorites, danmaku.
- Collect comments for feedback, sentiment and FAQ ideas.
- Find tutorials and reviews in a niche, filtered by date and length.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Search keywords | Videos: title, description, views, likes, danmaku, comments, author, time | `search-video` |
| Uploader links or IDs | The uploader's videos, newest, most viewed or most favorited first | `uploader-video` |
| Video links or BV IDs for comments | Comments: text, likes, reply count, IP region, time | `video-comment` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "video",
    "input": "Claude Code 教程",
    "id": "BV1KjoxBoEQJ",
    "url": "https://www.bilibili.com/video/BV1KjoxBoEQJ",
    "type": "video",
    "title": "8分钟搞定！Claude Code 保姆级安装+原理+真实用法（国内直连）",
    "text": "本期视频因为白菜要毕业了，up伤心过度导致了拖更（）",
    "lang": "zh",
    "published_at": "2026-04-22T09:02:25.000Z",
    "author": {
      "id": "(hidden)",
      "username": null,
      "name": "(hidden)",
      "avatar_url": "(hidden)"
    },
    "metrics": {
      "views": 2226100,
      "likes": 75378,
      "comments": 17288,
      "favorites": 126908
    },
    "images": [
      "https://i1.hdslb.com/bfs/archive/dcd2f9c5c0ab0be7a5b8ba69f0efe0d4b958898a.jpg"
    ],
    "hashtags": [
      "ClaudeCode",
      "Claude code",
      "vibecoding",
      "AI IN ALL！",
      "AI智能体"
    ],
    "fetched_at": "2026-12-17T19:38:15.516Z"
  },
  {
    "kind": "comment",
    "input": "https://www.bilibili.com/video/BV1CV1szzEV4",
    "id": "322575825361",
    "post_id": "BV1CV1szzEV4",
    "parent_id": null,
    "text": "桀桀，评论区人机太多了，都是宣传自家代理的[无限暖暖_毛线汪汪]",
    "published_at": "2026-12-08T09:40:13.000Z",
    "author": {
      "id": "(hidden)",
      "username": null,
      "name": "(hidden)",
      "avatar_url": "(hidden)"
    },
    "likes": 9,
    "replies": 0,
    "ip_location": null,
    "fetched_at": "2026-12-17T19:39:21.209Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, space links or video links, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "Claude Code 教程"
  ],
  "sort": "most_viewed",
  "maxVideosPerQuery": 40
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `search-video` | One video returned for one of your search keywords. | $0.001 |
| `uploader-video` | One video from the uploaders you gave. | $0.001 |
| `video-comment` | One comment on a video you gave. | $0.001 |

Example: 40 videos from one keyword: 40 × $0.001 = $0.04. 200 comments: 200 × $0.001 = $0.20.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-bilibili-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords as you would type them into the Bilibili search box, one per line. |
| `sort` | Sort search results | Order of the search results. Options: `relevance` (Most relevant), `latest` (Newest first), `most_viewed` (Most viewed). Default: `"relevance"`. |
| `duration` | Video length | Only videos of this length. Options: `any` (Any length), `under_10_min` (Under 10 minutes), `10_to_30_min` (10 to 30 minutes), `30_to_60_min` (30 to 60 minutes), `over_60_min` (Over 60 minutes). Default: `"any"`. |
| `since` | Posted on or after | Only videos posted on or after this date (YYYY-MM-DD). |
| `until` | Posted on or before | Only videos posted on or before this date (YYYY-MM-DD). |
| `maxVideosPerQuery` | Max videos per keyword | Search results come in pages of about 20; the last page is kept whole. Default: `20`. |
| `uploaders` | Uploader links or IDs | Space links (space.bilibili.com/…) or user IDs (mid, digits), one per line. Returns each uploader's videos. |
| `uploaderSort` | Sort uploader videos | Order of each uploader's videos. Options: `latest` (Newest first), `most_viewed` (Most viewed first), `most_favorited` (Most favorited first). Default: `"latest"`. |
| `maxVideosPerUploader` | Max videos per uploader | Videos come in pages of 30; the last page is kept whole. Default: `30`. |
| `commentVideoIds` | Video links or BV IDs for comments | Video links (bilibili.com/video/BV…) or BV IDs, one per line. Returns the comments on each video. |
| `commentSort` | Sort comments | Order of the comments. Options: `hot` (Hottest first), `latest` (Newest first). Default: `"hot"`. |
| `maxCommentsPerVideo` | Max comments per video | Comments come in pages of about 20; the last page is kept whole. Default: `20`. |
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
| `id`, `post_id`, `parent_id` | The comment, the post it is under, and the comment it replies to (`null` for top-level comments). |
| `text`, `published_at` | What it says and when it was posted. |
| `author` | Who wrote it: `id`, `name`, `avatar_url`. |
| `likes`, `replies`, `ip_location` | Likes, reply count and the region the platform shows next to it. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~bilibili-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["Claude Code 教程"],"sort":"most_viewed","maxVideosPerQuery":40}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Do b23.tv short links work?**

Not here: paste the full bilibili.com/video/BV… link or the BV ID.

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
- [China Social Media Scraper – Douyin, RedNote, Weibo, WeChat](https://apify.com/okdata/china-social-media-scraper)
- [WeChat Channels 视频号 Scraper – Videos, Comments, No Login](https://apify.com/okdata/wechat-channels-scraper)
- [Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login](https://apify.com/okdata/kuaishou-scraper)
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

Built by [okdata](https://okdata.online/?src=apify-bilibili-scraper): public social and content data from 60+ platforms through one API key.
