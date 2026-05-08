/**
 * Prompt Presets for AI Image Generation
 * 
 * 这些 prompt 将用于未来真实图像生成，不是单纯展示文案。
 * 不要在基础 prompt 里写死固定比例，比例由运行时传入。
 */

export interface PromptItem {
  title: string;
  prompt: string;
}

export interface ImagePrompts {
  main: PromptItem;
  makeup: PromptItem;
  hairstyle: PromptItem;
  color: PromptItem;
  outfit: PromptItem;
}

export const IMAGE_PROMPTS: ImagePrompts = {
  main: {
    title: "形象分析",
    prompt: `请根据用户上传的人像照片，制作一张高质感中文「个人形象分析图卡」。保留主角原本五官、脸型、肤色与真实特征，不要过度修图，所有变化基于同一张脸真实展示。内容包含发型、妆容、色彩、珠宝四部分：发型区分最适合 / 普通 / 不建议；妆容分析眉、眼、鼻、唇，并使用自然、提气色、柔和等短标签；色彩展示不同颜色上身效果，区分适合色、普通色与不适合色；珠宝对比珍珠、翡翠、红蓝宝、钻石、黄金，并区分推荐 / 普通 / 不建议。版面需干净高级，像专业形象顾问报告，以视觉呈现为主，只使用简短标签，不加长段文字。图片需高解析度、专业且资讯清楚，适合社群分享。`
  },
  makeup: {
    title: "妆容分析",
    prompt: `请根据用户上传的人像照片，制作一张高质感中文「妆容分析指南」图卡。保留主角原本五官、脸型、肤色与真实辨识度，不要过度修图。重点分析眉、眼、鼻、唇的妆容优化方向，呈现不同妆容处理后的效果，并使用自然、提气色、柔和、清透、精致等短标签。版面需干净时尚，像美妆杂志专栏或专业顾问报告，以视觉呈现为主，只使用简短标签，不加入长段文字。图片需高解析度、专业且资讯清楚，适合社群分享。`
  },
  hairstyle: {
    title: "发型分析",
    prompt: `请根据用户上传的人像照片，制作一张高质感中文「个人发型分析图卡」。保留主角原本五官、脸型与真实辨识度，不要过度修图。通过左右或并排对比方式，展示不同发型套用在主角身上的效果，清楚区分最适合 / 普通 / 不建议。可包含长短发、直卷发、刘海、有无层次、绑发等变化，让人一眼看出哪些发型更修饰脸型、提升气质与整体颜值，哪些容易显脸大、显老或压气质。版面需干净高级，像专业造型顾问报告，以视觉呈现为主，只使用简短标签，不加入长段文字。图片需高解析度、专业且资讯清楚，适合社群分享。`
  },
  color: {
    title: "色彩诊断",
    prompt: `请根据用户上传的人像照片，制作一张高质感中文「个人色彩分析图卡」。保留主角原本五官、肤色、脸型与真实特征，不要过度修图。通过左右或并排对比方式，展示不同服装颜色穿在主角身上的效果，清楚区分适合色、普通色与不适合色，让人一眼看出哪些颜色最衬肤色、提升气色与整体质感，哪些颜色容易显暗、显黄或显老。版面设计需干净时尚，像专业形象顾问报告，整体以视觉呈现为主，只使用简短标签，不加入长段文字。产出的图片需要高解析度，专业且资讯清楚，适合社群分享。请尽量给出明确的色彩方向判断，让用户能知道自己更适合什么风格。`
  },
  outfit: {
    title: "穿搭建议",
    prompt: `请根据用户上传的人像照片，制作一张高质感中文「个人穿搭分析图卡」。保留主角原本五官、肤色、脸型与真实特征，不要过度修图。通过左右或并排对比方式，展示不同穿搭风格穿在主角身上的效果，清楚区分推荐 / 普通 / 避免，让人一眼看出哪些造型更提升气色、质感与整体风格完成度。请根据人物的外观呈现、气质、脸型、发型、年龄感和整体风格，自动适配合适的穿搭方向，避免使用明显不适配人物气质的风格标签。风格可包含韩系、街头、简约、复古、学院、运动、商务休闲、日系、通勤、小众、茶系、时髦、休闲、轻熟等方向。版面需干净时尚，像专业形象顾问报告，以视觉呈现为主，只使用简短标签，不加入长段文字。图片需高解析度、专业且资讯清楚，适合社群分享。`
  }
};

/**
 * 构建最终用于图像生成的 prompt
 * @param key - 模块 key (main/makeup/hairstyle/color/outfit)
 * @param ratio - 输出比例 (如 "3:4", "1:1" 等)
 * @returns 组合后的完整 prompt
 */
export function buildImagePrompt(
  key: keyof ImagePrompts,
  ratio: string
): string {
  const promptItem = IMAGE_PROMPTS[key];
  if (!promptItem) {
    throw new Error(`Invalid prompt key: ${key}`);
  }

  // 比例控制由 aspect_ratio 参数单独控制，prompt 中不再包含比例描述
  return promptItem.prompt;
}

/**
 * 获取所有可用的 prompt keys
 */
export function getPromptKeys(): Array<keyof ImagePrompts> {
  return ['main', 'makeup', 'hairstyle', 'color', 'outfit'];
}
