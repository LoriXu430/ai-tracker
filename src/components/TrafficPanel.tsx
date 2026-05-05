"use client";

import { useState, useEffect } from "react";

interface TrafficItem {
  id: string;
  title: string;
  url: string;
  author: string;
  metrics: {
    monthlyVisits: number;
    bounceRate: number;
    pagesPerVisit: number;
    avgVisitDuration: string;
  };
}

const STATIC_DATA: TrafficItem[] = [
  {
    id: "claude",
    title: "Claude (Anthropic) — claude.ai",
    url: "https://www.similarweb.com/website/claude.ai/",
    author: "数据来源: SimilarWeb / OfficeChai (Q1 2026)",
    metrics: {
      monthlyVisits: 360_000_000,
      bounceRate: 26.01,
      pagesPerVisit: 4.3,
      avgVisitDuration: "13:24",
    },
  },
  {
    id: "chatgpt",
    title: "ChatGPT (OpenAI) — chatgpt.com",
    url: "https://www.similarweb.com/website/chatgpt.com/",
    author: "数据来源: SimilarWeb / Index.dev (Sep 2025)",
    metrics: {
      monthlyVisits: 5_800_000_000,
      bounceRate: 35.7,
      pagesPerVisit: 4.4,
      avgVisitDuration: "14:36",
    },
  },
];

function formatVisits(visits: number): string {
  if (visits >= 1_000_000_000) return `${(visits / 1_000_000_000).toFixed(1)}B`;
  if (visits >= 1_000_000) return `${(visits / 1_000_000).toFixed(1)}M`;
  if (visits >= 1_000) return `${(visits / 1_000).toFixed(1)}K`;
  return visits.toString();
}

export function TrafficPanel() {
  const [analysis, setAnalysis] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    async function fetchAnalysis() {
      setAnalyzing(true);
      try {
        const res = await fetch("/api/traffic-analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trafficData: STATIC_DATA.map((item) => ({
              title: item.title,
              url: item.url,
              metrics: item.metrics,
            })),
          }),
        });
        const data = await res.json();
        setAnalysis(data.analysis || "");
      } catch (err) {
        console.error("Failed to get traffic analysis:", err);
      } finally {
        setAnalyzing(false);
      }
    }

    fetchAnalysis();
  }, []);

  return (
    <div className="space-y-4">
      {/* 流量卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {STATIC_DATA.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 transition-colors"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-sm font-bold">
                📊
              </div>
              <div>
                <h3 className="font-semibold text-neutral-100 text-sm sm:text-base">
                  {item.title}
                </h3>
                <p className="text-xs text-neutral-500">{item.author}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">月访问量</span>
                <span className="text-neutral-200 font-medium">
                  {formatVisits(item.metrics.monthlyVisits)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">跳出率</span>
                <span className="text-neutral-200 font-medium">
                  {item.metrics.bounceRate}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">页面/访问</span>
                <span className="text-neutral-200 font-medium">
                  {item.metrics.pagesPerVisit.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">平均访问时长</span>
                <span className="text-neutral-200 font-medium">
                  {item.metrics.avgVisitDuration}
                </span>
              </div>
            </div>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              查看 SimilarWeb 详情 →
            </a>
          </div>
        ))}
      </div>

      {/* AI 分析模块 */}
      <div className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-800">
        <h3 className="font-semibold text-neutral-100 text-sm sm:text-base mb-3 flex items-center gap-2">
          <span className="text-purple-400">✨</span> AI 洞察
        </h3>
        {analyzing ? (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-500">
            <span className="inline-block w-4 h-4 border-2 border-neutral-600 border-t-purple-400 rounded-full animate-spin" />
            正在分析流量数据...
          </div>
        ) : analysis ? (
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
            {analysis}
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-neutral-500">暂无分析结果</p>
        )}
      </div>
    </div>
  );
}
