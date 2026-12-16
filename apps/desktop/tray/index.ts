import type { BrowserWindow, MenuItemConstructorOptions } from 'electron'
import path from 'node:path'
import { app, Menu, Tray } from 'electron'
import { showCommandWindow } from '../windows/command.ts'
import { getWindows, showDevTools } from '../windows/index.ts'

let tray: Tray | undefined

/** 常驻托盘：开窗、窗口管理、重启与退出都由这里发起 */
export function createTray() {
  // 32×32，Electron 按 DPI 再缩到 16
  tray = new Tray(path.join(import.meta.dirname, '../assets/tray.png'))
  const name = app.getName()
  tray.setToolTip(name.charAt(0).toUpperCase() + name.slice(1))
  refresh()

  // 菜单里没有 Open，窗口被隐藏或关掉后靠单击唤起命令面板
  tray.on('click', () => void showCommandWindow())

  app.on('browser-window-created', (_event, win) => {
    win.on('closed', () => setImmediate(refresh))
    setImmediate(refresh)
  })

  app.on('will-quit', () => tray?.destroy())
}

function windowMenu(win: BrowserWindow): MenuItemConstructorOptions[] {
  return [
    {
      label: 'Show',
      click: () => {
        win.show()
        win.focus()
      },
    },
    {
      label: 'Hide',
      click: () => win.hide(),
    },
    {
      label: 'Developer Tools',
      click: () => showDevTools(win),
    },
    { type: 'separator' },
    // destroy 绕过 close 事件里的隐藏逻辑
    {
      label: 'Close',
      click: () => win.destroy(),
    },
  ]
}

function relaunch() {
  app.relaunch()
  app.quit()
}

/** 每个窗口一个子菜单 + 进程级操作 */
function refresh() {
  // will-quit 之后延后的 refresh 可能仍在排队，不能再碰托盘
  if (!tray || tray.isDestroyed())
    return

  const windows = getWindows()

  tray.setContextMenu(Menu.buildFromTemplate([
    ...windows.map(({ name, win }) => ({
      label: name,
      submenu: windowMenu(win),
    })),
    ...(windows.length
      ? [
          { type: 'separator' } satisfies MenuItemConstructorOptions,
        ]
      : []),
    { label: 'Restart', click: relaunch },
    {
      label: 'Quit',
      click: () => app.quit(),
    },
  ]))
}
