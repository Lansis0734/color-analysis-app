import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { buildImagePrompt, getPromptKeys } from '@/lib/prompts';

// GPTsAPI 配置
const GPTSAPI_BASE_URL = process.env.GPTSAPI_BASE_URL || 'https://api.gptsapi.net';
const GPTSAPI_IMAGE_MODEL = process.env.GPTSAPI_IMAGE_MODEL || 'gpt-image-2-plus';

// R2 配置
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || '';
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || '';
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || '';
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'color-analysis-temp';
const R2_PRESIGNED_URL_EXPIRES = parseInt(process.env.R2_PRESIGNED_URL_EXPIRES || '600', 10);

// 轮询配置
const POLL_INTERVAL_MS = 3000; // 3 秒
const MAX_POLL_TIME_MS = 120000; // 120 秒（本地测试长轮询模式）

// 初始化 R2 S3 客户端
const getR2Client = () => {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
};

// 获取文件扩展名
function getFileExtension(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  return mimeToExt[mimeType] || 'png';
}

export async function POST(req: NextRequest) {
  let r2ObjectKey: string | null = null;
  let r2Client: S3Client | null = null;

  try {
    // 1. 检查 API Key
    const apiKey = process.env.GPTSAPI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: '缺少 GPTSAPI_API_KEY，请在 .env.local 中配置' },
        { status: 400 }
      );
    }

    // 2. 检查 R2 配置
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
      return NextResponse.json(
        { error: '缺少 R2 配置，请在 .env.local 中配置 R2 相关环境变量' },
        { status: 400 }
      );
    }

    // 3. 解析 FormData
    const formData = await req.formData();
    const image = formData.get('image') as File | null;
    const moduleKey = formData.get('moduleKey') as string | null;
    const ratio = formData.get('ratio') as string | null;

    // 4. 检查必填字段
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

    // 5. 验证 moduleKey 合法性
    const validKeys = getPromptKeys();
    if (!validKeys.includes(moduleKey as any)) {
      return NextResponse.json(
        { error: `无效的 moduleKey：${moduleKey}，可选值：${validKeys.join(', ')}` },
        { status: 400 }
      );
    }

    // DEBUG: 记录配置信息（不打印 API Key）
    console.log('[DEBUG] === GPTsAPI 请求配置 ===');
    console.log('[DEBUG] GPTSAPI_BASE_URL:', GPTSAPI_BASE_URL);
    console.log('[DEBUG] GPTSAPI_IMAGE_MODEL:', GPTSAPI_IMAGE_MODEL);
    console.log('[DEBUG] R2_BUCKET_NAME:', R2_BUCKET_NAME);
    console.log('[DEBUG] R2_PRESIGNED_URL_EXPIRES:', R2_PRESIGNED_URL_EXPIRES);
    console.log('[DEBUG] 调用接口: /api/v3/openai/{model}/image-edit');
    console.log('[DEBUG] ===================');

    // 6. 生成 prompt
    const prompt = buildImagePrompt(moduleKey as any, ratio);

    // 7. 将用户上传图片转为 Buffer
    const imageArrayBuffer = await image.arrayBuffer();
    const imageBuffer = Buffer.from(imageArrayBuffer);
    const imageMimeType = image.type || 'image/png';
    const imageExt = getFileExtension(imageMimeType);

    // 8. 上传图片到 R2
    r2Client = getR2Client();
    r2ObjectKey = `temp/${Date.now()}-${crypto.randomUUID()}.${imageExt}`;

    console.log('[DEBUG] R2 objectKey:', r2ObjectKey);

    const putCommand = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: r2ObjectKey,
      Body: imageBuffer,
      ContentType: imageMimeType,
    });

    await r2Client.send(putCommand);
    console.log('[DEBUG] R2 上传成功');

    // 9. 生成 presigned GET URL
    const getCommand = new GetObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: r2ObjectKey,
    });

    const presignedUrl = await getSignedUrl(r2Client, getCommand, {
      expiresIn: R2_PRESIGNED_URL_EXPIRES,
    });

    console.log('[DEBUG] presigned URL 生成成功，有效期:', R2_PRESIGNED_URL_EXPIRES, '秒');
    console.log('[DEBUG] presigned URL 前缀:', presignedUrl.substring(0, 50) + '...');

    // 10. 提交 GPTsAPI 图生图任务
    const submitUrl = `${GPTSAPI_BASE_URL}/api/v3/openai/${GPTSAPI_IMAGE_MODEL}/image-edit`;
    console.log('[DEBUG] 提交 GPTsAPI URL:', submitUrl);
    console.log('[DEBUG] 前端传入的 ratio:', ratio);
    console.log('[DEBUG] route.ts 收到的 ratio:', ratio);
    console.log('[DEBUG] 传给 GPTsAPI 的 aspect_ratio:', ratio);

    // 实验性：加入 aspect_ratio 参数
    const requestBody = {
      prompt: prompt,
      images: [presignedUrl],
      aspect_ratio: ratio,
      output_format: 'png',
    };
    console.log('[DEBUG] GPTsAPI image-edit 请求体是否包含 aspect_ratio:', 'aspect_ratio' in requestBody);

    const submitResponse = await fetch(submitUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const submitData = await submitResponse.json();
    console.log('[DEBUG] GPTsAPI 提交响应:', JSON.stringify(submitData).substring(0, 200));

    if (!submitResponse.ok) {
      const errorMsg = submitData.error || submitData.message || 'GPTsAPI 提交失败';
      return NextResponse.json(
        { error: 'GPTsAPI 提交失败', detail: errorMsg },
        { status: submitResponse.status }
      );
    }

    // 11. 解析提交响应，获取 result_id
    const resultId = submitData.data?.id || submitData.result_id || submitData.id;
    const resultUrl = submitData.data?.urls?.get || submitData.urls?.get;

    if (!resultId && !resultUrl) {
      return NextResponse.json(
        { error: 'GPTsAPI 返回结果缺少 result_id 或 url', detail: JSON.stringify(submitData) },
        { status: 500 }
      );
    }

    console.log('[DEBUG] resultId:', resultId);
    console.log('[DEBUG] resultUrl:', resultUrl ? '已获取到' : '未获取到');

    // 12. 轮询获取结果
    // 注意：resultUrl 是查询任务状态的 JSON 接口，不是最终图片 URL
    // 必须通过轮询从 outputs[0] 获取最终图片 URL
    const pollUrl = resultUrl || `${GPTSAPI_BASE_URL}/api/v3/predictions/${resultId}/result`;
    console.log('[DEBUG] 开始轮询:', pollUrl);

    const startTime = Date.now();
    let pollStatus = '';
    let outputs: string[] = [];

    while (Date.now() - startTime < MAX_POLL_TIME_MS) {
      await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));

      const pollResponse = await fetch(pollUrl, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });

      const pollData = await pollResponse.json();
      console.log('[DEBUG] 轮询响应:', JSON.stringify(pollData).substring(0, 200));

      pollStatus = pollData.data?.status || pollData.status;
      outputs = pollData.data?.outputs || pollData.outputs || [];
      const pollError = pollData.data?.error || pollData.error;

      console.log('[DEBUG] pollStatus:', pollStatus, '| outputs 长度:', outputs.length);

      // 完成：只有 completed 且 outputs[0] 存在时，才能下载最终图片
      if (pollStatus === 'completed' && outputs[0]) {
        console.log('[DEBUG] GPTsAPI 任务完成，获取输出图片');

        const output = outputs[0];

        // 检查是否是字符串
        if (typeof output !== 'string') {
          return NextResponse.json(
            { error: '结果格式异常', detail: 'GPTsAPI outputs[0] 既不是图片 URL，也不是 data URL，也不是可识别的 base64' },
            { status: 500 }
          );
        }

        let dataUrl = '';
        let outputSource: 'url' | 'data-url' | 'raw-base64' = 'raw-base64';
        let contentType = 'image/png';

        // 判断 output 类型
        if (output.startsWith('data:image/')) {
          // 标准 data URL：直接返回
          outputSource = 'data-url';
          dataUrl = output;
          console.log('[DEBUG] output 类型: data-url, prefix:', output.substring(0, 40), ', 长度:', output.length);
        } else if (output.startsWith('http://') || output.startsWith('https://')) {
          // URL：需要下载并转 base64
          outputSource = 'url';
          console.log('[DEBUG] output 类型: url, prefix:', output.substring(0, 40), ', 长度:', output.length);

          const imageResponse = await fetch(output);
          contentType = imageResponse.headers.get('content-type') || 'image/png';
          console.log('[DEBUG] final image content-type:', contentType);
          console.log('[DEBUG] final image response status:', imageResponse.status);

          if (!contentType.startsWith('image/')) {
            return NextResponse.json(
              { error: '结果图片下载失败', detail: `outputs[0] 返回的不是图片内容，content-type: ${contentType}` },
              { status: 500 }
            );
          }

          // 将 ArrayBuffer 转为 base64
          const imageArrayBuffer = await imageResponse.arrayBuffer();
          const uint8Array = new Uint8Array(imageArrayBuffer);
          let base64 = '';
          for (let i = 0; i < uint8Array.length; i += 8192) {
            const chunk = uint8Array.slice(i, i + 8192);
            base64 += String.fromCharCode.apply(null, Array.from(chunk));
          }
          base64 = btoa(base64);
          dataUrl = `data:${contentType};base64,${base64}`;
        } else {
          // 纯 base64：直接包装成 data URL
          outputSource = 'raw-base64';
          const cleanBase64 = output.replace(/\s/g, '');
          console.log('[DEBUG] output 类型: raw-base64, prefix:', cleanBase64.substring(0, 40), ', 长度:', cleanBase64.length);
          dataUrl = `data:image/png;base64,${cleanBase64}`;
        }

        console.log('[DEBUG] outputSource:', outputSource);
        console.log('[DEBUG] dataUrl typeof:', typeof dataUrl);
        console.log('[DEBUG] dataUrl 是否以 data:image/ 开头:', dataUrl.startsWith('data:image/'));
        console.log('[DEBUG] dataUrl prefix:', dataUrl.substring(0, 80));

        return NextResponse.json({
          success: true,
          image: dataUrl,
        });
      }

      // 失败
      if (pollStatus === 'failed' || pollStatus === 'error') {
        return NextResponse.json(
          { error: 'GPTsAPI 生成失败', detail: pollError || '任务执行失败' },
          { status: 500 }
        );
      }

      // 继续轮询
      if (['created', 'processing', 'running', 'queued'].includes(pollStatus)) {
        console.log('[DEBUG] 任务进行中，继续轮询...');
        continue;
      }

      // 状态未知
      if (!pollStatus) {
        return NextResponse.json(
          { error: '查询结果结构异常', detail: '未读取到 data.status，可能是 API 响应格式不符合预期' },
          { status: 500 }
        );
      }
    }

    // 超时
    return NextResponse.json(
      { error: '生成超时', detail: 'GPTsAPI 任务已提交，但在 120 秒内未完成。当前为本地测试长轮询模式，后续建议改为异步任务查询方案。' },
      { status: 504 }
    );

  } catch (error) {
    console.error('Generate report error:', error);

    // 提取真实错误信息
    let errorMessage = '未知错误';
    let detail = '';

    const errorObj = error as any;

    if (error instanceof Error) {
      errorMessage = error.message;

      // 检测常见错误类型
      if (errorMessage.includes('404') || errorMessage.includes('page not found')) {
        detail = 'GPTsAPI endpoint 不存在，请检查接口路径是否正确';
      } else if (errorMessage.includes('401') || errorMessage.includes('authentication')) {
        detail = 'API Key 无效或已过期，请检查 .env.local 中的 GPTSAPI_API_KEY';
      } else if (errorMessage.includes('403') || errorMessage.includes('forbidden')) {
        detail = 'API Key 没有访问权限';
      } else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        detail = '请求频率超限，请稍后重试';
      } else if (errorMessage.includes('500') || errorMessage.includes('internal server error')) {
        detail = 'GPTsAPI 服务端错误';
      } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
        detail = '网络连接失败，请检查网络';
      } else if (errorMessage.includes('timeout')) {
        detail = '请求超时';
      }
    }

    // 如果有响应数据，也打印出来
    if (errorObj.response) {
      console.log('[DEBUG] 错误响应 status:', errorObj.response.status);
      console.log('[DEBUG] 错误响应 data:', errorObj.response.data);
    }

    return NextResponse.json(
      {
        error: `生成失败：${errorMessage}`,
        detail: detail || '请查看服务器日志获取详细信息'
      },
      { status: 500 }
    );
  } finally {
    // 14. 清理 R2 临时对象
    if (r2Client && r2ObjectKey) {
      try {
        const deleteCommand = new DeleteObjectCommand({
          Bucket: R2_BUCKET_NAME,
          Key: r2ObjectKey,
        });
        await r2Client.send(deleteCommand);
        console.log('[DEBUG] finally: R2 临时对象已删除:', r2ObjectKey);
      } catch (deleteError) {
        console.warn('[WARN] finally: 删除 R2 临时对象失败:', deleteError);
      }
    }
  }
}
