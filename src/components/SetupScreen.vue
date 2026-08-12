<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { fetchCategories } from '../lib/openTriviaClient'
import type { OpenTriviaCategory } from '../types/trivia'
import { PhPlay, PhCaretDown } from '@phosphor-icons/vue'

const game = useGameStore()
const categories = ref<OpenTriviaCategory[]>([])

const config = ref({
  amount: 10,
  category: '' as string | number,
  difficulty: '' as 'easy' | 'medium' | 'hard' | '',
  type: '' as 'multiple' | 'boolean' | '',
  secondsPerQuestion: 15,
  language: (localStorage.getItem('quizforge-lang') || 'es') as 'en' | 'es'
})

onMounted(async () => {
  try {
    categories.value = await fetchCategories()
  } catch (e) {
    console.error('Failed to load categories', e)
  }
})

function start() {
  localStorage.setItem('quizforge-lang', config.value.language)
  game.startGame({
    ...config.value,
    category: config.value.category ? Number(config.value.category) : undefined,
    difficulty: config.value.difficulty || undefined,
    type: config.value.type || undefined,
  })
}
</script>

<template>
  <div class="brutalist-card">
    <h2 class="text-2xl font-bold uppercase tracking-wider mb-6 pb-2 border-b-2 border-forge-text">Nueva Partida</h2>
    
    <form @submit.prevent="start" class="space-y-6">
      
      <!-- Amount -->
      <div class="flex flex-col">
        <label for="amount" class="text-sm font-bold uppercase mb-2">Cantidad de preguntas</label>
        <div class="relative">
          <select id="amount" v-model="config.amount" class="w-full appearance-none bg-forge-bg border-2 border-forge-text p-3 font-bold text-forge-text focus:outline-none focus:border-forge-accent cursor-pointer">
            <option :value="5">5 Preguntas (Partida Rápida)</option>
            <option :value="10">10 Preguntas (Estándar)</option>
            <option :value="15">15 Preguntas (Larga)</option>
          </select>
          <PhCaretDown class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <!-- Category -->
      <div class="flex flex-col">
        <label for="category" class="text-sm font-bold uppercase mb-2">Categoría</label>
        <div class="relative">
          <select id="category" v-model="config.category" class="w-full appearance-none bg-forge-bg border-2 border-forge-text p-3 font-bold text-forge-text focus:outline-none focus:border-forge-accent cursor-pointer">
            <option value="">Cualquier Categoría</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
          <PhCaretDown class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <!-- Difficulty -->
      <div class="flex flex-col">
        <label for="difficulty" class="text-sm font-bold uppercase mb-2">Dificultad</label>
        <div class="relative">
          <select id="difficulty" v-model="config.difficulty" class="w-full appearance-none bg-forge-bg border-2 border-forge-text p-3 font-bold text-forge-text focus:outline-none focus:border-forge-accent cursor-pointer">
            <option value="">Cualquiera</option>
            <option value="easy">Fácil</option>
            <option value="medium">Media</option>
            <option value="hard">Difícil</option>
          </select>
          <PhCaretDown class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      
      <!-- Type -->
      <div class="flex flex-col">
        <label for="type" class="text-sm font-bold uppercase mb-2">Tipo</label>
        <div class="relative">
          <select id="type" v-model="config.type" class="w-full appearance-none bg-forge-bg border-2 border-forge-text p-3 font-bold text-forge-text focus:outline-none focus:border-forge-accent cursor-pointer">
            <option value="">Todos</option>
            <option value="multiple">Opción Múltiple</option>
            <option value="boolean">Verdadero / Falso</option>
          </select>
          <PhCaretDown class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <!-- Language -->
      <div class="flex flex-col">
        <label for="language" class="text-sm font-bold uppercase mb-2">Idioma de las preguntas</label>
        <div class="relative">
          <select id="language" v-model="config.language" class="w-full appearance-none bg-forge-bg border-2 border-forge-text p-3 font-bold text-forge-text focus:outline-none focus:border-forge-accent cursor-pointer">
            <option value="es">🇪🇸 Español (Traducido)</option>
            <option value="en">🇺🇸 Inglés (Original)</option>
          </select>
          <PhCaretDown class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
        <span v-if="config.language === 'es'" class="text-xs text-forge-timer-warn mt-2">La traducción automática puede demorar 1-2 segundos.</span>
      </div>

      <button type="submit" class="brutalist-btn w-full flex items-center justify-center gap-2 mt-8">
        <PhPlay weight="fill" />
        Forjar Desafío
      </button>
    </form>
  </div>
</template>
