// components/admin/AdminCompletionsList.tsx
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CheckCircle, 
  Mail, 
  Key, 
  Calendar, 
  Award, 
  TrendingUp,
  Search,
  Filter,
  Download,
  RefreshCw,
  User,
  Clock,
  AlertCircle
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface CompletionRecord {
  id: string;
  user_email: string;
  user_name?: string;
  score: number;
  best_score: number;
  total_attempts: number;
  completed_at: string;
  is_generic_account: boolean;
  access_key?: string;
}

interface AdminCompletionsListProps {
  className?: string;
}

function AdminCompletionsList({ className = '' }: AdminCompletionsListProps) {
  const [completions, setCompletions] = useState<CompletionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'email' | 'key'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'name'>('date');

  // Fetch completions from database
  const fetchCompletions = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fetchError } = await supabase
        .from('induction_completions')
        .select('*')
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false });

      if (fetchError) throw fetchError;

      setCompletions(data || []);
    } catch (err) {
      console.error('Error fetching completions:', err);
      setError('Error al cargar el historial de completados');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompletions();
  }, []);

  // Filter and sort completions
  const filteredCompletions = completions
    .filter(record => {
      // Filter by type
      if (filterType === 'email' && !record.user_email.includes('@')) return false;
      if (filterType === 'key' && record.user_email.includes('@')) return false;
      
      // Filter by search term
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const matchEmail = record.user_email.toLowerCase().includes(search);
        const matchName = record.user_name?.toLowerCase().includes(search);
        return matchEmail || matchName;
      }
      
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.best_score - a.best_score;
        case 'name':
          return (a.user_name || a.user_email).localeCompare(b.user_name || b.user_email);
        case 'date':
        default:
          return new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime();
      }
    });

  // Stats
  const stats = {
    total: completions.length,
    withEmail: completions.filter(r => r.user_email.includes('@')).length,
    withKey: completions.filter(r => !r.user_email.includes('@')).length,
    avgScore: completions.length > 0 
      ? Math.round(completions.reduce((sum, r) => sum + r.best_score, 0) / completions.length * 10) / 10
      : 0
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Check if email or key access
  const isKeyAccess = (email: string) => !email.includes('@');

  // Get display name
  const getDisplayName = (record: CompletionRecord) => {
    if (record.user_name) return record.user_name;
    if (isKeyAccess(record.user_email)) return 'Usuario Externo';
    return record.user_email.split('@')[0];
  };

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-600 bg-emerald-50';
    if (score >= 7) return 'text-blue-600 bg-blue-50';
    if (score >= 5) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className={`bg-white rounded-2xl border border-gray-200 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-[#003876] to-[#0057B8]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                Historial de Colaboradores
              </h2>
              <p className="text-white/70 text-sm">
                Registro de inducciones completadas
              </p>
            </div>
          </div>
          
          <button
            onClick={fetchCompletions}
            disabled={loading}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 text-white ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-gray-50 border-b border-gray-200">
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500">Total Completados</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Mail className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.withEmail}</p>
              <p className="text-xs text-gray-500">Con Correo</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Key className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.withKey}</p>
              <p className="text-xs text-gray-500">Con Clave</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-50 rounded-lg">
              <Award className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.avgScore}/10</p>
              <p className="text-xs text-gray-500">Promedio</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre o correo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876]"
            />
          </div>
          
          {/* Filter Type */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'all' | 'email' | 'key')}
              className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] bg-white"
            >
              <option value="all">Todos</option>
              <option value="email">Solo con correo</option>
              <option value="key">Solo con clave</option>
            </select>
          </div>
          
          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'score' | 'name')}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] bg-white"
          >
            <option value="date">Ordenar por fecha</option>
            <option value="score">Ordenar por puntaje</option>
            <option value="name">Ordenar por nombre</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 text-[#003876] animate-spin mx-auto mb-3" />
              <p className="text-gray-500">Cargando historial...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
              <p className="text-red-600">{error}</p>
              <button
                onClick={fetchCompletions}
                className="mt-4 px-4 py-2 bg-[#003876] text-white rounded-lg hover:bg-[#002855] transition-colors"
              >
                Reintentar
              </button>
            </div>
          </div>
        ) : filteredCompletions.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No se encontraron registros</p>
              <p className="text-gray-400 text-sm mt-1">
                {searchTerm ? 'Intenta con otro término de búsqueda' : 'Aún no hay colaboradores que hayan completado la inducción'}
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {filteredCompletions.map((record, index) => (
              <li 
                key={record.id || index}
                className="group relative bg-gray-50 hover:bg-white border border-gray-200 hover:border-[#003876]/30 rounded-xl p-4 transition-all duration-200 hover:shadow-md"
              >
                {/* Bullet/Number */}
                <div className="absolute -left-0.5 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#003876] rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex items-start gap-4">
                  {/* Avatar/Icon */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                    isKeyAccess(record.user_email) 
                      ? 'bg-purple-100' 
                      : 'bg-blue-100'
                  }`}>
                    {isKeyAccess(record.user_email) ? (
                      <Key className="w-6 h-6 text-purple-600" />
                    ) : (
                      <User className="w-6 h-6 text-blue-600" />
                    )}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        {/* Name */}
                        <h4 className="font-semibold text-gray-900 truncate">
                          {getDisplayName(record)}
                        </h4>
                        
                        {/* Email or Key indicator */}
                        <div className="flex items-center gap-2 mt-1">
                          {isKeyAccess(record.user_email) ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full">
                              <Key className="w-3 h-3" />
                              Acceso por clave
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-sm text-gray-500">
                              <Mail className="w-4 h-4" />
                              {record.user_email}
                            </span>
                          )}
                        </div>
                        
                        {/* Date */}
                        <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(record.completed_at)}
                        </div>
                      </div>
                      
                      {/* Score & Stats */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        {/* Attempts */}
                        {record.total_attempts > 1 && (
                          <div className="text-center px-3 py-1.5 bg-gray-100 rounded-lg">
                            <p className="text-xs text-gray-500">Intentos</p>
                            <p className="font-semibold text-gray-700">{record.total_attempts}</p>
                          </div>
                        )}
                        
                        {/* Score */}
                        <div className={`text-center px-4 py-2 rounded-xl ${getScoreColor(record.best_score)}`}>
                          <p className="text-xs opacity-70">Puntaje</p>
                          <p className="text-xl font-bold">{record.best_score}/10</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Completed badge */}
                <div className="absolute top-3 right-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                </div>
              </li>
            ))}
          </ul>
        )}
        
        {/* Results count */}
        {!loading && !error && filteredCompletions.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">
              Mostrando <span className="font-semibold text-gray-700">{filteredCompletions.length}</span> de{' '}
              <span className="font-semibold text-gray-700">{completions.length}</span> registros
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminCompletionsList;