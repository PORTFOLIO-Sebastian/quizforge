import { defineStore } from 'pinia'
import { reactive, computed } from 'vue'
import type { GameState, GameConfig } from '../types/trivia'
import { fetchQuestions } from '../lib/openTriviaClient'

export const useGameStore = defineStore('game', () => {
  const state = reactive<GameState>({
    status: 'idle',
    questions: [],
    currentIndex: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
    answers: [],
    config: {
      amount: 10,
      secondsPerQuestion: 15
    }
  })

  const currentQuestion = computed(() => state.questions[state.currentIndex] || null)
  const isFinished = computed(() => state.status === 'finished')
  const totalQuestions = computed(() => state.questions.length)
  const accuracyPct = computed(() => {
    if (state.answers.length === 0) return 0
    const correctCount = state.answers.filter(a => a.correct).length
    return Math.round((correctCount / state.answers.length) * 100)
  })

  async function startGame(config: GameConfig) {
    state.config = config
    state.status = 'loading'
    state.score = 0
    state.streak = 0
    state.maxStreak = 0
    state.currentIndex = 0
    state.answers = []
    
    try {
      state.questions = await fetchQuestions(config)
      if (state.questions.length > 0) {
        state.status = 'playing'
      } else {
        state.status = 'error' // No results
      }
    } catch (e) {
      console.error(e)
      state.status = 'error'
    }
  }

  function answerQuestion(selectedOption: string | null, timeTakenMs: number) {
    if (state.status !== 'playing' || !currentQuestion.value) return

    const correct = selectedOption === currentQuestion.value.correctAnswer

    state.answers.push({
      questionId: currentQuestion.value.id,
      selected: selectedOption,
      correct,
      timeTakenMs
    })

    if (correct) {
      // Brutalist scoring: emphasize fast answers? Spec just says score
      state.score += 100
      state.streak += 1
      if (state.streak > state.maxStreak) {
        state.maxStreak = state.streak
      }
    } else {
      state.streak = 0
    }
  }

  function nextQuestion() {
    if (state.currentIndex < state.questions.length - 1) {
      state.currentIndex++
    } else {
      state.status = 'finished'
    }
  }

  function resetGame() {
    state.status = 'idle'
    state.questions = []
    state.currentIndex = 0
    state.score = 0
    state.streak = 0
    state.maxStreak = 0
    state.answers = []
  }

  return {
    state,
    currentQuestion,
    isFinished,
    totalQuestions,
    accuracyPct,
    startGame,
    answerQuestion,
    nextQuestion,
    resetGame
  }
})
