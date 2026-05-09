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
  border: "1px solid rgba(255,255,255,0.8)",
  cardGlow: "0 4px 24px rgba(138, 123, 255, 0.06)"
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

// 统一模块唯一标识：将 MODULE_DATA 的 id 转换为标准模块 key
// 必须与 lib/prompts.ts 的 IMAGE_PROMPTS key 完全一致
// 标准 key: main, makeup, hairstyle, color, outfit
const getModuleKey = (moduleId: string): string => {
  const mapping: Record<string, string> = {
    'image': 'main',
    'makeup': 'makeup',
    'hair': 'hairstyle',
    'color': 'color',
    'outfit': 'outfit',
  };
  return mapping[moduleId] || moduleId;
};

// 辅助函数：获取当前模块的实际显示图片和状态
// 返回 { image, status, error }
// status: 'api' | 'mock' | 'loading' | 'error' | 'idle'
const getCurrentImageInfo = (
  moduleId: string, 
  mockImage: string, 
  generatedImages: Record<string, string>,
  apiModuleStatus: Record<string, "idle" | "loading" | "success" | "error">,
  apiModuleErrors: Record<string, string>,
  mode: "mock" | "api"
): { image: string; status: 'api' | 'mock' | 'loading' | 'error' | 'idle'; error?: string } => {
  const moduleKey = getModuleKey(moduleId);
  
  // Mock 模式始终返回 mock 图片
  if (mode === 'mock') {
    return { image: mockImage, status: 'mock' };
  }
  
  // API 模式
  const moduleStatus = apiModuleStatus[moduleKey];
  const moduleError = apiModuleErrors[moduleKey];
  
  // 如果正在 loading，显示 loading 状态
  if (moduleStatus === 'loading') {
    return { image: '', status: 'loading' };
  }
  
  // 如果请求失败，显示错误状态
  if (moduleStatus === 'error') {
    return { image: '', status: 'error', error: moduleError };
  }
  
  // 如果成功返回了图片
  if (generatedImages[moduleKey]) {
    return { image: generatedImages[moduleKey], status: 'api' };
  }
  
  // 如果模块状态是 success 但没有图片，也显示错误
  if (moduleStatus === 'success' && !generatedImages[moduleKey]) {
    return { image: '', status: 'error', error: '图片生成失败' };
  }
  
  // API 模式：从未请求过该模块，状态是 idle（不是 error）
  if (moduleStatus === undefined) {
    return { image: '', status: 'idle', error: '该模块尚未生成' };
  }
  
  // 其他情况（不应该走到这里）
  return { image: '', status: 'idle', error: '未知状态' };
};

// 统一渲染信息函数：返回模块的所有渲染所需信息
// 统一状态来源，避免在不同区域各写一套判断
const getModuleRenderInfo = (
  moduleId: string,
  mockData: { image: string; advice: string },
  generatedImages: Record<string, string>,
  apiModuleStatus: Record<string, "idle" | "loading" | "success" | "error">,
  apiModuleErrors: Record<string, string>,
  mode: "mock" | "api"
): {
  moduleKey: string;
  status: "mock" | "api" | "loading" | "error" | "idle";
  image: string;
  error?: string;
  advice: string;
} => {
  const moduleKey = getModuleKey(moduleId);
  
  // Mock 模式：返回 mock 图片和 mock advice
  if (mode === 'mock') {
    return {
      moduleKey,
      status: 'mock',
      image: mockData.image,
      advice: mockData.advice
    };
  }
  
  // API 模式
  const moduleStatus = apiModuleStatus[moduleKey];
  const moduleError = apiModuleErrors[moduleKey];
  
  // loading 状态
  if (moduleStatus === 'loading') {
    return {
      moduleKey,
      status: 'loading',
      image: '',
      error: '正在生成...',
      advice: '正在生成...'
    };
  }
  
  // error 状态：显示错误，不显示 mock advice
  if (moduleStatus === 'error') {
    return {
      moduleKey,
      status: 'error',
      image: '',
      error: moduleError || '生成失败',
      advice: '生成失败，暂无法显示建议'
    };
  }
  
  // success 状态：有 API 图片
  if (generatedImages[moduleKey]) {
    return {
      moduleKey,
      status: 'api',
      image: generatedImages[moduleKey],
      advice: 'AI 结果已生成'
    };
  }
  
  // 如果模块状态是 success 但没有图片，也显示错误
  if (moduleStatus === 'success' && !generatedImages[moduleKey]) {
    return {
      moduleKey,
      status: 'error',
      image: '',
      error: '图片生成失败',
      advice: '图片生成失败，暂无法显示建议'
    };
  }
  
  // idle / 从未请求过该模块：显示未生成
  return {
    moduleKey,
    status: 'idle',
    image: '',
    error: '该模块尚未生成',
    advice: '该模块尚未生成，生成后显示建议'
  };
};

// 兼容旧代码：获取当前模块的实际显示图片
// API 模式优先返回 generatedImages，没有则回退 mock 图片
// Mock 模式始终返回 mock 图片
const getCurrentImage = (
  moduleId: string, 
  mockImage: string, 
  generatedImages: Record<string, string>, 
  mode: "mock" | "api"
): string => {
  const moduleKey = getModuleKey(moduleId);
  if (mode === 'api' && generatedImages[moduleKey]) {
    return generatedImages[moduleKey];
  }
  return mockImage;
};

