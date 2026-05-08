"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Sparkles, User, Palette, 
  Shirt, Scissors, CheckCircle2, 
  ImageIcon, FileText, Image as ImageBtn,
  Play, X, RotateCcw, Target, Scan, Clock
} from 'lucide-react';
import jsPDF from 'jspdf';
import JSZip from 'jszip';

const THEME = {
  bg: "#EFEDE8",
  card: "#F4F2EE",
  accent: "#8A7BFF",
  textMain: "#2D2C2A",
  textSub: "#8E8A82",
  emboss: "8px 8px 16px #d8d6d2, -8px -8px 16px #ffffff",
  inset: "inset 3px 3px 6px #d8d6d2, inset -3px -3px 6px #ffffff",
  border: "1px solid rgba(255,255,255,0.6)"
};

const RATIO_VALUES = {
  "1:1": 1, "3:4": 0.75, "4:3": 1.33,
  "9:16": 0.56, "16:9": 1.77, "2:3": 0.66,
};

const MODULE_DATA = [
  { id: "image", title: "形象综述", image: "/mock-results/male-main-3x4.png", icon: <User size={12} />, advice: "轮廓清晰，适合强调骨相的简约造型。" },
  { id: "makeup", title: "妆容分析", image: "/mock-results/male-makeup-3x4.png", icon: <Sparkles size={12} />, advice: "建议使用雾面质感，增加面部高级感。" },
  { id: "hair", title: "发型分析", image: "/mock-results/male-hairstyle-3x4.png", icon: <Scissors size={12} />, advice: "增加顶部蓬松度，视觉优化头脸比。" },
  { id: "color", title: "色彩诊断", image: "/mock-results/male-color-3x4.png", icon: <Palette size={12} />, advice: "适合低饱和度色系，如烟粉、灰蓝。" },
  { id: "outfit", title: "穿搭建议", image: "/mock-results/male-outfit-3x4.png", icon: <Shirt size={12} />, advice: "推荐有垂坠感的天然面料，强调线条感。" },
];

// 历史记录类型定义
interface HistoryItem {
  id: string;
  createdAt: string;
  ratio: keyof typeof RATIO_VALUES;
  gender: string;
  uploadedImage: string;
  resultImages: {
    main: string;
    makeup: string;
    hairstyle: string;
    color: string;
    outfit: string;
  }
}

