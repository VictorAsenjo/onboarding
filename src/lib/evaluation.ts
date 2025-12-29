// lib/evaluation.ts
import { supabase } from './supabase';
import { EvaluationAttempt, InductionProgress, IncorrectAnswer } from '../types/evaluation';
import { isGenericAccount } from '../utils/genericAccount';

/**
 * Guarda un intento de evaluación
 */
export async function saveEvaluationAttempt(
  userEmail: string,
  score: number,
  answers: Record<string, string>,
  incorrectAnswers: IncorrectAnswer[],
  timeTaken?: number,
  userName?: string // ✅ NUEVO: nombre del usuario de Microsoft Graph
): Promise<void> {
  try {
    // Obtener el número de intento
    const attemptNumber = await getNextAttemptNumber(userEmail);

    // Guardar el intento
    const { error: attemptError } = await supabase
      .from('evaluation_attempts')
      .insert({
        user_email: userEmail,
        attempt_number: attemptNumber,
        score,
        answers,
        incorrect_answers: incorrectAnswers,
        time_taken: timeTaken
      });

    if (attemptError) throw attemptError;

    // Actualizar o crear registro de progreso
    const isGeneric = isGenericAccount(userEmail);
    const { data: existingProgress } = await supabase
      .from('induction_completions')
      .select('*')
      .eq('user_email', userEmail)
      .maybeSingle();

    if (existingProgress) {
      // Actualizar registro existente
      const newBestScore = Math.max(existingProgress.best_score || 0, score);
      
      // ✅ Construir objeto de actualización
      const updateData: Record<string, any> = {
        score: score,
        best_score: newBestScore,
        total_attempts: (existingProgress.total_attempts || 0) + 1,
        completed_at: new Date().toISOString(),
        is_generic_account: isGeneric
      };

      // ✅ Solo actualizar user_name si se proporciona y no existía antes
      if (userName && !existingProgress.user_name) {
        updateData.user_name = userName;
      }
      
      const { error: updateError } = await supabase
        .from('induction_completions')
        .update(updateData)
        .eq('user_email', userEmail);

      if (updateError) throw updateError;
    } else {
      // Crear nuevo registro
      const insertData: Record<string, any> = {
        user_email: userEmail,
        score,
        best_score: score,
        total_attempts: 1,
        is_generic_account: isGeneric,
        review_mode: false,
        completed_at: new Date().toISOString()
      };

      // ✅ Incluir user_name si está disponible
      if (userName) {
        insertData.user_name = userName;
      }

      const { error: insertError } = await supabase
        .from('induction_completions')
        .insert(insertData);

      if (insertError) throw insertError;
    }
  } catch (error) {
    console.error('Error saving evaluation attempt:', error);
    throw error;
  }
}

/**
 * Obtiene el siguiente número de intento para un usuario
 */
async function getNextAttemptNumber(userEmail: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('evaluation_attempts')
      .select('attempt_number')
      .eq('user_email', userEmail)
      .order('attempt_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') throw error; // Ignore "no rows" error

    return (data?.attempt_number || 0) + 1;
  } catch (error) {
    console.error('Error getting next attempt number:', error);
    return 1;
  }
}

/**
 * Obtiene el historial de intentos de un usuario
 */
export async function getEvaluationHistory(
  userEmail: string
): Promise<EvaluationAttempt[]> {
  try {
    const { data, error } = await supabase
      .from('evaluation_attempts')
      .select('*')
      .eq('user_email', userEmail)
      .order('completed_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error getting evaluation history:', error);
    return [];
  }
}

/**
 * Obtiene el progreso de inducción de un usuario
 */
export async function getInductionProgress(
  userEmail: string
): Promise<InductionProgress | null> {
  try {
    const { data, error } = await supabase
      .from('induction_completions')
      .select('*')
      .eq('user_email', userEmail)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') throw error;

    if (!data) return null;

    return {
      user_email: data.user_email,
      is_generic_account: data.is_generic_account || false,
      total_attempts: data.total_attempts || 1,
      best_score: data.best_score || data.score,
      last_attempt_date: data.completed_at,
      review_mode: data.review_mode || false,
      has_completed: true
    };
  } catch (error) {
    console.error('Error getting induction progress:', error);
    return null;
  }
}

/**
 * Habilita el modo revisión para un usuario
 */
export async function enableReviewMode(userEmail: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('induction_completions')
      .update({ review_mode: true })
      .eq('user_email', userEmail);

    if (error) throw error;
  } catch (error) {
    console.error('Error enabling review mode:', error);
    throw error;
  }
}

/**
 * Obtiene estadísticas de un usuario
 */
export async function getUserStats(userEmail: string) {
  try {
    const [history, progress] = await Promise.all([
      getEvaluationHistory(userEmail),
      getInductionProgress(userEmail)
    ]);

    if (!history.length || !progress) {
      return null;
    }

    const scores = history.map(h => h.score);
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const improvementRate = history.length > 1 
      ? ((history[0].score - history[history.length - 1].score) / history[history.length - 1].score) * 100
      : 0;

    return {
      totalAttempts: progress.total_attempts,
      bestScore: progress.best_score,
      lastScore: history[0].score,
      averageScore: Math.round(averageScore * 10) / 10,
      improvementRate: Math.round(improvementRate),
      history
    };
  } catch (error) {
    console.error('Error getting user stats:', error);
    return null;
  }
}

/**
 * Reinicia el progreso de un usuario (solo para cuentas genéricas o test)
 */
export async function resetUserProgress(userEmail: string): Promise<void> {
  if (!isGenericAccount(userEmail)) {
    throw new Error('Solo las cuentas genéricas pueden reiniciar su progreso');
  }

  try {
    // No eliminamos el historial, solo marcamos para nueva sesión
    // Esto permite mantener estadísticas
    const { error } = await supabase
      .from('induction_completions')
      .update({
        review_mode: false,
        completed_at: null
      })
      .eq('user_email', userEmail);

    if (error) throw error;
  } catch (error) {
    console.error('Error resetting user progress:', error);
    throw error;
  }
}