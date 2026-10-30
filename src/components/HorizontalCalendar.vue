<template>
  <div ref="calendarContainer" class="relative shadow-2xl overflow-hidden flex flex-row"
    :class="bgMode === 'crystallized' ? 'bg-white' : ''" :style="{
      aspectRatio: '152/102',
      height: '80vh',
      maxHeight: '800px',
      backgroundColor: bgMode === 'solid' ? hexToRgba(bgColor, bgOpacity / 100) : undefined,
      fontFamily: `${fontFamily}, sans-serif`
    }">

    <!-- Global Crystallized Background -->
    <img v-if="backgroundImage" :src="backgroundImage"
      class="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
      :style="{ imageRendering: 'auto', opacity: bgOpacity / 100 }" />

    <!-- Left Section: Photo Area Container (Flex 1.5) -->
    <!-- z-10 to sit above background -->
    <div class="relative flex-[1.5] h-full flex justify-center items-center overflow-hidden z-10 backdrop-blur-sm"
      :class="{ 'border-r border-gray-100/20': !isExporting }" :style="{
        backgroundColor: hexToRgba(maskColor, maskOpacity / 100),
        paddingTop: `${photoPadding}px`,
        paddingBottom: `${photoPadding}px`,
        paddingLeft: `${photoPadding}px`
      }">

      <!-- Photo Container -->
      <!-- 
             Using Portrait Ratio 9:16 to fit the panel with equal margins (40px)
        -->
      <div class="relative w-full aspect-[9/16] bg-transparent overflow-hidden group max-h-full" @mousedown="startDrag"
        @touchstart="startDrag" @wheel.prevent="handleWheel">
        <!-- Image Layer -->
        <div v-if="customImage" class="absolute inset-0 w-full h-full">
          <img :src="customImage" class="w-full h-full object-scale-down select-none pointer-events-auto"
            draggable="false" :style="{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              opacity: photoOpacity / 100,
              cursor: isDragging ? 'grabbing' : 'grab',
              maxWidth: 'none',
              maxHeight: 'none',
            }" alt="Custom Header" />
        </div>

        <!-- Empty State / Upload Trigger (Only visible if no image) -->
        <div v-else
          class="w-full h-full flex flex-col items-center justify-center text-gray-400 border-dashed border-gray-300 cursor-pointer hover:bg-gray-50 transition opacity-[0.5]"
          @click="triggerFileInput">
          <svg class="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span class="text-sm">点击上传</span>
        </div>

        <!-- Controls Overlay (Visible on hover when image exists) -->
        <div v-if="customImage" data-export-exclude
          class="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <button @click.stop="triggerFileInput"
            class="p-1.5 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70" title="更换照片">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </button>
          <button @click.stop="resetTransform"
            class="p-1.5 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-70" title="重置位置">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>

        <input data-export-exclude type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleImageUpload" />
      </div>
    </div>

    <!-- Right Section: Calendar (Flex 2) -->
    <div class="flex-[2] flex flex-col p-6  z-10 items-center" :style="{
      backgroundColor: hexToRgba(maskColor, maskOpacity / 100),
      fontFamily: `${fontFamily}, sans-serif`
    }">
      <div class="w-full flex justify-left items-end gap-2 px-12">
        <div class="font-bold leading-none" :style="{
          color: monthNumberColor,
          fontSize: `${monthNumberSize}px`
        }">
          {{ currentDate.getMonth() + 1 }}
        </div>
        <div class="uppercase tracking-widest font-light" :style="{
          color: monthTextColor,
          fontSize: `${monthTextSize}px`
        }">
          {{ monthNamesEn[currentDate.getMonth()] }}
        </div>
      </div>
      <div class="h-px w-full bg-gray-300 my-3"></div>


      <div class="flex-1 flex flex-col justify-start">
        <!-- Week Header + Days Grid in one 1:1 container (7 rows total) -->
        <div class="w-full" style="aspect-ratio: 1">
          <div class="grid grid-cols-7 h-full gap-y-1" style="grid-template-rows: repeat(7, 1fr);">
            <!-- Weekday Headers Row -->
            <div v-for="day in weekHeaderDays" :key="'wh-' + day.dayIndex" :class="[
              'flex items-center justify-center font-medium',
            ]" :style="{
              color: day.isWeekendHeader ? weekendHeaderColor : weekdayColor,
              fontSize: `${weekdaySize}px`
            }">
              {{ day.label }}
            </div>
            <!-- Days Grid (6 rows) -->
            <div v-for="(day, index) in calendarDays" :key="index" :data-date="day.dateStr" @click="day.date && selectDate(day.date)" :class="[
              'relative aspect-square flex flex-col items-center justify-center p-1 rounded-lg transition-all',
              day.date ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800' : '',
              day.isSelected ? 'ring-1 ring-blue-400' : ''
            ]">
              <template v-if="day.date">
                <span :class="['leading-none mb-0.5']" :style="{
                  color: day.holiday ? '#EF4444' : // Keep holidays red (fixed) or add prop if needed
                    day.isWeekend ? weekendColor : dayColor,
                  fontSize: `${dayNumberSize}px`
                }">
                  {{ day.day }}
                </span>

                <!-- Lunar Date / Solar Term -->
                <!-- Priority: Solar Term > Lunar Date -->
                <span
                  :class="['scale-90 leading-none truncate w-full text-center', day.lunarInfo.isTerm ? 'font-medium' : '']"
                  :style="{
                    color: day.lunarInfo.isTerm ? termColor : lunarColor,
                    fontSize: `${lunarTextSize}px`
                  }">
                  {{ day.lunarInfo.text }}
                </span>

                <!-- Work/Holiday Badge (Dot) -->
                <div v-if="day.isWorkDay" class="absolute top-0.5 right-0.5 bg-yellow-500 rounded-full"
                  :style="{ width: `${badgeSize}px`, height: `${badgeSize}px` }"></div>
                <div v-if="day.holiday" class="absolute top-0.5 right-0.5 bg-red-500 rounded-full"
                  :style="{ width: `${badgeSize}px`, height: `${badgeSize}px` }"></div>
              </template>
            </div>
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
import { padCalendarDays } from '../utils/calendar'

