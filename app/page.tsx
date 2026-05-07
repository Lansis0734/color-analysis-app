"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type GenerationState = "before" | "loading" | "done";
type ReportRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9" | "2:3";

// 比例容器映射 - 真正控制展示框比例
const ratioFrameClassMap: Record<ReportRatio, string> = {
  "1:1": "aspect-square", "3:4": "aspect-[3/4]", "4:3": "aspect-[4/3]",
  "9:16": "aspect-[9/16]", "16:9": "aspect-[16/9]", "2:3": "aspect-[2/3]",
};

const mockResults: Record<ReportRatio, { main: string; makeup: string; hairstyle: string; color: string; outfit: string }> = {
  "1:1": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "3:4": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "4:3": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "9:16": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "16:9": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
  "2:3": { main: "/mock-results/male-main-3x4.png", makeup: "/mock-results/male-makeup-3x4.png", hairstyle: "/mock-results/male-hairstyle-3x4.png", color: "/mock-results/male-color-3x4.png", outfit: "/mock-results/male-outfit-3x4.png" },
};

const analysisSteps = ["正在识别面部风格", "正在分析五官比例", "正在判断肤色冷暖", "正在匹配发型建议", "正在生成妆容建议", "正在匹配穿搭风格", "正在整理完整形象报告"];
const analysisTypes = ["形象", "妆容", "发型", "色彩", "穿搭"] as const;
const ratios: ReportRatio[] = ["1:1", "3:4", "4:3", "9:16", "16:9", "2:3"];

const mockAnalysis = {
  colorType: "韩系型男 · Korean Style",
  description: "干净利落、低饱和冷调色彩最能凸显您的清爽气质",
  suitableColors: ["#B8A9C9", "#9FB3C8", "#A8C5B9", "#C9B8D4", "#B5C9D9"],
  outfitTips: ["浅灰针织 + 米白衬衫", "雾霾蓝西装 + 燕麦裤", "柔紫 Polo + 浅卡其短裤"],
  makeupTips: ["自然眉形 + 轻微修容", "清透底妆 + 局部提亮", "裸色润唇 + 定型发泥"],
  scores: { harmony: 92, contrast: 85, saturation: 78 },
};

// 柔性浮雕主题 - 浅层级嵌套 + 柔和阴影
const theme = {
  bg: "bg-[#F2F1ED]",
  surface: "bg-[#F7F6F2]",
  surfaceSoft: "bg-[#ECEAE4]",
  surfaceEmboss: "bg-gradient-to-b from-[#F9F8F5] via-[#F4F3EF] to-[#F0EFEB]",
  textPrimary: "text-[#22211F]",
  textSecondary: "text-[#7A766E]",
  textMuted: "text-[#A8A49C]",
  border: "border-[#C8C4BC]/20",
  borderSoft: "border-[#D8D4CC]/10",
  primary: "from-[#8A7BFF] to-[#78D5C8]",
  primarySoft: "bg-[#8A7BFF]/8",
  accent: "from-[#78D5C8] to-[#E7B978]",
  accentSoft: "bg-[#78D5C8]/8",
  // 主工作台：更明显但仍柔和的外阴影
  shadowOuter: "shadow-[0_24px_60px_rgba(90,86,78,0.12),0_8px_20px_rgba(90,86,78,0.06)]",
  // 内部模块：比外层更浅一层，形成卡中有卡
  shadowInner: "shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(120,116,108,0.03)]",
  shadowSoft: "shadow-[0_12px_32px_rgba(90,86,78,0.08),0_4px_12px_rgba(90,86,78,0.03)]",
  // 按钮/控件：轻微实体感
  shadowBtn: "shadow-[0_4px_12px_rgba(138,123,255,0.15),inset_0_1px_0_rgba(255,255,255,0.6)]",
  radius: "rounded-[32px]",
  radiusLg: "rounded-[28px]",
  radiusMd: "rounded-[24px]",
  radiusSm: "rounded-[20px]",
  radiusXs: "rounded-[16px]",
};

