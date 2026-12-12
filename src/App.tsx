import { KeyRound, Banana } from 'lucide-react'
import { HistoryRail } from './components/HistoryRail'
import { SettingsModal } from './components/SettingsModal'
import { Workbench } from './components/Workbench'
import { useAppStore } from './stores/settings'

export default function App() {
  const setOpen = useAppStore((s) => s.setSettingsOpen)
  const settings = useAppStore((s) => s.settings)
  const connected = Boolean(settings.baseUrl && settings.apiKey)

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
        <div className="rise flex min-w-0 items-center gap-3">
          <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--line)] bg-black/25 px-3 py-1 text-xs font-semibold text-[var(--banana)]">
            <Banana size={14} />
            Banana 3
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl font-semibold leading-tight text-[var(--cream)] sm:text-2xl">
              创作工作台
            </h1>
            <p className="truncate text-xs text-[var(--cream-dim)] sm:text-sm">
              8K · 透明底 · 超分 · 参考图 · 拆层 · 自配 Base URL / Token
            </p>
          </div>
        </div>

        <div className="rise flex flex-wrap items-center gap-2" style={{ animationDelay: '80ms' }}>
          <div
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              connected
                ? 'border-[rgba(125,207,138,0.35)] bg-[rgba(125,207,138,0.1)] text-[var(--ok)]'
                : 'border-[var(--line)] bg-black/20 text-[var(--cream-dim)]'
            }`}
          >
            {connected ? '已配置连接' : '未配置连接'}
          </div>
          <button className="btn btn-primary !py-2" onClick={() => setOpen(true)}>
            <KeyRound size={16} />
            接口设置
          </button>
        </div>
      </header>

      <Workbench />
      <div className="mt-5">
        <HistoryRail />
      </div>

      <footer className="mt-4 pb-3 text-center text-[11px] text-[var(--cream-dim)]">
        Token 仅存本机 · 
        <code className="mx-1 text-[var(--banana)]">/v1/images/generations</code>
      </footer>

      <SettingsModal />
    </div>
  )
}
