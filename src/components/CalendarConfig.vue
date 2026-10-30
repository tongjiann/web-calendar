<template>
  <div class="p-6 rounded-xl shadow-lg w-full max-w-sm transition-colors duration-300"
    :class="isDarkMode ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold">日历配置</h2>
      <button @click="$emit('reset')" class="px-3 py-1.5 rounded text-sm transition"
        :class="isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
        title="重置所有配置">
        重置
      </button>
    </div>

    <div class="space-y-4">
      <!-- Year Selection -->
      <div>
        <label class="block text-sm font-medium mb-1" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">年份</label>
        <div class="flex items-center gap-2">
          <button aria-label="上一年" @click="updateYear(-1)" class="p-2 rounded transition"
            :class="isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <input type="number" v-model="localYear" @change="emitUpdate"
            class="block w-full text-center rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border bg-transparent"
            :class="isDarkMode ? 'border-gray-600 text-gray-100' : 'border-gray-300 text-gray-900'" />
          <button aria-label="下一年" @click="updateYear(1)" class="p-2 rounded transition"
            :class="isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Month Selection -->
      <div>
        <label class="block text-sm font-medium mb-1" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">月份</label>
        <div class="grid grid-cols-4 gap-2">
          <button v-for="m in 12" :key="m" @click="setMonth(m - 1)" :class="[
            'py-2 text-sm font-medium rounded-md transition',
            localMonth === m - 1
              ? 'bg-blue-600 text-white shadow-md'
              : (isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-50 text-gray-700 hover:bg-gray-100')
          ]">
            {{ m }}月
          </button>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium mb-1"
          :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">一周起始日</label>
        <select :value="weekStart" @change="$emit('update:weekStart', $event.target.value)"
          class="block w-full text-sm rounded-md shadow-sm border p-2 bg-transparent"
          :class="isDarkMode ? 'border-gray-600 text-gray-100' : 'border-gray-300 text-gray-900'">
          <option value="mon">周一</option>
          <option value="sat">周六</option>
          <option value="sun">周日</option>
        </select>
      </div>

      <!-- Photo Opacity -->
      <div>
        <div class="flex justify-between mb-1">
          <label class="text-sm font-medium" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">照片透明度</label>
          <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ photoOpacity }}%</span>
        </div>
        <input type="range" min="0" max="100" :value="photoOpacity"
          @input="$emit('update:photoOpacity', parseInt($event.target.value))"
          class="w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-600"
          :class="isDarkMode ? 'bg-gray-700' : 'bg-gray-200'" />
      </div>

      <div class="col-span-2">
        <div class="flex justify-between mb-1">
          <label class="text-sm font-medium" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">照片间距</label>
          <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ photoPadding }}px</span>
        </div>
        <input type="range" min="0" max="500" :value="photoPadding"
          @input="$emit('update:photoPadding', parseInt($event.target.value))"
          class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
      </div>

      <!-- Mask Color -->
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">遮罩颜色</label>
        <div class="flex items-center gap-2">
          <input type="color" :value="maskColor" @input="$emit('update:maskColor', $event.target.value)"
            class="w-8 h-8 rounded cursor-pointer border-0 p-0" />
          <span class="text-xs font-mono" :class="isDarkMode ? 'text-gray-400' : 'text-gray-400'">{{ maskColor }}</span>
        </div>
      </div>

        <h3 class="text-sm font-medium">样式配置</h3>

        <!-- Month Number Color -->
        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="text-sm" :class="isDarkMode ? 'text-gray-400' : 'text-gray-600'">月份数字颜色</label>
          <div class="flex items-center gap-2">
            <input type="color" :value="monthNumberColor" @input="$emit('update:monthNumberColor', $event.target.value)"
              class="w-8 h-8 rounded cursor-pointer border-0 p-0" />
            <span class="text-xs text-gray-400 font-mono">{{ monthNumberColor }}</span>
            <button type="button" @click="randomizeMonthNumberColor" class="px-2 py-1 text-[10px] rounded border"
              :class="isDarkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'">
              随机
            </button>
          </div>
        </div>

        <!-- Month Text Color -->
        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="text-sm" :class="isDarkMode ? 'text-gray-400' : 'text-gray-600'">月份英文颜色</label>
          <div class="flex items-center gap-2">
            <input type="color" :value="monthTextColor" @input="$emit('update:monthTextColor', $event.target.value)"
              class="w-8 h-8 rounded cursor-pointer border-0 p-0" />
            <span class="text-xs text-gray-400 font-mono">{{ monthTextColor }}</span>
            <button type="button" @click="randomizeMonthTextColor" class="px-2 py-1 text-[10px] rounded border"
              :class="isDarkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'">
              随机
            </button>
          </div>
        </div>

        <!-- Separator Settings -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="text-sm" :class="isDarkMode ? 'text-gray-400' : 'text-gray-600'">分割线颜色</label>
            <div class="flex items-center gap-2" v-if="!isSeparatorGradient">
              <input type="color" :value="separatorColor" @input="$emit('update:separatorColor', $event.target.value)"
                class="w-8 h-8 rounded cursor-pointer border-0 p-0" />
              <span class="text-xs text-gray-400 font-mono">{{ separatorColor }}</span>
            </div>
            <span v-else class="text-xs text-gray-400 italic">自动渐变</span>
          </div>

          <div class="flex items-center justify-between">
            <label class="text-sm" :class="isDarkMode ? 'text-gray-400' : 'text-gray-600'">使用渐变分割线</label>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" :checked="isSeparatorGradient"
                @change="$emit('update:isSeparatorGradient', $event.target.checked)" class="sr-only peer">
              <div
                class="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600">
              </div>
            </label>
          </div>
        </div>

      <!-- Photo Opacity -->
      <div>
        <div class="flex justify-between mb-1">
          <label class="text-sm font-medium" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">遮罩透明度</label>
          <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ maskOpacity }}%</span>
        </div>
        <input type="range" min="0" max="100" :value="maskOpacity"
          @input="$emit('update:maskOpacity', parseInt($event.target.value))"
          class="w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-600"
          :class="isDarkMode ? 'bg-gray-700' : 'bg-gray-200'" />
      </div>

      <!-- Background Settings -->
      <div class="space-y-2">
        <h3 class="text-sm font-medium" :class="isDarkMode ? 'text-gray-300' : 'text-gray-700'">背景配置</h3>
        <div class="flex gap-2">
          <button @click="$emit('update:bgMode', 'crystallized')" :class="[
            'flex-1 py-1.5 px-3 rounded text-sm transition',
            bgMode === 'crystallized'
              ? 'bg-blue-600 text-white'
              : (isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
          ]">
            晶格化
          </button>
          <button @click="$emit('update:bgMode', 'solid')" :class="[
            'flex-1 py-1.5 px-3 rounded text-sm transition',
            bgMode === 'solid'
              ? 'bg-blue-600 text-white'
              : (isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
          ]">
            纯色
          </button>
        </div>

        <div class="pt-1">
          <div class="flex justify-between mb-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">背景透明度</label>
            <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ bgOpacity }}%</span>
          </div>
          <input type="range" min="0" max="100" :value="bgOpacity"
            @input="$emit('update:bgOpacity', parseInt($event.target.value))"
            class="w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-600"
            :class="isDarkMode ? 'bg-gray-700' : 'bg-gray-200'" />
        </div>

        <div v-if="bgMode === 'solid'" class="flex items-center justify-between flex-wrap gap-2 mt-2">
          <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">背景颜色</label>
          <div class="flex items-center gap-2">
            <input type="color" :value="bgColor" @input="$emit('update:bgColor', $event.target.value)"
              class="w-8 h-8 rounded cursor-pointer border-0 p-0" />
            <span class="text-xs text-gray-400 font-mono">{{ bgColor }}</span>
            <button type="button" @click="randomizeBgColor" class="px-2 py-1 text-[10px] rounded border"
              :class="isDarkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'">
              随机
            </button>
          </div>
        </div>
      </div>

      <!-- Color Configuration -->
      <div class="border-t pt-4 space-y-3" :class="isDarkMode ? 'border-gray-700' : 'border-gray-200'">
        <!-- Calendar Grid Colors -->
        <h3 class="text-sm font-medium pt-2 border-t"
          :class="isDarkMode ? 'text-gray-100 border-gray-700' : 'text-gray-900 border-gray-100'">字体配置</h3>

        <!-- Font Family -->
        <div class="flex flex-col gap-1 mb-2">
          <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">字体选择</label>
          <select :value="fontFamily" @change="$emit('update:fontFamily', $event.target.value)"
            class="block w-full text-sm rounded-md shadow-sm border p-2 bg-transparent"
            :class="isDarkMode ? 'border-gray-600 text-gray-100' : 'border-gray-300 text-gray-900'">
            <option value="Chalkboard SE">Chalkboard SE (手写体)</option>
            <option value="PingFang SC, sans-serif">PingFang SC (无衬线)</option>
            <option value="Songti SC, serif">Songti SC (宋体)</option>
            <option value="Arial, sans-serif">Arial</option>
          </select>
        </div>

        <!-- Font Sizes -->
        <div class="grid grid-cols-2 gap-x-4 gap-y-3">
          <div class="col-span-2">
            <div class="flex justify-between mb-1">
              <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">月份数字大小</label>
              <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ monthNumberSize
              }}px</span>
            </div>
            <input type="range" min="40" max="300" :value="monthNumberSize"
              @input="$emit('update:monthNumberSize', parseInt($event.target.value))"
              class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
          </div>

          <div class="col-span-2">
            <div class="flex justify-between mb-1">
              <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">月份文字大小</label>
              <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ monthTextSize }}px</span>
            </div>
            <input type="range" min="12" max="100" :value="monthTextSize"
              @input="$emit('update:monthTextSize', parseInt($event.target.value))"
              class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">星期字体</label>
              <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ weekdaySize }}px</span>
            </div>
            <input type="range" min="10" max="40" :value="weekdaySize"
              @input="$emit('update:weekdaySize', parseInt($event.target.value))"
              class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">日期数字</label>
              <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ dayNumberSize }}px</span>
            </div>
            <input type="range" min="12" max="60" :value="dayNumberSize"
              @input="$emit('update:dayNumberSize', parseInt($event.target.value))"
              class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">农历字体</label>
              <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ lunarTextSize }}px</span>
            </div>
            <input type="range" min="8" max="24" :value="lunarTextSize"
              @input="$emit('update:lunarTextSize', parseInt($event.target.value))"
              class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">标记大小</label>
              <span class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">{{ badgeSize }}px</span>
            </div>
            <input type="range" min="4" max="20" :value="badgeSize"
              @input="$emit('update:badgeSize', parseInt($event.target.value))"
              class="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-gray-200">
          </div>
        </div>

        <h3 class="text-sm font-medium pt-2 border-t"
          :class="isDarkMode ? 'text-gray-100 border-gray-700' : 'text-gray-900 border-gray-100'">日历配色</h3>

        <div class="grid grid-cols-2 gap-x-4 gap-y-3">
          <!-- Weekday Header -->
          <div class="flex flex-col gap-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">工作日表头</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="weekdayColor" @input="$emit('update:weekdayColor', $event.target.value)"
                class="w-6 h-6 rounded cursor-pointer border-0 p-0" />
              <span class="text-[10px] text-gray-400 font-mono">{{ weekdayColor }}</span>
            </div>
          </div>

          <!-- Weekend Header -->
          <div class="flex flex-col gap-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">周末表头</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="weekendHeaderColor"
                @input="$emit('update:weekendHeaderColor', $event.target.value)"
                class="w-6 h-6 rounded cursor-pointer border-0 p-0" />
              <span class="text-[10px] text-gray-400 font-mono">{{ weekendHeaderColor }}</span>
            </div>
          </div>

          <!-- Normal Day -->
          <div class="flex flex-col gap-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">普通日期</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="dayColor" @input="$emit('update:dayColor', $event.target.value)"
                class="w-6 h-6 rounded cursor-pointer border-0 p-0" />
              <span class="text-[10px] text-gray-400 font-mono">{{ dayColor }}</span>
            </div>
          </div>

          <!-- Weekend Day -->
          <div class="flex flex-col gap-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">周末日期</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="weekendColor" @input="$emit('update:weekendColor', $event.target.value)"
                class="w-6 h-6 rounded cursor-pointer border-0 p-0" />
              <span class="text-[10px] text-gray-400 font-mono">{{ weekendColor }}</span>
            </div>
          </div>

          <!-- Lunar Text -->
          <div class="flex flex-col gap-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">农历文字</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="lunarColor" @input="$emit('update:lunarColor', $event.target.value)"
                class="w-6 h-6 rounded cursor-pointer border-0 p-0" />
              <span class="text-[10px] text-gray-400 font-mono">{{ lunarColor }}</span>
            </div>
          </div>

          <!-- Solar Term -->
          <div class="flex flex-col gap-1">
            <label class="text-xs" :class="isDarkMode ? 'text-gray-400' : 'text-gray-500'">节气高亮</label>
            <div class="flex items-center gap-2">
              <input type="color" :value="termColor" @input="$emit('update:termColor', $event.target.value)"
                class="w-6 h-6 rounded cursor-pointer border-0 p-0" />
              <span class="text-[10px] text-gray-400 font-mono">{{ termColor }}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  date: {
    type: Date,
    required: true
  },
  showYear: { type: Boolean, default: true },
  monthNumberColor: { type: String, default: '#111827' },
  monthTextColor: { type: String, default: '#6B7280' },
  separatorColor: { type: String, default: '#111827' },
  isSeparatorGradient: { type: Boolean, default: false },
  weekdayColor: { type: String, default: '#9CA3AF' },
  weekendHeaderColor: { type: String, default: '#F97316' },
  dayColor: { type: String, default: '#374151' },
  todayColor: { type: String, default: '#2563EB' },
  weekendColor: { type: String, default: '#F97316' },
  lunarColor: { type: String, default: '#9CA3AF' },
  termColor: { type: String, default: '#16A34A' },
  isDarkMode: { type: Boolean, default: false },
  photoOpacity: { type: Number, default: 100 },
  maskOpacity: { type: Number, default: 60 },
  maskColor: { type: String, default: '#FFFFFF' },
  bgMode: { type: String, default: 'crystallized' },
  bgColor: { type: String, default: '#FFFFFF' },
  bgOpacity: { type: Number, default: 50 },
  photoPadding: { type: Number, default: 32 },
  weekStart: { type: String, default: 'mon' },
  // Font Size Props
  monthNumberSize: { type: Number, default: 120 },
  monthTextSize: { type: Number, default: 24 },
  weekdaySize: { type: Number, default: 18 },
  dayNumberSize: { type: Number, default: 20 },
  lunarTextSize: { type: Number, default: 12 },
  badgeSize: { type: Number, default: 8 },
  fontFamily: { type: String, default: 'Chalkboard SE' }
})

