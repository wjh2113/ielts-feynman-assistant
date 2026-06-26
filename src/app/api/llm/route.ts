import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(request: NextRequest) {
  try {
    const { provider, apiKey, baseUrl, model, messages, temperature = 0.7 } = await request.json();

    if (!apiKey && provider !== "custom") {
      return NextResponse.json({ error: "缺少 API Key" }, { status: 400 });
    }

    const client = new OpenAI({
      apiKey: apiKey || "dummy",
      baseURL: baseUrl,
      dangerouslyAllowBrowser: false,
    });

    const completion = await client.chat.completions.create({
      model,
      messages,
      temperature,
    });

    return NextResponse.json({
      success: true,
      content: completion.choices[0]?.message?.content || "",
      usage: completion.usage,
    });
  } catch (error) {
    console.error("LLM 调用失败:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "LLM 调用失败" },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
