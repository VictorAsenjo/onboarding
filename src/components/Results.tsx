import React, { useEffect, useState } from 'react';
import { Trophy, RefreshCw, XCircle, CheckCircle, Award, TrendingUp, Sparkles, Star, Zap, Clock, BarChart3, Eye } from 'lucide-react';

interface ResultsProps {
  score: number;
  totalQuestions: number;
  onRestart: () => void;
  onEnterReviewMode: () => void;
  isTestUser: boolean;
  isGenericUser: boolean;
  incorrectAnswers: Array<{
    question: string;
    userAnswer: string;
    correctAnswer: string;
  }>;
  timeTaken?: number;
}

function Results({ 
  score, 
  totalQuestions, 
  onRestart, 
  onEnterReviewMode,
  isTestUser, 
  isGenericUser,
  incorrectAnswers, 
  timeTaken 
}: ResultsProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const percentage = (score / totalQuestions) * 100;
  const passed = percentage >= 70;

  // Animate score counter
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
        setShowContent(true);
        if (passed) setShowConfetti(true);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [score, passed]);

  const formatTime = (seconds?: number) => {
    if (seconds === undefined || seconds === null) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getPerformanceMessage = () => {
    if (percentage >= 90) return { emoji: '🏆', text: '¡Excepcional!', color: 'text-amber-400' };
    if (percentage >= 70) return { emoji: '🎉', text: '¡Excelente!', color: 'text-green-400' };
    if (percentage >= 50) return { emoji: '👍', text: '¡Buen trabajo!', color: 'text-blue-400' };
    return { emoji: '📚', text: '¡Sigue aprendiendo!', color: 'text-purple-400' };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4 lg:p-8">
      {/* Confetti effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10px',
                backgroundColor: ['#003876', '#0057B8', '#00A3E0', '#10B981', '#F59E0B'][Math.floor(Math.random() * 5)],
                borderRadius: Math.random() > 0.5 ? '50%' : '0',
                animation: `confetti-fall ${3 + Math.random() * 2}s linear forwards`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes confetti-fall {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>

      <div className="relative max-w-4xl w-full">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          
          {/* Header Section */}
          <div className={`relative p-8 lg:p-12 text-center ${
            passed 
              ? 'bg-gradient-to-br from-green-50 to-emerald-50' 
              : 'bg-gradient-to-br from-blue-50 to-indigo-50'
          }`}>
            {/* Decorative elements */}
            <div className="absolute top-4 left-4">
              <Sparkles className={`w-8 h-8 ${passed ? 'text-amber-400' : 'text-[#003876]'} animate-pulse`} />
            </div>
            <div className="absolute top-4 right-4">
              <Star className={`w-6 h-6 ${passed ? 'text-amber-400' : 'text-[#003876]'} animate-pulse`} style={{ animationDelay: '0.5s' }} />
            </div>

            {/* Trophy */}
            <div className="relative inline-block mb-6">
              <div className={`p-6 rounded-full ${passed ? 'bg-amber-100' : 'bg-blue-100'}`}>
                <Trophy className={`w-16 h-16 lg:w-20 lg:h-20 ${passed ? 'text-amber-500' : 'text-[#003876]'}`} />
              </div>
            </div>

            {/* Performance badge */}
            <div className="mb-6">
              <span className="text-5xl mb-2 block">{performance.emoji}</span>
              <h2 className={`text-4xl lg:text-5xl font-bold ${
                passed ? 'text-green-600' : 'text-[#003876]'
              }`}>
                {performance.text}
              </h2>
            </div>

            <p className="text-xl text-gray-600">
              Has completado la evaluación del programa de inducción
            </p>
          </div>

          {/* Score Display */}
          <div className="p-8 lg:p-12">
            {/* Big Score Circle */}
            <div className="flex justify-center mb-12">
              <div className="relative">
                {/* Animated ring */}
                <svg className="w-48 h-48 lg:w-56 lg:h-56 transform -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke={passed ? '#10B981' : '#003876'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${percentage * 2.83} 283`}
                    className="transition-all duration-2000"
                  />
                </svg>
                
                {/* Score number */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-6xl lg:text-7xl font-bold text-gray-900">
                    {animatedScore}
                  </div>
                  <div className="text-2xl text-gray-400">/ {totalQuestions}</div>
                  <div className={`text-sm font-semibold mt-2 ${passed ? 'text-green-600' : 'text-[#003876]'}`}>
                    {percentage}% correcto
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 ${showContent ? 'animate-fade-in' : 'opacity-0'}`}>
              <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-200">
                <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-900">{score}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Correctas</div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-200">
                <XCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-900">{totalQuestions - score}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Incorrectas</div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-200">
                <Clock className="w-6 h-6 text-[#003876] mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-900">{formatTime(timeTaken)}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Tiempo</div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-200">
                <BarChart3 className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-900">{percentage}%</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Porcentaje</div>
              </div>
            </div>

            {/* Performance Badge */}
            <div className={`text-center mb-10 ${showContent ? 'animate-fade-in' : 'opacity-0'}`}>
              <div className={`inline-flex items-center gap-3 px-8 py-4 rounded-2xl ${
                passed
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-blue-50 border border-blue-200'
              }`}>
                {passed ? (
                  <Award className="w-6 h-6 text-green-600" />
                ) : (
                  <TrendingUp className="w-6 h-6 text-[#003876]" />
                )}
                <div className="text-left">
                  <p className={`font-bold text-lg ${passed ? 'text-green-700' : 'text-[#003876]'}`}>
                    {passed ? 'Evaluación Aprobada' : 'Continúa Aprendiendo'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {passed 
                      ? 'Has demostrado conocimiento sobre nuestra organización'
                      : 'Te invitamos a revisar el material para reforzar tu conocimiento'}
                  </p>
                </div>
              </div>
            </div>

            {/* Incorrect Answers Review */}
            {incorrectAnswers.length > 0 && showContent && (
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-amber-100 rounded-xl">
                    <Zap className="w-5 h-5 text-amber-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Áreas de Mejora
                  </h3>
                </div>
                
                <div className="space-y-4">
                  {incorrectAnswers.map((answer, index) => (
                    <div 
                      key={index} 
                      className="bg-gray-50 p-6 rounded-2xl border border-gray-200"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#003876] flex items-center justify-center text-white font-bold text-sm">
                          {index + 1}
                        </div>
                        <p className="font-semibold text-gray-900 text-lg flex-1">
                          {answer.question}
                        </p>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-3 pl-12">
                        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
                          <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-red-600 mb-1">Tu respuesta</div>
                            <p className="text-red-700 font-medium">{answer.userAnswer}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-green-600 mb-1">Respuesta correcta</div>
                            <p className="text-green-700 font-medium">{answer.correctAnswer}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {showContent && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {/* Botón Modo Revisión - Solo para usuarios regulares (no genéricos) */}
                {!isGenericUser && passed && (
                  <button
                    onClick={onEnterReviewMode}
                    className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-[#003876] to-[#0057B8] text-white rounded-xl hover:from-[#0057B8] hover:to-[#00A3E0] transition-all duration-300 shadow-lg hover:shadow-xl font-semibold text-lg"
                  >
                    <Eye className="w-5 h-5" />
                    <span>Entrar en Modo Revisión</span>
                  </button>
                )}

                {/* Botón Reintentar - Solo para usuarios de prueba */}
                {isTestUser && (
                  <button
                    onClick={onRestart}
                    className="flex items-center justify-center gap-3 px-8 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-300 font-semibold text-lg"
                  >
                    <RefreshCw className="w-5 h-5" />
                    <span>Intentar Nuevamente</span>
                  </button>
                )}
              </div>
            )}

            {/* Motivational Message */}
            {!passed && showContent && (
              <div className="mt-8 bg-blue-50 p-6 rounded-2xl border border-blue-200">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-100 rounded-xl flex-shrink-0">
                    <TrendingUp className="w-6 h-6 text-[#003876]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2 text-lg">
                      ¡Sigue Adelante!
                    </h4>
                    <p className="text-gray-600 leading-relaxed">
                      El aprendizaje es un proceso continuo. Revisa nuevamente el material 
                      de inducción y concéntrate en las áreas donde tuviste dificultades. 
                      Cada intento es una oportunidad para conocer mejor nuestra organización.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Results;