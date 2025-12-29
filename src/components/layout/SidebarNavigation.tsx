import React from 'react';
import { LucideIcon, Lock, CheckCircle, ChevronRight } from 'lucide-react';

interface Step {
  id: string;
  title: string;
  icon: LucideIcon;
  component: React.ComponentType<any>;
}

interface SidebarNavigationProps {
  steps: Step[];
  currentStep: number;
  onNavigate: (step: number) => void;
  mode: 'induction' | 'review';
  completedSteps: number[];
}

function SidebarNavigation({ 
  steps, 
  currentStep, 
  onNavigate, 
  mode,
  completedSteps 
}: SidebarNavigationProps) {
  
  const isStepAccessible = (stepIndex: number): boolean => {
    if (mode === 'review') {
      return stepIndex < steps.length - 1;
    }
    return stepIndex <= currentStep;
  };

  const isStepCompleted = (stepIndex: number): boolean => {
    return completedSteps.includes(stepIndex);
  };

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex === currentStep) return 'active';
    if (isStepCompleted(stepIndex)) return 'completed';
    if (!isStepAccessible(stepIndex)) return 'locked';
    return 'available';
  };

  const progressPercentage = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <div className="w-72 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col items-center gap-2">
          <img 
            src="/Logo-Grupo-Emin.png" 
            alt="Logo Grupo Emin" 
            className="h-14 object-contain"
          />
          <p className="text-xs text-[#003876]/70 font-medium tracking-wide">Portal de Inducción</p>
        </div>
      </div>

      {/* Progress Section */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">Progreso</span>
          <span className="text-sm font-semibold text-[#003876]">{progressPercentage}%</span>
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#003876] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto p-3">
        <div className="space-y-1">
          {steps.map((step, index) => {
            const status = getStepStatus(index);
            const StepIcon = step.icon;
            const isQuiz = index === steps.length - 1;

            return (
              <button
                key={step.id}
                onClick={() => isStepAccessible(index) && onNavigate(index)}
                disabled={status === 'locked'}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                  ${status === 'active' 
                    ? 'bg-[#003876] text-white' 
                    : status === 'completed'
                    ? 'bg-white hover:bg-gray-50 text-gray-700'
                    : status === 'locked'
                    ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                    : 'bg-white hover:bg-gray-50 text-gray-700'
                  }
                `}
              >
                {/* Icon Container */}
                <div className={`
                  w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors
                  ${status === 'active'
                    ? 'bg-white/15'
                    : status === 'completed'
                    ? 'bg-emerald-50 text-emerald-600'
                    : status === 'locked'
                    ? 'bg-gray-100 text-gray-400'
                    : 'bg-blue-50 text-[#003876]'
                  }
                `}>
                  {status === 'locked' ? (
                    <Lock className="w-4 h-4" />
                  ) : status === 'completed' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <StepIcon className="w-4 h-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 text-left min-w-0">
                  <div className="text-sm font-medium truncate">
                    {step.title}
                  </div>
                  <div className={`text-xs mt-0.5 ${
                    status === 'active' ? 'text-white/70' :
                    status === 'completed' ? 'text-emerald-600' :
                    status === 'locked' ? 'text-gray-400' :
                    'text-gray-500'
                  }`}>
                    {status === 'active' && 'En progreso'}
                    {status === 'completed' && 'Completado'}
                    {status === 'locked' && 'Bloqueado'}
                    {status === 'available' && 'Disponible'}
                  </div>
                </div>

                {/* Arrow for active */}
                {status === 'active' && (
                  <ChevronRight className="w-4 h-4 text-white/70" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className={`
          p-4 rounded-lg
          ${mode === 'review' 
            ? 'bg-emerald-50 border border-emerald-200' 
            : 'bg-blue-50 border border-blue-200'
          }
        `}>
          <div className="flex items-center gap-2 mb-1">
            {mode === 'review' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            ) : (
              <div className="w-4 h-4 rounded-full border-2 border-[#003876]" />
            )}
            <span className={`text-sm font-semibold ${
              mode === 'review' ? 'text-emerald-900' : 'text-[#003876]'
            }`}>
              {mode === 'review' ? 'Modo RevisiÃ³n' : 'InducciÃ³n Activa'}
            </span>
          </div>
          <p className={`text-xs ${
            mode === 'review' ? 'text-emerald-700' : 'text-blue-700'
          }`}>
            {mode === 'review' 
              ? 'Navega libremente por el contenido' 
              : 'Completa todas las secciones'
            }
          </p>
        </div>
      </div>
    </div>
  );
}

export default SidebarNavigation;