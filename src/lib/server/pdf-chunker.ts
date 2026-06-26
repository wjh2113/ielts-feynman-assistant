import { KnowledgeCategory, categoryLabels, generateId, KnowledgeItem } from "@/lib/knowledge-base";

export interface ParsedChunk {
  title: string;
  content: string;
  pageHint?: number;
}

export function chunkPDFText(
  source: string,
  category: KnowledgeCategory,
  text: string,
  pages: number
): KnowledgeItem[] {
  const chunks: KnowledgeItem[] = [];
  const rawParagraphs = text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter((t) => t.length > 30);

  // 合并短段落，保证每个 chunk 有完整语义
  const mergedParagraphs: string[] = [];
  let current = "";
  for (const p of rawParagraphs) {
    if (current.length < 400) {
      current = current ? `${current}\n\n${p}` : p;
    } else {
      mergedParagraphs.push(current);
      current = p;
    }
  }
  if (current) mergedParagraphs.push(current);

  for (let i = 0; i < mergedParagraphs.length; i++) {
    chunks.push({
      id: generateId(),
      category,
      source,
      title: `${categoryLabels[category]}题库片段 ${i + 1}（共 ${pages} 页）`,
      content: mergedParagraphs[i],
      metadata: { chunkIndex: String(i), totalPages: String(pages) },
      createdAt: new Date().toISOString(),
    });
  }

  return chunks.slice(0, 100);
}

export function inferTitleFromContent(content: string): string {
  const firstLine = content.split("\n")[0] || "";
  return firstLine.slice(0, 60).trim();
}
