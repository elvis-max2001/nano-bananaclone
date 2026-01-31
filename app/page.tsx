"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Upload, Sparkles, Zap, ImageIcon, Users, Star } from "lucide-react"

export default function HomePage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [prompt, setPrompt] = useState("")
  const [generatedResult, setGeneratedResult] = useState<string | null>(null)
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null)
  const [resultType, setResultType] = useState<'image' | 'analysis' | 'text' | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleGenerate = async () => {
    if (!selectedImage || !prompt) {
      setError("请先上传图片并输入提示词")
      return
    }

    setIsGenerating(true)
    setError(null)
    setGeneratedResult(null)
    setGeneratedImageUrl(null)
    setResultType(null)

    try {
      console.log('发送请求到 API...')
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: selectedImage,
          prompt: prompt,
        }),
      })

      console.log('收到响应，状态:', response.status)
      const data = await response.json()
      console.log('响应数据:', data)

      if (!response.ok) {
        throw new Error(data.error || "生成失败")
      }

      // 检查返回的数据类型
      if (data.type === 'image' && (data.imageUrl || data.imageData)) {
        console.log('收到生成的图片')
        // 优先使用 imageData (base64)，其次使用 imageUrl
        setGeneratedImageUrl(data.imageData || data.imageUrl)
        setResultType('image')
        if (data.warning) {
          setError(data.warning)
        }
      } else if (data.type === 'text' && data.message) {
        console.log('收到文本响应（非图片）:', data.message)
        setGeneratedResult(data.message)
        setResultType('analysis')
        if (data.warning) {
          setError(data.warning)
        }
      } else if (data.type === 'analysis' && data.message) {
        console.log('收到分析结果:', data.message)
        setGeneratedResult(data.message)
        setResultType('analysis')
        if (data.error) {
          setError(data.error)
        }
      } else if (data.message) {
        console.log('设置生成结果:', data.message)
        setGeneratedResult(data.message)
        setResultType('analysis')
      } else {
        console.error('没有返回有效内容')
        setError("API 返回了空结果")
      }
    } catch (err: any) {
      console.error('生成错误:', err)
      setError(err.message || "生成时出现错误")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-lg z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-3xl">🍌</div>
            <span className="text-xl font-bold text-banana">BananaAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-foreground/70 hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#showcase" className="text-sm text-foreground/70 hover:text-foreground transition-colors">
              Showcase
            </a>
            <a href="#testimonials" className="text-sm text-foreground/70 hover:text-foreground transition-colors">
              Reviews
            </a>
            <a href="#faq" className="text-sm text-foreground/70 hover:text-foreground transition-colors">
              FAQ
            </a>
          </nav>
          <Button className="bg-banana hover:bg-banana-dark text-banana-foreground">Get Started</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block mb-4 px-4 py-1.5 bg-banana/10 text-banana text-sm font-medium rounded-full">
            🍌 The AI that makes image editing a-peel-ing
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            Transform Any Image with Simple Text Prompts
          </h1>
          <p className="text-xl text-muted-foreground mb-8 text-pretty max-w-2xl mx-auto">
            BananaAI's advanced model delivers consistent character editing and scene preservation. Experience the
            future of AI image editing with natural language commands.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-banana hover:bg-banana-dark text-banana-foreground">
              <Sparkles className="w-4 h-4 mr-2" />
              Start Editing
            </Button>
            <Button size="lg" variant="outline">
              View Examples
            </Button>
          </div>
        </div>
      </section>

      {/* Image Editor Section */}
      <section id="editor" className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <Card className="p-8 bg-card border-banana/20">
            <h2 className="text-2xl font-bold mb-6">Try The AI Editor</h2>
            <p className="text-muted-foreground mb-8">
              Experience the power of BananaAI's natural language image editing. Transform any photo with simple text
              commands.
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Upload Section */}
              <div>
                <label className="block text-sm font-medium mb-3">Upload Image</label>
                <div className="border-2 border-dashed border-banana/30 rounded-lg p-8 text-center hover:border-banana/60 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    {selectedImage ? (
                      <img
                        src={selectedImage || "/placeholder.svg"}
                        alt="Uploaded"
                        className="max-h-64 mx-auto rounded-lg"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-banana/10 rounded-full flex items-center justify-center">
                          <Upload className="w-8 h-8 text-banana" />
                        </div>
                        <div>
                          <p className="font-medium">Click to upload image</p>
                          <p className="text-sm text-muted-foreground mt-1">Max 10MB</p>
                        </div>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Prompt Section */}
              <div>
                <label className="block text-sm font-medium mb-3">Main Prompt</label>
                <Textarea
                  placeholder="描述您想要如何编辑或转换图片... 例如：&#10;• 'Place the person in a snowy mountain landscape'（把人物放在雪山风景中）&#10;• 'Change the background to a sunset beach'（把背景改成日落海滩）&#10;• 'Make it look like a watercolor painting'（让它看起来像水彩画）&#10;• 'Add a magical fantasy atmosphere with glowing lights'（添加魔幻氛围和发光效果）"
                  className="min-h-[200px] resize-none"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                <Button 
                  className="w-full mt-4 bg-banana hover:bg-banana-dark text-banana-foreground" 
                  size="lg"
                  onClick={handleGenerate}
                  disabled={isGenerating || !selectedImage || !prompt}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  {isGenerating ? "生成中..." : "Generate Now"}
                </Button>
                {error && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">
                    {error}
                  </div>
                )}
              </div>
            </div>

            {/* Output Gallery */}
            {(generatedResult || generatedImageUrl || isGenerating) && (
              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">Output Gallery</h3>
                <Card className="p-6 bg-card/50 border-2 border-banana/20">
                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="w-16 h-16 border-4 border-banana border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-muted-foreground">AI 正在生成您的图片...</p>
                      <p className="text-sm text-muted-foreground mt-2">这可能需要 10-30 秒</p>
                    </div>
                  ) : resultType === 'image' && generatedImageUrl ? (
                    <div className="space-y-6">
                      {/* 对比展示：原图 vs 生成图 */}
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* 原始图片 */}
                        <div className="bg-muted/30 rounded-lg p-4">
                          <p className="text-sm font-medium mb-3 text-muted-foreground flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" />
                            原始图片
                          </p>
                          <img 
                            src={selectedImage || "/placeholder.svg"} 
                            alt="Original" 
                            className="w-full h-auto rounded-lg border-2 border-muted"
                          />
                        </div>
                        
                        {/* 生成的图片 */}
                        <div className="bg-gradient-to-br from-banana/10 to-purple-500/10 rounded-lg p-4 border-2 border-banana/30">
                          <p className="text-sm font-medium mb-3 text-banana flex items-center gap-2">
                            <Sparkles className="w-5 h-5" />
                            AI 生成结果
                          </p>
                          <img 
                            src={generatedImageUrl} 
                            alt="Generated" 
                            className="w-full h-auto rounded-lg border-2 border-banana/50"
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Sparkles className="w-4 h-4 text-banana" />
                          <span>由 Flux 1.1 Pro 提供支持</span>
                        </div>
                        <div className="text-muted-foreground">
                          提示词: "{prompt}"
                        </div>
                      </div>
                    </div>
                  ) : (resultType === 'analysis' || resultType === 'text') && generatedResult ? (
                    <div className="space-y-4">
                      {/* 显示原始图片 */}
                      <div className="bg-muted/30 rounded-lg p-4">
                        <p className="text-sm font-medium mb-3 text-banana flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" />
                          原始图片
                        </p>
                        <img 
                          src={selectedImage || "/placeholder.svg"} 
                          alt="Original" 
                          className="max-h-64 mx-auto rounded-lg border-2 border-banana/20"
                        />
                      </div>
                      
                      {/* API 响应内容 */}
                      <div className="bg-gradient-to-br from-banana/10 to-purple-500/10 rounded-lg p-6 border-2 border-banana/30">
                        <p className="text-sm font-medium mb-3 text-banana flex items-center gap-2">
                          <Sparkles className="w-5 h-5" />
                          API 响应内容
                        </p>
                        <div className="bg-background/80 rounded-lg p-4">
                          <p className="text-foreground whitespace-pre-wrap leading-relaxed">{generatedResult}</p>
                        </div>
                        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                          <p className="text-sm text-yellow-600 dark:text-yellow-400">
                            ⚠️ 注意：Gemini 2.5 Flash Image 返回了文本内容而不是图片。这个模型可能主要用于图片理解和分析，而非图片生成。
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Sparkles className="w-4 h-4 text-banana" />
                          <span>由 Gemini 2.5 Flash Image 提供支持</span>
                        </div>
                        <div className="text-muted-foreground">
                          提示词: "{prompt}"
                        </div>
                      </div>
                    </div>
                  ) : null}
                </Card>
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose BananaAI?</h2>
            <p className="text-lg text-muted-foreground">
              Revolutionize your photo editing with natural language understanding
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Sparkles className="w-6 h-6" />,
                title: "Natural Language Editing",
                description:
                  "Edit images using simple text prompts. BananaAI understands complex instructions like GPT for images",
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: "Character Consistency",
                description:
                  "Maintain perfect character details across edits. This model excels at preserving faces and identities",
              },
              {
                icon: <ImageIcon className="w-6 h-6" />,
                title: "Scene Preservation",
                description:
                  "Seamlessly blend edits with original backgrounds. Superior scene fusion compared to other models",
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: "One-Shot Editing",
                description:
                  "Perfect results in a single attempt. BananaAI solves one-shot image editing challenges effortlessly",
              },
              {
                icon: <ImageIcon className="w-6 h-6" />,
                title: "Multi-Image Context",
                description:
                  "Process multiple images simultaneously. Support for advanced multi-image editing workflows",
              },
              {
                icon: <Star className="w-6 h-6" />,
                title: "AI Content Creation",
                description:
                  "Create consistent AI influencers and content. Perfect for social media and marketing campaigns",
              },
            ].map((feature, idx) => (
              <Card key={idx} className="p-6 hover:shadow-lg transition-shadow bg-card">
                <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center text-banana mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section id="showcase" className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Lightning-Fast AI Creations</h2>
            <p className="text-lg text-muted-foreground">See what BananaAI generates in milliseconds</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                title: "Ultra-Fast Mountain Generation",
                subtitle: "Created in 0.8 seconds",
                query: "majestic snow-capped mountain peak at sunrise",
              },
              {
                title: "Instant Garden Creation",
                subtitle: "Complex scene in milliseconds",
                query: "lush botanical garden with exotic flowers",
              },
              {
                title: "Real-time Beach Synthesis",
                subtitle: "Photorealistic results instantly",
                query: "tropical beach with turquoise water and palm trees",
              },
              {
                title: "Rapid Aurora Generation",
                subtitle: "Advanced effects processed fast",
                query: "northern lights aurora borealis over snowy landscape",
              },
            ].map((item, idx) => (
              <Card key={idx} className="overflow-hidden group hover:shadow-xl transition-shadow">
                <div className="aspect-video bg-gradient-to-br from-banana/20 via-purple-500/20 to-blue-500/20 relative">
                  <img
                    src={`/.jpg?height=400&width=600&query=${item.query}`}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-banana text-banana-foreground px-3 py-1 rounded-full text-sm font-medium">
                    🍌 BananaAI Speed
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.subtitle}</p>
                </div>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button size="lg" className="bg-banana hover:bg-banana-dark text-banana-foreground">
              Try BananaAI Generator
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="container mx-auto px-4 py-20 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Creators Are Saying</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Sarah Chen",
                role: "Digital Creator",
                content:
                  "This editor completely changed my workflow. The character consistency is incredible - miles ahead of other tools!",
              },
              {
                name: "Marcus Johnson",
                role: "Content Specialist",
                content:
                  "Creating consistent AI content has never been easier. It maintains perfect details across all my edits!",
              },
              {
                name: "Elena Rodriguez",
                role: "Professional Editor",
                content:
                  "One-shot editing is basically solved with this tool. The scene blending is so natural and realistic!",
              },
            ].map((testimonial, idx) => (
              <Card key={idx} className="p-6 bg-card">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-banana text-banana" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left">What is BananaAI?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                BananaAI is a revolutionary AI image editing model that transforms photos using natural language
                prompts. It's currently one of the most powerful image editing models available, with exceptional
                consistency and superior performance for character editing and scene preservation.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left">How does it work?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Simply upload an image and describe your desired edits in natural language. The AI understands complex
                instructions like "place the person in a snowy mountain" or "change the background to a sunset beach".
                It processes your text prompt and generates perfectly edited images.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left">What makes BananaAI special?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                BananaAI excels in character consistency, scene blending, and one-shot editing. It preserves facial
                features and seamlessly integrates edits with backgrounds. It also supports multi-image context, making
                it ideal for creating consistent content and professional photography.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger className="text-left">Can I use it for commercial projects?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Yes! BananaAI is perfect for creating AI content, social media campaigns, and marketing materials. Many
                users leverage it for creating consistent branded content and product photography. The high-quality
                outputs are suitable for professional use.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5">
              <AccordionTrigger className="text-left">What types of edits can it handle?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                BananaAI handles complex edits including background changes, object placement, style transfers, and
                character modifications. It excels at understanding contextual instructions while maintaining
                photorealistic quality and perfect consistency across multiple images.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6">
              <AccordionTrigger className="text-left">How do I get started?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Getting started is easy! Simply upload your image using our editor above, enter a text prompt describing
                your desired edits, and watch as BananaAI transforms your photo with incredible accuracy and
                consistency. No technical expertise required!
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="text-2xl">🍌</div>
              <span className="font-bold text-banana">BananaAI</span>
            </div>
            <p className="text-sm text-muted-foreground">© 2025 BananaAI. Transform images with the power of AI.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
