import React, { useState, useRef } from 'react';
import { History, Award, Building2, Hammer, Shield, Search, X, Star } from 'lucide-react';
import { TimelineEvent, TimelineCategory, TimelineFilter } from '../../types/timeline';

interface InteractiveTimelineProps {
  currentStep: number;
  totalSteps: number;
}

function InteractiveTimeline({ currentStep: _currentStep, totalSteps: _totalSteps }: InteractiveTimelineProps) {
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [filter, setFilter] = useState<TimelineFilter>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'timeline' | 'grid'>('timeline');
  
  const modalRef = useRef<HTMLDivElement>(null);

  const events: TimelineEvent[] = [
    {
      year: '1984',
      title: 'Nacimiento de un Especialista',
      description: 'Sistema de Impermeabilización con Geosintéticos. Hospital Roy Glover de Chuquicamata',
      icon: Building2,
      category: 'milestone',
      importance: 'high',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800',
      details: 'Primer proyecto que marcó el inicio de nuestra especialización en geosintéticos.'
    },
    {
      year: '1985',
      title: 'Primer Proyecto Minero',
      description: 'Estanque de Agua para Lavado Sifón Cachapoal. División El Teniente',
      icon: Hammer,
      category: 'project',
      importance: 'high',
      details: 'Inicio de nuestra larga trayectoria en proyectos mineros de gran envergadura.'
    },
    {
      year: '1996',
      title: 'Primer Proyecto Multidisciplinario',
      description: 'Proyecto Pozo Polvo, Primera Etapa. Minera Cerro Colorado',
      icon: Building2,
      category: 'project',
      importance: 'medium',
      image: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&q=80&w=800'
    },
    {
      year: '2006',
      title: 'Hito en Biolixiviación',
      description: 'Primera Pila de Biolixiviación para Sulfuros. Minera Escondida',
      icon: Building2,
      category: 'milestone',
      importance: 'high',
      image: 'https://images.unsplash.com/photo-1599707254554-027aeb4deacd?auto=format&fit=crop&q=80&w=800'
    },
    {
      year: '2010',
      title: 'Proyecto Sulfolix',
      description: 'Sulfolix Project Engineering and Procurement, Minera El Abra',
      icon: Hammer,
      category: 'project',
      importance: 'medium'
    },
    {
      year: '2013',
      title: 'Cultura Preventiva',
      description: 'Implementación campaña para fortalecer la Cultura de Seguridad',
      icon: Shield,
      category: 'certification',
      importance: 'high'
    },
    {
      year: '2020',
      title: 'Reconocimiento en Minería',
      description: '2do lugar Ranking de Proveedores de la Minería, categoría Construcción y Montaje',
      icon: Award,
      category: 'award',
      importance: 'high',
      image: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&q=80&w=800'
    },
    {
      year: '2025',
      title: 'Proyectos Actuales',
      description: [
        'Construcción 7mo Peralte, WP 03 – Proyecto LSTS WP 03, Minera Escondida BHP',
        'Obras de Saneamientos y Construcción de Muros TEM, División Radomiro Tomic'
      ],
      icon: Building2,
      category: 'project',
      importance: 'high',
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800'
    }
  ];

  const filteredEvents = events.filter(event => {
    let matches = true;
    if (filter.category && event.category !== filter.category) matches = false;
    if (filter.decade) {
      const decade = Math.floor(parseInt(event.year) / 10) * 10;
      if (decade.toString() !== filter.decade) matches = false;
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const searchableText = `${event.title} ${event.description}`.toLowerCase();
      if (!searchableText.includes(query)) matches = false;
    }
    return matches;
  });

  const decades = [...new Set(events.map(e => Math.floor(parseInt(e.year) / 10) * 10))].sort();

  const getCategoryLabel = (category: TimelineCategory) => {
    const labels = {
      milestone: 'Hito',
      award: 'Premio',
      project: 'Proyecto',
      certification: 'Certificación'
    };
    return labels[category];
  };

  const closeModal = () => setSelectedEvent(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
            <History className="w-6 h-6 text-[#003876]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Grandes Hitos</h2>
            <p className="text-gray-500 text-sm">40 años de historia, innovación y excelencia</p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              viewMode === 'timeline'
                ? 'bg-white text-[#003876] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Timeline
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              viewMode === 'grid'
                ? 'bg-white text-[#003876] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Grid
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="grid md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar eventos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] transition-all"
            />
          </div>

          {/* Category Filter */}
          <select
            value={filter.category || ''}
            onChange={(e) => setFilter({ ...filter, category: e.target.value as TimelineCategory || undefined })}
            className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] transition-all bg-white"
          >
            <option value="">Todas las categorías</option>
            <option value="milestone">Hitos</option>
            <option value="award">Premios</option>
            <option value="project">Proyectos</option>
            <option value="certification">Certificaciones</option>
          </select>

          {/* Decade Filter */}
          <select
            value={filter.decade || ''}
            onChange={(e) => setFilter({ ...filter, decade: e.target.value || undefined })}
            className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#003876]/20 focus:border-[#003876] transition-all bg-white"
          >
            <option value="">Todas las décadas</option>
            {decades.map(decade => (
              <option key={decade} value={decade}>{decade}s</option>
            ))}
          </select>
        </div>

        {/* Active Filters */}
        {(filter.category || filter.decade || searchQuery) && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200">
            <span className="text-sm text-gray-500">Filtros:</span>
            {filter.category && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-[#003876] rounded-full text-sm">
                {getCategoryLabel(filter.category)}
                <button onClick={() => setFilter({ ...filter, category: undefined })} className="ml-1">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filter.decade && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-[#003876] rounded-full text-sm">
                {filter.decade}s
                <button onClick={() => setFilter({ ...filter, decade: undefined })} className="ml-1">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-[#003876] rounded-full text-sm">
                "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="ml-1">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={() => { setFilter({}); setSearchQuery(''); }}
              className="text-sm text-[#003876] hover:underline ml-auto font-medium"
            >
              Limpiar todo
            </button>
          </div>
        )}
      </div>

      {/* Timeline View */}
      {viewMode === 'timeline' ? (
        <div className="relative pl-12">
          {/* Vertical Line */}
          <div className="absolute left-[23px] top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-8">
            {filteredEvents.map((event, index) => (
              <div key={`${event.year}-${index}`} className="relative">
                {/* Year Badge & Dot */}
                <div className="absolute left-[-48px] flex flex-col items-center">
                  <div className="px-3 py-1.5 bg-[#003876] text-white text-xs font-semibold rounded-md z-10">
                    {event.year}
                  </div>
                  <div className="w-3 h-3 bg-white border-[3px] border-[#003876] rounded-full mt-2" />
                </div>

                {/* Card */}
                <div 
                  onClick={() => setSelectedEvent(event)}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#003876]/30 hover:shadow-lg transition-all cursor-pointer group"
                >
                  {/* Card Header */}
                  <div className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-[#003876] group-hover:text-white transition-colors">
                      <event.icon className="w-5 h-5 text-[#003876] group-hover:text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-[#003876] transition-colors">
                        {event.title}
                      </h3>
                      <span className="inline-flex px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full mt-2">
                        {getCategoryLabel(event.category)}
                      </span>
                    </div>
                    {event.importance === 'high' && (
                      <div className="flex items-center gap-1 text-[#003876]">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-xs font-medium">Destacado</span>
                      </div>
                    )}
                  </div>

                  {/* Image */}
                  {event.image && (
                    <img 
                      src={event.image} 
                      alt={event.title}
                      className="w-full h-48 object-cover"
                    />
                  )}

                  {/* Description */}
                  <div className="px-5 pb-4">
                    {Array.isArray(event.description) ? (
                      <ul className="space-y-1">
                        {event.description.slice(0, 2).map((desc, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                            <span className="w-1.5 h-1.5 bg-[#003876] rounded-full mt-2 flex-shrink-0" />
                            {desc}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-600">{event.description}</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-5 py-3 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-xs text-gray-400">Click para ver más detalles</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event, index) => (
            <div
              key={`${event.year}-${index}`}
              onClick={() => setSelectedEvent(event)}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#003876]/30 hover:shadow-lg transition-all cursor-pointer group"
            >
              {event.image && (
                <div className="relative h-40 overflow-hidden">
                  <img 
                    src={event.image} 
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 right-3 px-3 py-1 bg-[#003876] text-white text-xs font-semibold rounded-md">
                    {event.year}
                  </span>
                </div>
              )}
              <div className="p-5">
                {!event.image && (
                  <span className="inline-block px-3 py-1 bg-[#003876] text-white text-xs font-semibold rounded-md mb-3">
                    {event.year}
                  </span>
                )}
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-[#003876] transition-colors">
                  {event.title}
                </h3>
                <span className="inline-flex px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                  {getCategoryLabel(event.category)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {selectedEvent && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={closeModal}
        >
          <div 
            ref={modalRef}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedEvent.image && (
              <div className="relative h-56">
                <img 
                  src={selectedEvent.image} 
                  alt={selectedEvent.title}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-700" />
                </button>
                <span className="absolute bottom-4 left-4 px-4 py-2 bg-[#003876] text-white font-bold rounded-lg">
                  {selectedEvent.year}
                </span>
              </div>
            )}

            <div className="p-8">
              {!selectedEvent.image && (
                <div className="flex items-center justify-between mb-6">
                  <span className="px-4 py-2 bg-[#003876] text-white font-bold rounded-lg">
                    {selectedEvent.year}
                  </span>
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-700" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                  <selectedEvent.icon className="w-6 h-6 text-[#003876]" />
                </div>
                <span className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-full">
                  {getCategoryLabel(selectedEvent.category)}
                </span>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {selectedEvent.title}
              </h2>

              <div className="text-gray-600 leading-relaxed">
                {Array.isArray(selectedEvent.description) ? (
                  <ul className="space-y-3">
                    {selectedEvent.description.map((desc, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-2 h-2 bg-[#003876] rounded-full mt-2 flex-shrink-0" />
                        {desc}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>{selectedEvent.description}</p>
                )}

                {selectedEvent.details && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border-l-4 border-[#003876]">
                    <p className="text-gray-700">{selectedEvent.details}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredEvents.length === 0 && (
        <div className="bg-gray-50 rounded-xl p-12 text-center">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No se encontraron eventos</h3>
          <p className="text-gray-500 mb-4">Intenta ajustar los filtros</p>
          <button
            onClick={() => { setFilter({}); setSearchQuery(''); }}
            className="px-6 py-2 bg-[#003876] text-white rounded-lg hover:bg-[#002855] transition-colors"
          >
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}

export default InteractiveTimeline;