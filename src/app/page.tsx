"use client";

import { useState, useEffect, useCallback } from "react";
import { FeedCard } from "@/components/FeedCard";
import { TrafficPanel } from "@/components/TrafficPanel";

interface FeedItem {
  id: string;
  source: "twitter" | "producthunt" | "web-traffic";
  title: string;
  content: string;
  url: string;
  author: string;
  authorAvatar?: string;
  timestamp: string;
  metrics?: {
    likes?: number;
    retweets?: number;
    votes?: number;
    comments?: number;
    monthlyVisits?: number;
    bounceRate?: number;
    pagesPerVisit?: number;
    avgVisitDuration?: string;
  };
  tags?: string[];
  thumbnail?: string;
}

type TabFilter = "all" | "favorites" | "traffic";

const FAVORITES_KEY = "ai-tracker-favorites";
const FAVORITES_DATA_KEY = "ai-tracker-favorites-data";

function loadFavorites(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveFavorites(ids: Set<string>) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids]));
}

function loadFavoriteItems(): Record<string, FeedItem> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(FAVORITES_DATA_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveFavoriteItems(data: Record<string, FeedItem>) {
  localStorage.setItem(FAVORITES_DATA_KEY, JSON.stringify(data));
}

export default function Home() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabFilter>("all");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favoriteItemsData, setFavoriteItemsData] = useState<Record<string, FeedItem>>({});

  useEffect(() => {
    setFavorites(loadFavorites());
    setFavoriteItemsData(loadFavoriteItems());
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        // Remove from stored data
        setFavoriteItemsData((prevData) => {
          const nextData = { ...prevData };
          delete nextData[id];
          saveFavoriteItems(nextData);
          return nextData;
        });
      } else {
        next.add(id);
        // Save full item data
        setFavoriteItemsData((prevData) => {
          const item = items.find((i) => i.id === id);
          if (!item) return prevData;
          const nextData = { ...prevData, [id]: item };
          saveFavoriteItems(nextData);
          return nextData;
        });
      }
      saveFavorites(next);
      return next;
    });
  }, [items]);

  const fetchFeed = useCallback(async () => {
    try {
      const res = await fetch("/api/feed");
      const data = await res.json();
      setItems(data.items || []);
      setLastUpdated(data.lastUpdated || "");
    } catch (err) {
      console.error("Failed to fetch feed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetch("/api/refresh", { method: "POST" });
      await fetchFeed();
    } catch (err) {
      console.error("Failed to refresh:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const filteredItems = (() => {
    if (activeTab === "favorites") {
      // Merge server items with locally stored favorite items
      const serverFavItems = items.filter((item) => favorites.has(item.id) && item.source !== "web-traffic");
      const serverFavIds = new Set(serverFavItems.map((i) => i.id));
      // Add locally stored items that are missing from server data
      const localOnlyItems = Object.values(favoriteItemsData)
        .filter((item) => favorites.has(item.id) && !serverFavIds.has(item.id) && item.source !== "web-traffic");
      return [...serverFavItems, ...localOnlyItems].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    }
    return items.filter((item) => item.source !== "web-traffic");
  })();

  const tabs: { key: TabFilter; label: string; count?: number }[] = [
    { key: "all", label: "全部" },
    { key: "favorites", label: `收藏`, count: favorites.size },
    { key: "traffic", label: "流量分析" },
  ];

  const formatTime = (iso: string) => {
    if (!iso) return "暂无数据";
    const d = new Date(iso);
    return d.toLocaleString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <main className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-8 w-full">
      {/* Header */}
      <div className="mb-4 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-0.5">🤖 AI Tracker</h1>
        <p className="text-xs sm:text-sm text-neutral-400">每小时自动聚合 AI 领域最新动态</p>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between mb-4 sm:mb-6 text-xs sm:text-sm">
        <span className="text-neutral-500">
          上次更新：{formatTime(lastUpdated)}
        </span>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-3 sm:px-4 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 text-xs sm:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {refreshing ? "刷新中..." : "立即刷新"}
        </button>
      </div>

      {/* Tabs — 移动端可横向滚动 */}
      <div className="flex gap-1 mb-4 sm:mb-6 p-1 bg-neutral-900 rounded-lg overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`shrink-0 px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap ${
              activeTab === tab.key
                ? "bg-neutral-700 text-white"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="ml-1 text-[10px] bg-neutral-600 text-neutral-300 rounded-full px-1.5 py-0.5">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className={activeTab === "traffic" ? "" : "hidden"}>
        <TrafficPanel />
      </div>
      {activeTab !== "traffic" && (loading ? (
        <div className="text-center py-20 text-neutral-500">加载中...</div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 sm:py-20">
          <p className="text-neutral-500 mb-2">
            {activeTab === "favorites" ? "还没有收藏的帖子" : "暂无数据"}
          </p>
          <p className="text-neutral-600 text-xs sm:text-sm">
            {activeTab === "favorites"
              ? "点击帖子上的 ☆ 收藏感兴趣的内容"
              : "抓取失败或暂无更新，请点击右上角“立即刷新”重试"}
          </p>
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          {filteredItems.map((item) => (
            <FeedCard
              key={item.id}
              item={item}
              isFavorited={favorites.has(item.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ))}
    </main>
  );
}
