"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type GenerationState = "before" | "loading" | "done";
type ReportRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9" | "2:3";

// Mock 结果图配置（5 张男性预置图，放入 public/mock-results/）
const mockResults: Record<ReportRatio, { main: string; makeup: string; hairstyle: string; color: string; outfit: string }> = {
  "1:1": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "3:4": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "4:3": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "9:16": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "16:9": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "2:3": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
};

// AI 分析步骤文案（7 步形象分析流程）
const analysisSteps = ["正在识别面部风格", "正在分析五官比例", "正在判断肤色冷暖", "正在匹配发型建议", "正在生成妆容建议", "正在匹配穿搭风格", "正在整理完整形象报告"];

// Mock 分析结果数据
const mockAnalysis = {
  colorType: "韩系型男 · Korean Style",
  description: "干净利落、低饱和冷调色彩最能凸显您的清爽气质",
  suitableColors: ["#2C3E50", "#34495E", "#5D6D7E", "#7F8C8D", "#95A5A6"],
  neutralColors: ["#1A1A2E", "#2A2A3F", "#3A3A55", "#4A4A65", "#5A5A75"],
  avoidColors: ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#C9B1FF"],
  outfitTips: ["深灰西装 + 白衬衫 + 简约皮带", "海军蓝针织 + 卡其裤 + 小白鞋", "黑色高领 + 牛仔外套 + 工装裤"],
  makeupTips: ["清爽眉形 + 自然修容", "哑光底妆 + 轻微遮瑕", "无色润唇膏 + 定型发蜡"],
  scores: { harmony: 92, contrast: 85, saturation: 78 },
};

const analysisTypes = ["形象", "妆容", "发型", "色彩", "穿搭"] as const;
const ratios: ReportRatio[] = ["1:1", "3:4", "4:3", "9:16", "16:9", "2:3"];

export default function Home() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [generationState, setGenerationState] = useState<GenerationState>("before");
  const [dragActive, setDragActive] = useState(false);
  const [selectedRatio, setSelectedRatio] = useState<ReportRatio>("3:4");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const uploadLabel = useMemo(() => fileName ? fileName : "支持 JPG, PNG, HEIC · 拖拽或点击上传", [fileName]);
  useEffect(() => { return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }; }, [previewUrl]);

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
    setGenerationState("before");
    setResultUrl(null);
  }

  function handleDrag(e: React.DragEvent) { e.preventDefault(); e.stopPropagation(); if (e.type === "dragenter" || e.type === "dragover") setDragActive(true); else if (e.type === "dragleave") setDragActive(false); }
  function handleDrop(e: React.DragEvent) { e.preventDefault(); e.stopPropagation(); setDragActive(false); const file = e.dataTransfer.files?.[0]; if (file && file.type.startsWith("image/")) { if (previewUrl) URL.revokeObjectURL(previewUrl); setPreviewUrl(URL.createObjectURL(file)); setFileName(file.name); setGenerationState("before"); setResultUrl(null); } }

  function handleGenerate() {
    if (!previewUrl || generationState === "loading") return;
    setGenerationState("loading");
    setCurrentStep(0);
    
    // Mock: 无论上传什么图，都返回男性预置结果（主图）
    const imageUrl = mockResults[selectedRatio].main;
    
    // 逐步展示 7 个分析步骤（每步约 500ms，共约 4 秒）
    const stepDelay = 500;
    analysisSteps.forEach((_, idx) => { window.setTimeout(() => setCurrentStep(idx + 1), stepDelay * (idx + 1)); });
    
    // 全部完成后显示结果
    window.setTimeout(() => { setResultUrl(imageUrl); setGenerationState("done"); }, stepDelay * analysisSteps.length + 500);
  }

  function handleExportPDF() { alert("📄 正在生成形象报告 PDF...\n\n✨ 当前为演示模式，实际将导出含 5 类分析的精美报告"); }
  function handleExportImage() { alert("🖼️ 正在保存图片...\n\n✨ 当前为演示模式，实际将导出高清 PNG 报告图"); }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      </div>
      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <ProductNav />
        <div className="grid flex-1 gap-6 py-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-4">
            <HeroPanel />
            <UploadPanel generationState={generationState} onGenerate={handleGenerate} onUpload={handleUpload} previewUrl={previewUrl} uploadLabel={uploadLabel} dragActive={dragActive} onDrag={handleDrag} onDrop={handleDrop} />
            <RatioSelector selectedRatio={selectedRatio} onChange={setSelectedRatio} disabled={generationState !== "before"} />
            <AnalysisSettings />
            <QualityPanel state={generationState} hasImage={Boolean(previewUrl)} currentStep={currentStep} />
          </aside>
          <section className="min-h-[720px] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
            <ReportWorkspace state={generationState} previewUrl={previewUrl} resultUrl={resultUrl} currentStep={currentStep} onExportPDF={handleExportPDF} onExportImage={handleExportImage} />
          </section>
        </div>
        <GitHubFooter />
      </section>
    </main>
  );
}

