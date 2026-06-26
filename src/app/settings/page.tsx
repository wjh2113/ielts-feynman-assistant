"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { LLMConfig, LLM_PROVIDERS, loadLLMConfig, saveLLMConfig } from "@/lib/llm-config";
import { Settings, Key, Globe, Cpu, CheckCircle2, AlertCircle } from "lucide-react";

export default function SettingsPage() {
  const [config, setConfig] = useState<LLMConfig>(loadLLMConfig);
  const [testStatus, setTestStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");

  useEffect(() => {
    const provider = LLM_PROVIDERS.find((p) => p.id === config.provider);
    if (provider) {
      setConfig((prev) => ({
        ...prev,
        baseUrl: prev.baseUrl || provider.defaultBaseUrl,
        model: prev.model || provider.defaultModel,
      }));
    }
  }, [config.provider]);

  const handleSave = () => {
    saveLLMConfig(config);
    alert("配置已保存");
  };

  const handleTest = async () => {
    setTestStatus("loading");
    setTestMessage("");
    try {
      const res = await fetch("/api/llm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: config.provider,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
          messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: "Say '连接成功' and nothing else." },
          ],
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestStatus("success");
        setTestMessage(`连接成功：${data.content}`);
      } else {
        throw new Error(data.error || "测试失败");
      }
    } catch (err) {
      setTestStatus("error");
      setTestMessage(err instanceof Error ? err.message : "测试失败");
    }
  };

  const provider = LLM_PROVIDERS.find((p) => p.id === config.provider);

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">大模型配置</h1>
          <p className="mt-2 text-slate-600">
            配置你的 AI 提供商。默认支持 DeepSeek，也兼容 OpenAI、Claude 和自定义接口。
          </p>
        </div>

        <div className="space-y-6 rounded-xl border bg-white p-6 shadow-sm">
          <div>
            <label className="mb-2 block font-medium text-slate-900">AI 提供商</label>
            <div className="grid gap-3 sm:grid-cols-2">
              {LLM_PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      provider: p.id,
                      baseUrl: p.defaultBaseUrl,
                      model: p.defaultModel,
                    }))
                  }
                  className={`rounded-lg border p-4 text-left transition ${
                    config.provider === p.id
                      ? "border-blue-500 bg-blue-50 ring-1 ring-blue-200"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="font-medium text-slate-900">{p.name}</div>
                  <div className="mt-1 text-xs text-slate-500">{p.defaultModel}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium text-slate-900">API Key</label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input
                type="password"
                value={config.apiKey}
                onChange={(e) => setConfig((prev) => ({ ...prev, apiKey: e.target.value }))}
                placeholder={provider?.apiKeyPlaceholder}
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">API Key 仅存储在浏览器本地，不会上传到服务器。实际调用由后端代理。 </p>
          </div>

          <div>
            <label className="mb-2 block font-medium text-slate-900">Base URL</label>
            <div className="relative">
              <Globe className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={config.baseUrl}
                onChange={(e) => setConfig((prev) => ({ ...prev, baseUrl: e.target.value }))}
                placeholder="https://api.example.com/v1"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium text-slate-900">模型名称</label>
            <div className="relative">
              <Cpu className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={config.model}
                onChange={(e) => setConfig((prev) => ({ ...prev, model: e.target.value }))}
                placeholder="deepseek-chat"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
            <input
              id="enabled"
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig((prev) => ({ ...prev, enabled: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <label htmlFor="enabled" className="text-sm font-medium text-slate-700">
              启用 AI 批改与出题
            </label>
          </div>

          {testStatus !== "idle" && (
            <div
              className={`rounded-lg p-4 ${
                testStatus === "success"
                  ? "bg-green-50 text-green-800"
                  : testStatus === "error"
                  ? "bg-red-50 text-red-800"
                  : "bg-blue-50 text-blue-800"
              }`}
            >
              <div className="flex items-center gap-2">
                {testStatus === "success" && <CheckCircle2 className="h-5 w-5" />}
                {testStatus === "error" && <AlertCircle className="h-5 w-5" />}
                {testStatus === "loading" && <Settings className="h-5 w-5 animate-spin" />}
                <span className="font-medium">
                  {testStatus === "loading" ? "测试中..." : testStatus === "success" ? "测试成功" : "测试失败"}
                </span>
              </div>
              {testMessage && <p className="mt-1 text-sm">{testMessage}</p>}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700"
            >
              保存配置
            </button>
            <button
              onClick={handleTest}
              disabled={!config.apiKey && config.provider !== "custom"}
              className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              测试连接
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
