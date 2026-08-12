<script setup lang="ts">
import { computed } from 'vue'
import { PhCheck, PhX } from '@phosphor-icons/vue'

const props = defineProps<{
  option: string
  index: number
  state: 'idle' | 'correct' | 'incorrect' | 'disabled'
}>()

const emit = defineEmits<{
  (e: 'select'): void
}>()

const stateClasses = computed(() => {
  switch (props.state) {
    case 'correct':
      return 'bg-forge-correct text-forge-bg border-forge-correct'
    case 'incorrect':
      return 'bg-forge-incorrect text-forge-bg border-forge-incorrect'
    case 'disabled':
      return 'opacity-50 grayscale cursor-not-allowed border-forge-text-muted text-forge-text-muted bg-forge-bg'
    case 'idle':
    default:
      return 'bg-forge-surface text-forge-text border-forge-text hover:bg-forge-accent hover:text-white hover:border-forge-accent'
  }
})

const shadowClass = computed(() => {
  if (props.state === 'idle') return '4px 4px 0px var(--color-forge-accent)'
  if (props.state === 'correct' || props.state === 'incorrect') return '0px 0px 0px transparent'
  return '2px 2px 0px var(--color-forge-text-muted)'
})
</script>

<template>
  <button 
    class="w-full text-left relative flex items-center justify-between p-4 border-2 font-bold text-lg md:text-xl transition-all duration-200"
    :class="[stateClasses, state === 'idle' ? 'active:translate-y-1' : '']"
    :style="{ boxShadow: shadowClass }"
    :disabled="state !== 'idle'"
    :aria-disabled="state !== 'idle'"
    role="radio"
    @click="emit('select')"
  >
    <div class="flex items-center gap-4">
      <span class="w-8 h-8 flex items-center justify-center border-2 border-current bg-transparent shrink-0">
        {{ index + 1 }}
      </span>
      <span v-html="option"></span>
    </div>
    
    <div v-if="state === 'correct'" class="flex items-center gap-2 shrink-0">
      <span class="sr-only">Correcto</span>
      <PhCheck weight="bold" class="w-6 h-6" />
    </div>
    <div v-else-if="state === 'incorrect'" class="flex items-center gap-2 shrink-0">
      <span class="sr-only">Incorrecto</span>
      <PhX weight="bold" class="w-6 h-6" />
    </div>
  </button>
</template>
