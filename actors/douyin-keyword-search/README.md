# Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login

Find out which Douyin (抖音, the Chinese TikTok) keywords reach the same videos and which bring in videos no other keyword finds, before you pick keywords for content, search or ads. Give two or more keywords: each video comes back once, with every keyword that found it and its rank under each, and the run saves a comparison of how many videos each keyword found, how many only it found and how much each pair overlaps. In a test run on December 23, 2026, 露营装备 (camping gear) and 户外装备 (outdoor gear) shared just 1 of their first 7 videos. No Douyin account, no cookies, no browser.

**Cost:** free to try. Without an okdata API key, each run is a free sample of at most 20 results. With your own okdata API key you get everything you ask for, billed to your okdata balance per call; new okdata accounts get $0.20 of trial credit.

## What you get

| You give | You get |
| --- | --- |
| Search keywords | Each video once: text, likes, comments, shares, saves, hashtags, author, time, and every keyword that found it with its rank |

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

选抖音关键词之前，先看看几个词搜到的是不是同一批视频：可以用 okdata 社媒数据 API 的这个抖音关键词搜索 Actor，一次填多个关键词，同一条视频只出现一次，还能看出哪个词带来的独有视频更多。12 月 23 日实测，「露营装备」和「户外装备」各搜前 7 条，只有 1 条是同一个视频：两个看着差不多的词，搜到的几乎是两批视频。不用登录抖音，不用 Cookie；排序、发布时间和视频时长的筛选跟抖音搜索一样。

一次填多个关键词时，同一条结果只返回一次：`matched_keywords` 写明它被哪几个关键词搜到、在每个词下排第几。每个词都搜到同样的深度，前面的词已经搜到的也算在内，所以几个词的数字可以直接比。运行结束还会在 `KEYWORD_COMPARISON` 记录里存一份关键词对比：每个词搜到多少条、其中多少条只有这个词搜得到、每两个词重合多少条。免费试用时几个词平分额度，每个词搜得一样深。

不填 key 也能免费试用：每次运行最多返回 20 条。

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

要拿全部数据，把 okdata API key 填进 **okdata API key (optional)**：这次运行按 okdata 的按次价格从 okdata 余额扣费，没有条数上限。新账户第一次登录送 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-douyin-keyword-search)。

## What you can do with it

- Choose keywords for Douyin content, search and ads: see which keywords reach the same videos and which reach videos no other keyword finds.
- Build one list of videos for a topic from many related keywords, each video once, without matching separate searches by hand.
- Track how the overlap between keywords changes, with a daily or weekly schedule.
- Send the videos and the keyword comparison to an AI agent, a spreadsheet or a dashboard.

## Several keywords in one run

Give two or more keywords and each video comes back once, however many keywords found it. Its `matched_keywords` field lists every keyword that found it and its rank there (1 is the first result); `input` is the first of them in your list. Each keyword is searched to the same depth (**Max videos per keyword**), counting videos an earlier keyword already found, so the counts compare fairly and a keyword can add fewer new rows than that.

The run also saves a keyword comparison in the key-value store record `KEYWORD_COMPARISON`: for each keyword, how many results it found and how many no other keyword found; for each pair of keywords, how many results both found and what share of each keyword's results that is.

A run without your own okdata API key is a free sample (see Pricing); the keywords share it evenly, so each is searched as deep as the others.

A real comparison from a test run:

