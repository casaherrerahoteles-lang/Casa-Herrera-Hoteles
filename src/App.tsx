import { useCallback, useEffect, useState } from 'react';
import { AdminPanelModal } from './components/AdminPanelModal';
import { BrandShieldCursor } from './components/BrandShieldCursor';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EstablishmentGallery } from './components/EstablishmentGallery';
import { FloatingControls } from './components/FloatingControls';
import { Footer } from './components/Footer';
import { HeroCarousel } from './components/HeroCarousel';
import { LocationMapSection } from './components/LocationMapSection';
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import { CuscoToursSection } from './components/CuscoToursSection';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_GALLERY,
  DEFAULT_HERO_SLIDES,
  DEFAULT_PRODUCTS,
} from './data/defaultData';
import { loadPublicSiteContent } from './lib/firebase';
import type {
  BusinessSettings,
  CartItem,
  GalleryItem,
  HeroSlide,
  Product,
} from './types/hotel';

export default function App() {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [settings, setSettings] = useState<BusinessSettings>(
    DEFAULT_BUSINESS_SETTINGS
  );
  const [hasFirestoreData, setHasFirestoreData] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [reservationMenuOpen, setReservationMenuOpen] = useState(false);
  const [customCursorEnabled, setCustomCursorEnabled] = useState(true);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const refreshPublicData = useCallback(async () => {
    const content = await loadPublicSiteContent();
    setProducts(content.products);
    setHeroSlides(content.heroSlides);
    setGallery(content.gallery);
    setSettings(content.settings);
    setHasFirestoreData(content.hasFirestoreData);
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Discreet owner-only access triggers (Ctrl+Shift+A, Ctrl+Shift+M, or #acceso)
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#acceso') {
        setAdminOpen(true);
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      }
    };
    checkHash();

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'm')
      ) {
        e.preventDefault();
        setAdminOpen((prev) => !prev);
      }
    };

    window.addEventListener('hashchange', checkHash);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const suitesForReservation = products.filter(
    (p) => p.category === 'Suites y Estadías'
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#181A17]">
        <BrandShieldCursor enabled={customCursorEnabled} />

        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar
          hotelName={settings.hotelName}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          <HeroCarousel
            slides={heroSlides}
            onOpenReservation={() => setReservationMenuOpen(true)}
          />

          <ProductCatalog
            products={products}
            whatsappNumber={settings.whatsappNumber}
            onAddToCart={handleAddToCart}
          />

          <EstablishmentGallery items={gallery} />

          <CuscoToursSection whatsappNumber={settings.whatsappNumber} />

          <LocationMapSection settings={settings} />
        </main>

        <Footer
          settings={settings}
          customCursorEnabled={customCursorEnabled}
          onToggleCustomCursor={() => setCustomCursorEnabled((v) => !v)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <FloatingControls
          settings={settings}
          suites={suitesForReservation}
          reservationMenuOpen={reservationMenuOpen}
          onToggleReservationMenu={setReservationMenuOpen}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cart}
          whatsappNumber={settings.whatsappNumber}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCart([])}
        />

        <AdminPanelModal
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
          products={products}
          heroSlides={heroSlides}
          gallery={gallery}
          settings={settings}
          hasFirestoreData={hasFirestoreData}
          onRefreshPublicData={refreshPublicData}
        />
      </div>
    </ErrorBoundary>
  );
}
