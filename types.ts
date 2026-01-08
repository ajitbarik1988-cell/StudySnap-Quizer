export type AppState = 
  | 'onboarding' 
  | 'capture' 
  | 'config' 
  | 'generating' 
  | 'playing' 
  | 'results';

export enum PatternType {
  ONE_WORD = 'One Word Answers',
  NAME_TWO = 'Name 2 For Each',
  FILL_BLANKS = 'Fill In The Blanks',
  MCQ = 'Choose Correct Options',
  DIFFERENCE = 'Different Between',
  MATCH = 'Match The Following',
  TRUE_FALSE = 'True And False',
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface UserProfile {
  name: string;
  className: string;
  avatarId: number;
}

export interface Question {
  id: string;
  type: PatternType;
  question: string;
  options?: string[]; // For MCQ, Match (shuffled), Name 2 (hints?)
  answer: string | string[]; // Can be array for Name 2 or Match pairs
  explanation: string;
  userAnswer?: string | string[];
  isCorrect?: boolean;
}

export interface QuizConfigData {
  difficulty: Difficulty;
  patterns: PatternType[];
  timerSeconds: number;
  topic: string;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  timeTaken: number; // seconds
  patternPerformance: Record<PatternType, { correct: number; total: number }>;
}

export interface GeneratedQuiz {
  topic: string;
  questions: Question[];
  config: QuizConfigData;
}
