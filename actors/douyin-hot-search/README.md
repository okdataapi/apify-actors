# Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics

Get the Douyin (抖音) hot search list (热搜榜) and the other Douyin boards as they are now: rising hotspots, most searched words, entertainment, society, seeding (products and brands) and challenges, each entry with its rank and heat.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Know what China is watching and searching today, and plan content around it.
- Keep an hourly history of Douyin trends with Apify Schedules.
- Spot products and brands rising on the seeding board (种草榜).

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Boards | Board entries: rank, topic, heat, link | `trend-entry` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "trend",
    "input": "hot",
    "platform": "douyin",
    "rank": 1,
    "name": "习主席阐释全球能源共享富足中国主张",
    "heat": null,
    "url": "https://www.douyin.com/search/%E4%B9%A0%E4%B8%BB%E5%B8%AD%E9%98%90%E9%87%8A%E5%85%A8%E7%90%83%E8%83%BD%E6%BA%90%E5%85%B1%E4%BA%AB%E5%AF%8C%E8%B6%B3%E4…",
    "fetched_at": "2026-12-17T19:40:51.383Z"
  },
  {
    "kind": "trend",
    "input": "hot",
    "platform": "douyin",
    "rank": 2,
    "name": "卢拉回应拒绝签署G20宣言",
    "heat": 11105827,
    "url": "https://www.douyin.com/search/%E5%8D%A2%E6%8B%89%E5%9B%9E%E5%BA%94%E6%8B%92%E7%BB%9D%E7%AD%BE%E7%BD%B2G20%E5%AE%A3%E8%A8%80",
    "fetched_at": "2026-12-17T19:40:51.383Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: the boards you want.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "boards": [
    "hot",
    "rising"
  ]
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `trend-entry` | One entry of a Douyin board, with rank and heat. | $0.001 |

Example: the hot search list and the rising board (about 100 entries): 100 × $0.001 = $0.10.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-douyin-hot-search).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `boards` | Boards | Boards to read, each about 50 entries with rank and heat. Default: `["hot"]`. |
| `maxEntriesPerBoard` | Max entries per board | A board has about 50 entries. Default: `50`. |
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
curl -X POST "https://api.apify.com/v2/acts/okdata~douyin-hot-search/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"boards":["hot","rising"]}'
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
- [TikTok Trending Hashtags Scraper – By Country & Industry](https://apify.com/okdata/tiktok-trending-hashtags)
- [X (Twitter) Trends Scraper – Worldwide & by Country](https://apify.com/okdata/x-twitter-trends)

---

Built by [okdata](https://okdata.online/?src=apify-douyin-hot-search): public social and content data from 60+ platforms through one API key.
