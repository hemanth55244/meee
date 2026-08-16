import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AmbientBackground from '@/components/layout/Ambient';
import { AppShell } from '@/components/layout/AppShell';
import { useEntryStore } from '@/stores/useEntryStore';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import EntryGate from '@/pages/EntryGate';

// Pages are code-split so the heavy ones (recharts on Mood, the AI chat) only
// load when visited — keeps the entry gate and shell fast.
const Home = lazy(() => import('@/pages/Home'));
const Memories = lazy(() => import('@/pages/Memories'));
const Photos = lazy(() => import('@/pages/Photos'));
const Chat = lazy(() => import('@/pages/Chat'));
const Letters = lazy(() => import('@/pages/Letters'));
const Mailbox = lazy(() => import('@/pages/Mailbox'));
const Reasons = lazy(() => import('@/pages/Reasons'));
const Mood = lazy(() => import('@/pages/Mood'));
const Dictionary = lazy(() => import('@/pages/Dictionary'));
const Wheel = lazy(() => import('@/pages/Wheel'));
const Streak = lazy(() => import('@/pages/Streak'));
const Compliment = lazy(() => import('@/pages/Compliment'));
const Poem = lazy(() => import('@/pages/Poem'));
const Translate = lazy(() => import('@/pages/Translate'));
const Secret = lazy(() => import('@/pages/Secret'));
const Admin = lazy(() => import('@/pages/Admin'));

function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Skeleton className="h-4 w-40 rounded-full" />
        <Skeleton className="h-4 w-24 rounded-full" />
      </div>
    </div>
  );
}

// Blocks every app route until the entry gate has been passed.
// Re-verifies the HttpOnly cookie once on mount so reloads don't lock out.
function RequireUnlock() {
  const unlocked = useEntryStore((s) => s.unlocked);
  const setUnlocked = useEntryStore((s) => s.setUnlocked);
  const [checking, setChecking] = useState(!unlocked);

  useEffect(() => {
    if (unlocked) return;
    let alive = true;
    api
      .verifyUnlock()
      .then((res) => {
        if (!alive) return;
        if (res.valid) setUnlocked(null);
        setChecking(false);
      })
      .catch(() => alive && setChecking(false));
    return () => {
      alive = false;
    };
  }, [unlocked, setUnlocked]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="h-4 w-24 rounded-full" />
        </div>
      </div>
    );
  }
  if (!unlocked) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <div className="relative min-h-screen">
      <AmbientBackground />
      <Routes>
        <Route path="/" element={<EntryGate />} />

        <Route element={<RequireUnlock />}>
          <Route element={<AppShell />}>
            <Route
              path="/app"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Home />
                </Suspense>
              }
            />
            <Route
              path="/app/memories"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Memories />
                </Suspense>
              }
            />
            <Route
              path="/app/photos"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Photos />
                </Suspense>
              }
            />
            <Route
              path="/app/chat"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Chat />
                </Suspense>
              }
            />
            <Route
              path="/app/letters"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Letters />
                </Suspense>
              }
            />
            <Route
              path="/app/mailbox"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Mailbox />
                </Suspense>
              }
            />
            <Route
              path="/app/reasons"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Reasons />
                </Suspense>
              }
            />
            <Route
              path="/app/mood"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Mood />
                </Suspense>
              }
            />
            <Route
              path="/app/dictionary"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Dictionary />
                </Suspense>
              }
            />
            <Route
              path="/app/wheel"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Wheel />
                </Suspense>
              }
            />
            <Route
              path="/app/streak"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Streak />
                </Suspense>
              }
            />
            <Route
              path="/app/compliment"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Compliment />
                </Suspense>
              }
            />
            <Route
              path="/app/poem"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Poem />
                </Suspense>
              }
            />
            <Route
              path="/app/translate"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Translate />
                </Suspense>
              }
            />
            <Route
              path="/app/secret"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Secret />
                </Suspense>
              }
            />
            <Route
              path="/app/admin"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Admin />
                </Suspense>
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