export default function AIStudioFinal() {
  const [status, setStatus] = useState<'idle' | 'uploaded' | 'loading' | 'result'>('idle');
  const [ratio, setRatio] = useState<keyof typeof RATIO_VALUES>("3:4");
  const [activeIdx, setActiveIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [saveModal, setSaveModal] = useState(false);
  const [saveMode, setSaveMode] = useState<'single' | 'all'>('single');
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 新增：历史记录状态
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const hasSavedThisSession = useRef(false);

  const activeModule = MODULE_DATA[activeIdx];

  // 初始化加载历史
  useEffect(() => {
    const localData = localStorage.getItem('ai_studio_history');
    if (localData) {
      try {
        setHistory(JSON.parse(localData));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // 核心：保存历史记录逻辑
  useEffect(() => {
    if (status === 'result' && !hasSavedThisSession.current) {
      const newRecord: HistoryItem = {
        id: Date.now().toString(),
        createdAt: new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        ratio: ratio,
        gender: "男士", // mock 阶段固定
        uploadedImage: previewUrl || "",
        resultImages: {
          main: MODULE_DATA[0].image,
          makeup: MODULE_DATA[1].image,
          hairstyle: MODULE_DATA[2].image,
          color: MODULE_DATA[3].image,
          outfit: MODULE_DATA[4].image,
        }
      };

      const updatedHistory = [newRecord, ...history].slice(0, 5);
      setHistory(updatedHistory);
      localStorage.setItem('ai_studio_history', JSON.stringify(updatedHistory));
      hasSavedThisSession.current = true; // 确保本次分析只存一次
    }
    if (status === 'loading') {
      hasSavedThisSession.current = false; // 开始新分析时重置
    }
  }, [status, history, ratio]);

  // 加载历史记录
  const applyHistory = (item: HistoryItem) => {
    setRatio(item.ratio);
    setActiveIdx(0);
    setStatus('result');
    // 注意：真实场景下这里需要恢复 item.resultImages 到当前显示状态
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setPreviewUrl(URL.createObjectURL(e.target.files[0]));
      setStatus('uploaded');
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setStatus('idle');
    setActiveIdx(0);
  };

  const startAnalysis = () => {
    setStatus('loading');
    setProgress(0);
  };

  useEffect(() => {
    if (status === 'loading') {
      const timer = setInterval(() => {
        setProgress(p => {
          if (p >= 100) { clearInterval(timer); setTimeout(() => setStatus('result'), 600); return 100; }
          return p + 4;
        });
      }, 30);
      return () => clearInterval(timer);
    }
  }, [status]);

  const handleSaveImage = async () => {
    setSaving(true);
    try {
      if (saveMode === 'single') {
        // 保存当前单张图片
        const link = document.createElement('a');
        link.href = activeModule.image;
        link.download = `美学分析-${activeModule.title}.png`;
        link.click();
      } else {
        // 保存全部 5 张图片为 zip
        const zip = new JSZip();
        for (const m of MODULE_DATA) {
          const response = await fetch(m.image);
          const blob = await response.blob();
          zip.file(`美学分析-${m.title}.png`, blob);
        }
        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = '美学分析报告.zip';
        link.click();
        URL.revokeObjectURL(link.href);
      }
    } catch (error) {
      console.error('保存失败:', error);
    }
    setSaving(false);
    setSaveModal(false);
  };

  const handleExportPDF = async () => {
    setSaving(true);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      for (let i = 0; i < MODULE_DATA.length; i++) {
        if (i > 0) pdf.addPage();
        
        const m = MODULE_DATA[i];
        const response = await fetch(m.image);
        const blob = await response.blob();
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
        
        const imgWidth = pageWidth - 20;
        const imgHeight = (imgWidth * 4) / 3;
        const x = 10;
        const y = (pageHeight - imgHeight) / 2;
        
        pdf.addImage(base64, 'PNG', x, y, imgWidth, imgHeight);
      }
      
      pdf.save('美学分析报告.pdf');
    } catch (error) {
      console.error('PDF导出失败:', error);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans" style={{ backgroundColor: THEME.bg, color: THEME.textMain }}>
      
      <header className="max-w-6xl mx-auto flex justify-between items-center mb-6 lg:mb-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${THEME.accent}, #A59AFF)` }}>
            <Scan size={18} />
          </div>
          <h1 className="text-[16px] font-bold tracking-tight">智像 AI 美学工作室</h1>
        </div>
        
        <a href="https://github.com" target="_blank" className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 border border-white/60 text-[12px] font-medium text-[#8E8A82] hover:bg-white transition-all shadow-sm">
          <svg height="14" width="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
          <span>Star on GitHub</span>
        </a>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* 左侧控制台布局 */}
        <section className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-[28px]" style={{ backgroundColor: THEME.card, boxShadow: THEME.emboss, border: THEME.border }}>
            <h3 className="text-[11px] font-bold text-[#8E8A82] mb-5 uppercase tracking-widest opacity-60">控制面板</h3>

            <div onClick={() => status !== 'loading' && fileInputRef.current?.click()} className="group relative cursor-pointer mb-6 overflow-hidden rounded-[20px] transition-all active:scale-[0.98]" style={{ boxShadow: THEME.inset }}>
              <div className="aspect-[4/3] flex flex-col items-center justify-center bg-white/5">
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                {previewUrl ? (
                  <div className="absolute inset-0">
                    <img src={previewUrl} className="w-full h-full object-cover" alt="preview" />
                    <button onClick={(e) => { e.stopPropagation(); handleReset(); }} className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/90 text-black flex items-center justify-center shadow-lg z-20"><X size={12}/></button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center"><Upload size={16} className="text-[#8E8A82] mb-2"/><span className="text-[11px] font-bold text-[#8E8A82]">上传分析照片</span></div>
                )}
              </div>
            </div>

            <div className={`mb-8 transition-opacity ${status === 'result' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
              <p className="text-[10px] font-bold text-[#8E8A82] mb-3 uppercase tracking-widest">输出比例</p>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(RATIO_VALUES) as Array<keyof typeof RATIO_VALUES>).map((r) => (
                  <button key={r} onClick={() => setRatio(r)} className={`h-9 rounded-lg text-[10px] font-bold transition-all ${ratio === r ? 'text-[#8A7BFF]' : 'text-[#8E8A82]'}`} style={{ boxShadow: ratio === r ? THEME.inset : "none", backgroundColor: ratio === r ? "transparent" : "rgba(255,255,255,0.4)" }}>{r}</button>
                ))}
              </div>
            </div>

            <button disabled={status === 'idle' || status === 'loading'} onClick={status === 'result' ? handleReset : startAnalysis} className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 transition-all font-bold text-[14px] ${status === 'idle' ? 'bg-gray-200 text-gray-400' : 'bg-[#2D2C2A] text-white shadow-xl hover:opacity-90 active:scale-95'}`}>
              {status === 'loading' ? '正在分析报告...' : status === 'result' ? <><RotateCcw size={16}/>重新测试</> : <><Play size={16} fill="currentColor"/>开始生成分析报告</>}
            </button>
          </div>

          {/* 新增：最近制作历史区域 */}
          {history.length > 0 && (
            <div className="p-5 rounded-[28px] animate-in slide-in-from-bottom-4" style={{ backgroundColor: THEME.card, boxShadow: THEME.emboss, border: THEME.border }}>
               <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-[#8E8A82]">
                    <Clock size={12} />
                    <h3 className="text-[11px] font-bold uppercase tracking-widest opacity-60">最近制作</h3>
                  </div>
                  <button onClick={() => { setHistory([]); localStorage.removeItem('ai_studio_history'); }} className="text-[9px] font-bold text-[#8E8A82] hover:text-red-400 transition-colors">清空</button>
               </div>
               <div className="space-y-3">
                 {history.map((item) => (
                   <div 
                    key={item.id} 
                    onClick={() => applyHistory(item)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/40 cursor-pointer transition-all group"
                   >
                     <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200 shadow-sm flex-shrink-0">
                        <img src={item.uploadedImage} className="w-full h-full object-cover" alt="history" />
                     </div>
                     <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-[10px] font-extrabold text-[#2D2C2A]">美学报告 {item.ratio}</span>
                          <span className="text-[8px] font-medium text-[#8E8A82]">{item.createdAt}</span>
                        </div>
                        <div className="flex gap-1">
                           <span className="px-1.5 py-0.5 rounded-md bg-white/60 text-[8px] font-bold text-[#8A7BFF]">{item.gender}</span>
                           <span className="px-1.5 py-0.5 rounded-md bg-white/60 text-[8px] font-bold text-[#8E8A82]">已存档</span>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          <div className="px-6 py-4 rounded-[20px] flex items-center justify-between" style={{ backgroundColor: THEME.card, boxShadow: THEME.emboss, border: THEME.border }}>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${status === 'loading' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-[10px] font-bold text-[#8E8A82] uppercase tracking-wider">Engine Status: {status === 'loading' ? 'Processing' : 'OK'}</span>
            </div>
            <span className="text-[9px] font-medium text-[#8E8A82] opacity-40">V2.1.0-RC</span>
          </div>
        </section>

        {/* 右侧主展示区 */}
        <section className="lg:col-span-8 flex flex-col items-center">
          <div className="w-full relative flex justify-center mb-6 lg:mb-8">
            <div 
              className="w-full max-w-[420px] overflow-hidden rounded-[32px] bg-[#EAE8E4] transition-all duration-500 relative" 
              style={{ 
                boxShadow: THEME.emboss, 
                border: THEME.border,
                aspectRatio: `${RATIO_VALUES[ratio]}`,
                maxHeight: '50vh'
              }}
            >
              <div className="w-full h-full relative">
                {status === 'loading' && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center z-10 p-10 text-center">
                    <Target size={32} className="text-[#8A7BFF] animate-bounce mb-6" />
                    <div className="w-48 h-1 bg-[#DCDAD2] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8A7BFF] transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}
                {status === 'result' ? (
                  <img key={activeIdx + ratio} src={activeModule.image} onClick={() => setFullscreen(true)} className="w-full h-full object-cover animate-in fade-in duration-700 cursor-zoom-in" alt="result" />
                ) : status === 'uploaded' ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center animate-in fade-in">
                    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-md text-[#8A7BFF]"><CheckCircle2 size={32} /></div>
                    <h2 className="text-[20px] font-bold text-[#8A7BFF] mb-2">照片已就绪</h2>
                    <p className="text-[14px] font-medium text-[#8A7BFF]/60 leading-relaxed">点击“开始生成分析报告”按钮启动分析</p>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#8E8A82]/30 p-10 text-center">
                    <ImageIcon size={48} strokeWidth={1} className="mb-4 opacity-20" />
                    <p className="text-[13px] font-bold opacity-40 tracking-wider uppercase">待分析照片上传</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {status === 'result' && (
            <div className="w-full space-y-6 animate-in slide-in-from-bottom-8">
              <div className="text-center space-y-3 bg-white/30 p-5 rounded-[24px] max-w-lg mx-auto border border-white/40 shadow-sm">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white shadow-xs border border-white/60">
                   <div className="w-1.5 h-1.5 rounded-full bg-[#8A7BFF]" />
                   <span className="text-[11px] font-bold text-[#8A7BFF]">{activeModule.title}</span>
                </div>
                <p className="text-[14px] font-medium leading-relaxed">{activeModule.advice}</p>
              </div>

              <div className="flex justify-center items-start gap-3 pt-6 pb-2 overflow-x-auto no-scrollbar">
                {MODULE_DATA.map((m, i) => (
                  <div key={m.id} className="flex flex-col items-center gap-2">
                    <button 
                      onClick={() => setActiveIdx(i)} 
                      className={`relative flex-shrink-0 transition-all duration-300 rounded-xl border-2 overflow-hidden ${activeIdx === i ? 'border-[#8A7BFF] scale-105 -translate-y-2 shadow-lg' : 'border-white opacity-60'}`} 
                      style={{ width: '64px', height: '85px' }}
                    >
                      <img src={m.image} className="w-full h-full object-cover" alt={m.title} />
                    </button>
                    <span className={`text-[10px] font-bold ${activeIdx === i ? 'text-[#8A7BFF]' : 'text-[#8E8A82]'}`}>{m.title}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-center pb-10">
                 <div className="p-1.5 rounded-full flex gap-3 bg-white/40 shadow-inner border border-white/20">
                    <button onClick={() => setSaveModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white shadow-sm hover:shadow-md transition-all text-[11px] font-bold"><ImageBtn size={13} className="text-[#8E8A82]" /><span>保存图像报告</span></button>
                    <button onClick={handleExportPDF} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D2C2A] text-white shadow-lg hover:opacity-90 transition-all text-[11px] font-bold"><FileText size={13} /><span>导出 PDF 存档</span></button>
                 </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* 动画库 */}
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        .animate-in { animation: fade-in 0.3s ease-out; }
        .slide-in-from-bottom-8 { animation: slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
        .slide-in-from-bottom-4 { animation: slide-up 0.3s ease-out; }
      `}</style>

      {/* 全屏与模态框保持原样 */}
      {saveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4" onClick={() => setSaveModal(false)}>
          <div className="w-full max-w-[320px] rounded-[24px] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[#2D2C2A] mb-4">保存美学报告</h3>
            <div className="space-y-3 mb-6">
              {[ {id: 'single', label: `仅当前: ${activeModule.title}`}, {id: 'all', label: '保存全部分析图 (Zip)'} ].map((mode) => (
                <label key={mode.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 cursor-pointer hover:bg-gray-50">
                  <input type="radio" checked={saveMode === mode.id} onChange={() => setSaveMode(mode.id as any)} className="accent-[#8A7BFF]" />
                  <span className="text-[14px] text-[#2D2C2A]">{mode.label}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSaveModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-[#8E8A82] font-bold text-[12px]">取消</button>
              <button onClick={handleSaveImage} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-[#8A7BFF] text-white font-bold text-[12px] shadow-lg">确认保存</button>
            </div>
          </div>
        </div>
      )}

      {fullscreen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setFullscreen(false)}>
          <div className="relative max-h-full max-w-full">
            <img src={activeModule.image} className="max-h-[90vh] rounded-xl border border-white/20 shadow-2xl" alt="fullscreen" />
            <button className="absolute -top-12 right-0 text-white flex items-center gap-2 opacity-70 hover:opacity-100 font-bold">
               <X size={20} /> <span className="text-sm">关闭预览</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}