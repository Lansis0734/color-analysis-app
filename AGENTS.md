# AGENTS.md

## 项目定位

这是一个 Next.js / React / TypeScript / Tailwind CSS 项目。

当前阶段是短视频录屏展示用的 mock demo：AI 个人形象分析报告。

当前功能流程：

- 用户上传自拍
- 点击开始分析
- 显示 loading 等待态
- 输出本地 mock 结果图
- 下方 5 个模块卡可切换结果图

当前不是完整 SaaS：

- 不接真实 API
- 不做数据库
- 不做登录
- 不做后端存储
- 不做云存储

但后续会扩展为用户自带 OpenAI API Key 的真实生成工具，所以项目里的 prompt preset 会真实用于图像生成，不是单纯展示文案。

## 项目边界

这是一个本地体验 / 开源展示型的 AI 个人形象分析 Demo。

明确不做以下功能：

- 不做登录
- 不做注册
- 不做充值
- 不做支付
- 不做数据库
- 不做云存储
- 不保存用户上传图片到服务器
- 不保存生成结果到服务器
- 历史记录只使用 localStorage（用户只会看到自己浏览器本地的历史记录）
- API route 只负责临时调用图片生成 API，并返回结果

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- dev 命令使用 Webpack：npm run dev = next dev --webpack

## UI 风格约束

保留当前浅色软拟物 / 柔性浮雕风格。

允许微调：

- 圆角
- 阴影
- 间距
- 卡片层级
- 中文文案
- 交互状态

不要改成：

- 普通白底 SaaS
- 深色 dashboard
- 重型后台管理界面
- 高对比硬边框风格

## Mock 图片规则

mock 结果图位于：

public/mock-results/

当前真实存在 5 张：

- male-main-3x4.png
- male-makeup-3x4.png
- male-hairstyle-3x4.png
- male-color-3x4.png
- male-outfit-3x4.png

在代码中引用时必须使用 public 根路径：

- /mock-results/male-main-3x4.png
- /mock-results/male-makeup-3x4.png
- /mock-results/male-hairstyle-3x4.png
- /mock-results/male-color-3x4.png
- /mock-results/male-outfit-3x4.png

不要写成：

- public/mock-results/...
- ./mock-results/...
- ../mock-results/...

## 模块规则

当前固定 5 个模块：

1. 形象分析 -> main
2. 妆容分析 -> makeup
3. 发型分析 -> hairstyle
4. 色彩分析 -> color
5. 穿搭分析 -> outfit

MODULE_DATA 用于 UI 展示和 mock 图切换。

每一项应包含：

- key
- title
- image
- advice

不要随意修改 5 张图的对应关系。

主图应使用：

src={activeModule.image}

alt={activeModule.title}

下方模块卡图片应使用：

src={m.image}

activeModule 应在组件顶层作用域定义：

const activeModule = MODULE_DATA[activeIdx] ?? MODULE_DATA[0];

不要把 activeModule 定义在 useEffect、map 或 JSX 内部。

## Prompt Preset 规则

prompt preset 是未来真实生成图像时会用到的核心配置。

建议放在：

lib/prompts.ts

不要把完整 prompt 直接展示在 UI 上。

IMAGE_PROMPTS 建议包含 5 个 key：

- main
- makeup
- hairstyle
- color
- outfit

prompt 内容要求：

- 简体中文
- 结构清楚
- 尽量简洁
- 保留原人物五官、脸型、肤色与真实辨识度
- 不要过度修图
- 视觉优先，文字简短
- 输出像专业形象顾问报告或杂志风信息图

不要在基础 prompt 里写死固定比例，例如：

- 不要写"宽高比 3:4"
- 不要写"将宽高比设为 3:4"

比例应来自用户当前选择的 ratio 状态。

建议使用 buildImagePrompt 函数组合最终 prompt。

buildImagePrompt 应接收：

- key
- ratio
- gender

其中：

- ratio 来自 UI 选择
- gender 支持 male、female、neutral

穿搭 prompt 需要考虑性别：

