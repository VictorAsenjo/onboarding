import React from 'react';
import { Eye, X, BookOpen, CheckCircle } from 'lucide-react';

interface ReviewModeModalProps {
  isOpen: boolean;
  onEnterReview: () => void;
  onClose: () => void;
  score: number;
  totalQuestions: number;
}

function ReviewModeModal({ isOpen, onEnterReview, onClose, score, totalQuestions }: ReviewModeModalProps) {
  if (!isOpen) return null;

  const percentage = (score / totalQuestions) * 100;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden animate-slideUp">
        {/* Header con gradiente */}
        <div className="bg-gradient-to-r from-[#003876] to-[#0057B8] p-8 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl">
              <CheckCircle className="w-12 h-12" />
            </div>
            <div>
              <h2 className="text-3xl font-bold">¡Inducción Completada!</h2>
              <p className="text-white/90 text-lg">Tu calificación: {score}/{totalQuestions} ({percentage}%)</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              ¿Deseas revisar el material nuevamente?
            </h3>
            <p className="text-gray-600 text-lg leading-relaxed mb-6">
              Has completado exitosamente el programa de inducción. Ahora puedes acceder 
              al <span className="font-semibold text-[#003876]">Modo Revisión</span> para 
              consultar el material cuando lo necesites.
            </p>

            {/* Features del modo revisión */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <div className="flex items-center gap-3 mb-4">
                <Eye className="w-6 h-6 text-[#003876]" />
                <h4 className="font-bold text-gray-900 text-lg">En Modo Revisión podrás:</h4>
              </div>
              
              <ul className="space-y-3">
                {[
                  'Navegar libremente por todas las secciones',
                  'Acceder al contenido en cualquier orden',
                  'Revisar toda la información sin restricciones',
                  'Consultar el material como referencia permanente'
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Important Note */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-lg flex-shrink-0">
                <BookOpen className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <p className="text-sm text-amber-900 font-medium mb-1">
                  Nota importante
                </p>
                <p className="text-sm text-amber-800">
                  La evaluación ya está completada. En modo revisión no podrás realizar 
                  el quiz nuevamente, pero tendrás acceso completo a todo el material.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={onEnterReview}
              className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-[#003876] to-[#0057B8] text-white rounded-xl hover:from-[#0057B8] hover:to-[#00A3E0] transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-bold text-lg"
            >
              <Eye className="w-6 h-6" />
              Entrar en Modo Revisión
            </button>
            
            <button
              onClick={onClose}
              className="px-6 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-semibold"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReviewModeModal;