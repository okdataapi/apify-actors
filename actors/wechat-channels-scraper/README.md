# WeChat Channels 视频号 Scraper – Videos, Comments, No Login

Get WeChat Channels (微信视频号) videos by keyword or from any account, and the comments under them. No QR login, no cookies, no phone: paste keywords, account names or video links and click Start.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## 中文说明

视频号的作品和评论数据，可以用 okdata 社媒数据 API 的这个视频号 Actor 拿，不用扫码登录微信，不用 Cookie。按关键词搜作品，返回描述、账号名、发布时间、时长和链接；按账号拿作品列表，还带点赞、评论、转发和收藏数；填作品 ID 或链接拿评论，带点赞数、回复数、IP 属地和时间。

按条计费，每条的价格（美元）：

- 关键词搜到的作品：$0.003
- 账号下的作品：$0.0045
- 评论：$0.0015

怎么用：在 Input 里填关键词、链接或 ID（一行一个），设好每项要几条，点 Start。结果在 Output 里，可以下载 JSON、CSV 或 Excel，也可以用 Apify API 取；用 Apify 的 Schedules 可以每天或每小时定时跑。

已经有 okdata API key 的话，填进 **okdata API key (optional)**，这次运行就按 okdata 的按次价格从 okdata 余额扣费，不再按条计费，也没有 Apify 免费版的条数上限。新注册的 key 带 $0.20 试用额度：[okdata.online](https://okdata.online/?src=apify-wechat-channels-scraper)。

## What you can do with it

- Find what is posted on Channels about your market, brand or product.
- Monitor competitors' and creators' Channels accounts and how each video does.
- Collect comments for customer feedback and content ideas.
- Track Channels next to Douyin and Xiaohongshu with the same fields.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Search keywords | Videos: description, account name, time, length, cover, link | `search-video` |
| Channels accounts | Videos: description, time, likes, comments, shares, saves, length | `account-video` |
| Video IDs or links for comments | Comments: text, likes, reply count, IP region, time | `video-comment` |

## Sample result

A real row from a test run. Names are hidden here; your results include them.

```json
[
  {
    "kind": "video",
    "input": "露营装备推荐",
    "id": "export/UzFfBgAAxOKnKGRUfxyak8zT4DCK4L-1QHxgs0DRBdBTwucX-A",
    "url": "https://findermp.video.qq.com/251/20304/stodownload?encfilekey=KGDRibp2wkicJlaCA0JTNNrTbbh0ibQqBxm1ChGSEZaFyayYKWoobqQ89uV0paypnszwF09FhV40N8Gr3gta7ia…",
    "type": "video",
    "text": "当一个人染上露营后#露营装备",
    "lang": "zh",
    "published_at": "2026-11-21T13:00:01.000Z",
    "author": {
      "id": "(hidden)",
      "name": "(hidden)",
      "avatar_url": "(hidden)"
    },
    "metrics": {},
    "images": [
      "https://findermp.video.qq.com/251/20304/stodownload?encfilekey=KGDRibp2wkicJlaCA0JTNNrTbbh0ibQqBxm1ChGSEZaFyayYKWoobqQ89uV0paypnszwF09FhV40N8Gr3gta7iawsg&hy=SZ&idx=1&m=&scene=2&uzid=1&wxampicformat=503&picformat=200&token=ic1n0xDG6awicJI8SmEmqDU5IicdibY0BrKmQPBRxhInwns8unibqhTVxLcqA954BpcYtrXN2FzDYIIibnlXiaqxQrHxwgOXA1hUnGVCZDuaiamiazoyVdJZneNQwFh1s6Q4skyHnicWje15MCKA1lKpGcMY9zW0gO9XhuJa0mqkrUxaQAEvvVUlbPXp0WE10BU3onUT2WLeDqbIArmK9JpVGAdhImibQ"
    ],
    "hashtags": [
      "露营装备"
    ],
    "fetched_at": "2026-12-17T19:42:14.542Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: keywords, account names or IDs, or video IDs and links, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "accounts": [
    "央视新闻"
  ],
  "maxVideosPerAccount": 15
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `search-video` | One Channels video returned for one of your search keywords. | $0.003 |
| `account-video` | One video from the Channels accounts you gave. | $0.0045 |
| `video-comment` | One comment on a video you gave. | $0.0015 |

Example: 15 videos from one account: 15 × $0.0045 = $0.0675. 50 comments: 50 × $0.0015 = $0.075.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results. This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-wechat-channels-scraper).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `searchQueries` | Search keywords | Keywords for WeChat Search, one per line. Returns Channels videos with the description, account name, time posted, length and cover. Search results usually come without like counts; account lists have every count. |
| `sort` | Sort search results | Order of the search results. Options: `relevance` (Most relevant), `latest` (Newest first), `popular` (Most popular). Default: `"relevance"`. |
| `publishedWithin` | Published within | Only videos posted in this period. Options: `any` (Any time), `day` (Last day), `week` (Last week), `half_year` (Last 6 months). Default: `"any"`. |
| `maxVideosPerQuery` | Max videos per keyword | Search results come in pages of about 10; the last page is kept whole. Default: `20`. |
| `accounts` | Channels accounts | Account IDs (v2_…@finder) or account names, one per line. A name is looked up in WeChat Search and the best match is used. Returns each account's videos, newest first, with likes, comments, shares and saves. |
| `maxVideosPerAccount` | Max videos per account | Videos come in pages of about 15; the last page is kept whole. Default: `15`. |
| `commentVideoIds` | Video IDs or links for comments | Video IDs (digits, from an account list), export/… IDs from a search, or share links, one per line. Returns the top-level comments on each video, hottest first. |
| `maxCommentsPerVideo` | Max comments per video | Comments come in pages of about 25; the last page is kept whole. Default: `25`. |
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
curl -X POST "https://api.apify.com/v2/acts/okdata~wechat-channels-scraper/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"accounts":["央视新闻"],"maxVideosPerAccount":15}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Why do search results have no like counts?**

WeChat Search does not show them for most videos. The account video list has every count, so search for the account and list its videos.

**Which ID do comments need?**

The digit video ID from an account list. Search results give an export/… ID and share links work too; both are turned into the digit ID for you.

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

Built by [okdata](https://okdata.online/?src=apify-wechat-channels-scraper): public social and content data from 60+ platforms through one API key.
