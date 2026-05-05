import { NextResponse } from "next/server";
import OpenAI from "openai";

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
      model: process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash-free"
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
    const { trafficData } = await req.json();

    const llmConfig = getOpenAIClient();

    if (!llmConfig) {
      return NextResponse.json({
        analysis: "未配置 AI 模型 API Key（支持 OpenAI/OpenRouter/DeepSeek）"
      });
    }

    const completion = await llmConfig.client.chat.completions.create({
      model: llmConfig.model,
      messages: [
        {
          role: "system",
          content: `你是一位资深的 AI 行业分析师，擅长从网站流量数据中提取洞察。请从以下三个维度分析用户提供的流量数据：

1. 【市场动态影响】当前 AI 行业有哪些动态（竞品发布、政策变化、行业事件等）可能影响这两个网站（Claude/ChatGPT）的流量表现？

2. 【历史对比】基于提供的数据（月访问量、跳出率、页面浏览数、平均访问时长、全球排名等），推断与前期相比的变化趋势，分析增长或下降的可能原因。

3. 【产品更新影响】近期 Claude 和 ChatGPT 各自的产品更新（新功能、模型升级、定价调整等）是否促进了访问量增长？具体是哪些更新产生了影响？

请用中文给出简洁但有深度的分析。`
        },
        {
          role: "user",
          content: JSON.stringify(trafficData)
        }
      ]
    });

    if (!completion.choices || completion.choices.length === 0) {
      console.error("LLM response has no choices:", JSON.stringify(completion));
      return NextResponse.json({ analysis: "AI 分析服务暂时不可用，请稍后重试" });
    }

    const analysis = completion.choices[0].message?.content || "分析生成失败";

    return NextResponse.json({ analysis });

  } catch (error) {
    console.error("Traffic analysis error:", error);
    return NextResponse.json({ error: "Failed to analyze traffic data" }, { status: 500 });
  }
}
