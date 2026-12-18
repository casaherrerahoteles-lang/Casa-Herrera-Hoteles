import {
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { createPublicReservation } from '../lib/firebase';
import {
  buildReservationWhatsAppMessage,
  buildWhatsAppUrl,
} from '../lib/whatsapp';
import type { BusinessSettings, Product } from '../types/hotel';

interface FloatingControlsProps {
  settings: BusinessSettings;
  suites: Product[];
  reservationMenuOpen: boolean;
  onToggleReservationMenu: (open: boolean) => void;
}

export function FloatingControls({
  settings,
  suites,
  reservationMenuOpen,
  onToggleReservationMenu,
}: FloatingControlsProps) {
  const [quickContactOpen, setQuickContactOpen] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [guests, setGuests] = useState(2);
  const [suiteName, setSuiteName] = useState(
    suites[0]?.name || 'Habitación Cuádruple 01 · Ventanal Colonial'
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [whatsappConfirmUrl, setWhatsappConfirmUrl] = useState<string | null>(
    null
  );

  const quickWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hola ${settings.hotelName}, necesito asistencia rápida desde la web.`
  );

  const handleSubmitReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (guestName.trim().length < 2) {
      setErrorMsg('Ingresa tu nombre completo.');
      return;
    }
    if (guestPhone.trim().length < 6) {
      setErrorMsg('Ingresa un número de contacto válido.');
      return;
    }
    if (checkOut < checkIn) {
      setErrorMsg('La fecha de salida debe ser posterior al ingreso.');
      return;
    }

    setSubmitting(true);
    const waMessage = buildReservationWhatsAppMessage({
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      checkIn,
      checkOut,
      guests,
      suiteName,
      notes: notes.trim(),
    });
    const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);

    try {
      await createPublicReservation({
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        checkIn,
        checkOut,
        guests,
        requestType: 'Reserva de Suite',
        summary: `${suiteName} (${guests} huésped/es)${
          notes.trim() ? ` · ${notes.trim()}` : ''
        }`,
      });
      setWhatsappConfirmUrl(waUrl);
    } catch {
      setWhatsappConfirmUrl(waUrl);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 max-w-[calc(100vw-2rem)]">
      {/* Menú Flotante para Reservas (Popover anchored above triggers) */}
      {reservationMenuOpen && (
        <div
          role="dialog"
          aria-label="Menú Flotante de Reservas"
          className="w-[340px] sm:w-[390px] max-w-full bg-white border border-[#C89D3C]/60 rounded-xl shadow-2xl overflow-hidden"
        >
          <div className="px-4 py-3 bg-[#0E3B22] text-[#FAF8F4] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[#C89D3C]" />
              <span className="font-display text-base font-semibold">
                Reserva tu Estadía
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setWhatsappConfirmUrl(null);
                onToggleReservationMenu(false);
              }}
              aria-label="Cerrar menú de reservas"
              className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 max-h-[72vh] overflow-y-auto">
            {whatsappConfirmUrl ? (
              <div className="text-center py-3">
                <CheckCircle2 className="w-9 h-9 text-[#168A4E] mx-auto mb-2" />
                <p className="font-display text-lg font-semibold text-[#0E3B22] mb-1">
                  Reserva registrada
                </p>
                <p className="text-xs text-[#4A4F48] mb-4">
                  Envía los detalles por WhatsApp para recibir confirmación inmediata de recepción.
                </p>
                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#168A4E] text-white text-sm font-semibold hover:bg-[#11713F] transition-colors mb-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Confirmar por WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setWhatsappConfirmUrl(null)}
                  className="text-xs text-[#4A4F48] underline"
                >
                  Hacer otra consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReservation} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#3B4039] mb-1">
                      Check-in
                    </label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3B4039] mb-1">
                      Check-out
                    </label>
                    <input
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-medium text-[#3B4039] mb-1">
                      Habitación
                    </label>
                    <select
                      value={suiteName}
                      onChange={(e) => setSuiteName(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                    >
                      {suites.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                      <option value="Consulta General de Alojamiento">
                        Consulta General
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3B4039] mb-1">
                      Huéspedes
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={guests}
                      onChange={(e) =>
                        setGuests(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full px-2.5 py-2 text-xs tabular-nums bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#3B4039] mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full px-2.5 py-2 text-xs bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3B4039] mb-1">
                      WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={30}
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+51 984..."
                      className="w-full px-2.5 py-2 text-xs bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                    />
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    maxLength={200}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferencias (cama extra, recojo aeropuerto...)"
                    className="w-full px-2.5 py-2 text-xs bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#B81D24] font-medium">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-[#B81D24] text-[#FAF8F4] text-xs sm:text-sm font-semibold hover:bg-[#99161C] transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? 'Registrando...'
                    : 'Solicitar Reserva por WhatsApp'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Botón Flotante de Contacto Rápido (Popover options) */}
      {quickContactOpen && (
        <div
          role="menu"
          aria-label="Opciones de contacto rápido"
          className="w-64 bg-white border border-[#E5DEC9] rounded-xl shadow-xl p-2 space-y-1"
        >
          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setQuickContactOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#0E3B22] hover:bg-[#F2ECE0] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#168A4E] shrink-0" />
            <span>Chat directo WhatsApp</span>
          </a>
          <a
            href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
            onClick={() => setQuickContactOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#181A17] hover:bg-[#F2ECE0] transition-colors"
          >
            <Phone className="w-4 h-4 text-[#0E3B22] shrink-0" />
            <span>Llamar a Recepción</span>
          </a>
          <a
            href={`mailto:${settings.contactEmail}`}
            onClick={() => setQuickContactOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#181A17] hover:bg-[#F2ECE0] transition-colors"
          >
            <Mail className="w-4 h-4 text-[#0E3B22] shrink-0" />
            <span>Enviar Correo</span>
          </a>
          <a
            href="#ubicacion"
            onClick={() => setQuickContactOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#181A17] hover:bg-[#F2ECE0] transition-colors"
          >
            <MapPin className="w-4 h-4 text-[#B81D24] shrink-0" />
            <span>Ver Mapa Exacto</span>
          </a>
        </div>
      )}

      {/* Compact Single-Row Floating Triggers (<52px high for mobile sticky budget) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setQuickContactOpen(false);
            onToggleReservationMenu(!reservationMenuOpen);
          }}
          className="h-11 px-4 rounded-lg bg-[#0E3B22] border border-[#C89D3C] text-[#FAF8F4] text-xs sm:text-sm font-semibold shadow-lg hover:bg-[#092716] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <CalendarCheck className="w-4 h-4 text-[#C89D3C]" />
          <span>Reservar</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleReservationMenu(false);
            setQuickContactOpen((prev) => !prev);
          }}
          aria-label="Contacto rápido"
          aria-expanded={quickContactOpen}
          className="h-11 px-3.5 rounded-lg bg-[#168A4E] text-white text-xs sm:text-sm font-semibold shadow-lg hover:bg-[#11713F] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Contacto Rápido</span>
        </button>
      </div>
    </div>
  );
}
