import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { buildImagePrompt, getPromptKeys } from '@/lib/prompts';

// ratio 到 size 的映射
const RATIO_TO_SIZE: Record<string, [number, number]> = {
  '1:1': [1024, 1024],
  '3:4': [1024, 1536],
  '4:3': [1536, 1024],
  '16:9': [1536, 1024],
  '9:16': [1024, 1536],
};

function getSizeFromRatio(ratio: string): [number, number] {
  return RATIO_TO_SIZE[ratio] || [1024, 1536];
}

export async function POST(req: NextRequest) {
  try {
    // 1. 检查 API Key
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: '缺少 OPENAI_API_KEY，请在 .env.local 中配置' },
        { status: 400 }
      );
    }

    // 2. 解析 FormData
    const formData = await req.formData();
    const image = formData.get('image') as File | null;
    const moduleKey = formData.get('moduleKey') as string | null;
    const ratio = formData.get('ratio') as string | null;

    // 3. 检查必填字段
    if (!image) {
      return NextResponse.json(
        { error: '请上传图片' },
        { status: 400 }
      );
    }

    if (!moduleKey) {
      return NextResponse.json(
        { error: '请提供 moduleKey' },
        { status: 400 }
      );
    }

    if (!ratio) {
      return NextResponse.json(
        { error: '请提供 ratio' },
        { status: 400 }
      );
    }

    // 4. 验证 moduleKey 合法性
    const validKeys = getPromptKeys();
    if (!validKeys.includes(moduleKey as any)) {
      return NextResponse.json(
        { error: `无效的 moduleKey：${moduleKey}，可选值：${validKeys.join(', ')}` },
        { status: 400 }
      );
    }

    // 5. 初始化 OpenAI
    const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2';
    const baseURL = process.env.OPENAI_BASE_URL;
    const openai = new OpenAI({ 
      apiKey,
      ...(baseURL ? { baseURL } : {})
    });

    // 6. 生成 prompt
    const prompt = buildImagePrompt(moduleKey as any, ratio);

    // 7. 获取尺寸
    const [width, height] = getSizeFromRatio(ratio);

    // 8. 调用 OpenAI Image API (edit 能力)
    // 将用户上传的图片转为 Blob
    const imageBlob = new Blob([await image.arrayBuffer()], { type: image.type });

    const response = await openai.images.edit({
      image: imageBlob,
      prompt: prompt,
      model: model,
      size: `${width}x${height}`,
      n: 1,
    });

    // 9. 检查生成结果
    if (!response.data || response.data.length === 0) {
      return NextResponse.json(
        { error: '图片生成失败，请稍后重试' },
        { status: 500 }
      );
    }

    const imageUrl = response.data[0]?.url;
    if (!imageUrl) {
      return NextResponse.json(
        { error: '图片生成失败，请稍后重试' },
        { status: 500 }
      );
    }

    // 10. 将图片 URL 转为 base64 返回给前端
    const urlResponse = await fetch(imageUrl);
    const urlBlob = await urlResponse.blob();
    const resultBuffer = await urlBlob.arrayBuffer();
    const resultBase64 = Buffer.from(resultBuffer).toString('base64');
    const dataUrl = `data:image/png;base64,${resultBase64}`;

    return NextResponse.json({
      success: true,
      image: dataUrl,
    });

  } catch (error) {
    console.error('Generate report error:', error);
    return NextResponse.json(
      { error: `生成失败：${error instanceof Error ? error.message : '未知错误'}` },
      { status: 500 }
    );
  }
}
