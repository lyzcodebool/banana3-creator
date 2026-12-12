import {
  Download,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Banana3ApiError, generateImages } from '../lib/api/banana3'
import type {
  AspectRatio,
  GenerateParams,
  GeneratedImage,
  ImageSize,
  WorkMode,
} from '../lib/types'
import { useAppStore } from '../stores/settings'
import { ImageDrop } from './ImageDrop'
import { ModeSelect } from './ModeTabs'

const SIZES: ImageSize[] = ['1K', '2K', '4K', '8K']
const RATIOS: AspectRatio[] = [
  '1:1',
  '16:9',
  '9:16',
  '4:3',
  '3:4',
  '3:2',
  '2:3',
  '21:9',
]

const MODE_HINT: Record<WorkMode, string> = {
  generate: '直接描述画面。可开到 8K，适合海报、场景、产品主视觉。',
  transparent: '自动开启透明背景并建议 PNG，适合贴纸、图标、抠图合成。',
  reference: '上传参考图 + 提示词，保持主体或风格一致地再创作。',
  enhance: '图 + 文案增强清晰度/细节，不要勾选 UPSCALE。',
  upscale: '只传图、不写提示、不设画幅；task=UPSCALE 直超分。',
  layers: '在提示词里写清前景/中景/背景拆层；可能返回多张。',
}

const LAYER_PRESET =
  '将画面拆为可独立编辑的图层：1) 主体人物 2) 前景道具 3) 中景环境 4) 背景天空与光效。每一层边缘干净、可叠加，电影级光影。'

