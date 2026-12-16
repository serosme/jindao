import { app, dialog, globalShortcut } from 'electron'
import { registerIpcHandlers } from './ipc/index.ts'
import { startServer } from './server/index.ts'
import { createTray } from './tray/index.ts'
import { ensureCommandWindow, showCommandWindow } from './windows/command.ts'
import { toggleWindow } from './windows/index.ts'

async function toggleCommandWindow() {
  const win = await ensureCommandWindow()
  toggleWindow(win)
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
}
else {
  let ready = false
  let showRequested = false
  app.on('second-instance', () => {
    if (ready)
      void showCommandWindow()
    else
      showRequested = true
  })

  app.whenReady()
    .then(async () => {
      // 渲染服务必须先就绪，窗口才加载得出来
      await startServer()
      registerIpcHandlers()

      // 命令面板隐藏创建，靠 Alt+Space 或托盘唤出
      await ensureCommandWindow()
      createTray()

      ready = true
      if (showRequested)
        await showCommandWindow()

      // Alt+Space 唤出或收起命令面板
      globalShortcut.register('Alt+Space', () => void toggleCommandWindow())
    })
    .catch((error) => {
      dialog.showErrorBox('Startup failed', String(error))
      app.quit()
    })
}
