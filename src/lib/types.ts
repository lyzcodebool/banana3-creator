export type ImageSize = '1K' | '2K' | '4K' | '8K'

export type AspectRatio =
  | '1:1'
  | '2:3'
  | '3:2'
  | '3:4'
  | '4:3'
  | '4:5'
  | '5:4'
  | '9:16'
  | '16:9'
  | '21:9'

export type WorkMode =
  | 'generate'
  | 'transparent'
  | 'upscale'
  | 'enhance'
  | 'layers'
  | 'reference'

export type BackgroundMode = 'OPAQUE' | 'TRANSPARENT'

/** openai = 中转站常见 OpenAI Images；google = Gemini 原生 generateContent */
export type ApiProtocol = 'openai' | 'google'

export interface Settings {
  baseUrl: string
  apiKey: string
  model: string
  timeoutMs: number
  protocol: ApiProtocol
}

export interface GenerateParams {
  prompt: string
  imageSize: ImageSize
  aspectRatio: AspectRatio
  background: BackgroundMode
  outputFormat: 'png' | 'jpeg' | 'webp'
  n: number
  task?: 'UPSCALE' | 'SVG_LAYERING' | ''
  /** URL or data URL */
  image?: string
  /** Extra reference images (OpenAI images field as array when supported; we fold into image + prompt context) */
  referenceImages?: string[]
}

export interface GeneratedImage {
  id: string
  url: string
  b64?: string
  createdAt: number
  mode: WorkMode
  prompt: string
  meta: Partial<GenerateParams>
}

export interface ImagesGenerationsResponse {
  created?: number
  data?: Array<{
    url?: string
    b64_json?: string
    revised_prompt?: string
  }>
  error?: {
    message?: string
    type?: string
    code?: string
  }
}
