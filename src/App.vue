<template>
  <div :class="['min-h-screen p-8 relative flex items-center justify-center transition-colors duration-300', isDarkMode ? 'bg-gray-900 dark' : 'bg-gray-100']">
    
    <!-- Show Config Button -->
    <button 
      @click="toggleConfig"
      class="fixed left-6 top-6 z-30 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none"
      :class="[
        isDarkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-white text-gray-800 hover:bg-gray-50',
        !isConfigVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none'
      ]"
      title="显示配置"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </button>
    

    <!-- Top Right Controls -->
    <div class="fixed right-6 top-6 z-30 flex items-center gap-3">
      <!-- Layout Selector -->
      <div class="relative">
        <select 
          v-model="calendarLayout"
          class="appearance-none pl-4 pr-10 py-3 rounded-lg shadow-lg transition-all duration-300 focus:outline-none cursor-pointer text-sm font-medium"
          :class="isDarkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-white text-gray-800 hover:bg-gray-50'"
        >
          <option value="vertical">竖向布局</option>
          <option value="horizontal">横向布局</option>
          <option value="desktop">桌面壁纸</option>
        </select>
        <!-- Custom Arrow Icon -->
        <div class="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>
      <!-- Dark Mode Toggle -->
      <button 
        @click="toggleDarkMode"
        class="p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none"
        :class="isDarkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-white text-gray-800 hover:bg-gray-50'"
        :title="isDarkMode ? '切换日间模式' : '切换夜间模式'"
      >
        <svg v-if="isDarkMode" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
        <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
      </button>

      <!-- Export Button -->
      <button 
        @click="handleExport"
        class="p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none"
        :class="isDarkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-white text-gray-800 hover:bg-gray-50'"
        title="导出为图片"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      </button>
    </div>

    <!-- Config Panel Container -->
    <div 
      class="absolute left-8 top-8 bottom-8 z-20 flex flex-col transition-all duration-300 ease-in-out transform"
      :class="[
        isConfigVisible ? 'translate-x-0 opacity-100' : '-translate-x-[150%] opacity-0 pointer-events-none'
      ]"
    >
      <!-- Hide Button -->
      <button 
         @click="toggleConfig" 
         class="absolute -right-12 top-0 p-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-full shadow hover:bg-white dark:hover:bg-gray-700 transition text-gray-600 dark:text-gray-300 z-30"
         title="隐藏配置"
      >
         <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
         </svg>
      </button>

      <!-- Scrollable Content -->
      <div class="w-80 h-full overflow-y-auto flex flex-col gap-4 pr-2">
        <CalendarConfig 
          :date="currentDate"
        v-model:monthNumberColor="monthNumberColor"
        v-model:monthTextColor="monthTextColor"
        v-model:separatorColor="separatorColor"
        v-model:isSeparatorGradient="isSeparatorGradient"
        v-model:weekdayColor="weekdayColor"
        v-model:weekendHeaderColor="weekendHeaderColor"
        v-model:dayColor="dayColor"
        v-model:weekendColor="weekendColor"
        v-model:lunarColor="lunarColor"
        v-model:termColor="termColor"
        v-model:photoOpacity="photoOpacity"
        v-model:maskOpacity="maskOpacity"
        v-model:maskColor="maskColor"
        v-model:bgMode="bgMode"
        v-model:bgColor="bgColor"
        v-model:bgOpacity="bgOpacity"
        v-model:photoPadding="photoPadding"
        v-model:weekStart="weekStart"
        v-model:monthNumberSize="monthNumberSize"
        v-model:monthTextSize="monthTextSize"
        v-model:weekdaySize="weekdaySize"
        v-model:dayNumberSize="dayNumberSize"
        v-model:lunarTextSize="lunarTextSize"
        v-model:badgeSize="badgeSize"
        v-model:fontFamily="fontFamily"
        :isDarkMode="isDarkMode"
        @update:date="updateDate"
        @export="handleExport"
        @reset="resetAllConfig"
      />
    </div>
    </div>

    <!-- Calendar Preview (Centered) -->
    <div class="flex-none shadow-2xl">
       <component 
         :is="componentMap[calendarLayout]"
         :key="calendarLayout"
         ref="calendarRef"
         :date="currentDate"
         :monthNumberColor="monthNumberColor"
         :monthTextColor="monthTextColor"
         :separatorColor="separatorColor"
         :isSeparatorGradient="isSeparatorGradient"
         :weekdayColor="weekdayColor"
         :weekendHeaderColor="weekendHeaderColor"
         :dayColor="dayColor"
         :weekendColor="weekendColor"
         :lunarColor="lunarColor"
         :termColor="termColor"
         :photoOpacity="photoOpacity"
         :maskOpacity="maskOpacity"
         :maskColor="maskColor"
         :bgMode="bgMode"
         :bgColor="bgColor"
         :bgOpacity="bgOpacity"
         :photoPadding="photoPadding"
         :weekStart="weekStart"
         :monthNumberSize="monthNumberSize"
         :monthTextSize="monthTextSize"
         :weekdaySize="weekdaySize"
         :dayNumberSize="dayNumberSize"
         :lunarTextSize="lunarTextSize"
         :badgeSize="badgeSize"
         :fontFamily="fontFamily"
         @update:date="updateDate"
       />
   </div>

 </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import VerticalCalendar from './components/VerticalCalendar.vue'
