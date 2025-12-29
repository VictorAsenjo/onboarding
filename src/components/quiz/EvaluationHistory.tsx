// components/quiz/EvaluationHistory.tsx
import React, { useState, useEffect } from 'react';
import { Trophy, TrendingUp, Calendar, Target, BarChart3, Award, ChevronDown, ChevronUp } from 'lucide-react';
import { getUserStats } from '../../lib/evaluation';

interface EvaluationHistoryProps {
  userEmail: string;
}

function EvaluationHistory({ userEmail }: EvaluationHistoryProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getUserStats(userEmail);
        setStats(data);
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [userEmail]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-50';
    if (score >= 6) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 8) return '🎉';
    if (score >= 6) return '👍';
    return '📚';
  };

  return (
    <div className="space-y-6">
      {/* Estadísticas principales */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 rounded-lg">
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Tus Estadísticas</h3>
            <p className="text-sm text-gray-600">Resumen de tu desempeño</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Total de intentos */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Intentos</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalAttempts}</p>
          </div>

          {/* Mejor puntuación */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <span className="text-sm text-gray-600">Mejor</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {stats.bestScore}<span className="text-sm text-gray-500">/10</span>
            </p>
          </div>

          {/* Promedio */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Promedio</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {stats.averageScore}<span className="text-sm text-gray-500">/10</span>
            </p>
          </div>

          {/* Mejora */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600">Mejora</span>
            </div>
            <p className={`text-2xl font-bold ${
              stats.improvementRate >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {stats.improvementRate >= 0 ? '+' : ''}{stats.improvementRate}%
            </p>
          </div>
        </div>
      </div>

      {/* Historial de intentos */}
      <div className="bg-white rounded-xl border border-gray-200">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Historial de Evaluaciones
            </h3>
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
              {stats.totalAttempts} {stats.totalAttempts === 1 ? 'intento' : 'intentos'}
            </span>
          </div>
          {showHistory ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </button>

        {showHistory && (
          <div className="border-t border-gray-200 p-6">
            <div className="space-y-3">
              {stats.history.map((attempt: any, index: number) => (
                <div
                  key={attempt.id}
                  className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getScoreIcon(attempt.score)}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">
                            Intento #{attempt.attempt_number}
                          </span>
                          {index === 0 && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                              Más reciente
                            </span>
                          )}
                          {attempt.score === stats.bestScore && (
                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full flex items-center gap-1">
                              <Award className="w-3 h-3" />
                              Mejor
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-gray-600">
                          {new Date(attempt.completed_at).toLocaleDateString('es-CL', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>

                    <div className={`px-4 py-2 rounded-lg font-bold text-2xl ${getScoreColor(attempt.score)}`}>
                      {attempt.score}/10
                    </div>
                  </div>

                  {attempt.time_taken && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        Tiempo: {Math.floor(attempt.time_taken / 60)} min {attempt.time_taken % 60} seg
                      </span>
                    </div>
                  )}

                  {attempt.incorrect_answers && attempt.incorrect_answers.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Respuestas incorrectas: {attempt.incorrect_answers.length}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {attempt.incorrect_answers.map((_: any, i: number) => (
                          <span
                            key={i}
                            className="w-6 h-6 flex items-center justify-center bg-red-100 text-red-600 rounded text-xs font-medium"
                          >
                            {i + 1}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mensaje motivacional */}
      {stats.lastScore < 7 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">
                ¡Sigue mejorando!
              </h4>
              <p className="text-sm text-blue-700">
                Revisa el material nuevamente y concéntrate en las áreas donde tuviste dificultades. 
                Cada intento es una oportunidad para aprender más sobre nuestra organización.
              </p>
            </div>
          </div>
        </div>
      )}

      {stats.lastScore >= 7 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 rounded-lg flex-shrink-0">
              <Award className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h4 className="font-semibold text-green-900 mb-1">
                ¡Excelente desempeño!
              </h4>
              <p className="text-sm text-green-700">
                Has demostrado un gran conocimiento sobre nuestra organización. 
                Ahora puedes revisar el material cuando quieras en modo revisión.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EvaluationHistory;