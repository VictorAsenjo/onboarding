// components/layout/ModeIndicator.tsx
import React from 'react';
import { Eye, BookOpen } from 'lucide-react';
import { AppMode } from '../../types/evaluation';

interface ModeIndicatorProps {
  mode: AppMode;
  attemptNumber?: number;
}

function ModeIndicator({ mode, attemptNumber }: ModeIndicatorProps) {
  if (mode === 'review') {
    return (
      <div className="inline-flex items-center gap-2 h-10 px-4 bg-emerald-50 border border-emerald-200 rounded-lg">
        <Eye className="w-4 h-4 text-emerald-600" />
        <span className="text-sm font-medium text-emerald-700">Modo Revisión</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 h-10 px-4 bg-blue-50 border border-blue-200 rounded-lg">
      <BookOpen className="w-4 h-4 text-[#003876]" />
      <span className="text-sm font-medium text-[#003876]">
        Inducción{attemptNumber && attemptNumber > 1 ? ` #${attemptNumber}` : ''}
      </span>
    </div>
  );
}

export default ModeIndicator;