"use client";

import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { BookText, Search, Highlighter, CheckCircle2, Lightbulb, RotateCcw } from "lucide-react";

const readingItems = [
  {
    id: "r1",
    topic: "城市绿化",
    passage:
      "Urban green spaces, such as parks and community gardens, have been shown to reduce stress, improve air quality, and encourage physical activity. Despite these benefits, many cities struggle to maintain them due to limited funding and rapid urban development.",
    question: "According to the passage, why do cities struggle to maintain green spaces?",
    options: [
      "A. People do not use them enough.",
      "B. They require too much water.",
      "C. There is not enough money and cities are expanding quickly.",
      "D. They cause traffic problems.",
    ],
    answer: "C",
    explanation: "limited funding = not enough money；rapid urban development = cities are expanding quickly。",
    locationHint: "答案在第二句，关键词是 'struggle to maintain'。",
    difficultSentence: "Despite these benefits, many cities struggle to maintain them due to limited funding and rapid urban development.",
    sentenceBreakdown: {
      subject: "many cities",
      verb: "struggle to maintain",
      object: "them (green spaces)",
      reason: "due to limited funding and rapid urban development",
    },
  },
  {
    id: "r2",
    topic: "远程工作",
    passage:
      "While remote work offers flexibility and reduces commuting time, some employers argue that it weakens team collaboration and company culture. A balanced hybrid model may provide the best of both worlds.",
    question: "What is one drawback of remote work mentioned in the passage?",
    options: [
      "A. It increases office rent.",
      "B. It may harm teamwork and company culture.",
      "C. It makes employees work longer hours.",
      "D. It reduces flexibility.",
    ],
    answer: "B",
    explanation: "weakens team collaboration and company culture = harm teamwork and company culture。",
    locationHint: "答案在 'while' 引导的让步从句之后，注意转折后的内容。",
    difficultSentence: "While remote work offers flexibility and reduces commuting time, some employers argue that it weakens team collaboration and company culture.",
    sentenceBreakdown: {
      subject: "some employers",
      verb: "argue",
      object: "that it weakens team collaboration and company culture",
      reason: "",
    },
  },
];

export default function ReadingPage() {
  const [current, setCurrent] = useState(0);
  const [step, setStep] = useState(1);
  const [locationAnswer, setLocationAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  const item = readingItems[current];

  const handleLocation = () => {
    if (!locationAnswer.trim()) return;
    setStep(2);
  };

  const handleAnswer = () => {
    if (!selectedOption) return;
    const isCorrect = selectedOption === item.answer;
    setFeedback(isCorrect ? `正确！${item.explanation}` : `答案是 ${item.answer}。${item.explanation}`);
    setStep(3);
  };

  const nextItem = () => {
    setCurrent((prev) => (prev + 1) % readingItems.length);
    setStep(1);
    setLocationAnswer("");
    setSelectedOption(null);
    setFeedback("");
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">阅读费曼拆解</h1>
          <p className="mt-2 text-slate-600">
            先定位 → 拆解长难句 → 识别同义替换 → 选择答案。每道题都逼你说清楚“为什么”。
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              <BookText className="h-4 w-4" />
              {item.topic}
            </div>
            <div className="text-sm text-slate-500">
              题目 {current + 1} / {readingItems.length}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm leading-relaxed text-slate-700">{item.passage}</p>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="mb-2 flex items-center gap-2 font-medium text-blue-900">
                <Search className="h-4 w-4" />
                第 1 步：定位
              </div>
              <p className="mb-3 text-sm text-slate-700"><strong>题目：</strong> {item.question}</p>
              <textarea
                value={locationAnswer}
                onChange={(e) => setLocationAnswer(e.target.value)}
                placeholder="我会去第几句找答案？关键词是什么？"
                className="min-h-[80px] w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                onClick={handleLocation}
                disabled={!locationAnswer.trim()}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                确认定位思路
              </button>
            </div>

            {step >= 2 && (
              <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-blue-900">
                  <Highlighter className="h-4 w-4" />
                  第 2 步：长难句拆解 + 选择答案
                </h3>

                <div className="mb-4 rounded-md bg-white p-3 text-sm text-slate-700">
                  <div className="mb-2 font-medium text-slate-900">关键句：</div>
                  {item.difficultSentence}
                  <div className="mt-3 grid gap-2 text-xs">
                    <div>
                      <span className="font-medium text-slate-500">主语：</span>{" "}
                      {item.sentenceBreakdown.subject}
                    </div>
                    <div>
                      <span className="font-medium text-slate-500">谓语：</span>{" "}
                      {item.sentenceBreakdown.verb}
                    </div>
                    <div>
                      <span className="font-medium text-slate-500">宾语：</span>{" "}
                      {item.sentenceBreakdown.object}
                    </div>
                    {item.sentenceBreakdown.reason && (
                      <div>
                        <span className="font-medium text-slate-500">原因：</span>{" "}
                        {item.sentenceBreakdown.reason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mb-4 space-y-2">
                  {item.options.map((opt) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                        selectedOption === opt[0]
                          ? "border-blue-500 bg-white"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={opt[0]}
                        checked={selectedOption === opt[0]}
                        onChange={(e) => setSelectedOption(e.target.value)}
                        className="h-4 w-4 text-blue-600"
                      />
                      <span className="text-sm text-slate-700">{opt}</span>
                    </label>
                  ))}
                </div>

                <button
                  onClick={handleAnswer}
                  disabled={!selectedOption}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-blue-700"
                >
                  提交答案
                </button>
              </div>
            )}

            {step >= 3 && (
              <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-4">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-amber-900">
                  <Lightbulb className="h-4 w-4" />
                  第 3 步：卡壳点解析
                </h3>
                <p className="text-sm text-slate-700">{feedback}</p>
                <div className="mt-3 rounded-md bg-white p-3 text-sm text-slate-600">
                  <strong>定位提示：</strong> {item.locationHint}
                </div>
                <button
                  onClick={nextItem}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  下一题
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
