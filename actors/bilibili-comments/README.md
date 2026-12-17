# Bilibili B站 Comments Scraper – No Login

Export the comments on any Bilibili (B站) video, hottest or newest first: what viewers say, likes, reply counts, the IP region and the time. Paste video links and click Start; no account or cookies.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Read viewer feedback on reviews, tutorials and product videos.
- Measure reactions to your own or a competitor's videos.
- Feed comments into sentiment analysis or an AI summary.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Video links or BV IDs | Comments: text, likes, reply count, IP region, time, commenter | `comment` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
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
  },
  {
    "kind": "comment",
    "input": "https://www.bilibili.com/video/BV1CV1szzEV4",
    "id": "321882912033",
    "post_id": "BV1CV1szzEV4",
    "parent_id": null,
    "text": "DNS 改 1.1.1、关 IPv6、时区手动设 UTC-4 这几条是真能对上 但虚拟机部署和充值全推给群 这就没法跟着做了",
    "published_at": "2026-12-01T11:56:33.000Z",
    "author": {
      "id": "(hidden)",
      "username": null,
      "name": "(hidden)",
      "avatar_url": "(hidden)"
    },
    "likes": 8,
    "replies": 3,
    "ip_location": null,
    "fetched_at": "2026-12-17T19:39:21.209Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: video links or BV IDs, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "videoUrls": [
    "https://www.bilibili.com/video/BV1CV1szzEV4"
  ],
  "sort": "hot",
  "maxCommentsPerVideo": 100
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `comment` | One comment on a video you gave. | $0.001 |

Example: 100 comments: 100 × $0.001 = $0.10.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-bilibili-comments).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `videoUrls` | Video links or BV IDs | Video links (bilibili.com/video/BV…) or BV IDs, one per line. |
| `sort` | Sort comments | Order of the comments. Options: `hot` (Hottest first), `latest` (Newest first). Default: `"hot"`. |
| `maxCommentsPerVideo` | Max comments per video | Comments come in pages of about 20; the last page is kept whole. Default: `100`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify. |

## Output

Each row is one result. The default view of the Output tab shows comments; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `id`, `post_id`, `parent_id` | The comment, the post it is under, and the comment it replies to (`null` for top-level comments). |
| `text`, `published_at` | What it says and when it was posted. |
| `author` | Who wrote it: `id`, `name`, `avatar_url`. |
| `likes`, `replies`, `ip_location` | Likes, reply count and the region the platform shows next to it. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~bilibili-comments/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"videoUrls":["https://www.bilibili.com/video/BV1CV1szzEV4"],"sort":"hot","maxCommentsPerVideo":100}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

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
- [Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login](https://apify.com/okdata/bilibili-scraper)
- [Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login](https://apify.com/okdata/weibo-scraper)
- [Video to Text – Douyin, Xiaohongshu, Kuaishou & Bilibili](https://apify.com/okdata/video-to-text)
- [Zhihu 知乎 Scraper – Answers, Articles, Questions, No Login](https://apify.com/okdata/zhihu-scraper)
- [Xiaohongshu (RedNote) 小红书 Comments Scraper – No Login](https://apify.com/okdata/xiaohongshu-comments)
- [Douyin 抖音 Comments Scraper – No Login](https://apify.com/okdata/douyin-comments)
- [Instagram Comments Scraper – Posts & Reels, No Login](https://apify.com/okdata/instagram-comments)
- [WeChat Article 公众号 Comments Scraper – No Login](https://apify.com/okdata/wechat-article-comments)
- [TikTok Trending Hashtags Scraper – By Country & Industry](https://apify.com/okdata/tiktok-trending-hashtags)
- [X (Twitter) Trends Scraper – Worldwide & by Country](https://apify.com/okdata/x-twitter-trends)
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdata/douyin-hot-search)

---

Built by [okdata](https://okdata.online/?src=apify-bilibili-comments): public social and content data from 60+ platforms through one API key.
