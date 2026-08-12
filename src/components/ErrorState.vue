<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { PhWarning } from '@phosphor-icons/vue'

const game = useGameStore()
</script>

<template>
  <div class="brutalist-card flex flex-col items-center justify-center py-12 text-center border-forge-timer-danger">
    <PhWarning class="text-forge-timer-danger w-20 h-20 mb-4" />
    <h2 class="text-2xl font-bold uppercase text-forge-timer-danger mb-2">Fallo en la forja</h2>
    <p class="text-forge-text-muted mb-6 max-w-sm">
      No se encontraron suficientes preguntas para esta combinación o hubo un error de red. 
      Prueba con otros ajustes.
    </p>
    <button class="brutalist-btn" @click="game.resetGame()">
      Volver al inicio
    </button>
  </div>
</template>
