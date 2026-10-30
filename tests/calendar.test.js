import { describe, expect, it } from 'vitest'
import data2025 from '../public/2025.json'
import { buildMonthDays, getLeadingPadding, getWeekHeaders, padCalendarDays } from '../src/utils/calendar'

describe('共享日期与布局规则', () => {
  it('闰年二月、普通二月和跨年', () => {
    expect(buildMonthDays(new Date(2024, 1, 1))).toHaveLength(29)
    expect(buildMonthDays(new Date(2025, 1, 1))).toHaveLength(28)
    expect(buildMonthDays(new Date(2025, 12, 1))[0].dateStr).toBe('2026-01-01')
  })

  it.each([['mon', 3, 1], ['sun', 4, 0], ['sat', 5, 6]])('星期起始 %s', (weekStart, padding, firstWeekDay) => {
    expect(getLeadingPadding(new Date(2026, 0, 1), weekStart)).toBe(padding)
    const headers = getWeekHeaders(weekStart)
    expect(headers[0].dayIndex).toBe(firstWeekDay)
    expect(headers.filter(day => day.isWeekendHeader)).toHaveLength(2)
  })

  it('休假、调休、节气和农历不依赖布局', () => {
    const days = buildMonthDays(new Date(2025, 0, 1), data2025, new Date(2025, 0, 1), new Date(2025, 0, 2))
    expect(days[0]).toMatchObject({ holiday: '元旦', isSelected: true })
    expect(days[1].isToday).toBe(true)
    expect(days[25].isWorkDay).toBe('春节')
    expect(days.every(day => day.lunarInfo.text)).toBe(true)
    const february = buildMonthDays(new Date(2026, 1, 1))
    expect(february[3].lunarInfo).toEqual({ text: '立春', isTerm: true })
    expect(february[16].lunarInfo.text).toBe('正月')
    expect(buildMonthDays(new Date(2026, 0, 1), data2025)[0].holiday).toBeUndefined()
  })

  it('保留竖版仅前补、横版42格与桌面14列三行', () => {
    const date = new Date(2026, 0, 1)
    const days = buildMonthDays(date)
    const leading = getLeadingPadding(date, 'mon')
    expect(padCalendarDays(days, leading)).toHaveLength(34)
    expect(padCalendarDays(days, leading, 42)).toHaveLength(42)
    expect(leading + days.length + Math.max(0, 42 - leading - days.length)).toBe(14 * 3)
  })
})