const props = defineProps({
  holidayData: { type: Object, default: null },
  date: {
    type: Date,
    default: () => new Date()
  },
  monthNumberColor: {
    type: String,
    default: '#111827' // text-gray-900
  },
  monthTextColor: {
    type: String,
    default: '#6B7280' // text-gray-500
  },
  separatorColor: {
    type: String,
    default: '#111827' // bg-gray-900
  },
  isSeparatorGradient: {
    type: Boolean,
    default: false
  },
  weekdayColor: {
    type: String,
    default: '#9CA3AF' // text-gray-400
  },
  weekendHeaderColor: {
    type: String,
    default: '#F97316' // text-orange-500
  },
  dayColor: {
    type: String,
    default: '#374151' // text-gray-700
  },
  todayColor: {
    type: String,
    default: '#2563EB' // text-blue-600
  },
  weekendColor: {
    type: String,
    default: '#F97316' // text-orange-500
  },
  lunarColor: {
    type: String,
    default: '#9CA3AF' // text-gray-400
  },
  termColor: {
    type: String,
    default: '#16A34A' // text-green-600
  },
  photoOpacity: { type: Number, default: 100 },
  maskColor: { type: String, default: '#FFFFFF' },
  maskOpacity: { type: Number, default: 60 },
  bgMode: { type: String, default: 'crystallized' },
  bgColor: { type: String, default: '#FFFFFF' },
  bgOpacity: { type: Number, default: 50 },
  photoPadding: { type: Number, default: 32 },
  weekStart: { type: String, default: 'mon' },
  // Font Config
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
const calendarDays = computed(() => padCalendarDays(monthDays.value, startPadding.value, 42))
const { isExporting, exportImage } = useCalendarExport(calendarContainer, props, { prefix: 'calendar-h', pixelRatio: 3, waitUntilReady })

defineExpose({ exportImage })
</script>
