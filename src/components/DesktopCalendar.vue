<template>
  <!-- Main Card Container with Desktop Wallpaper Ratio (3:2) -->
  <div ref="calendarContainer" class="relative shadow-2xl overflow-hidden flex flex-col"
    :class="bgMode === 'crystallized' ? 'bg-white' : ''" :style="{
      aspectRatio: '3/2',
      height: '80vh',
      maxHeight: '900px',
      backgroundColor: bgMode === 'solid' ? bgColor : undefined
    }">

    <!-- Global Crystallized Background -->
    <img v-if="backgroundImage" :src="backgroundImage"
      class="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none z-0"
      style="image-rendering: auto;" />

    <!-- Top Section: Photo Area (Flex ~2) -->
    <div class="relative flex-[2] w-full flex justify-center items-center overflow-hidden z-10  group" :style="{
      backgroundColor: hexToRgba(maskColor, maskOpacity / 100),
      paddingTop: `${photoPadding}px`,
      paddingLeft: `${photoPadding}px`,
      paddingRight: `${photoPadding}px`
    }" @mousedown="startDrag" @touchstart="startDrag" @wheel.prevent="handleWheel">
      <!-- Photo Container -->
      <div v-if="customImage" class="relative overflow-hidden inset-0 w-full h-full">
        <img :src="customImage" class="w-full h-full object-scale-down select-none pointer-events-auto" draggable="false"
          :style="{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            opacity: photoOpacity / 100,
            cursor: isDragging ? 'grabbing' : 'grab',
            maxWidth: 'none',
            maxHeight: 'none',
          }" alt="Custom Header" />
      </div>

      <!-- Empty State / Upload Trigger -->
      <div v-else
        class="w-full h-full flex flex-col items-center justify-center text-gray-400 border-dashed border-gray-300 cursor-pointer hover:bg-gray-50/50 transition opacity-[0.5]"
        @click="triggerFileInput">
        <svg class="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span class="text-lg">点击上传照片</span>
      </div>

      <!-- Controls Overlay -->
      <div v-if="customImage"
        class="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <button @click.stop="triggerFileInput" class="p-2 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70"
          title="更换照片">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </button>
        <button @click.stop="resetTransform" class="p-2 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70"
          title="重置位置">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <input type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleImageUpload" />
    </div>

    <!-- Bottom Section: Info & Calendar (Flex ~1) -->
    <div class="flex-[1] flex flex-row w-full z-10 backdrop-blur-sm relative"
      :style="{ backgroundColor: hexToRgba(maskColor, maskOpacity / 100) }">
      <!-- Left: Month Info (Width ~20%) -->
      <div class="w-1/5 flex flex-col justify-center items-center p-8 relative">
        <div class="flex flex-col items-center">
          <!-- Month Number -->
          <div class="font-bold leading-none mb-2" :style="{
            color: monthNumberColor,
            fontSize: `${monthNumberSize}px`,
            fontFamily: 'Chalkboard SE, sans-serif'
          }">
            {{ currentDate.getMonth() + 1 }}
          </div>

          <!-- Underline -->
          <div class="w-24 h-1.5 rounded-full mb-4" :style="{ background: isSeparatorGradient
            ? `linear-gradient(to right, ${monthNumberColor}, ${monthTextColor})`
            : separatorColor }"></div>

          <!-- Month Name -->
          <div class="font-bold" :style="{
            color: monthTextColor,
            fontSize: `${monthTextSize}px`
          }">
            {{ monthNamesEn[currentDate.getMonth()] }}
          </div>
        </div>
      </div>

      <!-- Right: Calendar Grid (Width ~80%) -->
      <div class="flex-1 p-8 pl-0 flex flex-col justify-center">
        <div class="w-full h-full flex flex-col">
          <!-- Grid Container -->
          <div class="grid h-full gap-y-1 w-full" style="grid-template-columns: repeat(14, minmax(0, 1fr));">
            <!-- Headers Row (Repeated twice) -->
            <div class="grid mb-2 pb-2 border-b-2 border-dotted border-gray-400/50"
              style="grid-column: span 14; grid-template-columns: repeat(14, minmax(0, 1fr));">
              <div v-for="(day, index) in weekHeaderDaysDoubled" :key="'wh-' + index"
                class="flex items-center justify-center font-bold" :style="{
                  color: day.isWeekendHeader ? weekendHeaderColor : weekdayColor,
                  fontSize: `${weekdaySize}px`
                }">
                {{ day.label }}
              </div>
            </div>

            <div v-for="n in startPadding" :key="'empty-' + n" class="min-h-[60px]"></div>

            <!-- Actual Days -->
            <div v-for="(day, index) in calendarDays" :key="index" @click="day.date && selectDate(day.date)" :class="[
              'relative flex flex-col items-center justify-start py-1 px-1 rounded-lg transition-all min-h-[60px]',
              day.date ? 'cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-800/50' : '',
              day.isToday ? 'bg-blue-50/50 dark:bg-blue-900/20 font-bold' : '',
            ]">
              <template v-if="day.date">
                <span :class="['font-bold leading-none mb-1']" :style="{
                  color: day.isToday ? todayColor :
                    day.holiday ? '#EF4444' :
                      day.isWeekend ? weekendColor : dayColor,
                  fontSize: `${dayNumberSize}px`
                }">
                  {{ day.day }}
                </span>

                <!-- Lunar Date / Solar Term -->
                <span v-if="day.lunarInfo"
                  :class="['leading-none truncate w-full text-center', day.lunarInfo.isTerm ? 'font-medium' : '']"
                  :style="{
                    color: day.lunarInfo.isTerm ? termColor : lunarColor,
                    fontSize: `${lunarTextSize}px`
                  }">
                  {{ day.lunarInfo.text }}
                </span>

                <!-- Work/Holiday Badge (Dot) -->
                <div v-if="day.isWorkDay" class="absolute top-1 right-1 rounded-full"
                  :style="{ width: `${badgeSize}px`, height: `${badgeSize}px`, backgroundColor: '#EAB308' }"></div>
                <div v-if="day.holiday" class="absolute top-1 right-1 rounded-full"
                  :style="{ width: `${badgeSize}px`, height: `${badgeSize}px`, backgroundColor: '#EF4444' }"></div>
              </template>
            </div>
            <div v-for="n in endPadding" :key="'end-' + n" class="min-h-[60px]"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { toPng } from 'html-to-image'
