// components/video/VideoPlayer.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipBack, SkipForward, CheckCircle, Loader2, RotateCcw
} from 'lucide-react';
import { VideoContent } from '../../types/video';
import { saveVideoProgress, getVideoProgress } from '../../lib/videoprogress';

// Declaración global para YouTube API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface VideoPlayerProps {
  video: VideoContent;
  onComplete?: () => void;
  onProgress?: (progress: number, currentTime: number) => void;
  autoPlay?: boolean;
  userIdentifier?: string;
}

// Variable global para saber si el API ya se cargó
let isYouTubeAPILoaded = false;
let youtubeAPICallbacks: (() => void)[] = [];

function VideoPlayer({ 
  video, 
  onComplete, 
  onProgress,
  autoPlay = false,
  userIdentifier = ''
}: VideoPlayerProps) {
  // Estados
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.duration || 0);
  const [progress, setProgress] = useState(0);
  const [loadedProgress, setLoadedProgress] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [initialPosition, setInitialPosition] = useState(0);
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [showThumbnail, setShowThumbnail] = useState(true);
  const [apiLoaded, setApiLoaded] = useState(false);

  // Refs
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedProgress = useRef<number>(0);
  const playerContainerId = useRef(`yt-player-${video.id}-${Date.now()}`);
  
  // Refs para tracking de posición actual (importantes para guardado)
  const currentPositionRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const hasCompletedRef = useRef<boolean>(false);
  
  // ✅ NUEVO: Flag para saber si el usuario realmente reprodujo el video en esta sesión
  const hasPlayedInSession = useRef<boolean>(false);

  // Extraer ID de YouTube
  const getYouTubeId = (url: string): string => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    return match ? match[1] : '';
  };

  const youtubeId = getYouTubeId(video.url);

  // Cargar progreso guardado al montar
  useEffect(() => {
    const loadSavedProgress = async () => {
      if (!userIdentifier) {
        setIsLoadingProgress(false);
        return;
      }

      try {
        console.log('[VideoPlayer] Cargando progreso para:', userIdentifier, video.id);
        const saved = await getVideoProgress(userIdentifier, video.id);
        
        if (saved) {
          console.log('[VideoPlayer] Progreso encontrado:', saved.progress, '% posición:', saved.last_position, 's');
          setInitialPosition(saved.last_position || 0);
          setProgress(saved.progress || 0);
          setCurrentTime(saved.last_position || 0);
          setHasCompleted(saved.completed || false);
          hasCompletedRef.current = saved.completed || false;
          lastSavedProgress.current = saved.progress || 0;
          currentPositionRef.current = saved.last_position || 0;
          currentProgressRef.current = saved.progress || 0;
        } else {
          console.log('[VideoPlayer] Sin progreso guardado');
        }
      } catch (error) {
        console.error('[VideoPlayer] Error loading progress:', error);
      } finally {
        setIsLoadingProgress(false);
      }
    };

    loadSavedProgress();
  }, [userIdentifier, video.id]);

  // Cargar YouTube API
  const loadYouTubeAPI = useCallback(() => {
    return new Promise<void>((resolve) => {
      if (isYouTubeAPILoaded && window.YT?.Player) {
        resolve();
        return;
      }

      youtubeAPICallbacks.push(resolve);

      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);

        window.onYouTubeIframeAPIReady = () => {
          console.log('[VideoPlayer] YouTube API cargado');
          isYouTubeAPILoaded = true;
          youtubeAPICallbacks.forEach(cb => cb());
          youtubeAPICallbacks = [];
        };
      }
    });
  }, []);

  // ============================================
  // FUNCIONES DE GUARDADO (definidas primero)
  // ============================================

  // Función directa de guardado (sin useCallback para evitar stale closures)
  const doSaveProgress = async (force: boolean = false) => {
    if (!userIdentifier || !playerRef.current) return;

    try {
      const player = playerRef.current;
      if (!player.getCurrentTime || !player.getDuration) return;

      const current = player.getCurrentTime();
      const total = player.getDuration();
      
      if (!total || total <= 0) return;
      
      const progressPercent = Math.round((current / total) * 100);
      const positionSeconds = Math.round(current);

      // Actualizar refs siempre
      currentPositionRef.current = positionSeconds;
      currentProgressRef.current = progressPercent;

      // Solo guardar si cambió significativamente O es forzado
      const diff = Math.abs(progressPercent - lastSavedProgress.current);
      if (!force && diff < 1 && progressPercent < 90) {
        return;
      }

      console.log(`[VideoPlayer] GUARDANDO: ${progressPercent}% pos: ${positionSeconds}s (force: ${force}, diff: ${diff})`);
      
      await saveVideoProgress(
        userIdentifier, 
        video.id, 
        progressPercent, 
        positionSeconds
      );
      
      lastSavedProgress.current = progressPercent;
      console.log('[VideoPlayer] ✓ Guardado exitoso');
    } catch (error) {
      console.error('[VideoPlayer] Error en guardado:', error);
    }
  };

  // ============================================
  // FUNCIONES DE CONTROL DE INTERVALOS
  // ============================================

  const stopProgressTracking = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  }, []);

  const stopAutoSave = useCallback(() => {
    if (saveIntervalRef.current) {
      clearInterval(saveIntervalRef.current);
      saveIntervalRef.current = null;
    }
  }, []);

  const stopAllIntervals = useCallback(() => {
    stopProgressTracking();
    stopAutoSave();
  }, [stopProgressTracking, stopAutoSave]);

  const startProgressTracking = useCallback(() => {
    if (progressIntervalRef.current) return;

    console.log('[VideoPlayer] Iniciando tracking de progreso');
    progressIntervalRef.current = setInterval(() => {
      if (playerRef.current?.getCurrentTime && playerRef.current?.getDuration) {
        try {
          const current = playerRef.current.getCurrentTime();
          const total = playerRef.current.getDuration();
          
          if (total <= 0) return;
          
          const progressPercent = (current / total) * 100;
          const buffered = playerRef.current.getVideoLoadedFraction() * 100;

          setCurrentTime(current);
          setProgress(progressPercent);
          setLoadedProgress(buffered);
          
          // Actualizar refs siempre
          currentPositionRef.current = Math.round(current);
          currentProgressRef.current = Math.round(progressPercent);

          if (onProgress) {
            onProgress(progressPercent, current);
          }

          // Ya no marcamos como completado al 95%
          // Solo se marca como completado cuando el video TERMINA (handleVideoEnd)
        } catch (e) {
          // Silenciar errores de tracking
        }
      }
    }, 500);
  }, [onProgress]);

  const startAutoSave = useCallback(() => {
    if (saveIntervalRef.current || !userIdentifier) return;

    console.log('[VideoPlayer] Iniciando auto-guardado cada 3s');
    saveIntervalRef.current = setInterval(() => {
      doSaveProgress(false);
    }, 3000); // Cada 3 segundos para minimizar pérdida
  }, [userIdentifier]);

  // ============================================
  // HANDLER DE ESTADOS DE YOUTUBE
  // ============================================

  const handleVideoEnd = useCallback(async () => {
    if (!hasCompletedRef.current) {
      hasCompletedRef.current = true;
      setHasCompleted(true);
      setProgress(100);
      
      if (userIdentifier) {
        try {
          await saveVideoProgress(userIdentifier, video.id, 100, 0);
          console.log('[VideoPlayer] Video marcado como completado');
        } catch (error) {
          console.error('[VideoPlayer] Error saving completion:', error);
        }
      }
      
      if (onComplete) {
        onComplete();
      }
    }
  }, [userIdentifier, video.id, onComplete]);

  // Este handler usa las funciones definidas arriba
  const handleStateChange = useCallback((event: any) => {
    const state = event.data;
    
    switch (state) {
      case 1: // PLAYING
        console.log('[VideoPlayer] ▶ Reproduciendo');
        setIsPlaying(true);
        setIsBuffering(false);
        // ✅ Marcar que el usuario realmente reprodujo el video en esta sesión
        hasPlayedInSession.current = true;
        startProgressTracking();
        startAutoSave();
        break;
        
      case 2: // PAUSED
        console.log('[VideoPlayer] ⏸ Pausado');
        setIsPlaying(false);
        stopProgressTracking();
        // Guardar inmediatamente al pausar
        doSaveProgress(true);
        break;
        
      case 3: // BUFFERING
        setIsBuffering(true);
        break;
        
      case 0: // ENDED
        console.log('[VideoPlayer] ⏹ Terminado');
        setIsPlaying(false);
        stopAllIntervals();
        handleVideoEnd();
        break;
        
      case 5: // CUED
        setIsBuffering(false);
        break;
    }
  }, [startProgressTracking, startAutoSave, stopProgressTracking, stopAllIntervals, handleVideoEnd]);

  // ============================================
  // EFECTO DE GUARDADO AL SALIR DE LA PÁGINA
  // ============================================

  useEffect(() => {
    // Guardar cuando la página se oculta (cambio de pestaña, minimizar, etc.)
    const handleVisibilityChange = () => {
      // ✅ Solo guardar si el usuario reprodujo el video en esta sesión
      if (document.visibilityState === 'hidden' && 
          userIdentifier && 
          hasPlayedInSession.current &&
          currentPositionRef.current > 0) {
        console.log('[VideoPlayer] Página oculta - guardando:', currentProgressRef.current, '%', currentPositionRef.current, 's');
        
        // Usar saveVideoProgress normal - visibilitychange tiene tiempo suficiente
        saveVideoProgress(
          userIdentifier,
          video.id,
          currentProgressRef.current,
          currentPositionRef.current
        ).catch(err => console.error('[VideoPlayer] Error en visibilitychange:', err));
      }
    };

    // Guardar antes de cerrar la página
    const handleBeforeUnload = () => {
      // ✅ Solo guardar si el usuario reprodujo el video en esta sesión
      if (userIdentifier && 
          hasPlayedInSession.current &&
          currentPositionRef.current > 0) {
        console.log('[VideoPlayer] Cerrando página - guardando progreso:', currentProgressRef.current, '%', currentPositionRef.current, 's');
        
        const payload = {
          user_email: userIdentifier,
          video_id: video.id,
          progress: currentProgressRef.current,
          last_position: currentPositionRef.current,
          completed: currentProgressRef.current >= 100 || hasCompletedRef.current,
          updated_at: new Date().toISOString()
        };

        // Usar fetch con keepalive + upsert (POST con Prefer header)
        try {
          fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/video_progress`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
              'Prefer': 'resolution=merge-duplicates,return=minimal'
            },
            body: JSON.stringify(payload),
            keepalive: true
          });
        } catch (e) {
          // Ignorar errores en beforeunload
        }
      }
    };

    // Agregar listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload); // Mejor soporte en móviles

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      
      // ✅ Solo guardar al desmontar si el usuario reprodujo el video en esta sesión
      if (userIdentifier && 
          hasPlayedInSession.current &&
          currentPositionRef.current > 0) {
        console.log('[VideoPlayer] Desmontando - guardando progreso...');
        saveVideoProgress(
          userIdentifier,
          video.id,
          currentProgressRef.current,
          currentPositionRef.current
        ).catch(console.error);
      }
    };
  }, [userIdentifier, video.id]);

  // ============================================
  // INICIALIZACIÓN DEL PLAYER
  // ============================================

  useEffect(() => {
    if (showThumbnail || isLoadingProgress) return;
    if (!youtubeId) {
      console.error('[VideoPlayer] No se pudo extraer ID de YouTube');
      return;
    }

    let mounted = true;

    const initPlayer = async () => {
      await loadYouTubeAPI();
      if (!mounted) return;

      // Limpiar player anterior si existe
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch (e) {}
      }

      console.log('[VideoPlayer] Creando player, posición inicial:', initialPosition);

      playerRef.current = new window.YT.Player(playerContainerId.current, {
        videoId: youtubeId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          enablejsapi: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          playsinline: 1,
          origin: window.location.origin,
          start: Math.floor(initialPosition)
        },
        events: {
          onReady: (event: any) => {
            if (!mounted) return;
            console.log('[VideoPlayer] Player listo');
            setIsReady(true);
            setDuration(event.target.getDuration());
            
            // Ir a la posición guardada (por si start no funcionó)
            if (initialPosition > 0) {
              console.log('[VideoPlayer] Seeking a posición:', initialPosition);
              event.target.seekTo(initialPosition, true);
            }
            
            event.target.playVideo();
          },
          onStateChange: (event: any) => {
            if (!mounted) return;
            handleStateChange(event);
          },
          onError: (event: any) => {
            console.error('[VideoPlayer] Error YouTube:', event.data);
          }
        }
      });
    };

    initPlayer();

    return () => {
      mounted = false;
      stopAllIntervals();
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch (e) {}
      }
    };
  }, [showThumbnail, isLoadingProgress, youtubeId, initialPosition, loadYouTubeAPI, handleStateChange, stopAllIntervals]);

  // ============================================
  // CONTROLES DEL PLAYER
  // ============================================

  const togglePlay = useCallback(() => {
    if (!playerRef.current) return;
    
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    if (!playerRef.current) return;
    
    if (isMuted) {
      playerRef.current.unMute();
    } else {
      playerRef.current.mute();
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const skip = useCallback((seconds: number) => {
    if (!playerRef.current?.getCurrentTime) return;
    
    const current = playerRef.current.getCurrentTime();
    const newTime = Math.max(0, Math.min(current + seconds, duration));
    playerRef.current.seekTo(newTime, true);
    setCurrentTime(newTime);
  }, [duration]);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!playerRef.current) return;
    
    const time = parseFloat(e.target.value);
    playerRef.current.seekTo(time, true);
    setCurrentTime(time);
  }, []);

  const handleProgressBarClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current?.getDuration) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    const newTime = clickPosition * duration;
    
    playerRef.current.seekTo(newTime, true);
    setCurrentTime(newTime);
  }, [duration]);

  const restart = useCallback(() => {
    if (!playerRef.current) return;
    
    playerRef.current.seekTo(0, true);
    setCurrentTime(0);
    setProgress(0);
    playerRef.current.playVideo();
  }, []);

  // Ocultar controles automáticamente
  const handleMouseMove = useCallback(() => {
    setShowControls(true);
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  }, [isPlaying]);

  // Formatear tiempo
  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Iniciar reproducción desde thumbnail
  const handleThumbnailClick = () => {
    setShowThumbnail(false);
  };

  // Thumbnail inicial
  if (showThumbnail) {
    return (
      <div 
        className="relative w-full bg-black rounded-xl overflow-hidden aspect-video cursor-pointer group"
        onClick={handleThumbnailClick}
      >
        {/* Imagen de fondo */}
        <div className="absolute inset-0">
          {video.thumbnail ? (
            <img 
              src={video.thumbnail} 
              alt={video.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
              <Play className="w-16 h-16 text-gray-600" />
            </div>
          )}
        </div>

        {/* Overlay oscuro */}
        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />

        {/* Botón de play central */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:bg-blue-500 transition-all duration-300">
            <Play className="w-10 h-10 text-white ml-1" fill="white" />
          </div>
        </div>

        {/* Información del video */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
          <h3 className="text-white font-semibold text-lg">{video.title}</h3>
          <div className="flex items-center gap-3 mt-2 text-sm text-white/80">
            <span>{formatTime(duration || video.duration || 0)}</span>
            {initialPosition > 0 && (
              <span className="flex items-center gap-1 text-blue-400">
                <span>Continuar desde {formatTime(initialPosition)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Badge obligatorio */}
        {video.required && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            Obligatorio
          </div>
        )}

        {/* Badge completado */}
        {hasCompleted && (
          <div className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Completado
          </div>
        )}
      </div>
    );
  }

  // Loading mientras carga el progreso
  if (isLoadingProgress) {
    return (
      <div className="relative w-full bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        <span className="ml-3 text-white">Cargando progreso...</span>
      </div>
    );
  }

  // Player principal
  return (
    <div 
      ref={containerRef}
      className="relative w-full bg-black rounded-xl overflow-hidden aspect-video group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Contenedor del iframe de YouTube */}
      <div className="absolute inset-0">
        <div id={playerContainerId.current} className="w-full h-full" />
      </div>

      {/* Capa transparente para capturar clicks (sobre el iframe) */}
      <div 
        className="absolute inset-0 z-10"
        onClick={togglePlay}
      />

      {/* Loading overlay */}
      {(!isReady || isBuffering) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        </div>
      )}

      {/* Overlay de controles */}
      <div 
        className={`absolute inset-0 z-30 pointer-events-none transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Gradiente superior */}
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/70 to-transparent" />
        
        {/* Gradiente inferior */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent" />

        {/* Header */}
        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start pointer-events-auto">
          <div>
            <h3 className="text-white font-semibold text-lg drop-shadow-lg">{video.title}</h3>
          </div>
          <div className="flex gap-2">
            {video.required && (
              <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                Obligatorio
              </span>
            )}
            {hasCompleted && (
              <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Completado
              </span>
            )}
          </div>
        </div>

        {/* Botón central de play/pause */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
          {!isPlaying && (
            <button
              onClick={togglePlay}
              className="w-20 h-20 bg-blue-600/90 hover:bg-blue-500 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110"
            >
              <Play className="w-10 h-10 text-white ml-1" fill="white" />
            </button>
          )}
        </div>

        {/* Controles inferiores */}
        <div className="absolute bottom-0 left-0 right-0 p-4 pointer-events-auto">
          {/* Barra de progreso clickeable */}
          <div 
            className="relative h-2 bg-white/20 rounded-full mb-4 cursor-pointer group/progress"
            onClick={handleProgressBarClick}
          >
            {/* Buffer */}
            <div 
              className="absolute top-0 left-0 h-full bg-white/30 rounded-full transition-all"
              style={{ width: `${loadedProgress}%` }}
            />
            {/* Progreso */}
            <div 
              className="absolute top-0 left-0 h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
            {/* Handle */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity"
              style={{ left: `calc(${progress}% - 8px)` }}
            />
          </div>

          {/* Fila de controles */}
          <div className="flex items-center justify-between">
            {/* Controles izquierda */}
            <div className="flex items-center gap-2">
              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" fill="white" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" fill="white" />
                )}
              </button>

              {/* Skip -10s */}
              <button
                onClick={() => skip(-10)}
                className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors"
                title="Retroceder 10s"
              >
                <SkipBack className="w-5 h-5" />
              </button>

              {/* Skip +10s */}
              <button
                onClick={() => skip(10)}
                className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors"
                title="Adelantar 10s"
              >
                <SkipForward className="w-5 h-5" />
              </button>

              {/* Restart */}
              <button
                onClick={restart}
                className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors"
                title="Reiniciar"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              {/* Mute */}
              <button
                onClick={toggleMute}
                className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>

              {/* Tiempo */}
              <span className="text-white text-sm font-medium ml-2">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Controles derecha */}
            <div className="flex items-center gap-2">
              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                {isFullscreen ? (
                  <Minimize className="w-5 h-5" />
                ) : (
                  <Maximize className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;