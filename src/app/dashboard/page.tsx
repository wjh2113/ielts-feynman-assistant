"use client";

import AppLayout from "@/components/AppLayout";
import { weakPoints } from "@/lib/data";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Target, TrendingUp, Clock, Award } from "lucide-react";

export default function DashboardPage() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">学习进度</h1>
          <p className="mt-2 text-slate-600">
            看清自己的强项和卡壳点，把有限的时间花在最能提分的地方。
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon=<Clock className="h-5 w-5 text-blue-600" /> label="本周学习时长" value="42 分钟" />
          <StatCard icon=<Target className="h-5 w-5 text-blue-600" /> label="完成练习" value="5 次" />
          <StatCard icon=<TrendingUp className="h-5 w-5 text-blue-600" /> label="连续学习" value="3 天" />
          <StatCard icon=<Award className="h-5 w-5 text-blue-600" /> label="预估写作分数" value="6.5" />
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-semibold text-slate-900">能力雷达图</h2>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={weakPoints}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar
                    name="当前能力"
                    dataKey="score"
                    stroke="#2563eb"
                    fill="#2563eb"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-semibold text-slate-900">卡壳点分析</h2>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weakPoints} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} />
                  <Tooltip />
                  <Bar
                    dataKey="score"
                    fill="#3b82f6"
                    radius={[0, 4, 4, 0]}
                    label={{ position: "right", fill: "#475569", fontSize: 12 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">下一步推荐</h2>
          <div className="space-y-3">
            <RecommendationItem
              title="强化写作 Task Response"
              reason="你的任务回应得分最低，建议再练一道「讨论双方观点」题型。"
              action="去练习"
              href="/writing"
            />
            <RecommendationItem
              title="口语词汇升级"
              reason="最近 3 次练习中，'good' / 'nice' 出现频率过高。"
              action="去练习"
              href="/speaking"
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-2">{icon}</div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}

function RecommendationItem({
  title,
  reason,
  action,
  href,
}: {
  title: string;
  reason: string;
  action: string;
  href: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
      <div>
        <div className="font-medium text-slate-900">{title}</div>
        <div className="mt-1 text-sm text-slate-600">{reason}</div>
      </div>
      <a
        href={href}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        {action}
      </a>
    </div>
  );
}
