import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "https://bananaai.app",
    "X-Title": "BananaAI",
  },
});

export async function POST(request: NextRequest) {
  try {
    const { image, prompt } = await request.json();

    console.log('收到请求 - 提示词:', prompt, '图片长度:', image?.substring(0, 50) + '...');

    if (!image || !prompt) {
      return NextResponse.json(
        { error: '图片和提示词都是必需的' },
        { status: 400 }
      );
    }

    console.log('正在调用 Gemini 2.5 Flash Image API 生成图片...');
    
    // 调用 Gemini 2.5 Flash Image API
    // 根据 OpenRouter 文档，使用 chat.completions 端点
    const completion = await openai.chat.completions.create({
      model: "google/gemini-2.5-flash-image",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: image
              }
            }
          ]
        }
      ],
      // 尝试添加图片生成相关的参数
      temperature: 0.7,
      max_tokens: 4096,
    });

    console.log('API 完整响应:', JSON.stringify(completion, null, 2));

    const responseMessage = completion.choices[0].message;
    console.log('响应消息:', responseMessage);

    // 检查响应中是否包含图片
    let generatedImageUrl = null;
    let generatedImageData = null;

    // Gemini 2.5 Flash Image 返回的图片在 images 数组中
    if (responseMessage.images && responseMessage.images.length > 0) {
      const imageObj = responseMessage.images[0];
      
      // 检查 image_url 对象
      if (imageObj.image_url) {
        if (typeof imageObj.image_url === 'string') {
          // 直接是字符串
          if (imageObj.image_url.startsWith('http')) {
            generatedImageUrl = imageObj.image_url;
          } else if (imageObj.image_url.startsWith('data:image/')) {
            generatedImageData = imageObj.image_url;
          }
        } else if (imageObj.image_url.url) {
          // 是对象，有 url 属性
          if (imageObj.image_url.url.startsWith('http')) {
            generatedImageUrl = imageObj.image_url.url;
          } else if (imageObj.image_url.url.startsWith('data:image/')) {
            generatedImageData = imageObj.image_url.url;
          }
        }
      }
    }

    console.log('提取的图片 URL:', generatedImageUrl);
    console.log('提取的图片数据:', generatedImageData ? '有 base64 数据' : '无');

    // 返回结果
    if (generatedImageUrl || generatedImageData) {
      return NextResponse.json({
        success: true,
        type: 'image',
        imageUrl: generatedImageUrl,
        imageData: generatedImageData,
        message: responseMessage.content || '图片生成成功'
      });
    } else {
      // 如果没有图片，返回文本内容
      return NextResponse.json({
        success: true,
        type: 'text',
        message: responseMessage.content || JSON.stringify(responseMessage),
        warning: 'API 返回了文本而不是图片。'
      });
    }

  } catch (error: any) {
    console.error('API 错误详情:', error);
    console.error('错误堆栈:', error.stack);
    console.error('错误响应:', error.response?.data);
    
    return NextResponse.json(
      { 
        error: '处理图片时出错',
        details: error.message,
        errorType: error.constructor.name,
        apiError: error.response?.data
      },
      { status: 500 }
    );
  }
}
