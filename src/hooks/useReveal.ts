import { useEffect } from 'react';

export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 25px 0px' });
    // Suivi propre à chaque montage : robuste au double montage de React en développement.
    const seen = new WeakSet<Element>();
    const observe = () => {
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.revealed)').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        observer.observe(el);
      });
    };
    observe();
    const mutationObserver = new MutationObserver(observe);
    mutationObserver.observe(document.getElementById('root')!, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      document.documentElement.classList.remove('motion-ready');
    };
  }, []);
}
