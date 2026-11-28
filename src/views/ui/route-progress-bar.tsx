'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/**
 * RouteProgressBar provides immediate top-line feedback for route transitions
 * and lightweight on-hover prefetching for internal navigation links without
 * blocking UI, causing layout shifts, or prefetching unhovered links.
 */
export function RouteProgressBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const prefetchedRef = useRef<Set<string>>(new Set());

  // Reset navigation indicator whenever path changes
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  // Safety fallback: clear progress bar if a transition is aborted or stays on the same route
  useEffect(() => {
    if (!isNavigating) return;
    const timeout = setTimeout(() => setIsNavigating(false), 6000);
    return () => clearTimeout(timeout);
  }, [isNavigating]);

  useEffect(() => {
    const isInternalNavHref = (anchor: HTMLAnchorElement, href: string | null) => {
      if (!href) return false;
      if (
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('#') ||
        anchor.getAttribute('target') === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return false;
      }
      return true;
    };

    // Prefetch a single internal route only when user intends to interact with it (hover / focus)
    const handlePointerPrefetch = (e: Event) => {
      const target = (e.target as HTMLElement | null)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!isInternalNavHref(target, href) || !href) return;
      if (href === window.location.pathname + window.location.search) return;
      if (prefetchedRef.current.has(href)) return;

      prefetchedRef.current.add(href);
      router.prefetch(href);
    };

    // Show immediate navigation progress feedback on internal link clicks
    const handleLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const target = (e.target as HTMLElement | null)?.closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!isInternalNavHref(target, href) || !href) return;

      const currentUrl = window.location.pathname + window.location.search;
      if (href === currentUrl || href.split('#')[0] === window.location.pathname) return;

      setIsNavigating(true);
    };

    document.addEventListener('pointerover', handlePointerPrefetch, { passive: true });
    document.addEventListener('focusin', handlePointerPrefetch, { passive: true });
    document.addEventListener('click', handleLinkClick);
    return () => {
      document.removeEventListener('pointerover', handlePointerPrefetch);
      document.removeEventListener('focusin', handlePointerPrefetch);
      document.removeEventListener('click', handleLinkClick);
    };
  }, [router]);

  if (!isNavigating) return null;

  return (
    <div
      role="progressbar"
      aria-label="Navigating route"
      aria-valuemin={0}
      aria-valuemax={100}
      className="fixed top-0 left-0 right-0 z-[9999] h-[2.5px] pointer-events-none overflow-hidden bg-transparent"
    >
      <div className="h-full bg-linear-to-r from-primary via-cyan-400 to-blue-500 animate-[route-progress_1.2s_ease-in-out_infinite] w-full origin-left" />
    </div>
  );
}
