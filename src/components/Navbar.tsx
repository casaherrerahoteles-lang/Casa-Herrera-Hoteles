import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/defaultData';

interface NavbarProps {
  hotelName: string;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ hotelName, cartCount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#portada', label: 'Portada' },
    { href: '#catalogo', label: 'Catálogo' },
    { href: '#galeria', label: 'Galería' },
    { href: '#tours', label: 'Tours Cusco' },
    { href: '#ubicacion', label: 'Contacto' },
  ];

  return (
    <header className="md:sticky md:top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E5DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand mark */}
        <a
          href="#portada"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0E3B22] rounded"
        >
          <img
            src={BRAND_LOGO_URL}
            alt={hotelName}
            className="h-9 md:h-10 w-auto object-contain"
          />
          <span className="font-display text-base md:text-lg font-semibold tracking-tight text-[#0E3B22] whitespace-nowrap shrink-0">
            {hotelName}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line public navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#2F352E]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#0E3B22] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-[#C89D3C] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E3B22] text-[#FAF8F4] text-xs sm:text-sm font-medium hover:bg-[#092716] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3B22]"
          >
            <ShoppingBag className="w-4 h-4 text-[#C89D3C]" />
            <span>Mi Pedido</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-semibold text-[#C89D3C]">
                ({cartCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5DEC9] text-[#0E3B22] hover:bg-[#F2ECE0] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5DEC9] bg-[#FAF8F4] px-4 py-4">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#181A17] hover:bg-[#F2ECE0] hover:text-[#0E3B22] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
