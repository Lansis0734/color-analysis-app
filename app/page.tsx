"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Sparkles, User, Palette, 
  Shirt, Scissors, CheckCircle2, 
  ImageIcon, FileText, Image as ImageBtn
} from 'lucide-react';

// --- 自定义静态图标 (解决 Github 导入组件未定义报错) ---
const GithubIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.28 1.15-.28 2.35 0 3.5-.73 1.02-1.08 2.25-1 3.5 0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-4.51-2-7-2" />
  </svg>
);

// --- 视觉材质配置 ---
const THEME = {
  bg: "#EFEDE8",
  card: "#F4F2EE",
  accent: "#8A7BFF",
  textMain: "#2D2C2A",
  textSub: "#8E8A82",
  emboss: "8px 8px 16px #d8d6d2, -8px -8px 16px #ffffff",
  // 浅层级内凹反馈
  inset: "inset 3px 3px 6px #d8d6d2, inset -3px -3px 6px #ffffff",
  border: "1px solid rgba(255,255,255,0.6)"
};

// 比例数值映射
const RATIO_VALUES = {
  "1:1": 1, "3:4": 0.75, "4:3": 1.33,
  "9:16": 0.56, "16:9": 1.77, "2:3": 0.66,
};

const MODULE_DATA = [
  { id: 0, title: "形象综述", icon: <User size={14} />, advice: "轮廓清晰，适合强调骨相的简约造型。" },
  { id: 1, title: "妆容方案", icon: <Sparkles size={14} />, advice: "建议使用雾面质感，增加面部高级感。" },
  { id: 2, title: "发型造型", icon: <Scissors size={14} />, advice: "增加顶部蓬松度，视觉优化头脸比。" },
  { id: 3, title: "色彩诊断", icon: <Palette size={14} />, advice: "适合低饱和度色系，如烟粉、灰蓝。" },
  { id: 4, title: "穿搭建议", icon: <Shirt size={14} />, advice: "推荐有垂坠感的天然面料，强调线条感。" },
];

