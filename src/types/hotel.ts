export type ProductCategory = 'Suites y Estadías' | 'Experiencias Cusco';
export type CurrencyCode = 'PEN' | 'USD';
export type ReservationStatus = 'Pendiente' | 'Confirmada' | 'Completada';
export type RequestType = 'Reserva de Suite' | 'Pedido de Catálogo';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  currency: CurrencyCode;
  unitLabel: string;
  description: string;
  imageUrl: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  locationLabel: string;
  imageUrl: string;
  videoUrl?: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  space: string;
  caption: string;
  imageUrl: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  guestName: string;
  originRole: string;
  stayContext: string;
  rating: number;
  quote: string;
  published: boolean;
  createdAt?: unknown;
}

export interface Reservation {
  id: string;
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  requestType: RequestType;
  summary: string;
  status: ReservationStatus;
  createdAt?: unknown;
}

export interface BusinessSettings {
  hotelName: string;
  whatsappNumber: string;
  phoneDisplay: string;
  contactEmail: string;
  address: string;
  latitude: number;
  longitude: number;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export const VALIDATION_LIMITS = {
  nameMax: 120,
  unitMax: 40,
  descMax: 600,
  urlMax: 500,
  titleMax: 100,
  subtitleMax: 240,
  locationMax: 80,
  spaceMax: 60,
  captionMax: 280,
  guestNameMax: 80,
  originRoleMax: 100,
  stayContextMax: 100,
  quoteMax: 500,
  reservationNameMax: 100,
  phoneMax: 30,
  summaryMax: 800,
  whatsappRegex: /^[0-9]{8,20}$/,
  idRegex: /^[a-zA-Z0-9_-]+$/,
} as const;
