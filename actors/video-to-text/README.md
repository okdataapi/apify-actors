# Video to Text – Douyin, Xiaohongshu, Kuaishou & Bilibili

Paste Douyin 抖音, Xiaohongshu 小红书 (RedNote), Kuaishou 快手 or Bilibili B站 video links and get what is said in each video as text: the whole transcript plus timed segments. Mandarin speech is transcribed from the video's sound; Bilibili videos use their subtitles when they have them.

Results come as rows in a dataset: open them in the Output tab, download them as JSON, CSV, Excel or HTML, or read them through the Apify API. Every row carries the input it came from, so one run can cover many keywords or links.

## What you can do with it

- Turn competitor and creator videos into text you can search, summarize or translate.
- Build scripts, hooks and talking points from top-performing short videos.
- Feed video content into AI agents, RAG and research notes.
- Make subtitles: every segment has start and end times in seconds.

## What you get

| You give | You get | Event |
| --- | --- | --- |
| Video links or IDs | The transcript: full text, language and timed segments | `douyin-transcript`, `xiaohongshu-transcript`, `kuaishou-transcript`, `bilibili-subtitles`, `bilibili-transcript` |

## Sample result

A real row from a test run (segments cut to the first few). Names are hidden here; your results include them.

```json
[
  {
    "kind": "transcript",
    "input": "https://www.bilibili.com/video/BV1KjoxBoEQJ",
    "platform": "bilibili",
    "video_id": "BV1KjoxBoEQJ",
    "lang": "zh",
    "segments": [
      {
        "start": 0,
        "end": 1.899,
        "text": "这台电脑在10分钟之前"
      },
      {
        "start": 1.899,
        "end": 3,
        "text": "它还在装系统"
      },
      {
        "start": 3,
        "end": 3.966,
        "text": "10分钟以后"
      }
    ],
    "text": "这台电脑在10分钟之前 它还在装系统 10分钟以后 它已经用Claude Code去生成了一段视频 关于做AI是一种什么感受的视频 Claude Code可能是我觉得26年 用AI的人必装的一个软件 原先大家可能用AI来去对话 而Claude code给这个AI模型配上了 各种工具记忆规划任务的能力 诶 摇身一变它就可以帮你干活了 类似的AI工具其实还有不少 但它就是最好用的那一个 所以这期视频我不仅会教你 手把手的装上它 还会告诉你我…",
    "fetched_at": "2026-12-17T19:42:31.534Z"
  }
]
```

## How to use

1. Fill in one or more sections of the input: video links, share texts or IDs, one per line.
2. Set how many results you want per entry.
3. Click **Start**. Watch the rows arrive in the Output tab, then export them or connect them to your tools.

Example input:

```json
{
  "videoUrls": [
    "https://www.bilibili.com/video/BV1KjoxBoEQJ",
    "https://www.douyin.com/video/7653421528251687673"
  ]
}
```

## Pricing

This Actor is priced per result (pay per event): each row in the dataset is one event, at the price of its type below. You do not pay for Apify compute on top.

| Event | What it is | Price (USD) |
| --- | --- | --- |
| Actor start | Charged once when a run starts (per GB of memory). | $0.00005 |
| `douyin-transcript` | The transcript of one Douyin video. | $0.08 |
| `xiaohongshu-transcript` | The transcript of one Xiaohongshu (RedNote) video note. | $0.12 |
| `kuaishou-transcript` | The transcript of one Kuaishou video. | $0.08 |
| `bilibili-subtitles` | The subtitles of one Bilibili video, as a transcript. | $0.007 |
| `bilibili-transcript` | The transcript of one Bilibili video without subtitles, by speech recognition. | $0.09 |

Example: 10 Douyin videos: 10 × $0.08 = $0.80. 10 Bilibili videos with subtitles: 10 × $0.007 = $0.07.

To cap the cost of a run, set **Maximum cost per run** in the run options; the run stops when it reaches it.

### Apify free plan

On the Apify free plan, a run returns at most 20 results (at most 3 transcripts). This limit is set by the developer of this Actor, not by Apify. To lift it, upgrade to any paid Apify plan or use your own okdata API key.

### Use your own okdata API key

Paste an okdata API key into **okdata API key (optional)** and the run is billed to your okdata balance at okdata's per-call prices instead of per result on Apify, with no free-plan limit. One okdata key also works for 60+ other platforms through its API and MCP server. A new key comes with $0.20 of trial credit: [get a key at okdata.online](https://okdata.online/?src=apify-video-to-text).

## Input

| Field | Name | What it does |
| --- | --- | --- |
| `videoUrls` | Video links or IDs | Douyin, Xiaohongshu, Kuaishou or Bilibili video links (share links and share texts work) or video IDs, one per line. Videos up to 30 minutes. |
| `bilibiliSpeech` | Bilibili: speech recognition when there are no subtitles | Bilibili videos are read from their subtitles first. When a video has none, transcribe its sound instead (a Bilibili transcript event). Turn off to get subtitles only. Default: `true`. |
| `okdataApiKey` | okdata API key (optional) | Your own okdata API key (secret). Bills the run to your okdata balance instead of per result on Apify. |

## Output

Each row is one result. The default view of the Output tab shows transcripts; the same fields come back on every okdata Actor.

| Field | Meaning |
| --- | --- |
| `kind` | What the row is: note, video, comment, trend, transcript… |
| `input` | The keyword, link, ID or board of your input the row came from. |
| `platform` | Platform of the row, where the Actor reads several. |
| `video_id`, `lang` | The video and the language of the transcript. |
| `text` | Everything said in the video, as plain text. |
| `segments` | Timed segments: `start` and `end` in seconds, and `text`. |
| `fetched_at` | When the row was fetched. |

Each run also saves a summary in the key-value store record `OUTPUT`: results per input type, and the inputs that returned nothing with the reason.

## Use it from code or an AI agent

Run it through the Apify API and get the rows back in one call (replace `<APIFY_TOKEN>` with your Apify API token):

```bash
curl -X POST "https://api.apify.com/v2/acts/okdata~video-to-text/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"videoUrls":["https://www.bilibili.com/video/BV1KjoxBoEQJ","https://www.douyin.com/video/7653421528251687673"]}'
```

AI agents can call it as a tool through the Apify MCP server (`https://mcp.apify.com`), or from Python and JavaScript with the Apify client libraries.

## FAQ

**Which videos work?**

Douyin, Xiaohongshu (video notes), Kuaishou and Bilibili videos up to 30 minutes. Image notes have no transcript.

**Which languages?**

Mandarin Chinese is the main case; other languages are transcribed as spoken. Bilibili subtitles come in the language the video has.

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

Built by [okdata](https://okdata.online/?src=apify-video-to-text): public social and content data from 60+ platforms through one API key.
