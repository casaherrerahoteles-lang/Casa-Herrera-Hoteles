import type { CartItem, Product } from '../types/hotel';

export function formatCurrency(amount: number, currency: 'PEN' | 'USD'): string {
  const symbol = currency === 'USD' ? 'US$' : 'S/';
  return `${symbol} ${amount.toLocaleString('es-PE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductWhatsAppMessage(product: Product): string {
  return [
    'Hola Casa Herrera Hoteles (Cusco), deseo solicitar / consultar:',
    `• Producto / Servicio: ${product.name}`,
    `• Categoría: ${product.category}`,
    `• Tarifa referencial: ${formatCurrency(product.price, product.currency)} (${product.unitLabel})`,
    '¿Me confirman disponibilidad y pasos para concretar el pedido?',
  ].join('\n');
}

export function buildCartWhatsAppMessage(
  items: CartItem[],
  guestName: string,
  guestPhone: string,
  notes: string
): string {
  const lines = items.map(
    (item) =>
      `• ${item.quantity}x ${item.product.name} — ${formatCurrency(
        item.product.price * item.quantity,
        item.product.currency
      )}`
  );

  const penTotal = items
    .filter((i) => i.product.currency === 'PEN')
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const usdTotal = items
    .filter((i) => i.product.currency === 'USD')
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const totals: string[] = [];
  if (penTotal > 0) totals.push(formatCurrency(penTotal, 'PEN'));
  if (usdTotal > 0) totals.push(formatCurrency(usdTotal, 'USD'));

  return [
    'Nuevo Pedido desde el Catálogo Web — Casa Herrera Hoteles:',
    '',
    ...lines,
    '',
    `Total estimado: ${totals.join(' + ')}`,
    `Cliente: ${guestName}`,
    `Teléfono: ${guestPhone}`,
    notes ? `Notas / Fechas: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildReservationWhatsAppMessage(params: {
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  suiteName: string;
  notes?: string;
}): string {
  return [
    'Solicitud de Reserva — Casa Herrera Hoteles (Cusco):',
    `• Huésped: ${params.guestName}`,
    `• Teléfono: ${params.guestPhone}`,
    `• Ingreso (Check-in): ${params.checkIn}`,
    `• Salida (Check-out): ${params.checkOut}`,
    `• Huéspedes: ${params.guests}`,
    `• Alojamiento / Experiencia: ${params.suiteName}`,
    params.notes ? `• Comentarios: ${params.notes}` : '',
    '',
    'Agradezco confirmar disponibilidad.',
  ]
    .filter(Boolean)
    .join('\n');
}
