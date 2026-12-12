import type { CommandPaletteItem } from '@nuxt/ui'

const actionTree: CommandPaletteItem[] = [
  {
    label: 'DeepSeek Harness',
    icon: 'i-lucide-sparkles',
    action: () => openTerminal('dsh web'),
  },
  {
    label: 'Code',
    icon: 'i-lucide-code',
    action: openCodeFromClipboard,
  },
  {
    label: 'Update',
    icon: 'i-lucide-refresh-cw',
    children: [
      {
        label: 'Scoop',
        icon: 'i-lucide-app-window',
        action: () => openTerminal('scoop update; scoop update *; scoop cleanup *'),
      },
      {
        label: 'Mise',
        icon: 'i-lucide-package',
        action: () => openTerminal([
          // upgrade what's installable
          'mise upgrade',
          'mise prune',
          // previews: list only, no install
          '$env:MISE_PRERELEASES = \'true\'',
          '$env:MISE_MINIMUM_RELEASE_AGE = \'0\'',
          'mise outdated --bump',
          'Write-Host "Upgrade: mise upgrade <tool>" -ForegroundColor DarkGray',
        ].join('; ')),
      },
      {
        label: 'Winget',
        icon: 'i-lucide-monitor',
        action: () => openTerminal('winget update --all'),
      },
    ],
  },
  {
    label: 'Aria2',
    icon: 'i-lucide-download',
    action: () => openTerminal('aria2c --enable-rpc --rpc-allow-origin-all=true'),
  },
]

export function getActionTree() {
  return actionTree
}

export function runAction(label: string): void {
  findAction(actionTree, label)?.()
}

function findAction(entries: CommandPaletteItem[], label: string): (() => void) | undefined {
  for (const entry of entries) {
    if (entry.label === label)
      return entry.action as (() => void) | undefined

    const found = entry.children && findAction(entry.children, label)
    if (found)
      return found
  }
}
