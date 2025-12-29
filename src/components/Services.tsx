import React, { useState, useEffect } from 'react';
import { Truck, Droplet, Leaf, HardHat, TrendingUp, Target, Award, CheckCircle, Shield, Zap } from 'lucide-react';

const IMAGES = {
  earthMoving: "https://images.unsplash.com/photo-1599707254554-027aeb4deacd?auto=format&fit=crop&q=80&w=1200",
  pipelines: "https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&q=80&w=1200",
  sustainability: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=1200"
};

interface ServicesProps {
  currentStep: number;
  totalSteps: number;
}

function Services({ currentStep: _currentStep, totalSteps: _totalSteps }: ServicesProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const services = [
    {
      icon: Truck,
      title: 'Movimientos de Tierra',
      description: 'Excavación y transporte de escombros en proyectos mineros con maquinaria de alto tonelaje.',
      image: IMAGES.earthMoving,
      color: 'bg-orange-500',
      stats: ['500+ proyectos', 'Maquinaria CAT'],
      badge: 'Core Business'
    },
    {
      icon: Droplet,
      title: 'Tuberías e Impermeabilizaciones',
      description: 'Instalación de tuberías y impermeabilización de suelos con geomembranas.',
      image: IMAGES.pipelines,
      color: 'bg-blue-500',
      stats: ['40 años exp.', 'Tecnología avanzada'],
      badge: null
    },
    {
      icon: Leaf,
      title: 'Sostenibilidad',
      description: 'Compromiso con el medio ambiente y las comunidades locales en todos nuestros proyectos.',
      image: IMAGES.sustainability,
      color: 'bg-emerald-500',
      stats: ['ISO 14001', 'Impacto positivo'],
      badge: 'Compromiso'
    },
  ];

  const pillars = [
    {
      icon: Shield,
      title: 'Seguridad Primero',
      description: 'Cultura de prevención y seguridad en todas nuestras operaciones',
      color: 'bg-red-100 text-red-600 border-red-200'
    },
    {
      icon: Zap,
      title: 'Tecnología Avanzada',
      description: 'Equipamiento y procesos de última generación',
      color: 'bg-blue-100 text-blue-600 border-blue-200'
    },
    {
      icon: Leaf,
      title: 'Compromiso Ambiental',
      description: 'Prácticas sostenibles y responsables',
      color: 'bg-emerald-100 text-emerald-600 border-emerald-200'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className={`${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <HardHat className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Servicios y Especialidades</h1>
            <p className="text-gray-500">Soluciones integrales para la industria minera e infraestructura</p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className={`grid lg:grid-cols-3 gap-6 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '100ms' }}>
        {services.map((service, index) => (
          <div 
            key={service.title}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all group"
          >
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
              <img 
                src={service.image} 
                alt={service.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              
              {/* Badge */}
              {service.badge && (
                <span className="absolute top-3 right-3 px-3 py-1 bg-white text-gray-800 text-xs font-bold rounded-full shadow">
                  {service.badge}
                </span>
              )}
              
              {/* Icon */}
              <div className="absolute bottom-3 left-3">
                <div className={`w-10 h-10 ${service.color} rounded-lg flex items-center justify-center`}>
                  <service.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-5">
              <h3 className="font-bold text-gray-900 text-lg mb-2">{service.title}</h3>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">{service.description}</p>
              
              <div className="flex flex-wrap gap-2">
                {service.stats.map((stat) => (
                  <span key={stat} className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                    {stat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Results Section */}
      <section className={`bg-white rounded-xl border border-gray-200 p-6 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '200ms' }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Resultados y Crecimiento</h2>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-emerald-600" />
              <h4 className="font-semibold text-gray-900">Evolución Financiera</h4>
            </div>
            <ul className="space-y-3">
              {[
                'Aumento significativo de ingresos desde 2020',
                'Crecimiento sostenido de utilidades',
                'Incremento en activos y estabilidad en pasivos'
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600 text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-50 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold text-gray-900">Desarrollo Organizacional</h4>
            </div>
            <ul className="space-y-3">
              {[
                'Aumento en la dotación de personal',
                'Implementación de evaluaciones de desempeño',
                'Desarrollo de planes de capacitación'
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600 text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className={`${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Nuestros Pilares</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {pillars.map((pillar) => (
            <div key={pillar.title} className={`rounded-xl border p-5 ${pillar.color}`}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3 bg-white">
                <pillar.icon className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{pillar.title}</h4>
              <p className="text-sm text-gray-600">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className={`bg-gradient-to-r from-[#003876] to-[#0057B8] rounded-2xl p-8 text-center ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '400ms' }}>
        <h2 className="text-2xl font-bold text-white mb-3">
          Comprometidos con la Excelencia
        </h2>
        <p className="text-white/80 max-w-2xl mx-auto">
          Cada proyecto es una oportunidad para demostrar nuestra capacidad técnica 
          y nuestro compromiso con resultados excepcionales
        </p>
      </section>
    </div>
  );
}

export default Services;