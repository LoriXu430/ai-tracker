import { NextResponse } from "next/server";
import OpenAI from "openai";

// 根据环境变量动态初始化 client，优先使用 OPENAI_API_KEY，其次支持第三方兼容服务
const getOpenAIClient = () => {
  if (process.env.OPENAI_API_KEY) {
    return {
      client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
      model: process.env.OPENAI_MODEL || "gpt-4o-mini"
    };
  }
  
  if (process.env.OPENROUTER_API_KEY) {
    return {
      client: new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey: process.env.OPENROUTER_API_KEY,
      }),
      model: process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash-free" // OpenRouter 的免费模型 (若不可用请改配其它免费模型如 google/gemini-2.0-flash-lite-preview-02-05:free)
    };
  }

  if (process.env.DEEPSEEK_API_KEY) {
    return {
      client: new OpenAI({
        baseURL: "https://api.deepseek.com/v1",
        apiKey: process.env.DEEPSEEK_API_KEY,
      }),
      model: "deepseek-chat"
    };
  }

  return null;
};

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const llmConfig = getOpenAIClient();

    if (!llmConfig) {
      return NextResponse.json({ 
        summary: "未配置 AI 模型 API Key（支持 OpenAI/OpenRouter/DeepSeek）", 
        vcAnalysis: "未配置 API Key" 
      });
    }

    const completion = await llmConfig.client.chat.completions.create({
      model: llmConfig.model,
      messages: [
        {
          role: "system",
          content: `你是一个资深的 AI 产品分析师和 VC 投资人。请根据用户提供的帖子内容，提取并生成以下两部分信息：
1. 【产品总结】用一句话（20字以内）极其简短地用中文总结这是什么 AI 产品。如果帖子内容与具体 AI 产品无关，请回复“非具体 AI 产品或信息不足”。
2. 【VC 视角】简短说明这是什么行业/赛道的产品，以及它的核心投资风险点在哪（50字以内）。如果无关，请回复“无”。

必须严格返回 JSON 格式，包含 summary 和 vcAnalysis 两个字段。例如：
{
  "summary": "一款基于大模型的智能客服产品",
  "vcAnalysis": "赛道：企业级 SaaS。风险：技术壁垒低，容易被大厂免费工具替代。"
}`
        },
        {
          role: "user",
          content: text || "空"
        }
      ],
      // DeepSeek 暂不支持 response_format: { type: "json_object" }，但可以通过 prompt 约束
      response_format: process.env.DEEPSEEK_API_KEY ? undefined : { type: "json_object" }
    });

    // 容错处理
    if (!completion.choices || completion.choices.length === 0) {
      console.error("LLM returned no choices:", JSON.stringify(completion));
      return NextResponse.json({ summary: "AI 服务暂时不可用", vcAnalysis: "AI 服务暂时不可用" });
    }

    let content = completion.choices[0].message?.content || "{}";
    content = content.replace(/```json/g, "").replace(/```/g, "").trim();

    const result = JSON.parse(content);
    return NextResponse.json({
      summary: result.summary || "生成汇总失败",
      vcAnalysis: result.vcAnalysis || "生成分析失败",
    });

  } catch (error) {
    console.error("AI Analysis error:", error);
    return NextResponse.json({ error: "Failed to analyze" }, { status: 500 });
  }
}
