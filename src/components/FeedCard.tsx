"use client";

import { useState, useEffect } from "react";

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

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "刚刚";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  return `${days}天前`;
}

interface FeedCardProps {
  item: FeedItem;
  isFavorited: boolean;
  onToggleFavorite: (id: string) => void;
}

export function FeedCard({ item, isFavorited, onToggleFavorite }: FeedCardProps) {
  const isTwitter = item.source === "twitter";
  const [translatedTitle, setTranslatedTitle] = useState<string | null>(null);
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  const [aiAnalysis, setAiAnalysis] = useState<{summary: string, vcAnalysis: string} | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(item.id);
  };

  const handleTranslate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Toggle off if already showing
    if (showTranslation) {
      setShowTranslation(false);
      return;
    }

    // If already translated, just show
    if (translatedContent) {
      setShowTranslation(true);
      return;
    }

    setIsTranslating(true);
    try {
      const textsToTranslate = [item.content];
      if (item.title) textsToTranslate.unshift(item.title);

      const results = await Promise.all(
        textsToTranslate.map((text) =>
          fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
          }).then((r) => r.json())
        )
      );

      if (item.title) {
        setTranslatedTitle(results[0].translated || item.title);
        setTranslatedContent(results[1].translated || item.content);
      } else {
        setTranslatedContent(results[0].translated || item.content);
      }
      setShowTranslation(true);
    } catch {
      // Silently fail, keep original
    } finally {
      setIsTranslating(false);
    }
  };

  useEffect(() => {
    // 挂载时自动触发 AI 洞察
    if (!aiAnalysis && !isAnalyzing) {
      const fetchAnalysis = async () => {
        setIsAnalyzing(true);
        try {
          const textToAnalyze = `${item.title || ''}\n\n${item.content || ''}`;
          const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: textToAnalyze }),
          });
          const data = await res.json();
          if (data.summary || data.vcAnalysis) {
            setAiAnalysis(data);
            setShowAnalysis(true);
          }
        } catch (error) {
          console.error("Auto analyze error:", error);
        } finally {
          setIsAnalyzing(false);
        }
      };
      fetchAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnalyzeToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowAnalysis(!showAnalysis);
  };

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block p-3 sm:p-4 rounded-xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 active:bg-neutral-800/50 transition-colors"
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        {/* Source icon */}
        <div className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold ${
          isTwitter ? "bg-sky-500/20 text-sky-400" : "bg-orange-500/20 text-orange-400"
        }`}>
          {isTwitter ? "𝕏" : "P"}
        </div>

        <div className="flex-1 min-w-0">
          {/* Author + Time + Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1 text-xs sm:text-sm">
            <span className="font-medium text-neutral-300 truncate max-w-[120px] sm:max-w-none">{item.author}</span>
            <span className="text-neutral-600 shrink-0">·</span>
            <span className="text-neutral-500 shrink-0">{timeAgo(item.timestamp)}</span>

            {/* 翻译 + 收藏按钮 + 来源标签 */}
            <div className="ml-auto flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* 如果还没分析完，显示加载中；分析完后点击可以折叠/展开 */}
              <button
                onClick={handleAnalyzeToggle}
                disabled={isAnalyzing}
                className={`p-1 rounded-md transition-colors text-xs sm:text-sm ${
                  showAnalysis && aiAnalysis
                    ? "text-purple-400 hover:text-purple-300"
                    : "text-neutral-600 hover:text-neutral-400"
                } disabled:opacity-50`}
                title={showAnalysis ? "收起 AI 洞察" : "展开 AI 洞察"}
              >
                {isAnalyzing ? (
                  <span className="inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-neutral-600 border-t-purple-400 rounded-full animate-spin" />
                ) : (
                  "洞察"
                )}
              </button>
              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className={`p-1 rounded-md transition-colors text-xs sm:text-sm ${
                  showTranslation
                    ? "text-blue-400 hover:text-blue-300"
                    : "text-neutral-600 hover:text-neutral-400"
                } disabled:opacity-50`}
                title={showTranslation ? "显示原文" : "翻译为中文"}
              >
                {isTranslating ? (
                  <span className="inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-neutral-600 border-t-blue-400 rounded-full animate-spin" />
                ) : (
                  "译"
                )}
              </button>
              <button
                onClick={handleFavorite}
                className={`p-1 rounded-md transition-colors text-sm sm:text-base ${
                  isFavorited
                    ? "text-yellow-400 hover:text-yellow-300"
                    : "text-neutral-600 hover:text-neutral-400"
                }`}
                title={isFavorited ? "取消收藏" : "收藏"}
              >
                {isFavorited ? "★" : "☆"}
              </button>
              <span className={`hidden sm:inline text-xs px-2 py-0.5 rounded-full ${
                isTwitter ? "bg-sky-500/10 text-sky-400" : "bg-orange-500/10 text-orange-400"
              }`}>
                {isTwitter ? "Twitter" : "Product Hunt"}
              </span>
            </div>
          </div>

          {/* Title (PH only) */}
          {item.title && (
            <h3 className="font-semibold text-neutral-100 mb-1 text-sm sm:text-base">
              {showTranslation && translatedTitle ? translatedTitle : item.title}
            </h3>
          )}

          {/* Content */}
          <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed line-clamp-3">
            {showTranslation && translatedContent ? translatedContent : item.content}
          </p>

          {/* Translation hint */}
          {showTranslation && (
            <p className="text-[10px] text-neutral-600 mt-1">由 Google 翻译提供</p>
          )}

          {/* AI Analysis */}
          {showAnalysis && aiAnalysis && (
            <div className="mt-3 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs sm:text-sm">
              <div className="mb-2">
                <span className="font-semibold text-purple-400">💡 产品总结：</span>
                <span className="text-neutral-300">{aiAnalysis.summary}</span>
              </div>
              <div>
                <span className="font-semibold text-purple-400">🎯 VC 视角：</span>
                <span className="text-neutral-300">{aiAnalysis.vcAnalysis}</span>
              </div>
            </div>
          )}

          {/* Tags */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-2">
              {item.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Metrics */}
          {item.metrics && (
            <div className="flex gap-3 sm:gap-4 mt-2 text-[10px] sm:text-xs text-neutral-500">
              {item.metrics.likes !== undefined && (
                <span>❤️ {item.metrics.likes}</span>
              )}
              {item.metrics.retweets !== undefined && (
                <span>🔁 {item.metrics.retweets}</span>
              )}
              {item.metrics.votes !== undefined && (
                <span>▲ {item.metrics.votes}</span>
              )}
              {item.metrics.comments !== undefined && (
                <span>💬 {item.metrics.comments}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </a>
  );
}
