import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { refreshAllFeeds } from "@/lib/fetchers";

function isVercelCronRequest(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") ?? "";
  const vercelCronHeader = request.headers.get("x-vercel-cron") ?? "";
  return userAgent.includes("vercel-cron/1.0") || vercelCronHeader === "1";
}

async function refresh() {
  const cache = await refreshAllFeeds();
  return NextResponse.json({ success: true, lastUpdated: cache.lastUpdated, count: cache.items.length });
}

export async function GET(request: NextRequest) {
  try {
    if (process.env.CRON_SECRET && !isVercelCronRequest(request)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    return await refresh();
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (process.env.CRON_SECRET) {
      const authHeader = request.headers.get("authorization") ?? "";
      if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
    }
    return await refresh();
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
