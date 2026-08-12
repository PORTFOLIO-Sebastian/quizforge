<script setup lang="ts">
import { useGameStore } from './stores/gameStore'
import SetupScreen from './components/SetupScreen.vue'
import QuestionCard from './components/QuestionCard.vue'
import ResultsSummary from './components/ResultsSummary.vue'
import LoadingState from './components/LoadingState.vue'
import ErrorState from './components/ErrorState.vue'

const game = useGameStore()
</script>

<template>
  <main class="min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-4xl relative">
      <!-- Title -->
      <header class="text-center mb-8">
        <h1 
          class="text-4xl md:text-6xl font-bold uppercase tracking-tighter text-forge-text" 
          style="text-shadow: 4px 4px 0px var(--color-forge-accent);"
        >
          QuizForge
        </h1>
        <p class="text-forge-text-muted mt-2 uppercase tracking-widest text-sm font-bold">
          Trivia contra el reloj
        </p>
      </header>
      
      <!-- Main view transitions -->
      <Transition name="fade" mode="out-in">
        <SetupScreen v-if="game.state.status === 'idle'" />
        <LoadingState v-else-if="game.state.status === 'loading'" />
        <ErrorState v-else-if="game.state.status === 'error'" />
        <QuestionCard v-else-if="game.state.status === 'playing'" />
        <ResultsSummary v-else-if="game.state.status === 'finished'" />
      </Transition>
    </div>
  </main>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.25s ease;
  }
  .fade-enter-from,
  .fade-leave-to {
    transform: none;
  }
}
</style>
