import axios from "axios";
import { FeedItem } from "../types";

const PH_API_URL = "https://api.producthunt.com/v2/api/graphql";

const QUERY = `
  query {
    posts(order: NEWEST, first: 20, topic: "artificial-intelligence") {
      edges {
        node {
          id
          name
          tagline
          url
          createdAt
          votesCount
          commentsCount
          thumbnail {
            url
          }
          topics {
            edges {
              node {
                name
              }
            }
          }
          makers {
            name
            username
          }
        }
      }
    }
  }
`;

interface PHNode {
  id: string;
  name: string;
  tagline: string;
  url: string;
  createdAt: string;
  votesCount: number;
  commentsCount: number;
  thumbnail?: { url: string };
  topics?: { edges: { node: { name: string } }[] };
  makers?: { name: string; username: string }[];
}

export async function fetchProductHuntFeed(): Promise<FeedItem[]> {
  const token = process.env.PRODUCTHUNT_ACCESS_TOKEN;
  if (!token || token === "your_producthunt_access_token_here") {
    console.log("[ProductHunt] Access token not configured, skipping.");
    return [];
  }

  try {
    const res = await axios.post(
      PH_API_URL,
      { query: QUERY },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const edges = res.data?.data?.posts?.edges || [];

    return edges.map((edge: { node: PHNode }) => {
      const node = edge.node;
      const maker = node.makers?.[0];
      const tags = node.topics?.edges.map((e) => e.node.name) || [];

      return {
        id: `ph-${node.id}`,
        source: "producthunt" as const,
        title: node.name,
        content: node.tagline,
        url: node.url,
        author: maker ? maker.name : "Unknown",
        timestamp: node.createdAt,
        thumbnail: node.thumbnail?.url,
        tags,
        metrics: {
          votes: node.votesCount,
          comments: node.commentsCount,
        },
      };
    });
  } catch (error) {
    console.error("[ProductHunt] Failed to fetch:", (error as Error).message);
    return [];
  }
}
