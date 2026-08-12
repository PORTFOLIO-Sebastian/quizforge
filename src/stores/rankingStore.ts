import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RankingEntry } from '../types/trivia'

export const useRankingStore = defineStore('ranking', () => {
  const ranking = ref<RankingEntry[]>([])

  function loadRanking() {
    const saved = localStorage.getItem('quizforge_ranking')
    if (saved) {
      try {
        ranking.value = JSON.parse(saved)
      } catch (e) {
        ranking.value = []
      }
    }
  }

  function addEntry(entry: RankingEntry) {
    ranking.value.unshift(entry)
    // Mantener sólo las últimas 10 partidas
    if (ranking.value.length > 10) {
      ranking.value = ranking.value.slice(0, 10)
    }
    localStorage.setItem('quizforge_ranking', JSON.stringify(ranking.value))
  }

  function clearRanking() {
    ranking.value = []
    localStorage.removeItem('quizforge_ranking')
  }

  // Load initially
  loadRanking()

  return { ranking, addEntry, clearRanking, loadRanking }
})