export function Workbench() {
  const settings = useAppStore((s) => s.settings)
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen)
  const pushHistory = useAppStore((s) => s.pushHistory)

  const [mode, setMode] = useState<WorkMode>('generate')
  const [prompt, setPrompt] = useState('')
  const [imageSize, setImageSize] = useState<ImageSize>('2K')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1')
  const [outputFormat, setOutputFormat] = useState<'png' | 'jpeg' | 'webp'>(
    'png',
  )
  const [n, setN] = useState(1)
  const [image, setImage] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState<GeneratedImage[]>([])
  const [preview, setPreview] = useState<GeneratedImage | null>(null)

  const needsImage = mode === 'upscale' || mode === 'enhance' || mode === 'reference'
  const hidePrompt = mode === 'upscale'
  const hideAspect = mode === 'upscale'

  const ready = useMemo(
    () => Boolean(settings.baseUrl.trim() && settings.apiKey.trim()),
    [settings],
  )

  function applyModeDefaults(next: WorkMode) {
    setMode(next)
    setError('')
    if (next === 'transparent') {
      setOutputFormat('png')
    }
    if (next === 'upscale') {
      setPrompt('')
      setImageSize('8K')
    }
    if (next === 'layers' && !prompt.trim()) {
      setPrompt(LAYER_PRESET)
    }
  }

  async function onGenerate() {
    setError('')
    if (!ready) {
      setSettingsOpen(true)
      setError('请先配置 Base URL 与 Token')
      return
    }

    const params: GenerateParams = {
      prompt,
      imageSize,
      aspectRatio,
      background: mode === 'transparent' ? 'TRANSPARENT' : 'OPAQUE',
      outputFormat: mode === 'transparent' ? 'png' : outputFormat,
      n: mode === 'upscale' ? 1 : n,
      image,
      task: mode === 'upscale' ? 'UPSCALE' : '',
    }

    setLoading(true)
    try {
      const { urls } = await generateImages(settings, params)
      const items: GeneratedImage[] = urls.map((url, i) => ({
        id: `${Date.now()}-${i}`,
        url,
        createdAt: Date.now(),
        mode,
        prompt: params.prompt,
        meta: params,
      }))
      setResults(items)
      pushHistory(items)
      setPreview(items[0] || null)
    } catch (err) {
      const msg =
        err instanceof Banana3ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : '生成失败'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <section className="panel rise space-y-3.5 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1 text-[10px] font-bold tracking-[0.16em] text-[var(--banana)] uppercase">
              Studio
            </div>
            <h2 className="font-display text-xl font-semibold sm:text-2xl">创作面板</h2>
          </div>
          <ModeSelect value={mode} onChange={applyModeDefaults} />
        </div>
        <p className="text-xs leading-relaxed text-[var(--cream-dim)] sm:text-sm">
          {MODE_HINT[mode]}
        </p>

        {!hidePrompt ? (
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
                提示词
              </span>
              {mode === 'layers' ? (
                <button
                  type="button"
                  className="text-xs text-[var(--banana)]"
                  onClick={() => setPrompt(LAYER_PRESET)}
                >
                  填入拆层模板
                </button>
              ) : null}
            </div>
            <textarea
              className="field min-h-[88px] resize-y"
              placeholder="描述主体、场景、镜头、材质与光影…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </label>
        ) : (
          <div className="rounded-2xl border border-[var(--line)] bg-black/20 px-4 py-3 text-sm text-[var(--cream-dim)]">
            直超分模式：<strong className="text-[var(--cream)]">不要填写提示词</strong>
            ，也不要设置画幅。只需上传图片并选择目标分辨率。
          </div>
        )}

        {needsImage ? (
          <ImageDrop
            label={mode === 'upscale' ? '输入图片（必填）' : '参考 / 输入图片'}
            value={image}
            onChange={setImage}
            required
          />
        ) : (
          <ImageDrop
            label="可选参考图"
            value={image}
            onChange={setImage}
          />
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              分辨率
            </span>
            <select
              className="field"
              value={imageSize}
              onChange={(e) => setImageSize(e.target.value as ImageSize)}
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          {!hideAspect ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
                画幅比例
              </span>
              <select
                className="field"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
              >
                {RATIOS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="flex items-end text-xs text-[var(--cream-dim)]">
              直超分不传画幅比例
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              输出格式
            </span>
            <select
              className="field"
              value={outputFormat}
              onChange={(e) =>
                setOutputFormat(e.target.value as 'png' | 'jpeg' | 'webp')
              }
              disabled={mode === 'transparent'}
            >
              <option value="png">png（透明推荐）</option>
              <option value="jpeg">jpeg</option>
              <option value="webp">webp</option>
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              张数 n
            </span>
            <select
              className="field"
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              disabled={mode === 'upscale'}
            >
              {[1, 2, 3, 4].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error ? (
          <div className="rounded-2xl border border-[rgba(239,123,106,0.35)] bg-[rgba(239,123,106,0.1)] px-4 py-3 text-sm text-[#ffc5bc]">
            {error}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            className="btn btn-primary min-w-[160px]"
            disabled={loading}
            onClick={() => void onGenerate()}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                生成中…
              </>
            ) : (
              <>
                <Wand2 size={18} />
                开始创作
              </>
            )}
          </button>
          {!ready ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setSettingsOpen(true)}
            >
              <Sparkles size={16} />
              先配置接口
            </button>
          ) : (
            <span className="text-xs text-[var(--cream-dim)]">
              模型 <code className="text-[var(--banana)]">{settings.model}</code>
            </span>
          )}
        </div>
      </section>

      <section className="panel rise space-y-3.5 p-4 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="mb-1 text-[10px] font-bold tracking-[0.16em] text-[var(--banana)] uppercase">
              Results
            </div>
            <h2 className="font-display text-xl font-semibold sm:text-2xl">成片预览</h2>
          </div>
          {preview ? (
            <a
              className="btn btn-ghost !py-2"
              href={preview.url}
              download={`banana3-${preview.id}.png`}
              target="_blank"
              rel="noreferrer"
            >
              <Download size={16} />
              下载
            </a>
          ) : null}
        </div>

        <div className="checker relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] lg:min-h-[360px]">
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-[var(--cream-dim)]">
              <Loader2 className="animate-spin text-[var(--banana)]" size={28} />
              <p className="text-sm">同步生成中，高分辨率可能需要更久…</p>
            </div>
          ) : preview ? (
            <img
              src={preview.url}
              alt="result"
              className="max-h-[520px] w-full object-contain"
            />
          ) : (
            <div className="px-6 text-center text-sm text-[var(--cream-dim)]">
              还没有成片。选好模式后点「开始创作」。
            </div>
          )}
        </div>

        {results.length > 1 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`overflow-hidden rounded-xl border ${
                  preview?.id === item.id
                    ? 'border-[var(--banana)]'
                    : 'border-[var(--line)]'
                }`}
                onClick={() => setPreview(item)}
              >
                <img src={item.url} alt="" className="aspect-square object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}
