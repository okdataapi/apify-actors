# Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login

Get Kuaishou (快手) videos by keyword or from any account, and the comments under them. No Kuaishou account, no cookies, no browser: paste keywords, user IDs or video links and click Start.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Search keywords | Videos: caption, plays, likes, comments, shares, author, time |
| User IDs | The account's videos, newest or most popular first |
| Video links or IDs for comments | Comments: text, likes, IP region, time |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Research products, brands and trends in Kuaishou's lower-tier-city audience.
- Monitor competitor and creator accounts and how each video performs.
- Collect comments for customer feedback and content ideas.
- Track Kuaishou next to Douyin with the same fields.

## Several keywords in one run

Give two or more keywords and each video comes back once, however many keywords found it. Its `matched_keywords` field lists every keyword that found it and its rank there (1 is the first result); `input` is the first of them in your list. Each keyword is searched to the same depth (**Max videos per keyword**), counting videos an earlier keyword already found, so the counts compare fairly and a keyword can add fewer new rows than that.

The run also saves a keyword comparison in the key-value store record `KEYWORD_COMPARISON`: for each keyword, how many results it found and how many no other keyword found; for each pair of keywords, how many results both found and what share of each keyword's results that is.

A run without your own okdata API key is a free sample (see Pricing); the keywords share it evenly, so each is searched as deep as the others.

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

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-kuaishou-scraper).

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
| `id`, `post_id`, `parent_id` | The comment, the post it is under, and the comment it replies to (`null` for top-level comments). |
| `text`, `published_at` | What it says and when it was posted. |
| `author` | Who wrote it: `id`, `name`, `avatar_url`. |
| `likes`, `replies`, `ip_location` | Likes, reply count and the region the platform shows next to it. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason. Runs with search keywords also save the keyword comparison in `KEYWORD_COMPARISON` (see "Several keywords in one run").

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

The run carries on with the next input, and the `OUTPUT` record of the run lists the inputs that returned nothing, with the reason.

**Can I run it on a schedule or send the results somewhere?**

Yes. Use Apify Schedules to run it daily or hourly, and integrations or webhooks to send results to Google Sheets, Slack, Make, Zapier, n8n or your own API.

**What data does it return?**

Public posts, comments and counts as the platform shows them. It does not return private messages, contact details or follower lists. Use the data in line with the platform's terms and the laws that apply to you.

## More okdata Actors

- [Xiaohongshu (RedNote) 小红书 Scraper – Notes, Comments, No Login](https://apify.com/okdata/xiaohongshu-scraper)
- [China Social Media Scraper – Douyin, RedNote, Weibo, WeChat](https://apify.com/okdata/china-social-media-scraper)
- [WeChat Channels 视频号 Scraper – Videos, Comments, No Login](https://apify.com/okdata/wechat-channels-scraper)
- [Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login](https://apify.com/okdata/bilibili-scraper)
- [Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login](https://apify.com/okdata/weibo-scraper)
- [Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login](https://apify.com/okdataapi/douyin-keyword-search)

---

Built by [okdata](https://okdata.online/?src=apify-kuaishou-scraper): public social and content data from 130+ platforms through one API key.
