"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type GenerationState = "before" | "loading" | "done";

// Mock 数据
const mockAnalysis = {
  colorType: "柔秋型 · Warm Autumn",
  description: "温暖、柔和、低饱和度的色彩最能衬托您的自然肤色",
  suitableColors: ["#C9A98A", "#8B7355", "#A67C52", "#2F524F", "#B8956A"],
  neutralColors: ["#1A1A2E", "#2A2A3F", "#3A3A55", "#4A4A65", "#5A5A75"],
  avoidColors: ["#FF0066", "#00FFFF", "#FF6600", "#CC00FF", "#00FF00"],
  outfitTips: [
    "驼色针织 + 米白半裙，营造温柔层次感",
    "橄榄绿衬衫 + 深棕腰带，突出秋季氛围",
    "焦糖色外套 + 金色细饰，提升整体质感",
  ],
  makeupTips: [
    "杏桃色腮红轻扫苹果肌，打造自然好气色",
    "豆沙玫瑰唇釉，温柔不张扬",
    "暖棕眼影 + 细闪提亮，深邃又有神",
  ],
  scores: {
    harmony: 94,
    contrast: 78,
    saturation: 86,
  },
};

export default function Home() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [generationState, setGenerationState] = useState<GenerationState>("before");
  const [dragActive, setDragActive] = useState(false);

  const uploadLabel = useMemo(
    () => (fileName ? fileName : "支持 JPG, PNG, HEIC · 拖拽或点击上传"),
    [fileName],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
    setGenerationState("before");
  }

  function handleDrag(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
      setFileName(file.name);
      setGenerationState("before");
    }
  }

  function handleGenerate() {
    if (!previewUrl || generationState === "loading") return;
    setGenerationState("loading");
    // Mock API 延迟
    window.setTimeout(() => {
      setGenerationState("done");
    }, 2400);
  }

  function handleExportPDF() {
    // Mock: 导出 PDF
    alert("✨ 导出功能开发中 · 当前为演示模式");
  }

  function handleExportImage() {
    // Mock: 导出图片
    alert("✨ 保存图片功能开发中 · 当前为演示模式");
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* 背景装饰 */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <ProductNav />

        <div className="grid flex-1 gap-6 py-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          {/* 左侧控制面板 */}
          <aside className="flex flex-col gap-4">
            <HeroPanel />
            <UploadPanel
              generationState={generationState}
              onGenerate={handleGenerate}
              onUpload={handleUpload}
              previewUrl={previewUrl}
              uploadLabel={uploadLabel}
              dragActive={dragActive}
              onDrag={handleDrag}
              onDrop={handleDrop}
            />
            <AnalysisSettings />
            <QualityPanel state={generationState} hasImage={Boolean(previewUrl)} />
          </aside>

          {/* 右侧报告区域 */}
          <section className="min-h-[720px] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
            <ReportWorkspace
              state={generationState}
              previewUrl={previewUrl}
              onExportPDF={handleExportPDF}
              onExportImage={handleExportImage}
            />
          </section>
        </div>

        {/* GitHub 开源提示 */}
        <GitHubFooter />
      </section>
    </main>
  );
}

/* ========== 组件定义 ========== */

function ProductNav() {
  return (
    <header className="glass flex min-h-14 items-center justify-between gap-4 rounded-xl px-4">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-white shadow-lg">
          CA
        </div>
        <div>
          <p className="text-base font-semibold text-text-primary">ColorAI Studio</p>
          <p className="mt-0.5 text-xs text-text-muted">AI Personal Color Analysis</p>
        </div>
      </div>

      <nav className="hidden items-center gap-6 text-sm font-medium text-text-secondary md:flex">
        <a className="transition-smooth hover:text-text-primary" href="#">
          分析
        </a>
        <a className="transition-smooth hover:text-text-primary" href="#">
          色板库
        </a>
        <a className="transition-smooth hover:text-text-primary" href="#">
          案例
        </a>
      </nav>

      <div className="flex items-center gap-2">
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden h-9 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-text-secondary transition-smooth hover:border-primary/50 hover:text-text-primary sm:flex items-center gap-2"
        >
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          GitHub
        </a>
        <button
          className="h-9 rounded-lg bg-primary px-4 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition-smooth hover:bg-primary-hover"
          type="button"
        >
          升级 Pro
        </button>
      </div>
    </header>
  );
}

