"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Mic, PenTool, BarChart3, Home, Headphones, BookText, Database, Settings } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-blue-600">
            <BookOpen className="h-5 w-5" />
            <span>雅思费曼助手</span>
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink href="/" icon=<Home className="h-4 w-4" />>首页</NavLink>
            <NavLink href="/speaking" icon=<Mic className="h-4 w-4" />>口语</NavLink>
            <NavLink href="/writing" icon=<PenTool className="h-4 w-4" />>写作</NavLink>
            <NavLink href="/listening" icon=<Headphones className="h-4 w-4" />>听力</NavLink>
            <NavLink href="/reading" icon=<BookText className="h-4 w-4" />>阅读</NavLink>
            <NavLink href="/knowledge" icon=<Database className="h-4 w-4" />>知识库</NavLink>
            <NavLink href="/dashboard" icon=<BarChart3 className="h-4 w-4" />>进度</NavLink>
            <NavLink href="/settings" icon=<Settings className="h-4 w-4" />>设置</NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-white py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-sm text-slate-500">
          © 2026 雅思费曼学习助手 · 专为在职成年人设计
        </div>
      </footer>
    </div>
  );
}

function NavLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      {icon}
      {children}
    </Link>
  );
}
