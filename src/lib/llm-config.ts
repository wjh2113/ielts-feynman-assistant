export interface LLMProvider {
  id: string;
  name: string;
  defaultBaseUrl: string;
  defaultModel: string;
  apiKeyPlaceholder: string;
}

export interface LLMConfig {
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  enabled: boolean;
}

export const LLM_PROVIDERS: LLMProvider[] = [
  {
    id: "deepseek",
    name: "DeepSeek",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    apiKeyPlaceholder: "sk-...",
  },
  {
    id: "openai",
    name: "OpenAI",
    defaultBaseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    apiKeyPlaceholder: "sk-...",
  },
  {
    id: "anthropic",
    name: "Anthropic (Claude)",
    defaultBaseUrl: "https://api.anthropic.com/v1",
    defaultModel: "claude-3-5-sonnet-20241022",
    apiKeyPlaceholder: "sk-ant-...",
  },
  {
    id: "custom",
    name: "自定义 OpenAI 兼容",
    defaultBaseUrl: "http://localhost:11434/v1",
    defaultModel: "qwen2.5",
    apiKeyPlaceholder: "可选",
  },
];

export const LLM_CONFIG_KEY = "ielts-llm-config";

export function loadLLMConfig(): LLMConfig {
  if (typeof window === "undefined") {
    return LLM_PROVIDERS[0] as unknown as LLMConfig;
  }
  const raw = localStorage.getItem(LLM_CONFIG_KEY);
  if (!raw) {
    return {
      provider: "deepseek",
      apiKey: "",
      baseUrl: LLM_PROVIDERS[0].defaultBaseUrl,
      model: LLM_PROVIDERS[0].defaultModel,
      enabled: false,
    };
  }
  try {
    return JSON.parse(raw) as LLMConfig;
  } catch {
    return {
      provider: "deepseek",
      apiKey: "",
      baseUrl: LLM_PROVIDERS[0].defaultBaseUrl,
      model: LLM_PROVIDERS[0].defaultModel,
      enabled: false,
    };
  }
}

export function saveLLMConfig(config: LLMConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LLM_CONFIG_KEY, JSON.stringify(config));
}
