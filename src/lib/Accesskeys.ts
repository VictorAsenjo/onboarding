// lib/accessKeys.ts
import { supabase } from './supabase';

export interface AccessKey {
  id: string;
  key: string;
  name: string;
  created_by: string;
  created_at: string;
  used_at?: string;
  used_by?: string;
  is_active: boolean;
  expires_at?: string;
  notes?: string;
}

/**
 * Genera una clave de acceso única
 */
export function generateAccessKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = 4;
  const segmentLength = 4;
  
  const key = Array(segments)
    .fill(null)
    .map(() => {
      return Array(segmentLength)
        .fill(null)
        .map(() => chars[Math.floor(Math.random() * chars.length)])
        .join('');
    })
    .join('-');
    
  return key;
}

/**
 * Crea una nueva clave de acceso
 */
export async function createAccessKey(
  name: string,
  createdBy: string,
  notes?: string,
  expiresAt?: string
): Promise<AccessKey | null> {
  try {
    const key = generateAccessKey();
    
    const { data, error } = await supabase
      .from('access_keys')
      .insert({
        key,
        name,
        created_by: createdBy,
        notes,
        expires_at: expiresAt,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating access key:', error);
    return null;
  }
}

/**
 * Valida una clave de acceso
 */
export async function validateAccessKey(key: string): Promise<{
  valid: boolean;
  keyData?: AccessKey;
  reason?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('access_keys')
      .select('*')
      .eq('key', key.toUpperCase())
      .single();

    if (error || !data) {
      return { valid: false, reason: 'Clave no encontrada' };
    }

    if (!data.is_active) {
      return { valid: false, reason: 'Clave desactivada' };
    }

    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      return { valid: false, reason: 'Clave expirada' };
    }

    return { valid: true, keyData: data };
  } catch (error) {
    console.error('Error validating access key:', error);
    return { valid: false, reason: 'Error al validar la clave' };
  }
}

/**
 * Marca una clave como usada
 */
export async function markKeyAsUsed(keyId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('access_keys')
      .update({
        used_at: new Date().toISOString(),
        used_by: keyId // Se actualizará con el nombre del usuario después
      })
      .eq('id', keyId);

    if (error) throw error;
  } catch (error) {
    console.error('Error marking key as used:', error);
  }
}

/**
 * Obtiene todas las claves de acceso
 */
export async function getAllAccessKeys(): Promise<AccessKey[]> {
  try {
    const { data, error } = await supabase
      .from('access_keys')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting access keys:', error);
    return [];
  }
}

/**
 * Desactiva una clave de acceso
 */
export async function deactivateAccessKey(keyId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('access_keys')
      .update({ is_active: false })
      .eq('id', keyId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deactivating access key:', error);
    return false;
  }
}

/**
 * Reactiva una clave de acceso
 */
export async function reactivateAccessKey(keyId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('access_keys')
      .update({ is_active: true })
      .eq('id', keyId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error reactivating access key:', error);
    return false;
  }
}

/**
 * Elimina una clave de acceso
 */
export async function deleteAccessKey(keyId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('access_keys')
      .delete()
      .eq('id', keyId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting access key:', error);
    return false;
  }
}

/**
 * Verifica si un usuario es administrador
 */
export async function isAdmin(email: string): Promise<boolean> {
  const ADMIN_EMAILS = [
    'pgonzalezs@emin.cl',
    'vpulgarr@emin.cl',
    'valvarezo@emin.cl',
    // Agregar más emails de administradores aquí
  ];
  
  return ADMIN_EMAILS.includes(email.toLowerCase().trim());
}