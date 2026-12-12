import { Eye, EyeOff, Settings2, X } from 'lucide-react'
import { useState } from 'react'
import { endpointHint } from '../lib/api/banana3'
import type { ApiProtocol } from '../lib/types'
import { useAppStore } from '../stores/settings'

export function SettingsModal() {
  const open = useAppStore((s) => s.settingsOpen)
  const setOpen = useAppStore((s) => s.setSettingsOpen)
  const settings = useAppStore((s) => s.settings)
  const update = useAppStore((s) => s.updateSettings)
  const reset = useAppStore((s) => s.resetSettings)
  const [showKey, setShowKey] = useState(false)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-label="关闭"
        onClick={() => setOpen(false)}
      />
      <div className="panel relative z-10 w-full max-w-lg rise p-6 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 text-[var(--banana)]">
              <Settings2 size={18} />
              <span className="text-xs font-bold tracking-[0.14em] uppercase">
                Connection
              </span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--cream)]">
              连接设置
            </h2>
            <p className="mt-1 text-sm text-[var(--cream-dim)]">
              Base URL 与 Token 仅保存在本机浏览器，不会上传到第三方。适配各类中转站生图协议，也支持
              Google 原生协议。
            </p>
          </div>
          <button className="btn btn-ghost !p-2" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              协议
            </span>
            <select
              className="field"
              value={settings.protocol || 'openai'}
              onChange={(e) =>
                update({ protocol: e.target.value as ApiProtocol })
              }
            >
              <option value="openai">
                OpenAI Images（中转站 /v1/images/generations）
              </option>
              <option value="google">
                Google 原生（/v1beta/models/:generateContent）
              </option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              Base URL
            </span>
            <input
              className="field"
              placeholder="例如 https://api.example.com（不要末尾斜杠）"
              value={settings.baseUrl}
              onChange={(e) => update({ baseUrl: e.target.value })}
            />
            <span className="break-all text-[11px] text-[var(--cream-dim)]">
              最终请求：{endpointHint(settings)}
            </span>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              API Token
            </span>
            <div className="relative">
              <input
                className="field pr-12"
                type={showKey ? 'text' : 'password'}
                placeholder="sk-..."
                value={settings.apiKey}
                onChange={(e) => update({ apiKey: e.target.value })}
                autoComplete="off"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--cream-dim)]"
                onClick={() => setShowKey((v) => !v)}
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              模型 ID
            </span>
            <input
              className="field"
              value={settings.model}
              onChange={(e) => update({ model: e.target.value })}
              placeholder="gemini-nano-banana-3"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-[var(--cream-dim)]">
              超时（毫秒）
            </span>
            <input
              className="field"
              type="number"
              min={30000}
              step={10000}
              value={settings.timeoutMs}
              onChange={(e) =>
                update({ timeoutMs: Number(e.target.value) || 180000 })
              }
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button className="btn btn-ghost" onClick={reset}>
            恢复默认
          </button>
          <button className="btn btn-primary" onClick={() => setOpen(false)}>
            保存并关闭
          </button>
        </div>
      </div>
    </div>
  )
}
