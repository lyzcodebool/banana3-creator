import { ImagePlus, X } from 'lucide-react'
import { useRef } from 'react'
import { fileToDataUrl } from '../lib/api/banana3'

export function ImageDrop({
  label,
  value,
  onChange,
  required,
}: {
  label: string
  value?: string
  onChange: (v: string | undefined) => void
  required?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  async function onFile(file?: File | null) {
    if (!file) return
    const url = await fileToDataUrl(file)
    onChange(url)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
          {label}
          {required ? ' *' : ''}
        </span>
        {value ? (
          <button
            type="button"
            className="text-xs text-[var(--danger)]"
            onClick={() => onChange(undefined)}
          >
            清除
          </button>
        ) : null}
      </div>

      {value ? (
        <div className="relative overflow-hidden rounded-2xl border border-[var(--line)]">
          <div className="checker flex max-h-48 items-center justify-center">
            <img src={value} alt="参考图" className="max-h-48 object-contain" />
          </div>
          <button
            type="button"
            className="absolute right-2 top-2 rounded-full bg-black/55 p-1.5"
            onClick={() => onChange(undefined)}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[rgba(244,239,230,0.18)] bg-[rgba(0,0,0,0.2)] px-4 py-8 text-[var(--cream-dim)] transition hover:border-[rgba(245,197,24,0.45)]"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            void onFile(e.dataTransfer.files?.[0])
          }}
        >
          <ImagePlus size={22} className="text-[var(--banana)]" />
          <span className="text-sm">拖拽或点击上传图片</span>
          <span className="text-[11px]">也支持下方粘贴图片 URL / Data URL</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void onFile(e.target.files?.[0])}
      />

      <input
        className="field text-xs"
        placeholder="或粘贴 https://... / data:image/... "
        value={value?.startsWith('data:') ? '' : value || ''}
        onChange={(e) => onChange(e.target.value || undefined)}
      />
    </div>
  )
}
