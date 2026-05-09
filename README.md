# Color Analysis App

AI 个人形象 / 美学分析 Demo，基于 Next.js 16 + App Router + TypeScript。

## 适用场景

- 本地体验 AI 图像生成工作流
- 短视频录屏演示案例
- GitHub 开源项目展示
- Next.js + API Route + R2 临时中转示例

## 功能特性

- **上传人像图片**：支持常见图片格式
- **Mock / API 双模式**：
  - Mock 模式：不调用真实 API，用于稳定演示和录屏
  - API 模式：调用 GPTsAPI + Cloudflare R2 临时中转
- **5 个分析模块**：
  - 形象分析 (main)
  - 妆容分析 (makeup)
  - 发型分析 (hairstyle)
  - 色彩分析 (color)
  - 穿搭分析 (outfit)
- **保存图片**：支持单张保存和批量 Zip 下载
- **导出 PDF**：将分析报告导出为 PDF 存档
- **本地历史记录**：使用 localStorage 保存最近 5 条记录

## 技术栈

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- GPTsAPI (image-edit)
- Cloudflare R2 (临时图片中转)
- localStorage (本地历史记录)

## 本地运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 环境配置

1. 复制环境变量模板：

```bash
cp .env.example .env.local
```

2. 配置 `.env.local`：

```env
# Image API Provider (当前默认: GPTsAPI 第三方中转)
GPTSAPI_API_KEY=your_api_key_here
GPTSAPI_BASE_URL=https://api.gptsapi.net
GPTSAPI_IMAGE_MODEL=gpt-image-2-plus

# Cloudflare R2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=color-analysis-temp
R2_PRESIGNED_URL_EXPIRES=600
```

### 关于 Image API Provider

本项目的 API 模式默认使用 **GPTsAPI** 作为第三方中转服务（third-party relay API），调用其 `gpt-image-2-plus` image-edit 接口。GPTsAPI 不是 OpenAI 官方 API，而是一个示例 provider，用于演示图生图链路。

如果你要使用 **OpenAI 官方 Images API**，需要修改 `app/api/generate-report/route.ts`。OpenAI 官方 API 与当前 GPTsAPI 中转接口在请求路径、参数格式、返回结构和轮询方式上不完全一致，因此不能只替换 `GPTSAPI_BASE_URL`。

后续如需通用化 provider，可将环境变量改为 `IMAGE_API_PROVIDER`、`IMAGE_API_KEY`、`IMAGE_API_BASE_URL`、`IMAGE_API_MODEL`，并同步修改代码读取逻辑。

## Cloudflare R2 配置说明

- 需要创建 Cloudflare R2 bucket
- 需要配置 Access Key / Secret
- API Route 会上传临时对象并生成 presigned GET URL
- 任务结束后尝试删除临时对象
- R2 仅作为临时中转，不长期保存用户图片

## 目录结构

```
color-analysis-app/
├── app/
│   ├── api/generate-report/route.ts  # API 路由
│   ├── globals.css                   # 全局样式
│   ├── layout.tsx                    # 根布局
│   └── page.tsx                     # 主页面
├── lib/
│   └── prompts.ts                    # Prompt 预设
├── public/
│   └── mock-results/                # Mock 结果图
├── docs/
│   └── known-limitations.md         # 已知限制
├── .env.example                     # 环境变量模板
├── .gitignore                       # Git 忽略配置
├── AGENTS.md                        # 项目规则
├── README.md                        # 项目文档
├── package.json                     # 依赖配置
└── tsconfig.json                   # TypeScript 配置
```

## 已知限制

详见 [docs/known-limitations.md](./docs/known-limitations.md)

- GPTsAPI image-edit 对 aspect_ratio 支持可能不稳定
- 中文小字在图卡里可能出现错乱
- API 模式生成耗时可能较长
- API 模式不建议把完整 base64 写入 localStorage

## 安全提醒

- **不要提交** `.env.local` 到 GitHub
- **不要提交** 真实 API Key
- **不要提交** R2 Secret
- **不要上传** 用户真实照片到仓库
- 如果密钥曾经暴露，请立即重置

## License

MIT License
