# QUIZFORGE
### Trivia con temporizador y ranking local — Documento de especificaciones

**Proyecto:** #5 del portafolio
**Autor:** —
**Estado:** Por iniciar
**Última actualización:** 2026-08-12

---

## 1. Resumen ejecutivo

QuizForge es un juego de trivia por rondas contra el reloj. A diferencia de un quiz genérico, el foco del proyecto no es la cantidad de preguntas sino la **calidad de la interacción bajo presión de tiempo**: transiciones claras entre preguntas, feedback inmediato de acierto/error, y un ranking local que le da sentido de progresión al usuario sin necesidad de backend ni cuentas.

Es la pieza del portafolio pensada para demostrar **manejo de estado complejo con timers, accesibilidad en interfaces cronometradas (un reto real: la mayoría de trivias animadas son inaccesibles) y persistencia local bien diseñada**.

### 1.1 Objetivos del producto
- Demostrar manejo de estado de aplicación no trivial (temporizador + puntaje + progreso + historial) con una librería de estado ligera.
- Demostrar que una interfaz con presión de tiempo puede seguir siendo 100% accesible.
- Ofrecer una mecánica de "ranking local" que dé ganas de repetir sin backend.
- Deploy sin fricción, sin variables de entorno obligatorias.

### 1.2 Fuera de alcance (v1)
- Multijugador / ranking en línea entre usuarios distintos.
- Cuentas de usuario o login.
- Categorías con contenido propio (todo viene de Open Trivia DB).
- Modo por voz o multimedia (imágenes/audio en preguntas).

---

## 2. Especificaciones de producto

### 2.1 Usuario objetivo
El mismo público del portafolio (reclutadores, devs, líderes técnicos), pero aquí la sesión suele ser más larga porque el usuario **juega** en vez de solo mirar — es la pieza más "pegajosa" del portafolio, por lo que el pulido de microinteracciones importa más que en las demás.

### 2.2 Historias de usuario (MVP)

| # | Como... | Quiero... | Para... |
|---|---------|-----------|---------|
| HU-1 | jugador | elegir categoría, dificultad y cantidad de preguntas antes de empezar | personalizar mi partida |
| HU-2 | jugador | ver un temporizador visible por pregunta | sentir la presión del juego |
| HU-3 | jugador | recibir feedback inmediato (correcto/incorrecto) al responder | saber cómo voy sin esperar al final |
| HU-4 | jugador | ver un resumen al terminar (aciertos, tiempo promedio, racha máxima) | entender mi desempeño |
| HU-5 | jugador | ver mi puntaje guardado en un ranking local de mis últimas partidas | comparar mis propios intentos |
| HU-6 | jugador con lector de pantalla | que se anuncie el cambio de pregunta y el tiempo restante en momentos clave | jugar sin depender solo de lo visual |
| HU-7 | jugador | poder pausar o salir sin perder feedback confuso | tener control sobre la sesión |
| HU-8 | jugador | jugar completamente con teclado (números 1-4 o flechas + Enter) | no depender del mouse |

### 2.3 Features MVP (v1)
1. Pantalla de configuración: categoría, dificultad (fácil/medio/difícil), número de preguntas (5/10/15), tipo (opción múltiple / verdadero-falso).
2. Ronda de juego: una pregunta a la vez, temporizador visual (10–15s configurable), 4 opciones (o 2 si es V/F).
3. Feedback inmediato por color + ícono + texto (nunca solo color) al seleccionar respuesta.
4. Barra de progreso de la partida (pregunta 3 de 10).
5. Pantalla de resultados: puntaje final, % de aciertos, racha máxima, tiempo total.
6. Ranking local: tabla de las últimas 10 partidas (fecha, categoría, dificultad, puntaje), persistida en localStorage.
7. Navegación 100% por teclado.
8. Estados: loading (al pedir preguntas), error (API caída/sin resultados para esa combinación), vacío (ranking sin partidas aún).

### 2.4 Features "nice to have" (v1.1+)
- Modo "contrarreloj total" (un solo timer para toda la partida, no por pregunta).
- Compartir resultado como imagen generada en `<canvas>`.
- Logros simples ("3 rondas perfectas seguidas") guardados en localStorage.
- Sonidos opcionales (con toggle, respetando que empiecen apagados por defecto).

---

## 3. Especificaciones técnicas

