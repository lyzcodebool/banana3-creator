/**
 * Banana 3 client
 * - OpenAI Images：适配各中转站 / 网关的 `POST /v1/images/generations`
 * - Google 原生：`POST /v1beta/models/{model}:generateContent`
 * 字段对齐香蕉 3（image_size / aspect_ratio / background / task 等）。
 * 不内置供应商域名；由用户配置 Base URL + Token。
 */

import type {
  GenerateParams,
  ImagesGenerationsResponse,
  Settings,
} from '../types'

export class Banana3ApiError extends Error {
  status: number
  body: unknown

  constructor(message: string, status: number, body?: unknown) {
    super(message)
    this.name = 'Banana3ApiError'
    this.status = status
    this.body = body
  }
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, '')
}

function assertSettings(settings: Settings) {
  if (!settings.baseUrl.trim()) {
    throw new Banana3ApiError('请先在设置中填写 Base URL', 0)
  }
  if (!settings.apiKey.trim()) {
    throw new Banana3ApiError('请先在设置中填写 API Token', 0)
  }
}

function mimeFromFormat(fmt: GenerateParams['outputFormat']): string {
  if (fmt === 'jpeg') return 'image/jpeg'
  if (fmt === 'webp') return 'image/webp'
  return 'image/png'
}

function parseDataUrl(dataUrl: string): { mime: string; data: string } | null {
  const m = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim())
  if (!m) return null
  return { mime: m[1], data: m[2] }
}

export function buildGenerationsBody(
  settings: Settings,
  params: GenerateParams,
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model: settings.model.trim() || 'gemini-nano-banana-3',
  }

  const task = params.task?.trim()
  const isUpscale = task === 'UPSCALE'

  if (isUpscale) {
    body.task = 'UPSCALE'
    body.image_size = params.imageSize
    if (params.image) body.image = params.image
    if (params.outputFormat) body.output_format = params.outputFormat
    return body
  }

  if (params.prompt.trim()) body.prompt = params.prompt.trim()
  body.image_size = params.imageSize
  body.aspect_ratio = params.aspectRatio
  body.n = Math.min(Math.max(params.n || 1, 1), 4)

  if (params.background === 'TRANSPARENT') {
    body.background = 'TRANSPARENT'
    body.output_format = params.outputFormat || 'png'
  } else if (params.outputFormat) {
    body.output_format = params.outputFormat
  }

  if (task) body.task = task
  if (params.image) body.image = params.image

  if (params.referenceImages && params.referenceImages.length > 0) {
    const all = [
      ...(params.image ? [params.image] : []),
      ...params.referenceImages,
    ]
    body.images = all
    if (!body.image && all[0]) body.image = all[0]
  }

  return body
}

/** Google 原生 generateContent 请求体 */
export function buildGoogleNativeBody(params: GenerateParams): Record<string, unknown> {
  const parts: Array<Record<string, unknown>> = []
  const task = params.task?.trim()
  const isUpscale = task === 'UPSCALE'

  if (!isUpscale && params.prompt.trim()) {
    parts.push({ text: params.prompt.trim() })
  }

  const images = [
    ...(params.image ? [params.image] : []),
    ...(params.referenceImages || []),
  ]
  for (const img of images) {
    const parsed = parseDataUrl(img)
    if (parsed) {
      parts.push({
        inlineData: {
          mimeType: parsed.mime,
          data: parsed.data,
        },
      })
    } else if (/^https?:\/\//i.test(img)) {
      // 部分中转支持 fileData / 直接 URL；原生侧更常见 inlineData。
      // 这里用 text 附带 URL 作为兜底说明，同时尝试 fileUri 形态。
      parts.push({
        fileData: {
          mimeType: 'image/jpeg',
          fileUri: img,
        },
      })
    }
  }

  const imageConfig: Record<string, unknown> = {
    imageSize: params.imageSize,
  }
  if (!isUpscale) {
    imageConfig.aspectRatio = params.aspectRatio
  }
  if (params.background === 'TRANSPARENT') {
    imageConfig.background = 'TRANSPARENT'
  }
  if (task) imageConfig.task = task

  const mime = mimeFromFormat(
    params.background === 'TRANSPARENT' ? 'png' : params.outputFormat,
  )

  return {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig,
      responseFormat: {
        image: { mimeType: mime },
      },
    },
  }
}

