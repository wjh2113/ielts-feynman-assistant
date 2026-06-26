import { NextRequest, NextResponse } from "next/server";
import { qdrantClient, COLLECTION_NAME } from "@/lib/server/qdrant";
import { getEmbedding } from "@/lib/server/embedding";
import { KnowledgeCategory } from "@/lib/knowledge-base";

export async function POST(request: NextRequest) {
  try {
    const { query, category, limit = 5 } = await request.json();

    if (!query) {
      return NextResponse.json({ error: "缺少查询文本" }, { status: 400 });
    }

    const vector = await getEmbedding(query);

    const result = await qdrantClient.search(COLLECTION_NAME, {
      vector,
      limit,
      filter: category
        ? {
            must: [
              {
                key: "category",
                match: { value: category as KnowledgeCategory },
              },
            ],
          }
        : undefined,
    });

    return NextResponse.json({
      success: true,
      results: result.map((r) => ({
        id: r.id,
        score: r.score,
        category: (r.payload?.category as string) || "",
        source: (r.payload?.source as string) || "",
        title: (r.payload?.title as string) || "",
        content: (r.payload?.content as string) || "",
      })),
    });
  } catch (error) {
    console.error("向量检索失败:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "检索失败" },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
