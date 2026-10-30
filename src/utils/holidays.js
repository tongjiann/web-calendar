import { formatDate } from './calendar'

function validateHolidayData(data, year) {
  if (!data || data.year !== year || !Array.isArray(data.days)) {
    throw new Error('节假日数据年份或结构不正确')
  }
  const dates = new Set()
  for (const day of data.days) {
    if (!day || typeof day.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day.date) ||
        typeof day.name !== 'string' || !day.name.trim() || typeof day.isOffDay !== 'boolean') {
      throw new Error('节假日条目格式不正确')
    }
    const [entryYear, month, date] = day.date.split('-').map(Number)
    const parsed = new Date(entryYear, month - 1, date)
    if (entryYear !== year || formatDate(parsed) !== day.date || dates.has(day.date)) {
      throw new Error('节假日日期无效或重复')
    }
    dates.add(day.date)
  }
  return data
}

/** 每个应用实例独立缓存，失败请求可重试。 */
export function createHolidayLoader({ fetcher = (...args) => fetch(...args), baseUrl = import.meta.env.BASE_URL } = {}) {
  const cache = new Map()
  const pending = new Map()
  return function load(year) {
    if (cache.has(year)) return Promise.resolve(cache.get(year))
    if (pending.has(year)) return pending.get(year)
    const request = Promise.resolve().then(async () => {
      const response = await fetcher(`${baseUrl.replace(/\/?$/, '/')}${year}.json`, { headers: { Accept: 'application/json' } })
      if (response.status === 404) return null
      if (!response.ok) throw new Error(`节假日数据请求失败（${response.status}）`)
      const data = validateHolidayData(await response.json(), year)
      cache.set(year, data)
      return data
    }).finally(() => pending.delete(year))
    pending.set(year, request)
    return request
  }
}
