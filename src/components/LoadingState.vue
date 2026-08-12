<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { PhSpinnerGap } from '@phosphor-icons/vue'

const game = useGameStore()
</script>

<template>
  <div class="brutalist-card flex flex-col items-center justify-center py-16 text-center">
    <PhSpinnerGap class="animate-spin text-forge-accent w-16 h-16 mb-4" />
    <h2 class="text-2xl font-bold uppercase tracking-widest">Forjando Preguntas...</h2>
    <p class="text-forge-text-muted mt-2">Conectando con Open Trivia DB</p>
  </div>
</template>