import Delaunator from 'delaunator'
import { Solar, Lunar } from 'lunar-javascript'

const props = defineProps({
  date: { type: Date, default: () => new Date() },
  monthNumberColor: { type: String, default: '#111827' },
  monthTextColor: { type: String, default: '#6B7280' },
  separatorColor: { type: String, default: '#111827' },
  isSeparatorGradient: { type: Boolean, default: false },
  weekdayColor: { type: String, default: '#374151' },
  weekendHeaderColor: { type: String, default: '#F97316' },
  dayColor: { type: String, default: '#374151' },
  todayColor: { type: String, default: '#2563EB' },
  weekendColor: { type: String, default: '#F97316' },
  lunarColor: { type: String, default: '#9CA3AF' },
  termColor: { type: String, default: '#16A34A' },
  weekStart: { type: String, default: 'mon' },
  photoOpacity: { type: Number, default: 100 },
  photoPadding: { type: Number, default: 32 },
  maskColor: { type: String, default: '#FFFFFF' },
  maskOpacity: { type: Number, default: 60 },
  bgMode: { type: String, default: 'crystallized' },
  bgColor: { type: String, default: '#FFFFFF' },
  // Font Size Props
  monthNumberSize: { type: Number, default: 120 },
  monthTextSize: { type: Number, default: 24 },
  weekdaySize: { type: Number, default: 18 },
  dayNumberSize: { type: Number, default: 20 },
  lunarTextSize: { type: Number, default: 12 },
  badgeSize: { type: Number, default: 8 }
})

