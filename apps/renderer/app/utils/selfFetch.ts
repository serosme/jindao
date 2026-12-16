import { $fetch } from '#build/fetch'

export const selfFetch = $fetch.create({
  onResponseError({ response }) {
    const body = response._data as { message?: unknown, error?: unknown } | undefined
    const detail = [body?.message, body?.error].find((value): value is string => typeof value === 'string' && value.trim().length > 0)
    useToast().add({
      color: 'error',
      title: 'Request failed',
      description: detail ?? `HTTP ${response.status}`,
    })
  },
  onRequestError({ error }) {
    useToast().add({
      color: 'error',
      title: 'Request failed',
      description: error.message,
    })
  },
})
