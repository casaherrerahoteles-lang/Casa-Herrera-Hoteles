import type {
  BusinessSettings,
  GalleryItem,
  HeroSlide,
  Product,
  Testimonial,
} from '../types/hotel';

export const BRAND_LOGO_URL = '/assets/aistudio/logo_hotel_9811aaf5.png';

export const GENERATED_IMAGES = {
  machuPicchu: '/src/assets/images/hero_cusco_machupicchu_1797376382470.jpg',
  plazaArmas: '/src/assets/images/hero_cusco_plaza_armas_1797376382601.jpg',
  sacsayhuaman: '/src/assets/images/hero_cusco_sacsayhuaman_1797376382995.jpg',
  courtyard: '/src/assets/images/hotel_colonial_courtyard_1797376383390.jpg',
  imperialSuite: '/src/assets/images/hotel_imperial_suite_1797376382832.jpg',
  cuadrupleMadera:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.25_PM__1__153a6d6a.jpeg',
  cuadruplePiedra:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.36.04_PM__1__3d0b5f68.jpeg',
  matrimonialAdicional01:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.24_PM__2__ea975648.jpeg',
  matrimonialAdicional02:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.36.02_PM__2__e192d6ae.jpeg',
  familiarCuarto01:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.58_PM__2__d9ba4e9a.jpeg',
  familiarCuarto02:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.36.00_PM__2__4bd11a3e.jpeg',
  matrimonialEstandar01:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.51_PM__1__691953d5.jpeg',
  matrimonialEstandar02:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.50_PM__1__e1defcbb.jpeg',
  matrimonialQueen:
    '/assets/aistudio/WhatsApp_Image_2026-12-09_at_3.26.23_PM__1__f3c3945e.jpeg',
  patioReal01:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.48_PM_7f765802.jpeg',
  patioReal02:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.49_PM_094af84a.jpeg',
  fachadaReal:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.53_PM__1__b0fe8660.jpeg',
  desayunadorReal:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.52_PM_ee04392a.jpeg',
  arcoPiedraReal:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.55_PM_63204912.jpeg',
  zaguanEntradaReal:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_4.35.54_PM_76eadfdb.jpeg',
} as const;

export const HERO_VIDEOS = {
  cuscoReel: '/assets/videos/cusco_portada_reel.mp4',
  machuPicchu: '/assets/videos/cusco_machupicchu_hd.mp4',
  plazaArmas: '/assets/videos/cusco_plaza_armas_hd.mp4',
  sacsayhuaman: '/assets/videos/cusco_sacsayhuaman_hd.mp4',
} as const;

export interface HeroMarqueeItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
}

