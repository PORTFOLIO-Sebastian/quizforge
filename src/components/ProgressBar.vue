<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game = useGameStore()
const progress = computed(() => {
  return ((game.state.currentIndex + 1) / game.totalQuestions) * 100
})
</script>

<template>
  <div class="mb-6 w-full">
    <div class="flex justify-between items-center mb-2 font-bold uppercase text-sm tracking-widest">
      <span class="text-forge-text-muted">Pregunta {{ game.state.currentIndex + 1 }} de {{ game.totalQuestions }}</span>
      <span class="text-forge-accent">Racha: {{ game.state.streak }}</span>
    </div>
    <!-- Progress Track -->
    <div class="w-full h-3 bg-forge-surface border-2 border-forge-text relative overflow-hidden" role="progressbar" :aria-valuenow="game.state.currentIndex + 1" :aria-valuemin="1" :aria-valuemax="game.totalQuestions">
      <!-- Progress Bar (Brutalist blocks) -->
      <div 
        class="h-full bg-forge-accent transition-all duration-300 ease-out border-r-2 border-forge-text"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>
  </div>
</template>