```json
{
  "actor": "douyin-keyword-search",
  "complete": true,
  "comparisons": [
    {
      "section": "search",
      "keywords": [
        "露营装备",
        "户外装备"
      ],
      "resultsPerKeyword": 7,
      "uniqueResults": 13,
      "foundByMoreThanOneKeyword": 1,
      "savedToDataset": 13,
      "byKeyword": [
        {
          "keyword": "露营装备",
          "status": "complete",
          "found": 7,
          "onlyThisKeyword": 6,
          "alsoFoundByOtherKeywords": 1
        },
        {
          "keyword": "户外装备",
          "status": "complete",
          "found": 7,
          "onlyThisKeyword": 6,
          "alsoFoundByOtherKeywords": 1
        }
      ],
      "pairs": [
        {
          "keywordA": "露营装备",
          "keywordB": "户外装备",
          "inBoth": 1,
          "shareOfA": 0.143,
          "shareOfB": 0.143,
          "jaccard": 0.077
        }
      ]
    }
  ],
  "finishedAt": "2026-12-23T10:04:32.951Z"
}
```

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "video",
    "input": "露营装备",
    "matched_keywords": [
      {
        "keyword": "露营装备",
        "rank": 7
      },
      {
        "keyword": "户外装备",
        "rank": 3
      }
    ],
    "id": "7674219883990764800",
    "url": "https://www.douyin.com/video/7674219883990764800",
    "type": "video",
    "text": "十大户外露营常用装备靠谱品牌 #户外装备 #新手露营 #户外品牌",
    "lang": "zh",
    "published_at": "2026-08-15T11:32:44.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 11952,
      "verified": true
    },
    "metrics": {
      "likes": 679,
      "comments": 40,
      "shares": 129,
      "favorites": 683
    },
    "images": null,
    "hashtags": [
      "户外装备",
      "新手露营",
      "户外品牌"
    ],
    "fetched_at": "2026-12-23T10:04:29.247Z"
  },
  {
    "kind": "video",
    "input": "露营装备",
    "matched_keywords": [
      {
        "keyword": "露营装备",
        "rank": 1
      }
    ],
    "id": "7650464886887075135",
    "url": "https://www.douyin.com/video/7650464886887075135",
    "type": "video",
    "text": "第一次露营装备千万别多买！就这几样够用了！ #露营 #露营装备 #户外 #新手套装 #户外装备",
    "lang": "zh",
    "published_at": "2026-06-12T11:11:12.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "followers": 12695,
      "verified": true
    },
    "metrics": {
      "likes": 5599,
      "comments": 337,
      "shares": 1857,
      "favorites": 2847
    },
    "images": null,
    "hashtags": [
      "露营",
      "露营装备",
      "户外",
      "新手套装",
      "户外装备"
    ],
    "fetched_at": "2026-12-23T10:04:29.247Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: two or more keywords, one per line, as you would type them into the Douyin search box.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "露营装备",
    "户外装备"
  ],
  "sort": "relevance",
  "maxVideosPerQuery": 21
}
```

## Pricing

Free to try. Without an okdata API key, each run is a free sample of at most 20 results. This limit is set by the developer of this Actor, not by Apify. Apify bills only the platform usage of the run, as for any Actor priced by usage.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** to get everything you ask for: the run is billed to your okdata balance at okdata's per-call prices, with no result limit. One okdata key also works for 60+ other platforms through its API and MCP server; new okdata accounts get $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-douyin-keyword-search).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Two or more keywords, one per line, as you would type them into the Douyin search box. Each video comes back once, with every keyword that found it and its rank there. |
| `sort` | Sort search results | Order of the search results, for every keyword. Options: `relevance` (Most relevant), `latest` (Newest first), `most_liked` (Most liked). Default: `"relevance"`. |
| `publishedWithin` | Published within | Only videos published in this period. Options: `any` (Any time), `day` (Last day), `week` (Last week), `half_year` (Last 6 months). Default: `"any"`. |
| `duration` | Video length | Only videos of this length. Options: `any` (Any length), `under_1_min` (Under 1 minute), `1_to_5_min` (1 to 5 minutes), `over_5_min` (Over 5 minutes). Default: `"any"`. |
| `maxVideosPerQuery` | Max videos per keyword | How deep each keyword is searched: its first results up to this number, counting videos an earlier keyword also found, so every keyword is compared at the same depth. Results come in pages of about 7 and the last page is kept whole. Default: `20`. |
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
curl -X POST "https://api.apify.com/v2/acts/okdataapi~douyin-keyword-search/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["露营装备","户外装备"],"sort":"relevance","maxVideosPerQuery":21}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**How is this different from searching each keyword on its own?**

Separate searches return a video once per keyword, and you match them up yourself. Here each video is one row with every keyword that found it and its rank under each, and the run counts the overlap for you.

**Why do I get fewer rows than keywords × max videos per keyword?**

A video several keywords found is one row. The difference is the overlap between your keywords, which `KEYWORD_COMPARISON` shows per keyword and per pair.

**Can I compare more than two keywords?**

Yes. Every keyword gets its own counts, and every pair of keywords its own overlap.

**Why does a keyword return fewer videos than I asked for?**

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
- [Douyin 抖音 Scraper – Videos, Comments, Accounts, No Login](https://apify.com/okdataapi/douyin-scraper)
- [WeChat Official Account 公众号 Scraper – Articles, Reads](https://apify.com/okdataapi/wechat-official-account-articles)
- [China Social Media Scraper – Douyin, RedNote, Weibo, WeChat](https://apify.com/okdata/china-social-media-scraper)
- [WeChat Channels 视频号 Scraper – Videos, Comments, No Login](https://apify.com/okdata/wechat-channels-scraper)
- [Kuaishou 快手 Scraper – Videos, Accounts, Comments, No Login](https://apify.com/okdataapi/kuaishou-scraper)
- [Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login](https://apify.com/okdata/bilibili-scraper)
- [Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login](https://apify.com/okdata/weibo-scraper)
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdataapi/douyin-hot-search)

---

Built by [okdata](https://okdata.online/?src=apify-douyin-keyword-search): public social and content data from 130+ platforms through one API key.