const hexToRgba = (hex, alpha) => {
  if (!hex || typeof hex !== 'string' || hex.length < 7) {
    return `rgba(255, 255, 255, ${alpha})`
  }
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const emit = defineEmits(['update:date'])

const calendarContainer = ref(null)
const isExporting = ref(false)

const exportImage = async () => {
  if (!calendarContainer.value) return
  isExporting.value = true
  await nextTick()
  try {
    await new Promise(resolve => setTimeout(resolve, 100))
    const { clientWidth, clientHeight } = calendarContainer.value
    const dataUrl = await toPng(calendarContainer.value, {
      pixelRatio: 2,
      backgroundColor: null,
      width: clientWidth,
      height: clientHeight,
      style: {
        width: `${clientWidth}px`,
        height: `${clientHeight}px`,
        maxHeight: 'none',
        maxWidth: 'none',
        transform: 'none',
        margin: '0',
        borderRight: 'none'
      }
    })
    const link = document.createElement('a')
    link.download = `calendar-desktop-${currentDate.value.getFullYear()}-${currentDate.value.getMonth() + 1}.png`
    link.href = dataUrl
    link.click()
  } catch (error) {
    console.error('Export failed:', error)
  } finally {
    isExporting.value = false
  }
}

defineExpose({ exportImage })

const currentDate = computed({
  get: () => props.date,
  set: (val) => emit('update:date', val)
})

const selectedDate = ref(new Date())
const holidayData = ref(null)
  const fileInput = ref(null)
  const customImage = ref(null)
  const backgroundImage = ref(null)

// Image Transform State
const scale = ref(1)
const position = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })

const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const weekDays = [
  { label: 'Sun', dayIndex: 0 },
  { label: 'Mon', dayIndex: 1 },
  { label: 'Tue', dayIndex: 2 },
  { label: 'Wed', dayIndex: 3 },
  { label: 'Thu', dayIndex: 4 },
  { label: 'Fri', dayIndex: 5 },
  { label: 'Sat', dayIndex: 6 }
]
const weekStartIndex = computed(() => {
  const map = { sun: 0, mon: 1, sat: 6 }
  return map[props.weekStart] ?? 1
})
const weekHeaderDays = computed(() => {
  const start = weekStartIndex.value
  const ordered = [...weekDays.slice(start), ...weekDays.slice(0, start)]
  return ordered.map(d => ({
    ...d,
    isWeekendHeader: d.dayIndex === 0 || d.dayIndex === 6
  }))
})
const weekHeaderDaysDoubled = computed(() => [...weekHeaderDays.value, ...weekHeaderDays.value])

const triggerFileInput = () => fileInput.value.click()

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      customImage.value = e.target.result

      // Calculate aspect ratio
      const img = new Image()
      img.onload = () => {
        photoAspectRatio.value = `${img.width} / ${img.height}`
      }
      img.src = e.target.result

      if (props.bgMode === 'crystallized') {
        generateLowPolyBackground(e.target.result)
      }
      resetTransform() // Reset transform on new image
    }
    reader.readAsDataURL(file)
  }
}

// Generate Low Poly Background
const generateLowPolyBackground = (imageSrc) => {
  if (!calendarContainer.value) return
  const img = new Image()
  img.onload = () => {
    const { clientWidth, clientHeight } = calendarContainer.value
    const canvas = document.createElement('canvas')
    const w = clientWidth * 2
    const h = clientHeight * 2
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    const scale = Math.max(w / img.width, h / img.height)
    const dw = img.width * scale
    const dh = img.height * scale
    const ox = (w - dw) / 2
    const oy = (h - dh) / 2
    ctx.drawImage(img, ox, oy, dw, dh)
    const points = []
    points.push([0, 0])
    points.push([w, 0])
    points.push([0, h])
    points.push([w, h])
    const edgeStep = Math.floor(Math.max(w, h) / 15)
    for (let x = edgeStep; x < w; x += edgeStep) {
      points.push([x, 0])
      points.push([x, h])
    }
    for (let y = edgeStep; y < h; y += edgeStep) {
      points.push([0, y])
      points.push([w, y])
    }
    const baseArea = 1600 * 2400
    const currentArea = w * h
    const numPoints = Math.floor(600 * (currentArea / baseArea)) || 400
    for (let i = 0; i < numPoints; i++) {
      points.push([Math.random() * w, Math.random() * h])
    }
    const delaunay = Delaunator.from(points)
    const triangles = delaunay.triangles
    const outCanvas = document.createElement('canvas')
    outCanvas.width = w
    outCanvas.height = h
    const outCtx = outCanvas.getContext('2d')
    for (let i = 0; i < triangles.length; i += 3) {
      const p0 = points[triangles[i]]
      const p1 = points[triangles[i + 1]]
      const p2 = points[triangles[i + 2]]
      const cx = Math.floor((p0[0] + p1[0] + p2[0]) / 3)
      const cy = Math.floor((p0[1] + p1[1] + p2[1]) / 3)
      const sx = Math.max(0, Math.min(w - 1, cx))
      const sy = Math.max(0, Math.min(h - 1, cy))
      const pixel = ctx.getImageData(sx, sy, 1, 1).data
      outCtx.beginPath()
      outCtx.moveTo(p0[0], p0[1])
      outCtx.lineTo(p1[0], p1[1])
      outCtx.lineTo(p2[0], p2[1])
      outCtx.closePath()
      outCtx.fillStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`
      outCtx.fill()
      outCtx.strokeStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`
      outCtx.lineWidth = 1
      outCtx.stroke()
    }
    backgroundImage.value = outCanvas.toDataURL('image/jpeg', 0.5)
  }
  img.src = imageSrc
}

