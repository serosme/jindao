import { defineEventHandler } from 'nuxt/server'
import { readTags } from 'taglib-wasm/simple'

export default defineEventHandler(async (event) => {
  const tags = await readTags(await musicPath(musicId(event)))

  return { text: tags.lyrics?.map(l => l.text).join('\n\n') || '' }
})