- male：避免"辣妹""小香"等明显女性化词
- female：可以使用韩系、街头、茶系、时髦、小香、温柔、辣妹、小众、复古、学院、运动风等
- neutral：优先使用中性风格词

## 推荐 Prompt 内容

后续创建 lib/prompts.ts 时，可以使用以下 5 组压缩版 prompt。

main：

请根据用户上传的人像照片，生成一张中文「个人形象分析图卡」。保留人物原本五官、脸型、肤色与真实辨识度，不要过度修图，所有变化基于同一张脸真实展示。内容包含发型、妆容、色彩、珠宝四部分：发型区分最适合 / 普通 / 不建议；妆容分析眉眼鼻唇并使用自然、提气色、柔和等短标签；色彩展示不同颜色上身效果并区分推荐 / 普通 / 不适合；珠宝对比珍珠、翡翠、红蓝宝、钻石、黄金并区分推荐 / 普通 / 不建议。整体画面干净高级，视觉优先，文字简短。

makeup：

请根据用户上传的人像照片，生成一张中文「妆容分析指南」图卡。保留人物原本五官、脸型、肤色与真实辨识度，不要过度修图。重点分析眉、眼、鼻、唇的妆容优化方向，并使用自然、提气色、柔和、清透、精致等短标签。整体风格干净时尚，像美妆杂志专栏，视觉优先，文字简短。

hairstyle：

请根据用户上传的人像照片，生成一张中文「个人发型分析图卡」。保留人物原本五官、脸型与真实辨识度，不要过度修图。展示不同发型对比，清楚区分最适合 / 普通 / 不建议，可包含长短发、直卷发、刘海、有无层次、绑发等变化，让人一眼看出哪些发型更修饰脸型、提升气质，哪些容易显脸大、显老或压气质。整体干净高级，视觉优先，文字简短。

color：

请根据用户上传的人像照片，生成一张中文「个人色彩分析图卡」。保留人物原本五官、肤色、脸型与真实辨识度，不要过度修图。展示不同服装颜色上身效果，区分推荐 / 普通 / 避免，让人一眼看出哪些颜色更衬肤色、提升气色与整体质感，哪些颜色容易显暗、显黄或显老。整体干净高级，视觉优先，文字简短。

outfit：

请根据用户上传的人像照片，生成一张中文「个人穿搭分析图卡」。保留人物原本五官、肤色、脸型与真实辨识度，不要过度修图。展示不同穿搭风格对比，并区分推荐 / 普通 / 避免。若用户为男性，优先使用韩系、街头、简约、复古、学院、运动、商务休闲、日系、通勤等风格；若用户为女性，可使用韩系、街头、茶系、时髦、小香、温柔、辣妹、小众、复古、学院、运动风；若性别未知，优先使用中性风格词。整体干净高级，视觉优先，文字简短。

## API Key 安全规则

后续如果接入用户自带 OpenAI API Key：

- 不要把 API Key 写进代码
- 不要提交到 GitHub
- 不要保存到数据库
- 不要默认保存到 localStorage
- 当前阶段不要接真实 API

如果未来做真实调用，应单独设计 API Key 输入和请求流程。

## 修改边界

除非用户明确要求，否则不要：

- 大规模重构 UI
- 改图片路径
- 改 5 个模块对应关系
- 改上传 / loading / result 主流程
- 改 dev 命令
- 安装新依赖
- 处理无关 hydration mismatch

如果任务只要求修一个问题，只做最小必要修改。

## 导出功能规则

项目支持保存图像和导出 PDF 时：

- 保存当前：直接下载当前 activeModule.image
- 保存全部：优先打包为 zip，而不是连续触发 5 次下载
- 导出 PDF：优先把 5 张 PNG 每张一页写入 PDF
- 不使用 html2canvas
- 不使用 file-saver

允许使用：

- jspdf
- jszip

## Codex 工作方式

每次修改前：

1. 先说明将修改哪些文件
2. 尽量做小范围修改
3. 修改后展示 diff
4. 不确定时先读取代码，不要猜测结构
5. 不要把 UI 优化和功能改动混在同一次修改里

完成后请展示：

1. AGENTS.md 的完整内容
2. git diff
