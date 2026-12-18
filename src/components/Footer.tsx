import { Shield } from 'lucide-react';
import { useRef } from 'react';
import { BRAND_LOGO_URL } from '../data/defaultData';
import type { BusinessSettings } from '../types/hotel';
import { CuscoWeatherWidget } from './CuscoWeatherWidget';

interface FooterProps {
  settings: BusinessSettings;
  customCursorEnabled: boolean;
  onToggleCustomCursor: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  customCursorEnabled,
  onToggleCustomCursor,
  onOpenAdmin,
}: FooterProps) {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  // Discreet 5-tap unlock on copyright text (zero visual admin cues for the public)
  const handleDiscreetTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onOpenAdmin();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  return (
    <footer className="bg-[#092716] text-[#F2ECE0] py-12 border-t border-[#C89D3C]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          <div className="md:col-span-5 flex items-start gap-4">
            <img
              src={BRAND_LOGO_URL}
              alt={settings.hotelName}
              className="h-14 w-auto object-contain bg-[#FAF8F4] rounded-lg p-1.5 shrink-0"
            />
            <div>
              <p className="font-display text-lg font-semibold text-[#FAF8F4]">
                {settings.hotelName}
              </p>
              <p className="text-xs text-[#E5DEC9]/80 mt-1 leading-relaxed max-w-sm">
                {settings.address}
              </p>
              <div className="tabular-nums text-xs text-[#C89D3C] mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  WhatsApp: {settings.phoneDisplay}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:underline"
                >
                  {settings.contactEmail}
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-[#C89D3C] mb-3">
              Explorar
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <a href="#portada" className="hover:text-[#C89D3C] transition-colors">
                Portada Cusco
              </a>
              <a href="#catalogo" className="hover:text-[#C89D3C] transition-colors">
                Catálogo
              </a>
              <a href="#galeria" className="hover:text-[#C89D3C] transition-colors">
                Galería
              </a>
              <a href="#tours" className="hover:text-[#C89D3C] transition-colors">
                Tours Cusco
              </a>
              <a href="#ubicacion" className="hover:text-[#C89D3C] transition-colors">
                Contacto y Mapa
              </a>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col justify-between items-start md:items-end gap-3">
            <CuscoWeatherWidget
              latitude={settings.latitude}
              longitude={settings.longitude}
            />
            <button
              type="button"
              onClick={onToggleCustomCursor}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/15 text-xs text-[#E5DEC9] hover:border-[#C89D3C] transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#C89D3C]" />
              <span>
                Cursor Escudo: {customCursorEnabled ? 'Activo' : 'Estándar'}
              </span>
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E5DEC9]/70">
          <p onClick={handleDiscreetTap} className="select-none">
            © {new Date().getFullYear()} {settings.hotelName}. Cusco, Perú.
          </p>
          <p>Hospitalidad tradicional y atención directa por WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}
