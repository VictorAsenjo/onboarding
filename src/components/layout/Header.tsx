// components/layout/Header.tsx
import React from 'react';
import { Menu, LogOut } from 'lucide-react';
import UserInfo from '../UserInfo';
import ModeIndicator from './ModeIndicator';
import AdminButton from '../admin/AdminButton';
import { AppMode } from '../../types/evaluation';

interface HeaderProps {
  onMenuClick: () => void;
  onLogout: () => void;
  onAdminClick?: () => void;
  mode: AppMode;
  attemptNumber?: number;
  isAdmin?: boolean;
}

function Header({ 
  onMenuClick, 
  onLogout, 
  onAdminClick, 
  mode, 
  attemptNumber,
  isAdmin = false 
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="px-4 lg:px-6 py-3">
        <div className="flex items-center justify-between">
          
          {/* Left section: Menu + User */}
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuClick}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            
            <div className="h-6 w-px bg-gray-200 hidden sm:block" />
            
            <UserInfo />
          </div>

          {/* Right section: Mode + Admin + Logout */}
          <div className="flex items-center gap-3">
            {/* Mode Indicator - hidden on small screens */}
            <div className="hidden md:block">
              <ModeIndicator mode={mode} attemptNumber={attemptNumber} />
            </div>

            {/* Admin Button */}
            {isAdmin && onAdminClick && (
              <AdminButton onClick={onAdminClick} />
            )}

            {/* Divider */}
            <div className="h-6 w-px bg-gray-200 hidden sm:block" />

            {/* Logout */}
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* Mobile Mode Indicator */}
        <div className="md:hidden mt-3 pt-3 border-t border-gray-100">
          <ModeIndicator mode={mode} attemptNumber={attemptNumber} />
        </div>
      </div>
    </header>
  );
}

export default Header;