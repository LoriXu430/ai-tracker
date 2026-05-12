import axios from "axios";
import Parser from "rss-parser";
import { FeedItem } from "../types";

// RSSHub 公共实例（社区维护，部分可能已配置 Twitter 凭证）
const RSSHUB_INSTANCES = [
  "https://rsshub.app", // 官方主站，有时被墙或限流，但最全
  "https://hub.slarker.me",
  "https://rsshub.pseudoyu.com",
  "https://rsshub.rssforever.com",
  "https://rsshub.wenbo.io",
];

// Nitter 实例（大部分已失效，保留作为最后备选）
const NITTER_INSTANCES = [
  "https://nitter.privacydev.net",
  "https://nitter.poast.org",
];

const AI_KEYWORDS = ["AI agent", "LLM", "GPT", "generative AI", "AI startup"];

const rssParser = new Parser();

/**
 * 尝试从 RSSHub 实例获取 Twitter 关键词搜索 RSS
 * RSSHub 路由: /twitter/keyword/:keyword
 */
async function fetchFromRSSHub(): Promise<Parser.Output<Parser.Item> | null> {
  // 增加了一些 User-Agent 来伪装请求，防止被部分实例反爬屏蔽
  const headers = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  };

  for (const instance of RSSHUB_INSTANCES) {
    // RSSHub 的 twitter keyword 路由
    const url = `${instance}/twitter/keyword/${encodeURIComponent(AI_KEYWORDS.join(" OR "))}`;
    try {
      console.log(`[Twitter/RSSHub] Trying ${instance}...`);
      const res = await axios.get(url, { timeout: 30000, headers });
      const feed = await rssParser.parseString(res.data);
      if (feed.items && feed.items.length > 0) {
        console.log(`[Twitter/RSSHub] Success from ${instance}, got ${feed.items.length} items`);
        return feed;
      }
    } catch (e) {
      const err = e as any;
      console.log(`[Twitter/RSSHub] ${instance} failed (${err.response?.status || err.message}), trying next...`);
    }
  }
  return null;
}

/**
 * 尝试从 Nitter 实例获取搜索 RSS（备选方案）
 */
async function fetchFromNitter(): Promise<Parser.Output<Parser.Item> | null> {
  const query = AI_KEYWORDS.join(" OR ");
  for (const instance of NITTER_INSTANCES) {
    const url = `${instance}/search/rss?f=tweets&q=${encodeURIComponent(query)}`;
    try {
      const res = await axios.get(url, { timeout: 10000 });
      const feed = await rssParser.parseString(res.data);
      if (feed.items && feed.items.length > 0) {
        console.log(`[Twitter/Nitter] Success from ${instance}, got ${feed.items.length} items`);
        return feed;
      }
    } catch {
      console.log(`[Twitter/Nitter] ${instance} failed, trying next...`);
    }
  }
  return null;
}

/**
 * 从 RSS item 的 link 中提取用户名
 */
function extractUsername(link?: string): string {
  if (!link) return "Unknown";
  const match = link.match(/\/([^/]+)\/status\//);
  return match ? `@${match[1]}` : "Unknown";
}

/**
 * 从 RSS item 的 link 中提取推文 ID
 */
function extractTweetId(link?: string): string {
  if (!link) return String(Date.now());
  const match = link.match(/\/status\/(\d+)/);
  return match ? match[1] : String(Date.now());
}

/**
 * 将任意来源的链接转换为 x.com 链接
 */
function toXUrl(link?: string): string {
  if (!link) return "https://x.com";
  return link.replace(/https?:\/\/[^/]+/, "https://x.com");
}

/**
 * 将 RSS feed 解析为 FeedItem 数组
 */
function parseFeedItems(feed: Parser.Output<Parser.Item>): FeedItem[] {
  return feed.items.slice(0, 20).map((item) => {
    const tweetId = extractTweetId(item.link);
    const username = item.creator ? `@${item.creator}` : extractUsername(item.link);
    const content = (item.contentSnippet || item.content || item.title || "")
      .replace(/<[^>]+>/g, "")
      .trim();

    return {
      id: `twitter-${tweetId}`,
      source: "twitter" as const,
      title: "",
      content,
      url: toXUrl(item.link),
      author: username,
      timestamp: item.isoDate || item.pubDate || new Date().toISOString(),
    };
  });
}

export async function fetchTwitterFeed(): Promise<FeedItem[]> {
  let feedItems: FeedItem[] | null = null;

  // 1. 优先使用 RSSHub (免费公共实例)
  console.log("[Twitter] Trying RSSHub instances...");
  try {
    const feed = await fetchFromRSSHub();
    if (feed && feed.items.length > 0) {
      feedItems = parseFeedItems(feed);
      return feedItems;
    }
  } catch (err) {
    console.log(`[Twitter/RSSHub] Error: ${(err as Error).message}`);
  }

  // 2. 备选：Nitter
  console.log("[Twitter] RSSHub failed, trying Nitter instances...");
  try {
    const feed = await fetchFromNitter();
    if (feed && feed.items.length > 0) {
      feedItems = parseFeedItems(feed);
      return feedItems;
    }
  } catch (err) {
    console.log(`[Twitter/Nitter] Error: ${(err as Error).message}`);
  }

  console.log("[Twitter] All sources failed, no tweets available.");
  return [];
}
