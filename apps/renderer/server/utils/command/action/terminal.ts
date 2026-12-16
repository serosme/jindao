import { Buffer } from 'node:buffer'
import { statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export function openTerminalFromClipboard(): void {
  const path = readClipboardPath()
  let cwd: string | undefined
  try {
    const stat = statSync(path)
    if (stat.isDirectory())
      cwd = resolve(path)
    else if (stat.isFile())
      cwd = dirname(resolve(path))
  }
  catch {
    // 路径无效或不可访问时使用终端默认目录
  }

  openTerminal(undefined, cwd)
}

export function openTerminal(command?: string, cwd?: string): void {
  // `-w 0` 表示在最近使用的窗口里新开标签页，而不是弹出新窗口
  const args = ['-w', '0']
  if (cwd)
    args.push('-d', cwd.replaceAll(';', '\\;'))
  if (command)
    args.push('powershell', '-NoExit', '-EncodedCommand', toEncodedCommand(command))

  spawnProcess('wt.exe', args)
}

function toEncodedCommand(command: string): string {
  return Buffer.from(command, 'utf16le').toString('base64')
}
