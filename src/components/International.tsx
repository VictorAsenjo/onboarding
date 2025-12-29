import React, { useState, useEffect } from 'react';
import { Globe, MapPin, Building2, Award, CheckCircle, TrendingUp } from 'lucide-react';

interface InternationalProps {
  currentStep: number;
  totalSteps: number;
}

function International({ currentStep: _currentStep, totalSteps: _totalSteps }: InternationalProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const locations = [
    {
      country: 'Chile',
      flag: '🇨🇱',
      projects: ['Calama', 'Los Ángeles', 'Santiago'],
      description: 'Sede principal y operaciones principales',
      stats: { projects: '500+', years: '40' },
      color: 'border-blue-500 bg-blue-50'
    },
    {
      country: 'Perú',
      flag: '🇵🇪',
      projects: ['Proyectos mineros'],
      description: 'Operaciones de EPAV y Emilio Estructuras',
      stats: { projects: '150+', years: '15' },
      color: 'border-red-500 bg-red-50'
    },
    {
      country: 'México',
      flag: '🇲🇽',
      projects: ['Infraestructura'],
      description: 'Servicios de construcción y pavimentación',
      stats: { projects: '100+', years: '10' },
      color: 'border-green-500 bg-green-50'
    },
    {
      country: 'Panamá',
      flag: '🇵🇦',
      projects: ['Proyectos de infraestructura'],
      description: 'Servicios de EPAV',
      stats: { projects: '80+', years: '8' },
      color: 'border-cyan-500 bg-cyan-50'
    },
    {
      country: 'Brasil',
      flag: '🇧🇷',
      projects: ['Proyectos industriales'],
      description: 'Operaciones especializadas',
      stats: { projects: '60+', years: '6' },
      color: 'border-yellow-500 bg-yellow-50'
    },
    {
      country: 'Colombia',
      flag: '🇨🇴',
      projects: ['Servicios de construcción'],
      description: 'Expansión de operaciones',
      stats: { projects: '50+', years: '5' },
      color: 'border-purple-500 bg-purple-50'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className={`text-center ${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
          <Globe className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
          Presencia Internacional
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Operaciones estratégicas en 6 países de Latinoamérica
        </p>
        
        {/* Quick Stats */}
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg">
            <Building2 className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-gray-700">900+ Proyectos</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-lg">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-gray-700">Crecimiento Continuo</span>
          </div>
        </div>
      </section>

      {/* Global Footprint Card */}
      <section className={`bg-white rounded-xl border border-gray-200 p-6 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '100ms' }}>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-1/2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Nuestra Huella Global</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">
              El grupo tiene una sólida presencia internacional a través de sus empresas
              Emilio Estructuras y EPAV, operando en varios países de Latinoamérica y
              contribuyendo al desarrollo de infraestructura en la región.
            </p>
          </div>
          
          <div className="lg:w-1/2 grid grid-cols-3 gap-4">
            {[
              { icon: '🌎', value: '6', label: 'Países' },
              { icon: '🏗️', value: '900+', label: 'Proyectos' },
              { icon: '👥', value: '2000+', label: 'Empleados' }
            ].map((stat) => (
              <div key={stat.label} className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Countries Grid */}
      <section className={`${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '200ms' }}>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Países de Operación</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((location) => (
            <div
              key={location.country}
              className={`bg-white rounded-xl border-l-4 ${location.color} p-5 hover:shadow-lg transition-all`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{location.flag}</span>
                <div>
                  <h3 className="font-bold text-gray-900">{location.country}</h3>
                  <div className="flex gap-2 mt-1">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                      {location.stats.projects} proyectos
                    </span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                      {location.stats.years} años
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 text-sm mb-3">{location.description}</p>
              
              <div>
                <span className="text-xs font-semibold text-gray-500">Proyectos:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {location.projects.map((project) => (
                    <span key={project} className="text-xs text-[#003876]">
                      • {project}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Impact Stats */}
      <section className={`bg-gradient-to-r from-[#003876] to-[#0057B8] rounded-2xl p-8 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
        <h3 className="text-xl font-bold text-white text-center mb-6">Impacto Regional</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: '900+', label: 'Proyectos Completados', icon: CheckCircle },
            { value: '2000+', label: 'Empleos Directos', icon: Building2 },
            { value: '6', label: 'Países Activos', icon: Globe },
            { value: '40+', label: 'Años de Experiencia', icon: Award }
          ].map((item) => (
            <div key={item.label} className="text-center">
              <div className="inline-flex w-10 h-10 bg-white/20 rounded-lg items-center justify-center mb-2">
                <item.icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{item.value}</div>
              <div className="text-white/70 text-sm">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Map Section */}
      <section className={`bg-gray-100 rounded-2xl p-8 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '400ms' }}>
        <h3 className="text-xl font-bold text-gray-900 text-center mb-6">
          🌎 Latinoamérica es Nuestro Hogar
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
          {locations.map((location) => (
            <div key={location.country} className="bg-white rounded-xl p-4 text-center hover:shadow-md transition-shadow">
              <div className="text-4xl mb-2">{location.flag}</div>
              <div className="font-semibold text-gray-900">{location.country}</div>
              <div className="text-sm text-gray-500">{location.stats.projects} proyectos</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default International;