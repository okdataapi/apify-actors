# Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login

Get Weibo (微博) posts by keyword or from any user, the hot search boards (热搜榜) with rank and heat, and the comments under posts. No Weibo account, no cookies: paste keywords, profile links or post links and click Start.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Search keywords | Posts: text, reposts, comments, likes, pictures, topics, author, time |
| Hot search boards | Board entries: rank, topic, heat, link |
| User links or IDs | The user's posts and reposts, newest first |
| Post links or IDs for comments | Comments: text, likes, reply count, IP region, time |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

微博热搜、关键词搜索和评论数据，可以用 okdata 社媒数据 API 的这个微博 Actor 拿，不用登录微博，不用 Cookie。热搜榜（热搜、文娱、生活、社会）每条带排名、话题、热度和链接；关键词搜索和用户主页返回微博正文、转发数、评论数、点赞数、图片和话题；填微博链接拿评论，带点赞数、回复数和 IP 属地。哪条输入没拿到数据，运行结束后会列在 OUTPUT 记录里，附原因。

一次填多个关键词时，同一条结果只返回一次：`matched_keywords` 写明它被哪几个关键词搜到、在每个词下排第几。每个词都搜到同样的深度，前面的词已经搜到的也算在内，所以几个词的数字可以直接比。运行结束还会在 `KEYWORD_COMPARISON` 记录里存一份关键词对比：每个词搜到多少条、其中多少条只有这个词搜得到、每两个词重合多少条。免费试用时几个词平分额度，每个词搜得一样深。

不填 key 也能免费试用：每次运行最多返回 20 条。

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

要拿全部数据，把 okdata API key 填进 **okdata API key (optional)**：这次运行按 okdata 的按次价格从 okdata 余额扣费，没有条数上限。新账户第一次登录送 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-weibo-scraper)。

## What you can do with it

- Monitor what is said about a brand, product or event on Weibo, as it happens.
- Track the hot search list (热搜) every hour with Apify Schedules.
- Follow KOLs, media and official accounts and how their posts perform.
- Collect comments for public sentiment and feedback.

## Several keywords in one run

Give two or more keywords and each post comes back once, however many keywords found it. Its `matched_keywords` field lists every keyword that found it and its rank there (1 is the first result); `input` is the first of them in your list. Each keyword is searched to the same depth (**Max posts per keyword**), counting posts an earlier keyword already found, so the counts compare fairly and a keyword can add fewer new rows than that.

The run also saves a keyword comparison in the key-value store record `KEYWORD_COMPARISON`: for each keyword, how many results it found and how many no other keyword found; for each pair of keywords, how many results both found and what share of each keyword's results that is.

A run without your own okdata API key is a free sample (see Pricing); the keywords share it evenly, so each is searched as deep as the others.

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "post",
    "input": "新品发布",
    "id": "5375795899925316",
    "url": "https://weibo.com/6011877859/RvNNrFE1K",
    "type": "image",
    "text": "明天晚上19:00\nvivo S70发布会见！ ​",
    "lang": "zh",
    "published_at": "2026-12-13T14:44:43.000Z",
    "author": {
      "id": "(hidden)",
      "username": null,
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 624022,
      "verified": false
    },
    "metrics": {
      "views": null,
      "likes": 1506,
      "comments": 555,
      "reposts": 14
    },
    "images": [
      "https://wx1.sinaimg.cn/orh960/006yRe3Vgy1ijzmp4jlojj32dc35snpd.jpg",
      "https://wx2.sinaimg.cn/orh960/006yRe3Vgy1ijzmp76z5uj31o0280h5p.jpg"
    ],
    "hashtags": null,
    "fetched_at": "2026-12-17T19:39:43.596Z"
  },
  {
    "kind": "trend",
    "input": "main",
    "platform": "weibo",
    "rank": 1,
    "name": "后会友期正片删光文王线",
    "heat": 172493,
    "url": "https://s.weibo.com/weibo?q=%23%E5%90%8E%E4%BC%9A%E5%8F%8B%E6%9C%9F%E6%AD%A3%E7%89%87%E5%88%A0%E5%85%89%E6%96%87%E7%8E%8B%E7%BA%BF%23",
    "fetched_at": "2026-12-17T19:39:44.906Z"
  },
  {
    "kind": "comment",
    "input": "https://weibo.com/6011877859/RvNNrFE1K",
    "id": "5375796852036063",
    "post_id": "5375795899925316",
    "parent_id": null,
    "text": "vivo全平台直播间都能看！上台时间大概是明晚19:18[爱你]",
    "published_at": "2026-12-13T14:48:30.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 1539,
      "verified": false
    },
    "likes": 109,
    "replies": 23,
    "ip_location": "四川",
    "fetched_at": "2026-12-17T19:39:56.720Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, hot search boards, profile links or post links.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "新品发布"
  ],
  "sort": "latest",
  "maxPostsPerQuery": 20,
  "hotSearchBoards": [
    "main"
  ]
}
```

## Pricing

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-weibo-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords as you would type them into the Weibo search box, one per line. |
| `sort` | Sort search results | Order of the search results. Options: `hot` (Hottest first), `latest` (Newest first). Default: `"hot"`. |
| `maxPostsPerQuery` | Max posts per keyword | Search results come in pages of about 10; the last page is kept whole. Default: `20`. |
| `hotSearchBoards` | Hot search boards | Boards to read, each about 50 entries with rank and heat. Leave empty to skip. Default: `[]`. |
| `userIds` | User links or IDs | Profile links (weibo.com/u/…) or user IDs (uid, digits), one per line. Returns each user's posts and reposts, newest first. |
| `maxPostsPerUser` | Max posts per user | Posts come in pages of about 20; the last page is kept whole. Default: `20`. |
| `commentPostUrls` | Post links or IDs for comments | Post links (weibo.com/<user>/…, m.weibo.cn/detail/… or m.weibo.cn/status/…) or post IDs (digits), one per line. Returns the comments, hottest first. |
| `maxCommentsPerPost` | Max comments per post | Comments come in pages of about 20; the last page is kept whole. Default: `20`. |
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
| `rank`, `name`, `heat` | Position on the board, the topic or hashtag, and the heat score the platform shows. |
| `url` | Link to the topic page, where there is one. |
| `id`, `post_id`, `parent_id` | The comment, the post it is under, and the comment it replies to (`null` for top-level comments). |
| `text`, `published_at` | What it says and when it was posted. |
| `author` | Who wrote it: `id`, `name`, `avatar_url`. |
| `likes`, `replies`, `ip_location` | Likes, reply count and the region the platform shows next to it. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason. Runs with search keywords also save the keyword comparison in `KEYWORD_COMPARISON` (see "Several keywords in one run").

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~weibo-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["新品发布"],"sort":"latest","maxPostsPerQuery":20,"hotSearchBoards":["main"]}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**How often does the hot search list change?**

Every few minutes. Schedule the Actor (for example hourly) with only "Hot search boards" filled to keep a history.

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
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdataapi/douyin-hot-search)
- [Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login](https://apify.com/okdataapi/douyin-keyword-search)

---

Built by [okdata](https://okdata.online/?src=apify-weibo-scraper): public social and content data from 130+ platforms through one API key.