### 3.1 Stack
| Capa | Tecnología | Motivo |
|------|-----------|--------|
| Framework | Vue 3 (Composition API) + Vite | reactividad declarativa ideal para el estado de timer/pregunta |
| Lenguaje | TypeScript | tipado de la forma de respuesta de Open Trivia DB y del estado del juego |
| Estilos | Tailwind CSS | consistencia de tokens con el resto del portafolio |
| Estado global | Pinia | store de partida (pregunta actual, puntaje, timer, historial) separado y testeable |
| Animación | Motion for Vue (o transiciones nativas de Vue `<Transition>`) | transición entre preguntas y feedback de acierto/error |
| Persistencia | localStorage (con capa de acceso propia, no directa) | ranking local sin backend |
| Hosting | Vercel | deploy automático por push, preview por PR |

> Nota de diseño técnico: el **temporizador vive en un composable (`useTimer`) independiente del store de Pinia**, comunicándose por eventos — esto evita que un re-render del timer (cada 100ms) fuerce re-renders innecesarios del resto de la UI. Es un buen punto para explicar en el README como decisión de performance consciente.

### 3.2 API y datos

**Proveedor:** Open Trivia Database (opentdb.com) — gratuita, sin API key, JSON público.

Endpoint principal:

```
GET https://opentdb.com/api.php
  ?amount={n}
  &category={id}      # opcional
  &difficulty={easy|medium|hard}  # opcional
  &type={multiple|boolean}        # opcional
  &encode=url3986      # evita problemas con HTML entities en preguntas
```

Endpoint auxiliar (para poblar el selector de categorías dinámicamente):

```
GET https://opentdb.com/api_category.php
```

**Manejo de sesión (importante):** Open Trivia DB puede repetir preguntas en pedidos consecutivos si no se usa un *session token*. Se debe:
1. Solicitar un token al iniciar la app: `GET https://opentdb.com/api_token.php?command=request`
2. Enviarlo en cada pedido de preguntas: `&token={token}`
3. Si la API responde `response_code: 4` (todas las preguntas de esa combinación ya se vieron), resetear el token (`command=reset`) y reintentar — este es exactamente el tipo de edge case que vale la pena manejar explícitamente y mencionar en el README.

### 3.3 Arquitectura de carpetas (propuesta)

```
quizforge/
├── src/
│   ├── components/
│   │   ├── SetupScreen/
│   │   ├── QuestionCard/
│   │   ├── TimerRing/            # temporizador circular SVG
│   │   ├── AnswerOption/
│   │   ├── ProgressBar/
│   │   ├── ResultsSummary/
│   │   ├── LocalRankingTable/
│   │   ├── LoadingState/
│   │   └── ErrorState/
│   ├── composables/
│   │   ├── useTimer.ts
│   │   └── useTriviaSession.ts   # maneja token + fetch + reintentos
│   ├── stores/
│   │   ├── gameStore.ts          # Pinia: pregunta actual, puntaje, racha
│   │   └── rankingStore.ts       # Pinia: lee/escribe localStorage
│   ├── lib/
│   │   └── openTriviaClient.ts
│   ├── types/
│   │   └── trivia.d.ts
│   └── App.vue
├── public/
└── README.md
```

### 3.4 Manejo de errores y edge cases
- `response_code: 1` (No Results) → mensaje claro: "No hay suficientes preguntas para esa combinación, prueba con otra dificultad o categoría" + botón para volver a configuración.
- `response_code: 4` (token agotado) → reset automático de token + reintento transparente, con un mensaje breve tipo "Cargando más preguntas...".
- Timeout de red / API caída → estado de error con retry, nunca partida a medias sin explicación.
- Usuario deja pasar el tiempo sin responder → se marca automáticamente como "sin respuesta" (no como error), avanza a la siguiente pregunta tras 1s de feedback.
- Doble click / doble Enter en una opción → la respuesta se bloquea apenas se selecciona la primera (evitar doble conteo).

### 3.5 Performance
- Lighthouse objetivo: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 85.
- El timer debe actualizarse vía `requestAnimationFrame` o CSS (`stroke-dashoffset` animado por transición), **no** por `setInterval` disparando re-render de Vue cada 100ms — importante para no generar jank.
- Precarga de la siguiente pregunta no aplica (todas llegan en un solo request), pero sí se debe evitar layout shift entre preguntas de distinto largo de texto (alturas mínimas reservadas).

---

## 4. Especificaciones de diseño

### 4.1 Concepto visual
"El cronómetro como protagonista". La interfaz gira alrededor de un anillo de tiempo (timer circular) que rodea visualmente la pregunta activa — no es un elemento decorativo aparte, es el marco de la tarjeta. Cuando el tiempo corre bajo, el anillo cambia de color progresivamente (no de golpe), comunicando urgencia sin parpadeos agresivos.

