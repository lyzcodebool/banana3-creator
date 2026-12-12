import { Trash2 } from 'lucide-react'
import { useAppStore } from '../stores/settings'

export function HistoryRail() {
  const history = useAppStore((s) => s.history)
  const clear = useAppStore((s) => s.clearHistory)

  if (history.length === 0) return null

  return (
    <section className="panel rise p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold">最近创作</h3>
          <p className="text-xs text-[var(--cream-dim)]">保存在本机，最多约 24 条</p>
        </div>
        <button className="btn btn-ghost !py-2 text-xs" onClick={clear}>
          <Trash2 size={14} />
          清空
        </button>
      </div>
      <div className="scrollbar-thin flex gap-3 overflow-x-auto pb-1">
        {history.map((item) => (
          <a
            key={item.id}
            href={item.url.startsWith('http') || item.url.startsWith('data:') ? item.url : undefined}
            target="_blank"
            rel="noreferrer"
            className="group relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-[var(--line)]"
            title={item.prompt}
          >
            {item.url.startsWith('http') || item.url.startsWith('data:') ? (
              <img src={item.url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center bg-black/30 p-2 text-center text-[10px] text-[var(--cream-dim)]">
                已归档
              </div>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1.5 py-1 text-[10px] text-[var(--cream)] opacity-0 transition group-hover:opacity-100">
              {item.mode}
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
