import type { WorkMode } from '../lib/types'

export const MODES: { id: WorkMode; label: string; tip: string }[] = [
  { id: 'generate', label: '文生图', tip: '最高 8K · 可选画幅' },
  { id: 'transparent', label: '透明贴纸', tip: 'TRANSPARENT + PNG' },
  { id: 'reference', label: '参考图生', tip: '图 + 提示词' },
  { id: 'enhance', label: '增强修复', tip: '提清晰 · 保构图' },
  { id: 'upscale', label: '直超分', tip: 'task: UPSCALE' },
  { id: 'layers', label: '多图层', tip: '提示词拆层' },
]

export function ModeSelect({
  value,
  onChange,
}: {
  value: WorkMode
  onChange: (m: WorkMode) => void
}) {
  return (
    <label className="flex w-full max-w-md items-center gap-2.5 sm:w-auto sm:min-w-[280px]">
      <span className="shrink-0 text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
        类型
      </span>
      <select
        className="field !py-2.5"
        value={value}
        onChange={(e) => onChange(e.target.value as WorkMode)}
      >
        {MODES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label} · {m.tip}
          </option>
        ))}
      </select>
    </label>
  )
}
