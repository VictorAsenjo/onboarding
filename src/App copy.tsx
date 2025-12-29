import React, { useState, useEffect } from 'react';
import { Building2, History, Users, Globe, Briefcase, GraduationCap, ChevronRight, ChevronLeft, LogOut, Menu, X as CloseIcon, Shield } from 'lucide-react';
import { useMsal } from '@azure/msal-react';
import Welcome from './components/Welcome';
import CompanyInfo from './components/CompanyInfo';
import Services from './components/Services';
import International from './components/International';
import Quiz from './components/Quiz';
import Results from './components/Results';
import Login from './components/Login';
import UserInfo from './components/UserInfo';
import AdminPanel from './components/admin/AdminPanel';
import { TEST_USERS } from './config/authConfig';
import { checkInductionCompletion, getInductionScore } from './lib/supabase';
import InteractiveTimeline from './components/sections/InteractiveTimeline';
import { useAppMode } from './hooks/useAppMode';
import ModeIndicator from './components/layout/ModeIndicator';
import ReviewModeModal from './components/layout/ReviewModeModal';
import SidebarNavigation from './components/layout/SidebarNavigation';
import { isGenericAccount } from './utils/genericAccount';
import { saveEvaluationAttempt } from './lib/evaluation';
import { useAuth } from './context/AuthContext';
import { 
  getInductionProgress, 
  saveInductionProgress, 
  clearAllProgress 
} from './lib/progress';

// Lista de emails de administradores
const ADMIN_USERS = [
  'valvarezo@emin.cl',
  // Agregar más emails de administradores aquí
];