### 4.2 Paleta

| Token | Hex | Uso |
|-------|-----|-----|
| `--forge-bg` | `#0F1115` | fondo base, ambiente de "sala de concentración" |
| `--forge-surface` | `#1A1D24` | tarjetas de pregunta |
| `--forge-accent` | `#7C5CFC` | acento primario (selección, botones activos) |
| `--forge-timer-safe` | `#3DDC84` | anillo de tiempo cuando queda >50% |
| `--forge-timer-warn` | `#FFC24B` | anillo de tiempo entre 50% y 20% |
| `--forge-timer-danger` | `#FF5C5C` | anillo de tiempo <20% |
| `--forge-correct` | `#2ECC71` | feedback de acierto |
| `--forge-incorrect` | `#FF5C5C` | feedback de error |
| `--forge-text` | `#F2F3F5` | texto principal sobre fondo oscuro |
| `--forge-text-muted` | `#8A8F98` | texto secundario |

> Regla de accesibilidad: el color del timer y del feedback **nunca es la única señal** — siempre acompañado de ícono (✓ / ✕) y texto ("¡Correcto!" / "Tiempo agotado"). Todas las combinaciones texto/fondo de esta tabla deben cumplir contraste AA (4.5:1) sobre `--forge-bg` y `--forge-surface`.

### 4.3 Tipografía
- Familia: **Inter** para UI general (consistencia con Skyline si se quiere una identidad de portafolio unificada) o **Space Grotesk** para diferenciar QuizForge con un carácter más "gamer/técnico" — decisión a tomar antes de codificar, recomendado: **Space Grotesk** para reforzar que es un producto distinto dentro del portafolio.
- Pregunta activa: peso 600–700, tamaño fluido `clamp(1.25rem, 4vw, 1.75rem)`.
- Número de puntaje/tiempo: peso 700, tabular-nums (evita que el ancho "salte" al cambiar de dígito).

### 4.4 Layout y breakpoints
- Mobile-first, probado en 320px, 375px, 768px, 1024px, 1440px.
- Mobile: anillo de tiempo compacto arriba, pregunta al centro, opciones apiladas en columna (mínimo 44px de alto táctil).
- Desktop: anillo de tiempo más grande a la izquierda o rodeando la tarjeta completa, opciones en grid 2x2.
- Pantalla de resultados y ranking: layout centrado, máximo 640px de ancho para mantener legibilidad.

### 4.5 Animación
- Anillo de tiempo: animado con `stroke-dashoffset` vía CSS transition lineal, sincronizado al `duration` real de la pregunta (sin librería de JS pesada para esto).
- Transición entre preguntas: salida con fade + slight scale-down (0.98), entrada con fade + slight scale-up, `duration: 250ms`.
- Feedback de opción seleccionada: pulso breve de color (`box-shadow` animado), `duration: 300ms`, una sola vez (no loop).
- **Todo respeta `prefers-reduced-motion: reduce`**: en ese caso, el anillo de tiempo pasa de animación continua a actualizarse por pasos discretos (cada segundo), y las transiciones de pregunta se reducen a fade puro sin escala.

### 4.6 Componentes clave — especificación de interacción

**TimerRing**
- SVG circular con `role="timer"` y `aria-live="off"` (evitar spam de lector de pantalla cada segundo).
- Anuncio puntual vía región `aria-live="assertive"` solo en hitos: "10 segundos restantes" y "Tiempo agotado" — no en cada segundo.

**AnswerOption**
- `role="radio"` dentro de un `role="radiogroup"` con `aria-label="Opciones de respuesta"`.
- Atajo de teclado: teclas `1`–`4` seleccionan directamente la opción correspondiente, además de navegación con flechas + Enter.
- Estado deshabilitado (post-respuesta) comunicado con `aria-disabled="true"`, no solo opacidad visual.

**QuestionCard**
- Al cambiar de pregunta, el foco se mueve programáticamente al contenedor de la pregunta (`tabindex="-1"` + `.focus()`), y se anuncia vía `aria-live="polite"` — clave para que un usuario de lector de pantalla sepa que hay contenido nuevo.

**LocalRankingTable**
- Tabla semántica real (`<table>`, `<th scope="col">`), no divs con CSS grid disfrazados de tabla — un detalle que muchos portafolios pasan por alto y que aquí se destaca a propósito.
- Botón "Borrar historial" con confirmación (evitar borrado accidental de datos locales).

### 4.7 Accesibilidad (checklist obligatorio)
- [ ] Partida completa jugable solo con teclado (setup → preguntas → resultados → ranking).
- [ ] Focus visible custom en todos los elementos interactivos.
- [ ] Cambios de pregunta anunciados por lector de pantalla sin saturar (hitos, no cada tick).
- [ ] Feedback de acierto/error nunca depende solo del color.
- [ ] Contraste AA verificado en la tabla de la sección 4.2.
- [ ] `prefers-reduced-motion` respetado en anillo de tiempo y transiciones.
- [ ] Tabla de ranking con marcado semántico correcto.
- [ ] Textos de pregunta decodificados correctamente (evitar mostrar `&quot;` o similares — usar `encode=url3986` + decodificación explícita).

---

## 5. Modelo de datos (frontend)

```ts
interface TriviaQuestion {
  id: string;                 // generado localmente (hash de la pregunta)
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'multiple' | 'boolean';
  question: string;
  correctAnswer: string;
  options: string[];          // correcta + incorrectas, ya mezcladas
}

interface GameState {
  status: 'idle' | 'loading' | 'playing' | 'finished' | 'error';
  questions: TriviaQuestion[];
  currentIndex: number;
  score: number;
  streak: number;
  maxStreak: number;
  answers: Array<{
    questionId: string;
    selected: string | null;   // null = sin respuesta (tiempo agotado)
    correct: boolean;
    timeTakenMs: number;
  }>;
  config: {
    amount: number;
    category?: number;
    difficulty?: 'easy' | 'medium' | 'hard';
    type?: 'multiple' | 'boolean';
    secondsPerQuestion: number;
  };
}

interface RankingEntry {
  id: string;
  date: string;                // ISO
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  maxStreak: number;
  category: string;
  difficulty: string;
}
```

---

## 6. Plan de desarrollo sugerido

| Fase | Contenido | Estimado |
|------|-----------|----------|
| 1 | Setup del proyecto (Vite + Vue 3 + TS + Tailwind + Pinia), cliente de Open Trivia DB con manejo de token | 0.5 día |
| 2 | Pantalla de configuración + carga dinámica de categorías | 0.5 día |
| 3 | Store de juego (`gameStore`) + composable `useTimer` (lógica pura, sin UI) | 1 día |
| 4 | `TimerRing` + `QuestionCard` + `AnswerOption` integrados, sin animación aún | 1 día |
| 5 | Feedback de acierto/error + transición entre preguntas (Vue `<Transition>`) | 0.5 día |
| 6 | Pantalla de resultados + `rankingStore` con persistencia en localStorage | 0.5 día |
| 7 | Pase de accesibilidad completo (checklist sección 4.7) | 0.5 día |
| 8 | Responsive final + pulido visual + Lighthouse audit | 0.5 día |
| 9 | README + deploy en Vercel + captura/GIF demo | 0.25 día |

**Total estimado:** ~5.25 días de trabajo enfocado.

---

## 7. Deploy

- Repositorio en GitHub, conectado a **Vercel** (deploy automático en cada push a `main`, preview en cada PR).
- Framework preset en Vercel: Vite (autodetectado).
- Variables de entorno: **ninguna** — Open Trivia DB no requiere key. El único estado "externo" es el session token, que se maneja en runtime desde el cliente.
- Cabeceras recomendadas en `vercel.json`: cache corto para el HTML, cache largo para assets estáticos con hash (comportamiento por defecto de Vite, solo confirmar que Vercel lo respete).
- Dominio: subdominio gratuito de Vercel o dominio propio si ya existe.

---

## 8. Criterios de "terminado" (Definition of Done)

- [ ] Las 8 historias de usuario del MVP funcionan sin errores en consola.
- [ ] Checklist de accesibilidad (sección 4.7) completo.
- [ ] Lighthouse ≥ 90 en Performance/Accessibility/Best Practices, medido en modo incógnito.
- [ ] Manejo de `response_code: 1` y `response_code: 4` de Open Trivia DB verificado manualmente.
- [ ] Ranking local persiste correctamente tras recargar la página y tras cerrar/abrir el navegador.
- [ ] Probado en Chrome, Firefox y Safari (o al menos 2 motores: Blink y WebKit).
- [ ] README con: descripción, stack, decisiones técnicas clave (timer desacoplado, manejo de token), capturas/GIF, link al deploy.
- [ ] Sin warnings de TypeScript ni de ESLint al hacer build.
