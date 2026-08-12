<script setup lang="ts">
import { onMounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useRankingStore } from '../stores/rankingStore'
import { PhArrowCounterClockwise, PhTrophy, PhFire, PhTarget } from '@phosphor-icons/vue'
import LocalRankingTable from './LocalRankingTable.vue'
import type { RankingEntry } from '../types/trivia'

const game = useGameStore()
const rankingStore = useRankingStore()

onMounted(() => {
  // Save to ranking
  const entry: RankingEntry = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    score: game.state.score,
    totalQuestions: game.totalQuestions,
    accuracyPct: game.accuracyPct,
    maxStreak: game.state.maxStreak,
    category: game.state.config.category ? String(game.state.config.category) : 'Todas',
    difficulty: game.state.config.difficulty || 'Mixta'
  }
  rankingStore.addEntry(entry)
})
</script>

<template>
  <div class="w-full">
    <div class="brutalist-card mb-8 text-center bg-forge-bg">
      <h2 class="text-3xl md:text-4xl font-bold uppercase tracking-wider mb-8 border-b-2 border-forge-text pb-4">
        Misión Completada
      </h2>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        <div class="p-4 border-2 border-forge-accent bg-forge-surface relative shadow-[4px_4px_0px_var(--color-forge-accent)] flex flex-col items-center">
          <PhTrophy class="w-10 h-10 text-forge-accent mb-2" weight="duotone" />
          <span class="text-sm font-bold uppercase text-forge-text-muted">Puntaje Total</span>
          <span class="text-4xl font-bold">{{ game.state.score }}</span>
        </div>
        
        <div class="p-4 border-2 border-forge-timer-warn bg-forge-surface relative shadow-[4px_4px_0px_var(--color-forge-timer-warn)] flex flex-col items-center">
          <PhFire class="w-10 h-10 text-forge-timer-warn mb-2" weight="duotone" />
          <span class="text-sm font-bold uppercase text-forge-text-muted">Racha Máxima</span>
          <span class="text-4xl font-bold">{{ game.state.maxStreak }}</span>
        </div>
        
        <div class="p-4 border-2 border-forge-timer-safe bg-forge-surface relative shadow-[4px_4px_0px_var(--color-forge-timer-safe)] flex flex-col items-center">
          <PhTarget class="w-10 h-10 text-forge-timer-safe mb-2" weight="duotone" />
          <span class="text-sm font-bold uppercase text-forge-text-muted">Precisión</span>
          <span class="text-4xl font-bold">{{ game.accuracyPct }}%</span>
        </div>
        
      </div>

      <button @click="game.resetGame()" class="brutalist-btn w-full md:w-auto inline-flex items-center justify-center gap-2">
        <PhArrowCounterClockwise weight="bold" />
        Forjar Nueva Partida
      </button>
    </div>
    
    <LocalRankingTable />
  </div>
</template>
