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

interface InsightSection {
  title: string;
  emoji: string;
  points: string[];
}

interface StructuredAnalysis {
  sections: InsightSection[];
  summary: string;
}

const STATIC_DATA: TrafficItem[] = [
  {
    id: "claude",
    title: "Claude.ai (Anthropic)",
    url: "https://www.similarweb.com/website/claude.ai/",
    author: "数据来源: SimilarWeb | 全球排名: #73",
    metrics: {
      monthlyVisits: 613_700_000,
      bounceRate: 26.01,
      pagesPerVisit: 4.3,
      avgVisitDuration: "05:59",
    },
  },
  {
    id: "openai",
    title: "OpenAI.com",
    url: "https://www.similarweb.com/website/openai.com/",
    author: "数据来源: SimilarWeb | 全球排名: #212",
    metrics: {
      monthlyVisits: 203_700_000,
      bounceRate: 60.91,
      pagesPerVisit: 2.5,
      avgVisitDuration: "02:02",
    },
  },
];

function formatVisits(visits: number): string {
  if (visits >= 1_000_000_000) return `${(visits / 1_000_000_000).toFixed(1)}B`;
  if (visits >= 1_000_000) return `${(visits / 1_000_000).toFixed(1)}M`;
  if (visits >= 1_000) return `${(visits / 1_000).toFixed(1)}K`;
  return visits.toString();
}

function parseAnalysis(raw: string): StructuredAnalysis | null {
  try {
    // Strip markdown code block wrappers if present
    const cleaned = raw.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
    const parsed = JSON.parse(cleaned);
    if (parsed.sections && Array.isArray(parsed.sections)) {
      return parsed as StructuredAnalysis;
    }
  } catch {
    // fallback
  }
  return null;
}

const SECTION_COLORS: Record<number, { border: string; bg: string; text: string; dot: string }> = {
  0: { border: "border-blue-500/30", bg: "bg-blue-500/5", text: "text-blue-400", dot: "bg-blue-400" },
  1: { border: "border-emerald-500/30", bg: "bg-emerald-500/5", text: "text-emerald-400", dot: "bg-emerald-400" },
  2: { border: "border-amber-500/30", bg: "bg-amber-500/5", text: "text-amber-400", dot: "bg-amber-400" },
};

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
        <h3 className="font-semibold text-neutral-100 text-sm sm:text-base mb-4 flex items-center gap-2">
          <span className="text-purple-400">✨</span> AI 洞察
        </h3>
        {analyzing ? (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-500">
            <span className="inline-block w-4 h-4 border-2 border-neutral-600 border-t-purple-400 rounded-full animate-spin" />
            正在分析流量数据...
          </div>
        ) : analysis ? (() => {
          const structured = parseAnalysis(analysis);
          if (structured) {
            return (
              <div className="space-y-4">
                {/* 结构化分栏 */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {structured.sections.map((section, idx) => {
                    const colors = SECTION_COLORS[idx] || SECTION_COLORS[0];
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border ${colors.border} ${colors.bg}`}
                      >
                        <div className={`text-xs font-semibold ${colors.text} mb-2 flex items-center gap-1.5`}>
                          <span>{section.emoji}</span>
                          <span>{section.title}</span>
                        </div>
                        <ul className="space-y-1.5">
                          {section.points.map((point, pIdx) => (
                            <li key={pIdx} className="flex items-start gap-2 text-xs text-neutral-300 leading-relaxed">
                              <span className={`shrink-0 w-1.5 h-1.5 rounded-full mt-1.5 ${colors.dot}`} />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                {/* 总结 */}
                {structured.summary && (
                  <div className="px-3 py-2 rounded-lg bg-purple-500/5 border border-purple-500/20">
                    <p className="text-xs sm:text-sm text-purple-300 flex items-start gap-2">
                      <span className="shrink-0">💡</span>
                      <span>{structured.summary}</span>
                    </p>
                  </div>
                )}
              </div>
            );
          }
          // Fallback: plain text
          return (
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
              {analysis}
            </p>
          );
        })() : (
          <p className="text-xs sm:text-sm text-neutral-500">暂无分析结果</p>
        )}
      </div>
    </div>
  );
}
