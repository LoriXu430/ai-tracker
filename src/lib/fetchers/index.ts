import { fetchTwitterFeed } from "./twitter";
import { fetchProductHuntFeed } from "./producthunt";
import { readCache, writeCache } from "../cache";
import { FeedCache } from "../types";

export async function refreshAllFeeds(): Promise<FeedCache> {
  const [twitterItems, phItems] = await Promise.all([
    fetchTwitterFeed(),
    fetchProductHuntFeed(),
  ]);
  
  const allItems = [...twitterItems, ...phItems].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  
  return writeCache(allItems);
}

export { readCache };
