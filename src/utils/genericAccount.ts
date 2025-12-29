// utils/genericAccount.ts

/**
 * Lista de cuentas genéricas configuradas
 */
const GENERIC_ACCOUNTS = [
  'induccion@empresa.cl',
  'induccion@emin.cl'
];

/**
 * Patrones regex para cuentas genéricas (ej: induccion+1@empresa.cl)
 */
const GENERIC_PATTERNS = [
  /^induccion\+.*@empresa\.cl$/i,
  /^induccion\+.*@emin\.cl$/i
];

/**
 * Verifica si un email corresponde a una cuenta genérica
 * @param email - Email del usuario
 * @returns true si es cuenta genérica
 */
export const isGenericAccount = (email: string): boolean => {
  if (!email) return false;
  
  const normalizedEmail = email.toLowerCase().trim();
  
  // Verificar contra lista exacta
  if (GENERIC_ACCOUNTS.includes(normalizedEmail)) {
    return true;
  }
  
  // Verificar contra patrones
  return GENERIC_PATTERNS.some(pattern => pattern.test(normalizedEmail));
};

/**
 * Obtiene la configuración específica para cuentas genéricas
 */
export const getGenericAccountConfig = () => ({
  allowMultipleAttempts: true,
  clearProgressOnLogout: true,
  showAttemptHistory: true,
  maxAttempts: undefined, // Sin límite
  requireAllVideos: true,
  enableReviewMode: false // No permite modo revisión
});

/**
 * Obtiene el nombre de identificación para sesión genérica
 * @param attemptNumber - Número de intento
 */
export const getGenericSessionId = (attemptNumber: number): string => {
  return `Sesión #${attemptNumber}`;
};

/**
 * Valida si una cuenta puede iniciar un nuevo intento
 * @param email - Email del usuario
 * @param currentAttempts - Número de intentos actuales
 */
export const canStartNewAttempt = (
  email: string,
  currentAttempts: number
): boolean => {
  if (isGenericAccount(email)) {
    return true; // Sin límite para cuentas genéricas
  }
  
  // Para cuentas normales, solo un intento
  return currentAttempts === 0;
};