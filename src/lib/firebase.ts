import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  linkWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_GALLERY,
  DEFAULT_HERO_SLIDES,
  DEFAULT_PRODUCTS,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultData';
import type {
  BusinessSettings,
  GalleryItem,
  HeroSlide,
  Product,
  Reservation,
  ReservationStatus,
  Testimonial,
} from '../types/hotel';
import { VALIDATION_LIMITS } from '../types/hotel';

export const ADMIN_EMAIL = 'casaherrerahoteles@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogleAdmin() {
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithPasswordAdmin(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function sendAdminPasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function setOrUpdateAdminPassword(newPassword: string) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Debes iniciar sesión con tu cuenta autorizada primero.');
  }
  const hasPasswordProvider = user.providerData.some(
    (p) => p.providerId === 'password'
  );
  if (hasPasswordProvider) {
    await updatePassword(user, newPassword);
  } else {
    const credential = EmailAuthProvider.credential(user.email, newPassword);
    await linkWithCredential(user, credential);
  }
}

export async function signOutAdmin() {
  return signOut(auth);
}

export async function checkIsAdminUser(uid: string | undefined, email: string | null | undefined, emailVerified: boolean | undefined): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

export interface PublicSiteContent {
  products: Product[];
  heroSlides: HeroSlide[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  settings: BusinessSettings;
  hasFirestoreData: boolean;
}

export async function loadPublicSiteContent(): Promise<PublicSiteContent> {
  try {
    const [productsSnap, slidesSnap, gallerySnap, testimonialsSnap, settingsSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'heroSlides'), orderBy('sortOrder', 'asc'), limit(10))),
        getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(30))),
        getDocs(
          query(
            collection(db, 'testimonials'),
            where('published', '==', true),
            limit(30)
          )
        ),
        getDoc(doc(db, 'settings', 'business')),
      ]);

    const products = productsSnap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Product, 'id'>),
      }))
      .filter((p) => (p.category as string) !== 'Tienda Artesanal');
    const heroSlides = slidesSnap.docs.map((d) => {
      const data = d.data() as Omit<HeroSlide, 'id'>;
      const defaultMatch = DEFAULT_HERO_SLIDES.find((s) => s.id === d.id);
      return {
        id: d.id,
        ...data,
        videoUrl:
          data.videoUrl !== undefined ? data.videoUrl : defaultMatch?.videoUrl,
      };
    });
    const gallery = gallerySnap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GalleryItem, 'id'>),
      }))
      .filter((g) => g.id !== 'gal-salon-cafe');
    const testimonials = testimonialsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Testimonial, 'id'>),
    }));

    const hasFirestoreData =
      products.length > 0 ||
      heroSlides.length > 0 ||
      gallery.length > 0 ||
      settingsSnap.exists();

    return {
      products: products.length > 0 ? products : DEFAULT_PRODUCTS,
      heroSlides: heroSlides.length > 0 ? heroSlides : DEFAULT_HERO_SLIDES,
      gallery: gallery.length > 0 ? gallery : DEFAULT_GALLERY,
      testimonials: testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS,
      settings: settingsSnap.exists()
        ? (settingsSnap.data() as BusinessSettings)
        : DEFAULT_BUSINESS_SETTINGS,
      hasFirestoreData,
    };
  } catch (error) {
    console.warn('No se pudo leer Firestore público, usando contenido base:', error);
    return {
      products: DEFAULT_PRODUCTS,
      heroSlides: DEFAULT_HERO_SLIDES,
      gallery: DEFAULT_GALLERY,
      testimonials: DEFAULT_TESTIMONIALS,
      settings: DEFAULT_BUSINESS_SETTINGS,
      hasFirestoreData: false,
    };
  }
}

