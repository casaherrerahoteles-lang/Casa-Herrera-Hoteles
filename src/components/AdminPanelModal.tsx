import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CalendarCheck,
  Database,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  LogIn,
  LogOut,
  Package,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GENERATED_IMAGES, HERO_VIDEOS } from '../data/defaultData';
import {
  ADMIN_EMAIL,
  auth,
  checkIsAdminUser,
  loadAdminReservations,
  removeGalleryItem,
  removeProduct,
  removeReservation,
  saveBusinessSettings,
  saveGalleryItem,
  saveHeroSlide,
  saveProduct,
  seedInitialCatalogToFirestore,
  sendAdminPasswordReset,
  setOrUpdateAdminPassword,
  signInWithGoogleAdmin,
  signInWithPasswordAdmin,
  signOutAdmin,
  updateReservationStatus,
} from '../lib/firebase';
import { formatCurrency } from '../lib/whatsapp';
import type {
  BusinessSettings,
  CurrencyCode,
  GalleryItem,
  HeroSlide,
  Product,
  ProductCategory,
  Reservation,
  ReservationStatus,
} from '../types/hotel';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  heroSlides: HeroSlide[];
  gallery: GalleryItem[];
  settings: BusinessSettings;
  hasFirestoreData: boolean;
  onRefreshPublicData: () => Promise<void>;
}

type AdminTab =
  | 'productos'
  | 'portada'
  | 'galeria'
  | 'reservas'
  | 'configuracion';

const PRESET_IMAGE_OPTIONS = [
  { label: 'Hab. Cuádruple 01 (Ventanal)', url: GENERATED_IMAGES.cuadrupleMadera },
  { label: 'Hab. Cuádruple 02 (Piedra)', url: GENERATED_IMAGES.cuadruplePiedra },
  { label: 'Matrimonial + Adic. 01 (Nichos)', url: GENERATED_IMAGES.matrimonialAdicional01 },
  { label: 'Matrimonial + Adic. 02 (Macramé)', url: GENERATED_IMAGES.matrimonialAdicional02 },
  { label: 'Hab. Familiar (Cuarto 1)', url: GENERATED_IMAGES.familiarCuarto01 },
  { label: 'Hab. Familiar (Cuarto 2)', url: GENERATED_IMAGES.familiarCuarto02 },
  { label: 'Matrimonial Estándar (Balcón)', url: GENERATED_IMAGES.matrimonialEstandar01 },
  { label: 'Matrimonial Estándar (Interior)', url: GENERATED_IMAGES.matrimonialEstandar02 },
  { label: 'Hab. Matrimonial Queen', url: GENERATED_IMAGES.matrimonialQueen },
  { label: 'Patio Interior (Escalera)', url: GENERATED_IMAGES.patioReal01 },
  { label: 'Patio y Techos de Teja', url: GENERATED_IMAGES.patioReal02 },
  { label: 'Fachada Principal', url: GENERATED_IMAGES.fachadaReal },
  { label: 'Salón de Desayunos', url: GENERATED_IMAGES.desayunadorReal },
  { label: 'Arco de Piedra Colonial', url: GENERATED_IMAGES.arcoPiedraReal },
  { label: 'Zaguán y Jardín Vertical', url: GENERATED_IMAGES.zaguanEntradaReal },
  { label: 'Suite Imperial (Referencia)', url: GENERATED_IMAGES.imperialSuite },
  { label: 'Patio Colonial (Referencia)', url: GENERATED_IMAGES.courtyard },
  { label: 'Machu Picchu', url: GENERATED_IMAGES.machuPicchu },
  { label: 'Plaza de Armas Cusco', url: GENERATED_IMAGES.plazaArmas },
  { label: 'Sacsayhuamán', url: GENERATED_IMAGES.sacsayhuaman },
];