import HorizontalCalendar from './components/HorizontalCalendar.vue'
import DesktopCalendar from './components/DesktopCalendar.vue'
import CalendarConfig from './components/CalendarConfig.vue'

const componentMap = {
  vertical: VerticalCalendar,
  horizontal: HorizontalCalendar,
  desktop: DesktopCalendar
}

const currentDate = ref(new Date())
const calendarRef = ref(null)

// UI State
const isConfigVisible = ref(false)
const toggleConfig = () => {
  isConfigVisible.value = !isConfigVisible.value
}

// Style Config State
const calendarLayout = ref('vertical')
const isDarkMode = ref(false)
const photoOpacity = ref(100)
const maskOpacity = ref(60)
const maskColor = ref('#FFFFFF')
const bgMode = ref('crystallized')
const bgColor = ref('#FFFFFF')
const bgOpacity = ref(50)
const photoPadding = ref(32)
const weekStart = ref('mon')

const lightTheme = {
  monthNumberColor: '#111827',
  monthTextColor: '#6B7280',
  separatorColor: '#111827',
  weekdayColor: '#9CA3AF',
  weekendHeaderColor: '#F97316',
  dayColor: '#374151',
  weekendColor: '#F97316',
  lunarColor: '#9CA3AF',
  termColor: '#16A34A'
}

const darkTheme = {
  monthNumberColor: '#F3F4F6', // gray-100
  monthTextColor: '#9CA3AF',   // gray-400
  separatorColor: '#F3F4F6',   // gray-100
  weekdayColor: '#6B7280',     // gray-500
  weekendHeaderColor: '#FB923C', // orange-400
  dayColor: '#E5E7EB',         // gray-200
  weekendColor: '#FB923C',     // orange-400
  lunarColor: '#D1D5DB',       // gray-300
  termColor: '#4ADE80'         // green-400
}

const monthNumberColor = ref(lightTheme.monthNumberColor)
const monthTextColor = ref(lightTheme.monthTextColor)
const separatorColor = ref(lightTheme.separatorColor)
const isSeparatorGradient = ref(true)
const weekdayColor = ref(lightTheme.weekdayColor)
const weekendHeaderColor = ref(lightTheme.weekendHeaderColor)
const dayColor = ref(lightTheme.dayColor)
const weekendColor = ref(lightTheme.weekendColor)
const lunarColor = ref(lightTheme.lunarColor)
const termColor = ref(lightTheme.termColor)
const monthNumberSize = ref(120)
const monthTextSize = ref(24)
const weekdaySize = ref(18)
const dayNumberSize = ref(20)
const lunarTextSize = ref(12)
const badgeSize = ref(8)
const fontFamily = ref('Chalkboard SE')

// Watch isDarkMode to update body background and html class
watch(isDarkMode, (newVal) => {
  if (newVal) {
    document.documentElement.classList.add('dark')
    document.body.style.backgroundColor = '#000000' // gray-900
  } else {
    document.documentElement.classList.remove('dark')
    document.body.style.backgroundColor = '#FFFFFF' // gray-100
  }
}, { immediate: true })

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
  
  // Switch background color and mask color based on mode
  if (isDarkMode.value) {
    maskColor.value = '#000000'
  } else {
    maskColor.value = '#FFFFFF'
  }
}

const updateDate = (newDate) => {
  currentDate.value = newDate
}

const handleExport = () => {
  calendarRef.value?.exportImage()
}

const CONFIG_KEY = 'lunar-calendar-config'

const configComputed = computed(() => ({
  calendarLayout: calendarLayout.value,
  isDarkMode: isDarkMode.value,
  photoOpacity: photoOpacity.value,
  maskOpacity: maskOpacity.value,
  maskColor: maskColor.value,
  bgMode: bgMode.value,
  bgColor: bgColor.value,
  bgOpacity: bgOpacity.value,
  photoPadding: photoPadding.value,
  weekStart: weekStart.value,
  monthNumberColor: monthNumberColor.value,
  monthTextColor: monthTextColor.value,
  separatorColor: separatorColor.value,
  isSeparatorGradient: isSeparatorGradient.value,
  weekdayColor: weekdayColor.value,
  weekendHeaderColor: weekendHeaderColor.value,
  dayColor: dayColor.value,
  weekendColor: weekendColor.value,
  lunarColor: lunarColor.value,
  termColor: termColor.value,
  monthNumberSize: monthNumberSize.value,
  monthTextSize: monthTextSize.value,
  weekdaySize: weekdaySize.value,
  dayNumberSize: dayNumberSize.value,
  lunarTextSize: lunarTextSize.value,
  badgeSize: badgeSize.value,
  fontFamily: fontFamily.value
}))