export async function createPublicReservation(
  payload: Omit<Reservation, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const id = `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = 'reservations';
  const docData = {
    guestName: clampString(payload.guestName, VALIDATION_LIMITS.reservationNameMax),
    guestPhone: clampString(payload.guestPhone, VALIDATION_LIMITS.phoneMax),
    checkIn: clampString(payload.checkIn, 30),
    checkOut: clampString(payload.checkOut, 30),
    guests: Math.min(30, Math.max(1, Math.round(Number(payload.guests) || 1))),
    requestType: payload.requestType,
    summary: clampString(payload.summary, VALIDATION_LIMITS.summaryMax),
    status: 'Pendiente' as ReservationStatus,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, path, id), docData);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function loadAdminAllTestimonials(): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Testimonial, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadAdminReservations(): Promise<Reservation[]> {
  const path = 'reservations';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(60))
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Reservation, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProduct(product: Product): Promise<void> {
  const id = sanitizeId(product.id || product.name);
  const path = `products/${id}`;
  const docData = {
    name: clampString(product.name, VALIDATION_LIMITS.nameMax),
    category: product.category,
    price: Math.min(100000, Math.max(0, Number(product.price) || 0)),
    currency: product.currency,
    unitLabel: clampString(product.unitLabel, VALIDATION_LIMITS.unitMax),
    description: clampString(product.description, VALIDATION_LIMITS.descMax),
    imageUrl: clampString(product.imageUrl, VALIDATION_LIMITS.urlMax),
    available: Boolean(product.available),
    featured: Boolean(product.featured),
    sortOrder: Math.min(1000, Math.max(0, Math.round(Number(product.sortOrder) || 0))),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'products', id), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeProduct(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveHeroSlide(slide: HeroSlide): Promise<void> {
  const id = sanitizeId(slide.id || slide.title);
  const path = `heroSlides/${id}`;
  const docData = {
    title: clampString(slide.title, VALIDATION_LIMITS.titleMax),
    subtitle: clampString(slide.subtitle, VALIDATION_LIMITS.subtitleMax),
    locationLabel: clampString(slide.locationLabel, VALIDATION_LIMITS.locationMax),
    imageUrl: clampString(slide.imageUrl, VALIDATION_LIMITS.urlMax),
    videoUrl: clampString(slide.videoUrl || '', VALIDATION_LIMITS.urlMax),
    sortOrder: Math.min(100, Math.max(0, Math.round(Number(slide.sortOrder) || 1))),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'heroSlides', id), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<void> {
  const id = sanitizeId(item.id || item.title);
  const path = `gallery/${id}`;
  const docData = {
    title: clampString(item.title, VALIDATION_LIMITS.titleMax),
    space: clampString(item.space, VALIDATION_LIMITS.spaceMax),
    caption: clampString(item.caption, VALIDATION_LIMITS.captionMax),
    imageUrl: clampString(item.imageUrl, VALIDATION_LIMITS.urlMax),
    sortOrder: Math.min(100, Math.max(0, Math.round(Number(item.sortOrder) || 1))),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'gallery', id), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrUpdateTestimonial(
  item: Testimonial,
  isNew: boolean
): Promise<void> {
  const id = sanitizeId(item.id || item.guestName);
  const path = `testimonials/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'testimonials', id), {
        guestName: clampString(item.guestName, VALIDATION_LIMITS.guestNameMax),
        originRole: clampString(item.originRole, VALIDATION_LIMITS.originRoleMax),
        stayContext: clampString(item.stayContext, VALIDATION_LIMITS.stayContextMax),
        rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
        quote: clampString(item.quote, VALIDATION_LIMITS.quoteMax),
        published: Boolean(item.published),
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'testimonials', id), {
        guestName: clampString(item.guestName, VALIDATION_LIMITS.guestNameMax),
        originRole: clampString(item.originRole, VALIDATION_LIMITS.originRoleMax),
        stayContext: clampString(item.stayContext, VALIDATION_LIMITS.stayContextMax),
        rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
        quote: clampString(item.quote, VALIDATION_LIMITS.quoteMax),
        published: Boolean(item.published),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function removeTestimonial(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Promise<void> {
  const path = `reservations/${id}`;
  try {
    await updateDoc(doc(db, 'reservations', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeReservation(id: string): Promise<void> {
  const path = `reservations/${id}`;
  try {
    await deleteDoc(doc(db, 'reservations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBusinessSettings(settings: BusinessSettings): Promise<void> {
  const path = 'settings/business';
  const cleanPhone = settings.whatsappNumber.replace(/\D/g, '').slice(0, 20);
  if (!VALIDATION_LIMITS.whatsappRegex.test(cleanPhone)) {
    throw new Error('El número de WhatsApp debe tener entre 8 y 20 dígitos (incluyendo código de país, ej. 51941958161).');
  }
  const docData = {
    hotelName: clampString(settings.hotelName, 100),
    whatsappNumber: cleanPhone,
    phoneDisplay: clampString(settings.phoneDisplay, VALIDATION_LIMITS.phoneMax),
    contactEmail: clampString(settings.contactEmail, 120),
    address: clampString(settings.address, 200),
    latitude: Math.min(90, Math.max(-90, Number(settings.latitude) || -13.52218)),
    longitude: Math.min(180, Math.max(-180, Number(settings.longitude) || -71.97352)),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'settings', 'business'), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedInitialCatalogToFirestore(): Promise<void> {
  const batch = writeBatch(db);
  for (const product of DEFAULT_PRODUCTS) {
    const { id, ...rest } = product;
    batch.set(doc(db, 'products', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const slide of DEFAULT_HERO_SLIDES) {
    const { id, ...rest } = slide;
    batch.set(doc(db, 'heroSlides', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const item of DEFAULT_GALLERY) {
    const { id, ...rest } = item;
    batch.set(doc(db, 'gallery', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const t of DEFAULT_TESTIMONIALS) {
    const { id, ...rest } = t;
    batch.set(doc(db, 'testimonials', id), { ...rest, createdAt: serverTimestamp() });
  }
  batch.set(doc(db, 'settings', 'business'), {
    ...DEFAULT_BUSINESS_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
