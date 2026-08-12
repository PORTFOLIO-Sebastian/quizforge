import { ref, onUnmounted } from 'vue'

export function useTimer() {
  const timeLeft = ref(0)
  const isRunning = ref(false)
  const totalTime = ref(0)
  
  let intervalId: number | undefined
  let timeoutId: number | undefined
  let onTimeUpCallback: (() => void) | null = null

  function onTimeUp(cb: () => void) {
    onTimeUpCallback = cb
  }

  function start(seconds: number) {
    clear()
    totalTime.value = seconds
    timeLeft.value = seconds
    isRunning.value = true

    // Interval for text (runs every second, no jank)
    intervalId = window.setInterval(() => {
      if (timeLeft.value > 0) {
        timeLeft.value -= 1
      }
    }, 1000)

    // Exact timeout for the end
    timeoutId = window.setTimeout(() => {
      clear()
      if (onTimeUpCallback) {
        onTimeUpCallback()
      }
    }, seconds * 1000)
  }

  function stop() {
    clear()
  }

  function clear() {
    isRunning.value = false
    if (intervalId !== undefined) window.clearInterval(intervalId)
    if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    intervalId = undefined
    timeoutId = undefined
  }

  onUnmounted(() => {
    clear()
  })

  return {
    timeLeft,
    totalTime,
    isRunning,
    start,
    stop,
    onTimeUp
  }
}
