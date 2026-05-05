export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.VERCEL) {
      return;
    }
    const cron = await import("node-cron");
    const { refreshAllFeeds } = await import("./lib/fetchers");
    
    // Run every hour
    cron.default.schedule("0 * * * *", async () => {
      console.log("[Cron] Refreshing feeds...");
      try {
        const cache = await refreshAllFeeds();
        console.log(`[Cron] Refreshed ${cache.items.length} items at ${cache.lastUpdated}`);
      } catch (error) {
        console.error("[Cron] Failed to refresh:", error);
      }
    });

    console.log("[Cron] Hourly feed refresh scheduled.");
    
    // Initial fetch on startup
    try {
      console.log("[Cron] Running initial feed fetch...");
      await refreshAllFeeds();
      console.log("[Cron] Initial fetch complete.");
    } catch (error) {
      console.error("[Cron] Initial fetch failed:", error);
    }
  }
}
