import {
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Mountain,
  Sunrise,
} from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface CuscoToursSectionProps {
  whatsappNumber: string;
}

type TourCategory = 'Todos' | 'Clásicos y Cultura' | 'Naturaleza y Caminata';

interface CuscoTourReference {
  id: string;
  title: string;
  category: Exclude<TourCategory, 'Todos'>;
  duration: string;
  schedule: string;
  altitude: string;
  effort: string;
  stops: string[];
  note: string;
}

const CUSCO_TOURS_REFERENCE: CuscoTourReference[] = [
  {
    id: 'tour-city-cusco',
    title: 'City Tour Cusco y 4 Sitios Arqueológicos',
    category: 'Clásicos y Cultura',
    duration: 'Medio día (4.5 – 5 horas)',
    schedule: 'Salida referencial: 13:30 h · Retorno: 18:30 h',
    altitude: '3,400 – 3,700 m s. n. m.',
    effort: 'Suave (ideal primer día)',
    stops: [
      'Qorikancha (Templo del Sol)',
      'Sacsayhuamán',
      'Qenqo',
      'Puka Pukara y Tambomachay',
    ],
    note: 'Circuito perfecto para aclimatarse en la ciudad recorriendo arquitectura inca y miradores cercanos.',
  },
  {
    id: 'tour-valle-sagrado',
    title: 'Valle Sagrado de los Incas',
    category: 'Clásicos y Cultura',
    duration: 'Día completo (10 horas)',
    schedule: 'Salida referencial: 08:00 h · Retorno: 18:30 h',
    altitude: '2,800 – 3,760 m s. n. m.',
    effort: 'Moderado',
    stops: [
      'Mirador de Taray',
      'Pisac (sitio y mercado artesanal)',
      'Urubamba',
      'Ollantaytambo y Chinchero',
    ],
    note: 'Menor altitud que Cusco capital; ideal para combinar paisajes del río Vilcanota, andenería y pueblos vivos.',
  },
  {
    id: 'tour-machu-picchu',
    title: 'Ciudadela Inca de Machu Picchu',
    category: 'Clásicos y Cultura',
    duration: 'Día completo (Full Day en tren)',
    schedule: 'Salida referencial: 04:00 h · Retorno: 21:00 h',
    altitude: '2,430 m s. n. m.',
    effort: 'Moderado',
    stops: [
      'Traslado a estación de Ollantaytambo',
      'Tren panorámico a Aguas Calientes',
      'Bus Consettur',
      'Circuito oficial guiado en ciudadela',
    ],
    note: 'Requiere boletos de ingreso por horario y circuito oficial; te orientamos sobre disponibilidad desde recepción.',
  },
  {
    id: 'tour-maras-moray',
    title: 'Maras, Moray y Salineras',
    category: 'Clásicos y Cultura',
    duration: 'Medio día (6 horas)',
    schedule: 'Salida referencial: 08:30 h · Retorno: 14:30 h',
    altitude: '3,380 – 3,500 m s. n. m.',
    effort: 'Suave a moderado',
    stops: [
      'Centro textil de Chinchero',
      'Andenes circulares de Moray',
      'Más de 3,000 pozas de Salineras de Maras',
    ],
    note: 'Ruta escénica por la meseta de Maras con vistas a los nevados Chicon y Verónica.',
  },
  {
    id: 'tour-vinicunca',
    title: 'Montaña de Siete Colores (Vinicunca)',
    category: 'Naturaleza y Caminata',
    duration: 'Día completo (12 – 13 horas)',
    schedule: 'Salida referencial: 04:30 h · Retorno: 17:00 h',
    altitude: 'Hasta 5,036 m s. n. m.',
    effort: 'Exigente (alta montaña)',
    stops: [
      'Ruta por Cusipata',
      'Caminata de ascenso por quebrada andina',
      'Mirador de Vinicunca y vista opcional al Valle Rojo',
    ],
    note: 'Se recomienda realizarla tras al menos 2 días de aclimatación en Cusco y llevar ropa térmica.',
  },
  {
    id: 'tour-humantay',
    title: 'Laguna Turquesa de Humantay',
    category: 'Naturaleza y Caminata',
    duration: 'Día completo (12 horas)',
    schedule: 'Salida referencial: 04:30 h · Retorno: 17:30 h',
    altitude: '4,200 m s. n. m.',
    effort: 'Moderado a exigente',
    stops: [
      'Desayuno en Mollepata',
      'Base de Soraypampa',
      'Laguna glaciar al pie del nevado Humantay',
    ],
    note: 'Paisaje de alta cordillera al pie del macizo Salkantay; bastones y abrigo impermeable recomendados.',
  },
];

