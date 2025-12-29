// lib/progress.ts
import { supabase } from './supabase';

// =============================================
// TIPOS
// =============================================

// NOTA: El campo user_email en la BD almacena el identificador único del usuario
// que puede ser un email (para usuarios Microsoft) o un ID basado en la clave
// de acceso (para usuarios sin email)

export interface QuizProgress {
  user_email: string; // user_identifier en la práctica
  current_question: number;
  answers: Record<string, string>;
  started_at?: string;
  updated_at?: string;
}

export interface InductionProgress {
  user_email: string; // user_identifier en la práctica
  current_step: number;
  completed_steps: number[];
  quiz_started: boolean;
  updated_at?: string;
}

// =============================================
// PROGRESO DEL QUIZ
// =============================================

/**
 * Obtiene el progreso del quiz de un usuario
 * @param userIdentifier - Identificador único del usuario (email o key-based ID)
 */
export async function getQuizProgress(userIdentifier: string): Promise<QuizProgress | null> {
  try {
    const { data, error } = await supabase
      .from('quiz_progress')
      .select('*')
      .eq('user_email', userIdentifier)
      .maybeSingle();

    if (error) {
      console.error('Error getting quiz progress:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Unexpected error getting quiz progress:', error);
    return null;
  }
}

/**
 * Guarda el progreso del quiz
 * @param userIdentifier - Identificador único del usuario
 */
export async function saveQuizProgress(
  userIdentifier: string,
  currentQuestion: number,
  answers: Record<string, string>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('quiz_progress')
      .upsert({
        user_email: userIdentifier,
        current_question: currentQuestion,
        answers: answers,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_email'
      });

    if (error) {
      console.error('Error saving quiz progress:', error);
      throw error;
    }
  } catch (error) {
    console.error('Unexpected error saving quiz progress:', error);
    throw error;
  }
}

/**
 * Elimina el progreso del quiz (cuando se completa o reinicia)
 * @param userIdentifier - Identificador único del usuario
 */
export async function clearQuizProgress(userIdentifier: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('quiz_progress')
      .delete()
      .eq('user_email', userIdentifier);

    if (error) {
      console.error('Error clearing quiz progress:', error);
      throw error;
    }
  } catch (error) {
    console.error('Unexpected error clearing quiz progress:', error);
    throw error;
  }
}

// =============================================
// PROGRESO DE LA INDUCCIÓN
// =============================================

/**
 * Obtiene el progreso de la inducción de un usuario
 * @param userIdentifier - Identificador único del usuario
 */
export async function getInductionProgress(userIdentifier: string): Promise<InductionProgress | null> {
  try {
    const { data, error } = await supabase
      .from('induction_progress')
      .select('*')
      .eq('user_email', userIdentifier)
      .maybeSingle();

    if (error) {
      console.error('Error getting induction progress:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Unexpected error getting induction progress:', error);
    return null;
  }
}

/**
 * Guarda el progreso de la inducción
 * @param userIdentifier - Identificador único del usuario
 */
export async function saveInductionProgress(
  userIdentifier: string,
  currentStep: number,
  completedSteps: number[],
  quizStarted: boolean
): Promise<void> {
  try {
    const { error } = await supabase
      .from('induction_progress')
      .upsert({
        user_email: userIdentifier,
        current_step: currentStep,
        completed_steps: completedSteps,
        quiz_started: quizStarted,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_email'
      });

    if (error) {
      console.error('Error saving induction progress:', error);
      throw error;
    }
  } catch (error) {
    console.error('Unexpected error saving induction progress:', error);
    throw error;
  }
}

/**
 * Elimina el progreso de la inducción
 * @param userIdentifier - Identificador único del usuario
 */
export async function clearInductionProgress(userIdentifier: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('induction_progress')
      .delete()
      .eq('user_email', userIdentifier);

    if (error) {
      console.error('Error clearing induction progress:', error);
      throw error;
    }
  } catch (error) {
    console.error('Unexpected error clearing induction progress:', error);
    throw error;
  }
}

/**
 * Limpia todo el progreso de un usuario (quiz + inducción)
 * @param userIdentifier - Identificador único del usuario
 */
export async function clearAllProgress(userIdentifier: string): Promise<void> {
  await Promise.all([
    clearQuizProgress(userIdentifier),
    clearInductionProgress(userIdentifier)
  ]);
}