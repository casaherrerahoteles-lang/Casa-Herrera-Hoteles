import { useEffect, useRef, useState } from 'react';

interface BrandShieldCursorProps {
  enabled: boolean;
}

export function BrandShieldCursor({ enabled }: BrandShieldCursorProps) {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)');
    const updateMedia = () => setIsPointerFine(media.matches);
    updateMedia();
    media.addEventListener('change', updateMedia);
    return () => media.removeEventListener('change', updateMedia);
  }, []);

  useEffect(() => {
    if (!enabled || !isPointerFine) {
      document.body.classList.remove('brand-cursor-active');
      return;
    }

    document.body.classList.add('brand-cursor-active');

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;

    const updatePosition = () => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      rafId = 0;
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, input, textarea, select, [role="button"], label')
      );
      setIsInteractive(interactive);

      if (!rafId) {
        rafId = window.requestAnimationFrame(updatePosition);
      }
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      document.body.classList.remove('brand-cursor-active');
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [enabled, isPointerFine, visible]);

  if (!enabled || !isPointerFine) return null;

  const scale = isPressed ? 0.9 : isInteractive ? 1.18 : 1;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[9999] pointer-events-none transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        marginLeft: '-6px',
        marginTop: '-3px',
      }}
    >
      <div
        className="transition-transform duration-150 ease-out drop-shadow-[0_3px_6px_rgba(9,39,22,0.38)]"
        style={{ transform: `scale(${scale})` }}
      >
        {/* Escudo heráldico Casa Herrera Hoteles */}
        <svg
          width="32"
          height="36"
          viewBox="0 0 64 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Hojas de laurel verde bosque */}
          <path
            d="M15 24C8 24 5 30 9 35C5 38 7 45 14 45C11 50 15 55 21 53"
            stroke="#0E3B22"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="#0E3B22"
            fillOpacity="0.22"
          />
          <path
            d="M49 24C56 24 59 30 55 35C59 38 57 45 50 45C53 50 49 55 43 53"
            stroke="#0E3B22"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="#0E3B22"
            fillOpacity="0.22"
          />
          {/* Corona real dorada */}
          <path
            d="M18 17L15 8L24 12L32 4L40 12L49 8L46 17H18Z"
            fill="#D4AF37"
            stroke="#7C5A10"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect
            x="18"
            y="16.5"
            width="28"
            height="4"
            rx="1.5"
            fill="#C89D3C"
            stroke="#7C5A10"
            strokeWidth="1.2"
          />
          {/* Escudo carmesí con borde dorado */}
          <path
            d="M17 21H47V42C47 54 32 63 32 63C32 63 17 54 17 42V21Z"
            fill="#C41E24"
            stroke="#D4AF37"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Calderos dorados del linaje Herrera */}
          <circle cx="24" cy="28.5" r="2.6" fill="#E8C252" stroke="#7C5A10" strokeWidth="0.9" />
          <circle cx="40" cy="28.5" r="2.6" fill="#E8C252" stroke="#7C5A10" strokeWidth="0.9" />
          <circle cx="32" cy="34.5" r="3.4" fill="#E8C252" stroke="#7C5A10" strokeWidth="1" />
          <circle cx="24" cy="40.5" r="2.6" fill="#E8C252" stroke="#7C5A10" strokeWidth="0.9" />
          <circle cx="40" cy="40.5" r="2.6" fill="#E8C252" stroke="#7C5A10" strokeWidth="0.9" />
          <circle cx="32" cy="47.5" r="3.4" fill="#E8C252" stroke="#7C5A10" strokeWidth="1" />
          <circle cx="32" cy="56" r="2.2" fill="#E8C252" stroke="#7C5A10" strokeWidth="0.8" />
        </svg>
      </div>
    </div>
  );
}
