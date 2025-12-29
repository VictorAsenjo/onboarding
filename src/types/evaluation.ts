// types/evaluation.ts
export interface IncorrectAnswer {
  question: string;
  userAnswer: string;
  correctAnswer: string;
}

export interface EvaluationAttempt {
  id: string;
  user_email: string;
  attempt_number: number;
  score: number;
  answers: Record<string, string>;
  incorrect_answers: IncorrectAnswer[];
  completed_at: string;
  time_taken?: number;
}

export interface InductionProgress {
  user_email: string;
  is_generic_account: boolean;
  total_attempts: number;
  best_score: number;
  last_attempt_date: string;
  review_mode: boolean;
  has_completed: boolean;
}

export type AppMode = 'induction' | 'review';

export interface AppState {
  mode: AppMode;
  hasCompletedInduction: boolean;
  currentStep: number;
  canAccessQuiz: boolean;
  navigationEnabled: boolean;
  isGenericAccount: boolean;
}