export default function AIStudioFinal() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'result'>('idle');
  const [ratio, setRatio] = useState<keyof typeof RATIO_VALUES>("3:4");
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [gender, setGender] = useState('female-soft');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.files?.[0]?.name.toLowerCase() || "";
    setGender(name.includes('male') || name.includes('man') || name.includes('男') ? 'male-korean' : 'female-soft');
    setStatus('loading');
    setProgress(0);
  };

  useEffect(() => {
    if (status === 'loading') {
      const timer = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(timer);
            setTimeout(() => setStatus('result'), 500);
            return 100;
          }
          return p + 2.5;
        });
      }, 50);
      return () => clearInterval(timer);
    }
  }, [status]);

  const getMockImg = () => `/mock-results/${gender}-${ratio.replace(':', 'x')}.png`;

  return (
    <div className="min-h-screen p-6 md:p-12 transition-colors duration-500" style={{ backgroundColor: THEME.bg, color: THEME.textMain }}>
      
      {/* Header */}
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${THEME.accent}, #A59AFF)` }}>
            <Sparkles size={20} />
          </div>
          <h1 className="text-[18px] font-bold tracking-tight">ImageAI Studio</h1>
        </div>
        
        <a href="https://github.com" target="_blank" className="flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm hover:shadow-md transition-all active:scale-95 border border-white/60">
          <GithubIcon size={16} />
          <span className="text-[12px] font-bold text-[#8E8A82]">Star on GitHub</span>
        </a>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Console */}
        <section className="lg:col-span-4 space-y-8">
          <div className="p-8 rounded-[32px]" style={{ backgroundColor: THEME.card, boxShadow: THEME.emboss, border: THEME.border }}>
            <h3 className="text-[11px] font-black text-[#8E8A82] mb-6 uppercase tracking-widest flex items-center gap-2 opacity-60">
              <div className="w-1 h-3 rounded-full bg-[#8A7BFF]" />
              Configuration
            </h3>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group relative cursor-pointer mb-10 overflow-hidden rounded-[24px] border border-white/20 transition-all hover:scale-[1.01] active:scale-95"
              style={{ boxShadow: THEME.inset }}
            >
              <div className="aspect-[4/3] flex flex-col items-center justify-center bg-white/10 group-hover:bg-white/25 transition-colors">
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mb-4 shadow-md transition-transform group-hover:rotate-6">
                  <Upload size={20} className="text-[#8E8A82]" />
                </div>
                <span className="text-[13px] font-bold text-[#8E8A82]">上传分析源图</span>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold text-[#8E8A82] mb-4 uppercase tracking-widest opacity-40">报告比例</p>
              <div className="grid grid-cols-3 gap-3">
                {Object.keys(RATIO_VALUES).map((r) => (
                  <button 
                    key={r}
                    onClick={() => setRatio(r as any)}
                    className={`h-10 rounded-xl text-[11px] font-black transition-all ${ratio === r ? 'text-[#8A7BFF]' : 'text-[#8E8A82]'}`}
                    style={{ 
                      boxShadow: ratio === r ? THEME.inset : "none",
                      backgroundColor: ratio === r ? "transparent" : "rgba(255,255,255,0.3)",
                      border: ratio === r ? "none" : "1px solid rgba(255,255,255,0.5)"
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 rounded-[24px] flex items-center justify-between" style={{ border: THEME.border, boxShadow: THEME.emboss }}>
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#8E8A82]">
              <div className="w-2 h-2 rounded-full bg-[#78D5C8] shadow-[0_0_8px_#78D5C8]" />
              ENGINE STATUS: OK
            </div>
            <span className="text-[10px] font-black opacity-10 uppercase tracking-tighter">V2.1.0-RC</span>
          </div>
        </section>

        {/* Right Stage (带丝滑形变效果) */}
        <section className="lg:col-span-8 flex flex-col items-center">
          
          <div className="w-full relative flex justify-center mb-16">
            {/* 核心交互：动态计算高度并应用 transition 产生物理拉伸感 */}
            <div 
              className="w-full max-w-[440px] p-4 rounded-[32px] bg-[#F4F2EE] transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
              style={{ 
                boxShadow: THEME.emboss, 
                border: THEME.border,
                height: `calc(440px / ${RATIO_VALUES[ratio]} + 32px)`,
              }}
            >
              <div className="w-full h-full rounded-[20px] overflow-hidden relative shadow-inner bg-[#EAE8E4] transition-all duration-700">
                
                {status === 'idle' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#8E8A82]/20">
                    <div className="w-full h-full opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }} />
                    <ImageIcon size={48} strokeWidth={1} className="absolute" />
                    <span className="absolute bottom-10 text-[9px] font-black tracking-[0.4em] uppercase">Stage Waiting</span>
                  </div>
                )}

                {status === 'loading' && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-md flex flex-col items-center justify-center p-12 animate-in fade-in">
                    <div className="w-16 h-16 bg-white rounded-3xl shadow-md flex items-center justify-center mb-8 animate-bounce">
                      <Sparkles size={28} className="text-[#8A7BFF]" />
                    </div>
                    <div className="w-full max-w-[140px] h-1 bg-[#DCDAD2] rounded-full overflow-hidden shadow-inner">
                      <div className="h-full bg-[#8A7BFF] transition-all duration-300" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}

                {status === 'result' && (
                  <img 
                    key={activeIdx + ratio}
                    src={getMockImg()} 
                    className="w-full h-full object-contain animate-in fade-in zoom-in-95 duration-700" 
                    alt="Active Display"
                  />
                )}
              </div>
            </div>
            <div className="absolute -z-10 w-[70%] h-[70%] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px] bg-[#8A7BFF]/5" />
          </div>

          {/* Result Deck */}
          {status === 'result' && (
            <div className="w-full space-y-12 animate-in slide-in-from-bottom-8">
              
              <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 shadow-sm border border-white/60">
                   <div className="w-1 h-1 rounded-full bg-[#8A7BFF]" />
                   <span className="text-[12px] font-black tracking-tight uppercase opacity-40">{MODULE_DATA[activeIdx].title}</span>
                </div>
                <p className="text-[13px] text-[#2D2C2A] max-w-sm mx-auto font-bold leading-relaxed px-4">
                  {MODULE_DATA[activeIdx].advice}
                </p>
              </div>

              {/* 固定牌阵交互：位置不跳变，仅垂直弹起 */}
              <div className="flex justify-center items-end gap-4 h-36">
                {MODULE_DATA.map((m, i) => {
                  const isActive = activeIdx === i;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setActiveIdx(i)}
                      className="relative flex-shrink-0 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] rounded-2xl border-2 border-white overflow-hidden"
                      style={{ 
                        width: '80px',
                        height: `calc(80px / ${RATIO_VALUES[ratio]})`, // 小卡片同步形变
                        transform: isActive ? 'translateY(-24px) scale(1.1)' : 'translateY(0)',
                        zIndex: isActive ? 50 : 10,
                        boxShadow: isActive ? "0 20px 40px rgba(0,0,0,0.1)" : THEME.emboss
                      }}
                    >
                      <div className="w-full h-full bg-[#EAE8E4] relative group">
                        <img src={getMockImg()} className={`w-full h-full object-cover transition-all duration-700 ${isActive ? 'grayscale-0' : 'grayscale-[1] opacity-30 group-hover:opacity-50'}`} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-30" />
                        <div className="absolute bottom-2 left-0 right-0 flex justify-center">
                           <div className="w-5 h-5 rounded-lg bg-white/90 shadow-sm flex items-center justify-center text-[#8A7BFF]">
                              {m.icon}
                           </div>
                        </div>
                      </div>
                      {isActive && <div className="absolute top-0 left-0 w-full h-1 bg-[#8A7BFF]" />}
                    </button>
                  );
                })}
              </div>

              {/* Export Panel */}
              <div className="flex justify-center pt-4">
                 <div className="p-1.5 rounded-full flex gap-3 bg-white/40 shadow-inner border border-white/20">
                    <button className="flex items-center gap-2 px-6 py-2 rounded-full bg-white shadow-sm hover:shadow-md transition-all active:scale-95 group">
                      <ImageBtn size={14} className="text-[#8E8A82] group-hover:text-[#8A7BFF]" />
                      <span className="text-[11px] font-black">导出 PNG 图像</span>
                    </button>
                    <button className="flex items-center gap-2 px-6 py-2 rounded-full bg-[#2D2C2A] text-white shadow-lg hover:opacity-90 transition-all active:scale-95">
                      <FileText size={14} />
                      <span className="text-[11px] font-black text-white/90">导出 PDF 存档</span>
                    </button>
                 </div>
              </div>
            </div>
          )}

          {status !== 'result' && (
            <div className="mt-8 flex flex-col items-center opacity-10">
               <div className="w-[1px] h-12 bg-[#2D2C2A]" />
               <span className="text-[8px] font-black tracking-[0.5em] uppercase mt-4">System Idle</span>
            </div>
          )}
        </section>
      </main>

      <style jsx global>{`
        @keyframes zoom-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-in { animation: fade-in 0.6s ease-out; }
        .zoom-in-95 { animation: zoom-in 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
        .slide-in-from-bottom-8 { animation: slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
        body { background-color: ${THEME.bg}; overflow-x: hidden; }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}