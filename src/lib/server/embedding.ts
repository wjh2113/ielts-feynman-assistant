import OpenAI from "openai";

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.EMBEDDING_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("未配置 Embedding API Key，请设置 EMBEDDING_API_KEY 或 OPENAI_API_KEY");
  }
  return new OpenAI({
    apiKey,
    baseURL: process.env.EMBEDDING_BASE_URL || undefined,
  });
}

const DEFAULT_MODEL = "text-embedding-3-small";

export async function getEmbedding(text: string): Promise<number[]> {
  const openai = getOpenAIClient();
  const response = await openai.embeddings.create({
    model: process.env.EMBEDDING_MODEL || DEFAULT_MODEL,
    input: text.slice(0, 8000),
  });
  return response.data[0].embedding;
}

export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  const openai = getOpenAIClient();
  const response = await openai.embeddings.create({
    model: process.env.EMBEDDING_MODEL || DEFAULT_MODEL,
    input: texts.map((t) => t.slice(0, 8000)),
  });
  return response.data.map((d) => d.embedding);
}