function ProductNav() { return (
  <header className="glass flex min-h-14 items-center justify-between gap-4 rounded-xl px-4">
    <div className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-white shadow-lg">AI</div>
      <div><p className="text-base font-semibold text-text-primary">ImageAI Studio</p><p className="mt-0.5 text-xs text-text-muted">Personal Image Analysis</p></div>
    </div>
    <nav className="hidden items-center gap-6 text-sm font-medium text-text-secondary md:flex">
      <a className="transition-smooth hover:text-text-primary" href="#">分析</a>
      <a className="transition-smooth hover:text-text-primary" href="#">案例库</a>
      <a className="transition-smooth hover:text-text-primary" href="#">风格指南</a>
    </nav>
    <div className="flex items-center gap-2">
      <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hidden h-9 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-text-secondary transition-smooth hover:border-primary/50 hover:text-text-primary sm:flex items-center gap-2">
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>GitHub
      </a>
      <button className="h-9 rounded-lg bg-primary px-4 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition-smooth hover:bg-primary-hover" type="button">升级 Pro</button>
    </div>
  </header>
); }

function HeroPanel() { return (
  <section className="glass rounded-xl p-5">
    <div className="flex items-center justify-between"><span className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-semibold text-accent">✨ AI 形象分析</span><span className="text-xs text-text-muted">v1.0 · MVP</span></div>
    <h1 className="mt-4 text-xl font-bold text-text-primary">生成你的专属形象报告</h1>
    <p className="mt-2 text-sm leading-relaxed text-text-secondary">上传一张清晰自拍，AI 将分析你的面部特征、肤色、发型与穿搭风格，为你推荐最适合的形象提升方案。</p>
    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-text-muted">
      <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-accent" /> 形象分析</span>
      <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-accent" /> 妆容建议</span>
      <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-accent" /> 发型匹配</span>
      <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-accent" /> 色彩推荐</span>
      <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-accent" /> 穿搭风格</span>
    </div>
  </section>
); }

