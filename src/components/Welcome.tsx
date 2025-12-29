// components/Welcome.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { Building2, Award, TrendingUp, Users2, Play, Clock, Eye, CheckCircle, AlertCircle } from 'lucide-react';
import VideoPlayer from './video/VideoPlayer';
import { VideoContent } from '../types/video';
import { getVideoProgress } from '../lib/videoprogress';

interface WelcomeProps {
  currentStep: number;
  totalSteps: number;
  userIdentifier?: string;
  onVideoStatusChange?: (completed: boolean, progress: number) => void; // Nuevo callback
}

// Configuración del video de bienvenida (cambiar por el video real de EMIN)
const welcomeVideo: VideoContent = {
  id: 'welcome-intro-2025',
  section: 'welcome',
  title: 'Bienvenida a Grupo EMIN',
  url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 
  duration: 596, // 9:56 en segundos
  required: true,
  description: 'Mensaje de bienvenida y presentación del grupo'
};

function Welcome({ currentStep, totalSteps, userIdentifier = '', onVideoStatusChange }: WelcomeProps) {
  const [loaded, setLoaded] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoCompleted, setVideoCompleted] = useState(false);
  const [isLoadingVideoState, setIsLoadingVideoState] = useState(true);

  // Notificar cambios de estado del video al padre
  useEffect(() => {
    if (onVideoStatusChange) {
      onVideoStatusChange(videoCompleted, videoProgress);
    }
  }, [videoCompleted, videoProgress, onVideoStatusChange]);

  // Cargar estado inicial del video
  useEffect(() => {
    const loadVideoState = async () => {
      if (!userIdentifier) {
        setIsLoadingVideoState(false);
        return;
      }

      try {
        const saved = await getVideoProgress(userIdentifier, welcomeVideo.id);
        if (saved) {
          setVideoProgress(saved.progress || 0);
          setVideoCompleted(saved.completed || false);
        }
      } catch (error) {
        console.error('Error loading video state:', error);
      } finally {
        setIsLoadingVideoState(false);
      }
    };

    loadVideoState();
    setLoaded(true);
  }, [userIdentifier]);

  // Handlers del video
  const handleVideoProgress = useCallback((progress: number, currentTime: number) => {
    setVideoProgress(progress);
  }, []);

  const handleVideoComplete = useCallback(() => {
    setVideoCompleted(true);
    setVideoProgress(100);
    console.log('Video completado!');
  }, []);

  // Formatear tiempo
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stats = [
    { value: '40+', label: 'Años de Experiencia', icon: Award },
    { value: '10', label: 'Empresas del Grupo', icon: Building2 },
    { value: '6', label: 'Países de Presencia', icon: TrendingUp },
    { value: '2000+', label: 'Colaboradores', icon: Users2 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`text-center ${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#003876]/10 rounded-full mb-6">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-medium text-[#003876]">
            PROGRAMA DE INDUCCIÓN 2025
          </span>
        </div>
        
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
          Bienvenido a <span className="text-[#003876]">Grupo EMIN</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Líderes en ingeniería y construcción con más de 40 años de excelencia operacional en Latinoamérica.
        </p>
      </div>

      {/* Stats Grid */}
      <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '100ms' }}>
        {stats.map((stat, index) => (
          <div 
            key={stat.label}
            className="bg-gradient-to-br from-[#003876]/5 to-[#0057B8]/5 rounded-xl p-5 border border-[#003876]/10 text-center hover:border-[#003876]/30 transition-colors"
          >
            <stat.icon className="w-6 h-6 text-[#003876] mx-auto mb-2" />
            <div className="text-3xl font-bold text-[#003876]">{stat.value}</div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Video Section */}
      <div className={`bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '200ms' }}>
        {/* Video Header */}
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#003876] rounded-xl flex items-center justify-center">
                <Play className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{welcomeVideo.title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatTime(welcomeVideo.duration)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {Math.round(videoProgress)}% visto
                  </span>
                </div>
              </div>
            </div>
            
            {/* Badge */}
            <div className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 ${
              videoCompleted 
                ? 'bg-green-100 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-600 border border-red-200'
            }`}>
              {videoCompleted ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Completado
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4" />
                  Obligatorio
                </>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  videoCompleted ? 'bg-green-500' : 'bg-[#00A3E0]'
                }`}
                style={{ width: `${videoProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Video Player */}
        <div className="p-4 bg-gray-900">
          <VideoPlayer
            video={welcomeVideo}
            userIdentifier={userIdentifier}
            onProgress={handleVideoProgress}
            onComplete={handleVideoComplete}
          />
        </div>

        {/* Video Footer */}
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100">
          <div className="flex items-center gap-3">
            {videoCompleted ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-green-700 font-medium">
                  ¡Has completado el video de bienvenida! Puedes continuar a la siguiente sección.
                </p>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 text-[#003876]" />
                <p className="text-gray-600">
                  Mira el video completo para desbloquear la siguiente sección. El progreso se guarda automáticamente.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Topics Preview */}
      <div className={`${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Lo que aprenderás</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: '📚', title: 'Historia y Trayectoria', desc: '40 años de innovación' },
            { icon: '🏢', title: 'Nuestras Empresas', desc: '10 compañías especializadas' },
            { icon: '🌎', title: 'Presencia Global', desc: '6 países en Latinoamérica' },
            { icon: '⭐', title: 'Valores y Cultura', desc: 'Excelencia operacional' },
          ].map((topic, index) => (
            <div 
              key={topic.title}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:border-[#003876]/30 hover:shadow-md transition-all cursor-default"
            >
              <div className="text-3xl mb-3">{topic.icon}</div>
              <h4 className="font-semibold text-gray-900 mb-1">{topic.title}</h4>
              <p className="text-sm text-gray-500">{topic.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      {videoCompleted && (
        <div className={`bg-gradient-to-r from-[#003876] to-[#0057B8] rounded-2xl p-8 text-center text-white ${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
          <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-90" />
          <h3 className="text-2xl font-bold mb-2">¡Excelente!</h3>
          <p className="text-white/80 mb-4">
            Has completado el video de bienvenida. Usa el botón "Siguiente" para continuar con el programa de inducción.
          </p>
        </div>
      )}
    </div>
  );
}

export default Welcome;