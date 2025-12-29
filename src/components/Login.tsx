// components/Login.tsx
import React, { useState } from 'react';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../config/authConfig';
import { useAuth } from '../context/AuthContext';
import { Building2, Shield, Mail, Users, Key, GraduationCap, Loader2 } from 'lucide-react';

function Login() {
  const { instance } = useMsal();
  const { loginWithAccessKey } = useAuth();
  const [loginLoading, setLoginLoading] = useState(false);
  const [showAccessKey, setShowAccessKey] = useState(false);
  const [accessKey, setAccessKey] = useState(['', '', '', '']);
  const [accessKeyError, setAccessKeyError] = useState('');
  const [accessKeyLoading, setAccessKeyLoading] = useState(false);

  const handleMicrosoftLogin = async () => {
    if (loginLoading) return;
    
    try {
      setLoginLoading(true);
      await instance.loginPopup(loginRequest);
    } catch (error) {
      console.error('Error logging in with Microsoft:', error);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAccessKeyChange = (index: number, value: string) => {
    const cleanValue = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    
    const newAccessKey = [...accessKey];
    newAccessKey[index] = cleanValue;
    setAccessKey(newAccessKey);
    setAccessKeyError('');

    if (cleanValue.length === 4 && index < 3) {
      const nextInput = document.getElementById(`access-key-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9-]/g, '').replace(/-/g, '');
    
    if (pastedText.length >= 16) {
      setAccessKey([
        pastedText.slice(0, 4),
        pastedText.slice(4, 8),
        pastedText.slice(8, 12),
        pastedText.slice(12, 16)
      ]);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && accessKey[index] === '' && index > 0) {
      const prevInput = document.getElementById(`access-key-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleAccessKeySubmit = async () => {
    const fullKey = accessKey.join('-');
    
    if (accessKey.some(part => part.length !== 4)) {
      setAccessKeyError('La clave debe tener el formato XXXX-XXXX-XXXX-XXXX');
      return;
    }

    setAccessKeyLoading(true);
    setAccessKeyError('');

    try {
      const result = await loginWithAccessKey(fullKey);
      
      if (!result.success) {
        setAccessKeyError(result.error || 'Clave de acceso inválida');
      }
      // Si es exitoso, el AuthContext actualizará el usuario y se renderizará el contenido
    } catch (error) {
      console.error('Error validating access key:', error);
      setAccessKeyError('Error al procesar la clave de acceso');
    } finally {
      setAccessKeyLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex flex-col items-center justify-center p-4"
         style={{ backgroundImage: 'url("/Background.jpg")' }}>
      
      {/* Logo */}
      <div className="absolute top-6 right-6">
        <img src="/Logo-Grupo-Emin.png" alt="Logo EMIN" className="w-20 h-auto" />
      </div>
      
      {/* Main Card */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="p-8 pb-6 text-center border-b border-gray-200">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="p-2.5 bg-[#003876] rounded-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-gray-900">Grupo EMIN</h1>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Portal de Inducción
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              {showAccessKey ? 'Ingresa tu clave de acceso' : 'Iniciar sesión'}
            </h2>
            <p className="text-sm text-gray-500">
              {showAccessKey 
                ? 'Ingresa la clave proporcionada por el administrador'
                : 'Selecciona tu método de acceso para continuar'
              }
            </p>
          </div>

          <div className="space-y-4">
            {!showAccessKey ? (
              <>
                {/* Microsoft Login */}
                <button
                  onClick={handleMicrosoftLogin}
                  disabled={loginLoading}
                  className="w-full flex items-center justify-center gap-3 bg-[#003876] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#002855] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loginLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 23 23">
                      <path fill="#f3f3f3" d="M0 0h23v23H0z"/>
                      <path fill="#f35325" d="M1 1h10v10H1z"/>
                      <path fill="#81bc06" d="M12 1h10v10H12z"/>
                      <path fill="#05a6f0" d="M1 12h10v10H1z"/>
                      <path fill="#ffba08" d="M12 12h10v10H12z"/>
                    </svg>
                  )}
                  <span>{loginLoading ? 'Iniciando...' : 'Iniciar sesión con Microsoft'}</span>
                </button>

                {/* Divider */}
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-sm text-gray-400">o</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* Access Key Button */}
                <button
                  onClick={() => setShowAccessKey(true)}
                  className="w-full flex items-center justify-center gap-3 bg-white text-gray-700 py-3 px-4 rounded-lg font-semibold border-2 border-gray-200 hover:border-[#003876] hover:text-[#003876] transition-colors"
                >
                  <Key className="w-5 h-5" />
                  <span>Tengo una clave de acceso</span>
                </button>

                {/* Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                  <div className="flex gap-3">
                    <Users className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-blue-900 mb-1">Programa de Inducción</h4>
                      <p className="text-xs text-blue-700">
                        Bienvenido al programa de inducción de Grupo EMIN. Utiliza tu cuenta corporativa o la clave de acceso proporcionada.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Access Key Input */}
                <div className="flex justify-center gap-2" onPaste={handlePaste}>
                  {accessKey.map((part, index) => (
                    <React.Fragment key={index}>
                      <input
                        id={`access-key-${index}`}
                        type="text"
                        value={part}
                        onChange={(e) => handleAccessKeyChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        maxLength={4}
                        className="w-16 h-12 text-center text-lg font-mono font-bold border-2 border-gray-200 rounded-lg focus:border-[#003876] focus:ring-2 focus:ring-blue-100 outline-none transition-all uppercase"
                        placeholder="XXXX"
                      />
                      {index < 3 && (
                        <span className="flex items-center text-gray-300 font-bold text-xl">-</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Error */}
                {accessKeyError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm text-red-600 text-center">{accessKeyError}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  onClick={handleAccessKeySubmit}
                  disabled={accessKeyLoading || accessKey.some(p => p.length !== 4)}
                  className="w-full flex items-center justify-center gap-3 bg-[#003876] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#002855] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {accessKeyLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Building2 className="w-5 h-5" />
                  )}
                  <span>{accessKeyLoading ? 'Verificando...' : 'Acceder'}</span>
                </button>

                {/* Back */}
                <button
                  onClick={() => {
                    setShowAccessKey(false);
                    setAccessKey(['', '', '', '']);
                    setAccessKeyError('');
                  }}
                  className="w-full text-gray-500 hover:text-[#003876] py-2 text-sm font-medium transition-colors"
                >
                  ← Volver al inicio de sesión
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-gray-50 border-t border-gray-200">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-2">¿Necesita asistencia técnica?</p>
            <a href="mailto:ticket@emin.cl" className="text-sm text-[#003876] font-semibold hover:underline flex items-center justify-center gap-2">
              <Mail className="w-4 h-4" />
              ticket@emin.cl
            </a>
            
            <div className="flex items-center justify-center gap-6 mt-4 text-xs text-gray-400">
              <div className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-green-500" />
                <span>Conexión SSL</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span>Sistema Operativo</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 mt-4">
              © {new Date().getFullYear()} Grupo EMIN. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </div>

      {/* Company Logos */}
      <div className="flex flex-wrap justify-center items-center gap-6 mt-8 px-4">
        <img src="/logos-empresas/logo-emin-ic.png" alt="EMIN" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-thm.png" alt="THM" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-morpet.png" alt="MORPET" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-caemin.png" alt="CAEMIN" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-emin-sistemas.png" alt="EMIN Sistemas" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-emin-geoestructuras.png" alt="EMIN Geoestructuras" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-epav.png" alt="EPAV" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-beka.png" alt="BEKA" className="h-6 object-contain opacity-80" />
        <img src="/logos-empresas/logo-agua.png" alt="Agua del Desierto" className="h-6 object-contain opacity-80" />
      </div>
    </div>
  );
}

export default Login;