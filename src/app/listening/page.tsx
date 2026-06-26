"use client";

import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Headphones, Play, CheckCircle2, Lightbulb, RotateCcw } from "lucide-react";

const listeningItems = [
  {
    id: "l1",
    scene: "租房咨询",
    audioText: "The apartment is fully furnished and the rent includes utilities.",
    question: "What is included in the rent?",
    options: [
      "A. Furniture only",
      "B. Water and electricity",
      "C. Internet and TV",
    ],
    answer: "B",
    explanation: "utilities = water and electricity，属于同义替换。",
    paraphrasePairs: [
      { original: "fully furnished", paraphrase: "with furniture already provided" },
      { original: "utilities", paraphrase: "water and electricity" },
    ],
  },
  {
    id: "l2",
    scene: "图书馆",
    audioText: "The book you're looking for is currently out on loan.",
    question: "What does the speaker mean?",
    options: [
      "A. The book is lost.",
      "B. The book has been borrowed by someone else.",
      "C. The book is on the shelf.",
    ],
    answer: "B",
    explanation: "out on loan = borrowed by someone else。",
    paraphrasePairs: [
      { original: "out on loan", paraphrase: "borrowed by someone else" },
    ],
  },
];

export default function ListeningPage() {
  const [current, setCurrent] = useState(0);
  const [step, setStep] = useState(1);
  const [retell, setRetell] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  const item = listeningItems[current];

  const handleRetell = () => {
    if (!retell.trim()) return;
    setStep(2);
  };

  const handleAnswer = () => {
    if (!selectedOption) return;
    const isCorrect = selectedOption === item.answer;
    setFeedback(
      isCorrect
        ? `正确！${item.explanation}`
        : `答案是 ${item.answer}。${item.explanation}`
    );
    setStep(3);
  };

  const nextItem = () => {
    setCurrent((prev) => (prev + 1) % listeningItems.length);
    setStep(1);
    setRetell("");
    setSelectedOption(null);
    setFeedback("");
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">听力费曼精听</h1>
          <p className="mt-2 text-slate-600">
            听一句 → 用自己的话复述 → 识别同义替换 → 错题归因。不只练耳朵，更练理解。
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">
              <Headphones className="h-4 w-4" />
              {item.scene}
            </div>
            <div className="text-sm text-slate-500">
              题目 {current + 1} / {listeningItems.length}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-center gap-3">
                <button className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                  <Play className="h-4 w-4" />
                  播放音频（模拟）
                </button>
                <span className="text-sm text-slate-500">考试中这里会播放真实音频</span>
              </div>
              <div className="mt-4 rounded-md bg-white p-3 text-sm text-slate-600">
                {item.audioText}
              </div>
            </div>

            <div>
              <label className="mb-2 block font-medium text-slate-900">
                第 1 步：听完这句话，用你自己的话复述它的意思（中文或英文）
              </label>
              <textarea
                value={retell}
                onChange={(e) => setRetell(e.target.value)}
                placeholder="比如：这个公寓是带家具的，租金包含水电费..."
                className="min-h-[100px] w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                onClick={handleRetell}
                disabled={!retell.trim()}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                确认我理解对了
              </button>
            </div>

            {step >= 2 && (
              <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4">
                <h3 className="mb-3 font-semibold text-blue-900">第 2 步：同义替换识别</h3>
                <p className="mb-3 text-sm text-slate-700"><strong>题目：</strong> {item.question}</p>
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
                <div className="mt-4">
                  <div className="mb-2 text-sm font-medium text-slate-900">本题同义替换：</div>
                  <div className="space-y-2">
                    {item.paraphrasePairs.map((pair, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-md bg-white px-3 py-2 text-sm"
                      >
                        <span className="rounded bg-slate-100 px-2 py-1 font-medium text-slate-700">
                          {pair.original}
                        </span>
                        <span className="text-slate-400">→</span>
                        <span className="rounded bg-blue-50 px-2 py-1 font-medium text-blue-700">
                          {pair.paraphrase}
                        </span>
                      </div>
                    ))}
                  </div>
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
