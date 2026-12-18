import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/defaultData';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import type { BusinessSettings } from '../types/hotel';

interface LocationMapSectionProps {
  settings: BusinessSettings;
}

function HotelPinMarker({ settings }: { settings: BusinessSettings }) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const position = {
    lat: settings.latitude,
    lng: settings.longitude,
  };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={settings.hotelName}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <div className="flex flex-col items-center cursor-pointer">
          <div className="w-11 h-11 rounded-full bg-[#0E3B22] border-2 border-[#C89D3C] shadow-lg flex items-center justify-center p-1.5">
            <img
              src={BRAND_LOGO_URL}
              alt={settings.hotelName}
              className="w-full h-full object-contain rounded-full bg-white p-0.5"
            />
          </div>
          <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#C89D3C] -mt-0.5" />
        </div>
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#181A17]">
            <p className="font-display text-sm font-semibold text-[#0E3B22]">
              {settings.hotelName}
            </p>
            <p className="text-xs text-[#4A4F48] mt-1 leading-snug">
              {settings.address}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                settings.address
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B81D24] hover:underline mt-2"
            >
              <span>Abrir en Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function LocationMapSection({ settings }: LocationMapSectionProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const position = { lat: settings.latitude, lng: settings.longitude };
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    settings.address
  )}`;
  const directWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hola ${settings.hotelName}, me gustaría comunicarme directamente con recepción.`
  );

  return (
    <section
      id="ubicacion"
      className="py-16 md:py-24 bg-[#F2ECE0]/70 border-b border-[#E5DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Contact Information, Direct WhatsApp & Email Actions */}
          <div className="lg:col-span-5 bg-white border border-[#E5DEC9] rounded-xl p-7 md:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#B81D24] mb-2">
                Contacto y Ubicación Exacta
              </p>
              <h2
                className="font-display text-3xl font-semibold text-[#0E3B22] tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Comunícate directo con nosotros en Cusco
              </h2>
              <p className="text-sm text-[#4A4F48] leading-relaxed mb-6">
                Estamos ubicados en {settings.address}, a pocos pasos del
                Templo del Sol (Qorikancha) y con acceso rápido al Centro
                Histórico.
              </p>

              <div className="space-y-4 text-sm border-t border-[#F2ECE0] pt-5">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B81D24] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181A17]">Dirección</p>
                    <p className="text-[#4A4F48]">{settings.address}</p>
                    <p className="tabular-nums text-xs text-[#6B7068] mt-0.5">
                      Coordenadas: {settings.latitude.toFixed(5)},{' '}
                      {settings.longitude.toFixed(5)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#168A4E] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181A17]">
                      Celular y WhatsApp
                    </p>
                    <a
                      href={directWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tabular-nums font-semibold text-[#0E3B22] hover:text-[#168A4E] transition-colors"
                    >
                      {settings.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0E3B22] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181A17]">
                      Correo Electrónico
                    </p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="text-[#4A4F48] hover:text-[#0E3B22] underline-offset-2 hover:underline break-all"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Compass className="w-4 h-4 text-[#0E3B22] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181A17]">
                      Referencias cercanas
                    </p>
                    <p className="text-[#4A4F48]">
                      Qorikancha (3 min a pie) · Plaza de Armas (9 min) · Estación Wanchaq (5 min)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0E3B22] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181A17]">
                      Recepción y Atención
                    </p>
                    <p className="text-[#4A4F48]">
                      Atención continua 24 horas · Traslados desde Aeropuerto (15 min)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Attractive Contact Action Buttons */}
            <div className="pt-6 mt-6 border-t border-[#F2ECE0] space-y-2.5">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-[#168A4E] text-white text-sm font-semibold shadow-sm hover:bg-[#11713F] transition-colors"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>Conectar directo por WhatsApp</span>
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={`mailto:${settings.contactEmail}?subject=Consulta%20-%20Casa%20Herrera%20Hoteles`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#C89D3C]/70 text-[#0E3B22] text-xs sm:text-sm font-semibold hover:bg-[#F2ECE0] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#B81D24] shrink-0" />
                  <span>Enviar Correo</span>
                </a>

                <a
                  href={mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E3B22] text-[#FAF8F4] text-xs sm:text-sm font-medium hover:bg-[#092716] transition-colors"
                >
                  <span>Cómo llegar</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C89D3C] shrink-0" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Interactive Google Map */}
          <div className="lg:col-span-7 rounded-xl overflow-hidden border border-[#E5DEC9] bg-white min-h-[420px] lg:min-h-[540px] flex flex-col">
            {apiKey ? (
              <div className="w-full h-[420px] lg:h-full min-h-[420px]">
                <APIProvider
                  apiKey={apiKey}
                  language="es"
                  region="PE"
                  libraries={['marker']}
                >
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={position}
                    center={position}
                    defaultZoom={16}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={[
                      'gmp_mcp_codeassist_v1_aistudio',
                    ]}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <HotelPinMarker settings={settings} />
                  </GoogleMap>
                </APIProvider>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#FAF8F4]">
                <MapPin className="w-9 h-9 text-[#B81D24] mb-3" />
                <p className="font-display text-lg font-semibold text-[#0E3B22]">
                  Mapa de ubicación — Cusco
                </p>
                <p className="text-sm text-[#4A4F48] max-w-sm mt-1 mb-4">
                  {settings.address}
                </p>
                <a
                  href={mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#0E3B22] text-[#FAF8F4] text-sm rounded-lg"
                >
                  Ver en Google Maps
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
