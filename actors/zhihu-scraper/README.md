# Zhihu 知乎 Scraper – Answers, Articles, Questions, No Login

Get Zhihu (知乎) answers and articles by keyword, and every answer to the questions you choose, with full text, upvotes, comments and saves. No Zhihu account, no cookies: paste keywords or question links and click Start.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Search keywords | Answers and articles: title (the question), full text, upvotes, comments, saves, author, time |
| Question links or IDs | Every answer: full text, upvotes, comments, saves, author and their followers, time |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Research how Chinese consumers compare products and brands in long-form answers.
- Collect expert answers on a topic for AI summaries, RAG or reports.
- Track the questions in your category and the answers that rank first.
- Find writers and experts in a niche.

## Several keywords in one run

Give two or more keywords and each post comes back once, however many keywords found it. Its `matched_keywords` field lists every keyword that found it and its rank there (1 is the first result); `input` is the first of them in your list. Each keyword is searched to the same depth (**Max results per keyword**), counting posts an earlier keyword already found, so the counts compare fairly and a keyword can add fewer new rows than that.

The run also saves a keyword comparison in the key-value store record `KEYWORD_COMPARISON`: for each keyword, how many results it found and how many no other keyword found; for each pair of keywords, how many results both found and what share of each keyword's results that is.

A run without your own okdata API key is a free sample (see Pricing); the keywords share it evenly, so each is searched as deep as the others.

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "post",
    "input": "咖啡机推荐",
    "id": "114770929599",
    "url": "https://www.zhihu.com/question/350733202/answer/114770929599",
    "type": "text",
    "title": "为什么不建议买一千左右的咖啡机?",
    "text": "当你弄懂了咖啡制作原理，千元的咖啡机肯定不会买，要买千元以下的、300元左右就行了。\n咖啡机二个重要零件：过滤网、水泵。\n粉碗的过滤网的细度非常重要，要细，这样咖啡豆才可以磨的很细，才有更好的浸出有效成分，而咖啡颗粒不会流出。\n既然细度够高，阻力必然很大，这就要求水泵压力高。\n所以，性能指标中给出15bar以上的咖啡机，就是好咖啡机，就可以入手了。这个指标表示压力够大、过滤够细，其它的功能基本没用。有的咖啡机甚至把温度控制PID调节都弄…",
    "lang": "zh",
    "published_at": "2025-03-02T23:48:04.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 4596
    },
    "metrics": {
      "likes": 151,
      "comments": 202,
      "favorites": 0
    },
    "images": null,
    "fetched_at": "2026-12-17T19:40:03.192Z"
  },
  {
    "kind": "answer",
    "input": "https://www.zhihu.com/question/55043447",
    "id": "142370909",
    "url": "https://www.zhihu.com/question/55043447/answer/142370909",
    "type": "text",
    "title": "求大佬推荐一款家用意式咖啡机顺便说下价钱？",
    "text": "首先了解几个概念：\n1、做意式咖啡，磨豆机和咖啡机同样重要，甚至更重要，所以在你预算可以承受的范围内买一台最好的磨。我也会简单推荐一下。\n2、9bar，这个是意式咖啡萃取时候压强，为什么要说这个，因为你打开某宝搜意式咖啡机，会看到很多头图说什么15bar的咖啡机，而且多是几百、一千出头的玩具机，这里说的15bar是泵的最高输出压，而非冲煮头的实际冲煮压力，要么店主不懂意式咖啡机器；要么，呵呵，故意误导你。无论哪种情况，你都可以直接pas…",
    "lang": "zh",
    "published_at": "2017-01-23T02:28:14.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 3640
    },
    "metrics": {
      "likes": 228,
      "comments": 34,
      "favorites": 698
    },
    "images": null,
    "fetched_at": "2026-12-17T19:40:07.310Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords or question links, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "咖啡机推荐"
  ],
  "contentType": "answer",
  "maxResultsPerQuery": 20
}
```

## Pricing

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-zhihu-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords as you would type them into the Zhihu search box, one per line. |
| `sort` | Sort search results | Order of the search results. Options: `relevance` (Most relevant), `latest` (Newest first), `popular` (Most upvoted). Default: `"relevance"`. |
| `contentType` | Content type | Keep both, or only answers or only articles. Options: `any` (Answers and articles), `answer` (Answers only), `article` (Articles only). Default: `"any"`. |
| `publishedWithin` | Updated within | Only posts updated in this period. Options: `any` (Any time), `day` (Last day), `week` (Last week), `month` (Last month), `half_year` (Last 6 months), `year` (Last year). Default: `"any"`. |
| `maxResultsPerQuery` | Max results per keyword | Search results come in pages of about 20; the last page is kept whole. Default: `20`. |
| `questionUrls` | Question links or IDs | Question links (zhihu.com/question/…; an answer link under a question works too) or question IDs (digits), one per line. Returns the answers in Zhihu's own order. |
| `maxAnswersPerQuestion` | Max answers per question | Answers come in pages of 20; the last page is kept whole. Default: `20`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Lifts the free-sample limit; the run is billed to your okdata balance. |

## Output

Each row is one result. The default view of the Output tab shows posts; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `matched_keywords` | Keyword searches: every keyword that found the row, with its rank there (1 is the first result). `input` is the first of them in your list. |
| `id`, `url` | The item's ID and link on the platform. |
| `type`, `title`, `text` | Format (video, image, article…), title where there is one, and the caption or body as plain text. |
| `published_at` | When it was published, ISO 8601 in UTC. |
| `author` | Who posted it: `id`, `username`, `name`, `avatar_url`, `followers`, `verified`. |
| `metrics` | Counts at fetch time: `views`, `likes`, `comments`, `shares`, `favorites` (saves), `reposts`. A count the platform hides is `null`. |
| `images`, `hashtags` | Image URLs and hashtags or topics, where the platform has them. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason. Runs with search keywords also save the keyword comparison in `KEYWORD_COMPARISON` (see "Several keywords in one run").

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~zhihu-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["咖啡机推荐"],"contentType":"answer","maxResultsPerQuery":20}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Do I get the full answer text?**

Yes. `text` holds the whole answer or article as plain text.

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

Built by [okdata](https://okdata.online/?src=apify-zhihu-scraper): public social and content data from 130+ platforms through one API key.
