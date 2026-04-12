import React, { useState, useRef } from 'react'
import {
  Upload,
  X,
  Zap,
  Image as ImageIcon,
  Send,
  Loader2,
  CheckCircle2,
  Copy,
} from 'lucide-react'
import { motion } from 'framer-motion'

const App: React.FC = () => {
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [ideaText, setIdeaText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setImages((prev) => [...prev, ...newFiles])

      const newPreviews = newFiles.map((file) => URL.createObjectURL(file))
      setPreviews((prev) => [...prev, ...newPreviews])
    }
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleGenerate = async () => {
    if (images.length === 0) {
      setError('请至少上传一张图片')
      return
    }
    if (!ideaText.trim()) {
      setError('请输入你的创作意图')
      return
    }

    setLoading(true)
    setError(null)
    setResult('')

    const formData = new FormData()
    formData.append('idea_text', ideaText)
    images.forEach((image) => {
      formData.append('images', image)
    })

    try {
      // 注意：这里需要根据实际后端地址调整。
      const response = await fetch('/api/v1/xhs/notes/report', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.message || '生成失败')
      }

      const data = await response.json()

      // 模拟流式展示效果（前端打字机）
      const fullText =
        typeof data.data.report === 'string'
          ? data.data.report
          : JSON.stringify(data.data.report, null, 2)
      let currentText = ''
      const words = fullText.split('')

      for (let i = 0; i < words.length; i++) {
        currentText += words[i]
        setResult(currentText)
        // 模拟打字机速度
        await new Promise((resolve) => setTimeout(resolve, 5))

        // 自动滚动到底部
        if (resultRef.current) {
          resultRef.current.scrollTop = resultRef.current.scrollHeight
        }
      }
    } catch (err: any) {
      setError(err.message || '发生错误')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result)
    alert('内容已复制到剪贴板')
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#ff2442] rounded-lg flex items-center justify-center">
              <Zap className="text-white w-5 h-5 fill-current" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              小红书爆款生成器
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Input */}
        <div className="space-y-6">
          <section className="xhs-card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#ff2442]" />
              上传素材图 ({images.length})
            </h3>

            <div className="grid grid-cols-3 gap-3 mb-4">
              {previews.map((src, idx) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={src}
                  className="relative aspect-square rounded-xl overflow-hidden group border border-gray-100"
                >
                  <img
                    src={src}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
              <label className="aspect-square border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#ff2442] hover:bg-red-50 transition-all text-gray-400 hover:text-[#ff2442]">
                <Upload className="w-6 h-6 mb-1" />
                <span className="text-xs">添加图片</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            </div>
          </section>

          <section className="xhs-card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-[#ff2442]" />
              创作意图
            </h3>
            <textarea
              value={ideaText}
              onChange={(e) => setIdeaText(e.target.value)}
              placeholder="描述你想生成的笔记主题、风格或具体需求（例如：写一篇复古风的探店笔记）"
              className="w-full h-32 p-4 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-[#ff2442] focus:ring-0 outline-none transition-all resize-none"
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 bg-red-50 text-red-500 text-sm rounded-lg border border-red-100"
              >
                {error}
              </motion.div>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`w-full mt-6 py-3 rounded-full font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                loading
                  ? 'bg-gray-400'
                  : 'bg-[#ff2442] hover:bg-[#e01d3a] hover:shadow-red-200'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> AI 生成中...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 fill-current" /> 立即生成爆款笔记
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: Output */}
        <div className="space-y-6">
          <section className="xhs-card flex flex-col min-h-[500px] h-[calc(100vh-160px)] sticky top-24">
            <div className="p-4 border-b flex items-center justify-between bg-white">
              <h3 className="font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                生成内容推荐
              </h3>
              {result && (
                <button
                  onClick={copyToClipboard}
                  className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                  title="全部复制"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>

            <div
              ref={resultRef}
              className="flex-1 p-6 overflow-y-auto bg-white"
            >
              {!result && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-gray-300">
                  <Zap className="w-12 h-12 mb-4 opacity-20" />
                  <p>在左侧填写信息开启 AI 创作</p>
                </div>
              )}

              {loading && !result && (
                <div className="space-y-4">
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4"></div>
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-1/2"></div>
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-5/6"></div>
                </div>
              )}

              <div className="prose prose-sm max-w-none whitespace-pre-wrap text-gray-800 leading-relaxed font-sans">
                {result}
                {loading && (
                  <span className="inline-block w-1.5 h-4 bg-[#ff2442] ml-1 animate-pulse align-middle" />
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
