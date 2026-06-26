import { LLMConfig } from "@/lib/llm-config";

export async function callLLM(
  config: LLMConfig,
  messages: { role: "system" | "user" | "assistant"; content: string }[]
): Promise<string> {
  if (!config.enabled) {
    throw new Error("AI 功能未启用，请先在设置页配置大模型");
  }

  const res = await fetch("/api/llm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider: config.provider,
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      messages,
      temperature: 0.7,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "LLM 调用失败");
  }
  return data.content;
}
