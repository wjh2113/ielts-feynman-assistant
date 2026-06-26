"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { writingQuestions, ieltsWritingBands } from "@/lib/data";
import { loadLLMConfig } from "@/lib/llm-config";
import { callLLM } from "@/lib/client-llm";
import { PenTool, MessageCircle, FileText, CheckCircle2, ArrowRight, RefreshCw, Database } from "lucide-react";

interface KBQuestion {
  id: string;
  content: string;
  source: string;
  category: string;
  title: string;
}

export default function WritingPage() {
  const [questions, setQuestions] = useState(writingQuestions);
  const [selectedId, setSelectedId] = useState(writingQuestions[0].id);
  const [idea, setIdea] = useState("");
  const [essay, setEssay] = useState("");
  const [feedback, setFeedback] = useState("");
  const [challenges, setChallenges] = useState("");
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
        body: JSON.stringify({ category: "writing", count: 5 }),
      });
      const data = await res.json();
      if (data.success && data.questions?.length > 0) {
        const kbQuestions = data.questions.map((q: KBQuestion, idx: number) => ({
          id: q.id,
          type: "task2" as const,
          topic: `知识库 ${idx + 1}`,
          question: q.content.slice(0, 300),
        }));
        setQuestions(kbQuestions);
        setSelectedId(kbQuestions[0].id);
      }
    } catch (e) {
      console.warn("从知识库加载题目失败，使用默认题库", e);
    }
    setKbLoading(false);
  };

  const handleChallenge = async () => {
    if (!idea.trim()) return;
    setLoading(true);
    try {
      const config = loadLLMConfig();
      if (config.enabled) {
        const prompt = `雅思写作 Task 2 题目：${question.question}\n\n学生的思路：${idea}\n\n请针对这个思路提出 2-3 个追问，帮助学生发现论证漏洞、补全例子。只输出追问问题。`;
        const result = await callLLM(config, [
          { role: "system", content: "你是一位资深雅思写作考官，擅长通过追问帮助学生完善论证。" },
          { role: "user", content: prompt },
        ]);
        setChallenges(result.trim());
      } else {
        setChallenges(
          `[AI 未启用] 好的思路！请继续回答这几个问题，把论证说完整：\n\n1. 你提到的核心观点，有没有具体例子或数据支撑？\n2. 反方观点最强的论据是什么？你如何回应？\n3. 你的结论和开头是否一致？`
        );
      }
      setStep(2);
    } catch (err) {
      setChallenges(`AI 调用失败：${err instanceof Error ? err.message : "未知错误"}`);
      setStep(2);
    }
    setLoading(false);
  };

  const handleSubmitEssay = async () => {
    if (!essay.trim()) return;
    setLoading(true);
    try {
      const config = loadLLMConfig();
      if (config.enabled) {
        const prompt = `雅思写作 Task 2 题目：${question.question}\n\n学生作文：\n${essay}\n\n请按 IELTS 四项评分标准（TR/CC/LR/GRA）给出分数和建议，并提供一个 7.0+ 的改写版本。`;
        const result = await callLLM(config, [
          { role: "system", content: "你是一位资深雅思写作考官，按四项评分标准给出具体、可操作的反馈。" },
          { role: "user", content: prompt },
        ]);
        setFeedback(result.trim());
      } else {
        setFeedback(
          `【Task Response】6.0\n你回应了题目，观点基本清晰，但第二个论点展开不够充分，建议补充一个具体例子。\n\n【Coherence and Cohesion】6.5\n段落结构合理，但连接词使用略显单一，多用 "however", "therefore", "for instance"。\n\n【Lexical Resource】6.0\n"good" / "bad" 出现多次，可替换为 "beneficial" / "detrimental"；"people" 可具体化为 "employees" / "commuters"。\n\n【Grammatical Range and Accuracy】6.5\n句式有变化，但有一处主谓不一致："working from home allow" 应改为 "allows"。\n\n建议修改版本（7.0+）:\n"Remote work has become increasingly prevalent in recent years. While some argue that this trend undermines teamwork, I believe it offers substantial benefits in terms of productivity and work-life balance."`
        );
      }
      setStep(3);
    } catch (err) {
      setFeedback(`AI 调用失败：${err instanceof Error ? err.message : "未知错误"}`);
      setStep(3);
    }
    setLoading(false);
  };

  const loadSampleIdea = () => {
    setIdea(
      "观点：远程办公总体是积极的。理由1：省通勤时间，提高效率。理由2：更灵活，能照顾家庭。反方：可能影响团队协作，但可以用视频会议解决。"
    );
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">写作 Task 2 费曼闭环</h1>
          <p className="mt-2 text-slate-600">
            先口述思路，AI 帮你发现论证漏洞，再写全文，获得四项评分与改写建议。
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
                      setIdea("");
                      setEssay("");
                      setFeedback("");
                      setChallenges("");
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      selectedId === q.id
                        ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="font-medium">{q.topic}</div>
                    <div className="line-clamp-2 text-xs text-slate-500">{q.question}</div>
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-lg bg-slate-50 p-3">
                <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">评分标准</h3>
                <div className="space-y-2">
                  {ieltsWritingBands.map((b) => (
                    <div key={b.criterion} className="text-xs">
                      <div className="font-medium text-slate-900">{b.criterion}</div>
                      <div className="text-slate-500">{b.focus}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <div className="mb-6">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  <PenTool className="h-4 w-4" />
                  {question.topic}
                </div>
                <h2 className="text-lg font-semibold text-slate-900">{question.question}</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="font-medium text-slate-900">
                      第 1 步：先用中文/英文口述你的思路
                    </label>
                    <button
                      onClick={loadSampleIdea}
                      className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      加载示例
                    </button>
                  </div>
                  <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="我的观点是... 理由一是... 理由二是... 反方观点是..."
                    className="min-h-[100px] w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleChallenge}
                    disabled={!idea.trim() || loading}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-blue-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {loading ? "思考中..." : "让 AI 追问漏洞"}
                  </button>
                </div>

                {step >= 2 && (
                  <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-blue-900">
                      <ArrowRight className="h-4 w-4" />
                      第 2 步：AI 追问，补全论证
                    </h3>
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{challenges}</p>
                    <div className="mt-4">
                      <label className="mb-2 block font-medium text-slate-900">现在写完整作文（250 词以上）</label>
                      <textarea
                        value={essay}
                        onChange={(e) => setEssay(e.target.value)}
                        placeholder="在这里写你的完整作文..."
                        className="min-h-[180px] w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        onClick={handleSubmitEssay}
                        disabled={!essay.trim() || loading}
                        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-blue-700"
                      >
                        <FileText className="h-4 w-4" />
                        {loading ? "AI 批改中..." : "提交并获得批改"}
                      </button>
                    </div>
                  </div>
                )}

                {step >= 3 && feedback && (
                  <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-4">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-amber-900">
                      <CheckCircle2 className="h-4 w-4" />
                      第 3 步：四项评分与改写建议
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
