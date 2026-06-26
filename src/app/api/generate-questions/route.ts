import { NextRequest, NextResponse } from "next/server";
import { qdrantClient, COLLECTION_NAME } from "@/lib/server/qdrant";
import { getEmbedding } from "@/lib/server/embedding";
import { loadKnowledgeBase } from "@/lib/knowledge-base";
import { KnowledgeCategory } from "@/lib/knowledge-base";

export async function POST(request: NextRequest) {
  try {
    const { category, count = 1 } = await request.json();

    // 先从本地知识库取内容
    const state = loadKnowledgeBase();
    const items = state.items.filter((i) => !category || i.category === category);

    if (items.length === 0) {
      return NextResponse.json({
        success: true,
        questions: [],
        message: "知识库为空，请先上传 PDF 题库",
      });
    }

    // 随机选取素材作为题目来源
    const shuffled = items.sort(() => 0.5 - Math.random()).slice(0, count);

    // 可选：用 Qdrant 找相似内容增强
    let similar: { content: string; score: number }[] = [];
    try {
      const query = shuffled.map((s) => s.content).join("\n").slice(0, 500);
      const vector = await getEmbedding(query);
      const result = await qdrantClient.search(COLLECTION_NAME, {
        vector,
        limit: 3,
        filter: category
          ? {
              must: [{ key: "category", match: { value: category as KnowledgeCategory } }],
            }
          : undefined,
      });
      similar = result.map((r) => ({
        content: (r.payload?.content as string) || "",
        score: r.score,
      }));
    } catch (e) {
      console.warn("Qdrant 相似检索失败，使用本地随机素材:", e);
    }

    const questions = shuffled.map((item) => ({
      id: item.id,
      source: item.source,
      content: item.content,
      title: item.title,
      category: item.category,
      similar: similar.filter((s) => s.content !== item.content),
    }));

    return NextResponse.json({ success: true, questions });
  } catch (error) {
    console.error("生成练习失败:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "生成失败" },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
