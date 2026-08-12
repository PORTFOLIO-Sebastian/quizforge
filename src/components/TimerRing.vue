<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  totalTime: number
  timeLeft: number
}>()

const radius = 45
const circumference = 2 * Math.PI * radius
const strokeDashoffset = computed(() => {
  if (props.totalTime === 0) return 0
  const pct = props.timeLeft / props.totalTime
  return circumference * (1 - pct)
})

const colorClass = computed(() => {
  if (props.totalTime === 0) return 'text-forge-timer-safe'
  const pct = props.timeLeft / props.totalTime
  if (pct > 0.5) return 'text-forge-timer-safe'
  if (pct > 0.2) return 'text-forge-timer-warn'
  return 'text-forge-timer-danger'
})
</script>

<template>
  <div class="relative w-full h-full flex items-center justify-center">
    <!-- SVG Ring -->
    <svg class="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
      <!-- Background track -->
      <circle
        cx="50"
        cy="50"
        :r="radius"
        class="text-forge-text opacity-10"
        stroke-width="8"
        stroke="currentColor"
        fill="transparent"
      />
      <!-- Animated progress -->
      <circle
        cx="50"
        cy="50"
        :r="radius"
        :class="colorClass"
        stroke-width="8"
        stroke="currentColor"
        fill="transparent"
        stroke-linecap="square"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="strokeDashoffset"
        class="transition-all ease-linear"
        style="transition-duration: 1000ms;"
      />
    </svg>
    
    <!-- Timer Text -->
    <span 
      class="font-bold tabular-nums z-10 text-5xl md:text-7xl"
      :class="colorClass"
      role="timer"
      aria-live="off"
    >
      {{ timeLeft }}
    </span>
    
    <!-- Assertive announcement for screen readers only on specific milestones -->
    <span class="sr-only" aria-live="assertive">
      <template v-if="timeLeft === 10">10 segundos restantes</template>
      <template v-if="timeLeft === 0">Tiempo agotado</template>
    </span>
  </div>
</template>
