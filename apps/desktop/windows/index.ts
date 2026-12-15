import type { BrowserWindowConstructorOptions } from 'electron'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow } from 'electron'
import { APP_URL } from '../server/index.ts'

const windows = new Map<string, BrowserWindow>()

// 区分「关窗隐藏」与「退出时真关窗」
let quitting = false

const options = {
  width: 1440,
  height: 900,
  titleBarStyle: 'hidden',
  icon: fileURLToPath(new URL('../assets/icon.ico', import.meta.url)),
  webPreferences: {
    preload: fileURLToPath(new URL('../preload.cjs', import.meta.url)),
    contextIsolation: true,
    nodeIntegration: false,
    backgroundThrottling: false,
  },
} satisfies BrowserWindowConstructorOptions

app.on('before-quit', () => {
  quitting = true
})

// 关掉所有窗口不等于退出：这个应用靠托盘活着
app.on('window-all-closed', () => {})

/** 同名窗口已存在就聚焦，否则新建；name 同时是托盘菜单里的名字 */
export async function openWindow(
  name: string,
  path: string,
  show = true,
  overrides: BrowserWindowConstructorOptions = {},
): Promise<BrowserWindow> {
  const existing = windows.get(name)
  if (existing) {
    if (show) {
      existing.show()
      existing.focus()
    }
    return existing
  }

  const win = new BrowserWindow({
    ...options,
    ...overrides,
    title: name,
    show,
  })

  // 关窗只是隐藏，继续留在托盘
  win.on('close', (event) => {
    if (quitting)
      return
    event.preventDefault()
    win.hide()
  })

  win.on('closed', () => windows.delete(name))
  windows.set(name, win)

  await win.loadURL(new URL(path, APP_URL).href)
  return win
}

/** 存活的窗口，顺序即创建顺序 */
export function getWindows() {
  return [...windows].map(([name, win]) => ({ name, win }))
}

/** 按名字取窗口；托盘可以真正关掉窗口，所以可能取不到 */
export function getWindow(name: string) {
  return windows.get(name)
}

/** 显示或隐藏窗口 */
export function toggleWindow(win: BrowserWindow) {
  if (win.isVisible() && !win.isMinimized()) {
    win.hide()
  }
  else {
    win.show()
    win.focus()
  }
}

export function showDevTools(win: BrowserWindow) {
  const { webContents } = win

  if (webContents.isDevToolsOpened()) {
    webContents.devToolsWebContents?.focus()
    return
  }

  webContents.openDevTools({ mode: 'detach' })
}
