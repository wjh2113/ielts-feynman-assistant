import { NextRequest, NextResponse } from "next/server";
import { chunkPDFText } from "@/lib/server/pdf-chunker";
import { KnowledgeCategory } from "@/lib/knowledge-base";
import { qdrantClient, COLLECTION_NAME } from "@/lib/server/qdrant";
import { getEmbeddings } from "@/lib/server/embedding";
import extract from "pdf-text-extract";
import * as os from "os";
import * as path from "path";
import * as fs from "fs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const category = formData.get("category") as KnowledgeCategory | null;

    if (!file) {
      return NextResponse.json({ error: "缺少 PDF 文件" }, { status: 400 });
    }

    if (!category || !["speaking", "writing", "listening", "reading"].includes(category)) {
      return NextResponse.json({ error: "缺少或无效的 category 参数" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const tmpPath = path.join(os.tmpdir(), `${Date.now()}-${file.name}`);
    fs.writeFileSync(tmpPath, buffer);

    const pages: string[] = await new Promise((resolve, reject) => {
      extract(tmpPath, { splitPages: true }, (err, pages) => {
        fs.unlinkSync(tmpPath);
        if (err) reject(err);
        else resolve(pages || []);
      });
    });

    const text = pages.join("\n\n");
    const items = chunkPDFText(file.name, category, text, pages.length || 1);

    // 尝试向量化并写入 Qdrant（可选，失败不影响主流程）
    try {
      const contents = items.map((item) => item.content);
      const embeddings = await getEmbeddings(contents);

      await qdrantClient.upsert(COLLECTION_NAME, {
        points: items.map((item, idx) => ({
          id: item.id,
          vector: embeddings[idx],
          payload: {
            category: item.category,
            source: item.source,
            title: item.title,
            content: item.content,
          },
        })),
      });
    } catch (vecError) {
      console.warn("向量化失败（可能未配置 Embedding API 或 Qdrant）:", vecError);
    }

    return NextResponse.json({
      success: true,
      filename: file.name,
      category,
      text,
      pages: pages.length || 1,
      items,
    });
  } catch (error) {
    console.error("PDF 解析失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "PDF 解析失败",
      },
      { status: 500 }
    );
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
