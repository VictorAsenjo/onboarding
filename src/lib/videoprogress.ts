// lib/videoProgress.ts
import { supabase } from './supabase';

export interface VideoProgress {
  id?: string;
  user_email: string;
  video_id: string;
  progress: number;
  completed: boolean;
  last_position: number;
  watched_at?: string;
  updated_at?: string;
}

/**
 * Guarda o actualiza el progreso de un video
 * Usa SELECT + INSERT/UPDATE para mayor compatibilidad
 */
export async function saveVideoProgress(
  userEmail: string,
  videoId: string,
  progress: number,
  lastPosition: number
): Promise<void> {
  // Solo marcar como completado al 100% (cuando el video termina)
  const completed = progress >= 100;
  const now = new Date().toISOString();
  
  console.log(`[VideoProgress] Guardando: ${userEmail}, ${videoId}, ${progress}%, pos: ${lastPosition}`);
  
  try {
    // Primero verificar si existe un registro
    const { data: existing, error: selectError } = await supabase
      .from('video_progress')
      .select('id')
      .eq('user_email', userEmail)
      .eq('video_id', videoId)
      .maybeSingle();

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('[VideoProgress] Error en SELECT:', selectError);
      throw selectError;
    }

    if (existing) {
      // UPDATE
      console.log('[VideoProgress] Actualizando registro existente:', existing.id);
      const { error: updateError } = await supabase
        .from('video_progress')
        .update({
          progress: Math.round(progress),
          completed,
          last_position: Math.round(lastPosition),
          updated_at: now
        })
        .eq('id', existing.id);

      if (updateError) {
        console.error('[VideoProgress] Error en UPDATE:', updateError);
        throw updateError;
      }
      console.log('[VideoProgress] UPDATE exitoso');
    } else {
      // INSERT
      console.log('[VideoProgress] Insertando nuevo registro');
      const { error: insertError } = await supabase
        .from('video_progress')
        .insert({
          user_email: userEmail,
          video_id: videoId,
          progress: Math.round(progress),
          completed,
          last_position: Math.round(lastPosition),
          watched_at: now,
          updated_at: now
        });

      if (insertError) {
        console.error('[VideoProgress] Error en INSERT:', insertError);
        throw insertError;
      }
      console.log('[VideoProgress] INSERT exitoso');
    }
  } catch (error) {
    console.error('[VideoProgress] Error inesperado:', error);
    throw error;
  }
}

/**
 * Obtiene el progreso de un video específico
 */
export async function getVideoProgress(
  userEmail: string,
  videoId: string
): Promise<VideoProgress | null> {
  console.log(`[VideoProgress] Cargando: ${userEmail}, ${videoId}`);
  
  try {
    const { data, error } = await supabase
      .from('video_progress')
      .select('*')
      .eq('user_email', userEmail)
      .eq('video_id', videoId)
      .maybeSingle();

    if (error) {
      console.error('[VideoProgress] Error en GET:', error);
      return null;
    }

    if (data) {
      console.log(`[VideoProgress] Encontrado: ${data.progress}%, pos: ${data.last_position}, completed: ${data.completed}`);
    } else {
      console.log('[VideoProgress] No se encontró progreso guardado');
    }

    return data;
  } catch (error) {
    console.error('[VideoProgress] Error inesperado en GET:', error);
    return null;
  }
}

/**
 * Obtiene el progreso de todos los videos de un usuario
 */
export async function getAllVideoProgress(
  userEmail: string
): Promise<VideoProgress[]> {
  try {
    const { data, error } = await supabase
      .from('video_progress')
      .select('*')
      .eq('user_email', userEmail)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error getting all video progress:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error getting all video progress:', error);
    return [];
  }
}

/**
 * Verifica si un video está completado
 */
export async function isVideoCompleted(
  userEmail: string,
  videoId: string
): Promise<boolean> {
  const progress = await getVideoProgress(userEmail, videoId);
  return progress?.completed ?? false;
}

/**
 * Verifica si todos los videos obligatorios están completados
 */
export async function areRequiredVideosCompleted(
  userEmail: string,
  requiredVideoIds: string[]
): Promise<boolean> {
  if (requiredVideoIds.length === 0) return true;
  
  try {
    const { data, error } = await supabase
      .from('video_progress')
      .select('video_id')
      .eq('user_email', userEmail)
      .in('video_id', requiredVideoIds)
      .eq('completed', true);

    if (error) {
      console.error('Error checking required videos:', error);
      return false;
    }

    return (data?.length || 0) >= requiredVideoIds.length;
  } catch (error) {
    console.error('Unexpected error checking required videos:', error);
    return false;
  }
}

/**
 * Marca un video como completado manualmente
 */
export async function markVideoAsCompleted(
  userEmail: string,
  videoId: string
): Promise<void> {
  await saveVideoProgress(userEmail, videoId, 100, 0);
}

/**
 * Resetea el progreso de videos de un usuario (para cuentas genéricas)
 */
export async function resetVideoProgress(userEmail: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('video_progress')
      .delete()
      .eq('user_email', userEmail);

    if (error) {
      console.error('Error resetting video progress:', error);
      throw error;
    }
  } catch (error) {
    console.error('Unexpected error resetting video progress:', error);
    throw error;
  }
}

/**
 * Obtiene estadísticas de videos de un usuario
 */
export async function getVideoStats(userEmail: string): Promise<{
  total: number;
  completed: number;
  inProgress: number;
  totalWatchTime: number;
}> {
  try {
    const progress = await getAllVideoProgress(userEmail);
    
    return {
      total: progress.length,
      completed: progress.filter(p => p.completed).length,
      inProgress: progress.filter(p => !p.completed && p.progress > 0).length,
      totalWatchTime: progress.reduce((acc, p) => acc + (p.last_position || 0), 0)
    };
  } catch (error) {
    console.error('Error getting video stats:', error);
    return { total: 0, completed: 0, inProgress: 0, totalWatchTime: 0 };
  }
}