import type { GeneratedImage, Settings } from './types'

const SETTINGS_KEY = 'banana3.creator.settings.v1'
const HISTORY_KEY = 'banana3.creator.history.v1'

export const defaultSettings: Settings = {
  baseUrl: '',
  apiKey: '',
  model: 'gemini-nano-banana-3',
  timeoutMs: 180000,
  protocol: 'openai',
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { ...defaultSettings }
    return { ...defaultSettings, ...JSON.parse(raw) }
  } catch {
    return { ...defaultSettings }
  }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadHistory(): GeneratedImage[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as GeneratedImage[]
    return Array.isArray(list) ? list.slice(0, 40) : []
  } catch {
    return []
  }
}

export function saveHistory(items: GeneratedImage[]) {
  // Avoid storing huge base64 blobs forever — keep data URLs only for recent few
  const slim = items.slice(0, 24).map((item, i) => {
    if (i < 8) return item
    if (item.url.startsWith('data:')) {
      return { ...item, url: item.url.slice(0, 64) + '…', b64: undefined }
    }
    return item
  })
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(slim))
  } catch {
    // quota — drop older
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 6)))
  }
}
