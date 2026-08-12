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
    return data.results.map(mapRawQuestion)
  }

  if (data.response_code === 4 || data.response_code === 3) {
    // Token is empty or invalid, reset and retry once
    await resetToken()
    // Retry fetching
    return fetchQuestions(config)
  }

  throw new TriviaApiError(data.response_code, 'Failed to fetch questions')
}
