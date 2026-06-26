"use client";

import { useState, useCallback, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import {
  KnowledgeCategory,
  UploadedFile,
  KnowledgeItem,
  categoryLabels,
  categoryColors,
  loadKnowledgeBase,
  saveKnowledgeBase,
  generateId,
} from "@/lib/knowledge-base";
import { parsePDFViaAPI, createFileRecord } from "@/lib/client-pdf";
import {
  Upload,
  FileText,
  Trash2,
  Database,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  RotateCcw,
  X,
  Terminal,
} from "lucide-react";

const categories: { id: KnowledgeCategory; name: string; description: string }[] = [
  { id: "speaking", name: "口语", description: "PART 1/2/3 题库、串题素材、范文" },
  { id: "writing", name: "写作", description: "Task 1/2 真题、范文、观点库" },
  { id: "listening", name: "听力", description: "真题原文、同义替换、场景词汇" },
  { id: "reading", name: "阅读", description: "真题文章、题目、长难句解析" },
];

export default function KnowledgePage() {
  const [state, setState] = useState(loadKnowledgeBase);
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategory>("speaking");
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<"upload" | "items" | "files">("upload");
  const [search, setSearch] = useState("");
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [logFileId, setLogFileId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setState(loadKnowledgeBase());
  }, []);

  const addLog = (file: UploadedFile, level: "info" | "warn" | "error", message: string) => {
    file.logs.push({ time: new Date().toISOString(), level, message });
  };

  const parseFile = async (file: File, fileRecord: UploadedFile) => {
    const current = loadKnowledgeBase();
    current.files.unshift(fileRecord);
    saveKnowledgeBase(current);
    refresh();

    try {
      addLog(fileRecord, "info", "开始解析 PDF...");
      const { text, pages, items } = await parsePDFViaAPI(file, selectedCategory);
      addLog(fileRecord, "info", `提取文本 ${text.length} 字符，共 ${pages} 页`);
      addLog(fileRecord, "info", `生成 ${items.length} 条知识片段`);

      fileRecord.status = "completed";
      fileRecord.extractedText = text;
      fileRecord.items = items;

      const updated = loadKnowledgeBase();
      const idx = updated.files.findIndex((f) => f.id === fileRecord.id);
      if (idx >= 0) updated.files[idx] = fileRecord;
      updated.items.unshift(...items);
      saveKnowledgeBase(updated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "解析失败";
      addLog(fileRecord, "error", msg);
      fileRecord.status = "failed";
      fileRecord.error = msg;
      const updated = loadKnowledgeBase();
      const idx = updated.files.findIndex((f) => f.id === fileRecord.id);
      if (idx >= 0) updated.files[idx] = fileRecord;
      saveKnowledgeBase(updated);
    }

    refresh();
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const pdfFiles = Array.from(fileList).filter(
      (f) => f.type === "application/pdf" || f.name.endsWith(".pdf")
    );
    if (pdfFiles.length === 0) {
      alert("请上传 PDF 文件");
      return;
    }

    for (const file of pdfFiles) {
      const fileRecord = createFileRecord(file, selectedCategory);
      await parseFile(file, fileRecord);
    }
  };

  const reparseFile = async (fileRecord: UploadedFile) => {
    fileRecord.status = "processing";
    fileRecord.logs = [{ time: new Date().toISOString(), level: "info", message: "重新解析" }];
    fileRecord.error = undefined;
    const blob = new Blob([fileRecord.extractedText || ""], { type: "application/pdf" });
    const file = new File([blob], fileRecord.name);
    await parseFile(file, fileRecord);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [selectedCategory]
  );

  const deleteFile = (fileId: string) => {
    if (!confirm("确定删除该文件及其提取的题库吗？")) return;
    const current = loadKnowledgeBase();
    const file = current.files.find((f) => f.id === fileId);
    if (file?.items) {
      const itemIds = new Set(file.items.map((i) => i.id));
      current.items = current.items.filter((i) => !itemIds.has(i.id));
    }
    current.files = current.files.filter((f) => f.id !== fileId);
    saveKnowledgeBase(current);
    refresh();
  };

  const deleteItem = (itemId: string) => {
    const current = loadKnowledgeBase();
    current.items = current.items.filter((i) => i.id !== itemId);
    saveKnowledgeBase(current);
    refresh();
  };

  const deleteSelectedItems = () => {
    if (!confirm(`确定删除选中的 ${selectedItems.size} 条内容吗？`)) return;
    const current = loadKnowledgeBase();
    current.items = current.items.filter((i) => !selectedItems.has(i.id));
    saveKnowledgeBase(current);
    setSelectedItems(new Set());
    refresh();
  };

  const toggleItem = (id: string) => {
    const next = new Set(selectedItems);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedItems(next);
  };

  const filteredItems = useMemo(() => {
    return state.items
      .filter((i) => i.category === selectedCategory)
      .filter(
        (i) =>
          search.trim() === "" ||
          i.title.toLowerCase().includes(search.toLowerCase()) ||
          i.content.toLowerCase().includes(search.toLowerCase()) ||
          i.source.toLowerCase().includes(search.toLowerCase())
      );
  }, [state.items, selectedCategory, search]);

  const stats = useMemo(() => {
    const byCategory = {
      speaking: state.items.filter((i) => i.category === "speaking").length,
      writing: state.items.filter((i) => i.category === "writing").length,
      listening: state.items.filter((i) => i.category === "listening").length,
      reading: state.items.filter((i) => i.category === "reading").length,
    };
    return { byCategory, totalFiles: state.files.length, totalItems: state.items.length };
  }, [state]);

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">知识库管理后台</h1>
          <p className="mt-2 text-slate-600">
            上传 PDF 题库，自动解析、分类、生成向量化素材。支持搜索、批量操作和解析日志。
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <div key={c.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="text-sm text-slate-500">{c.name}题库</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">{stats.byCategory[c.id]}</div>
              <div className="text-xs text-slate-400">条片段</div>
            </div>
          ))}
        </div>

        <div className="mb-6 flex gap-2 border-b">
          {[
            { id: "upload", label: "上传题库", icon: <Upload className="h-4 w-4" /> },
            { id: "items", label: "题库内容", icon: <Database className="h-4 w-4" /> },
            { id: "files", label: "上传记录", icon: <FileText className="h-4 w-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "upload" && (
          <div className="space-y-6">
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">选择科目</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`rounded-lg border p-4 text-left transition ${
                      selectedCategory === c.id
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-200"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="font-medium text-slate-900">{c.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{c.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-12 text-center transition ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-300 bg-white hover:border-slate-400"
              }`}
            >
              <Upload className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-4 text-lg font-medium text-slate-900">拖拽 PDF 文件到这里</h3>
              <p className="mt-2 text-sm text-slate-500">或点击选择文件，支持批量上传</p>
              <input
                type="file"
                accept=".pdf"
                multiple
                onChange={(e) => handleFiles(e.target.files)}
                className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
              />
              <p className="mt-4 text-xs text-slate-400">
                当前为前端模拟解析，实际部署后调用后端 PDF 解析服务
              </p>
            </div>
          </div>
        )}

        {activeTab === "items" && (
          <div className="rounded-xl border bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
              <div className="flex items-center gap-3">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as KnowledgeCategory)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜索标题、内容、来源..."
                    className="rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
              {selectedItems.size > 0 && (
                <button
                  onClick={deleteSelectedItems}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" />
                  删除选中 ({selectedItems.size})
                </button>
              )}
            </div>
            <div className="max-h-[600px] overflow-y-auto">
              {filteredItems.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  暂无{categories.find((c) => c.id === selectedCategory)?.name}题库内容，请先上传 PDF
                </div>
              ) : (
                <div className="divide-y">
                  {filteredItems.map((item) => (
                    <KnowledgeItemRow
                      key={item.id}
                      item={item}
                      selected={selectedItems.has(item.id)}
                      onToggle={() => toggleItem(item.id)}
                      onDelete={() => deleteItem(item.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "files" && (
          <div className="rounded-xl border bg-white shadow-sm">
            <div className="max-h-[600px] overflow-y-auto">
              {state.files.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">暂无上传记录</div>
              ) : (
                <div className="divide-y">
                  {state.files.map((file) => (
                    <FileRow
                      key={file.id}
                      file={file}
                      onDelete={() => deleteFile(file.id)}
                      onReparse={() => reparseFile(file)}
                      onShowLog={() => setLogFileId(file.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {logFileId && (
        <LogModal file={state.files.find((f) => f.id === logFileId)} onClose={() => setLogFileId(null)} />
      )}
    </AppLayout>
  );
}

function KnowledgeItemRow({
  item,
  selected,
  onToggle,
  onDelete,
}: {
  item: KnowledgeItem;
  selected: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="p-4 hover:bg-slate-50">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${categoryColors[item.category]}`}>
              {categoryLabels[item.category]}
            </span>
            <span className="text-xs text-slate-400">{item.source}</span>
          </div>
          <div className="mt-1 font-medium text-slate-900">{item.title}</div>
          <div className={`mt-1 text-sm text-slate-600 ${expanded ? "" : "line-clamp-2"}`}>
            {item.content}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setExpanded(!expanded)} className="text-sm text-blue-600 hover:text-blue-700">
            {expanded ? "收起" : "展开"}
          </button>
          <button onClick={onDelete} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function FileRow({
  file,
  onDelete,
  onReparse,
  onShowLog,
}: {
  file: UploadedFile;
  onDelete: () => void;
  onReparse: () => void;
  onShowLog: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 hover:bg-slate-50">
      <div className="flex items-center gap-3">
        {file.status === "processing" && <Loader2 className="h-5 w-5 animate-spin text-blue-600" />}
        {file.status === "completed" && <CheckCircle2 className="h-5 w-5 text-green-600" />}
        {file.status === "failed" && <AlertCircle className="h-5 w-5 text-red-600" />}
        <div>
          <div className="font-medium text-slate-900">{file.name}</div>
          <div className="text-xs text-slate-500">
            {(file.size / 1024).toFixed(1)} KB · {file.items?.length || 0} 条片段 ·{" "}
            {new Date(file.uploadedAt).toLocaleString()}
          </div>
          {file.error && <div className="text-xs text-red-600">{file.error}</div>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onShowLog}
          className="rounded p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          title="查看解析日志"
        >
          <Terminal className="h-4 w-4" />
        </button>
        <button
          onClick={onReparse}
          disabled={file.status === "processing"}
          className="rounded p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          title="重新解析"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button onClick={onDelete} className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function LogModal({ file, onClose }: { file?: UploadedFile; onClose: () => void }) {
  if (!file) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="font-semibold text-slate-900">解析日志：{file.name}</h3>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[400px] overflow-y-auto p-4">
          {file.logs.length === 0 ? (
            <div className="text-sm text-slate-500">暂无日志</div>
          ) : (
            <div className="space-y-2 font-mono text-xs">
              {file.logs.map((log, idx) => (
                <div key={idx} className="flex gap-3">
                  <span className="text-slate-400">{new Date(log.time).toLocaleTimeString()}</span>
                  <span
                    className={`font-bold ${
                      log.level === "error" ? "text-red-600" : log.level === "warn" ? "text-amber-600" : "text-blue-600"
                    }`}
                  >
                    {log.level.toUpperCase()}
                  </span>
                  <span className="text-slate-700">{log.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
