"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { speakingQuestions, sampleStory } from "@/lib/data";
import { loadLLMConfig } from "@/lib/llm-config";
import { callLLM } from "@/lib/client-llm";
import { Mic, RefreshCw, Sparkles, ChevronRight, CheckCircle2, Lightbulb, Database } from "lucide-react";

interface KBQuestion {
  id: string;
  content: string;
  source: string;
  category: string;
  title: string;
}

export default function SpeakingPage() {
  const [questions, setQuestions] = useState(speakingQuestions);
  const [selectedId, setSelectedId] = useState(speakingQuestions[0].id);
  const [story, setStory] = useState("");
  const [adapted, setAdapted] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [kbLoading, setKbLoading] = useState(false);

  const question = questions.find((q: any) => q.id === selectedId) || questions[0];

  useEffect(() => {
    loadFromKnowledge();
  }, []);

  const loadFromKnowledge = async () => {
    setKbLoading(true);
    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: "speaking", count: 5 }),
      });
      const data = await res.json();
      if (data.success && data.questions?.length > 0) {
        const kbQuestions = data.questions.map((q: KBQuestion, idx: number) => ({
          id: q.id,
          part: 2 as const,
          topic: `知识库 ${idx + 1}`,
          question: q.content.slice(0, 200),
          hints: ["来源：" + q.source],
        }));
        setQuestions(kbQuestions);
        setSelectedId(kbQuestions[0].id);
      }
    } catch (e) {
      console.warn("从知识库加载题目失败，使用默认题库", e);
    }
    setKbLoading(false);
  };

  const handleAdapt = async () => {
    if (!story.trim()) return;
    setLoading(true);
    try {
      const config = loadLLMConfig();
      if (config.enabled) {
        const prompt = `题目：${question.question}\n\n用户的故事：${story}\n\n请用英文帮用户改写成适合雅思口语 PART 2 的高分回答。保持真实感，用词自然，加入恰当的连接词。只输出改写后的英文回答，不要解释。`;
        const result = await callLLM(config, [
          {
            role: "system",
            content:
              "你是一位资深雅思口语考官，擅长把学生的真实故事改写成流利、地道、符合 PART 2 评分标准的回答。",
          },
          { role: "user", content: prompt },
        ]);
        setAdapted(result.trim());
      } else {
        setAdapted(
          `[AI 未启用] 基于你的故事，一个高分版本可以是：\n\n"The person I really enjoy working with is my colleague Alex. I first met him about two years ago when I joined the marketing department. He's not only knowledgeable but also incredibly patient. Whenever I encounter a challenging task, he helps me break it down into manageable steps. We often collaborate on campaign strategies and data reports. What I appreciate most is that he creates a supportive environment where everyone feels comfortable sharing ideas."`
        );
      }
      setStep(2);
    } catch (err) {
      setAdapted(`AI 调用失败：${err instanceof Error ? err.message : "未知错误"}`);
      setStep(2);
    }
    setLoading(false);
  };

  const handleFeedback = async () => {
    setLoading(true);
    try {
      const config = loadLLMConfig();
      if (config.enabled) {
        const prompt = `请对以下雅思口语 PART 2 回答进行点评。按流利度、词汇、语法、发音四个维度给出分数（0-9）和建议。回答：\n\n${adapted}`;
        const result = await callLLM(config, [
          { role: "system", content: "你是一位资深雅思口语考官，按 IELTS 四项评分标准给出具体、可操作的反馈。" },
          { role: "user", content: prompt },
        ]);
        setFeedback(result.trim());
      } else {
        setFeedback(
          `流利度 (Fluency): 6.5 — 整体流畅，但可以加入更多连接词，例如 "what's more", "apart from that"。\n词汇 (Lexical Resource): 6.0 — "good" 可以换成 "supportive" 或 "reliable"；"thing" 太笼统。\n语法 (Grammar): 6.5 — 注意时态一致性，"met" 和 "joined" 使用正确。\n发音建议：注意 "knowledgeable" 的重音在第一个音节。`
        );
      }
      setStep(3);
    } catch (err) {
      setFeedback(`AI 调用失败：${err instanceof Error ? err.message : "未知错误"}`);
      setStep(3);
    }
    setLoading(false);
  };

  const loadSample = () => {
    setStory(sampleStory);
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">口语 PART 2 串题练习</h1>
          <p className="mt-2 text-slate-600">
            选择一个题目，用自己的真实故事回答，AI 帮你改写成可套多个题目的高分版本。
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">选择题目</h2>
                <button
                  onClick={loadFromKnowledge}
                  disabled={kbLoading}
                  className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  <Database className="h-3.5 w-3.5" />
                  {kbLoading ? "加载中..." : "从知识库刷新"}
                </button>
              </div>
              <div className="space-y-2">
                {questions.map((q: any) => (
                  <button
                    key={q.id}
                    onClick={() => {
                      setSelectedId(q.id);
                      setStep(1);
                      setStory("");
                      setAdapted("");
                      setFeedback("");
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      selectedId === q.id
                        ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="font-medium">{q.topic}</div>
                    <div className="truncate text-xs text-slate-500">{q.question}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <div className="mb-6">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  <Mic className="h-4 w-4" />
                  {question.topic}
                </div>
                <h2 className="text-xl font-semibold text-slate-900">{question.question}</h2>
                {question.hints && (
                  <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-600">
                    {question.hints.map((hint: string, idx: number) => (
                      <li key={idx}>{hint}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="font-medium text-slate-900">
                      第 1 步：写下你的真实故事（中文或英文都可以）
                    </label>
                    <button
                      onClick={loadSample}
                      className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      加载示例
                    </button>
                  </div>
                  <textarea
                    value={story}
                    onChange={(e) => setStory(e.target.value)}
                    placeholder="比如：我想讲我的同事 Alex，他很耐心，总是帮我拆解难题..."
                    className="min-h-[120px] w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleAdapt}
                    disabled={!story.trim() || loading}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-blue-700"
                  >
                    <Sparkles className="h-4 w-4" />
                    {loading ? "AI 改写中..." : "帮我改写成高分回答"}
                  </button>
                </div>

                {step >= 2 && adapted && (
                  <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-blue-900">
                      <ChevronRight className="h-4 w-4" />
                      第 2 步：串题版本
                    </h3>
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{adapted}</p>
                    <button
                      onClick={handleFeedback}
                      disabled={loading}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm hover:bg-slate-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {loading ? "AI 点评中..." : "模拟录音并获得点评"}
                    </button>
                  </div>
                )}

                {step >= 3 && feedback && (
                  <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-4">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-amber-900">
                      <Lightbulb className="h-4 w-4" />
                      第 3 步：卡壳点分析
                    </h3>
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{feedback}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
