# TikTok Trending Hashtags Scraper – By Country & Industry

Get the hashtags rising on TikTok right now, country by country, from TikTok's own trend board: rank, the hashtag, its views in the period, and in `ext` the video count and the day-by-day interest curve. Pick 7, 30 or 90 days and narrow to one industry.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Spot rising hashtags early for content and ad campaigns, per market.
- Compare trends across the US, UK, Europe, Southeast Asia, Latin America and the Middle East.
- Track an industry's top hashtags (beauty, food, games…) week by week with Apify Schedules.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Countries | Hashtags: rank, name, views in the period (heat), link, video count and interest curve in ext | `hashtag` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "trend",
    "input": "US",
    "platform": "tiktok",
    "rank": 1,
    "name": "silverpalace",
    "heat": 34192716,
    "url": "https://www.tiktok.com/tag/silverpalace",
    "fetched_at": "2026-12-17T19:42:47.794Z"
  },
  {
    "kind": "trend",
    "input": "US",
    "platform": "tiktok",
    "rank": 2,
    "name": "punchthemonkey",
    "heat": 83009331,
    "url": "https://www.tiktok.com/tag/punchthemonkey",
    "fetched_at": "2026-12-17T19:42:47.794Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: countries, a period and optionally an industry.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "countries": [
    "US",
    "GB"
  ],
  "period": "7d"
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `hashtag` | One hashtag from a country's trend board. | $0.001 |

Example: the full boards of 2 countries (about 100 hashtags): 100 × $0.001 = $0.10.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-tiktok-trending-hashtags).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `countries` | Countries | Countries whose trend board to read (two-letter codes). Each country is about 50 hashtags. Default: `["US"]`. |
| `period` | Period | The period the ranking counts. Options: `7d` (Last 7 days), `30d` (Last 30 days), `90d` (Last 90 days). Default: `"7d"`. |
| `industry` | Industry | One industry gives its top 3 hashtags; all industries gives the full board. Options: `any` (All industries), `apparel` (Apparel), `appliances` (Appliances), `apps` (Apps), `baby` (Baby), `beauty` (Beauty), `business_services` (Business services), `education` (Education), `finance` (Finance), `food` (Food), `games` (Games), `health` (Health), `home_improvement` (Home improvement), `household` (Household), `news_entertainment` (News entertainment), `pets` (Pets), `sports` (Sports), `tech` (Tech), `travel` (Travel), `vehicles` (Vehicles). Default: `"any"`. |
| `maxHashtagsPerCountry` | Max hashtags per country | A board has about 50 hashtags. Default: `50`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify. |

## Output

Each row is one result. The default view of the Output tab shows trends; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `rank`, `name`, `heat` | Position on the board, the topic or hashtag, and the heat score the platform shows. |
| `url` | Link to the topic page, where there is one. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~tiktok-trending-hashtags/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"countries":["US","GB"],"period":"7d"}'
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
- [Bilibili B站 Comments Scraper – No Login](https://apify.com/okdata/bilibili-comments)
- [Instagram Comments Scraper – Posts & Reels, No Login](https://apify.com/okdata/instagram-comments)
- [WeChat Article 公众号 Comments Scraper – No Login](https://apify.com/okdata/wechat-article-comments)
- [X (Twitter) Trends Scraper – Worldwide & by Country](https://apify.com/okdata/x-twitter-trends)
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdata/douyin-hot-search)

---

Built by [okdata](https://okdata.online/?src=apify-tiktok-trending-hashtags): public social and content data from 60+ platforms through one API key.