function HeroPanel() {
  return (
    <section className="glass rounded-xl p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-semibold text-accent">
          ✨ AI 色彩分析
        </span>
        <span className="text-xs text-text-muted">v1.0 · MVP</span>
      </div>
      <h1 className="mt-4 text-xl font-bold text-text-primary">
        发现你的专属色彩
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
        上传一张清晰自拍，AI 将分析你的肤色、发色、瞳色，
        为你推荐最适合的穿搭与妆容色彩方案。
      </p>
      <div className="mt-4 flex items-center gap-2 text-xs text-text-muted">
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-accent" />
          隐私保护
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-accent" />
          本地处理
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-accent" />
          即时生成
        </span>
      </div>
    </section>
  );
}

function UploadPanel({
  generationState,
  onGenerate,
  onUpload,
  previewUrl,
  uploadLabel,
  dragActive,
  onDrag,
  onDrop,
}: {
  generationState: GenerationState;
  onGenerate: () => void;
  onUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  previewUrl: string | null;
  uploadLabel: string;
  dragActive: boolean;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}) {
  const canGenerate = previewUrl && generationState !== "loading";

  return (
    <section className="glass rounded-xl p-5">
      <h3 className="text-sm font-semibold text-text-primary">上传自拍</h3>
      <p className="mt-1 text-xs text-text-muted">正面、光线均匀、无浓妆效果最佳</p>

      <div
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-smooth ${
          dragActive
            ? "border-primary bg-primary/10"
            : "border-border hover:border-primary/50 hover:bg-surface-elevated"
        }`}
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          id="image-upload"
          onChange={onUpload}
          disabled={generationState === "loading"}
        />
        <label htmlFor="image-upload" className="cursor-pointer text-center">
          {previewUrl ? (
            <div className="relative">
              <img
                src={previewUrl}
                alt="预览"
                className="h-32 w-32 rounded-xl object-cover ring-2 ring-border"
              />
              <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-primary text-xs text-white">
                ✓
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <svg
                className="h-10 w-10 text-text-muted"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="mt-3 text-sm font-medium text-text-secondary">
                {uploadLabel}
              </span>
              <span className="mt-1 text-xs text-text-muted">
                或拖拽图片到此处
              </span>
            </div>
          )}
        </label>
      </div>

      <button
        onClick={onGenerate}
        disabled={!canGenerate}
        className={`mt-4 w-full rounded-xl py-3 text-sm font-semibold transition-smooth ${
          canGenerate
            ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:shadow-primary/40"
            : "cursor-not-allowed bg-surface-elevated text-text-muted"
        }`}
        type="button"
      >
        {generationState === "loading" ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            AI 分析中...
          </span>
        ) : generationState === "done" ? (
          "✓ 分析完成"
        ) : (
          "开始色彩分析"
        )}
      </button>
    </section>
  );
}

function AnalysisSettings() {
  return (
    <section className="glass rounded-xl p-5">
      <h3 className="text-sm font-semibold text-text-primary">分析设置</h3>
      <div className="mt-3 space-y-3">
        <SettingRow label="分析模式" value="标准 · 推荐" />
        <SettingRow label="输出格式" value="高清报告" />
        <SettingRow label="色彩空间" value="sRGB" />
        <SettingRow label="参考标准" value="四季十二型" />
      </div>
    </section>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-surface-elevated px-3 py-2.5">
      <span className="text-sm text-text-secondary">{label}</span>
      <span className="text-sm font-medium text-text-primary">{value}</span>
    </div>
  );
}

function QualityPanel({
  state,
  hasImage,
}: {
  state: GenerationState;
  hasImage: boolean;
}) {
  const items = [
    { label: "面部清晰度", done: hasImage },
    { label: "光线均匀度", done: hasImage },
    { label: "肤色采样", done: state === "done" },
    { label: "报告生成", done: state === "done" },
  ];

  return (
    <section className="glass rounded-xl p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">分析进度</h3>
        <StateBadge state={state} hasImage={hasImage} />
      </div>
      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <TimelineItem key={item.label} title={item.label} done={item.done} />
        ))}
      </div>
    </section>
  );
}

function StateBadge({ state, hasImage }: { state: GenerationState; hasImage: boolean }) {
  const config = !hasImage
    ? { label: "等待上传", color: "text-text-muted" }
    : state === "loading"
    ? { label: "分析中", color: "text-accent" }
    : state === "done"
    ? { label: "已完成", color: "text-accent" }
    : { label: "准备就绪", color: "text-text-secondary" };

  return (
    <span
      className={`rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-semibold ${config.color}`}
    >
      {config.label}
    </span>
  );
}

function TimelineItem({ title, done }: { title: string; done: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-surface-elevated px-3 py-2.5">
      <span
        className={`size-2.5 rounded-full transition-smooth ${
          done ? "bg-accent" : "bg-border"
        }`}
      />
      <span className={`text-sm ${done ? "text-text-primary" : "text-text-muted"}`}>
        {title}
      </span>
    </div>
  );
}

function ReportWorkspace({
  state,
  previewUrl,
  onExportPDF,
  onExportImage,
}: {
  state: GenerationState;
  previewUrl: string | null;
  onExportPDF: () => void;
  onExportImage: () => void;
}) {
  if (state === "before") {
    return <EmptyReportState previewUrl={previewUrl} />;
  }

  if (state === "loading") {
    return <LoadingReportState />;
  }

  return (
    <ReportResult
      data={mockAnalysis}
      previewUrl={previewUrl}
      onExportPDF={onExportPDF}
      onExportImage={onExportImage}
    />
  );
}

function EmptyReportState({ previewUrl }: { previewUrl: string | null }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex size-20 items-center justify-center rounded-2xl bg-surface-elevated">
        <svg
          className="h-10 w-10 text-text-muted"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
          />
        </svg>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-text-primary">等待上传照片</h3>
        <p className="mt-1 text-sm text-text-muted">
          上传一张清晰的正面自拍，开始你的色彩探索之旅
        </p>
      </div>
      {previewUrl && (
        <img
          src={previewUrl}
          alt="预览"
          className="mt-4 h-24 w-24 rounded-xl object-cover ring-1 ring-border"
        />
      )}
    </div>
  );
}

function LoadingReportState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8">
      {/* 加载动画 */}
      <div className="relative">
        <div className="absolute inset-0 animate-pulse-glow rounded-full bg-primary/20 blur-xl" />
        <div className="relative grid size-16 place-items-center rounded-full bg-gradient-to-br from-primary to-accent">
          <svg
            className="h-8 w-8 animate-spin-slow text-white"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth={2}
              d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
            />
          </svg>
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-lg font-semibold text-text-primary">AI 正在分析</h3>
        <p className="mt-1 text-sm text-text-muted">
          正在识别肤色、发色、瞳色特征...
        </p>
      </div>

      {/* 进度条 */}
      <div className="w-full max-w-xs">
        <div className="h-1.5 overflow-hidden rounded-full bg-border">
          <div className="h-full animate-gradient rounded-full bg-[length:400%_100%]" />
        </div>
        <div className="mt-2 flex justify-between text-xs text-text-muted">
          <span>特征提取</span>
          <span>色彩匹配</span>
          <span>报告生成</span>
        </div>
      </div>
    </div>
  );
}

function ReportResult({
  data,
  previewUrl,
  onExportPDF,
  onExportImage,
}: {
  data: typeof mockAnalysis;
  previewUrl: string | null;
  onExportPDF: () => void;
  onExportImage: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* 报告头部 */}
      <div className="flex items-start justify-between border-b border-border p-5">
        <div className="flex items-center gap-4">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="分析对象"
              className="h-14 w-14 rounded-xl object-cover ring-2 ring-border"
            />
          )}
          <div>
            <h2 className="text-lg font-bold text-text-primary">{data.colorType}</h2>
            <p className="text-sm text-text-secondary">{data.description}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onExportPDF}
            className="rounded-lg border border-border bg-surface-elevated px-3 py-2 text-xs font-medium text-text-secondary transition-smooth hover:border-primary/50 hover:text-text-primary"
            type="button"
          >
            📄 导出 PDF
          </button>
          <button
            onClick={onExportImage}
            className="rounded-lg border border-border bg-surface-elevated px-3 py-2 text-xs font-medium text-text-secondary transition-smooth hover:border-primary/50 hover:text-text-primary"
            type="button"
          >
            🖼️ 保存图片
          </button>
        </div>
      </div>

      {/* 报告内容 - 可滚动 */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="space-y-5">
          {/* 色彩评分 */}
          <section className="rounded-xl border border-border bg-surface-elevated p-4">
            <h3 className="text-sm font-semibold text-text-primary">色彩匹配度</h3>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <ReportScore label="和谐度" value={data.scores.harmony} />
              <ReportScore label="对比度" value={data.scores.contrast} />
              <ReportScore label="饱和度" value={data.scores.saturation} />
            </div>
          </section>

          {/* 推荐色板 */}
          <ReportPalette
            title="✨ 推荐色板"
            colors={data.suitableColors}
            note="最适合你的色彩"
            variant="suitable"
          />

          {/* 中性色 */}
          <ReportPalette
            title="⚪ 中性基础色"
            colors={data.neutralColors}
            note="百搭不出错"
            variant="neutral"
          />

          {/* 避免色板 */}
          <ReportPalette
            title="⚠️ 建议避免"
            colors={data.avoidColors}
            note="可能显暗沉/突兀"
            variant="avoid"
          />

          {/* 穿搭建议 */}
          <MiniAdvice title="👗 穿搭建议" items={data.outfitTips} />

          {/* 妆容建议 */}
          <MiniAdvice title="💄 妆容建议" items={data.makeupTips} />
        </div>
      </div>
    </div>
  );
}

function ReportScore({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-3 text-center">
      <p className="text-2xl font-bold text-text-primary">{value}%</p>
      <p className="mt-0.5 text-xs text-text-muted">{label}</p>
    </div>
  );
}

function ReportPalette({
  title,
  colors,
  note,
  variant,
}: {
  title: string;
  colors: string[];
  note: string;
  variant: "suitable" | "neutral" | "avoid";
}) {
  const borderClass =
    variant === "suitable"
      ? "border-accent/30"
      : variant === "avoid"
      ? "border-red-500/30"
      : "border-border";

  return (
    <section className={`rounded-xl border ${borderClass} bg-surface-elevated p-4`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
        <span className="text-xs text-text-muted">{note}</span>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {colors.map((color, idx) => (
          <div
            key={idx}
            className="color-swatch h-10 w-full cursor-pointer ring-1 ring-black/10"
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </section>
  );
}

function MiniAdvice({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-xl border border-border bg-surface-elevated p-4">
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-sm text-text-secondary">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function GitHubFooter() {
  return (
    <footer className="mt-6 flex items-center justify-center py-4">
      <a
        href="https://github.com"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs text-text-muted transition-smooth hover:border-primary/50 hover:text-text-primary"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        <span>开源项目 · 欢迎贡献</span>
        <svg
          className="h-3 w-3 transition-smooth group-hover:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </a>
    </footer>
  );
}
