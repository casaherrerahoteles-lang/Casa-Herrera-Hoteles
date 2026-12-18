import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { createPublicReservation } from '../lib/firebase';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
} from '../lib/whatsapp';
import type { CartItem } from '../types/hotel';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  whatsappNumber,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedWhatsAppUrl, setConfirmedWhatsAppUrl] = useState<string | null>(
    null
  );

  if (!isOpen) return null;

  const penTotal = items
    .filter((i) => i.product.currency === 'PEN')
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const usdTotal = items
    .filter((i) => i.product.currency === 'USD')
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) return;
    if (guestName.trim().length < 2) {
      setErrorMsg('Por favor ingresa tu nombre completo.');
      return;
    }
    if (guestPhone.trim().length < 6) {
      setErrorMsg('Por favor ingresa un teléfono o WhatsApp válido.');
      return;
    }

    setSubmitting(true);
    const message = buildCartWhatsAppMessage(
      items,
      guestName.trim(),
      guestPhone.trim(),
      notes.trim()
    );
    const waUrl = buildWhatsAppUrl(whatsappNumber, message);

    try {
      await createPublicReservation({
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        checkIn: new Date().toISOString().slice(0, 10),
        checkOut: new Date().toISOString().slice(0, 10),
        guests: 1,
        requestType: 'Pedido de Catálogo',
        summary: items
          .map((i) => `${i.quantity}x ${i.product.name}`)
          .join(', ') + (notes.trim() ? ` | Notas: ${notes.trim()}` : ''),
      });
      setConfirmedWhatsAppUrl(waUrl);
      onClearCart();
    } catch {
      // Aún si falla el guardado en la nube, permitimos enviar el pedido por WhatsApp
      setConfirmedWhatsAppUrl(waUrl);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resumen de Pedido WhatsApp"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-[#FAF8F4] h-full flex flex-col border-l border-[#E5DEC9] shadow-2xl">
        <div className="px-6 py-4 bg-white border-b border-[#E5DEC9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0E3B22]" />
            <h2 className="font-display text-lg font-semibold text-[#0E3B22]">
              Mi Pedido por WhatsApp
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedWhatsAppUrl(null);
              onClose();
            }}
            aria-label="Cerrar pedido"
            className="w-9 h-9 rounded-lg text-[#4A4F48] hover:bg-[#F2ECE0] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {confirmedWhatsAppUrl ? (
            <div className="bg-white border border-[#E5DEC9] rounded-xl p-6 text-center my-4">
              <CheckCircle2 className="w-10 h-10 text-[#168A4E] mx-auto mb-3" />
              <h3 className="font-display text-xl font-semibold text-[#0E3B22] mb-2">
                Pedido listo para enviar
              </h3>
              <p className="text-sm text-[#4A4F48] mb-6 leading-relaxed">
                Registramos tu solicitud en recepción. Haz clic en el botón para
                abrir el chat de WhatsApp con tu pedido completo prellenado.
              </p>
              <a
                href={confirmedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#168A4E] text-white text-sm font-semibold hover:bg-[#11713F] transition-colors mb-3"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar Pedido por WhatsApp</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setConfirmedWhatsAppUrl(null);
                  onClose();
                }}
                className="text-xs font-medium text-[#4A4F48] hover:text-[#0E3B22] underline"
              >
                Volver al sitio
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-10 h-10 text-[#C89D3C] mx-auto mb-3 opacity-80" />
              <p className="font-display text-lg text-[#0E3B22] mb-1">
                Tu pedido está vacío
              </p>
              <p className="text-sm text-[#4A4F48] mb-6">
                Agrega habitaciones o suites para coordinar tu reserva por WhatsApp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-[#0E3B22] text-[#FAF8F4] text-sm font-medium rounded-lg hover:bg-[#092716] transition-colors"
              >
                Explorar Catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="bg-white border border-[#E5DEC9] rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#6B7068]">{product.category}</p>
                    <h3 className="font-display text-base font-semibold text-[#181A17] truncate">
                      {product.name}
                    </h3>
                    <p className="tabular-nums text-sm font-semibold text-[#0E3B22] mt-1">
                      {formatCurrency(product.price * quantity, product.currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      aria-label="Disminuir cantidad"
                      className="w-8 h-8 rounded-md border border-[#E5DEC9] flex items-center justify-center hover:bg-[#F2ECE0]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="tabular-nums w-6 text-center text-sm font-medium">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      aria-label="Aumentar cantidad"
                      className="w-8 h-8 rounded-md border border-[#E5DEC9] flex items-center justify-center hover:bg-[#F2ECE0]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label="Eliminar producto"
                      className="w-8 h-8 rounded-md text-[#B81D24] hover:bg-red-50 flex items-center justify-center ml-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <form onSubmit={handleCheckout} className="pt-4 border-t border-[#E5DEC9] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0E3B22]">
                  Tus datos para coordinar el pedido
                </p>

                <div>
                  <label className="block text-xs font-medium text-[#3B4039] mb-1">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ej. María Fernanda Quispe"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3B4039] mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+51 984 000 000"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3B4039] mb-1">
                    Fechas de estadía o notas de entrega
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Entrega en recepción o fechas de viaje..."
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#B81D24] font-medium">{errorMsg}</p>
                )}

                <div className="pt-2 flex items-center justify-between text-sm font-semibold text-[#0E3B22]">
                  <span>Total estimado</span>
                  <span className="tabular-nums text-lg">
                    {[
                      penTotal > 0 ? formatCurrency(penTotal, 'PEN') : '',
                      usdTotal > 0 ? formatCurrency(usdTotal, 'USD') : '',
                    ]
                      .filter(Boolean)
                      .join(' + ')}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#168A4E] text-white text-sm font-semibold hover:bg-[#11713F] transition-colors disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Preparando pedido...'
                      : 'Confirmar y Enviar por WhatsApp'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
