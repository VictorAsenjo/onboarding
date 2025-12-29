// contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useMsal } from '@azure/msal-react';
import { graphConfig } from '../config/authConfig';
import { supabase } from '../lib/supabase';

// Tipos
export interface UserData {
  displayName: string;
  email?: string;
  uniqueId: string; // Para identificar al usuario en la BD (email o key-based)
  authType: 'microsoft' | 'accessKey';
}

interface AuthContextType {
  user: UserData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithAccessKey: (key: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Provider
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { instance, accounts } = useMsal();
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessKeyUser, setAccessKeyUser] = useState<UserData | null>(null);

  // Cargar usuario de Microsoft
  useEffect(() => {
    const fetchMicrosoftUser = async () => {
      if (accounts[0]) {
        try {
          const response = await instance.acquireTokenSilent({
            scopes: ['User.Read'],
            account: accounts[0]
          });

          const userDataResponse = await fetch(graphConfig.graphMeEndpoint, {
            headers: {
              Authorization: `Bearer ${response.accessToken}`
            }
          });

          const data = await userDataResponse.json();
          const email = data.mail || data.userPrincipalName;
          setUser({
            displayName: data.displayName,
            email: email,
            uniqueId: email, // Para Microsoft, el email es el identificador único
            authType: 'microsoft'
          });
        } catch (error) {
          console.error('Error fetching Microsoft user data:', error);
        }
      }
      setIsLoading(false);
    };

    // Verificar si hay sesión de access key guardada
    const savedAccessKeyUser = sessionStorage.getItem('accessKeyUser');
    if (savedAccessKeyUser) {
      try {
        const parsed = JSON.parse(savedAccessKeyUser);
        setAccessKeyUser(parsed);
        setUser(parsed);
        setIsLoading(false);
        return;
      } catch {
        sessionStorage.removeItem('accessKeyUser');
      }
    }

    if (accounts[0]) {
      fetchMicrosoftUser();
    } else {
      setIsLoading(false);
    }
  }, [instance, accounts]);

  // Login con clave de acceso
  const loginWithAccessKey = async (key: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('=== LOGIN WITH ACCESS KEY ===');
      console.log('Key received:', key);
      console.log('Key length:', key.length);
      
      // Consulta directa a la tabla access_keys
      console.log('Querying Supabase...');
      const { data, error } = await supabase
        .from('access_keys')
        .select('*')
        .eq('key', key)
        .single();

      console.log('Query complete');
      console.log('Data:', JSON.stringify(data, null, 2));
      console.log('Error:', JSON.stringify(error, null, 2));

      if (error) {
        console.error('Supabase error code:', error.code);
        console.error('Supabase error message:', error.message);
        console.error('Supabase error details:', error.details);
        
        // Si el error es "no rows", la clave no existe
        if (error.code === 'PGRST116') {
          return { success: false, error: 'Clave de acceso no encontrada' };
        }
        
        return { success: false, error: `Error de base de datos: ${error.message}` };
      }

      if (!data) {
        console.log('No data returned');
        return { success: false, error: 'Clave de acceso inválida' };
      }

      console.log('Key found! Checking validations...');
      console.log('is_active:', data.is_active);
      console.log('expires_at:', data.expires_at);

      // Validaciones
      if (data.is_active === false) {
        console.log('Key is not active');
        return { success: false, error: 'Esta clave ha sido desactivada' };
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        console.log('Key is expired');
        return { success: false, error: 'Esta clave ha expirado' };
      }

      console.log('Validations passed! Updating usage...');
      
      // Actualizar registro de uso
      const { error: updateError } = await supabase
        .from('access_keys')
        .update({ 
          used_at: new Date().toISOString(),
          used_by: data.name || 'Usuario'
        })
        .eq('key', key);

      if (updateError) {
        console.error('Error updating usage:', updateError);
        // No fallar si no puede actualizar, solo log
      }

      // Crear usuario
      const userData: UserData = {
        displayName: data.name || 'Usuario',
        email: undefined,
        uniqueId: `key_${key.replace(/-/g, '_')}`,
        authType: 'accessKey'
      };

      console.log('Created user:', userData);

      // Guardar en sessionStorage para persistir
      sessionStorage.setItem('accessKeyUser', JSON.stringify(userData));
      setAccessKeyUser(userData);
      setUser(userData);

      console.log('=== LOGIN SUCCESS ===');
      return { success: true };
    } catch (error) {
      console.error('=== LOGIN EXCEPTION ===');
      console.error('Error type:', typeof error);
      console.error('Error:', error);
      return { success: false, error: 'Error al procesar la clave de acceso' };
    }
  };

  // Logout
  const logout = async () => {
    // Primero limpiar el estado local
    setUser(null);
    setAccessKeyUser(null);
    sessionStorage.removeItem('accessKeyUser');
    
    // Si hay cuenta Microsoft activa, hacer logout de Microsoft
    if (accounts[0]) {
      try {
        await instance.logoutPopup();
      } catch (error) {
        console.error('Error during Microsoft logout:', error);
        // Intentar logout redirect si popup falla
        instance.logoutRedirect().catch(console.error);
      }
    }
  };

  const isAuthenticated = !!user || !!accounts[0];

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated,
      loginWithAccessKey,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}