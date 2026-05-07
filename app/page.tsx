"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type GenerationState = "before" | "loading" | "done";

const suitableColors = ["#E9AAA5", "#C95F66", "#8C4555", "#2B7B75", "#E0AD50"];
const neutralColors = ["#F6EFE6", "#D9C8B7", "#B5ACA2", "#81766D", "#45433D"];
const unsuitableColors = ["#C8D6F4", "#786BD4", "#B7B8C6", "#2B3140", "#E8783D"];

const checklist = ["面部清晰度", "肤色采样区", "光线均匀度", "可交付排版"];
const outfitTips = ["雾粉针织 + 暖灰半裙", "松石绿衬衫 + 米白内搭", "玫瑰棕外套 + 细金饰"];
const makeupTips = ["杏桃玫瑰腮红", "豆沙玫瑰唇色", "柔雾暖棕眼影"];
const reportSections = ["色彩类型", "推荐色盘", "中性色", "避雷色", "妆容", "穿搭"];

export default function Home() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [generationState, setGenerationState] = useState<GenerationState>("before");

  const uploadLabel = useMemo(
    () => (fileName ? fileName : "支持 JPG, PNG, HEIC"),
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

    if (!file) {
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
    setGenerationState("before");
  }

  function handleGenerate() {
    if (!previewUrl || generationState === "loading") {
      return;
    }

    setGenerationState("loading");

    window.setTimeout(() => {
      setGenerationState("done");
    }, 2200);
  }

  return (
    <main className="min-h-screen bg-[#f5f1e9] text-[#20201d]">
      <section className="mx-auto flex min-h-screen w-full max-w-[1480px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <ProductNav />

        <div className="grid flex-1 gap-5 py-5 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[390px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-4">
            <HeroPanel />
            <UploadPanel
              generationState={generationState}
              onGenerate={handleGenerate}
              onUpload={handleUpload}
              previewUrl={previewUrl}
              uploadLabel={uploadLabel}
            />
            <AnalysisSettings />
            <QualityPanel state={generationState} hasImage={Boolean(previewUrl)} />
          </aside>

          <section className="min-h-[720px] overflow-hidden rounded-[8px] border border-[#d8d0c5] bg-[#fbf8f2] shadow-[0_24px_80px_rgba(77,65,51,0.12)]">
            <ReportWorkspace state={generationState} previewUrl={previewUrl} />
          </section>
        </div>
      </section>
    </main>
  );
}

