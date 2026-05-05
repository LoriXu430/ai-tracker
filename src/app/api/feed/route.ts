import { NextResponse } from "next/server";
import { readCache } from "@/lib/fetchers";

export async function GET() {
  const cache = readCache();
  return NextResponse.json(cache);
}
