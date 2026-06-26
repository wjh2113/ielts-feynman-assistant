export type KnowledgeCategory = "speaking" | "writing" | "listening" | "reading";

export interface KnowledgeItem {
  id: string;
  category: KnowledgeCategory;
  source: string; // 来源文件名
  title: string;
  content: string;
  metadata: Record<string, string>;
  createdAt: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  status: "pending" | "processing" | "completed" | "failed";
  extractedText?: string;
  items?: KnowledgeItem[];
  error?: string;
  uploadedAt: string;
  logs: ParseLog[];
}

export interface ParseLog {
  time: string;
  level: "info" | "warn" | "error";
  message: string;
}

export interface KnowledgeBaseState {
  files: UploadedFile[];
  items: KnowledgeItem[];
}

export const categoryLabels: Record<KnowledgeCategory, string> = {
  speaking: "口语",
  writing: "写作",
  listening: "听力",
  reading: "阅读",
};

export const categoryColors: Record<KnowledgeCategory, string> = {
  speaking: "bg-purple-100 text-purple-700",
  writing: "bg-blue-100 text-blue-700",
  listening: "bg-amber-100 text-amber-700",
  reading: "bg-emerald-100 text-emerald-700",
};

// 本地存储键
export const KB_STORAGE_KEY = "ielts-knowledge-base";

export function loadKnowledgeBase(): KnowledgeBaseState {
  if (typeof window === "undefined") return { files: [], items: [] };
  const raw = localStorage.getItem(KB_STORAGE_KEY);
  if (!raw) return { files: [], items: [] };
  try {
    return JSON.parse(raw) as KnowledgeBaseState;
  } catch {
    return { files: [], items: [] };
  }
}

export function saveKnowledgeBase(state: KnowledgeBaseState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(state));
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

// 模拟 PDF 文本解析：实际后端可用 pdf-parse / mammoth / PyPDF2
export async function mockExtractTextFromPDF(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      // 真实环境中这里读取的是 ArrayBuffer，需要 PDF 解析库
      // 现在模拟返回一段文本
      resolve(
        `[模拟解析] 已读取文件 "${file.name}"，大小 ${(file.size / 1024).toFixed(
          1
        )}KB。\n\n这里将存放从 PDF 中提取的文本内容。实际部署后，后端会调用 PDF 解析服务（如 pdf-parse、PyPDF2、Azure Document Intelligence）将内容结构化。`
      );
    };
    reader.readAsText(file);
  });
}

// 将提取的文本按科目分类存入知识库
export function categorizeExtractedText(
  source: string,
  text: string,
  category: KnowledgeCategory
): KnowledgeItem[] {
  // 简单按段落拆分，每段作为一个条目
  const chunks = text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter((t) => t.length > 20);

  return chunks.slice(0, 20).map((content, index) => ({
    id: generateId(),
    category,
    source,
    title: `${categoryLabels[category]}题库片段 ${index + 1}`,
    content,
    metadata: { chunkIndex: String(index) },
    createdAt: new Date().toISOString(),
  }));
}
