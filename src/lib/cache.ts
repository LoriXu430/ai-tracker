import fs from "fs";
import path from "path";
import { FeedCache, FeedItem } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const CACHE_FILE = path.join(DATA_DIR, "feed-cache.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readCache(): FeedCache {
  ensureDataDir();
  if (!fs.existsSync(CACHE_FILE)) {
    return { lastUpdated: "", items: [] };
  }
  try {
    const raw = fs.readFileSync(CACHE_FILE, "utf-8");
    return JSON.parse(raw) as FeedCache;
  } catch {
    return { lastUpdated: "", items: [] };
  }
}

export function writeCache(items: FeedItem[]): FeedCache {
  ensureDataDir();
  const cache: FeedCache = {
    lastUpdated: new Date().toISOString(),
    items,
  };
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), "utf-8");
  return cache;
}