const applyConfig = (cfg) => {
  if (!cfg || typeof cfg !== 'object') return
  if (cfg.calendarLayout !== undefined) calendarLayout.value = cfg.calendarLayout
  if (cfg.isDarkMode !== undefined) isDarkMode.value = cfg.isDarkMode
  if (cfg.photoOpacity !== undefined) photoOpacity.value = cfg.photoOpacity
  if (cfg.maskOpacity !== undefined) maskOpacity.value = cfg.maskOpacity
  if (cfg.maskColor !== undefined) maskColor.value = cfg.maskColor
  if (cfg.bgMode !== undefined) bgMode.value = cfg.bgMode
  if (cfg.bgColor !== undefined) bgColor.value = cfg.bgColor
  if (cfg.bgOpacity !== undefined) bgOpacity.value = cfg.bgOpacity
  if (cfg.photoPadding !== undefined) photoPadding.value = cfg.photoPadding
  if (cfg.weekStart !== undefined) weekStart.value = cfg.weekStart
  if (cfg.monthNumberColor !== undefined) monthNumberColor.value = cfg.monthNumberColor
  if (cfg.monthTextColor !== undefined) monthTextColor.value = cfg.monthTextColor
  if (cfg.separatorColor !== undefined) separatorColor.value = cfg.separatorColor
  if (cfg.isSeparatorGradient !== undefined) isSeparatorGradient.value = cfg.isSeparatorGradient
  if (cfg.weekdayColor !== undefined) weekdayColor.value = cfg.weekdayColor
  if (cfg.weekendHeaderColor !== undefined) weekendHeaderColor.value = cfg.weekendHeaderColor
  if (cfg.dayColor !== undefined) dayColor.value = cfg.dayColor
  if (cfg.weekendColor !== undefined) weekendColor.value = cfg.weekendColor
  if (cfg.lunarColor !== undefined) lunarColor.value = cfg.lunarColor
  if (cfg.termColor !== undefined) termColor.value = cfg.termColor
  if (cfg.monthNumberSize !== undefined) monthNumberSize.value = cfg.monthNumberSize
  if (cfg.monthTextSize !== undefined) monthTextSize.value = cfg.monthTextSize
  if (cfg.weekdaySize !== undefined) weekdaySize.value = cfg.weekdaySize
  if (cfg.dayNumberSize !== undefined) dayNumberSize.value = cfg.dayNumberSize
  if (cfg.lunarTextSize !== undefined) lunarTextSize.value = cfg.lunarTextSize
  if (cfg.badgeSize !== undefined) badgeSize.value = cfg.badgeSize
  if (cfg.fontFamily !== undefined) fontFamily.value = cfg.fontFamily
}

try {
  const raw = localStorage.getItem(CONFIG_KEY)
  if (raw) {
    const parsed = JSON.parse(raw)
    applyConfig(parsed)
  }
} catch {}

watch(configComputed, (val) => {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(val))
  } catch {}
})

const resetAllConfig = () => {
  try {
    localStorage.removeItem(CONFIG_KEY)
  } catch {}

  calendarLayout.value = 'vertical'
  isDarkMode.value = false
  photoOpacity.value = 100
  maskOpacity.value = 60
  maskColor.value = '#FFFFFF'
  bgMode.value = 'crystallized'
  bgColor.value = '#FFFFFF'
  bgOpacity.value = 50
  photoPadding.value = 32
  weekStart.value = 'mon'

  monthNumberColor.value = lightTheme.monthNumberColor
  monthTextColor.value = lightTheme.monthTextColor
  separatorColor.value = lightTheme.separatorColor
  isSeparatorGradient.value = true
  weekdayColor.value = lightTheme.weekdayColor
  weekendHeaderColor.value = lightTheme.weekendHeaderColor
  dayColor.value = lightTheme.dayColor
  weekendColor.value = lightTheme.weekendColor
  lunarColor.value = lightTheme.lunarColor
  termColor.value = lightTheme.termColor

  monthNumberSize.value = 120
  monthTextSize.value = 24
  weekdaySize.value = 18
  dayNumberSize.value = 20
  lunarTextSize.value = 12
  badgeSize.value = 8
  fontFamily.value = 'Chalkboard SE'
}
</script>
