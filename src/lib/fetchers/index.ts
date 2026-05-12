import { fetchTwitterFeed } from "./twitter";
import { fetchProductHuntFeed } from "./producthunt";
import { readCache, writeCache } from "../cache";
import { FeedCache } from "../types";

export async function refreshAllFeeds(): Promise<FeedCache> {
  // Read existing cache to preserve old items (for favorites history)
  const oldCache = readCache();
  const oldItemsMap = new Map(oldCache.items.map((item) => [item.id, item]));

  const [twitterItems, phItems] = await Promise.all([
    fetchTwitterFeed(),
    fetchProductHuntFeed(),
  ]);

  const newItems = [...twitterItems, ...phItems];

  // Merge: new items take priority, keep old items not in new batch (up to 200 total)
  const newIds = new Set(newItems.map((item) => item.id));
  const keptOldItems = oldCache.items.filter((item) => !newIds.has(item.id));

  const allItems = [...newItems, ...keptOldItems]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 200);

  return writeCache(allItems);
}

export { readCache };