// 历史记录类型定义（只保存必要字段，不保存用户上传的原始自拍）
interface HistoryItem {
  id: string;
  createdAt: string;
  ratio: keyof typeof RATIO_VALUES;
  mode: "mock" | "api";
  uploadedImage: string;  // 用户上传的原始图片（用于历史列表缩略图）
  previewImage: string;  // 当前显示的结果图（用于恢复时显示）
  generatedImages: Record<string, string>;
  selectedModules?: string[];  // 用户选择的模块列表（兼容旧记录）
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
  
  // 新增：生成模式状态
  const [generateMode, setGenerateMode] = useState<"mock" | "api">(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('ai_studio_generate_mode') as "mock" | "api") || "mock";
    }
    return "mock";
  });
  
  // 新增：API 生成的图片结果
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  
  // 新增：API 模块生成状态追踪
  const [apiModuleStatus, setApiModuleStatus] = useState<Record<string, "idle" | "loading" | "success" | "error">>({});
  const [apiModuleErrors, setApiModuleErrors] = useState<Record<string, string>>({});
  
  // 新增：API 错误信息（全局错误，用于整体失败时）
  const [apiError, setApiError] = useState<string | null>(null);
  
  // 新增：模块选择弹窗状态
  const [moduleSelectModal, setModuleSelectModal] = useState(false);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  
  // 新增：当前正在生成的模块名称
  const [currentGeneratingModule, setCurrentGeneratingModule] = useState<string>('');
  
  // 新增：历史记录状态
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const hasSavedThisSession = useRef(false);

  // 根据用户选择的模块过滤显示
  const filteredModules = MODULE_DATA.filter(m => {
    return selectedModules.includes(m.id);
  });
  
  // 计算当前应该显示的模块
  let activeModule: typeof MODULE_DATA[0];
  if (status === 'result' && selectedModules.length > 0) {
    // 结果状态下，使用 activeIdx 对应的模块（如果不在 selectedModules 中，则使用第一个）
    if (selectedModules.includes(MODULE_DATA[activeIdx].id)) {
      activeModule = MODULE_DATA[activeIdx];
    } else {
      activeModule = filteredModules[0] || MODULE_DATA[0];
    }
  } else {
    // 其他状态使用 activeIdx
    activeModule = MODULE_DATA[activeIdx];
  }

  // DEBUG: 记录关键变量
  const currentModuleKey = getModuleKey(activeModule.id);
  console.log('[DEBUG] generateMode:', generateMode);
  console.log('[DEBUG] activeModule.id:', activeModule.id);
  console.log('[DEBUG] getModuleKey(activeModule.id):', currentModuleKey);
  console.log('[DEBUG] generatedImages:', generatedImages);
  console.log('[DEBUG] apiModuleStatus:', apiModuleStatus);
  console.log('[DEBUG] apiModuleErrors:', apiModuleErrors);
  console.log('[DEBUG] getCurrentImageInfo(module) status:', getCurrentImageInfo(activeModule.id, activeModule.image, generatedImages, apiModuleStatus, apiModuleErrors, generateMode).status);
  console.log('[DEBUG] getCurrentImage result:', getCurrentImage(activeModule.id, activeModule.image, generatedImages, generateMode));
  
  // 保存生成模式到 localStorage
  useEffect(() => {
    localStorage.setItem('ai_studio_generate_mode', generateMode);
  }, [generateMode]);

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
    // API 模式：只有至少有一个模块生成成功时才保存历史记录
    if (status === 'result' && !hasSavedThisSession.current) {
      // 检查 API 模式是否有成功结果
      if (generateMode === 'api') {
        const hasSuccessModule = Object.values(apiModuleStatus).some(status => status === 'success');
        if (!hasSuccessModule) {
          // API 模式全部失败，不保存历史记录
          console.log('[DEBUG] API 模式全部失败，不保存历史记录');
          hasSavedThisSession.current = true; // 标记已处理，避免重复检查
          return;
        }
      }
      
      // Mock 模式或 API 模式有成功结果时，保存历史记录
      // 使用 getCurrentImage 获取当前实际显示的图片作为 previewImage
      const previewImage = getCurrentImage(
        getModuleKey(activeModule.id),
        activeModule.image,
        generatedImages,
        generateMode
      );
      
      const newRecord: HistoryItem = {
        id: Date.now().toString(),
        createdAt: new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        ratio: ratio,
        mode: generateMode,
        uploadedImage: previewUrl || '',  // 用户上传的原始图片
        previewImage: previewImage,       // 当前显示的结果图
        generatedImages: generatedImages,
        selectedModules: selectedModules,
      };

      const updatedHistory = [newRecord, ...history].slice(0, 5);
      setHistory(updatedHistory);
      // localStorage 写入失败不影响主流程
      try {
        localStorage.setItem('ai_studio_history', JSON.stringify(updatedHistory));
      } catch (e) {
        console.error('Failed to save history to localStorage', e);
      }
      hasSavedThisSession.current = true; // 确保本次分析只存一次
    }
    if (status === 'loading') {
      hasSavedThisSession.current = false; // 开始新分析时重置
    }
  }, [status, history, ratio, generatedImages, generateMode, activeModule, apiModuleStatus]);

  // 加载历史记录
  const applyHistory = (item: HistoryItem) => {
    setRatio(item.ratio);
    setActiveIdx(0);
    setStatus('result');
    // 恢复 mode（兼容旧历史记录，没有 mode 则默认为 mock）
    if (item.mode) {
      setGenerateMode(item.mode);
    } else {
      setGenerateMode('mock');
    }
    // 恢复 generatedImages（兼容旧历史记录，没有则为空）
    if (item.generatedImages) {
      setGeneratedImages(item.generatedImages);
    } else {
      setGeneratedImages({});
    }
    // 恢复 selectedModules（兼容旧历史记录）
    if (item.selectedModules && item.selectedModules.length > 0) {
      setSelectedModules(item.selectedModules);
    } else {
      // 默认全选 - 使用 UI id
      const allModuleIds = MODULE_DATA.map(m => m.id);
      setSelectedModules(allModuleIds);
    }
  };

  // 键盘左右切换支持
  useEffect(() => {
    if (!fullscreen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (filteredModules.length <= 1) return;
      
      if (e.key === 'ArrowLeft') {
        const currentIdx = filteredModules.findIndex(m => m.id === activeModule.id);
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : filteredModules.length - 1;
        const prevModule = filteredModules[prevIdx];
        const originalIdx = MODULE_DATA.findIndex(m => m.id === prevModule.id);
        setActiveIdx(originalIdx);
      } else if (e.key === 'ArrowRight') {
        const currentIdx = filteredModules.findIndex(m => m.id === activeModule.id);
        const nextIdx = currentIdx < filteredModules.length - 1 ? currentIdx + 1 : 0;
        const nextModule = filteredModules[nextIdx];
        const originalIdx = MODULE_DATA.findIndex(m => m.id === nextModule.id);
        setActiveIdx(originalIdx);
      } else if (e.key === 'Escape') {
        setFullscreen(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreen, filteredModules, activeModule]);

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
    setGeneratedImages({});
    setApiError(null);
    // 重置 API 模块状态
    setApiModuleStatus({});
    setApiModuleErrors({});
    // 清空文件输入，否则重新上传同一文件时 onChange 不会触发
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Mock 模式：本地模拟生成
  const handleMockGenerate = () => {
    setStatus('loading');
    setProgress(0);
    setApiError(null);
    setGeneratedImages({});
  };

  // API 模式：调用真实 API
  const handleApiGenerate = async () => {
    setStatus('loading');
    setProgress(0);
    setApiError(null);
    setGeneratedImages({});

    try {
      // 构建 FormData - 使用 getModuleKey 确保 key 格式正确
      const formData = new FormData();
      const imageFile = fileInputRef.current?.files?.[0];
      if (imageFile) {
        formData.append('image', imageFile);
      }
      formData.append('moduleKey', getModuleKey(MODULE_DATA[activeIdx].id));
      formData.append('ratio', ratio);

      const response = await fetch('/api/generate-report', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '生成失败');
      }

      // 保存生成的图片 - 使用 getModuleKey 确保 key 格式正确
      const key = getModuleKey(MODULE_DATA[activeIdx].id);
      setGeneratedImages({ [key]: data.image });
      setStatus('result');
    } catch (error) {
      console.error('API 生成失败:', error);
      setApiError(error instanceof Error ? error.message : '未知错误');
      setStatus('result');
    }
  };

  // 打开模块选择弹窗
  const openModuleSelect = () => {
    // 默认全选 5 个模块 - 使用 UI id
    const allModuleIds = MODULE_DATA.map(m => m.id);
    setSelectedModules(allModuleIds);
    setModuleSelectModal(true);
  };

  // 确认生成
  const confirmGenerate = () => {
    setModuleSelectModal(false);
    if (generateMode === 'mock') {
      // Mock 模式也只生成用户选择的模块
      setSelectedModules(selectedModules);
      handleMockGenerate();
    } else {
      handleApiGenerateMulti();
    }
  };

  // 点击保存按钮：只有一个模块时直接保存，否则弹出选择弹窗
  const handleSaveClick = () => {
    if (selectedModules.length === 1) {
      // 只有一个模块时直接保存
      setSaveMode('single');
      handleSaveImageDirect();
    } else {
      // 多个模块时弹出选择弹窗
      setSaveModal(true);
    }
  };

  // 直接保存图片（不弹窗）
  const handleSaveImageDirect = async () => {
    // API 模式检查是否有可保存的图片
    if (generateMode === 'api') {
      const moduleKey = getModuleKey(activeModule.id);
      if (!generatedImages[moduleKey]) {
        alert('当前没有可保存的 API 生成结果');
        return;
      }
    }
    
    setSaving(true);
    try {
      const currentImage = getCurrentImage(
        getModuleKey(activeModule.id),
        activeModule.image,
        generatedImages,
        generateMode
      );
      const link = document.createElement('a');
      link.href = currentImage;
      link.download = `美学分析-${activeModule.title}.png`;
      link.click();
    } catch (error) {
      console.error('保存失败:', error);
    }
    setSaving(false);
  };

  // 切换全选/取消全选 - 使用 UI id
  const toggleSelectAll = () => {
    const allModuleIds = MODULE_DATA.map(m => m.id);
    if (selectedModules.length === allModuleIds.length) {
      setSelectedModules([]);
    } else {
      setSelectedModules(allModuleIds);
    }
  };

  // 切换单个模块
  const toggleModule = (moduleId: string) => {
    if (selectedModules.includes(moduleId)) {
      setSelectedModules(selectedModules.filter(m => m !== moduleId));
    } else {
      setSelectedModules([...selectedModules, moduleId]);
    }
  };

  // API 模式：多模块串行生成
  const handleApiGenerateMulti = async () => {
    // 硬保护：只有 API 模式才能调用真实 API
    if (generateMode !== 'api') {
      console.warn('[SAFE GUARD] 当前不是 API 模式，禁止调用真实 API');
      return;
    }
    
    console.log('[DEBUG] 点击生成时的 generateMode:', generateMode);
    console.log('[DEBUG] selectedModules:', selectedModules);
    console.log('[DEBUG] 即将调用 API，normalized module keys:', selectedModules.map(m => getModuleKey(m)));
    
    setStatus('loading');
    setProgress(0);
    setApiError(null);
    setGeneratedImages({});
    // 重置所有模块状态
    setApiModuleStatus({});
    setApiModuleErrors({});

    const imageFile = fileInputRef.current?.files?.[0];
    if (!imageFile) {
      setApiError('请上传图片');
      setStatus('result');
      return;
    }

    // 记录成功生成的模块
    const successfulModules: string[] = [];

    // 串行生成每个模块
    for (let i = 0; i < selectedModules.length; i++) {
      // 使用 getModuleKey 确保 moduleKey 格式正确（如 hair -> hairstyle）
      const moduleKey = getModuleKey(selectedModules[i]);
      const module = MODULE_DATA.find(m => getModuleKey(m.id) === moduleKey);
      setCurrentGeneratingModule(module?.title || '');
      
      // 设置该模块为 loading 状态
      setApiModuleStatus(prev => ({ ...prev, [moduleKey]: 'loading' }));

      try {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('moduleKey', moduleKey);
        formData.append('ratio', ratio);

        const response = await fetch('/api/generate-report', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || '生成失败');
        }

        // 检查 data.image 是否存在
        if (!data.image) {
          throw new Error('API 未返回图片');
        }

        // DEBUG: 记录 API 返回
        console.log(`[DEBUG] 模块 ${moduleKey} API 返回:`, {
          success: data.success,
          hasImage: !!data.image,
          imagePrefix: data.image ? data.image.substring(0, 30) : 'N/A',
          imageType: typeof data.image,
          imageStartsWithDataImage: typeof data.image === 'string' && data.image.startsWith('data:image/')
        });

        // 成功写入 generatedImages，不清空之前的结果
        setGeneratedImages(prev => ({ ...prev, [moduleKey]: data.image }));
        
        // DEBUG: 记录写入后的 generatedImages
        console.log(`[DEBUG] 模块 ${moduleKey} 写入 generatedImages 后:`, {
          key: moduleKey,
          valueType: typeof (data.image),
          valuePrefix: typeof data.image === 'string' ? data.image.substring(0, 50) : 'N/A'
        });
        
        // 设置该模块为 success 状态
        setApiModuleStatus(prev => ({ ...prev, [moduleKey]: 'success' }));
        
        // 记录成功模块
        successfulModules.push(moduleKey);
      } catch (error) {
        console.error(`模块 ${moduleKey} 生成失败:`, error);
        
        // 提取错误信息，包括 detail
        const errorObj = error as any;
        const errorMessage = errorObj.message || '未知错误';
        const errorDetail = errorObj.detail || '';
        
        // DEBUG: 输出错误详情
        console.log(`[DEBUG] 模块 ${moduleKey} 错误:`, {
          error: errorMessage,
          detail: errorDetail,
          response: errorObj.response
        });
        
        // 设置该模块为 error 状态
        setApiModuleStatus(prev => ({ ...prev, [moduleKey]: 'error' }));
        setApiModuleErrors(prev => ({ 
          ...prev, 
          [moduleKey]: errorMessage,
          // 如果有 detail 也保存起来
          ...(errorDetail ? { [`${moduleKey}_detail`]: errorDetail } : {})
        }));
        // 继续生成下一个模块，不清空已成功的结果
      }
    }

    setCurrentGeneratingModule('');
    
    // 自动切换到第一个成功生成的模块
    if (successfulModules.length > 0) {
      const firstSuccessModuleKey = successfulModules[0];
      const firstSuccessModule = MODULE_DATA.find(m => getModuleKey(m.id) === firstSuccessModuleKey);
      if (firstSuccessModule) {
        const originalIdx = MODULE_DATA.findIndex(m => m.id === firstSuccessModule.id);
        setActiveIdx(originalIdx);
        console.log(`[DEBUG] 自动切换到第一个成功模块: ${firstSuccessModuleKey}, index: ${originalIdx}`);
      }
    }
    
    setStatus('result');
  };

  // Mock 模式的 loading 效果
  useEffect(() => {
    if (status === 'loading' && generateMode === 'mock') {
      const timer = setInterval(() => {
        setProgress(p => {
          if (p >= 100) { clearInterval(timer); setTimeout(() => setStatus('result'), 600); return 100; }
          return p + 4;
        });
      }, 30);
      return () => clearInterval(timer);
    }
  }, [status, generateMode]);

  const handleSaveImage = async () => {
    setSaving(true);
    try {
      if (saveMode === 'single') {
        // 保存当前单张图片：优先使用实际显示的图片
        const currentImage = getCurrentImage(
          getModuleKey(activeModule.id),
          activeModule.image,
          generatedImages,
          generateMode
        );
        const link = document.createElement('a');
        link.href = currentImage;
        link.download = `美学分析-${activeModule.title}.png`;
        link.click();
      } else {
        // 保存用户选择的模块图片为 zip
        const zip = new JSZip();
        for (const m of MODULE_DATA) {
          // 只保存用户选择的模块 - 使用 UI id
          if (!selectedModules.includes(m.id)) continue;
          const currentImage = getCurrentImage(m.id, m.image, generatedImages, generateMode);
          const response = await fetch(currentImage);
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
      
      // 只导出用户选择的模块 - 使用 UI id
      const modulesToExport = MODULE_DATA.filter(m => {
        return selectedModules.includes(m.id);
      });
      
      for (let i = 0; i < modulesToExport.length; i++) {
        if (i > 0) pdf.addPage();
        
        const m = modulesToExport[i];
        const moduleKey = getModuleKey(m.id);
        // 优先使用实际显示的图片
        const currentImage = getCurrentImage(moduleKey, m.image, generatedImages, generateMode);
        const response = await fetch(currentImage);
        const blob = await response.blob();
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
        
        // 读取图片原始尺寸，计算等比缩放
        const img = new Image();
        img.src = base64;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Failed to load image for PDF export"));
        });
        
        const imageRatio = img.naturalWidth / img.naturalHeight;
        
        const margin = 10;
        const maxWidth = pageWidth - margin * 2;
        const maxHeight = pageHeight - margin * 2;
        const boxRatio = maxWidth / maxHeight;
        
        let drawWidth;
        let drawHeight;
        
        if (boxRatio > imageRatio) {
          // 高度先撑满
          drawHeight = maxHeight;
          drawWidth = drawHeight * imageRatio;
        } else {
          // 宽度先撑满
          drawWidth = maxWidth;
          drawHeight = drawWidth / imageRatio;
        }
        
        const x = margin + (maxWidth - drawWidth) / 2;
        const y = margin + (maxHeight - drawHeight) / 2;
        
        // 根据实际图片格式选择 JPEG 或 PNG
        const imageFormat = base64.startsWith("data:image/jpeg") || base64.startsWith("data:image/jpg")
          ? "JPEG"
          : "PNG";
        
        pdf.addImage(base64, imageFormat, x, y, drawWidth, drawHeight);
      }
      
      pdf.save('美学分析报告.pdf');
    } catch (error) {
      console.error('PDF导出失败:', error);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans relative" style={{ backgroundColor: THEME.bg, color: THEME.textMain }}>
      {/* 氛围光晕 - pointer-events-none */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-orange-100/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-blue-50/15 rounded-full blur-3xl" />
      </div>
      
      <header className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 lg:mb-10 relative" style={{ zIndex: 1 }}>
        <div className="flex items-center gap-3 flex-wrap max-w-full">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg flex-shrink-0" style={{ background: `linear-gradient(135deg, ${THEME.accent}, #A59AFF)` }}>
            <Scan size={18} />
          </div>
          <h1 className="text-[16px] font-bold tracking-tight">AI 美学分析</h1>
          {/* 当前模式显示 */}
          <span className={`ml-2 px-2 py-1 rounded-md text-[10px] font-bold ${
            generateMode === 'api' 
              ? 'bg-blue-100 text-blue-600' 
              : 'bg-gray-100 text-gray-500'
          }`}>
            {generateMode === 'api' ? 'API' : 'Mock'}
          </span>
        </div>
        
        <a href="https://github.com" target="_blank" className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 border border-white/60 text-[12px] font-medium text-[#8E8A82] hover:bg-white transition-all shadow-sm flex-shrink-0 whitespace-nowrap">
          <svg height="14" width="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
          <span>Star on GitHub</span>
        </a>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* 左侧控制台布局 */}
        <section className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-[28px]" style={{ backgroundColor: THEME.card, boxShadow: THEME.emboss, border: THEME.border }}>
            <h3 className="text-[11px] font-bold text-[#8E8A82] mb-5 uppercase tracking-widest opacity-60">输入信息</h3>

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

            <button disabled={status === 'loading'} onClick={status === 'result' ? handleReset : openModuleSelect} className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 transition-all font-bold text-[14px] ${status === 'idle' ? 'bg-gray-200 text-gray-400' : 'bg-gradient-to-br from-[#2D2C2A] to-[#3D3C3A] text-white shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:scale-95'}`}>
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
                        <img src={item.uploadedImage || item.previewImage} className="w-full h-full object-cover" alt="history" />
                     </div>
                     <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-[10px] font-extrabold text-[#2D2C2A]">美学报告 {item.ratio}</span>
                          <span className="text-[8px] font-medium text-[#8E8A82]">{item.createdAt}</span>
                        </div>
                        <div className="flex gap-1">
                           <span className="px-1.5 py-0.5 rounded-md bg-white/60 text-[8px] font-bold text-[#8A7BFF]">{item.mode === 'api' ? 'API' : 'Mock'}</span>
                           <span className="px-1.5 py-0.5 rounded-md bg-white/60 text-[8px] font-bold text-[#8E8A82]">已存档</span>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* 合并：Engine Status + 生成模式切换 */}
          <div className="p-5 rounded-[20px]" style={{ backgroundColor: THEME.card, boxShadow: THEME.emboss, border: THEME.border }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${
                  status === 'loading' ? 'bg-amber-400 animate-pulse' : 
                  generateMode === 'api' && apiError ? 'bg-red-400' : 'bg-emerald-400'
                } ${status !== 'loading' ? 'shadow-[0_0_8px_currentColor]' : ''}`} />
                <span className="text-[10px] font-bold text-[#8E8A82] uppercase tracking-wider">
                  状态: {
                    status === 'loading' ? '处理中' : 
                    generateMode === 'api' && apiError ? '错误' : '正常'
                  }
                </span>
              </div>
              <span className="text-[9px] font-medium text-[#8E8A82] opacity-40">V2.1.0-RC</span>
            </div>
            <div className="flex gap-2 relative z-10">
              <button 
                type="button"
                onClick={() => setGenerateMode('mock')} 
                className={`flex-1 h-9 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${generateMode === 'mock' ? 'text-[#8A7BFF]' : 'text-[#8E8A82]'}`}
                style={{ boxShadow: generateMode === 'mock' ? THEME.inset : "none", backgroundColor: generateMode === 'mock' ? "transparent" : "rgba(255,255,255,0.4)" }}
              >
                Mock
              </button>
              <button 
                type="button"
                onClick={() => setGenerateMode('api')} 
                className={`flex-1 h-9 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${generateMode === 'api' ? 'text-[#8A7BFF]' : 'text-[#8E8A82]'}`}
                style={{ boxShadow: generateMode === 'api' ? THEME.inset : "none", backgroundColor: generateMode === 'api' ? "transparent" : "rgba(255,255,255,0.4)" }}
              >
                API
              </button>
            </div>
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
                    <Target size={32} className="text-[#8A7BFF] animate-bounce mb-4" />
                    {currentGeneratingModule && generateMode === 'api' && (
                      <p className="text-[12px] font-bold text-[#8A7BFF] mb-4">正在生成: {currentGeneratingModule}</p>
                    )}
                    <div className="w-48 h-1 bg-[#DCDAD2] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8A7BFF] transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}
                {status === 'result' ? (
                  <>
                    {/* 使用 getCurrentImageInfo 获取当前显示的图片和状态 */}
                    {(() => {
                      const imageInfo = getCurrentImageInfo(
                        activeModule.id, 
                        activeModule.image, 
                        generatedImages,
                        apiModuleStatus,
                        apiModuleErrors,
                        generateMode
                      );
                      
                      // DEBUG: 输出当前主图来源
                      console.log('[DEBUG] 主图来源:', imageInfo.status, '| moduleKey:', getModuleKey(activeModule.id));
                      
                      // 根据状态显示不同内容
                      if (imageInfo.status === 'loading') {
                        return (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center p-10 text-center">
                            <Target size={32} className="text-[#8A7BFF] animate-bounce mb-4" />
                            <p className="text-[12px] font-bold text-[#8A7BFF] mb-2">正在生成: {activeModule.title}</p>
                            <p className="text-[10px] text-[#8E8A82]">请稍候...</p>
                          </div>
                        );
                      }
                      
                      if (imageInfo.status === 'error') {
                        // 获取 detail 信息
                        const moduleKey = getModuleKey(activeModule.id);
                        const detailKey = `${moduleKey}_detail`;
                        const detailError = apiModuleErrors[detailKey];
                        
                        return (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center bg-white/80">
                            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4 shadow-md text-red-400"><X size={32} /></div>
                            <h2 className="text-[20px] font-bold text-red-400 mb-2">生成失败</h2>
                            <p className="text-[14px] font-medium text-red-400/60 leading-relaxed">{imageInfo.error}</p>
                            {detailError && (
                              <p className="text-[12px] font-medium text-red-400/40 mt-2 max-w-[280px]">{detailError}</p>
                            )}
                          </div>
                        );
                      }
                      
                      if (imageInfo.status === 'idle') {
                        // idle 状态：显示"未生成"提示
                        return (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center bg-white/80">
                            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 shadow-md text-gray-400"><ImageIcon size={32} /></div>
                            <h2 className="text-[20px] font-bold text-gray-400 mb-2">尚未生成</h2>
                            <p className="text-[14px] font-medium text-gray-400/60 leading-relaxed">{imageInfo.error}</p>
                          </div>
                        );
                      }
                      
                      // api 或 mock 状态都显示图片
                      return (
                        <img 
                          key={activeIdx + ratio} 
                          src={imageInfo.image} 
                          onClick={() => setFullscreen(true)} 
                          className="w-full h-full object-cover animate-in fade-in duration-700 cursor-zoom-in" 
                          alt="result" 
                        />
                      );
                    })()}
                  </>
                ) : status === 'uploaded' ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center animate-in fade-in">
                    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-md text-[#8A7BFF]"><CheckCircle2 size={32} /></div>
                    <h2 className="text-[20px] font-bold text-[#8A7BFF] mb-2">照片已就绪</h2>
                    <p className="text-[14px] font-medium text-[#8A7BFF]/60 leading-relaxed">点击“开始生成分析报告”按钮启动分析</p>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#8E8A82]/30 p-10 text-center">
                    <ImageIcon size={48} strokeWidth={1} className="mb-4 opacity-20" />
                    <p className="text-[13px] font-bold opacity-40 tracking-wider uppercase">等待上传图片</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {status === 'result' && (
            <div className="w-full space-y-6 animate-in slide-in-from-bottom-8">
              {/* API 生成失败时不显示形象综述 */}
              {!(generateMode === 'api' && apiError) && (
                <>
                  <div className="text-center space-y-3 bg-white/30 p-5 rounded-[24px] max-w-lg mx-auto border border-white/40 shadow-sm">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white shadow-xs border border-white/60">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#8A7BFF]" />
                      <span className="text-[11px] font-bold text-[#8A7BFF]">{activeModule.title}</span>
                    </div>
                    {/* 使用 getModuleRenderInfo 获取建议，避免 API 模式显示 mock advice */}
                    <p className="text-[14px] font-medium leading-relaxed">
                      {getModuleRenderInfo(
                        activeModule.id,
                        { image: activeModule.image, advice: activeModule.advice },
                        generatedImages,
                        apiModuleStatus,
                        apiModuleErrors,
                        generateMode
                      ).advice}
                    </p>
                  </div>

                  {/* API 生成失败时不显示模块切换卡片 - 只显示用户选择的模块 */}
                  <div className="flex justify-center items-start gap-3 pt-6 pb-2 overflow-x-auto no-scrollbar">
                    {filteredModules.map((m, idx) => {
                      const moduleKey = getModuleKey(m.id);
                      const originalIdx = MODULE_DATA.findIndex(orig => getModuleKey(orig.id) === moduleKey);
                      // 当前显示的模块是否在 filteredModules 中
                      const isActive = activeModule.id === m.id;
                      // 使用 getModuleRenderInfo 获取缩略图，避免 API 模式显示 mock 图片
                      const renderInfo = getModuleRenderInfo(
                        m.id,
                        { image: m.image, advice: m.advice },
                        generatedImages,
                        apiModuleStatus,
                        apiModuleErrors,
                        generateMode
                      );
                      return (
                        <div key={m.id} className="flex flex-col items-center gap-2">
                          <button 
                            onClick={() => {
                              setActiveIdx(originalIdx);
                            }} 
                            className={`relative flex-shrink-0 transition-all duration-300 rounded-xl border-2 overflow-hidden ${isActive ? 'border-[#8A7BFF] scale-105 -translate-y-2 shadow-lg' : 'border-white opacity-60'}`} 
                            style={{ width: '64px', height: '85px' }}
                          >
                            {/* API 模式根据状态显示不同占位图，Mock 模式显示 mock 图 */}
                            {renderInfo.status === 'mock' ? (
                              <img src={m.image} className="w-full h-full object-cover" alt={m.title} />
                            ) : renderInfo.status === 'loading' ? (
                              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                <div className="w-4 h-4 border-2 border-[#8A7BFF] border-t-transparent rounded-full animate-spin" />
                              </div>
                            ) : renderInfo.status === 'error' || renderInfo.status === 'idle' ? (
                              <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                                <span className="text-[8px] text-gray-400 text-center px-1">
                                  {renderInfo.status === 'error' ? '失败' : '未生成'}
                                </span>
                              </div>
                            ) : (
                              // API success 状态
                              <img src={renderInfo.image} className="w-full h-full object-cover" alt={m.title} />
                            )}
                          </button>
                          <span className={`text-[10px] font-bold ${isActive ? 'text-[#8A7BFF]' : 'text-[#8E8A82]'}`}>{m.title}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* API 模式：没有成功结果时不显示保存/导出按钮 */}
                  {!(generateMode === 'api' && Object.keys(generatedImages).length === 0) && (
                    <div className="flex justify-center pb-10">
                      <div className="p-1.5 rounded-full flex gap-3 bg-white/40 shadow-inner border border-white/20">
                        <button onClick={handleSaveClick} className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white shadow-sm hover:shadow-md transition-all text-[11px] font-bold"><ImageBtn size={13} className="text-[#8E8A82]" /><span>保存图像报告</span></button>
                        <button onClick={handleExportPDF} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D2C2A] text-white shadow-lg hover:opacity-90 transition-all text-[11px] font-bold"><FileText size={13} /><span>导出 PDF 存档</span></button>
                      </div>
                    </div>
                  )}
                </>
              )}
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

      {/* 模块选择弹窗 */}
      {moduleSelectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4" onClick={() => setModuleSelectModal(false)}>
          <div className="w-full max-w-[360px] rounded-[24px] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[#2D2C2A] mb-4">选择生成模块</h3>
            
            {/* 全选/取消全选按钮 */}
            <button 
              onClick={toggleSelectAll} 
              className="text-[12px] font-bold text-[#8A7BFF] mb-4 hover:opacity-80 transition-opacity"
            >
              {selectedModules.length === 5 ? '取消全选' : '全选'}
            </button>
            
            {/* 模块选项列表 */}
            <div className="space-y-3 mb-6">
              {[
                { id: 'image', emoji: '🧑', label: '形象分析' },
                { id: 'makeup', emoji: '💄', label: '妆容分析' },
                { id: 'hair', emoji: '💇', label: '发型分析' },
                { id: 'color', emoji: '🎨', label: '色彩分析' },
                { id: 'outfit', emoji: '👕', label: '穿搭分析' },
              ].map((item) => (
                <div 
                  key={item.id}
                  onClick={() => toggleModule(item.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedModules.includes(item.id) 
                      ? 'border-[#8A7BFF] bg-[#8A7BFF]/5' 
                      : 'border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    selectedModules.includes(item.id) 
                      ? 'border-[#8A7BFF] bg-[#8A7BFF]' 
                      : 'border-gray-200'
                  }`}>
                    {selectedModules.includes(item.id) && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-[14px] text-[#2D2C2A]">{item.emoji} {item.label}</span>
                </div>
              ))}
            </div>
            
            {/* API 模式提示 */}
            {generateMode === 'api' && (
              <p className="text-[11px] text-[#8E8A82] mb-4">
                API 模式会按所选模块逐个生成，选择越多成本越高。
              </p>
            )}
            
            {/* 按钮 */}
            <div className="flex gap-3">
              <button onClick={() => setModuleSelectModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-[#8E8A82] font-bold text-[12px]">取消</button>
              <button 
                onClick={confirmGenerate} 
                disabled={selectedModules.length === 0}
                className={`flex-1 py-2.5 rounded-xl font-bold text-[12px] shadow-lg ${
                  selectedModules.length === 0 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-[#8A7BFF] text-white hover:opacity-90'
                }`}
              >
                确认生成
              </button>
            </div>
          </div>
        </div>
      )}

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
          {/* 导航容器 */}
          <div className="relative w-full max-w-4xl flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            
            {/* 左切换按钮 */}
            {filteredModules.length > 1 && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  const currentIdx = filteredModules.findIndex(m => m.id === activeModule.id);
                  const prevIdx = currentIdx > 0 ? currentIdx - 1 : filteredModules.length - 1;
                  const prevModule = filteredModules[prevIdx];
                  const originalIdx = MODULE_DATA.findIndex(m => m.id === prevModule.id);
                  setActiveIdx(originalIdx);
                }}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-16 text-white/70 hover:text-white transition-all p-3 rounded-full hover:bg-white/10"
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
            )}
            
            {/* 大图 - 使用 getCurrentImageInfo 获取正确的图片和状态 */}
            {(() => {
              const imageInfo = getCurrentImageInfo(
                activeModule.id, 
                activeModule.image, 
                generatedImages,
                apiModuleStatus,
                apiModuleErrors,
                generateMode
              );
              
              // 全屏模式下也根据状态显示不同内容
              if (imageInfo.status === 'loading') {
                return (
                  <div className="flex flex-col items-center justify-center p-10 text-center bg-black/80 rounded-xl">
                    <Target size={48} className="text-[#8A7BFF] animate-bounce mb-4" />
                    <p className="text-[14px] font-bold text-white">正在生成: {activeModule.title}</p>
                  </div>
                );
              }
              
              if (imageInfo.status === 'error') {
                // 获取 detail 信息
                const moduleKey = getModuleKey(activeModule.id);
                const detailKey = `${moduleKey}_detail`;
                const detailError = apiModuleErrors[detailKey];
                
                return (
                  <div className="flex flex-col items-center justify-center p-10 text-center bg-black/80 rounded-xl">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4 shadow-md text-red-400"><X size={32} /></div>
                    <h2 className="text-[20px] font-bold text-red-400 mb-2">生成失败</h2>
                    <p className="text-[14px] font-medium text-red-400/60 leading-relaxed">{imageInfo.error}</p>
                    {detailError && (
                      <p className="text-[12px] font-medium text-red-400/40 mt-2 max-w-[280px]">{detailError}</p>
                    )}
                  </div>
                );
              }
              
              if (imageInfo.status === 'idle') {
                // idle 状态：显示"未生成"提示
                return (
                  <div className="flex flex-col items-center justify-center p-10 text-center bg-black/80 rounded-xl">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 shadow-md text-gray-400"><ImageIcon size={32} /></div>
                    <h2 className="text-[20px] font-bold text-gray-400 mb-2">尚未生成</h2>
                    <p className="text-[14px] font-medium text-gray-400/60 leading-relaxed">{imageInfo.error}</p>
                  </div>
                );
              }
              
              return (
                <img 
                  src={imageInfo.image} 
                  className="max-h-[80vh] max-w-full rounded-xl border border-white/20 shadow-2xl" 
                  alt="fullscreen" 
                />
              );
            })()}
            
            {/* 右切换按钮 */}
            {filteredModules.length > 1 && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  const currentIdx = filteredModules.findIndex(m => m.id === activeModule.id);
                  const nextIdx = currentIdx < filteredModules.length - 1 ? currentIdx + 1 : 0;
                  const nextModule = filteredModules[nextIdx];
                  const originalIdx = MODULE_DATA.findIndex(m => m.id === nextModule.id);
                  setActiveIdx(originalIdx);
                }}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-16 text-white/70 hover:text-white transition-all p-3 rounded-full hover:bg-white/10"
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            )}
            
            {/* 关闭按钮 */}
            <button 
              onClick={() => setFullscreen(false)} 
              className="absolute -top-12 right-0 text-white flex items-center gap-2 opacity-70 hover:opacity-100 font-bold"
            >
               <X size={20} /> <span className="text-sm">关闭预览</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
