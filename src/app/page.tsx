"use client";

import AppLayout from "@/components/AppLayout";
import Link from "next/link";
import { Mic, PenTool, BarChart3, ArrowRight, Clock, Target, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <AppLayout>
      <section className="bg-gradient-to-b from-blue-50 to-white py-16">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            用费曼学习法，高效备考雅思
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            专为在职成年人设计。每天 15 分钟，学 → 讲 → 发现卡壳 → 补强 → 再输出。
            不堆砌题库，只帮你真正学会。
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/speaking"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
            >
              <Mic className="h-5 w-5" />
              开始口语练习
            </Link>
            <Link
              href="/writing"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-slate-700 hover:bg-slate-50"
            >
              <PenTool className="h-5 w-5" />
              开始写作练习
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-2xl font-bold text-slate-900">为什么适合在职成年人？</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <FeatureCard
              icon=<Clock className="h-6 w-6 text-blue-600" />
              title="碎片时间也能练"
              description="每个练习 10-15 分钟，通勤、午休、睡前都能完成一个完整闭环。"
            />
            <FeatureCard
              icon=<Target className="h-6 w-6 text-blue-600" />
              title="只练最弱的点"
              description="AI 自动定位你的卡壳点，下次优先推送最需要补的内容。"
            />
            <FeatureCard
              icon=<Sparkles className="h-6 w-6 text-blue-600" />
              title="真正的费曼闭环"
              description="不只是做题，而是逼你讲出来、写出来，再帮你改到更好。"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-2xl font-bold text-slate-900">今天可以练什么？</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <PracticeCard
              href="/speaking"
              icon=<Mic className="h-8 w-8 text-blue-600" />
              title="口语 PART 2 串题"
              description="用一个真实故事，串起多个话题。AI 帮你改写成高分版本并点评发音与表达。"
            />
            <PracticeCard
              href="/writing"
              icon=<PenTool className="h-8 w-8 text-blue-600" />
              title="写作 Task 2 费曼闭环"
              description="先口述思路，AI 追问漏洞，再写全文，获得四项评分与改写版本。"
            />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-slate-700 hover:bg-slate-50"
          >
            <BarChart3 className="h-5 w-5" />
            查看学习进度
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </AppLayout>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-slate-600">{description}</p>
    </div>
  );
}

function PracticeCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-xl border bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
    >
      <div className="shrink-0 rounded-lg bg-blue-50 p-3">{icon}</div>
      <div>
        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600">{title}</h3>
        <p className="mt-2 text-slate-600">{description}</p>
      </div>
    </Link>
  );
}
