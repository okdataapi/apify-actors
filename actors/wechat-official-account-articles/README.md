# WeChat Official Account 公众号 Scraper – Articles, Reads

Get WeChat Official Account (微信公众号) articles without a QR login: the article history of any account, articles from WeChat Search by keyword, the full text of articles from their links, and their read counts.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Archive or monitor what competitors and industry media publish on WeChat.
- Find articles about a brand, product or topic across all Official Accounts.
- Turn articles into plain text for AI summaries, RAG or translation.
- Track reads, likes and shares of your own or others' articles over time.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Official Accounts | Articles: title, link, cover, time (full text with the section below) | `account-article` |
| Search keywords | Articles: title, summary, account name, time, link | `search-result` |
| Article links for full text | Full text as plain text, account, time | `article-detail` |
| Article links for read counts | Reads, likes, 在看, shares, saves and comment count | `article-metrics` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "article",
    "input": "gh_363b924965e9",
    "id": "a97d89bad1314dceba8a33ea79cdd398",
    "url": "https://mp.weixin.qq.com/s?__biz=MjM5MjAxNDM4MA==&mid=2667051287&idx=1&sn=a97d89bad1314dceba8a33ea79cdd398&chksm=bc6658949179201e63426f0e775ecb239e9d5…",
    "type": "article",
    "title": "【夜读】多和这三种人相处，你会越来越好",
    "text": "",
    "lang": "zh",
    "published_at": "2026-12-17T13:45:51.000Z",
    "author": {
      "id": "(hidden)",
      "followers": null,
      "verified": null
    },
    "metrics": {},
    "images": [
      "https://mmbiz.qpic.cn/mmbiz_jpg/QaRWjMxooXunDicGg1TzTDvia5y4ichyqLkK2ZNuWez6aaugxXI8ib0baWibRhvvRMm5FHDkNYCVl66Cpn4pTpb1qTf5KSw0edE2mqCqwdld5iaA4/640?wx_fmt=jpeg&wxfrom=25"
    ],
    "hashtags": null,
    "fetched_at": "2026-12-17T19:42:08.696Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: account IDs or names, keywords, or article links, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "accounts": [
    "36氪"
  ],
  "maxArticlesPerAccount": 20
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `account-article` | One article from the article history of an account you gave. | $0.004 |
| `search-result` | One article returned for one of your search keywords. | $0.002 |
| `article-detail` | The full text of one article you gave, with its account and time. | $0.03 |
| `article-metrics` | Reads, likes, 在看, shares, saves and comments of one article you gave. | $0.045 |

Example: 20 articles from one account: 20 × $0.004 = $0.08. Full text of 10 articles: 10 × $0.03 = $0.30.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results (at most 3 full texts or read counts). This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-wechat-official-account-articles).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `accounts` | Official Accounts | Original IDs (gh_…), WeChat IDs or account names, one per line. A name is looked up in WeChat Search and the closest account is used. Returns each account's articles, newest first. |
| `maxArticlesPerAccount` | Max articles per account | Articles come in pages of about 10; the last page is kept whole. Default: `20`. |
| `searchQueries` | Search keywords | Keywords for WeChat Search, one per line. Returns Official Account articles: title, summary, account name, time and link. |
| `sort` | Sort search results | Order of the search results. Options: `relevance` (Most relevant), `latest` (Newest first), `popular` (Most popular). Default: `"relevance"`. |
| `publishedWithin` | Published within | Only articles published in this period. Options: `any` (Any time), `day` (Last day), `week` (Last week), `half_year` (Last 6 months). Default: `"any"`. |
| `maxResultsPerQuery` | Max articles per keyword | Search results come in pages of about 20; the last page is kept whole. Default: `20`. |
| `articleUrls` | Article links for full text | Article links (mp.weixin.qq.com/s…), one per line. Returns the full text as plain text, with the account and the time it was published. |
| `metricsArticleUrls` | Article links for read counts | Article links (short /s/ links or long links with __biz, mid, idx and sn), one per line. Returns reads, likes, 在看, shares, saves and comments right now. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify. |

## Output

Each row is one result. The default view of the Output tab shows posts; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `id`, `url` | The item's ID and link on the platform. |
| `type`, `title`, `text` | Format (video, image, article…), title where there is one, and the caption or body as plain text. |
| `published_at` | When it was published, ISO 8601 in UTC. |
| `author` | Who posted it: `id`, `username`, `name`, `avatar_url`, `followers`, `verified`. |
| `metrics` | Counts at fetch time: `views`, `likes`, `comments`, `shares`, `favorites` (saves), `reposts`. A count the platform hides is `null`. |
| `images`, `hashtags` | Image URLs and hashtags or topics, where the platform has them. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~wechat-official-account-articles/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"accounts":["36氪"],"maxArticlesPerAccount":20}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Where do I find an account's gh_ ID?**

You do not need it: an account name works, and the closest account from WeChat Search is used. For an exact match, use the original ID (gh_…) or the WeChat ID.

**Can I get read counts for many articles?**

Yes. Paste the links into "Article links for read counts", one per line; each article is one event.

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
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdata/douyin-hot-search)

---

Built by [okdata](https://okdata.online/?src=apify-wechat-official-account-articles): public social and content data from 60+ platforms through one API key.