// 统一排版系统
const type = {
  title: "text-[18px] font-semibold",
  section: "text-[13px] font-semibold",
  body: "text-[12px]",
  caption: "text-[11px]",
  tag: "text-[10px]",
  btn: "text-[12px] font-medium",
};

export default function Home() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [generationState, setGenerationState] = useState<GenerationState>("before");
  const [dragActive, setDragActive] = useState(false);
  const [selectedRatio, setSelectedRatio] = useState<ReportRatio>("3:4");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const uploadLabel = useMemo(() => fileName ? fileName : "支持 JPG, PNG, HEIC", [fileName]);
  useEffect(() => { return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }; }, [previewUrl]);

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file)); setFileName(file.name);
    setGenerationState("before"); setResultUrl(null);
  }
  function handleDrag(e: React.DragEvent) { e.preventDefault(); e.stopPropagation(); if (e.type === "dragenter" || e.type === "dragover") setDragActive(true); else if (e.type === "dragleave") setDragActive(false); }
  function handleDrop(e: React.DragEvent) { e.preventDefault(); e.stopPropagation(); setDragActive(false); const file = e.dataTransfer.files?.[0]; if (file && file.type.startsWith("image/")) { if (previewUrl) URL.revokeObjectURL(previewUrl); setPreviewUrl(URL.createObjectURL(file)); setFileName(file.name); setGenerationState("before"); setResultUrl(null); } }

  function handleGenerate() {
    if (!previewUrl || generationState === "loading") return;
    setGenerationState("loading"); setCurrentStep(0);
    const imageUrl = mockResults[selectedRatio].main;
    const stepDelay = 500;
    analysisSteps.forEach((_, idx) => { window.setTimeout(() => setCurrentStep(idx + 1), stepDelay * (idx + 1)); });
    window.setTimeout(() => { setResultUrl(imageUrl); setGenerationState("done"); }, stepDelay * analysisSteps.length + 500);
  }
  function handleExportPDF() { alert("📄 正在生成报告 PDF...\n✨ 演示模式"); }
  function handleExportImage() { alert("🖼️ 正在保存图片...\n✨ 演示模式"); }

  return (
    <main className={`min-h-screen ${theme.bg} ${theme.textPrimary} font-sans antialiased`}>
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#8A7BFF]/4 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/3 h-72 w-72 rounded-full bg-[#78D5C8]/4 blur-[100px]" />
      </div>
      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <ProductNav />
        <div className="grid flex-1 gap-8 py-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="flex flex-col"><HeroPanel /><ControlPanel generationState={generationState} onGenerate={handleGenerate} onUpload={handleUpload} previewUrl={previewUrl} uploadLabel={uploadLabel} dragActive={dragActive} onDrag={handleDrag} onDrop={handleDrop} selectedRatio={selectedRatio} onRatioChange={setSelectedRatio} /></aside>
          {/* 主工作台：强化外阴影，形成视觉焦点 */}
          <section className={`${theme.radius} ${theme.surfaceEmboss} ${theme.shadowOuter} ring-1 ring-[#C8C4BC]/15`}>
            <ReportWorkspace state={generationState} previewUrl={previewUrl} resultUrl={resultUrl} currentStep={currentStep} selectedRatio={selectedRatio} onExportPDF={handleExportPDF} onExportImage={handleExportImage} />
          </section>
        </div>
        <GitHubFooter />
      </section>
    </main>
  );
}

