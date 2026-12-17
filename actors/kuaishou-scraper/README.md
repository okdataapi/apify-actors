# Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login

Get Kuaishou (快手) videos by keyword or from any account, and the comments under them. No Kuaishou account, no cookies, no browser: paste keywords, user IDs or video links and click Start.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Research products, brands and trends in Kuaishou's lower-tier-city audience.
- Monitor competitor and creator accounts and how each video performs.
- Collect comments for customer feedback and content ideas.
- Track Kuaishou next to Douyin with the same fields.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Search keywords | Videos: caption, plays, likes, comments, shares, author, time | `search-video` |
| User IDs | The account's videos, newest or most popular first | `account-video` |
| Video links or IDs for comments | Comments: text, likes, IP region, time | `video-comment` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "video",
    "input": "露营装备",
    "id": "3xsbgvgmkah583e",
    "url": "https://www.kuaishou.com/short-video/3xsbgvgmkah583e",
    "type": "video",
    "text": "老弟拿这个去露营？ #说年俗办年货 #户外露营 ",
    "lang": "zh",
    "published_at": "2026-01-17T02:44:55.861Z",
    "author": {
      "id": "(hidden)",
      "username": null,
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "verified": false
    },
    "metrics": {
      "views": 1468784,
      "likes": 8350,
      "comments": 305,
      "shares": 494,
      "favorites": 4476,
      "reposts": 0
    },
    "images": [
      "https://zj66.a.kwimgs.com/upic/2026/01/17/10/BMjAyNjAxMTcxMDQyMTlfNDg0MDM0NTIzN18xODUyMDYyNTkxNDBfMF8z_hd_Bad5f4bc7ade0f2e8c95433747050a7bf.kvif?tag=1-1797536521-scn-0-rvn2ku93lz-d000360a4bb7f876&type=hot&clientCacheKey=3xsbgvgmkah583e_hd.kvif&di=af10e59b&bp=10121"
    ],
    "hashtags": [
      "说年俗办年货",
      "户外露营"
    ],
    "fetched_at": "2026-12-17T19:42:02.180Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, user IDs or video links, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "露营装备"
  ],
  "sort": "popular",
  "maxVideosPerQuery": 20
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `search-video` | One video returned for one of your search keywords. | $0.003 |
| `account-video` | One video from the accounts you gave. | $0.002 |
| `video-comment` | One comment on a video you gave. | $0.001 |

Example: 20 videos from one keyword: 20 × $0.003 = $0.06. 100 comments: 100 × $0.001 = $0.10.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-kuaishou-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords as you would type them into the Kuaishou search box, one per line. |
| `sort` | Sort search results | Order of the search results. Options: `relevance` (Most relevant), `latest` (Newest first), `popular` (Most liked). Default: `"relevance"`. |
| `publishedWithin` | Published within | Only videos posted in this period. Options: `any` (Any time), `day` (Last day), `week` (Last week), `month` (Last month). Default: `"any"`. |
| `duration` | Video length | Only videos of this length. Options: `any` (Any length), `under_1_min` (Under 1 minute), `1_to_5_min` (1 to 5 minutes), `over_5_min` (Over 5 minutes). Default: `"any"`. |
| `maxVideosPerQuery` | Max videos per keyword | Search results come in pages of about 10; the last page is kept whole. Default: `20`. |
| `userIds` | User IDs | Kuaishou user IDs (digits, not the handle), one per line. A search result's author.id is one. Returns each account's videos. |
| `profileSort` | Sort account videos | Order of each account's videos. Options: `latest` (Newest first), `popular` (Most popular first). Default: `"latest"`. |
| `maxVideosPerUser` | Max videos per account | Videos come in pages of about 20; the last page is kept whole. Default: `20`. |
| `commentVideoUrls` | Video links or IDs for comments | Video links (kuaishou.com/short-video/… or v.kuaishou.com share links) or 3x… video IDs, one per line. Returns the top-level comments on each video. |
| `maxCommentsPerVideo` | Max comments per video | The first page holds 30 to 40 comments, later pages about 10; the last page is kept whole. Default: `20`. |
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
curl -X POST "https://api.apify.com/v2/acts/okdata~kuaishou-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["露营装备"],"sort":"popular","maxVideosPerQuery":20}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Where do I find a Kuaishou user ID?**

Run a keyword search first: every video has `author.id`, the digit user ID that "User IDs" needs. The 3x… part of a profile link is not it.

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

Built by [okdata](https://okdata.online/?src=apify-kuaishou-scraper): public social and content data from 60+ platforms through one API key.
