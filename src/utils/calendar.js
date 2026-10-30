import { Solar } from 'lunar-javascript'

export const MONTH_NAMES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** 按本地日期生成数据文件使用的日期键。 */
export function formatDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function getWeekStartIndex(weekStart) {
  return { sun: 0, mon: 1, sat: 6 }[weekStart] ?? 1
}

export function getWeekHeaders(weekStart) {
  const start = getWeekStartIndex(weekStart)
  return Array.from({ length: 7 }, (_, index) => {
    const dayIndex = (start + index) % 7
    return { label: WEEK_DAYS[dayIndex], dayIndex, isWeekendHeader: dayIndex === 0 || dayIndex === 6 }
  })
}

export function getLunarDateInfo(date) {
  const lunar = Solar.fromDate(date).getLunar()
  const term = lunar.getJieQi()
  if (term) return { text: term, isTerm: true }
  return {
    text: lunar.getDay() === 1 ? `${lunar.getMonthInChinese()}月` : lunar.getDayInChinese(),
    isTerm: false
  }
}

/** 只生成实际日期，补格交由布局决定。 */
export function buildMonthDays(date, holidayData, selectedDate, today = new Date()) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const entries = holidayData?.year === year ? holidayData.days : []
  const holidays = new Map(entries?.map(day => [day.date, day]))
  const todayKey = formatDate(today)
  const selectedKey = selectedDate ? formatDate(selectedDate) : null
  return Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, index) => {
    const dayDate = new Date(year, month, index + 1)
    const dateStr = formatDate(dayDate)
    const holiday = holidays.get(dateStr)
    return {
      date: dayDate,
      day: index + 1,
      dateStr,
      isWeekend: dayDate.getDay() === 0 || dayDate.getDay() === 6,
      holiday: holiday?.isOffDay ? holiday.name : undefined,
      isWorkDay: holiday && !holiday.isOffDay ? holiday.name : undefined,
      lunarInfo: getLunarDateInfo(dayDate),
      isToday: dateStr === todayKey,
      isSelected: dateStr === selectedKey
    }
  })
}

export function getLeadingPadding(date, weekStart) {
  return (new Date(date.getFullYear(), date.getMonth(), 1).getDay() - getWeekStartIndex(weekStart) + 7) % 7
}

export function padCalendarDays(days, leading, targetCells = 0) {
  const empty = count => Array.from({ length: count }, () => ({ date: null }))
  return [...empty(leading), ...days, ...empty(Math.max(0, targetCells - leading - days.length))]
}
