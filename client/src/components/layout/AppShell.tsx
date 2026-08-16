import { Outlet } from 'react-router-dom';
import { SideNav } from '@/components/layout/SideNav';
import { Footer } from '@/components/layout/Footer';
import { PageTransition } from '@/components/layout/PageTransition';
import { Toaster } from '@/components/ui/toaster';
import { useSite } from '@/hooks/useApi';

// The shell every feature page renders inside: persistent nav (sidebar on
// desktop, top bar + drawer on mobile), a main landmark with a skip link,
// route transitions, and the global toaster.
export function AppShell() {
  const { data: site } = useSite();

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <SideNav />

      <main id="main" className="lg:pl-64">
        <div className="mx-auto w-full max-w-5xl px-4 pt-24 sm:px-6 lg:px-10 lg:pt-12">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </div>
        <Footer
          date={site?.footer.line ?? 'made for mehuu \u2014 from scratch, from the heart'}
          initials={`${site?.names.hisName ?? 'Yours'} & ${site?.names.herName ?? 'Ujala'}`}
        />
      </main>

      <Toaster />
    </div>
  );
}
