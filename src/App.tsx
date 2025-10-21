import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Copy, Check } from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import parseLLMJson from '@/utils/jsonParser'

interface GeneratedContent {
  result: string
  content_type: 'blog' | 'summary' | 'story'
  word_count: string
  confidence: number
  metadata: {
    processing_time: string
    content_quality: 'high' | 'medium' | 'low'
    tone_applied: string
    sections_included: string[]
  }
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [contentType, setContentType] = useState('blog')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GeneratedContent | null>(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const message = `Generate ${contentType} content from this prompt: "${prompt}"`
      const response = await callAIAgent(message, '68f7866dcbdb4ac4ccaeaa26')

      if (response && response.response) {
        const parsedData = parseLLMJson(response.response, null)

        if (parsedData) {
          const validatedContent: GeneratedContent = {
            result: parsedData.result || '',
            content_type: ['blog', 'summary', 'story'].includes(parsedData.content_type)
              ? parsedData.content_type
              : 'blog',
            word_count: parsedData.word_count || '0',
            confidence: typeof parsedData.confidence === 'number'
              ? parsedData.confidence
              : 0.8,
            metadata: {
              processing_time: parsedData.metadata?.processing_time || 'N/A',
              content_quality: ['high', 'medium', 'low'].includes(parsedData.metadata?.content_quality)
                ? parsedData.metadata.content_quality
                : 'medium',
              tone_applied: parsedData.metadata?.tone_applied || 'professional',
              sections_included: Array.isArray(parsedData.metadata?.sections_included)
                ? parsedData.metadata.sections_included
                : []
            }
          }
          setResult(validatedContent)
        }
      }
    } catch (err) {
      setError('Failed to generate content. Please try again.')
      console.error('Generation error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (result?.result) {
      navigator.clipboard.writeText(result.result)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-light tracking-tight text-gray-900">
              Content Generator
            </h1>
            <p className="text-gray-600 text-base font-light">
              Create high-quality content with AI
            </p>
          </div>

          {/* Input Form */}
          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="pt-6">
              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="prompt" className="text-sm font-medium text-gray-700">
                    Your Prompt
                  </label>
                  <Input
                    id="prompt"
                    placeholder="Enter your content prompt..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-24 p-4 text-base border-gray-200 focus:border-gray-900"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="content-type" className="text-sm font-medium text-gray-700">
                    Content Type
                  </label>
                  <Select value={contentType} onValueChange={setContentType}>
                    <SelectTrigger id="content-type" className="border-gray-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blog">Blog Post</SelectItem>
                      <SelectItem value="summary">Summary</SelectItem>
                      <SelectItem value="story">Story</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 bg-gray-900 hover:bg-gray-800 text-white font-medium"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <Spinner className="w-4 h-4" />
                      <span>Generating...</span>
                    </div>
                  ) : (
                    'Generate Content'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Result Card */}
          {result && (
            <Card className="border border-gray-200 shadow-sm animate-fade-in">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      Generated {result.content_type.charAt(0).toUpperCase() + result.content_type.slice(1)}
                    </CardTitle>
                    <CardDescription className="space-y-1">
                      <p className="text-sm text-gray-600">
                        Word count: {result.word_count} |
                        Quality: {result.metadata.content_quality} |
                        Confidence: {(result.confidence * 100).toFixed(0)}%
                      </p>
                      {result.metadata.processing_time !== 'N/A' && (
                        <p className="text-xs text-gray-500">
                          Processing time: {result.metadata.processing_time}
                        </p>
                      )}
                    </CardDescription>
                  </div>
                  <Button
                    onClick={handleCopy}
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-900"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-sm">
                    {result.result}
                  </p>
                </div>

                {result.metadata.sections_included.length > 0 && (
                  <div className="space-y-2 pt-4 border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-700">Sections Included:</p>
                    <div className="flex flex-wrap gap-2">
                      {result.metadata.sections_included.map((section, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                        >
                          {section}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {result.metadata.tone_applied && (
                  <div className="space-y-1 pt-2 text-xs text-gray-600">
                    <p>
                      <span className="font-medium">Tone:</span> {result.metadata.tone_applied}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {!result && !loading && (
            <div className="text-center py-12">
              <p className="text-gray-400 text-sm">
                Enter a prompt and select a content type to generate
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}

export default App