function extractGoogleUrls(json: unknown, fallbackMime: string): string[] {
  const urls: string[] = []
  const root = json as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string }
          text?: string
        }>
      }
    }>
    error?: { message?: string }
  }

  for (const cand of root.candidates || []) {
    for (const part of cand.content?.parts || []) {
      const data = part.inlineData?.data
      if (data) {
        const mime = part.inlineData?.mimeType || fallbackMime
        urls.push(`data:${mime};base64,${data}`)
      }
    }
  }
  return urls
}

async function requestJson(
  url: string,
  settings: Settings,
  body: unknown,
  signal?: AbortSignal,
): Promise<{ status: number; json: unknown; text: string }> {
  const controller = new AbortController()
  const timer = window.setTimeout(
    () => controller.abort(),
    settings.timeoutMs || 180000,
  )
  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${settings.apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (err) {
    window.clearTimeout(timer)
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Banana3ApiError('请求超时或已取消，可在设置中调大超时时间', 0)
    }
    throw new Banana3ApiError(
      err instanceof Error ? err.message : '网络请求失败',
      0,
    )
  }
  window.clearTimeout(timer)

  const text = await res.text()
  let json: unknown = {}
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    throw new Banana3ApiError(
      `响应不是 JSON（HTTP ${res.status}）：${text.slice(0, 200)}`,
      res.status,
      text,
    )
  }
  return { status: res.status, json, text }
}

export async function generateImages(
  settings: Settings,
  params: GenerateParams,
  signal?: AbortSignal,
): Promise<{ urls: string[]; raw: unknown }> {
  assertSettings(settings)

  if (params.task === 'UPSCALE' && !params.image) {
    throw new Banana3ApiError('超分模式需要上传或粘贴输入图片', 0)
  }
  if (params.task !== 'UPSCALE' && !params.prompt.trim() && !params.image) {
    throw new Banana3ApiError('请填写提示词或上传参考图', 0)
  }

  const base = normalizeBaseUrl(settings.baseUrl)
  const protocol = settings.protocol || 'openai'
  const model = encodeURIComponent(settings.model.trim() || 'gemini-nano-banana-3')

  if (protocol === 'google') {
    const body = buildGoogleNativeBody(params)
    const url = `${base}/v1beta/models/${model}:generateContent`
    const { status, json } = await requestJson(url, settings, body, signal)
    const errMsg =
      (json as { error?: { message?: string } }).error?.message ||
      (json as { message?: string }).message
    if (status >= 400) {
      throw new Banana3ApiError(
        String(errMsg || `请求失败 HTTP ${status}`),
        status,
        json,
      )
    }
    const urls = extractGoogleUrls(json, mimeFromFormat(params.outputFormat))
    if (urls.length === 0) {
      throw new Banana3ApiError('成功响应但未返回图片数据', status, json)
    }
    return { urls, raw: json }
  }

  const body = buildGenerationsBody(settings, params)
  const { status, json } = await requestJson(
    `${base}/v1/images/generations`,
    settings,
    body,
    signal,
  )
  const parsed = json as ImagesGenerationsResponse
  if (status >= 400) {
    const msg =
      parsed.error?.message ||
      (parsed as { message?: string }).message ||
      `请求失败 HTTP ${status}`
    throw new Banana3ApiError(String(msg), status, json)
  }

  const urls: string[] = []
  for (const item of parsed.data || []) {
    if (item.url) urls.push(item.url)
    else if (item.b64_json) {
      urls.push(
        `data:${mimeFromFormat(params.outputFormat)};base64,${item.b64_json}`,
      )
    }
  }
  if (urls.length === 0) {
    throw new Banana3ApiError('成功响应但未返回图片数据', status, json)
  }
  return { urls, raw: json }
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })
}

export function endpointHint(settings: Settings): string {
  const base = settings.baseUrl.replace(/\/+$/, '') || '{BaseURL}'
  const model = settings.model.trim() || 'gemini-nano-banana-3'
  if (settings.protocol === 'google') {
    return `${base}/v1beta/models/${model}:generateContent`
  }
  return `${base}/v1/images/generations`
}
