import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    // Use Google Translate free endpoint
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`;

    const res = await fetch(url);
    if (!res.ok) {
      return NextResponse.json({ error: "Translation failed" }, { status: 502 });
    }

    const data = await res.json();
    // Response format: [[["translated text","original text",null,null,10]],null,"en"]
    const translated = (data[0] as Array<[string]>)
      .map((segment: [string]) => segment[0])
      .join("");

    return NextResponse.json({ translated });
  } catch {
    return NextResponse.json({ error: "Translation error" }, { status: 500 });
  }
}