function ProductNav() { return (
  <header className="flex min-h-10 items-center justify-between py-1">
    <div className="flex items-center gap-2.5">
      <div className={`grid size-7 place-items-center ${theme.radiusSm} bg-gradient-to-br ${theme.primary} text-[10px] font-bold text-white ${theme.shadowBtn}`}>AI</div>
      <div><p className={`${type.title} ${theme.textPrimary}`}>ImageAI Studio</p><p className={`mt-0.5 ${type.caption} ${theme.textMuted}`}>Personal Image Analysis</p></div>
    </div>
    <div className="flex items-center gap-1.5">
      {/* 顶部按钮：文字大小一致 text-[12px] font-medium */}
      <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={`h-7 ${theme.radiusXs} ${theme.surfaceSoft} px-2.5 ${type.btn} ${theme.textSecondary} transition-smooth hover:bg-[#E4E2DA] flex items-center gap-1 ${theme.shadowInner}`}>
        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>开源部署
      </a>
      <button className={`h-7 ${theme.radiusXs} bg-gradient-to-r ${theme.primary} px-3 ${type.btn} text-white transition-smooth hover:opacity-95 ${theme.shadowBtn}`} type="button">查看源码</button>
    </div>
  </header>
); }

function HeroPanel() { return (
  <div className="mb-4 space-y-1 px-0.5">
    <h1 className={`${type.title} ${theme.textPrimary}`}>生成你的专属形象报告</h1>
    <p className={`${type.body} ${theme.textSecondary} leading-relaxed`}>上传清晰自拍，AI 分析面部特征与风格，为你推荐最适合的形象提升方案。</p>
  </div>
); }