function App() {
  const { instance } = useMsal();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();

  // Identificador único del usuario (funciona con email o clave de acceso)
  const userIdentifier = user?.uniqueId || '';
  
  // isTestUser solo aplica a usuarios con email
  const isTestUser = TEST_USERS.includes(user?.email || '');
  
  // isGeneric solo aplica a usuarios con email
  const isGenericUser = user?.email ? isGenericAccount(user.email) : false;

  // isAdmin - verificar si el usuario es administrador
  const isAdmin = ADMIN_USERS.includes(user?.email || '');

  // Estado para mostrar panel de admin
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Definir steps PRIMERO (antes de useAppMode)
  const steps = [
    { id: 'welcome', title: 'Bienvenido', icon: Users, component: Welcome },
    { id: 'company', title: 'Información de la Empresa', icon: Building2, component: CompanyInfo },
    { id: 'history', title: 'Hitos', icon: History, component: InteractiveTimeline },
    { id: 'services', title: 'Servicios', icon: Briefcase, component: Services },
    { id: 'international', title: 'Presencia Internacional', icon: Globe, component: International },
    { id: 'quiz', title: 'Evaluación', icon: GraduationCap, component: Quiz },
  ];

  // Hook de modo (necesita steps.length)
  const appState = useAppMode(userIdentifier, steps.length);
  const { 
    mode, 
    currentStep, 
    canAccessQuiz, 
    navigationEnabled,
    setCurrentStep,
    canNavigateToStep,
    isStepLocked,
    setMode
  } = appState;

  // Estados adicionales
  const [hasCompletedInduction, setHasCompletedInduction] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [incorrectAnswers, setIncorrectAnswers] = useState<Array<{
    question: string;
    userAnswer: string;
    correctAnswer: string;
  }>>([]);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  
  // Estados para modo revisión
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // Check completion status on mount
  useEffect(() => {
    async function checkCompletion() {
      if (!userIdentifier) {
        setIsLoading(false);
        return;
      }

      try {
        const completed = await checkInductionCompletion(userIdentifier);
        if (completed) {
          const savedScore = await getInductionScore(userIdentifier);
          setScore(savedScore || 0);
          setHasCompletedInduction(true);
          
          // Para cuentas regulares (no genéricas), mostrar modal de modo revisión
          if (!isGenericUser) {
            setShowReviewModal(true);
          }
        }
      } catch (error) {
        console.error('Error checking completion status:', error);
      }
      setIsLoading(false);
    }

    checkCompletion();
  }, [userIdentifier, isGenericUser]);

  // Cargar progreso desde Supabase
  useEffect(() => {
    if (!userIdentifier || hasCompletedInduction) return;
    
    const loadProgress = async () => {
      try {
        const savedProgress = await getInductionProgress(userIdentifier);
        
        if (savedProgress) {
          setCurrentStep(savedProgress.current_step);
          setCompletedSteps(savedProgress.completed_steps || []);
          setQuizStarted(savedProgress.quiz_started);
        }
      } catch (error) {
        console.error('Error loading induction progress:', error);
      }
    };

    loadProgress();
  }, [userIdentifier, hasCompletedInduction, setCurrentStep]);

  // Guardar progreso en Supabase (con debounce)
  useEffect(() => {
    if (!userIdentifier || hasCompletedInduction || isLoading) return;
    
    const saveProgress = async () => {
      try {
        await saveInductionProgress(
          userIdentifier,
          currentStep,
          completedSteps,
          quizStarted
        );
      } catch (error) {
        console.error('Error saving induction progress:', error);
      }
    };

    // Debounce para evitar muchas escrituras
    const timeoutId = setTimeout(saveProgress, 500);
    return () => clearTimeout(timeoutId);
  }, [currentStep, quizStarted, completedSteps, userIdentifier, hasCompletedInduction, isLoading]);

  // Marcar paso como completado cuando se avanza
  useEffect(() => {
    if (mode === 'induction' && currentStep > 0) {
      const prevStep = currentStep - 1;
      if (!completedSteps.includes(prevStep)) {
        setCompletedSteps(prev => [...prev, prevStep]);
      }
    }
  }, [currentStep, mode, completedSteps]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      if (currentStep === steps.length - 2) {
        setQuizStarted(true);
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0 && !quizStarted) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSidebarNavigate = (stepIndex: number) => {
    if (canNavigateToStep(stepIndex)) {
      setCurrentStep(stepIndex);
      setShowMobileSidebar(false);
    }
  };

  const handleEnterReviewMode = () => {
    setMode('review');
    setShowReviewModal(false);
    setQuizCompleted(false); // Salir de la pantalla de Results
    setCurrentStep(0); // Empezar desde el principio
  };

  const handleQuizComplete = async (
    answers: Record<string, string>, 
    finalScore: number, 
    wrongAnswers: Array<{
      question: string;
      userAnswer: string;
      correctAnswer: string;
    }>,
    timeTaken?: number
  ) => {
    try {
      await saveEvaluationAttempt(
        userIdentifier,
        finalScore,
        answers,
        wrongAnswers,
        timeTaken
      );

      setQuizAnswers(answers);
      setScore(finalScore);
      setIncorrectAnswers(wrongAnswers);
      setQuizCompleted(true);
      setHasCompletedInduction(true);

      // Limpiar progreso en Supabase
      if (userIdentifier) {
        try {
          await clearAllProgress(userIdentifier);
        } catch (error) {
          console.error('Error clearing progress:', error);
        }
      }

      // Incrementar número de intento para cuentas genéricas
      if (isGenericUser) {
        setAttemptNumber(prev => prev + 1);
      }
      // Para cuentas regulares, el botón de "Modo Revisión" está en Results
    } catch (error) {
      console.error('Error saving completion:', error);
      alert('Hubo un error al guardar tu progreso. Por favor, intenta nuevamente.');
    }
  };

  const handleLogout = () => {
    // El progreso se mantiene en la base de datos
    logout(); // Maneja tanto Microsoft como AccessKey
  };

  const handleRestart = async () => {
    if (!isTestUser) return;

    setCurrentStep(0);
    setQuizCompleted(false);
    setQuizAnswers({});
    setScore(0);
    setQuizStarted(false);
    setHasCompletedInduction(false);
    setIncorrectAnswers([]);
    setCompletedSteps([]);
    setMode('induction');

    if (userIdentifier) {
      try {
        await clearAllProgress(userIdentifier);
      } catch (error) {
        console.error('Error clearing progress:', error);
      }
    }
  };

  const CurrentStepComponent = steps[currentStep].component;

  const renderContent = () => {
    if (isLoading || authLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando...</p>
          </div>
        </div>
      );
    }

    if (quizCompleted) {
      return (
        <Results 
          score={score} 
          totalQuestions={10} 
          onRestart={handleRestart}
          onEnterReviewMode={handleEnterReviewMode}
          isTestUser={isTestUser}
          isGenericUser={isGenericUser}
          incorrectAnswers={incorrectAnswers}
        />
      );
    }

    // Layout con sidebar
    return (
      <>
        {/* Review Mode Modal */}
        <ReviewModeModal 
          isOpen={showReviewModal}
          onEnterReview={handleEnterReviewMode}
          onClose={() => setShowReviewModal(false)}
          score={score}
          totalQuestions={10}
        />

        {/* Admin Panel */}
        <AdminPanel
          isOpen={showAdminPanel}
          onClose={() => setShowAdminPanel(false)}
          currentUserEmail={user?.email || ''}
        />

        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex">
          {/* Sidebar - Desktop */}
          <div className={`hidden lg:block transition-all duration-300 ${
            showSidebar ? 'w-80' : 'w-0'
          }`}>
            {showSidebar && (
              <SidebarNavigation 
                steps={steps}
                currentStep={currentStep}
                onNavigate={handleSidebarNavigate}
                mode={mode}
                completedSteps={completedSteps}
              />
            )}
          </div>

          {/* Sidebar - Mobile */}
          {showMobileSidebar && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
              <div className="bg-white w-80 h-full shadow-2xl animate-slideInLeft">
                <div className="flex justify-between items-center p-4 border-b">
                  <h3 className="font-bold text-lg">Navegación</h3>
                  <button
                    onClick={() => setShowMobileSidebar(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <CloseIcon className="w-6 h-6" />
                  </button>
                </div>
                <SidebarNavigation 
                  steps={steps}
                  currentStep={currentStep}
                  onNavigate={handleSidebarNavigate}
                  mode={mode}
                  completedSteps={completedSteps}
                />
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Content Area with Header */}
            <div className="flex-1 overflow-y-auto px-4 lg:px-8 pb-4 lg:pb-8 pt-4">
              <div className="max-w-6xl mx-auto space-y-4">
                
                {/* Header Card */}
                <header className="bg-white rounded-2xl shadow-xl px-6 py-3">
                  <div className="flex items-center justify-between h-10">
                    {/* Left: Menu + User */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          setShowSidebar(!showSidebar);
                          if (window.innerWidth < 1024) {
                            setShowMobileSidebar(!showMobileSidebar);
                          }
                        }}
                        className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors -ml-2"
                      >
                        <Menu className="w-5 h-5 text-gray-600" />
                      </button>
                      <UserInfo />
                    </div>

                    {/* Center: Mode Indicator (desktop) */}
                    <div className="hidden lg:flex items-center h-10">
                      <ModeIndicator 
                        mode={mode} 
                        attemptNumber={isGenericUser ? attemptNumber : undefined}
                      />
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1 h-10 -mr-2">
                      {/* Admin Button */}
                      {isAdmin && (
                        <button
                          onClick={() => setShowAdminPanel(true)}
                          className="h-10 flex items-center gap-2 px-4 text-sm font-medium text-[#003876] hover:bg-gray-50 rounded-lg transition-colors"
                        >
                          <Shield className="w-4 h-4" />
                          <span className="hidden sm:inline">Admin</span>
                        </button>
                      )}

                      {/* Divider */}
                      {isAdmin && <div className="w-px h-6 bg-gray-200 mx-1" />}

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
                        className="h-10 flex items-center gap-2 px-4 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden sm:inline">Salir</span>
                      </button>
                    </div>
                  </div>

                  {/* Mode Indicator - Mobile/Tablet */}
                  <div className="lg:hidden mt-2 pb-1">
                    <ModeIndicator 
                      mode={mode} 
                      attemptNumber={isGenericUser ? attemptNumber : undefined}
                    />
                  </div>
                </header>

                {/* Main Content Card */}
                <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8">
                  {currentStep === steps.length - 1 ? (
                    <Quiz
                      onComplete={handleQuizComplete}
                      currentStep={currentStep}
                      totalSteps={steps.length}
                      quizStarted={quizStarted}
                      userIdentifier={userIdentifier}
                    />
                  ) : (
                    <CurrentStepComponent
                      currentStep={currentStep}
                      totalSteps={steps.length}
                    />
                  )}

                  {/* Navigation Buttons - Solo en modo inducción */}
                  {mode === 'induction' && (
                    <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                      <button
                        onClick={handlePrev}
                        disabled={currentStep === 0 || quizStarted}
                        className={`flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                          currentStep === 0 || quizStarted
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-blue-100 text-blue-600 hover:bg-blue-200 hover:scale-105'
                        }`}
                      >
                        <ChevronLeft className="w-5 h-5 mr-2" />
                        Anterior
                      </button>
                      {currentStep < steps.length - 1 && (
                        <button
                          onClick={handleNext}
                          className="flex items-center px-6 py-3 bg-gradient-to-r from-[#003876] to-[#0057B8] text-white rounded-xl hover:from-[#0057B8] hover:to-[#00A3E0] transition-all duration-300 hover:scale-105 font-semibold shadow-lg"
                        >
                          Siguiente
                          <ChevronRight className="w-5 h-5 ml-2" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  // Mostrar Login si no está autenticado
  if (!isAuthenticated && !authLoading) {
    return <Login />;
  }

  return renderContent();
}

export default App;