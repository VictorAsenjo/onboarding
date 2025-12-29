import React, { useState, useEffect } from 'react';
import { Building2, Target, Award, CheckCircle, Calendar, Users, Briefcase } from 'lucide-react';

const IMAGES = {
  header: "https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&q=80&w=2000",
  projects: "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&q=80&w=1600"
};

interface CompanyInfoProps {
  currentStep: number;
  totalSteps: number;
}

function CompanyInfo({ currentStep: _currentStep, totalSteps: _totalSteps }: CompanyInfoProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const companies = [
    { name: 'Ingeniería y Construcción', year: '1984', desc: 'Movimientos de tierra, tuberías y construcción', employees: '800+', color: 'border-blue-500 bg-blue-50' },
    { name: 'Morpet', year: '1989', desc: 'Tecnologías termoplásticas industriales', employees: '150+', color: 'border-indigo-500 bg-indigo-50' },
    { name: 'Sistemas Geotécnicos', year: '1994', desc: 'Servicios geosintéticos y control de erosión', employees: '200+', color: 'border-purple-500 bg-purple-50' },
    { name: 'EPAV', year: '1999', desc: 'Reparación y mantenimiento de pavimentos', employees: '300+', color: 'border-orange-500 bg-orange-50' },
    { name: 'Hotel Agua del Desierto', year: '2004', desc: 'Hotelería y eventos en Calama', employees: '80+', color: 'border-amber-500 bg-amber-50' },
    { name: 'CAEMIN', year: '2024', desc: 'Nueva adquisición', employees: '50+', color: 'border-emerald-500 bg-emerald-50', badge: 'Nuevo' },
  ];

  const certifications = [
    { name: 'ISO 9001:2015', desc: 'Gestión de Calidad', icon: '🏆' },
    { name: 'ISO 14001:2015', desc: 'Gestión Ambiental', icon: '🌱' },
    { name: 'ISO 45001:2018', desc: 'Seguridad y Salud', icon: '🛡️' }
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className={`relative rounded-2xl overflow-hidden ${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
        <div className="relative h-[280px]">
          <img 
            src={IMAGES.header}
            alt="Sede Principal" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003876]/90 to-[#003876]/60" />
          
          <div className="absolute inset-0 flex items-center px-8 lg:px-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                Información del Grupo
              </h1>
              <p className="text-lg text-white/80 max-w-lg">
                Conoce nuestra estructura, historia y las empresas que conforman Grupo Emin
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Foundation & Purpose */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className={`bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '100ms' }}>
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Fundación y Trayectoria</h3>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-700 text-sm font-medium rounded-full mt-2">
                Desde 1984
              </span>
            </div>
          </div>
          <p className="text-gray-600 leading-relaxed">
            Fundado en 1984, nuestro grupo ha crecido hasta convertirse en un líder en
            minería, ingeniería e infraestructura. Con más de <span className="font-semibold text-gray-900">40 años de experiencia</span>,
            hemos desarrollado una sólida reputación en el sector.
          </p>
        </div>

        <div className={`bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '200ms' }}>
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Nuestro Propósito</h3>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 text-sm font-medium rounded-full mt-2">
                Excelencia
              </span>
            </div>
          </div>
          <p className="text-gray-600 leading-relaxed">
            Desarrollar <span className="font-semibold text-gray-900">empresas de excelencia</span> para contribuir
            a un mundo mejor, enfocándonos en la sostenibilidad y el impacto positivo
            en las comunidades donde operamos.
          </p>
        </div>
      </section>

      {/* Companies Section */}
      <section className={`${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Nuestras Empresas</h2>
          <p className="text-gray-500">10 empresas, un solo grupo comprometido con la excelencia</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company, index) => (
            <div 
              key={company.name}
              className={`bg-white rounded-xl border-l-4 ${company.color} p-5 hover:shadow-md transition-all`}
            >
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-gray-900">{company.name}</h4>
                {company.badge && (
                  <span className="px-2 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
                    {company.badge}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-3">{company.desc}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#003876] font-semibold">Fundada en {company.year}</span>
                <span className="text-gray-500 flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {company.employees}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section className={`bg-gradient-to-r from-[#003876] to-[#0057B8] rounded-2xl p-8 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '400ms' }}>
        <div className="flex flex-col lg:flex-row lg:items-center gap-8">
          <div className="lg:w-1/3">
            <div className="flex items-center gap-3 mb-4">
              <Award className="w-8 h-8 text-amber-400" />
              <h3 className="text-2xl font-bold text-white">Certificaciones</h3>
            </div>
            <p className="text-white/80">
              Nuestro compromiso con la calidad, seguridad y medio ambiente 
              está respaldado por certificaciones internacionales.
            </p>
          </div>

          <div className="lg:w-2/3 grid md:grid-cols-3 gap-4">
            {certifications.map((cert) => (
              <div key={cert.name} className="bg-white/10 backdrop-blur-sm rounded-xl p-5 text-center hover:bg-white/20 transition-colors">
                <div className="text-4xl mb-3">{cert.icon}</div>
                <h4 className="font-bold text-white mb-1">{cert.name}</h4>
                <p className="text-white/70 text-sm">{cert.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className={`bg-gray-100 rounded-2xl p-8 ${loaded ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '500ms' }}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { value: '40+', label: 'Años de Experiencia' },
            { value: '10', label: 'Empresas' },
            { value: '6', label: 'Países' },
            { value: '2000+', label: 'Colaboradores' }
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-4xl font-bold text-[#003876] mb-1">{stat.value}</div>
              <div className="text-gray-600 text-sm font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default CompanyInfo;