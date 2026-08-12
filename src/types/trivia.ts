export interface TriviaQuestion {
  id: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'multiple' | 'boolean';
  question: string;
  correctAnswer: string;
  options: string[];
}

export interface GameConfig {
  amount: number;
  category?: number;
  difficulty?: 'easy' | 'medium' | 'hard' | '';
  type?: 'multiple' | 'boolean' | '';
  secondsPerQuestion: number;
  language?: 'en' | 'es';
}

export interface GameState {
  status: 'idle' | 'loading' | 'playing' | 'finished' | 'error';
  questions: TriviaQuestion[];
  currentIndex: number;
  score: number;
  streak: number;
  maxStreak: number;
  answers: Array<{
    questionId: string;
    selected: string | null;
    correct: boolean;
    timeTakenMs: number;
  }>;
  config: GameConfig;
}

export interface RankingEntry {
  id: string;
  date: string;
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  maxStreak: number;
  category: string;
  difficulty: string;
}

// Open Trivia DB Raw Response Types
export interface OpenTriviaRawQuestion {
  category: string;
  type: 'multiple' | 'boolean';
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

export interface OpenTriviaResponse {
  response_code: number;
  results: OpenTriviaRawQuestion[];
}

export interface OpenTriviaCategory {
  id: number;
  name: string;
}
