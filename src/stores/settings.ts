import { create } from 'zustand'
import {
  defaultSettings,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
} from '../lib/storage'
import type { GeneratedImage, Settings } from '../lib/types'

interface AppState {
  settings: Settings
  history: GeneratedImage[]
  settingsOpen: boolean
  setSettingsOpen: (open: boolean) => void
  updateSettings: (partial: Partial<Settings>) => void
  resetSettings: () => void
  pushHistory: (items: GeneratedImage[]) => void
  clearHistory: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  settings: loadSettings(),
  history: loadHistory(),
  settingsOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial }
    saveSettings(next)
    set({ settings: next })
  },
  resetSettings: () => {
    saveSettings(defaultSettings)
    set({ settings: { ...defaultSettings } })
  },
  pushHistory: (items) => {
    const next = [...items, ...get().history].slice(0, 40)
    saveHistory(next)
    set({ history: next })
  },
  clearHistory: () => {
    saveHistory([])
    set({ history: [] })
  },
}))