function ControlPanel({ generationState, onGenerate, onUpload, previewUrl, uploadLabel, dragActive, onDrag, onDrop, selectedRatio, onRatioChange }: {
  generationState: GenerationState; onGenerate: () => void; onUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  previewUrl: string | null; uploadLabel: string; dragActive: boolean;
  onDrag: (e: React.DragEvent) => void; onDrop: (e: React.DragEvent) => void;
  selectedRatio: ReportRatio; onRatioChange: (r: ReportRatio) => void;
}) {
  const canGenerate = previewUrl && generationState !== "loading";
  const isDisabled = generationState !== "before";
  return (
    // 控制面板：卡中有卡，浅层级嵌套
    <div className={`${theme.radiusMd} ${theme.surfaceEmboss} ${theme.shadowSoft} ${theme.shadowInner} p-4 ring-1 ring-[#C8C4BC]/10`}>
      {/* 上传区域 */}
      <div className={`flex cursor-pointer flex-col items-center justify-center ${theme.radiusMd} border-2 border-dashed p-4 transition-smooth ${dragActive ? "border-[#8A7BFF]/30 bg-[#8A7BFF]/5" : `${theme.borderSoft} hover:border-[#8A7BFF]/15 hover:bg-[#F4F3EF]`}`} onDragEnter={onDrag} onDragLeave={onDrag} onDragOver={onDrag} onDrop={onDrop}>
        <input type="file" accept="image/*" className="hidden" id="image-upload" onChange={onUpload} disabled={isDisabled} />
        <label htmlFor="image-upload" className="cursor-pointer text-center w-full">
          {previewUrl ? (<div className="relative"><img src={previewUrl} alt="预览" className={`h-20 w-20 ${theme.radiusMd} object-cover ring-2 ring-[#D8D4CC]/30`} /><span className={`absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center ${theme.radiusSm} bg-gradient-to-r ${theme.primary} text-[8px] text-white`}>✓</span></div>) : (
            <div className="flex flex-col items-center"><svg className={`h-6 w-6 ${theme.textMuted}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg><span className={`mt-1.5 ${type.body} font-medium ${theme.textSecondary}`}>{uploadLabel}</span></div>
          )}
        </label>
      </div>
      {/* 比例选择 */}
      <div className="mt-3.5 pt-3 border-t border-[#D8D4CC]/20">
        <p className={`${type.tag} ${theme.textMuted} mb-1.5`}>报告比例</p>
        <div className="flex flex-wrap gap-1">
          {ratios.map((ratio) => (
            <button key={ratio} onClick={() => onRatioChange(ratio)} disabled={isDisabled}
              className={`px-2 py-1 ${type.tag} font-medium ${theme.radiusXs} transition-smooth ${selectedRatio === ratio ? `bg-gradient-to-r ${theme.primary} text-white ${theme.shadowBtn}` : `${theme.surfaceSoft} ${theme.textSecondary} hover:bg-[#E4E2DA] ${theme.shadowInner}`} ${isDisabled ? "opacity-40 cursor-not-allowed" : ""}`} type="button">
              {ratio}
            </button>
          ))}
        </div>
      </div>
      {/* 轻量说明：缩小文案 */}
      <p className={`mt-2.5 ${type.tag} ${theme.textMuted} text-center`}>5 类分析 · 高清输出 · 本地处理</p>
      {/* 主按钮：轻微实体感 */}
      <button onClick={onGenerate} disabled={!canGenerate}
        className={`mt-3.5 w-full ${theme.radiusMd} py-2 ${type.btn} transition-smooth ${canGenerate ? `bg-gradient-to-r ${theme.primary} text-white ${theme.shadowOuter} hover:opacity-95` : `${theme.surfaceSoft} ${theme.textMuted} cursor-not-allowed`}`} type="button">
        {generationState === "loading" ? <span className="flex items-center justify-center gap-1.5"><span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> 分析中...</span> : generationState === "done" ? "✓ 报告已生成" : "开始形象分析"}
      </button>
    </div>
  );
}

function ReportWorkspace({ state, previewUrl, resultUrl, currentStep, selectedRatio, onExportPDF, onExportImage }: {
  state: GenerationState; previewUrl: string | null; resultUrl: string | null; currentStep: number; selectedRatio: ReportRatio;
  onExportPDF: () => void; onExportImage: () => void;
}) {
  if (state === "before") return <EmptyReportState previewUrl={previewUrl} selectedRatio={selectedRatio} />;
  if (state === "loading") return <LoadingReportState currentStep={currentStep} />;
  return <ReportResult resultUrl={resultUrl} previewUrl={previewUrl} selectedRatio={selectedRatio} onExportPDF={onExportPDF} onExportImage={onExportImage} />;
}

function EmptyReportState({ previewUrl, selectedRatio }: { previewUrl: string | null; selectedRatio: ReportRatio }) { return (
  <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
    {/* 精致产品预览卡 - 多层级 + 真正比例容器 */}
    <div className={`${theme.radiusLg} ${theme.surface} ${theme.shadowSoft} ${theme.shadowInner} p-4 ring-1 ring-[#C8C4BC]/10 w-full max-w-[260px]`}>
      {/* 顶部小栏 */}
      <div className={`flex items-center justify-between ${theme.radiusXs} ${theme.surfaceSoft} px-2.5 py-1.5 ring-1 ring-[#D8D4CC]/20 mb-3`}>
        <span className={`${type.tag} font-medium ${theme.textPrimary}`}>ImageAI Report</span>
        <span className={`${type.tag} ${theme.textMuted}`}>{selectedRatio}</span>
      </div>
      {/* 主预览图 - 真正按比例容器 + object-contain */}
      <div className={`${ratioFrameClassMap[selectedRatio]} w-full ${theme.radiusMd} ${theme.surfaceSoft} ring-1 ring-[#D8D4CC]/20 overflow-hidden mb-3 flex items-center justify-center bg-gradient-to-br from-[#F9F8F5] to-[#F0EFEB]`}>
        <div className="w-4/5 h-4/5 flex flex-col items-center justify-center gap-1">
          <svg className={`w-7 h-7 ${theme.textMuted}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          <span className={`${type.tag} ${theme.textMuted}`}>Preview</span>
        </div>
      </div>
      {/* 2 个小标签 */}
      <div className="flex gap-1.5 mb-3">
        <span className={`${theme.radiusXs} ${theme.primarySoft} px-2 py-0.5 ${type.tag} ${theme.textPrimary} ring-1 ring-[#8A7BFF]/15`}>5 类分析</span>
        <span className={`${theme.radiusXs} ${theme.accentSoft} px-2 py-0.5 ${type.tag} ${theme.textPrimary} ring-1 ring-[#78D5C8]/15`}>高清输出</span>
      </div>
      {/* 小信息模块 - 浅层级嵌套 */}
      <div className={`space-y-1.5 ${theme.radiusXs} ${theme.surfaceSoft} p-2 ring-1 ring-[#D8D4CC]/20`}>
        <div className="flex items-center gap-2"><span className={`size-2 ${theme.radiusXs} ${theme.primarySoft}`} /><span className={`${type.tag} ${theme.textSecondary}`}>面部特征分析</span></div>
        <div className="flex items-center gap-2"><span className={`size-2 ${theme.radiusXs} ${theme.accentSoft}`} /><span className={`${type.tag} ${theme.textSecondary}`}>个性化风格推荐</span></div>
      </div>
      {/* 底部 caption */}
      <div className="mt-3 text-center"><p className={`${type.tag} font-medium ${theme.textPrimary}`}>Personal Image Report</p><p className={`text-[9px] ${theme.textMuted}`}>AI-Powered Analysis</p></div>
    </div>
    <div className="text-center max-w-[200px]"><p className={`${type.body} ${theme.textSecondary}`}>上传一张清晰的正面自拍，开始你的形象探索之旅</p></div>
    {previewUrl && <img src={previewUrl} alt="预览" className={`mt-2 h-14 w-14 ${theme.radiusSm} object-cover ring-1 ring-[#D8D4CC]/30`} />}
  </div>
); }

function LoadingReportState({ currentStep }: { currentStep: number }) {
  const progress = Math.min((currentStep / analysisSteps.length) * 100, 100);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 p-5">
      <div className="relative"><div className="absolute inset-0 animate-pulse rounded-full bg-[#8A7BFF]/12 blur-lg" /><div className={`relative grid size-14 place-items-center ${theme.radiusMd} bg-gradient-to-br ${theme.primary} ring-4 ring-[#8A7BFF]/20 ${theme.shadowOuter}`}><svg className="h-6 w-6 animate-spin-slow text-white" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeWidth={2} d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg></div></div>
      <div className="text-center space-y-2"><h3 className={`${type.body} font-medium ${theme.textPrimary}`}>正在生成你的专属形象报告</h3><div className="w-40 mx-auto"><div className={`h-1 overflow-hidden ${theme.radiusXs} ${theme.surfaceSoft} ring-1 ring-[#C8C4BC]/20`}><div className={`h-full ${theme.radiusXs} bg-gradient-to-r ${theme.primary} transition-all duration-500 ease-out`} style={{ width: `${progress}%` }} /></div><p className={`mt-1 ${type.tag} ${theme.textMuted}`}>{Math.round(progress)}%</p></div></div>
      <div className={`${theme.radiusSm} ${theme.surfaceSoft} ${theme.shadowInner} p-3 ring-1 ring-[#C8C4BC]/10 w-full max-w-[220px]`}><div className="space-y-0.5">{analysisSteps.map((step, idx) => { const isDone = currentStep > idx; const isCurrent = currentStep === idx + 1; return (<div key={idx} className={`flex items-center gap-2 ${theme.radiusXs} px-2 py-1 transition-smooth ${isCurrent ? "bg-[#8A7BFF]/8" : ""}`}><span className={`flex size-3.5 items-center justify-center ${theme.radiusXs} text-[8px] font-medium ${isDone ? `bg-gradient-to-r ${theme.accent} text-white` : isCurrent ? `bg-gradient-to-r ${theme.primary} text-white animate-pulse` : `${theme.surface} ${theme.textMuted} ring-1 ring-[#C8C4BC]/20`}`}>{isDone ? "✓" : idx + 1}</span><span className={`${type.tag} ${isDone ? theme.textPrimary : isCurrent ? `${theme.textPrimary} font-medium` : theme.textMuted}`}>{step}</span></div>); })}</div></div>
    </div>
  );
}

function ReportResult({ resultUrl, previewUrl, selectedRatio, onExportPDF, onExportImage }: { resultUrl: string | null; previewUrl: string | null; selectedRatio: ReportRatio; onExportPDF: () => void; onExportImage: () => void; }) {
  const [imgError, setImgError] = useState(false);
  return (
    <div className="flex h-full flex-col">
      {/* 报告头部 */}
      <div className="flex items-start justify-between border-b border-[#D8D4CC]/20 p-4">
        <div className="flex items-center gap-3">{previewUrl && <img src={previewUrl} alt="分析对象" className={`h-9 w-9 ${theme.radiusXs} object-cover ring-1 ring-[#D8D4CC]/20`} />}
          <div><h2 className={`${type.section} ${theme.textPrimary}`}>形象分析报告</h2><p className={`${type.tag} ${theme.textSecondary}`}>5 类维度 · 个性化推荐</p></div>
        </div>
        <div className="flex gap-1">
          {/* 导出按钮：文字统一 text-[12px] font-medium，明显缩小 */}
          <button onClick={onExportPDF} className={`h-6 ${theme.radiusXs} ${theme.surfaceSoft} px-2 ${type.btn} ${theme.textSecondary} transition-smooth hover:bg-[#E4E2DA] flex items-center gap-0.5 ${theme.shadowInner}`} type="button">📄 PDF</button>
          <button onClick={onExportImage} className={`h-6 ${theme.radiusXs} ${theme.surfaceSoft} px-2 ${type.btn} ${theme.textSecondary} transition-smooth hover:bg-[#E4E2DA] flex items-center gap-0.5 ${theme.shadowInner}`} type="button">🖼️ 图片</button>
        </div>
      </div>
      {/* 报告内容 */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* 总览预览卡 - 报告封面预览，真正比例容器 + object-contain */}
        <div className={`${theme.radiusMd} ${theme.surfaceSoft} ${theme.shadowInner} p-3 ring-1 ring-[#C8C4BC]/10`}>
          <h3 className={`${type.section} ${theme.textPrimary} mb-2 px-0.5`}>总览预览</h3>
          {/* 真正按比例容器，避免横向空白 */}
          <div className={`w-full max-w-[280px] mx-auto ${ratioFrameClassMap[selectedRatio]} ${theme.radiusSm} ${theme.surface} ring-1 ring-[#D8D4CC]/20 overflow-hidden flex items-center justify-center bg-gradient-to-br from-[#F9F8F5] to-[#F0EFEB]`}>
            {resultUrl && !imgError ? (<img src={resultUrl} alt="形象报告" className="w-full h-full object-contain p-3" onError={() => setImgError(true)} />) : (<div className={`flex h-full items-center justify-center ${type.tag} ${theme.textMuted}`}>{imgError ? "加载失败" : "生成中..."}</div>)}
          </div>
        </div>
        {/* 5 个分析模块卡 - 两列布局，穿搭独占一行 */}
        <div className="grid gap-2.5 md:grid-cols-2">
          {analysisTypes.slice(0, 4).map((typeLabel, idx) => (
            <ModuleCard key={typeLabel} title={`${typeLabel}分析`} image={resultUrl || "/mock-results/male-main-3x4.png"} selectedRatio={selectedRatio}
              tags={idx === 0 ? ["五官比例", "面部轮廓", "气质定位"] : idx === 1 ? ["底妆建议", "眉形设计", "唇色推荐"] : idx === 2 ? ["发型匹配", "发色建议", "造型参考"] : ["冷暖基调", "推荐色板", "避雷色系"]}
              tip={idx === 0 ? "注重面部黄金比例分析" : idx === 1 ? "选择低饱和妆容更显质感" : idx === 2 ? "根据脸型选择发型轮廓" : "低饱和冷调色彩更显清爽"}
              imgError={imgError} />
          ))}
        </div>
        {/* 穿搭分析独占一行 */}
        <ModuleCard title="穿搭分析" image={resultUrl || "/mock-results/male-main-3x4.png"} selectedRatio={selectedRatio}
          tags={["风格定位", "单品推荐", "场景搭配", "色彩协调"]}
          tip="选择简约剪裁 + 低饱和色系，凸显干净利落的气质"
          imgError={imgError} fullWidth />
        {/* 评分参考 - 浅层级嵌套 */}
        <div className={`${theme.radiusMd} ${theme.surfaceSoft} ${theme.shadowInner} p-3 ring-1 ring-[#C8C4BC]/10`}>
          <h3 className={`${type.section} ${theme.textPrimary} mb-2 px-0.5`}>评分参考</h3>
          <div className="grid grid-cols-3 gap-2">
            <div className={`${theme.radiusXs} ${theme.surface} px-2.5 py-2 text-center ring-1 ring-[#D8D4CC]/20`}><p className={`text-[13px] font-semibold ${theme.textPrimary}`}>{mockAnalysis.scores.harmony}%</p><p className={`mt-0.5 ${type.tag} ${theme.textMuted}`}>匹配度</p></div>
            <div className={`${theme.radiusXs} ${theme.surface} px-2.5 py-2 text-center ring-1 ring-[#D8D4CC]/20`}><p className={`text-[13px] font-semibold ${theme.textPrimary}`}>{mockAnalysis.scores.contrast}%</p><p className={`mt-0.5 ${type.tag} ${theme.textMuted}`}>对比度</p></div>
            <div className={`${theme.radiusXs} ${theme.surface} px-2.5 py-2 text-center ring-1 ring-[#D8D4CC]/20`}><p className={`text-[13px] font-semibold ${theme.textPrimary}`}>{mockAnalysis.scores.saturation}%</p><p className={`mt-0.5 ${type.tag} ${theme.textMuted}`}>饱和度</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ title, image, selectedRatio, tags, tip, imgError, fullWidth = false }: { title: string; image: string; selectedRatio: ReportRatio; tags: string[]; tip: string; imgError: boolean; fullWidth?: boolean }) {
  return (
    // 模块卡：比外层更浅一层，形成卡中有卡
    <div className={`${theme.radiusMd} ${theme.surfaceSoft} ${theme.shadowInner} p-3 ring-1 ring-[#C8C4BC]/10 ${fullWidth ? "md:col-span-2" : ""}`}>
      {/* 顶部：标题 + AI 推荐 */}
      <div className="flex items-center justify-between mb-2 px-0.5">
        <h4 className={`${type.section} ${theme.textPrimary}`}>{title}</h4>
        <span className={`${type.tag} ${theme.textMuted}`}>AI 推荐</span>
      </div>
      {/* 中间：真正按比例显示的预览框 + object-contain */}
      <div className={`w-full max-w-[200px] mx-auto ${ratioFrameClassMap[selectedRatio]} ${theme.radiusXs} ${theme.surface} ring-1 ring-[#D8D4CC]/20 overflow-hidden flex items-center justify-center bg-gradient-to-br from-[#F9F8F5] to-[#F0EFEB] mb-2.5`}>
        {image && !imgError ? (<img src={image} alt={title} className="w-full h-full object-contain p-2" />) : (<div className={`flex h-full items-center justify-center ${type.tag} ${theme.textMuted}`}>预览</div>)}
      </div>
      {/* 下方：标签 + 摘要 */}
      <div className="flex flex-wrap gap-1 mb-2 px-0.5">
        {tags.map((tag) => (<span key={tag} className={`${theme.radiusXs} ${theme.surface} px-1.5 py-0.5 ${type.tag} ${theme.textSecondary} ring-1 ring-[#D8D4CC]/20`}>{tag}</span>))}
      </div>
      <p className={`${type.caption} ${theme.textSecondary} px-0.5`}>{tip}</p>
    </div>
  );
}

function GitHubFooter() { return (
  <footer className="mt-5 flex items-center justify-center py-1.5">
    <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={`group flex items-center gap-1 ${theme.radiusXs} ${theme.surfaceSoft} px-2.5 py-1 ${type.tag} ${theme.textMuted} transition-smooth hover:bg-[#E4E2DA] hover:${theme.textSecondary} ring-1 ring-[#C8C4BC]/10`}>
      <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>AI 形象分析开源项目</span>
      <svg className={`h-1.5 w-1.5 transition-smooth group-hover:translate-x-0.5`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
    </a>
  </footer>
); }