export function AdminPanelModal({
  isOpen,
  onClose,
  products,
  heroSlides,
  gallery,
  settings,
  hasFirestoreData,
  onRefreshPublicData,
}: AdminPanelModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('productos');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [busy, setBusy] = useState(false);

  // Private password login & password setup states
  const [loginEmail, setLoginEmail] = useState(ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authFeedback, setAuthFeedback] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Admin-specific datasets
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // Form states: Product
  const [editingProduct, setEditingProduct] = useState<Product>({
    id: '',
    name: '',
    category: 'Suites y Estadías',
    price: 350,
    currency: 'PEN',
    unitLabel: 'por noche',
    description: '',
    imageUrl: GENERATED_IMAGES.imperialSuite,
    available: true,
    featured: true,
    sortOrder: products.length + 1,
  });

  // Form states: Slide
  const [editingSlide, setEditingSlide] = useState<HeroSlide>(
    heroSlides[0] || {
      id: 'slide-1',
      title: '',
      subtitle: '',
      locationLabel: '',
      imageUrl: GENERATED_IMAGES.machuPicchu,
      videoUrl: HERO_VIDEOS.machuPicchu,
      sortOrder: 1,
    }
  );

  // Form states: Gallery
  const [editingGallery, setEditingGallery] = useState<GalleryItem>({
    id: '',
    title: '',
    space: '',
    caption: '',
    imageUrl: GENERATED_IMAGES.patioReal01,
    sortOrder: gallery.length + 1,
  });

  // Form states: Settings
  const [settingsForm, setSettingsForm] = useState<BusinessSettings>(settings);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminOk = await checkIsAdminUser(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified
        );
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadAdminPrivateCollections = async () => {
    try {
      const resList = await loadAdminReservations();
      setReservations(resList);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isOpen && authReady && isAdmin) {
      void loadAdminPrivateCollections();
    }
  }, [isOpen, authReady, isAdmin]);

  if (!isOpen) return null;

  const notify = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 4000);
  };

  const notifyError = (err: unknown) => {
    setStatusMessage('');
    const raw = err instanceof Error ? err.message : String(err);
    setErrorMessage(
      raw.startsWith('{')
        ? 'Permisos insuficientes o datos inválidos al guardar en Firestore.'
        : raw
    );
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setAuthFeedback('');
    setBusy(true);
    try {
      await signInWithPasswordAdmin(loginEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMessage(
          'Contraseña incorrecta o aún no has creado una contraseña para este correo.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMessage(
          'El ingreso con contraseña requiere activar Correo/Contraseña en Firebase Auth. Puedes ingresar ahora con tu cuenta Google autorizada.'
        );
      } else {
        notifyError(err);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendPasswordReset = async () => {
    setErrorMessage('');
    setAuthFeedback('');
    setBusy(true);
    try {
      await sendAdminPasswordReset(loginEmail);
      setAuthFeedback(
        `Enviamos un enlace a ${loginEmail} para crear o restablecer tu contraseña.`
      );
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (newPassword.length < 6) {
      setErrorMessage('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }
    setBusy(true);
    try {
      await setOrUpdateAdminPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      notify('Contraseña de acceso guardada correctamente.');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        setErrorMessage(
          'Por seguridad, cierra sesión, vuelve a ingresar y guarda la nueva contraseña.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMessage(
          'Activa el proveedor Correo/Contraseña en Firebase Authentication para guardar contraseña.'
        );
      } else {
        notifyError(err);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async () => {
    setErrorMessage('');
    setAuthFeedback('');
    try {
      await signInWithGoogleAdmin();
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSeedInitial = async () => {
    setBusy(true);
    try {
      await seedInitialCatalogToFirestore();
      await onRefreshPublicData();
      await loadAdminPrivateCollections();
      notify('Catálogo inicial, galería, portada y configuración publicados en la nube.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveProduct(editingProduct);
      await onRefreshPublicData();
      setEditingProduct({
        id: '',
        name: '',
        category: 'Suites y Estadías',
        price: 350,
        currency: 'PEN',
        unitLabel: 'por noche',
        description: '',
        imageUrl: GENERATED_IMAGES.imperialSuite,
        available: true,
        featured: true,
        sortOrder: products.length + 1,
      });
      notify('Producto guardado correctamente.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusy(true);
    try {
      await removeProduct(id);
      await onRefreshPublicData();
      notify('Producto eliminado del catálogo.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveHeroSlide(editingSlide);
      await onRefreshPublicData();
      notify('Imagen de portada actualizada.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveGalleryItem(editingGallery);
      await onRefreshPublicData();
      setEditingGallery({
        id: '',
        title: '',
        space: '',
        caption: '',
        imageUrl: GENERATED_IMAGES.patioReal01,
        sortOrder: gallery.length + 1,
      });
      notify('Foto de galería guardada.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    setBusy(true);
    try {
      await removeGalleryItem(id);
      await onRefreshPublicData();
      notify('Foto eliminada de la galería.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleReservationStatusChange = async (
    id: string,
    status: ReservationStatus
  ) => {
    setBusy(true);
    try {
      await updateReservationStatus(id, status);
      await loadAdminPrivateCollections();
      notify(`Estado actualizado a ${status}.`);
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReservation = async (id: string) => {
    setBusy(true);
    try {
      await removeReservation(id);
      await loadAdminPrivateCollections();
      notify('Registro eliminado.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveBusinessSettings(settingsForm);
      await onRefreshPublicData();
      notify('Configuración de WhatsApp, dirección y mapa guardada.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Package }[] = [
    { id: 'productos', label: 'Catálogo', icon: Package },
    { id: 'portada', label: 'Portada Cusco', icon: SlidersHorizontal },
    { id: 'galeria', label: 'Galería', icon: ImageIcon },
    { id: 'reservas', label: 'Reservas y Pedidos', icon: CalendarCheck },
    { id: 'configuracion', label: 'WhatsApp y Mapa', icon: Settings },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panel de Administración"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#FAF8F4] border border-[#E5DEC9] rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Admin Header */}
        <div className="px-5 py-4 bg-[#0E3B22] text-[#FAF8F4] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#C89D3C] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold truncate">
                Gestión Privada · Casa Herrera Hoteles
              </h2>
              <p className="text-xs text-[#E5DEC9]/80 truncate">
                Modifica habitaciones, portada del Cusco, galería, reservas y contraseña
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de administración"
              className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate or Admin Workspace */}
        {!authReady ? (
          <div className="p-12 text-center text-sm text-[#4A4F48]">
            Verificando sesión administrativa...
          </div>
        ) : !user ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto w-full">
            <div className="text-center mb-6">
              <KeyRound className="w-11 h-11 text-[#0E3B22] mx-auto mb-3" />
              <h3 className="font-display text-2xl font-semibold text-[#0E3B22] mb-1.5">
                Acceso Privado a Modificaciones
              </h3>
              <p className="text-xs sm:text-sm text-[#4A4F48] leading-relaxed">
                Ingresa tu contraseña de propietario para editar el sitio web.
              </p>
            </div>

            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#3B4039] mb-1">
                  Correo autorizado
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3B4039] mb-1">
                  Contraseña *
                </label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B22]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword
                        ? 'Ocultar contraseña'
                        : 'Mostrar contraseña'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7068] hover:text-[#0E3B22]"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E3B22] text-[#FAF8F4] text-sm font-semibold hover:bg-[#092716] transition-colors disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4 text-[#C89D3C]" />
                <span>Ingresar con Contraseña</span>
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-[#E5DEC9] space-y-2.5 text-center">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSendPasswordReset()}
                className="text-xs font-medium text-[#0E3B22] hover:text-[#B81D24] underline transition-colors"
              >
                Crear o restablecer mi contraseña por correo
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleLogin}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-[#E5DEC9] text-[#181A17] text-xs font-medium hover:bg-[#F2ECE0] transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0E3B22]" />
                <span>Ingresar con Google ({ADMIN_EMAIL})</span>
              </button>
            </div>

            {authFeedback && (
              <p className="text-xs text-[#0E3B22] bg-emerald-50 border border-emerald-200 rounded-lg p-3 mt-4 text-center">
                {authFeedback}
              </p>
            )}
            {errorMessage && (
              <p className="text-xs text-[#B81D24] bg-red-50 border border-red-200 rounded-lg p-3 mt-4 text-center">
                {errorMessage}
              </p>
            )}
          </div>
        ) : !isAdmin ? (
          <div className="p-10 text-center max-w-md mx-auto">
            <h3 className="font-display text-xl font-semibold text-[#B81D24] mb-2">
              Cuenta sin permisos de administración
            </h3>
            <p className="text-sm text-[#4A4F48] mb-5">
              Iniciaste sesión como{' '}
              <span className="font-semibold">{user.email}</span>. Para
              administrar el sitio debes ingresar con{' '}
              <span className="font-semibold">{ADMIN_EMAIL}</span>.
            </p>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="px-5 py-2.5 bg-[#0E3B22] text-white text-sm font-medium rounded-lg"
            >
              Cambiar de cuenta
            </button>
          </div>
        ) : (
          <>
            {/* Admin Tab Bar */}
            <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#0E3B22] text-[#FAF8F4]'
                          : 'text-[#3B4039] hover:bg-[#F2ECE0]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {!hasFirestoreData && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSeedInitial}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B81D24] text-white text-xs font-semibold hover:bg-[#99161C] transition-colors whitespace-nowrap"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Publicar datos base en la nube</span>
                </button>
              )}
            </div>

            {/* Feedback Banner */}
            {(statusMessage || errorMessage) && (
              <div
                className={`px-6 py-2.5 text-xs sm:text-sm font-medium border-b ${
                  errorMessage
                    ? 'bg-red-50 text-[#B81D24] border-red-200'
                    : 'bg-emerald-50 text-[#0E3B22] border-emerald-200'
                }`}
              >
                {errorMessage || statusMessage}
              </div>
            )}

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* TAB 1: PRODUCTOS */}
              {activeTab === 'productos' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSaveProduct}
                    className="lg:col-span-5 bg-white border border-[#E5DEC9] rounded-xl p-5 space-y-3 h-fit"
                  >
                    <h3 className="font-display text-lg font-semibold text-[#0E3B22]">
                      {editingProduct.id ? 'Editar Producto' : 'Nuevo Producto'}
                    </h3>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Nombre *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        placeholder="Ej. Habitación Matrimonial Queen"
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Categoría
                        </label>
                        <select
                          value={editingProduct.category}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              category: e.target.value as ProductCategory,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        >
                          <option value="Suites y Estadías">Suites y Estadías</option>
                          <option value="Experiencias Cusco">Experiencias Cusco</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Unidad
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={40}
                          value={editingProduct.unitLabel}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              unitLabel: e.target.value,
                            })
                          }
                          placeholder="por noche / por persona"
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Precio
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          required
                          value={editingProduct.price}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              price: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-sm tabular-nums border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Moneda
                        </label>
                        <select
                          value={editingProduct.currency}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              currency: e.target.value as CurrencyCode,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        >
                          <option value="PEN">PEN (S/)</option>
                          <option value="USD">USD (US$)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Orden
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editingProduct.sortOrder}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              sortOrder: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-sm tabular-nums border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Imagen (elige una o pega URL)
                      </label>
                      <select
                        value={
                          PRESET_IMAGE_OPTIONS.some(
                            (o) => o.url === editingProduct.imageUrl
                          )
                            ? editingProduct.imageUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingProduct({
                              ...editingProduct,
                              imageUrl: e.target.value,
                            });
                          }
                        }}
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg mb-2"
                      >
                        <option value="">Personalizada (URL abajo)</option>
                        {PRESET_IMAGE_OPTIONS.map((opt) => (
                          <option key={opt.url} value={opt.url}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        maxLength={500}
                        value={editingProduct.imageUrl}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            imageUrl: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#E5DEC9] rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Descripción *
                      </label>
                      <textarea
                        rows={3}
                        required
                        maxLength={600}
                        value={editingProduct.description}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editingProduct.available}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              available: e.target.checked,
                            })
                          }
                        />
                        <span>Disponible para pedido</span>
                      </label>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0E3B22] text-white text-sm font-medium rounded-lg hover:bg-[#092716] disabled:opacity-60"
                      >
                        <Save className="w-4 h-4" />
                        <span>Guardar</span>
                      </button>
                      {editingProduct.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              id: '',
                              name: '',
                              category: 'Suites y Estadías',
                              price: 350,
                              currency: 'PEN',
                              unitLabel: 'por noche',
                              description: '',
                              imageUrl: GENERATED_IMAGES.imperialSuite,
                              available: true,
                              featured: true,
                              sortOrder: products.length + 1,
                            })
                          }
                          className="px-3 py-2.5 border border-[#E5DEC9] rounded-lg text-sm"
                        >
                          Limpiar
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {products.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-[#E5DEC9] rounded-xl p-4 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-[#6B7068]">
                            {p.category} ·{' '}
                            {p.available ? 'Disponible' : 'Bajo reserva'}
                          </p>
                          <h4 className="font-display text-base font-semibold text-[#181A17] truncate">
                            {p.name}
                          </h4>
                          <p className="tabular-nums text-sm font-semibold text-[#0E3B22]">
                            {formatCurrency(p.price, p.currency)} ({p.unitLabel})
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            className="px-3 py-1.5 text-xs font-medium border border-[#E5DEC9] rounded-lg hover:bg-[#F2ECE0]"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id)}
                            aria-label={`Eliminar ${p.name}`}
                            className="p-2 text-[#B81D24] hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: PORTADA CUSCO (3 IMAGENES) */}
              {activeTab === 'portada' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 space-y-3">
                    <p className="text-xs text-[#4A4F48] mb-2">
                      Selecciona uno de los 3 atractivos del carrete de portada para editarlo:
                    </p>
                    {heroSlides.map((slide, i) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setEditingSlide(slide)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors ${
                          editingSlide.id === slide.id
                            ? 'bg-[#0E3B22] text-[#FAF8F4] border-[#0E3B22]'
                            : 'bg-white border-[#E5DEC9] hover:bg-[#F2ECE0]'
                        }`}
                      >
                        <p className="text-xs opacity-80">Slide 0{i + 1}</p>
                        <p className="font-display text-base font-semibold">
                          {slide.title}
                        </p>
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={handleSaveSlide}
                    className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-xl p-5 space-y-3"
                  >
                    <h3 className="font-display text-lg font-semibold text-[#0E3B22]">
                      Editar Atractivo de Portada
                    </h3>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Título del atractivo *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={editingSlide.title}
                        onChange={(e) =>
                          setEditingSlide({ ...editingSlide, title: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Etiqueta de ubicación *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={editingSlide.locationLabel}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            locationLabel: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Subtítulo descriptivo *
                      </label>
                      <textarea
                        rows={3}
                        required
                        maxLength={240}
                        value={editingSlide.subtitle}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            subtitle: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Imagen de respaldo / Poster URL *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={500}
                        value={editingSlide.imageUrl}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            imageUrl: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Video HD (.mp4) URL (opcional)
                      </label>
                      <select
                        value={editingSlide.videoUrl || ''}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            videoUrl: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#E5DEC9] rounded-lg bg-[#FAF8F4] mb-1.5"
                      >
                        <option value={HERO_VIDEOS.cuscoReel}>
                          Video Destacado · Cusco Reel Principal
                        </option>
                        <option value={HERO_VIDEOS.machuPicchu}>
                          Video HD · Machu Picchu (1080p)
                        </option>
                        <option value={HERO_VIDEOS.plazaArmas}>
                          Video HD · Plazoleta / Plaza del Cusco (1080p)
                        </option>
                        <option value={HERO_VIDEOS.sacsayhuaman}>
                          Video HD · Sacsayhuamán (1080p)
                        </option>
                        <option value="">Solo imagen fija</option>
                      </select>
                      <input
                        type="text"
                        maxLength={500}
                        value={editingSlide.videoUrl || ''}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            videoUrl: e.target.value,
                          })
                        }
                        placeholder="/assets/videos/... o URL de video MP4"
                        className="w-full px-3 py-2 text-xs border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E3B22] text-white text-sm font-medium rounded-lg hover:bg-[#092716]"
                    >
                      <Save className="w-4 h-4" />
                      <span>Guardar Portada</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 3: GALERÍA */}
              {activeTab === 'galeria' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSaveGallery}
                    className="lg:col-span-5 bg-white border border-[#E5DEC9] rounded-xl p-5 space-y-3 h-fit"
                  >
                    <h3 className="font-display text-lg font-semibold text-[#0E3B22]">
                      {editingGallery.id ? 'Editar Foto' : 'Agregar a Galería'}
                    </h3>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Título *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={editingGallery.title}
                        onChange={(e) =>
                          setEditingGallery({
                            ...editingGallery,
                            title: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Ambiente / Espacio *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={editingGallery.space}
                        onChange={(e) =>
                          setEditingGallery({
                            ...editingGallery,
                            space: e.target.value,
                          })
                        }
                        placeholder="Ej. Arquitectura y Jardín"
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Imagen URL *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={500}
                        value={editingGallery.imageUrl}
                        onChange={(e) =>
                          setEditingGallery({
                            ...editingGallery,
                            imageUrl: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Descripción *
                      </label>
                      <textarea
                        rows={3}
                        required
                        maxLength={280}
                        value={editingGallery.caption}
                        onChange={(e) =>
                          setEditingGallery({
                            ...editingGallery,
                            caption: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0E3B22] text-white text-sm font-medium rounded-lg"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Guardar Foto</span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {gallery.map((g) => (
                      <div
                        key={g.id}
                        className="bg-white border border-[#E5DEC9] rounded-xl p-4 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-[#6B7068]">{g.space}</p>
                          <h4 className="font-display text-base font-semibold truncate">
                            {g.title}
                          </h4>
                          <p className="text-xs text-[#4A4F48] truncate">
                            {g.caption}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingGallery(g)}
                            className="px-3 py-1.5 text-xs border border-[#E5DEC9] rounded-lg"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteGallery(g.id)}
                            className="p-2 text-[#B81D24] hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: RESERVAS Y PEDIDOS */}
              {activeTab === 'reservas' && (
                <div className="space-y-3">
                  {reservations.length === 0 ? (
                    <div className="bg-white border border-[#E5DEC9] rounded-xl p-10 text-center text-sm text-[#4A4F48]">
                      No hay solicitudes de reserva o pedidos registrados todavía.
                    </div>
                  ) : (
                    reservations.map((r) => (
                      <div
                        key={r.id}
                        className="bg-white border border-[#E5DEC9] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-[#B81D24]">
                            {r.requestType} · Check-in {r.checkIn} / Salida{' '}
                            {r.checkOut}
                          </p>
                          <h4 className="font-display text-lg font-semibold text-[#0E3B22]">
                            {r.guestName}{' '}
                            <span className="text-sm font-sans font-normal text-[#4A4F48]">
                              ({r.guestPhone})
                            </span>
                          </h4>
                          <p className="text-sm text-[#3B4039]">{r.summary}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={r.status}
                            onChange={(e) =>
                              void handleReservationStatusChange(
                                r.id,
                                e.target.value as ReservationStatus
                              )
                            }
                            className="px-3 py-2 text-xs font-medium border border-[#E5DEC9] rounded-lg bg-[#FAF8F4]"
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Confirmada">Confirmada</option>
                            <option value="Completada">Completada</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleDeleteReservation(r.id)}
                            aria-label="Eliminar reserva"
                            className="p-2 text-[#B81D24] hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 6: CONFIGURACIÓN WHATSAPP, MAPA Y CONTRASEÑA */}
              {activeTab === 'configuracion' && (
                <div className="space-y-6 max-w-2xl">
                  <form
                    onSubmit={handleSaveSettings}
                    className="bg-white border border-[#E5DEC9] rounded-xl p-6 space-y-4"
                  >
                    <h3 className="font-display text-xl font-semibold text-[#0E3B22]">
                      Datos de WhatsApp, Contacto y Ubicación Exacta
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Nombre del Hotel *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={settingsForm.hotelName}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              hotelName: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Número WhatsApp para pedidos (solo dígitos con código país) *
                        </label>
                        <input
                          type="text"
                          required
                          pattern="[0-9]{8,20}"
                          value={settingsForm.whatsappNumber}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              whatsappNumber: e.target.value.replace(/\D/g, ''),
                            })
                          }
                          placeholder="51941958161"
                          className="w-full px-3 py-2 text-sm tabular-nums border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Teléfono visible en la web *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={30}
                          value={settingsForm.phoneDisplay}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              phoneDisplay: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Correo de contacto *
                        </label>
                        <input
                          type="email"
                          required
                          maxLength={120}
                          value={settingsForm.contactEmail}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              contactEmail: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Dirección exacta en Cusco *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={settingsForm.address}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            address: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Latitud (Mapa) *
                        </label>
                        <input
                          type="number"
                          step="0.00001"
                          required
                          value={settingsForm.latitude}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              latitude: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-sm tabular-nums border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Longitud (Mapa) *
                        </label>
                        <input
                          type="number"
                          step="0.00001"
                          required
                          value={settingsForm.longitude}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              longitude: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 text-sm tabular-nums border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0E3B22] text-white text-sm font-medium rounded-lg hover:bg-[#092716]"
                    >
                      <Save className="w-4 h-4" />
                      <span>Guardar Configuración</span>
                    </button>
                  </form>

                  <form
                    onSubmit={handleUpdatePassword}
                    className="bg-white border border-[#E5DEC9] rounded-xl p-6 space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-5 h-5 text-[#0E3B22]" />
                      <h3 className="font-display text-lg font-semibold text-[#0E3B22]">
                        Contraseña de Acceso Privado
                      </h3>
                    </div>
                    <p className="text-xs text-[#4A4F48]">
                      Configura o actualiza la contraseña asociada a{' '}
                      <span className="font-medium text-[#181A17]">
                        {user?.email || ADMIN_EMAIL}
                      </span>{' '}
                      para ingresar directamente sin mostrar acceso público.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Nueva contraseña (mín. 6 caracteres)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Confirmar contraseña
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E5DEC9] rounded-lg"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B81D24] text-white text-sm font-medium rounded-lg hover:bg-[#99161C]"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Guardar Contraseña</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