const CATEGORIES: TourCategory[] = [
  'Todos',
  'Clásicos y Cultura',
  'Naturaleza y Caminata',
];

export function CuscoToursSection({ whatsappNumber }: CuscoToursSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<TourCategory>('Todos');

  const visibleTours =
    selectedCategory === 'Todos'
      ? CUSCO_TOURS_REFERENCE
      : CUSCO_TOURS_REFERENCE.filter((t) => t.category === selectedCategory);

  return (
    <section
      id="tours"
      className="py-16 md:py-24 bg-[#FAF8F4] border-b border-[#E5DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#B81D24] mb-2">
              Guía de Excursiones en Cusco
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-semibold text-[#0E3B22] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Tours que puedes realizar en la ciudad y alrededores
            </h2>
            <p className="text-sm md:text-base text-[#4A4F48] mt-2 max-w-2xl leading-relaxed">
              Referencia informativa de los recorridos más solicitados desde el
              Centro Histórico para ayudarte a planificar tus días de estadía.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar referencia de tours"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors border ${
                    active
                      ? 'bg-[#0E3B22] text-[#FAF8F4] border-[#0E3B22]'
                      : 'bg-white text-[#2F352E] border-[#E5DEC9] hover:border-[#C89D3C]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
          {visibleTours.map((tour) => {
            const waUrl = buildWhatsAppUrl(
              whatsappNumber,
              `Hola Casa Herrera Hoteles, quisiera orientación sobre el tour de referencia: ${tour.title}.`
            );

            return (
              <article
                key={tour.id}
                className="bg-white border border-[#E5DEC9] rounded-xl p-6 flex flex-col justify-between hover:border-[#C89D3C]/70 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B81D24]">
                      {tour.category}
                    </span>
                    <span className="tabular-nums text-xs font-medium text-[#4A4F48]">
                      {tour.duration}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#0E3B22] leading-snug mb-3">
                    {tour.title}
                  </h3>

                  <div className="space-y-2 text-xs text-[#3B4039] pb-4 border-b border-[#F2ECE0]">
                    <p className="flex items-start gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#C89D3C] shrink-0 mt-0.5" />
                      <span className="tabular-nums">{tour.schedule}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Mountain className="w-3.5 h-3.5 text-[#0E3B22] shrink-0 mt-0.5" />
                      <span>
                        <span className="tabular-nums font-medium">
                          {tour.altitude}
                        </span>{' '}
                        · Esfuerzo {tour.effort}
                      </span>
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7068] mb-2 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#B81D24]" />
                      <span>Puntos principales del recorrido</span>
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#181A17]">
                      {tour.stops.map((stop) => (
                        <li key={stop} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="text-[#C89D3C] font-bold leading-5"
                          >
                            ·
                          </span>
                          <span>{stop}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-[#4A4F48] leading-relaxed bg-[#FAF8F4] border border-[#F2ECE0] rounded-lg p-3">
                    {tour.note}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#F2ECE0]">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0E3B22] hover:text-[#168A4E] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#168A4E]" />
                    <span>Consultar orientación por WhatsApp</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Notas prácticas de viaje */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#F2ECE0]/70 border border-[#E5DEC9] rounded-xl p-5">
          <div className="flex items-start gap-3">
            <Compass className="w-5 h-5 text-[#0E3B22] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#0E3B22]">
                Boleto Turístico del Cusco (BTC)
              </p>
              <p className="text-xs text-[#4A4F48] mt-0.5 leading-relaxed">
                Necesario para City Tour, Valle Sagrado y Moray (modalidad
                parcial o general).
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Sunrise className="w-5 h-5 text-[#B81D24] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#0E3B22]">
                Aclimatación recomendada
              </p>
              <p className="text-xs text-[#4A4F48] mt-0.5 leading-relaxed">
                Inicia con City Tour o Valle Sagrado los primeros días y deja
                Vinicunca o Humantay para el final.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MessageCircle className="w-5 h-5 text-[#168A4E] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#0E3B22]">
                Orientación en recepción
              </p>
              <p className="text-xs text-[#4A4F48] mt-0.5 leading-relaxed">
                Te asesoramos con horarios de recojo en puerta, guardaequipaje
                gratuito y desayuno temprano.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
