import { useLocation } from 'react-router-dom';
import { type ReactNode } from 'react';

// Re-keys the subtree on every pathname change so the page-in animation
// replays: a subtle fade + slight rise, nothing aggressive.
export function PageTransition({ children }: { children: ReactNode }) {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page-in">
      {children}
    </div>
  );
}
