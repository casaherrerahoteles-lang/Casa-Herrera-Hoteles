import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Maximize2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BRAND_LOGO_URL,
  HERO_MARQUEE_ATTRACTIONS,
  HERO_VIDEOS,
  type HeroMarqueeItem,
} from '../data/defaultData';
import type { HeroSlide } from '../types/hotel';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroCarouselProps {
  slides: HeroSlide[];
  onOpenReservation: () => void;
}

export function HeroCarousel({ slides, onOpenReservation }: HeroCarouselProps) {
  const primarySlide = slides[0];
  const [videoFailed, setVideoFailed] = useState(false);
  const [enlargedPhoto, setEnlargedPhoto] = useState<HeroMarqueeItem | null>(
    null
  );

  const mainVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const videoEl = mainVideoRef.current;
    if (!videoEl || videoFailed) return;
    videoEl.muted = true;
    void videoEl.play().catch(() => {
      // Browser autoplay policy fallback handled cleanly
    });
  }, [videoFailed]);

  useEffect(() => {
    if (!enlargedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEnlargedPhoto(null);
      } else if (e.key === 'ArrowRight') {
        setEnlargedPhoto((prev) => {
          if (!prev) return null;
          const idx = HERO_MARQUEE_ATTRACTIONS.findIndex(
            (item) => item.id === prev.id
          );
          return HERO_MARQUEE_ATTRACTIONS[
            (idx + 1) % HERO_MARQUEE_ATTRACTIONS.length
          ];
        });
      } else if (e.key === 'ArrowLeft') {
        setEnlargedPhoto((prev) => {
          if (!prev) return null;
          const idx = HERO_MARQUEE_ATTRACTIONS.findIndex(
            (item) => item.id === prev.id
          );
          return HERO_MARQUEE_ATTRACTIONS[
            (idx - 1 + HERO_MARQUEE_ATTRACTIONS.length) %
              HERO_MARQUEE_ATTRACTIONS.length
          ];
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enlargedPhoto]);

  const handleStepEnlarged = (direction: -1 | 1) => {
    if (!enlargedPhoto) return;
    const idx = HERO_MARQUEE_ATTRACTIONS.findIndex(
      (item) => item.id === enlargedPhoto.id
    );
    const next =
      HERO_MARQUEE_ATTRACTIONS[
        (idx + direction + HERO_MARQUEE_ATTRACTIONS.length) %
          HERO_MARQUEE_ATTRACTIONS.length
      ];
    setEnlargedPhoto(next);
  };

  const displayTitle =
    primarySlide?.title || 'Casa Herrera Hoteles · Tesoros del Cusco';
  const displaySubtitle =
    primarySlide?.subtitle ||
    'Hospédate en nuestra casona colonial en el Centro Histórico y descubre Machu Picchu, Montaña de Siete Colores y los rincones emblemáticos del Cusco.';
  const fallbackPoster = primarySlide?.imageUrl;

  return (
    <section
      id="portada"
      aria-label="Portada principal con video del Cusco y postales turísticas"
      className="relative w-full overflow-hidden bg-[#071E11]"
    >
      {/* Full-Bleed Edge-to-Edge Autoplay Cover Video */}
      <div className="absolute inset-0 overflow-hidden">
        {!videoFailed ? (
          <video
            ref={mainVideoRef}
            src={HERO_VIDEOS.cuscoReel}
            poster={fallbackPoster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-[50%_45%] pointer-events-none"
          />
        ) : (
          <ImageWithFallback
            src={fallbackPoster || HERO_MARQUEE_ATTRACTIONS[0].imageUrl}
            alt={displayTitle}
            fallbackTitle={displayTitle}
            className="w-full h-full object-cover object-center"
          />
        )}

        {/* Balanced contrast overlay across full cover video */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#071E11]/90 via-[#092716]/35 to-black/30" />
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#071E11]/80 via-[#071E11]/35 to-transparent" />
      </div>

      {/* Portada Foreground */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 md:pt-10 pb-8 flex flex-col justify-between min-h-[560px] md:min-h-[650px]">
        {/* Top Heritage Emblem */}
        <div className="flex items-center gap-3 text-xs sm:text-sm text-[#FAF8F4]/90 tracking-wide">
          <img
            src={BRAND_LOGO_URL}
            alt="Escudo Casa Herrera Hoteles"
            className="h-12 w-auto object-contain bg-[#FAF8F4]/95 rounded-md p-1 shadow-sm"
          />
          <div>
            <p className="font-display text-sm sm:text-base font-semibold text-[#FAF8F4]">
              Casa Herrera Hoteles · Cusco
            </p>
            <p className="text-xs text-[#E5DEC9]">
              Centro Histórico · Patrimonio del Perú
            </p>
          </div>
        </div>

        {/* Main Editorial Portada Copy */}
        <div className="max-w-xl mt-auto pt-24 pb-2">
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#E8C252] tracking-wide mb-3">
            <Film className="w-4 h-4 shrink-0" />
            <span>Cusco, Patrimonio del Perú</span>
          </p>
          <h1
            className="font-display font-semibold text-[#FAF8F4] leading-[1.1] tracking-tight mb-4"
            style={{
              fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
              textWrap: 'balance',
            }}
          >
            {displayTitle}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-[#F2ECE0]/90 leading-relaxed mb-7">
            {displaySubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#catalogo"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B81D24] text-[#FAF8F4] text-sm font-semibold hover:bg-[#99161C] transition-colors shadow-sm whitespace-nowrap shrink-0"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenReservation}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FAF8F4]/12 border border-[#C89D3C]/70 text-[#FAF8F4] text-sm font-medium backdrop-blur-sm hover:bg-[#FAF8F4]/20 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Reservar Estadía</span>
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Postcards Strip inside Portada (enlarges smoothly on contact & selection) */}
      <div className="relative z-10 border-t border-[#C89D3C]/25 bg-[#071E11]/85 backdrop-blur-sm py-3">
        <div className="marquee-container relative overflow-x-clip overflow-y-visible py-3">
          {/* Edge gradient fades */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-20 bg-gradient-to-r from-[#071E11] to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-20 bg-gradient-to-l from-[#071E11] to-transparent z-10"
          />

          <div className="flex w-max animate-hero-marquee">
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className="flex items-stretch gap-4 pr-4 shrink-0"
              >
                {HERO_MARQUEE_ATTRACTIONS.map((item) => {
                  const selected = enlargedPhoto?.id === item.id;
                  return (
                    <button
                      key={`${dupIndex}-${item.id}`}
                      type="button"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      onClick={() => setEnlargedPhoto(item)}
                      className={`group/card relative w-52 sm:w-64 aspect-[16/10] rounded-lg overflow-hidden border text-left shrink-0 origin-center transition-all duration-300 ease-out hover:scale-110 active:scale-110 focus-visible:scale-110 hover:z-20 focus-visible:z-20 shadow-md hover:shadow-[0_16px_36px_rgba(0,0,0,0.6)] ${
                        selected
                          ? 'scale-105 z-10 border-[#C89D3C] ring-2 ring-[#C89D3C]/60'
                          : 'border-white/20 hover:border-[#C89D3C]'
                      }`}
                    >
                      <ImageWithFallback
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 w-7 h-7 rounded-md bg-[#092716]/80 border border-[#C89D3C]/50 text-[#FAF8F4] flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity"
                      >
                        <Maximize2 className="w-3.5 h-3.5 text-[#C89D3C]" />
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071E11]/90 via-[#092716]/20 to-transparent flex flex-col justify-end p-3">
                        <p className="font-display text-sm font-semibold text-[#FAF8F4] leading-tight truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#E8C252] truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Enlarged Postcard Lightbox Modal upon selection */}
      {enlargedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Postal ampliada: ${enlargedPhoto.title}`}
          onClick={() => setEnlargedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-[#092716] border border-[#C89D3C]/60 rounded-2xl overflow-hidden shadow-2xl transition-transform duration-300"
          >
            <button
              type="button"
              onClick={() => setEnlargedPhoto(null)}
              aria-label="Cerrar postal ampliada"
              className="absolute top-3 right-3 z-20 w-10 h-10 rounded-lg bg-[#071E11]/85 border border-[#C89D3C]/50 text-[#FAF8F4] flex items-center justify-center hover:bg-[#B81D24] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleStepEnlarged(-1)}
              aria-label="Postal anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-lg bg-[#071E11]/80 border border-[#C89D3C]/50 text-[#FAF8F4] flex items-center justify-center hover:bg-[#0E3B22] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleStepEnlarged(1)}
              aria-label="Siguiente postal"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-lg bg-[#071E11]/80 border border-[#C89D3C]/50 text-[#FAF8F4] flex items-center justify-center hover:bg-[#0E3B22] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-black">
              <ImageWithFallback
                src={enlargedPhoto.imageUrl}
                alt={enlargedPhoto.title}
                fallbackTitle={enlargedPhoto.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="px-5 py-4 bg-[#071E11] border-t border-[#C89D3C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-[#FAF8F4]">
                  {enlargedPhoto.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#E8C252]">
                  {enlargedPhoto.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnlargedPhoto(null)}
                className="self-start sm:self-auto px-4 py-2 rounded-lg bg-[#FAF8F4]/10 border border-[#C89D3C]/50 text-xs font-medium text-[#FAF8F4] hover:bg-[#FAF8F4]/20 transition-colors"
              >
                Volver a portada
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
