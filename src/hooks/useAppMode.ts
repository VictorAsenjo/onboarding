// hooks/useAppMode.ts
import { useState, useEffect, useCallback } from 'react';
import { AppMode, AppState } from '../types/evaluation';
import { isGenericAccount } from '../utils/genericAccount';
import { checkInductionCompletion } from '../lib/supabase';

interface UseAppModeReturn extends AppState {
  setMode: (mode: AppMode) => void;
  setCurrentStep: (step: number) => void;
  canNavigateToStep: (targetStep: number) => boolean;
  isStepLocked: (step: number) => boolean;
}

export const useAppMode = (userEmail: string, totalSteps: number): UseAppModeReturn => {
  const [state, setState] = useState<AppState>({
    mode: 'induction',
    hasCompletedInduction: false,
    currentStep: 0,
    canAccessQuiz: false,
    navigationEnabled: false,
    isGenericAccount: isGenericAccount(userEmail)
  });

  // ✅ Verificar completación solo UNA VEZ al montar
  useEffect(() => {
    if (!userEmail || state.isGenericAccount) return;

    let mounted = true;

    const checkCompletion = async () => {
      try {
        const completed = await checkInductionCompletion(userEmail);
        
        if (mounted && completed) {
          setState(prev => ({
            ...prev,
            hasCompletedInduction: true,
            mode: 'review',
            navigationEnabled: true,
            canAccessQuiz: false
          }));
        }
      } catch (error) {
        console.error('Error checking completion:', error);
      }
    };

    checkCompletion();

    return () => {
      mounted = false;
    };
  }, [userEmail, state.isGenericAccount]); // ✅ Solo cuando cambia userEmail

  // ✅ Actualizar canAccessQuiz cuando cambia currentStep
  useEffect(() => {
    if (state.mode === 'induction') {
      const canAccess = state.currentStep === totalSteps - 1;
      
      if (state.canAccessQuiz !== canAccess) {
        setState(prev => ({
          ...prev,
          canAccessQuiz: canAccess
        }));
      }
    }
  }, [state.currentStep, state.mode, state.canAccessQuiz, totalSteps]); // ✅ Dependencias correctas

  const setMode = useCallback((mode: AppMode) => {
    setState(prev => ({
      ...prev,
      mode,
      navigationEnabled: mode === 'review',
      canAccessQuiz: mode === 'induction' && prev.currentStep === totalSteps - 1
    }));
  }, [totalSteps]);

  const setCurrentStep = useCallback((step: number) => {
    setState(prev => ({
      ...prev,
      currentStep: step
    }));
  }, []);

  const canNavigateToStep = useCallback((targetStep: number): boolean => {
    if (state.mode === 'review') {
      return targetStep < totalSteps - 1;
    }

    if (targetStep < state.currentStep) {
      return true;
    }

    return targetStep === state.currentStep + 1;
  }, [state.mode, state.currentStep, totalSteps]);

  const isStepLocked = useCallback((step: number): boolean => {
    if (state.mode === 'review') {
      return step === totalSteps - 1;
    }

    return step > state.currentStep;
  }, [state.mode, state.currentStep, totalSteps]);

  return {
    ...state,
    setMode,
    setCurrentStep,
    canNavigateToStep,
    isStepLocked
  };
};