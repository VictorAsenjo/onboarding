// components/admin/AdminButton.tsx
import React from 'react';
import { Shield } from 'lucide-react';

interface AdminButtonProps {
  onClick: () => void;
}

function AdminButton({ onClick }: AdminButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-[#003876] text-[#003876] rounded-lg hover:bg-[#003876] hover:text-white transition-colors font-semibold text-sm"
    >
      <Shield className="w-4 h-4" />
      <span className="hidden sm:inline">Panel Admin</span>
    </button>
  );
}

export default AdminButton;