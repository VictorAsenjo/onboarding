import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircle2, Circle, AlertCircle, Clock, Zap, Target, Brain, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { getQuizProgress, saveQuizProgress, clearQuizProgress } from '../lib/progress';

interface QuizProps {
  onComplete: (
    answers: Record<string, string>, 
    score: number, 
    incorrectAnswers: Array<{
      question: string;
      userAnswer: string;
      correctAnswer: string;
    }>,
    timeTaken?: number
  ) => void;
  currentStep: number;
  totalSteps: number;
  quizStarted: boolean;
  userIdentifier: string; // Identificador único del usuario (email o key-based)
}

const questions = [
  {
    id: 'q1',
    question: '¿En qué año fue fundado Emin IC?',
    options: ['1980', '1984', '1990', '1995'],
    correct: '1984',
  },
  {
    id: 'q2',
    question: '¿Cuántas compañías conforman actualmente el grupo?',
    options: ['8', '9', '10', '12'],
    correct: '10',
  },
  {
    id: 'q3',
    question: '¿Cuál es la empresa más grande del grupo?',
    options: ['Morpet', 'EPAV', 'Ingeniería y construcción', 'Sistemas geotécnicos'],
    correct: 'Ingeniería y construcción',
  },
  {
    id: 'q4',
    question: '¿En qué año fue fundado el Hotel Agua del Desierto?',
    options: ['2000', '2002', '2004', '2006'],
    correct: '2004',
  },
  {
    id: 'q5',
    question: '¿Cuál es la especialización de Morpet?',
    options: ['Construcción de hoteles', 'Tecnologías termoplásticas', 'Pavimentación', 'Servicios geotécnicos'],
    correct: 'Tecnologías termoplásticas',
  },
  {
    id: 'q6',
    question: '¿En qué ciudad se encuentra el Hotel Agua del Desierto?',
    options: ['Santiago', 'Calama', 'Antofagasta', 'Los Ángeles'],
    correct: 'Calama',
  },
  {
    id: 'q7',
    question: '¿Cuál es la especialización de EPAV?',
    options: ['Construcción de hoteles', 'Tecnologías termoplásticas', 'Reparación y mantenimiento de pavimentos', 'Servicios geotécnicos'],
    correct: 'Reparación y mantenimiento de pavimentos',
  },
  {
    id: 'q8',
    question: '¿Cuál es la empresa más recientemente adquirida por el grupo?',
    options: ['EPAV', 'Morpet', 'CAEMIN', 'THM'],
    correct: 'CAEMIN',
  },
  {
    id: 'q9',
    question: '¿En cuántos países tiene presencia el grupo?',
    options: ['3', '4', '5', '6'],
    correct: '6',
  },
  {
    id: 'q10',
    question: '¿Cuál es el propósito principal del grupo?',
    options: ['Maximizar ganancias', 'Expandirse globalmente', 'Desarrollar empresas de excelencia para contribuir a un mundo mejor', 'Ser líder en construcción'],
    correct: 'Desarrollar empresas de excelencia para contribuir a un mundo mejor',
  },
];

