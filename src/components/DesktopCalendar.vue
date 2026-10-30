<template>
  <!-- Main Card Container with Desktop Wallpaper Ratio (3:2) -->
  <div ref="calendarContainer" class="relative shadow-2xl overflow-hidden flex flex-col"
    :class="bgMode === 'crystallized' ? 'bg-white' : ''" :style="{
      aspectRatio: '3/2',
      height: '80vh',
      maxHeight: '900px',
      backgroundColor: bgMode === 'solid' ? hexToRgba(bgColor, bgOpacity / 100) : undefined,
      fontFamily: `${fontFamily}, sans-serif`
    }">

    <!-- Global Crystallized Background -->
    <img v-if="backgroundImage" :src="backgroundImage"
      class="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
      :style="{ imageRendering: 'auto', opacity: bgOpacity / 100 }" />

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
      <div v-if="customImage" data-export-exclude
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

      <input data-export-exclude type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleImageUpload" />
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
            fontSize: `${monthNumberSize}px`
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
            <div v-for="(day, index) in calendarDays" :key="index" :data-date="day.dateStr" @click="day.date && selectDate(day.date)" :class="[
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
import { ref, computed } from 'vue'
import { useCalendar } from '../composables/useCalendar'
import { useCalendarImage } from '../composables/useCalendarImage'
import { useCalendarExport } from '../composables/useCalendarExport'
import { hexToRgba } from '../utils/color'

const props = defineProps({
  holidayData: { type: Object, default: null },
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
  bgOpacity: { type: Number, default: 50 },
  // Font Size Props
  monthNumberSize: { type: Number, default: 120 },
  monthTextSize: { type: Number, default: 24 },
  weekdaySize: { type: Number, default: 18 },
  dayNumberSize: { type: Number, default: 20 },
  lunarTextSize: { type: Number, default: 12 },
  badgeSize: { type: Number, default: 8 },
  fontFamily: { type: String, default: 'Chalkboard SE' }
})

const emit = defineEmits(['update:date', 'error'])
const calendarContainer = ref(null)
const { currentDate, monthDays, startPadding, weekHeaderDays, selectDate, monthNamesEn } = useCalendar(props)
const {
  fileInput, customImage, backgroundImage, scale, position, isDragging,
  triggerFileInput, handleImageUpload, handleWheel, startDrag, resetTransform, waitUntilReady
} = useCalendarImage(calendarContainer, props, message => emit('error', message))
const weekHeaderDaysDoubled = computed(() => [...weekHeaderDays.value, ...weekHeaderDays.value])
const calendarDays = monthDays
const endPadding = computed(() => Math.max(0, 42 - startPadding.value - monthDays.value.length))
const { exportImage } = useCalendarExport(calendarContainer, props, { prefix: 'calendar-desktop', pixelRatio: 2, waitUntilReady })

defineExpose({ exportImage })
</script>
