const URL_LIKE = /(?:https?:\/\/|www\.)\S+/gi

/** Links come from the offer catalogue only. */
export function withoutLinks<T>(value: T): T {
  if (typeof value === 'string') return value.replace(URL_LIKE, '').replace(/ {2,}/g, ' ').trim() as T
  if (Array.isArray(value)) return value.map(withoutLinks) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutLinks(item)])) as T
  }
  return value
}
