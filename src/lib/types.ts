export interface FeedItem {
  id: string;
  source: "twitter" | "producthunt" | "web-traffic";
  title: string;
  content: string;
  url: string;
  author: string;
  authorAvatar?: string;
  timestamp: string; // ISO 8601
  metrics?: {
    likes?: number;
    retweets?: number;
    votes?: number;
    comments?: number;
    // Web traffic metrics
    monthlyVisits?: number;
    bounceRate?: number;
    pagesPerVisit?: number;
    avgVisitDuration?: string;
  };
  tags?: string[];
  thumbnail?: string;
}

export interface FeedCache {
  lastUpdated: string; // ISO 8601
  items: FeedItem[];
}
