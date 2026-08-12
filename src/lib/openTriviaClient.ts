import type { OpenTriviaCategory, OpenTriviaRawQuestion, TriviaQuestion, GameConfig } from '../types/trivia'

const API_BASE = 'https://opentdb.com'
let sessionToken: string | null = null

async function requestToken(): Promise<string> {
  const res = await fetch(`${API_BASE}/api_token.php?command=request`)
  const data = await res.json()
  if (data.response_code === 0) {
    sessionToken = data.token
    return data.token
  }
  throw new Error('Failed to request session token')
}

async function resetToken(): Promise<string> {
  if (!sessionToken) return requestToken()
  const res = await fetch(`${API_BASE}/api_token.php?command=reset&token=${sessionToken}`)
  const data = await res.json()
  if (data.response_code === 0) {
    sessionToken = data.token
    return data.token
  }
  throw new Error('Failed to reset session token')
}

export async function fetchCategories(): Promise<OpenTriviaCategory[]> {
  const res = await fetch(`${API_BASE}/api_category.php`)
  const data = await res.json()
  return data.trivia_categories || []
}

export class TriviaApiError extends Error {
  code: number;
  constructor(code: number, message: string) {
    super(message)
    this.code = code
    this.name = 'TriviaApiError'
  }
}

function decodeBase3986(text: string): string {
  return decodeURIComponent(text)
}

function mapRawQuestion(raw: OpenTriviaRawQuestion): TriviaQuestion {
  const correctAnswer = decodeBase3986(raw.correct_answer)
  const incorrectAnswers = raw.incorrect_answers.map(decodeBase3986)
  
  // Mix answers (simple shuffle)
  const options = [correctAnswer, ...incorrectAnswers].sort(() => Math.random() - 0.5)

  return {
    id: btoa(raw.question + Math.random()).substring(0, 10),
    category: decodeBase3986(raw.category),
    difficulty: raw.difficulty, // easy, medium, hard not encoded
    type: raw.type,
    question: decodeBase3986(raw.question),
    correctAnswer,
    options
  }
}

async function translateQuestions(questions: TriviaQuestion[]): Promise<TriviaQuestion[]> {
  const promises = questions.map(async (q) => {
    // Combine question and options with a delimiter to minimize API calls
    const delimiter = ' ||| '
    const combined = [q.question, ...q.options].join(delimiter)
    
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(combined)}&langpair=en|es`
      const res = await fetch(url)
      const data = await res.json()
      
      if (!data.responseData || !data.responseData.translatedText) {
        return q
      }

      const translatedText = data.responseData.translatedText
      const parts = translatedText.split('|||').map((s: string) => s.trim())
      
      // If the delimiter was lost or mangled during translation, fallback to English for safety
      if (parts.length !== q.options.length + 1) {
        console.warn('Translation delimiter mangled, falling back to English', q.id)
        return q
      }

      const tQuestion = parts[0]
      const tOptions = parts.slice(1)
      const correctIndex = q.options.indexOf(q.correctAnswer)

      return {
        ...q,
        question: tQuestion,
        options: tOptions,
        correctAnswer: tOptions[correctIndex]
      }
    } catch (e) {
      console.error('Translation failed', e)
      return q // Fallback to English
    }
  })

  return Promise.all(promises)
}

export async function fetchQuestions(config: GameConfig): Promise<TriviaQuestion[]> {
  if (!sessionToken) {
    await requestToken()
  }

  const url = new URL(`${API_BASE}/api.php`)
  url.searchParams.set('amount', config.amount.toString())
  url.searchParams.set('encode', 'url3986')
  if (sessionToken) url.searchParams.set('token', sessionToken)
  if (config.category) url.searchParams.set('category', config.category.toString())
  if (config.difficulty) url.searchParams.set('difficulty', config.difficulty)
  if (config.type) url.searchParams.set('type', config.type)

  const res = await fetch(url.toString())
  const data = await res.json()

  // 0: Success
  // 1: No Results
  // 2: Invalid Parameter
  // 3: Token Not Found
  // 4: Token Empty (needs reset)
  
  if (data.response_code === 0) {
    const questions = data.results.map(mapRawQuestion)
    if (config.language === 'es') {
      return await translateQuestions(questions)
    }
    return questions
  }

  if (data.response_code === 4 || data.response_code === 3) {
    // Token is empty or invalid, reset and retry once
    await resetToken()
    // Retry fetching
    return fetchQuestions(config)
  }

  throw new TriviaApiError(data.response_code, 'Failed to fetch questions')
}