function ProductNav() {
  return (
    <header className="flex min-h-16 items-center justify-between gap-4 rounded-[8px] border border-[#d8d0c5] bg-[#fffdf8]/88 px-4 shadow-sm backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-[8px] bg-[#5b4a42] text-sm font-semibold text-[#fffaf4]">
          HF
        </div>
        <div>
          <p className="text-base font-semibold leading-none text-[#20201d]">HueForm AI</p>
          <p className="mt-1 text-xs text-[#746d63]">Personal color intelligence</p>
        </div>
      </div>

      <nav className="hidden items-center gap-6 text-sm font-medium text-[#665f56] md:flex">
        <a className="transition hover:text-[#20201d]" href="#">
          工作台
        </a>
        <a className="transition hover:text-[#20201d]" href="#">
          模板库
        </a>
        <a className="transition hover:text-[#20201d]" href="#">
          客户档案
        </a>
        <a className="transition hover:text-[#20201d]" href="#">
          API
        </a>
      </nav>

      <div className="hidden items-center gap-2 sm:flex">
        <button
          className="h-10 rounded-[8px] border border-[#d7cec2] bg-white px-4 text-sm font-semibold text-[#3d3731] transition hover:border-[#bfaea0]"
          type="button"
        >
          查看用量
        </button>
        <button
          className="h-10 rounded-[8px] bg-[#7d4e57] px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(125,78,87,0.24)] transition hover:bg-[#6c424b]"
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
    <section className="rounded-[8px] border border-[#d8d0c5] bg-[#fffdf8]/88 p-5 shadow-sm backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <p className="rounded-full border border-[#e3d7ca] bg-[#f8efe7] px-3 py-1 text-xs font-semibold text-[#7d4e57]">
          AI Color Studio
        </p>
        <p className="text-xs font-medium text-[#7b746b]">Beta 0.8</p>
      </div>
      <h1 className="mt-5 text-3xl font-semibold leading-tight text-[#20201d] sm:text-4xl">
        生成可交付的 AI 人物色彩分析图
      </h1>
      <p className="mt-4 text-sm leading-6 text-[#6c655c]">
        上传人像，自动评估肤色倾向、明度、面部对比和推荐色盘，输出适合咨询师、内容团队和品牌顾问继续编辑的报告画布。
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2">
        <ProductMetric label="报告模块" value="6" />
        <ProductMetric label="色彩采样" value="12+" />
        <ProductMetric label="平均生成" value="22s" />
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
}: {
  generationState: GenerationState;
  onGenerate: () => void;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  previewUrl: string | null;
  uploadLabel: string;
}) {
  return (
    <section className="rounded-[8px] border border-[#d8d0c5] bg-white p-4 shadow-[0_16px_44px_rgba(77,65,51,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#20201d]">新建分析</h2>
          <p className="mt-1 text-sm text-[#746d63]">选择一张正面或半侧脸人像</p>
        </div>
        <StateBadge state={generationState} hasImage={Boolean(previewUrl)} />
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-4 rounded-[8px] border border-dashed border-[#cabaae] bg-[#fbf7f0] p-3 transition hover:border-[#9d6971] hover:bg-[#fffdf9]">
        <input className="sr-only" type="file" accept="image/*" onChange={onUpload} />
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-[8px] border border-[#ded4c8] bg-white">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="上传图片预览"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-2xl font-light text-[#8a5962]">+</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-[#26231f]">
            {previewUrl ? "已载入人像" : "上传客户照片"}
          </p>
          <p className="mt-1 truncate text-sm text-[#746d63]">{uploadLabel}</p>
          <p className="mt-2 text-xs leading-5 text-[#817970]">
            建议自然光、无遮挡、脸部占画面 35% 以上
          </p>
        </div>
      </label>

      <button
        className="mt-4 h-12 w-full rounded-[8px] bg-[#7d4e57] px-5 text-base font-semibold text-white shadow-[0_14px_30px_rgba(125,78,87,0.24)] transition hover:bg-[#6c424b] disabled:cursor-not-allowed disabled:bg-[#c8beb2] disabled:shadow-none"
        disabled={!previewUrl || generationState === "loading"}
        onClick={handleGenerateClick}
        type="button"
      >
        {generationState === "loading"
          ? "正在分析"
          : generationState === "done"
            ? "重新生成报告"
            : "生成色彩分析图"}
      </button>
    </section>
  );

  function handleGenerateClick() {
    onGenerate();
  }
}

function AnalysisSettings() {
  return (
    <section className="rounded-[8px] border border-[#d8d0c5] bg-[#fffdf8]/88 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[#26231f]">分析配置</h2>
        <span className="text-xs font-medium text-[#7d4e57]">专业版模板</span>
      </div>
      <div className="mt-4 grid gap-3">
        <SettingRow label="输出尺寸" value="1080 x 1350" />
        <SettingRow label="分析模型" value="Personal Color Pro" />
        <SettingRow label="语言风格" value="咨询报告语气" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {reportSections.map((section) => (
          <span
            className="rounded-full border border-[#e0d5c8] bg-white px-3 py-1 text-xs font-medium text-[#675f56]"
            key={section}
          >
            {section}
          </span>
        ))}
      </div>
    </section>
  );
}

function QualityPanel({
  state,
  hasImage,
}: {
  state: GenerationState;
  hasImage: boolean;
}) {
  const readyCount = !hasImage ? 1 : state === "done" ? 4 : state === "loading" ? 3 : 2;

  return (
    <section className="rounded-[8px] border border-[#d8d0c5] bg-[#fffdf8]/88 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[#26231f]">质量检查</h2>
        <span className="text-xs font-medium text-[#746d63]">{readyCount}/4</span>
      </div>
      <div className="mt-4 space-y-3">
        {checklist.map((item, index) => (
          <div className="flex items-center gap-3" key={item}>
            <span
              className={`grid size-5 place-items-center rounded-full text-[11px] font-semibold ${
                index < readyCount
                  ? "bg-[#2f7b75] text-white"
                  : "border border-[#d9cec1] bg-white text-[#9a9288]"
              }`}
            >
              {index < readyCount ? "✓" : index + 1}
            </span>
            <span className="text-sm text-[#625b53]">{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ReportWorkspace({
  state,
  previewUrl,
}: {
  state: GenerationState;
  previewUrl: string | null;
}) {
  return (
    <div className="flex min-h-full flex-col">
      <WorkspaceHeader state={state} hasImage={Boolean(previewUrl)} />
      <div className="grid flex-1 gap-0 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-h-[620px] items-center justify-center bg-[#f0e9df] p-4 sm:p-8">
          <ReportStage state={state} previewUrl={previewUrl} />
        </div>
        <InspectorPanel state={state} />
      </div>
    </div>
  );
}

function WorkspaceHeader({
  state,
  hasImage,
}: {
  state: GenerationState;
  hasImage: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#ddd4c8] bg-[#fffdf8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold text-[#8a5962]">REPORT CANVAS</p>
        <h2 className="mt-1 text-xl font-semibold text-[#20201d]">客户色彩分析工作台</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        <ToolbarButton label="保存草稿" />
        <ToolbarButton label="复制链接" />
        <button
          className="h-10 rounded-[8px] bg-[#2f7b75] px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(47,123,117,0.2)] disabled:cursor-not-allowed disabled:bg-[#c7beb4] disabled:shadow-none"
          disabled={!hasImage || state !== "done"}
          type="button"
        >
          导出报告
        </button>
      </div>
    </div>
  );
}

function ReportStage({
  state,
  previewUrl,
}: {
  state: GenerationState;
  previewUrl: string | null;
}) {
  if (state === "loading") {
    return <LoadingReport previewUrl={previewUrl} />;
  }

  return <ColorReport previewUrl={previewUrl} isComplete={state === "done"} />;
}

function LoadingReport({ previewUrl }: { previewUrl: string | null }) {
  return (
    <div className="grid w-full max-w-[860px] gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <PortraitFrame previewUrl={previewUrl} />
      <section className="rounded-[8px] border border-[#d8d0c5] bg-white p-6 shadow-[0_22px_60px_rgba(77,65,51,0.12)]">
        <div className="flex items-center gap-3">
          <div className="size-9 animate-spin rounded-full border-2 border-[#eadfd2] border-t-[#8a5962]" />
          <div>
            <p className="text-sm font-semibold text-[#20201d]">正在生成专业报告</p>
            <p className="mt-1 text-xs text-[#746d63]">采样、推理、排版正在依次执行</p>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <ProgressRow label="人像特征定位" value="92%" width="92%" />
          <ProgressRow label="肤色与明度判断" value="78%" width="78%" />
          <ProgressRow label="色盘与建议生成" value="64%" width="64%" />
          <ProgressRow label="报告视觉排版" value="41%" width="41%" />
        </div>
      </section>
    </div>
  );
}

function ColorReport({
  previewUrl,
  isComplete,
}: {
  previewUrl: string | null;
  isComplete: boolean;
}) {
  return (
    <article className="w-full max-w-[760px] overflow-hidden rounded-[8px] border border-[#d5cbbf] bg-[#fffaf3] text-[#20201d] shadow-[0_28px_90px_rgba(77,65,51,0.18)]">
      <div className="grid bg-[#ead9cf] md:grid-cols-[240px_minmax(0,1fr)]">
        <PortraitFrame previewUrl={previewUrl} compact />
        <div className="flex flex-col justify-between gap-8 p-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-semibold text-[#8a5962]">PERSONAL COLOR REPORT</p>
              <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[#655b52]">
                {isComplete ? "Ready" : "Preview"}
              </span>
            </div>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-[#20201d]">
              柔雾暖玫瑰型
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#6d6359]">
              暖粉调肤色，中低面部对比，适合柔和、带灰度的玫瑰色与温润中性色。
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <ReportScore label="暖调置信" value="88" />
            <ReportScore label="明度匹配" value="76" />
            <ReportScore label="柔和度" value="69" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-6 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-4">
          <ReportPalette title="推荐色" colors={suitableColors} note="靠近面部最提气色" />
          <ReportPalette title="基础中性色" colors={neutralColors} note="适合大面积单品" />
          <ReportPalette title="谨慎使用" colors={unsuitableColors} note="易显疲惫或肤色发灰" />
        </div>
        <section className="rounded-[8px] border border-[#ded4c8] bg-white p-4">
          <h3 className="text-sm font-semibold text-[#20201d]">关键结论</h3>
          <div className="mt-4 space-y-3">
            <Insight label="色温" value="暖中带粉" />
            <Insight label="对比" value="中低对比" />
            <Insight label="材质" value="柔雾、细腻光泽" />
            <Insight label="避雷" value="高饱和冷紫蓝" />
          </div>
        </section>
      </div>

      <div className="grid gap-5 border-t border-[#ded4c8] bg-[#f7eee6] p-6 md:grid-cols-2">
        <MiniAdvice title="穿搭建议" items={outfitTips} />
        <MiniAdvice title="妆容建议" items={makeupTips} />
      </div>
    </article>
  );
}

function InspectorPanel({ state }: { state: GenerationState }) {
  return (
    <aside className="border-t border-[#ddd4c8] bg-[#fffdf8] p-5 xl:border-l xl:border-t-0">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[#20201d]">输出面板</h2>
        <StateBadge state={state} hasImage />
      </div>
      <div className="mt-5 space-y-4">
        <InspectorBlock title="报告格式">
          <FormatRow label="社媒图" value="1080 x 1350" active />
          <FormatRow label="咨询 PDF" value="A4 portrait" />
          <FormatRow label="客户档案" value="JSON + PNG" />
        </InspectorBlock>

        <InspectorBlock title="品牌化">
          <SettingRow label="Logo" value="HueForm" />
          <SettingRow label="主色" value="Warm Rose" />
          <SettingRow label="水印" value="右下角" />
        </InspectorBlock>

        <InspectorBlock title="生成记录">
          <TimelineItem title="人像已上传" done />
          <TimelineItem title="AI 色彩判断" done={state !== "before"} />
          <TimelineItem title="报告已生成" done={state === "done"} />
        </InspectorBlock>
      </div>
    </aside>
  );
}

function PortraitFrame({
  previewUrl,
  compact = false,
}: {
  previewUrl: string | null;
  compact?: boolean;
}) {
  return (
    <div className={`bg-[#efe5db] p-4 ${compact ? "" : "rounded-[8px] border border-[#d8d0c5]"}`}>
      <div className="relative overflow-hidden rounded-[8px] border border-[#d8d0c5] bg-[#f8f3ec]">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="报告中的人像预览"
            className="aspect-[3/4] h-full w-full object-cover"
          />
        ) : (
          <div className="grid aspect-[3/4] place-items-center p-6 text-center">
            <div>
              <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#ead9cf] text-2xl font-light text-[#8a5962]">
                +
              </div>
              <p className="mt-4 text-sm font-semibold text-[#4e4740]">等待上传人像</p>
              <p className="mt-2 text-xs leading-5 text-[#817970]">
                上传后将在这里生成客户报告封面
              </p>
            </div>
          </div>
        )}
        <div className="absolute bottom-3 left-3 rounded-full bg-white/86 px-3 py-1 text-xs font-semibold text-[#5f554d] shadow-sm">
          Face source
        </div>
      </div>
    </div>
  );
}

function ProductMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-[#e1d7cb] bg-white px-3 py-3">
      <p className="text-xl font-semibold text-[#20201d]">{value}</p>
      <p className="mt-1 text-xs text-[#756d64]">{label}</p>
    </div>
  );
}

function StateBadge({ state, hasImage }: { state: GenerationState; hasImage: boolean }) {
  const label = !hasImage
    ? "等待图片"
    : state === "loading"
      ? "分析中"
      : state === "done"
        ? "已完成"
        : "准备生成";

  return (
    <span className="rounded-full border border-[#e0d5c8] bg-[#f8efe7] px-3 py-1 text-xs font-semibold text-[#7d4e57]">
      {label}
    </span>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[8px] border border-[#e1d7cb] bg-white px-3 py-2.5">
      <span className="text-sm text-[#675f56]">{label}</span>
      <span className="text-sm font-semibold text-[#2d2924]">{value}</span>
    </div>
  );
}

function ToolbarButton({ label }: { label: string }) {
  return (
    <button
      className="h-10 rounded-[8px] border border-[#d7cec2] bg-white px-4 text-sm font-semibold text-[#3d3731] transition hover:border-[#bfaea0]"
      type="button"
    >
      {label}
    </button>
  );
}

function ProgressRow({
  label,
  value,
  width,
}: {
  label: string;
  value: string;
  width: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-[#4c453e]">{label}</span>
        <span className="text-[#7d4e57]">{value}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#f0e5d8]">
        <div className="h-full rounded-full bg-[#8a5962]" style={{ width }} />
      </div>
    </div>
  );
}

function ReportScore({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] bg-white/72 px-3 py-3">
      <p className="text-xs text-[#6d6359]">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#20201d]">{value}%</p>
    </div>
  );
}

function ReportPalette({
  title,
  colors,
  note,
}: {
  title: string;
  colors: string[];
  note: string;
}) {
  return (
    <section className="rounded-[8px] border border-[#ded4c8] bg-white p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-sm font-semibold text-[#20201d]">{title}</h3>
        <span className="text-xs text-[#70675e]">{note}</span>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {colors.map((color) => (
          <div
            className="h-10 rounded-[6px] border border-black/10"
            key={`${title}-${color}`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </section>
  );
}

function Insight({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#ebe2d8] pb-3 last:border-0 last:pb-0">
      <p className="text-xs text-[#817970]">{label}</p>
      <p className="mt-1 text-sm font-semibold text-[#2c2824]">{value}</p>
    </div>
  );
}

function MiniAdvice({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-[8px] border border-[#ded4c8] bg-white p-4">
      <h3 className="text-sm font-semibold text-[#20201d]">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-[#625b53]">
        {items.map((item) => (
          <li className="flex gap-2" key={item}>
            <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#8a5962]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InspectorBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="text-xs font-semibold text-[#817970]">{title}</h3>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

function FormatRow({
  label,
  value,
  active = false,
}: {
  label: string;
  value: string;
  active?: boolean;
}) {
  return (
    <div
      className={`rounded-[8px] border px-3 py-2.5 ${
        active ? "border-[#8a5962] bg-[#fbf1ed]" : "border-[#e1d7cb] bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-[#2d2924]">{label}</span>
        <span className="text-xs text-[#756d64]">{value}</span>
      </div>
    </div>
  );
}

function TimelineItem({ title, done }: { title: string; done: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-[8px] border border-[#e1d7cb] bg-white px-3 py-2.5">
      <span
        className={`size-2.5 rounded-full ${done ? "bg-[#2f7b75]" : "bg-[#d6ccc0]"}`}
      />
      <span className="text-sm text-[#625b53]">{title}</span>
    </div>
  );
}
