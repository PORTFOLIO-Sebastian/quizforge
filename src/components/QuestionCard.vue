<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useTimer } from '../composables/useTimer'
import ProgressBar from './ProgressBar.vue'
import TimerRing from './TimerRing.vue'
import AnswerOption from './AnswerOption.vue'

const game = useGameStore()
const timer = useTimer()
const timeLeft = timer.timeLeft

const question = computed(() => game.currentQuestion)
const selectedAnswer = ref<string | null>(null)
const isShowingFeedback = ref(false)
const questionText = ref<HTMLElement | null>(null)

function startRound() {
  selectedAnswer.value = null
  isShowingFeedback.value = false
  if (question.value) {
    timer.start(game.state.config.secondsPerQuestion)
    // Accessibility: focus question text on new question
    nextTick(() => {
      if (questionText.value) {
        questionText.value.focus()
      }
    })
  }
}

timer.onTimeUp(() => {
  handleAnswer(null) // Time ran out
})

watch(() => game.state.currentIndex, () => {
  startRound()
})

onMounted(() => {
  startRound()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  timer.stop()
  window.removeEventListener('keydown', handleKeydown)
})

function handleAnswer(option: string | null) {
  if (isShowingFeedback.value) return
  
  timer.stop()
  selectedAnswer.value = option
  isShowingFeedback.value = true
  
  const timeTaken = game.state.config.secondsPerQuestion * 1000 - timer.timeLeft.value * 1000
  game.answerQuestion(option, timeTaken)
  
  // Show feedback for 1.5s before moving on
  setTimeout(() => {
    game.nextQuestion()
  }, 1500)
}

function handleKeydown(e: KeyboardEvent) {
  if (isShowingFeedback.value || !question.value) return
  
  const key = parseInt(e.key)
  if (!isNaN(key) && key >= 1 && key <= question.value.options.length) {
    handleAnswer(question.value.options[key - 1])
  }
}

function getOptionState(option: string) {
  if (!isShowingFeedback.value) return 'idle'
  
  if (option === question.value?.correctAnswer) return 'correct'
  if (option === selectedAnswer.value) return 'incorrect'
  return 'disabled'
}
</script>

<template>
  <div v-if="question" class="w-full flex flex-col items-center">
    <ProgressBar />
    
    <div class="w-full flex flex-col md:flex-row gap-8 items-center md:items-stretch mt-4 md:mt-8">
      
      <!-- Question Card -->
      <div class="brutalist-card w-full bg-forge-bg flex-1 order-2 md:order-1 flex flex-col justify-center">
        <!-- Question -->
        <h2 
          class="text-2xl md:text-3xl lg:text-4xl font-bold mb-8 text-center outline-none leading-snug"
          tabindex="-1"
          ref="questionText"
          aria-live="polite"
          v-html="question.question"
        ></h2>
        
        <!-- Options -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4" role="radiogroup" aria-label="Opciones de respuesta">
          <AnswerOption 
            v-for="(opt, index) in question.options" 
            :key="opt"
            :option="opt"
            :index="index"
            :state="getOptionState(opt)"
            @select="handleAnswer(opt)"
          />
        </div>
      </div>
      
      <!-- Timer Sidebar -->
      <div class="flex flex-col items-center justify-center shrink-0 order-1 md:order-2">
        <div 
          class="bg-forge-surface rounded-full p-4 border-4 border-forge-text transition-colors transition-shadow duration-300"
          style="box-shadow: 8px 8px 0px var(--color-forge-accent);"
          :class="{
            'animate-shake-small': timeLeft <= 10 && timeLeft > 5,
            'animate-shake-hard shadow-[8px_8px_0px_var(--color-forge-timer-danger)] border-forge-timer-danger': timeLeft <= 5
          }"
        >
          <div class="w-32 h-32 md:w-48 md:h-48 relative">
            <TimerRing :totalTime="game.state.config.secondsPerQuestion" :timeLeft="timeLeft" />
          </div>
        </div>
        
        <!-- Warning text -->
        <div 
          class="mt-6 font-bold uppercase tracking-widest text-xl transition-opacity duration-300"
          :class="{
            'opacity-100 text-forge-timer-warn': timeLeft <= 10 && timeLeft > 5,
            'opacity-100 text-forge-timer-danger animate-pulse': timeLeft <= 5,
            'opacity-0': timeLeft > 10
          }"
        >
          ¡Apresúrate!
        </div>
      </div>

    </div>
  </div>
</template>
