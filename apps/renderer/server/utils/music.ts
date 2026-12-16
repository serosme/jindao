import type { RequestEvent } from 'nuxt/server'
import { basename, extname, join } from 'node:path'
import { createError, getQuery } from 'nuxt/server'

export const musicExts = new Set(['.mp3', '.flac'])

// 每次按需读取设置：设置页改完立刻生效，不缓存
export async function musicDir(): Promise<string> {
  return (await readSettings()).music.path
}

export function musicId(event: RequestEvent): string {
  return getQuery<{ id: string }>(event).id
}

export async function musicPath(id: string): Promise<string> {
  if (basename(id) !== id || !musicExts.has(extname(id).toLowerCase())) {
    throw createError({
      status: 400,
      statusText: 'Invalid music file',
    })
  }

  return join(await musicDir(), id)
}
