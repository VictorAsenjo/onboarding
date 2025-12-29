// components/admin/AdminPanel.tsx
import React, { useState, useEffect } from 'react';
import { 
  X, Key, Plus, Trash2, Copy, Check, RefreshCw, 
  Users, Calendar, Clock, AlertCircle, CheckCircle,
  Search, Filter, Download, Mail, Award, User,
  ChevronLeft, ChevronRight, FileSpreadsheet
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AccessKey {
  id: string;
  key: string;
  name: string;
  created_by: string;
  created_at: string;
  used_at: string | null;
  used_by: string | null;
  is_active: boolean;
  expires_at: string | null;
  notes: string | null;
}

interface CompletionRecord {
  id: string;
  user_email: string;
  user_name?: string;
  score: number;
  best_score: number;
  total_attempts: number;
  completed_at: string;
  is_generic_account: boolean;
}

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail: string;
}

type TabType = 'keys' | 'completions';

const ITEMS_PER_PAGE = 10;

function AdminPanel({ isOpen, onClose, currentUserEmail }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('keys');
  
  // === Estados para Claves ===
  const [keys, setKeys] = useState<AccessKey[]>([]);
  const [isLoadingKeys, setIsLoadingKeys] = useState(true);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [keySearchTerm, setKeySearchTerm] = useState('');
  const [keyFilterStatus, setKeyFilterStatus] = useState<'all' | 'active' | 'used' | 'expired'>('all');
  const [keyCurrentPage, setKeyCurrentPage] = useState(1);
  
  // Estado para crear nueva clave
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyNotes, setNewKeyNotes] = useState('');
  const [newKeyExpiry, setNewKeyExpiry] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  // === Estados para Completados ===
  const [completions, setCompletions] = useState<CompletionRecord[]>([]);
  const [isLoadingCompletions, setIsLoadingCompletions] = useState(true);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [completionSearchTerm, setCompletionSearchTerm] = useState('');
  const [completionFilterType, setCompletionFilterType] = useState<'all' | 'email' | 'key'>('all');
  const [completionSortBy, setCompletionSortBy] = useState<'date' | 'score' | 'name'>('date');
  const [completionCurrentPage, setCompletionCurrentPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  // Cargar datos al abrir
  useEffect(() => {
    if (isOpen) {
      loadKeys();
      loadCompletions();
    }
  }, [isOpen]);

  // Reset página cuando cambian filtros
  useEffect(() => {
    setKeyCurrentPage(1);
  }, [keySearchTerm, keyFilterStatus]);

  useEffect(() => {
    setCompletionCurrentPage(1);
  }, [completionSearchTerm, completionFilterType, completionSortBy]);

  // ==========================================
  // FUNCIONES PARA CLAVES
  // ==========================================
  
  const loadKeys = async () => {
    setIsLoadingKeys(true);
    setKeyError(null);
    
    try {
      const { data, error } = await supabase
        .from('access_keys')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setKeys(data || []);
    } catch (err) {
      console.error('Error loading keys:', err);
      setKeyError('Error al cargar las claves de acceso');
    } finally {
      setIsLoadingKeys(false);
    }
  };

  const generateKey = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const segments = [];
    for (let i = 0; i < 4; i++) {
      let segment = '';
      for (let j = 0; j < 4; j++) {
        segment += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      segments.push(segment);
    }
    return segments.join('-');
  };

  const createKey = async () => {
    if (!newKeyName.trim()) {
      setKeyError('El nombre es requerido');
      return;
    }
    
    setIsCreating(true);
    setKeyError(null);
    
    try {
      const newKey = generateKey();
      
      const { error } = await supabase
        .from('access_keys')
        .insert({
          key: newKey,
          name: newKeyName.trim(),
          notes: newKeyNotes.trim() || null,
          created_by: currentUserEmail,
          expires_at: newKeyExpiry || null,
          is_active: true
        });
      
      if (error) throw error;
      
      setNewKeyName('');
      setNewKeyNotes('');
      setNewKeyExpiry('');
      setShowCreateForm(false);
      loadKeys();
    } catch (err) {
      console.error('Error creating key:', err);
      setKeyError('Error al crear la clave');
    } finally {
      setIsCreating(false);
    }
  };

  const toggleKeyStatus = async (keyId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('access_keys')
        .update({ is_active: !currentStatus })
        .eq('id', keyId);
      
      if (error) throw error;
      loadKeys();
    } catch (err) {
      console.error('Error toggling key status:', err);
      setKeyError('Error al cambiar estado de la clave');
    }
  };

  const deleteKey = async (keyId: string) => {
    if (!confirm('¿Estás seguro de eliminar esta clave?')) return;
    
    try {
      const { error } = await supabase
        .from('access_keys')
        .delete()
        .eq('id', keyId);
      
      if (error) throw error;
      loadKeys();
    } catch (err) {
      console.error('Error deleting key:', err);
      setKeyError('Error al eliminar la clave');
    }
  };

  const copyToClipboard = async (key: string, keyId: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKeyId(keyId);
      setTimeout(() => setCopiedKeyId(null), 2000);
    } catch (err) {
      console.error('Error copying to clipboard:', err);
    }
  };

  const formatKeyDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const isKeyExpired = (key: AccessKey) => {
    return key.expires_at && new Date(key.expires_at) < new Date();
  };

  // Filtrar claves
  const filteredKeys = keys.filter(key => {
    const matchesSearch = key.name.toLowerCase().includes(keySearchTerm.toLowerCase()) ||
                         key.key.toLowerCase().includes(keySearchTerm.toLowerCase());
    
    let matchesStatus = true;
    const isExpired = key.expires_at && new Date(key.expires_at) < new Date();
    
    switch (keyFilterStatus) {
      case 'active':
        matchesStatus = key.is_active && !isExpired && !key.used_at;
        break;
      case 'used':
        matchesStatus = !!key.used_at;
        break;
      case 'expired':
        matchesStatus = isExpired || !key.is_active;
        break;
    }
    
    return matchesSearch && matchesStatus;
  });

  // Paginación de claves
  const keyTotalPages = Math.ceil(filteredKeys.length / ITEMS_PER_PAGE);
  const paginatedKeys = filteredKeys.slice(
    (keyCurrentPage - 1) * ITEMS_PER_PAGE,
    keyCurrentPage * ITEMS_PER_PAGE
  );

  // Stats de claves
  const keyStats = {
    total: keys.length,
    active: keys.filter(k => k.is_active && !k.used_at && (!k.expires_at || new Date(k.expires_at) > new Date())).length,
    used: keys.filter(k => k.used_at).length,
    expired: keys.filter(k => k.expires_at && new Date(k.expires_at) < new Date()).length
  };

  // ==========================================
  // FUNCIONES PARA COMPLETADOS
  // ==========================================

  const loadCompletions = async () => {
    setIsLoadingCompletions(true);
    setCompletionError(null);
    
    try {
      // Cargar completados
      const { data: completionsData, error: completionsError } = await supabase
        .from('induction_completions')
        .select('*')
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false });

      if (completionsError) throw completionsError;

      // Cargar claves de acceso para mapear nombres
      const { data: keysData, error: keysError } = await supabase
        .from('access_keys')
        .select('key, name, used_by');

      if (keysError) throw keysError;

      // Crear mapas para buscar nombres
      const keyToNameMap = new Map<string, string>();
      const usedByToNameMap = new Map<string, string>();
      
      keysData?.forEach(k => {
        if (k.key && k.name) {
          keyToNameMap.set(k.key, k.name);
          const keyFormat = `key_${k.key.replace(/-/g, '_')}`;
          keyToNameMap.set(keyFormat, k.name);
        }
        if (k.used_by && k.name) {
          usedByToNameMap.set(k.used_by, k.name);
        }
      });

      // Mapear nombres a los registros de completados
      const completionsWithNames = (completionsData || []).map(record => {
        if (!record.user_email.includes('@')) {
          let keyName = keyToNameMap.get(record.user_email);
          if (!keyName) {
            keyName = usedByToNameMap.get(record.user_email);
          }
          return {
            ...record,
            user_name: keyName || record.user_name
          };
        }
        return record;
      });

      setCompletions(completionsWithNames);
    } catch (err) {
      console.error('Error fetching completions:', err);
      setCompletionError('Error al cargar el historial de completados');
    } finally {
      setIsLoadingCompletions(false);
    }
  };

  // Helper functions para completados
  const isKeyAccess = (email: string) => !email.includes('@');
  
  const normalizeKeyFormat = (keyIdentifier: string): string => {
    if (keyIdentifier.startsWith('key_')) {
      return keyIdentifier.slice(4).replace(/_/g, '-');
    }
    return keyIdentifier;
  };
  
  const getDisplayName = (record: CompletionRecord) => {
    if (record.user_name) return record.user_name;
    
    if (!isKeyAccess(record.user_email)) {
      const namePart = record.user_email.split('@')[0];
      return namePart
        .split(/[._-]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
    }
    
    const normalizedKey = normalizeKeyFormat(record.user_email);
    const parts = normalizedKey.split('-');
    if (parts.length === 4) {
      return `Clave: ${parts[0]}-****-****-${parts[3]}`;
    }
    
    return 'Usuario Externo';
  };

  const getKeyDisplay = (record: CompletionRecord) => {
    if (isKeyAccess(record.user_email)) {
      const normalizedKey = normalizeKeyFormat(record.user_email);
      const parts = normalizedKey.split('-');
      if (parts.length === 4) {
        return `${parts[0]}-****-****-${parts[3]}`;
      }
    }
    return record.user_email;
  };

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

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 7) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (score >= 5) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  // Filtrar y ordenar completados
  const filteredCompletions = completions
    .filter(record => {
      if (completionFilterType === 'email' && !record.user_email.includes('@')) return false;
      if (completionFilterType === 'key' && record.user_email.includes('@')) return false;
      
      if (completionSearchTerm) {
        const search = completionSearchTerm.toLowerCase();
        const matchEmail = record.user_email.toLowerCase().includes(search);
        const matchName = record.user_name?.toLowerCase().includes(search);
        return matchEmail || matchName;
      }
      
      return true;
    })
    .sort((a, b) => {
      switch (completionSortBy) {
        case 'score':
          return b.best_score - a.best_score;
        case 'name':
          return (a.user_name || a.user_email).localeCompare(b.user_name || b.user_email);
        case 'date':
        default:
          return new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime();
      }
    });

  // Paginación de completados
  const completionTotalPages = Math.ceil(filteredCompletions.length / ITEMS_PER_PAGE);
  const paginatedCompletions = filteredCompletions.slice(
    (completionCurrentPage - 1) * ITEMS_PER_PAGE,
    completionCurrentPage * ITEMS_PER_PAGE
  );

  // Stats de completados
  const completionStats = {
    total: completions.length,
    withEmail: completions.filter(r => r.user_email.includes('@')).length,
    withKey: completions.filter(r => !r.user_email.includes('@')).length,
    avgScore: completions.length > 0 
      ? Math.round(completions.reduce((sum, r) => sum + r.best_score, 0) / completions.length * 10) / 10
      : 0
  };

  // ==========================================
  // FUNCIÓN EXPORTAR A EXCEL
  // ==========================================
  
  const exportToExcel = async () => {
    setIsExporting(true);
    
    try {
      // Preparar datos para exportación
      const exportData = filteredCompletions.map(record => ({
        'Nombre': getDisplayName(record),
        'Email/Clave': record.user_email,
        'Tipo Acceso': isKeyAccess(record.user_email) ? 'Clave Temporal' : 'Correo Corporativo',
        'Puntaje': record.score,
        'Mejor Puntaje': record.best_score,
        'Intentos': record.total_attempts,
        'Fecha Completado': formatDate(record.completed_at)
      }));

      // Crear contenido CSV con BOM para Excel
      const BOM = '\uFEFF';
      const headers = Object.keys(exportData[0] || {});
      const csvContent = BOM + [
        headers.join(';'),
        ...exportData.map(row => 
          headers.map(header => {
            let cell = row[header as keyof typeof row] || '';
            // Escapar comillas y envolver en comillas si contiene separador
            if (typeof cell === 'string' && (cell.includes(';') || cell.includes('"') || cell.includes('\n'))) {
              cell = `"${cell.replace(/"/g, '""')}"`;
            }
            return cell;
          }).join(';')
        )
      ].join('\n');

      // Crear y descargar archivo
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      const now = new Date();
      const fileName = `historial_induccion_${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}.csv`;
      
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('Error exporting to Excel:', err);
      setCompletionError('Error al exportar los datos');
    } finally {
      setIsExporting(false);
    }
  };

  // ==========================================
  // COMPONENTE DE PAGINACIÓN
  // ==========================================
  
  const Pagination = ({ 
    currentPage, 
    totalPages, 
    onPageChange,
    totalItems,
    itemsPerPage
  }: { 
    currentPage: number; 
    totalPages: number; 
    onPageChange: (page: number) => void;
    totalItems: number;
    itemsPerPage: number;
  }) => {
    if (totalPages <= 1) return null;

    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    // Generar números de página a mostrar
    const getPageNumbers = () => {
      const pages: (number | string)[] = [];
      const maxVisible = 5;
      
      if (totalPages <= maxVisible) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        if (currentPage <= 3) {
          pages.push(1, 2, 3, 4, '...', totalPages);
        } else if (currentPage >= totalPages - 2) {
          pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
        } else {
          pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
        }
      }
      
      return pages;
    };

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          Mostrando <span className="font-medium">{startItem}</span> a <span className="font-medium">{endItem}</span> de{' '}
          <span className="font-medium">{totalItems}</span> registros
        </div>
        
        <div className="flex items-center gap-1">
          {/* Botón Anterior */}
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`p-2 rounded-lg transition-colors ${
              currentPage === 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Números de página */}
          {getPageNumbers().map((page, index) => (
            <React.Fragment key={index}>
              {page === '...' ? (
                <span className="px-2 text-gray-400">...</span>
              ) : (
                <button
                  onClick={() => onPageChange(page as number)}
                  className={`min-w-[36px] h-9 rounded-lg font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-[#003876] text-white'
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {page}
                </button>
              )}
            </React.Fragment>
          ))}

          {/* Botón Siguiente */}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`p-2 rounded-lg transition-colors ${
              currentPage === totalPages
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#003876] to-[#0057B8] p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/10 rounded-xl">
                {activeTab === 'keys' ? <Key className="w-6 h-6" /> : <Users className="w-6 h-6" />}
              </div>
              <div>
                <h2 className="text-2xl font-bold">Panel de Administración</h2>
                <p className="text-white/80 text-sm">
                  {activeTab === 'keys' ? 'Gestión de claves de acceso' : 'Historial de colaboradores'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-6">
            <button
              onClick={() => setActiveTab('keys')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'keys'
                  ? 'bg-white text-[#003876]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Key className="w-4 h-4" />
              Claves de Acceso
            </button>
            <button
              onClick={() => setActiveTab('completions')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'completions'
                  ? 'bg-white text-[#003876]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Users className="w-4 h-4" />
              Historial Completados
            </button>
          </div>
        </div>

        {/* ==========================================
            TAB: CLAVES DE ACCESO
            ========================================== */}
        {activeTab === 'keys' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 p-6 bg-gray-50 border-b">
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Key className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{keyStats.total}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{keyStats.active}</p>
                    <p className="text-xs text-gray-500">Activas</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{keyStats.used}</p>
                    <p className="text-xs text-gray-500">Usadas</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Clock className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{keyStats.expired}</p>
                    <p className="text-xs text-gray-500">Expiradas</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Alert */}
            {keyError && (
              <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-red-700 flex-1">{keyError}</p>
                <button onClick={() => setKeyError(null)} className="text-red-500 hover:text-red-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Search & Actions */}
            <div className="p-6 border-b">
              <div className="flex gap-4 items-center">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nombre o clave..."
                    value={keySearchTerm}
                    onChange={(e) => setKeySearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] transition-all"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-gray-400" />
                  <select
                    value={keyFilterStatus}
                    onChange={(e) => setKeyFilterStatus(e.target.value as any)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] bg-white"
                  >
                    <option value="all">Todas</option>
                    <option value="active">Activas</option>
                    <option value="used">Usadas</option>
                    <option value="expired">Expiradas</option>
                  </select>
                </div>

                <button
                  onClick={() => setShowCreateForm(true)}
                  className="flex items-center gap-2 px-5 py-3 bg-[#003876] text-white rounded-xl hover:bg-[#002855] transition-colors font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Nueva Clave
                </button>

                <button
                  onClick={loadKeys}
                  className="p-3 text-gray-500 hover:text-[#003876] hover:bg-gray-100 rounded-xl transition-colors"
                  title="Refrescar"
                >
                  <RefreshCw className={`w-5 h-5 ${isLoadingKeys ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Create Form */}
            {showCreateForm && (
              <div className="p-6 bg-blue-50 border-b border-blue-100">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#003876]" />
                  Crear Nueva Clave de Acceso
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre del usuario *
                    </label>
                    <input
                      type="text"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      placeholder="Ej: Juan Pérez"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notas (opcional)
                    </label>
                    <input
                      type="text"
                      value={newKeyNotes}
                      onChange={(e) => setNewKeyNotes(e.target.value)}
                      placeholder="Ej: Contratista proyecto X"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fecha expiración (opcional)
                    </label>
                    <input
                      type="date"
                      value={newKeyExpiry}
                      onChange={(e) => setNewKeyExpiry(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-4">
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewKeyName('');
                      setNewKeyNotes('');
                      setNewKeyExpiry('');
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={createKey}
                    disabled={isCreating || !newKeyName.trim()}
                    className="flex items-center gap-2 px-5 py-2 bg-[#003876] text-white rounded-lg hover:bg-[#002855] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Creando...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Crear Clave
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Keys List */}
            <div className="flex-1 overflow-y-auto">
              {isLoadingKeys ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="w-8 h-8 text-[#003876] animate-spin" />
                  <span className="ml-3 text-gray-600">Cargando claves...</span>
                </div>
              ) : paginatedKeys.length === 0 ? (
                <div className="text-center py-12">
                  <Key className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No se encontraron claves</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {paginatedKeys.map((key) => (
                    <div
                      key={key.id}
                      className={`group relative p-4 hover:bg-gray-50 transition-all border-l-4 border-transparent hover:border-[#003876] ${
                        isKeyExpired(key) || !key.is_active ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Status indicator */}
                        <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                          key.used_at ? 'bg-purple-500' :
                          isKeyExpired(key) || !key.is_active ? 'bg-red-500' :
                          'bg-green-500'
                        }`} />
                        
                        {/* Key info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-900">{key.name}</span>
                            {key.used_at && (
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                                Usada
                              </span>
                            )}
                            {(isKeyExpired(key) || !key.is_active) && !key.used_at && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                                {isKeyExpired(key) ? 'Expirada' : 'Inactiva'}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <code className="px-2 py-1 bg-gray-100 rounded font-mono text-xs">
                              {key.key}
                            </code>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatKeyDate(key.created_at)}
                            </span>
                            {key.expires_at && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                Expira: {formatKeyDate(key.expires_at)}
                              </span>
                            )}
                          </div>
                          {key.notes && (
                            <p className="text-xs text-gray-400 mt-1">{key.notes}</p>
                          )}
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyToClipboard(key.key, key.id)}
                            className="p-2 text-gray-400 hover:text-[#003876] hover:bg-blue-50 rounded-lg transition-colors"
                            title="Copiar clave"
                          >
                            {copiedKeyId === key.id ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => toggleKeyStatus(key.id, key.is_active)}
                            className={`p-2 rounded-lg transition-colors ${
                              key.is_active
                                ? 'text-green-600 hover:bg-green-50'
                                : 'text-gray-400 hover:bg-gray-100'
                            }`}
                            title={key.is_active ? 'Desactivar' : 'Activar'}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteKey(key.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Paginación Claves */}
            <Pagination
              currentPage={keyCurrentPage}
              totalPages={keyTotalPages}
              onPageChange={setKeyCurrentPage}
              totalItems={filteredKeys.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          </>
        )}

        {/* ==========================================
            TAB: HISTORIAL COMPLETADOS
            ========================================== */}
        {activeTab === 'completions' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 p-6 bg-gray-50 border-b">
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{completionStats.total}</p>
                    <p className="text-xs text-gray-500">Total Completados</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Mail className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{completionStats.withEmail}</p>
                    <p className="text-xs text-gray-500">Con Correo</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Key className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{completionStats.withKey}</p>
                    <p className="text-xs text-gray-500">Con Clave</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <Award className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{completionStats.avgScore}/10</p>
                    <p className="text-xs text-gray-500">Promedio</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Alert */}
            {completionError && (
              <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-red-700 flex-1">{completionError}</p>
                <button onClick={() => setCompletionError(null)} className="text-red-500 hover:text-red-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Search & Filters */}
            <div className="p-6 border-b">
              <div className="flex gap-4 items-center">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nombre o correo..."
                    value={completionSearchTerm}
                    onChange={(e) => setCompletionSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] transition-all"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-gray-400" />
                  <select
                    value={completionFilterType}
                    onChange={(e) => setCompletionFilterType(e.target.value as any)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] bg-white"
                  >
                    <option value="all">Todos</option>
                    <option value="email">Solo con correo</option>
                    <option value="key">Solo con clave</option>
                  </select>
                </div>

                <select
                  value={completionSortBy}
                  onChange={(e) => setCompletionSortBy(e.target.value as any)}
                  className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] bg-white"
                >
                  <option value="date">Ordenar por fecha</option>
                  <option value="score">Ordenar por puntaje</option>
                  <option value="name">Ordenar por nombre</option>
                </select>

                {/* Botón Exportar Excel */}
                <button
                  onClick={exportToExcel}
                  disabled={isExporting || filteredCompletions.length === 0}
                  className="flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Exportar a Excel"
                >
                  {isExporting ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Exportando...
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-5 h-5" />
                      Exportar
                    </>
                  )}
                </button>

                <button
                  onClick={loadCompletions}
                  className="p-3 text-gray-500 hover:text-[#003876] hover:bg-gray-100 rounded-xl transition-colors"
                  title="Refrescar"
                >
                  <RefreshCw className={`w-5 h-5 ${isLoadingCompletions ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Completions List */}
            <div className="flex-1 overflow-y-auto">
              {isLoadingCompletions ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="w-8 h-8 text-[#003876] animate-spin" />
                  <span className="ml-3 text-gray-600">Cargando historial...</span>
                </div>
              ) : paginatedCompletions.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">
                    {completionSearchTerm || completionFilterType !== 'all'
                      ? 'No se encontraron registros con los filtros aplicados'
                      : 'Aún no hay colaboradores que hayan completado la inducción'
                    }
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {paginatedCompletions.map((record) => (
                    <div
                      key={record.id}
                      className="group relative p-4 hover:bg-gray-50 transition-all border-l-4 border-transparent hover:border-[#003876]"
                    >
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
                              {/* Nombre */}
                              <h4 className="font-semibold text-gray-900 truncate">
                                {getDisplayName(record)}
                              </h4>
                              
                              {/* Email o indicador de clave */}
                              <div className="flex items-center gap-2 mt-1">
                                {isKeyAccess(record.user_email) ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full">
                                    <Key className="w-3 h-3" />
                                    {getKeyDisplay(record)}
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                                    <Mail className="w-4 h-4" />
                                    {record.user_email}
                                  </span>
                                )}
                              </div>
                              
                              {/* Fecha */}
                              <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-400">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDate(record.completed_at)}
                              </div>
                            </div>
                            
                            {/* Score & Stats */}
                            <div className="flex items-center gap-3 flex-shrink-0">
                              {/* Intentos */}
                              {record.total_attempts > 1 && (
                                <div className="text-center px-3 py-1.5 bg-gray-100 rounded-lg">
                                  <p className="text-xs text-gray-500">Intentos</p>
                                  <p className="font-semibold text-gray-700">{record.total_attempts}</p>
                                </div>
                              )}
                              
                              {/* Score */}
                              <div className={`relative text-center px-4 py-2 rounded-xl border ${getScoreColor(record.best_score)}`}>
                                <CheckCircle className="absolute -top-1.5 -right-1.5 w-5 h-5 text-green-500 bg-white rounded-full" />
                                <p className="text-xs opacity-75">Puntaje</p>
                                <p className="text-xl font-bold">{record.best_score}/10</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Paginación Completados */}
            <Pagination
              currentPage={completionCurrentPage}
              totalPages={completionTotalPages}
              onPageChange={setCompletionCurrentPage}
              totalItems={filteredCompletions.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          </>
        )}

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;