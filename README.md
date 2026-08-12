# ⚡ QuizForge

**QuizForge** es una aplicación web de trivia interactiva y de alta tensión construida como parte del portafolio de **Javier Sebastian**. Destaca por su diseño de estilo **Brutalista**, enfocado en la retroalimentación rápida, animaciones fluidas y una arquitectura escalable.

🚀 **Prueba la aplicación en vivo aquí:** [https://quizforge-coral.vercel.app](https://quizforge-coral.vercel.app)

![QuizForge Preview](https://github.com/PORTFOLIO-Sebastian/quizforge/assets/placeholder.png) <!-- Reemplaza esto con un screenshot real -->

---

## ✨ Características Principales

* **Estética Brutalista**: Paletas de colores oscuras de alto contraste, tipografía técnica (`Space Grotesk`), bordes marcados y sombras sin desenfoque que reaccionan de manera táctil a las interacciones.
* **Tensión Dinámica (Timer Animado)**: El contador de tiempo no es solo un número. Utiliza transiciones y animaciones progresivas (*shake*) impulsadas nativamente por CSS, que aumentan en agresividad cuando quedan 10 y 5 segundos, aumentando la adrenalina sin penalizar el ciclo de vida (*render jank*) de Vue.
* **Sistema Anti-Trampas Integrado**: Rendirse muestra un modal en pantalla completa, pero **el reloj sigue corriendo por detrás**. No hay forma de pausar el juego para buscar respuestas externas.
* **Soporte Multilingüe Ágil**: Aunque la API nativa de *Open Trivia DB* funciona exclusivamente en inglés, QuizForge implementa un **Proxy de Traducción al vuelo** súper optimizado que traduce la pregunta y todas las opciones en un único *Request* concurrente, resultando en carga casi instantánea sin requerir API Keys de servidores de terceros.
* **Totalmente Accesible (A11y)**:
  * 100% Navegable por teclado (selección rápida usando números <kbd>1</kbd>-<kbd>4</kbd> o <kbd>Tab</kbd>).
  * Regiones `aria-live` para narración progresiva mediante lectores de pantalla.
  * Respeta estrictamente la configuración del Sistema Operativo de `prefers-reduced-motion` para anular parpadeos o temblores bruscos de cámara en usuarios sensibles.

## 🛠️ Stack Tecnológico

* **Frontend**: Vue 3 (Composition API, `<script setup>`)
* **Estado y Lógica**: Pinia (con persistencia híbrida vía LocalStorage para el Ranking Local)
* **Estilizado**: Tailwind CSS v4 (Nativo + Custom `@theme` keyframes)
* **Tipado estricto**: TypeScript
* **Tooling y Build**: Vite + vue-tsc (`erasableSyntaxOnly` para compilaciones instantáneas)
* **Iconografía**: Phosphor Icons

## 🚀 Despliegue (Deploy) e Instalación Local

QuizForge está diseñado para poder subirse directamente a Vercel, Netlify o cualquier CDN sin fricción, **no requiere de variables de entorno (API keys)** gracias al proxy de traducción gratuito y de código abierto.

### Instalación Local
```bash
# 1. Clonar el repositorio
git clone https://github.com/PORTFOLIO-Sebastian/quizforge.git

# 2. Entrar a la carpeta
cd quizforge

# 3. Instalar dependencias
npm install

# 4. Iniciar el servidor de desarrollo
npm run dev
```

## 🧠 Arquitectura de la API

Los datos de la trivia son provistos de forma dinámica por **[Open Trivia Database](https://opentdb.com/)**. 
Para evitar que se presenten las mismas preguntas, el *store* gestiona Tokens de Sesión automáticos. Si el *pool* de la categoría se agota (Código de API 4), la aplicación realiza un *reset* interno transparente sin que el jugador deba intervenir.

---
*Diseñado y desarrollado con pasión por Javier Sebastian.*