const emit = defineEmits([
  'update:date',
  'update:showYear',
  'update:monthNumberColor',
  'update:monthTextColor',
  'update:separatorColor',
  'update:isSeparatorGradient',
  'update:weekdayColor',
  'update:weekendHeaderColor',
  'update:dayColor',
  'update:todayColor',
  'update:weekendColor',
  'update:lunarColor',
  'update:termColor',
  'update:photoOpacity',
  'update:maskOpacity',
  'update:maskColor',
  'update:bgMode',
  'update:bgColor',
  'update:bgOpacity',
  'update:photoPadding',
  'update:weekStart',
  'update:monthNumberSize',
  'update:monthTextSize',
  'update:weekdaySize',
  'update:dayNumberSize',
  'update:lunarTextSize',
  'update:badgeSize',
  'update:fontFamily',
  'export',
  'reset'
])

const randomHexColor = () => {
  const r = Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
  const g = Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
  const b = Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
  return `#${r}${g}${b}`
}

const randomizeMonthNumberColor = () => {
  emit('update:monthNumberColor', randomHexColor())
}

const randomizeMonthTextColor = () => {
  emit('update:monthTextColor', randomHexColor())
}

const randomizeBgColor = () => {
  emit('update:bgColor', randomHexColor())
}

const localYear = ref(props.date.getFullYear())
const localMonth = ref(props.date.getMonth())

watch(() => props.date, (newDate) => {
  localYear.value = newDate.getFullYear()
  localMonth.value = newDate.getMonth()
})

const updateYear = (delta) => {
  localYear.value += delta
  emitUpdate()
}

const setMonth = (monthIndex) => {
  localMonth.value = monthIndex
  emitUpdate()
}

const emitUpdate = () => {
  // Create new date to avoid mutating prop directly if it were an object reference (though we emit new object)
  // Keep the day as 1 to avoid edge cases (e.g. Jan 31 -> Feb -> Mar 2 or 3)
  const newDate = new Date(localYear.value, localMonth.value, 1)
  emit('update:date', newDate)
}
</script>
