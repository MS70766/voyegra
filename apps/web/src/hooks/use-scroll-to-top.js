import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
/**
 * Hook to scroll to top when navigating between pages
 */
export function useScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        // Scroll to top smoothly when route changes
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'smooth'
        });
    }, [pathname]);
}
