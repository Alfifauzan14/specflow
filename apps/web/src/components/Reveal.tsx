import { useEffect, useRef, useState, type ReactNode } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useScrollReveal(options?: {
  immediate?: boolean;
  threshold?: number;
  rootMargin?: string;
}) {
  const immediate = options?.immediate ?? false;
  const threshold = options?.threshold ?? 0.12;
  const rootMargin = options?.rootMargin ?? '0px 0px -32px 0px';

  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (prefersReducedMotion()) {
      return true;
    }
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (visible) {
      return;
    }

    if (immediate) {
      const rafId = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, rootMargin, threshold, visible]);

  return { ref, visible };
}

interface RevealProps {
  children: ReactNode;
  variant?: 'fade-up' | 'masked-heading';
  delayMs?: number;
  immediate?: boolean;
  className?: string;
}

export function Reveal({
  children,
  variant = 'fade-up',
  delayMs = 0,
  immediate = false,
  className = '',
}: RevealProps) {
  const { ref, visible } = useScrollReveal({ immediate });

  if (variant === 'masked-heading') {
    return (
      <div ref={ref} className={`overflow-hidden pb-2 -mb-2 pt-0.5 -mt-0.5 ${className}`}>
        <div
          className={`reveal-masked-inner ${visible ? 'is-visible' : ''}`}
          style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={`reveal-fade-up ${visible ? 'is-visible' : ''} ${className}`}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
