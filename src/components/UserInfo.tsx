import React from 'react';
import { User, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function UserInfo() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const isAccessKey = user.authType === 'accessKey';

  return (
    <div className="flex items-center gap-3 h-10 px-3 bg-gray-50 rounded-lg">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isAccessKey ? 'bg-emerald-600' : 'bg-[#003876]'
      }`}>
        {isAccessKey ? (
          <Building2 className="w-4 h-4 text-white" />
        ) : (
          <User className="w-4 h-4 text-white" />
        )}
      </div>
      <div className="hidden md:block text-left min-w-0">
        <p className="font-medium text-gray-900 text-sm leading-tight truncate">{user.displayName}</p>
        <p className="text-xs text-gray-500 truncate">
          {isAccessKey ? 'Acceso Externo' : user.email}
        </p>
      </div>
    </div>
  );
}

export default UserInfo;