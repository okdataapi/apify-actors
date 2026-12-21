# Xiaohongshu (RedNote) 小红书 Scraper – Notes, Comments, No Login

Get Xiaohongshu (RedNote, 小红书) notes by keyword or from any account, the full detail of notes you already have, and their comments. No Xiaohongshu account, no cookies, no browser: paste keywords or links and click Start.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

批量获取小红书笔记数据，可以用 okdata 社媒数据 API 的这个小红书 Actor：不用登录小红书，不用 Cookie，也不用开浏览器。一次可以填多个关键词（按综合、最新或最热排序，可以只要视频或图文，也可以限定发布时间）、多个账号主页链接，或者一批笔记链接。笔记链接还能用来拿评论，每条评论带点赞数、回复数、IP 属地和时间。

按条计费，每条的价格（美元）：

- 关键词搜到的笔记：$0.0045
- 账号主页里的笔记：$0.003
- 笔记详情（全文、全部图片和各项计数）：$0.06
- 评论：$0.006

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

已经有 okdata API key 的话，填进 **okdata API key (optional)**，这次运行就按 okdata 的按次价格从 okdata 余额扣费，不再按条计费，也没有 Apify 免费版的条数上限。新注册的 key 带 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-xiaohongshu-scraper)。

## What you can do with it

- Find what people say about a product, brand or category on RedNote, with likes and saves to rank it.
- Track a competitor's or a creator's notes and how each one performs.
- Collect comments under your own or a competitor's notes for feedback and FAQ ideas.
- Feed RedNote notes into an AI agent, a spreadsheet or a dashboard on a schedule.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Search keywords | Notes: title, text, likes, saves, comments, shares, images, hashtags, author, time | `search-note` |
| Account links or user IDs | The account's notes, newest first, with the same fields | `profile-note` |
| Note links or IDs | Full text, all images and every count of each note | `note-detail` |
| Note links or IDs for comments | Comments: text, likes, reply count, IP region, time | `note-comment` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "note",
    "input": "防晒霜 推荐",
    "id": "67f791f2000000001d03bb5c",
    "url": "https://www.xiaohongshu.com/explore/67f791f2000000001d03bb5c?xsec_token=YBIIATh1F_4uEJz78ZcUOHDLOH-2W38ta4kLhlt0LjPeY%3D",
    "type": "video",
    "title": "用过那么多支防晒，她终于遇到了本命款！",
    "text": "﻿#FanBeauty ﻿ ﻿#防晒分享 ﻿ ﻿#遮阳防晒 ﻿ ﻿#防晒必备 ﻿ ﻿#防晒霜 ﻿ ﻿#FanBeauty",
    "lang": "zh",
    "published_at": "2025-04-10T09:40:02.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "verified": false
    },
    "metrics": {
      "likes": 8170,
      "comments": 493,
      "shares": 518,
      "favorites": 2982
    },
    "images": [
      "https://sns-na-i11.xhscdn.com/spectrum/1040g34o31gdhuq15k20g4a5jrnnaq7njpm9det8?imageView2/2/w/1440/format/webp/q/45&redImage/frame/0&ap=5&sc=SRH_DTL&sign=10aeda5563da6f520f65199a079cbe96&t=6b243ae6"
    ],
    "hashtags": [
      "FanBeauty",
      "防晒分享",
      "遮阳防晒",
      "防晒必备",
      "防晒霜"
    ],
    "fetched_at": "2026-12-17T19:41:28.843Z"
  },
  {
    "kind": "comment",
    "input": "https://www.xiaohongshu.com/explore/688f78f0000000002203a87b",
    "id": "6b1d0697000000001702aa54",
    "post_id": "688f78f0000000002203a87b",
    "parent_id": null,
    "text": "你好，冬天防护可以的哈",
    "published_at": "2026-12-12T08:32:23.000Z",
    "author": {
      "id": "(hidden)",
      "username": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)",
      "verified": null
    },
    "likes": 0,
    "replies": 1,
    "ip_location": "江苏",
    "fetched_at": "2026-12-17T19:41:47.306Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, links or IDs, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "searchQueries": [
    "防晒霜 推荐"
  ],
  "sort": "popular",
  "maxNotesPerQuery": 40
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `search-note` | One note returned for one of your search keywords. | $0.0045 |
| `profile-note` | One note from the account pages you gave. | $0.003 |
| `note-detail` | Full text, all images and counts of one note you gave. | $0.06 |
| `note-comment` | One comment on a note you gave. | $0.006 |

Example: 40 notes from one keyword: 40 × $0.0045 = $0.18.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results (at most 3 note details). This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-xiaohongshu-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords as you would type them into the Xiaohongshu search box, one per line. Each keyword returns notes with likes, saves, comments, images and the author. |
| `sort` | Sort search results | Order of the search results. Options: `general` (Most relevant), `latest` (Newest first), `popular` (Most popular). Default: `"general"`. |
| `noteType` | Note type | Keep all notes, or only video or image notes. Options: `all` (All notes), `video` (Video notes only), `image` (Image notes only). Default: `"all"`. |
| `publishedWithin` | Published within | Only notes published in this period. Options: `all` (Any time), `day` (Last day), `week` (Last week), `half_year` (Last 6 months). Default: `"all"`. |
| `maxNotesPerQuery` | Max notes per keyword | At least 20. Notes come in pages of about 20 (the first page often holds fewer) and the last page is kept whole, so a keyword can return up to 19 more than this number. Default: `20`. |
| `profileUrls` | Account links or user IDs | Profile links (xiaohongshu.com/user/profile/…) or 24-character user IDs, one per line. Returns each account's notes, newest first. |
| `maxNotesPerProfile` | Max notes per account | Notes come in pages of about 20; the last page is kept whole. Default: `20`. |
| `noteUrls` | Note links or IDs | Note links (share links work) or 24-character note IDs, one per line. Returns the full text, all images, likes, saves, comment count and hashtags of each note. |
| `commentNoteUrls` | Note links or IDs for comments | Full note links (xiaohongshu.com/explore/…) or 24-character note IDs, one per line. Returns the comments on each note. |
| `commentSort` | Sort comments | Order of the comments. Options: `latest` (Newest first), `most_liked` (Most liked first). Default: `"latest"`. |
| `maxCommentsPerNote` | Max comments per note | Comments come in pages of about 10; the last page is kept whole. Default: `20`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify. |

## Output

Each row is one result. The default view of the Output tab shows posts; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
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

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~xiaohongshu-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"searchQueries":["防晒霜 推荐"],"sort":"popular","maxNotesPerQuery":40}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Can I use a share link?**

Yes for note details: share links and full links both work. For comments and accounts, paste the full xiaohongshu.com link or the ID.

**Why does a search return fewer notes than I asked for?**

Xiaohongshu shows a limited number of results per keyword. Try a narrower keyword, another sort order, or a time filter to reach different notes.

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
- [Douyin 抖音 Hot Search 热搜榜 Scraper – Trending Topics](https://apify.com/okdata/douyin-hot-search)

---

Built by [okdata](https://okdata.online/?src=apify-xiaohongshu-scraper): public social and content data from 60+ platforms through one API key.
