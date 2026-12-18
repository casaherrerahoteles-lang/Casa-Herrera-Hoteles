import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GalleryItem } from '../types/hotel';
import { ImageWithFallback } from './ImageWithFallback';

interface EstablishmentGalleryProps {
  items: GalleryItem[];
}

export function EstablishmentGallery({ items }: EstablishmentGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, items.length]);

  const activeItem = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <section
      id="galeria"
      className="py-16 md:py-24 bg-[#F2ECE0]/60 border-b border-[#E5DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#B81D24] mb-2">
              Nuestro Establecimiento
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-semibold text-[#0E3B22] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Arquitectura colonial y refugio en Cusco
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#4A4F48] max-w-md leading-relaxed">
            Recorre nuestros arcos de piedra labrada, habitaciones con muros
            incaicos y espacios diseñados para el descanso después de explorar los Andes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {items.map((item, idx) => {
            const spanClass =
              idx % 4 === 0 || idx % 4 === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`group relative text-left rounded-xl overflow-hidden border border-[#E5DEC9] bg-white focus-visible:outline-2 focus-visible:outline-[#0E3B22] ${spanClass}`}
              >
                <div className="aspect-[4/3] lg:aspect-auto lg:h-[340px] w-full overflow-hidden bg-[#0E3B22]">
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#092716]/90 via-[#092716]/25 to-transparent flex flex-col justify-end p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#E8C252] font-medium mb-1">
                        {item.space}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#FAF8F4]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#F2ECE0]/85 mt-1 line-clamp-2 max-w-xl">
                        {item.caption}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-lg bg-[#FAF8F4]/15 border border-white/20 text-[#FAF8F4] flex items-center justify-center shrink-0 group-hover:bg-[#C89D3C] group-hover:text-[#092716] transition-colors">
                      <Expand className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-[#071E11]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div className="max-w-4xl w-full bg-[#092716] border border-[#C89D3C]/40 rounded-xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <p className="text-xs text-[#C89D3C]">{activeItem.space}</p>
                <h3 className="font-display text-lg text-[#FAF8F4] font-semibold">
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Cerrar galería"
                className="w-9 h-9 rounded-lg text-[#FAF8F4] hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-black">
              <ImageWithFallback
                src={activeItem.imageUrl}
                alt={activeItem.title}
                fallbackTitle={activeItem.title}
                className="w-full h-full object-cover"
              />
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + items.length) % items.length
                      )
                    }
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-[#092716]/80 border border-[#C89D3C]/50 text-[#FAF8F4] flex items-center justify-center hover:bg-[#0E3B22]"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % items.length)
                    }
                    aria-label="Siguiente foto"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-[#092716]/80 border border-[#C89D3C]/50 text-[#FAF8F4] flex items-center justify-center hover:bg-[#0E3B22]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-4 flex items-center justify-between gap-4 text-sm text-[#F2ECE0]">
              <p className="leading-relaxed">{activeItem.caption}</p>
              <span className="tabular-nums text-xs text-[#C89D3C] shrink-0">
                {selectedIndex + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
