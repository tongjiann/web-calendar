import { computed, ref } from 'vue'
import { buildMonthDays, getLeadingPadding, getWeekHeaders, MONTH_NAMES_EN } from '../utils/calendar'

export function useCalendar(props) {
  const selectedDate = ref(new Date())
  const currentDate = computed(() => props.date)
  const monthDays = computed(() => buildMonthDays(props.date, props.holidayData, selectedDate.value))
  const startPadding = computed(() => getLeadingPadding(props.date, props.weekStart))
  const weekHeaderDays = computed(() => getWeekHeaders(props.weekStart))
  const selectDate = date => { selectedDate.value = date }
  return { currentDate, monthDays, startPadding, weekHeaderDays, selectDate, monthNamesEn: MONTH_NAMES_EN }
}
