<script setup lang="ts">
import { useRankingStore } from '../stores/rankingStore'
import { PhTrash } from '@phosphor-icons/vue'

const rankingStore = useRankingStore()

function formatDate(iso: string) {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('es-ES', { 
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(d)
}

function clearRanking() {
  if (confirm('¿Estás seguro de que deseas borrar tu historial local? Esta acción no se puede deshacer.')) {
    rankingStore.clearRanking()
  }
}
</script>

<template>
  <div class="brutalist-card bg-forge-bg mt-8 overflow-hidden">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-xl md:text-2xl font-bold uppercase">Ranking Local</h3>
      <button 
        v-if="rankingStore.ranking.length > 0"
        @click="clearRanking" 
        class="text-forge-text-muted hover:text-forge-timer-danger transition-colors flex items-center gap-1 text-sm font-bold uppercase"
      >
        <PhTrash /> Borrar
      </button>
    </div>

    <div v-if="rankingStore.ranking.length === 0" class="text-center py-8 text-forge-text-muted border-2 border-dashed border-forge-text">
      <p>Aún no hay partidas jugadas.</p>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[500px]">
        <thead>
          <tr class="bg-forge-surface border-b-2 border-forge-text">
            <th scope="col" class="py-3 px-4 font-bold uppercase tracking-wider text-sm">Fecha</th>
            <th scope="col" class="py-3 px-4 font-bold uppercase tracking-wider text-sm">Puntaje</th>
            <th scope="col" class="py-3 px-4 font-bold uppercase tracking-wider text-sm">Precisión</th>
            <th scope="col" class="py-3 px-4 font-bold uppercase tracking-wider text-sm">Racha</th>
            <th scope="col" class="py-3 px-4 font-bold uppercase tracking-wider text-sm text-right">Dificultad</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="entry in rankingStore.ranking" 
            :key="entry.id"
            class="border-b border-forge-text/30 hover:bg-forge-surface/50 transition-colors"
          >
            <td class="py-3 px-4 text-forge-text-muted whitespace-nowrap">{{ formatDate(entry.date) }}</td>
            <td class="py-3 px-4 font-bold text-forge-accent">{{ entry.score }}</td>
            <td class="py-3 px-4">{{ entry.accuracyPct }}%</td>
            <td class="py-3 px-4 text-forge-timer-warn">{{ entry.maxStreak }}🔥</td>
            <td class="py-3 px-4 text-right uppercase text-xs font-bold">{{ entry.difficulty }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