function UploadPanel({ generationState, onGenerate, onUpload, previewUrl, uploadLabel, dragActive, onDrag, onDrop }: { generationState: GenerationState; onGenerate: () => void; onUpload: (e: ChangeEvent<HTMLInputElement>) => void; previewUrl: string | null; uploadLabel: string; dragActive: boolean; onDrag: (e: React.DragEvent) => void; onDrop: (e: React.DragEvent) => void; }) {
  const canGenerate = previewUrl && generationState !== "loading";
  return (
    <section className="glass rounded-xl p-5">
      <h3 className="text-sm font-semibold text-text-primary">上传自拍</h3>
      <p className="mt-1 text-xs text-text-muted">正面、光线均匀、无浓妆效果最佳</p>
      <div className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-smooth ${dragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-surface-elevated"}`} onDragEnter={onDrag} onDragLeave={onDrag} onDragOver={onDrag} onDrop={onDrop}>
        <input type="file" accept="image/*" className="hidden" id="image-upload" onChange={onUpload} disabled={generationState === "loading"} />
        <label htmlFor="image-upload" className="cursor-pointer text-center">
          {previewUrl ? (<div className="relative"><img src={previewUrl} alt="预览" className="h-32 w-32 rounded-xl object-cover ring-2 ring-border" /><span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-primary text-xs text-white">✓</span></div>) : (
            <div className="flex flex-col items-center">
              <svg className="h-10 w-10 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span className="mt-3 text-sm font-medium text-text-secondary">{uploadLabel}</span>
              <span className="mt-1 text-xs text-text-muted">或拖拽图片到此处</span>
            </div>
          )}
        </label>
      </div>
      <button onClick={onGenerate} disabled={!canGenerate} className={`mt-4 w-full rounded-xl py-3 text-sm font-semibold transition-smooth ${canGenerate ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:shadow-primary/40" : "cursor-not-allowed bg-surface-elevated text-text-muted"}`} type="button">
        {generationState === "loading" ? <span className="flex items-center justify-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> AI 分析中...</span> : generationState === "done" ? "✓ 分析完成" : "开始形象分析"}
      </button>
    </section>
  );
}

function RatioSelector({ selectedRatio, onChange, disabled }: { selectedRatio: ReportRatio; onChange: (r: ReportRatio) => void; disabled: boolean }) { return (
  <section className="glass rounded-xl p-5">
    <h3 className="text-sm font-semibold text-text-primary">报告比例</h3>
    <p className="mt-1 text-xs text-text-muted">选择输出图片的宽高比</p>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {ratios.map((ratio) => (<button key={ratio} onClick={() => onChange(ratio)} disabled={disabled} className={`rounded-lg border px-2 py-2 text-xs font-medium transition-smooth ${selectedRatio === ratio ? "border-primary bg-primary/10 text-text-primary" : "border-border bg-surface-elevated text-text-secondary hover:border-primary/50"} ${disabled ? "cursor-not-allowed opacity-50" : ""}`} type="button">{ratio}</button>))}
    </div>
  </section>
); }

function AnalysisSettings() { return (
  <section className="glass rounded-xl p-5">
    <h3 className="text-sm font-semibold text-text-primary">分析设置</h3>
    <div className="mt-3 space-y-3">
      <SettingRow label="分析维度" value="5 类全维度" />
      <SettingRow label="输出格式" value="高清报告图" />
      <SettingRow label="参考标准" value="亚洲人像美学" />
      <SettingRow label="隐私保护" value="本地处理 · 不上传" />
    </div>
  </section>
); }

function SettingRow({ label, value }: { label: string; value: string }) { return (<div className="flex items-center justify-between rounded-lg bg-surface-elevated px-3 py-2.5"><span className="text-sm text-text-secondary">{label}</span><span className="text-sm font-medium text-text-primary">{value}</span></div>); }

function QualityPanel({ state, hasImage, currentStep }: { state: GenerationState; hasImage: boolean; currentStep: number }) {
  const items = [{ label: "图片质量检测", done: hasImage }, ...analysisSteps.map((s, i) => ({ label: s, done: currentStep > i }))];
  return (
    <section className="glass rounded-xl p-5">
      <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-text-primary">分析进度</h3><StateBadge state={state} hasImage={hasImage} /></div>
      <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">{items.map((item, idx) => <TimelineItem key={idx} title={item.label} done={item.done} isStep={idx > 0} />)}</div>
    </section>
  );
}

function StateBadge({ state, hasImage }: { state: GenerationState; hasImage: boolean }) {
  const config = !hasImage ? { label: "等待上传", color: "text-text-muted" } : state === "loading" ? { label: "分析中", color: "text-accent" } : state === "done" ? { label: "已完成", color: "text-accent" } : { label: "准备就绪", color: "text-text-secondary" };
  return <span className={`rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-semibold ${config.color}`}>{config.label}</span>;
}

function TimelineItem({ title, done, isStep }: { title: string; done: boolean; isStep?: boolean }) { return (
  <div className="flex items-center gap-3 rounded-lg bg-surface-elevated px-3 py-2">
    <span className={`size-2.5 rounded-full transition-smooth ${done ? "bg-accent" : isStep ? "bg-border" : "bg-primary"}`} />
    <span className={`text-xs ${done ? "text-text-primary" : isStep ? "text-text-muted" : "text-text-primary font-medium"}`}>{title}</span>
  </div>
); }

function ReportWorkspace({ state, previewUrl, resultUrl, currentStep, onExportPDF, onExportImage }: { state: GenerationState; previewUrl: string | null; resultUrl: string | null; currentStep: number; onExportPDF: () => void; onExportImage: () => void; }) {
  if (state === "before") return <EmptyReportState previewUrl={previewUrl} />;
  if (state === "loading") return <LoadingReportState currentStep={currentStep} />;
  return <ReportResult resultUrl={resultUrl} previewUrl={previewUrl} onExportPDF={onExportPDF} onExportImage={onExportImage} />;
}

function EmptyReportState({ previewUrl }: { previewUrl: string | null }) { return (
  <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
    <div className="flex size-20 items-center justify-center rounded-2xl bg-surface-elevated">
      <svg className="h-10 w-10 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
    </div>
    <div><h3 className="text-lg font-semibold text-text-primary">等待上传照片</h3><p className="mt-1 text-sm text-text-muted">上传一张清晰的正面自拍，开始你的形象探索之旅</p></div>
    {previewUrl && <img src={previewUrl} alt="预览" className="mt-4 h-24 w-24 rounded-xl object-cover ring-1 ring-border" />}
  </div>
); }

function LoadingReportState({ currentStep }: { currentStep: number }) {
  const progress = Math.min((currentStep / analysisSteps.length) * 100, 100);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 p-6">
      <div className="relative"><div className="absolute inset-0 animate-pulse-glow rounded-full bg-primary/20 blur-xl" /><div className="relative grid size-14 place-items-center rounded-full bg-gradient-to-br from-primary to-accent"><svg className="h-7 w-7 animate-spin-slow text-white" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeWidth={2.5} d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg></div></div>
      <div className="w-full max-w-xs"><div className="h-2 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-300" style={{ width: `${progress}%` }} /></div><p className="mt-2 text-center text-xs text-text-muted">分析进度 {Math.round(progress)}%</p></div>
      <div className="w-full max-w-xs space-y-1.5">{analysisSteps.map((step, idx) => { const isDone = currentStep > idx; const isCurrent = currentStep === idx + 1; return (<div key={idx} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition-smooth ${isCurrent ? "bg-primary/10" : ""}`}><span className={`flex size-4 items-center justify-center rounded-full text-[10px] ${isDone ? "bg-accent text-white" : isCurrent ? "bg-primary text-white animate-pulse" : "bg-border text-text-muted"}`}>{isDone ? "✓" : idx + 1}</span><span className={`text-[11px] ${isDone ? "text-text-primary" : isCurrent ? "text-text-primary font-medium" : "text-text-muted"}`}>{step}</span></div>); })}</div>
    </div>
  );
}

function ReportResult({ resultUrl, previewUrl, onExportPDF, onExportImage }: { resultUrl: string | null; previewUrl: string | null; onExportPDF: () => void; onExportImage: () => void; }) {
  const [imgError, setImgError] = useState(false);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between border-b border-border p-5">
        <div className="flex items-center gap-4">{previewUrl && <img src={previewUrl} alt="分析对象" className="h-14 w-14 rounded-xl object-cover ring-2 ring-border" />}
          <div><h2 className="text-lg font-bold text-text-primary">形象分析报告</h2><p className="text-sm text-text-secondary">5 类维度 · 个性化推荐</p></div>
        </div>
        <div className="flex gap-2">
          <button onClick={onExportPDF} className="rounded-lg border border-border bg-surface-elevated px-3 py-2 text-xs font-medium text-text-secondary transition-smooth hover:border-primary/50 hover:text-text-primary" type="button">📄 导出 PDF</button>
          <button onClick={onExportImage} className="rounded-lg border border-border bg-surface-elevated px-3 py-2 text-xs font-medium text-text-secondary transition-smooth hover:border-primary/50 hover:text-text-primary" type="button">🖼️ 保存图片</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-surface-elevated p-4">
            <h3 className="text-sm font-semibold text-text-primary">分析结果预览</h3>
            <div className="mt-3 aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface">
              {resultUrl && !imgError ? (<img src={resultUrl} alt="形象报告" className="h-full w-full object-cover" onError={() => setImgError(true)} />) : (<div className="flex h-full items-center justify-center text-sm text-text-muted">{imgError ? "🖼️ 图片加载失败 · 请检查 public/mock-results/" : "⏳ 等待生成报告图..."}</div>)}
            </div>
            <p className="mt-2 text-xs text-text-muted">提示：请将 5 张预置图放入 public/mock-results/ 目录</p>
          </section>
          <section className="rounded-xl border border-border bg-surface-elevated p-4">
            <h3 className="text-sm font-semibold text-text-primary">分析维度</h3>
            <div className="mt-3 flex flex-wrap gap-2">{analysisTypes.map((type) => (<span key={type} className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary">{type}分析</span>))}</div>
          </section>
          <ReportScore label="整体匹配度" value={mockAnalysis.scores.harmony} />
          <ReportPalette title="✨ 推荐色板" colors={mockAnalysis.suitableColors} note="最适合你的色彩" variant="suitable" />
          <MiniAdvice title="💄 妆容建议" items={mockAnalysis.makeupTips} />
          <MiniAdvice title="👗 穿搭建议" items={mockAnalysis.outfitTips} />
        </div>
      </div>
    </div>
  );
}

function ReportScore({ label, value }: { label: string; value: number }) { return (
  <section className="rounded-xl border border-border bg-surface-elevated p-4">
    <h3 className="text-sm font-semibold text-text-primary">评分参考</h3>
    <div className="mt-3 grid grid-cols-3 gap-3">
      <div className="rounded-lg bg-surface px-3 py-3 text-center"><p className="text-2xl font-bold text-text-primary">{value}%</p><p className="mt-0.5 text-xs text-text-muted">{label}</p></div>
      <div className="rounded-lg bg-surface px-3 py-3 text-center"><p className="text-2xl font-bold text-text-primary">{mockAnalysis.scores.contrast}%</p><p className="mt-0.5 text-xs text-text-muted">对比度</p></div>
      <div className="rounded-lg bg-surface px-3 py-3 text-center"><p className="text-2xl font-bold text-text-primary">{mockAnalysis.scores.saturation}%</p><p className="mt-0.5 text-xs text-text-muted">饱和度</p></div>
    </div>
  </section>
); }

function ReportPalette({ title, colors, note, variant }: { title: string; colors: string[]; note: string; variant: "suitable" | "neutral" | "avoid" }) {
  const borderClass = variant === "suitable" ? "border-accent/30" : variant === "avoid" ? "border-red-500/30" : "border-border";
  return (<section className={`rounded-xl border ${borderClass} bg-surface-elevated p-4`}><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-text-primary">{title}</h3><span className="text-xs text-text-muted">{note}</span></div><div className="mt-3 grid grid-cols-5 gap-2">{colors.map((color, idx) => <div key={idx} className="color-swatch h-10 w-full cursor-pointer ring-1 ring-black/10" style={{ backgroundColor: color }} title={color} />)}</div></section>);
}

function MiniAdvice({ title, items }: { title: string; items: string[] }) { return (
  <section className="rounded-xl border border-border bg-surface-elevated p-4">
    <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
    <ul className="mt-3 space-y-2.5">{items.map((item, idx) => <li key={idx} className="flex items-start gap-2.5 text-sm text-text-secondary"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" /><span>{item}</span></li>)}</ul>
  </section>
); }

function GitHubFooter() { return (
  <footer className="mt-6 flex items-center justify-center py-4">
    <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs text-text-muted transition-smooth hover:border-primary/50 hover:text-text-primary">
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>AI 形象分析开源项目 · 欢迎贡献</span>
      <svg className="h-3 w-3 transition-smooth group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
    </a>
  </footer>
); }