const generateSolidBackground = (color) => {
  if (!calendarContainer.value) return
  const { clientWidth, clientHeight } = calendarContainer.value
  const canvas = document.createElement('canvas')
  const w = clientWidth * 2
  const h = clientHeight * 2
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color || '#FFFFFF'
  ctx.fillRect(0, 0, w, h)
  backgroundImage.value = canvas.toDataURL('image/jpeg', 0.95)
}

const refreshBackground = async () => {
  await nextTick()
  if (!calendarContainer.value) return
  if (props.bgMode === 'solid') {
    generateSolidBackground(props.bgColor)
    return
  }
  if (customImage.value) {
    generateLowPolyBackground(customImage.value)
    return
  }
  backgroundImage.value = null
}

watch([() => props.bgMode, () => props.bgColor], () => {
  refreshBackground()
}, { immediate: true })

// Image Manipulation Logic
const handleWheel = (e) => {
  if (!customImage.value) return
  const delta = e.deltaY * -0.001
  const newScale = Math.min(Math.max(0.5, scale.value + delta), 5)
  scale.value = newScale
}

const startDrag = (e) => {
  if (!customImage.value) return
  isDragging.value = true
  const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX
  const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY
  dragStart.value = { x: clientX - position.value.x, y: clientY - position.value.y }
  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)
  window.addEventListener('touchmove', onDrag)
  window.addEventListener('touchend', stopDrag)
}

const onDrag = (e) => {
  if (!isDragging.value) return
  e.preventDefault()
  const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX
  const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY
  position.value = { x: clientX - dragStart.value.x, y: clientY - dragStart.value.y }
}

const stopDrag = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
  window.removeEventListener('touchmove', onDrag)
  window.removeEventListener('touchend', stopDrag)
}

const resetTransform = () => {
  scale.value = 1
  position.value = { x: 0, y: 0 }
}

// Load holiday data
onMounted(async () => {
  try {
    const response = await fetch('/2026.json')
    holidayData.value = await response.json()
  } catch (error) {
    console.error('Failed to load holiday data:', error)
  }
})

const getLunarDateInfo = (date) => {
  const solar = Solar.fromDate(date)
  const lunar = solar.getLunar()
  const jieQi = lunar.getJieQi()
  if (jieQi) return { text: jieQi, isTerm: true }
  if (lunar.getDay() === 1) {
    return { text: lunar.getMonthInChinese() + '月', isTerm: false }
  }
  return { text: lunar.getDayInChinese(), isTerm: false }
}

const formatDate = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const publicHolidays = computed(() => {
  if (!holidayData.value) return {}
  const holidays = {}
  holidayData.value.days.forEach(day => {
    if (day.isOffDay) holidays[day.date] = day.name
  })
  return holidays
})

const workDays = computed(() => {
  if (!holidayData.value) return {}
  const work = {}
  holidayData.value.days.forEach(day => {
    if (!day.isOffDay) work[day.date] = day.name
  })
  return work
})

const startPadding = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const firstDayWeek = new Date(year, month, 1).getDay()
  return (firstDayWeek - weekStartIndex.value + 7) % 7
})

const endPadding = computed(() => {
  const total = startPadding.value + calendarDays.value.length
  const maxCells = 14 * 3
  return Math.max(0, maxCells - total)
})

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = []

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    const dateStr = formatDate(date)
    const dayOfWeek = date.getDay()

    days.push({
      date: date,
      day: day,
      dateStr: dateStr,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      holiday: publicHolidays.value[dateStr],
      isWorkDay: workDays.value[dateStr],
      lunarInfo: getLunarDateInfo(date),
      isToday: dateStr === formatDate(new Date())
    })
  }

  return days
})

const selectDate = (date) => {
  selectedDate.value = date
}
</script>