function Quiz({ onComplete, quizStarted, userIdentifier }: QuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [streak, setStreak] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const startTimeRef = useRef<number>(Date.now());
  const hasLoadedRef = useRef(false);

  // Cargar progreso guardado al montar
  useEffect(() => {
    // Si el quiz no ha iniciado, no hacer nada (no cambiar isLoading)
    if (!quizStarted) return;
    
    // Si ya cargó, no volver a cargar
    if (hasLoadedRef.current) {
      setIsLoading(false);
      return;
    }
    
    const loadProgress = async () => {
      // Si no hay userIdentifier, simplemente no cargar progreso previo
      if (!userIdentifier) {
        console.log('No userIdentifier, starting fresh quiz');
        hasLoadedRef.current = true;
        setIsLoading(false);
        return;
      }
      
      try {
        const savedProgress = await getQuizProgress(userIdentifier);
        
        if (savedProgress) {
          setCurrentQuestion(savedProgress.current_question || 0);
          setAnswers(savedProgress.answers || {});
          
          // Calcular tiempo transcurrido desde que empezó
          if (savedProgress.started_at) {
            const startedAt = new Date(savedProgress.started_at).getTime();
            const elapsed = Math.floor((Date.now() - startedAt) / 1000);
            setElapsedTime(elapsed);
            startTimeRef.current = startedAt;
          }
        }
      } catch (error) {
        console.error('Error loading quiz progress:', error);
        // Si hay error (tabla no existe, etc), simplemente empezar de cero
      } finally {
        hasLoadedRef.current = true;
        setIsLoading(false);
      }
    };

    loadProgress();
  }, [userIdentifier, quizStarted]);

  // Timer
  useEffect(() => {
    if (!quizStarted || isLoading) return;
    
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    
    return () => clearInterval(timer);
  }, [quizStarted, isLoading]);

  // Guardar progreso cuando cambia la pregunta o las respuestas (opcional, no crítico)
  useEffect(() => {
    if (!userIdentifier || !quizStarted || isLoading || !hasLoadedRef.current) return;
    if (Object.keys(answers).length === 0) return; // No guardar si no hay respuestas
    
    const saveProgress = async () => {
      try {
        await saveQuizProgress(userIdentifier, currentQuestion, answers);
      } catch (error) {
        // Silenciosamente ignorar errores de guardado - no es crítico
        console.warn('Could not save quiz progress (non-critical):', error);
      }
    };

    // Debounce para no guardar en cada cambio mínimo
    const timeoutId = setTimeout(saveProgress, 1000);
    return () => clearTimeout(timeoutId);
  }, [userIdentifier, currentQuestion, answers, quizStarted, isLoading]);

  const handleAnswer = useCallback(async (answer: string) => {
    if (showFeedback || isSaving) return;
    
    setSelectedAnswer(answer);
    const correct = answer === questions[currentQuestion].correct;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }
    
    const newAnswers = { ...answers, [questions[currentQuestion].id]: answer };
    setAnswers(newAnswers);

    setTimeout(async () => {
      setSelectedAnswer(null);
      setShowFeedback(false);
      
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        // Quiz completado
        setIsSaving(true);
        
        let score = 0;
        const incorrectAnswers = [];
        
        for (const question of questions) {
          if (newAnswers[question.id] === question.correct) {
            score++;
          } else {
            incorrectAnswers.push({
              question: question.question,
              userAnswer: newAnswers[question.id],
              correctAnswer: question.correct
            });
          }
        }
        
        // Limpiar progreso guardado (opcional, no crítico)
        if (userIdentifier) {
          try {
            await clearQuizProgress(userIdentifier);
          } catch (error) {
            console.warn('Could not clear quiz progress (non-critical):', error);
          }
        }
        
        const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
        onComplete(newAnswers, score, incorrectAnswers, timeTaken);
      }
    }, 1500);
  }, [answers, currentQuestion, onComplete, userIdentifier, showFeedback, isSaving]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Warning if quiz hasn't started
  if (!quizStarted) {
    return (
      <div className="min-h-[500px] bg-gray-50 rounded-2xl p-8 lg:p-12 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-amber-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Evaluación de Conocimientos
          </h2>
          
          <p className="text-gray-600 mb-6">
            Por favor, revisa todo el material antes de comenzar la evaluación.
          </p>
          
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center gap-3 text-gray-600 text-sm">
              <ChevronRight className="w-4 h-4 text-[#003876]" />
              <span>Usa el botón "Anterior" para volver al contenido</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-[500px] bg-gray-50 rounded-2xl p-8 lg:p-12 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-[#003876] animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando tu progreso...</p>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 rounded-xl p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200">
            <Brain className="w-4 h-4 text-[#003876]" />
            <span className="font-semibold text-gray-900">
              {currentQuestion + 1} / {questions.length}
            </span>
          </div>
          
          {streak >= 2 && (
            <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-lg border border-amber-200">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="font-semibold text-amber-700">{streak}x Racha</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="font-mono font-semibold text-gray-900">{formatTime(elapsedTime)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">Progreso</span>
          <span className="text-sm font-bold text-[#003876]">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#003876] rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Question dots */}
        <div className="flex justify-center gap-1.5 mt-4">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentQuestion
                  ? 'w-6 bg-[#003876]'
                  : index < currentQuestion
                  ? 'w-1.5 bg-green-500'
                  : 'w-1.5 bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {/* Question Header */}
        <div className="bg-gray-50 border-b border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-[#003876]" />
            <span className="text-xs font-semibold text-[#003876] uppercase tracking-wider">
              Pregunta {currentQuestion + 1}
            </span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 leading-relaxed">
            {currentQ.question}
          </h3>
        </div>
        
        {/* Options */}
        <div className="p-6 space-y-3">
          {currentQ.options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const isCorrectOption = option === currentQ.correct;
            const optionLetter = String.fromCharCode(65 + index);
            
            let optionClasses = 'bg-white border-2 border-gray-200 hover:border-[#003876] hover:bg-blue-50';
            
            if (showFeedback && isSelected) {
              optionClasses = isCorrectOption
                ? 'bg-green-50 border-2 border-green-500'
                : 'bg-red-50 border-2 border-red-500';
            } else if (showFeedback && isCorrectOption && !isSelected) {
              optionClasses = 'bg-green-50 border-2 border-green-500';
            }
            
            return (
              <button
                key={option}
                onClick={() => handleAnswer(option)}
                disabled={showFeedback || isSaving}
                className={`w-full p-4 rounded-xl transition-all duration-200 text-left ${optionClasses} ${
                  showFeedback || isSaving ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm transition-all ${
                    showFeedback && isSelected
                      ? isCorrectOption
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                      : showFeedback && isCorrectOption
                      ? 'bg-green-500 text-white'
                      : 'bg-[#003876] text-white'
                  }`}>
                    {showFeedback && isSelected ? (
                      isCorrectOption ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )
                    ) : (
                      optionLetter
                    )}
                  </div>
                  
                  <span className={`flex-1 font-medium ${
                    showFeedback && isSelected
                      ? isCorrectOption
                        ? 'text-green-700'
                        : 'text-red-700'
                      : showFeedback && isCorrectOption
                      ? 'text-green-700'
                      : 'text-gray-700'
                  }`}>
                    {option}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {showFeedback && (
          <div className={`mx-6 mb-6 p-4 rounded-xl ${
            isCorrect
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center gap-3">
              {isCorrect ? (
                <>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Sparkles className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-green-700">¡Excelente!</p>
                    <p className="text-sm text-green-600">Respuesta correcta</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-2 bg-red-100 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="font-bold text-red-700">No exactamente</p>
                    <p className="text-sm text-red-600">
                      La respuesta correcta era: <span className="font-semibold">{currentQ.correct}</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Helper */}
      <p className="text-center text-gray-500 text-sm">
        Tu progreso se guarda automáticamente
      </p>
    </div>
  );
}

export default Quiz;