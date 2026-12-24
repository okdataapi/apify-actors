# X (Twitter) Trends Scraper – Worldwide & by Country

Get what is trending on X (Twitter) right now, worldwide or for any country: each topic with its rank and, where X shows it, the post volume. No X account and no X API key.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Countries | Trends: rank, topic, volume (heat), link |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Watch breaking topics in your markets and react early.
- Keep a history of trends with Apify Schedules (for example every hour).
- Compare what trends in the US, UK, Japan, India and elsewhere.

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "trend",
    "input": "worldwide",
    "platform": "x",
    "rank": 1,
    "name": "Epstein",
    "heat": null,
    "url": "https://x.com/search?q=Epstein",
    "fetched_at": "2026-12-17T19:43:25.773Z"
  },
  {
    "kind": "trend",
    "input": "worldwide",
    "platform": "x",
    "rank": 2,
    "name": "الهلال",
    "heat": null,
    "url": "https://x.com/search?q=%D8%A7%D9%84%D9%87%D9%84%D8%A7%D9%84",
    "fetched_at": "2026-12-17T19:43:25.773Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: country codes or "worldwide", one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "countries": [
    "worldwide",
    "US"
  ]
}
```

## Pricing

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-x-twitter-trends).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `countries` | Countries | Two-letter country codes (US, GB, JP, IN…), one per line, or "worldwide". Empty means worldwide. |
| `maxTrendsPerCountry` | Max trends per country | A list has about 30 trends. Default: `30`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Lifts the free-sample limit; the run is billed to your okdata balance. |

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
curl -X POST "https://api.apify.com/v2/acts/okdata~x-twitter-trends/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"countries":["worldwide","US"]}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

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
- [China Social Media Scraper – Douyin, RedNote, Weibo, WeChat](https://apify.com/okdata/china-social-media-scraper)
- [WeChat Channels 视频号 Scraper – Videos, Comments, No Login](https://apify.com/okdata/wechat-channels-scraper)
- [Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login](https://apify.com/okdataapi/kuaishou-scraper)
- [Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login](https://apify.com/okdata/bilibili-scraper)
- [Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login](https://apify.com/okdata/weibo-scraper)
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdataapi/douyin-hot-search)
- [Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login](https://apify.com/okdataapi/douyin-keyword-search)

---

Built by [okdata](https://okdata.online/?src=apify-x-twitter-trends): public social and content data from 130+ platforms through one API key.
