# Douyin 抖音 Scraper – Videos, Comments, Accounts, No Login

Get Douyin (抖音, the Chinese TikTok) videos by keyword or from any account, the detail of videos you already have, and their comments. No Douyin account, no cookies, no browser: paste keywords, links or share texts and click Start.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results (at most 3 video details). With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Search keywords | Videos: text, likes, comments, shares, saves, hashtags, author, time |
| Account links or sec_uid | The account's videos, newest or most liked first, with the same fields |
| Video links or IDs | Text, counts, author, music and hashtags of each video |
| Video links or IDs for comments | Comments: text, likes, reply count, IP region, time |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Research what sells and trends on Douyin for a product, brand or category, ranked by likes and shares.
- Monitor competitors' and creators' accounts and how each video performs.
- Collect comments under videos for customer feedback, objections and content ideas.
- Send Douyin data to an AI agent, a spreadsheet or a dashboard on a schedule.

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
    "id": "7653421528251687673",
    "url": "https://www.douyin.com/video/7653421528251687673",
    "type": "video",
    "text": "从野餐垫到宿营车🏕️露营的尽头是破产 #露营入坑全过程 #露营装备 #露营的尽头是什么 #露营人的痛 #宿营车",
    "lang": "zh",
    "published_at": "2026-06-20T10:24:21.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 25981,
      "verified": true
    },
    "metrics": {
      "likes": 14649,
      "comments": 3576,
      "shares": 38265,
      "favorites": 2695
    },
    "images": null,
    "hashtags": [
      "露营入坑全过程",
      "露营装备",
      "露营的尽头是什么",
      "露营人的痛",
      "宿营车"
    ],
    "fetched_at": "2026-12-17T19:40:17.256Z"
  },
  {
    "kind": "comment",
    "input": "https://www.douyin.com/video/7653421528251687673",
    "id": "7653553509270831921",
    "post_id": "7653421528251687673",
    "parent_id": null,
    "text": "冒昧的问一句，市区的房子要是不住，可以给我吗",
    "published_at": "2026-06-20T18:56:35.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": null,
      "verified": null
    },
    "likes": 2570,
    "replies": 136,
    "ip_location": "福建",
    "fetched_at": "2026-12-17T19:40:39.578Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, account links, video links or share texts, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "露营装备"
  ],
  "sort": "most_liked",
  "maxVideosPerQuery": 21
}
```

## Pricing

Free to try. Without an okdata API key, each run is a free sample of at most 20 results (at most 3 video details). This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-douyin-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords as you would type them into the Douyin search box, one per line. |
| `sort` | Sort search results | Order of the search results. Options: `relevance` (Most relevant), `latest` (Newest first), `most_liked` (Most liked). Default: `"relevance"`. |
| `publishedWithin` | Published within | Only videos published in this period. Options: `any` (Any time), `day` (Last day), `week` (Last week), `half_year` (Last 6 months). Default: `"any"`. |
| `duration` | Video length | Only videos of this length. Options: `any` (Any length), `under_1_min` (Under 1 minute), `1_to_5_min` (1 to 5 minutes), `over_5_min` (Over 5 minutes). Default: `"any"`. |
| `maxVideosPerQuery` | Max videos per keyword | Search results come in pages of about 7 and the last page is kept whole, so a keyword can return a few more than this number. Default: `20`. |
| `profileUrls` | Account links or sec_uid | Account links (douyin.com/user/… or a v.douyin.com share link) or sec_uid IDs (MS4wLjABAAAA…), one per line. |
| `profileSort` | Sort account videos | Order of each account's videos. Options: `latest` (Newest first), `most_liked` (Most liked first). Default: `"latest"`. |
| `maxVideosPerProfile` | Max videos per account | Videos come in pages of about 20; the last page is kept whole. Default: `20`. |
| `videoUrls` | Video links or IDs | Video links (share links work, also with the share text around them) or video IDs, one per line. Returns the full detail of each video. |
| `commentVideoUrls` | Video links or IDs for comments | Video links (share links work) or video IDs, one per line. Returns the top-level comments on each video, hottest first. |
| `maxCommentsPerVideo` | Max comments per video | Comments come in pages of about 20; the last page is kept whole. Default: `20`. |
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
curl -X POST "https://api.apify.com/v2/acts/okdata~douyin-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["露营装备"],"sort":"most_liked","maxVideosPerQuery":21}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Can I paste the share text from the Douyin app?**

Yes. Paste the whole share text or just the v.douyin.com link; the link is read from it.

**Why does a search return fewer videos than I asked for?**

Douyin shows a limited number of results per keyword and filter. Try other keywords, another sort order or a time filter.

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

---

Built by [okdata](https://okdata.online/?src=apify-douyin-scraper): public social and content data from 130+ platforms through one API key.
