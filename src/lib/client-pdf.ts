"use client";

import { KnowledgeCategory, KnowledgeItem, UploadedFile } from "@/lib/knowledge-base";

export async function parsePDFViaAPI(
  file: File,
  category: KnowledgeCategory
): Promise<{
  text: string;
  pages: number;
  items: KnowledgeItem[];
}> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("category", category);

  const res = await fetch("/api/parse-pdf", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "PDF 解析失败");
  }

  const items: KnowledgeItem[] = (data.items || []).map((item: KnowledgeItem) => ({
    ...item,
    id: item.id || Math.random().toString(36).slice(2, 10),
    category: item.category || category,
    source: item.source || file.name,
    createdAt: item.createdAt || new Date().toISOString(),
  }));

  return { text: data.text, pages: data.pages, items };
}

export function createFileRecord(file: File, category: KnowledgeCategory): UploadedFile {
  return {
    id: Math.random().toString(36).slice(2, 10),
    name: file.name,
    size: file.size,
    status: "processing",
    uploadedAt: new Date().toISOString(),
    logs: [
      {
        time: new Date().toISOString(),
        level: "info",
        message: `开始上传并解析 ${file.name}，科目：${category}`,
      },
    ],
  };
}