export const HERO_MARQUEE_ATTRACTIONS: HeroMarqueeItem[] = [
  {
    id: 'marquee-plaza-armas',
    title: 'Plaza de Armas del Cusco',
    subtitle: 'Centro Histórico · A 2 min a pie',
    imageUrl:
      '/assets/aistudio/Captura_de_pantalla_2026-12-16_193547_a1a27360.png',
  },
  {
    id: 'marquee-qorikancha',
    title: 'Templo del Sol · Qorikancha',
    subtitle: 'Muros incas y convento al atardecer',
    imageUrl:
      '/assets/aistudio/Captura_de_pantalla_2026-12-16_193305_d1dea6ed.png',
  },
  {
    id: 'marquee-vinicunca',
    title: 'Montaña de Siete Colores',
    subtitle: 'Vinicunca · Cordillera Andina',
    imageUrl:
      '/assets/aistudio/Captura_de_pantalla_2026-12-16_193413_df47e3b1.png',
  },
  {
    id: 'marquee-machupicchu',
    title: 'Ciudadela de Machu Picchu',
    subtitle: 'Maravilla del Mundo · Tren panorámico',
    imageUrl:
      '/assets/aistudio/Captura_de_pantalla_2026-12-16_193453_7b33c24c.png',
  },
  {
    id: 'marquee-sapantiana',
    title: 'Acueducto de Sapantiana',
    subtitle: 'San Cristóbal · Arco y cascada',
    imageUrl:
      '/assets/aistudio/Captura_de_pantalla_2026-12-16_193558_cc268a6d.png',
  },
  {
    id: 'marquee-sacsayhuaman',
    title: 'Fortaleza de Sacsayhuamán',
    subtitle: 'Ingeniería megalítica inca',
    imageUrl:
      '/assets/aistudio/Captura_de_pantalla_2026-12-16_193614_9b749730.png',
  },
];

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  hotelName: 'Casa Herrera Hoteles',
  whatsappNumber: '51941958161',
  phoneDisplay: '+51 941 958 161',
  contactEmail: 'casaherrerahoteles@gmail.com',
  address: 'Calle Awaqpinta N° 775, Centro Histórico, Cusco, Perú',
  latitude: -13.52218,
  longitude: -71.97352,
};

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-machu-picchu',
    title: 'Casa Herrera Hoteles · Tesoros del Cusco',
    subtitle:
      'Hospédate en nuestra casona colonial en el Centro Histórico y vive de cerca Machu Picchu, Montaña de Siete Colores, Moray y la magia de la ciudad imperial.',
    locationLabel: 'Video Portada · Cusco, Perú',
    imageUrl: GENERATED_IMAGES.machuPicchu,
    videoUrl: HERO_VIDEOS.cuscoReel,
    sortOrder: 1,
  },
  {
    id: 'slide-plaza-armas',
    title: 'Plaza de Armas y Plazoleta del Cusco',
    subtitle:
      'Hospédate a menos de dos minutos a pie de los portales coloniales, la Catedral Basílica y las calles empedradas del centro histórico.',
    locationLabel: 'Video HD · Centro Histórico, Cusco',
    imageUrl: GENERATED_IMAGES.plazaArmas,
    videoUrl: HERO_VIDEOS.plazaArmas,
    sortOrder: 2,
  },
  {
    id: 'slide-sacsayhuaman',
    title: 'Fortaleza Megalítica de Sacsayhuamán',
    subtitle:
      'Contempla la ingeniería inca de bloques ciclópeos y las vistas abiertas sobre toda la ciudad imperial al atardecer.',
    locationLabel: 'Video HD · Mirador Alto del Cusco',
    imageUrl: GENERATED_IMAGES.sacsayhuaman,
    videoUrl: HERO_VIDEOS.sacsayhuaman,
    sortOrder: 3,
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'hab-cuadruple-01',
    name: 'Habitación Cuádruple 01 · Ventanal Colonial',
    category: 'Suites y Estadías',
    price: 210,
    currency: 'PEN',
    unitLabel: 'por noche · Unidad 1 de 2',
    description:
      'Primera de nuestras dos únicas habitaciones cuádruples. Cuenta con 4 camas individuales vestidas con textiles andinos, pisos de madera cálida, balcón colonial, baño privado y desayuno incluido.',
    imageUrl: GENERATED_IMAGES.cuadrupleMadera,
    available: true,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'hab-cuadruple-02',
    name: 'Habitación Cuádruple 02 · Salón Piedra',
    category: 'Suites y Estadías',
    price: 210,
    currency: 'PEN',
    unitLabel: 'por noche · Unidad 2 de 2',
    description:
      'Segunda de nuestras dos únicas habitaciones cuádruples. Amplio espacio con 4 camas individuales, muro decorativo en piedra, piso terracota con telar cusqueño, mesita bistró y baño privado.',
    imageUrl: GENERATED_IMAGES.cuadruplePiedra,
    available: true,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'hab-matrimonial-adicional-01',
    name: 'Habitación Matrimonial + Adicional 01 · Nichos',
    category: 'Suites y Estadías',
    price: 170,
    currency: 'PEN',
    unitLabel: 'por noche · Unidad 1 de 2',
    description:
      'Primera de nuestras dos habitaciones Matrimonial + Cama Adicional. Incluye cama matrimonial y cama de plaza y media, nichos con artesanía cusqueña, TV pantalla plana, piso de madera y desayuno incluido.',
    imageUrl: GENERATED_IMAGES.matrimonialAdicional01,
    available: true,
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'hab-matrimonial-adicional-02',
    name: 'Habitación Matrimonial + Adicional 02 · Macramé',
    category: 'Suites y Estadías',
    price: 170,
    currency: 'PEN',
    unitLabel: 'por noche · Unidad 2 de 2',
    description:
      'Segunda de nuestras dos habitaciones Matrimonial + Cama Adicional. Luminoso ambiente con tapiz artesanal en macramé, textiles andinos ocres, piso terracota, baño privado y mate de coca.',
    imageUrl: GENERATED_IMAGES.matrimonialAdicional02,
    available: true,
    featured: true,
    sortOrder: 4,
  },
  {
    id: 'hab-matrimonial-estandar',
    name: 'Habitación Matrimonial Estándar (o Simple)',
    category: 'Suites y Estadías',
    price: 140,
    currency: 'PEN',
    unitLabel: 'por noche · 01 unidad',
    description:
      'Acogedora habitación privada con vista a los tejados del Cusco (1 unidad disponible). Equipada con cama matrimonial, mesita bistró junto al balcón colonial, TV pantalla plana, baño privado, toritos de Pucará decorativos y desayuno tradicional.',
    imageUrl: GENERATED_IMAGES.matrimonialEstandar01,
    available: true,
    featured: false,
    sortOrder: 5,
  },
  {
    id: 'hab-matrimonial-queen',
    name: 'Habitación Matrimonial Queen',
    category: 'Suites y Estadías',
    price: 160,
    currency: 'PEN',
    unitLabel: 'por noche · 01 unidad',
    description:
      'Nuestra exclusiva Habitación Matrimonial Queen (1 unidad disponible). Destaca por sus techos altos con vigas blancas, pisos entablados de madera, textiles andinos, iluminación cálida de noche, TV pantalla plana y baño privado.',
    imageUrl: GENERATED_IMAGES.matrimonialQueen,
    available: true,
    featured: true,
    sortOrder: 6,
  },
  {
    id: 'hab-familiar',
    name: 'Habitación Familiar · Dos Cuartos Conectados',
    category: 'Suites y Estadías',
    price: 240,
    currency: 'PEN',
    unitLabel: 'por noche · 01 unidad (2 cuartos)',
    description:
      'Nuestra exclusiva Habitación Familiar de dos cuartos independientes (1 unidad disponible). El cuarto principal ofrece cama matrimonial más cama adicional, y el segundo cuarto cuenta con dos camas adicionales y cortina de pompones andinos con vista al patio interno.',
    imageUrl: GENERATED_IMAGES.familiarCuarto01,
    available: true,
    featured: true,
    sortOrder: 7,
  },
  {
    id: 'expedicion-machu-picchu',
    name: 'Ciudadela de Machu Picchu (Referencia)',
    category: 'Experiencias Cusco',
    price: 0,
    currency: 'PEN',
    unitLabel: 'Solo referencia informativa',
    description:
      'Referencia turística: programa de día completo hacia la ciudadela inca con ruta por el valle en tren panorámico, bus de subida a la llaqta y recorrido guiado por los circuitos oficiales.',
    imageUrl: GENERATED_IMAGES.machuPicchu,
    available: false,
    featured: true,
    sortOrder: 8,
  },
  {
    id: 'circuito-sacsayhuaman-cusco',
    name: 'Circuito Sacsayhuamán y Miradores (Referencia)',
    category: 'Experiencias Cusco',
    price: 0,
    currency: 'PEN',
    unitLabel: 'Solo referencia informativa',
    description:
      'Referencia turística: recorrido de medio día por el complejo megalítico de Sacsayhuamán, Qenqo, Puka Pukara, Tambomachay y miradores panorámicos de la ciudad.',
    imageUrl: GENERATED_IMAGES.sacsayhuaman,
    available: false,
    featured: false,
    sortOrder: 9,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-cuadruple-01',
    title: 'Habitación Cuádruple 01 · Ventanal Colonial',
    space: 'Habitaciones Reales (1 de 2)',
    caption:
      'Cuatro camas individuales con caminos textiles andinos, pisos entablados de madera natural y luminoso balcón tradicional cusqueño.',
    imageUrl: GENERATED_IMAGES.cuadrupleMadera,
    sortOrder: 1,
  },
  {
    id: 'gal-cuadruple-02',
    title: 'Habitación Cuádruple 02 · Salón Piedra',
    space: 'Habitaciones Reales (2 de 2)',
    caption:
      'Amplia habitación cuádruple con muro texturizado en piedra, piso terracota con alfombra tejida a mano y área de mesa bistró.',
    imageUrl: GENERATED_IMAGES.cuadruplePiedra,
    sortOrder: 2,
  },
  {
    id: 'gal-matrimonial-adic-01',
    title: 'Habitación Matrimonial + Adicional 01',
    space: 'Habitaciones Reales (1 de 2)',
    caption:
      'Cama matrimonial y cama adicional con detalles decorativos cusqueños, televisor Smart y cálidos pisos de madera.',
    imageUrl: GENERATED_IMAGES.matrimonialAdicional01,
    sortOrder: 3,
  },
  {
    id: 'gal-matrimonial-adic-02',
    title: 'Habitación Matrimonial + Adicional 02',
    space: 'Habitaciones Reales (2 de 2)',
    caption:
      'Ambiente sereno con cama matrimonial, cama adicional, tapiz de macramé y textiles andinos en tonos tierra.',
    imageUrl: GENERATED_IMAGES.matrimonialAdicional02,
    sortOrder: 4,
  },
  {
    id: 'gal-familiar-cuarto-01',
    title: 'Habitación Familiar · Cuarto Principal',
    space: 'Habitación Familiar (Cuarto 1 de 2)',
    caption:
      'Primer ambiente de la habitación familiar con cama matrimonial, cama de plaza y media, detalles artesanales cusqueños y pisos de madera.',
    imageUrl: GENERATED_IMAGES.familiarCuarto01,
    sortOrder: 5,
  },
  {
    id: 'gal-familiar-cuarto-02',
    title: 'Habitación Familiar · Segundo Cuarto',
    space: 'Habitación Familiar (Cuarto 2 de 2)',
    caption:
      'Segundo ambiente conectado de la habitación familiar con dos camas adicionales, cortina de pompones andinos y vista luminosa al patio.',
    imageUrl: GENERATED_IMAGES.familiarCuarto02,
    sortOrder: 6,
  },
  {
    id: 'gal-matrimonial-estandar-01',
    title: 'Habitación Matrimonial Estándar · Balcón',
    space: 'Habitación Única (Vista 1)',
    caption:
      'Luminosa habitación matrimonial o simple con balcón hacia los tejados coloniales, mesa auxiliar bistró y textiles andinos en rojo carmesí.',
    imageUrl: GENERATED_IMAGES.matrimonialEstandar01,
    sortOrder: 7,
  },
  {
    id: 'gal-matrimonial-estandar-02',
    title: 'Habitación Matrimonial Estándar · Interior',
    space: 'Habitación Única (Vista 2)',
    caption:
      'Vista interior con detalles de toritos de Pucará, televisor Smart, piso de madera natural y acceso directo al balcón tradicional.',
    imageUrl: GENERATED_IMAGES.matrimonialEstandar02,
    sortOrder: 8,
  },
  {
    id: 'gal-patio-colonial',
    title: 'Patio Interior y Escalera de Madera',
    space: 'Ambientes del Hotel',
    caption:
      'Patio central de pisos terracota con mesitas bistró, barandas de hierro, detalles artesanales en relieve floral y acceso al segundo nivel.',
    imageUrl: GENERATED_IMAGES.patioReal01,
    sortOrder: 9,
  },
  {
    id: 'gal-suite-queen',
    title: 'Habitación Matrimonial Queen',
    space: 'Habitación Única (Queen)',
    caption:
      'Habitación con cama Queen, techos con vigas a la vista, pisos de madera natural, luminarias cálidas, espejo artesanal y televisor Smart.',
    imageUrl: GENERATED_IMAGES.matrimonialQueen,
    sortOrder: 10,
  },
  {
    id: 'gal-patio-tejas',
    title: 'Galería Alta y Techos de Teja Cusqueña',
    space: 'Ambientes del Hotel',
    caption:
      'Vista panorámica de nuestros niveles conectados por gradas terracota, macetas floridas, ventanas turquesa y tradicionales techos de teja colonial.',
    imageUrl: GENERATED_IMAGES.patioReal02,
    sortOrder: 12,
  },
  {
    id: 'gal-fachada-principal',
    title: 'Fachada Colonial y Acceso Principal',
    space: 'Exterior del Hotel',
    caption:
      'Frente blanco tradicional sobre calle empedrada con balcones en fierro forjado, geranios colgantes y maceteros con la Chakana andina.',
    imageUrl: GENERATED_IMAGES.fachadaReal,
    sortOrder: 13,
  },
  {
    id: 'gal-salon-desayunos',
    title: 'Salón de Desayunos y Cortina Andina',
    space: 'Gastronomía y Descanso',
    caption:
      'Acogedor comedor con muro blanco de piedra texturizada, cortina tejida de pompones andinos y mesitas listas para el desayuno cusqueño.',
    imageUrl: GENERATED_IMAGES.desayunadorReal,
    sortOrder: 14,
  },
  {
    id: 'gal-arco-piedra',
    title: 'Arco de Piedra Colonial y Patio de Ingreso',
    space: 'Arquitectura Cusqueña',
    caption:
      'Histórico arco de piedra labrada decorado con borlas andinas, gradería de piedra iluminada y jardín vertical hacia el patio central.',
    imageUrl: GENERATED_IMAGES.arcoPiedraReal,
    sortOrder: 15,
  },
  {
    id: 'gal-zaguan-entrada',
    title: 'Zaguán de Bienvenida y Jardín Vertical',
    space: 'Ingreso y Recepción',
    caption:
      'Luminoso corredor de recepción con muro blanco de macetas colgantes en fierro forjado, vasijas artesanales y gradas de acceso.',
    imageUrl: GENERATED_IMAGES.zaguanEntradaReal,
    sortOrder: 16,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-valeria-mendoza',
    guestName: 'Valeria Mendoza',
    originRole: 'Directora Creativa · Lima',
    stayContext: 'Habitación Matrimonial Queen · 4 noches',
    rating: 5,
    quote:
      'La atención personalizada desde antes de aterrizar en Cusco marcó la diferencia. La habitación conserva la calidez de una casona noble sin renunciar al silencio ni al confort térmico de primer nivel.',
    published: true,
  },
  {
    id: 'test-laurent-lyon',
    guestName: 'Sebastián y Claire Laurent',
    originRole: 'Viajeros · Lyon, Francia',
    stayContext: 'Habitación Familiar + Expedición Machu Picchu',
    rating: 5,
    quote:
      'Gestionaron nuestras entradas y traslados por WhatsApp en minutos. Despertar frente al patio de piedra iluminado y disfrutar el café de altura antes de salir hacia el valle fue inolvidable.',
    published: true,
  },
  {
    id: 'test-rodrigo-paredes',
    guestName: 'Rodrigo Paredes',
    originRole: 'Consultor Gastronómico · Arequipa',
    stayContext: 'Habitación Matrimonial Estándar',
    rating: 5,
    quote:
      'Ubicación inmejorable a pasos de la Plaza de Armas. Atención cálida en recepción desde nuestra llegada hasta el vuelo de retorno.',
    published: true,
  },
];
