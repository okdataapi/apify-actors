# Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics

Get the Douyin (抖音) hot search list (热搜榜) and the other Douyin boards as they are now: rising hotspots, most searched words, entertainment, society, seeding (products and brands) and challenges, each entry with its rank and heat.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Boards | Board entries: rank, topic, heat, link |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

抖音热搜榜和其他几个榜单的实时数据，可以用 okdata 社媒数据 API 的这个抖音热榜 Actor 拿，不用登录抖音，不用 Cookie。可以选热搜榜、上升热点、搜索榜、娱乐榜、社会榜、种草榜和挑战榜，每个榜大约 50 条，每条带排名、话题、热度和链接。用 Apify 的 Schedules 每小时跑一次，就能攒下一份抖音热点的历史记录；种草榜上能看到正在走红的商品和品牌。

不填 key 也能免费试用：每次运行最多返回 20 条。

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

要拿全部数据，把 okdata API key 填进 **okdata API key (optional)**：这次运行按 okdata 的按次价格从 okdata 余额扣费，没有条数上限。新账户第一次登录送 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-douyin-hot-search)。

## What you can do with it

- Know what China is watching and searching today, and plan content around it.
- Keep an hourly history of Douyin trends with Apify Schedules.
- Spot products and brands rising on the seeding board (种草榜).

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "trend",
    "input": "hot",
    "platform": "douyin",
    "rank": 6,
    "name": "羽绒服怎么穿得体面又保暖",
    "heat": 10353786,
    "url": "https://www.douyin.com/search/%E7%BE%BD%E7%BB%92%E6%9C%8D%E6%80%8E%E4%B9%88%E7%A9%BF%E5%BE%97%E4%BD%93%E9%9D%A2%E5%8F%88%E4%BF%9D%E6%9A%96",
    "fetched_at": "2026-12-24T10:00:53.191Z"
  },
  {
    "kind": "trend",
    "input": "rising",
    "platform": "douyin",
    "rank": 15,
    "name": "过了冬至白天就一天比一天长了",
    "heat": 7689456,
    "url": "https://www.douyin.com/search/%E8%BF%87%E4%BA%86%E5%86%AC%E8%87%B3%E7%99%BD%E5%A4%A9%E5%B0%B1%E4%B8%80%E5%A4%A9%E6%AF%94%E4%B8%80%E5%A4%A9%E9%95%BF%E4%BA%86",
    "fetched_at": "2026-12-24T10:06:28.150Z"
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

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-douyin-hot-search).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `boards` | Boards | Boards to read, each about 50 entries with rank and heat. Default: `["hot"]`. |
| `maxEntriesPerBoard` | Max entries per board | A board has about 50 entries. Default: `50`. |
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
curl -X POST "https://api.apify.com/v2/acts/okdataapi~douyin-hot-search/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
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
- [Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login](https://apify.com/okdataapi/douyin-keyword-search)

---

Built by [okdata](https://okdata.online/?src=apify-douyin-hot-search): public social and content data from 130+ platforms through one API key.
