import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppShell } from '../components/AppShell/AppShell';
import { useToast } from '../components/Toast/Toast';
import { copy } from '../copy';
import { useActions, useAppState, useStorageWasReset } from '../data/context';
import { unreviewedCount } from '../data/selectors';

const TITLES: Array<[RegExp, string]> = [
  [/^\/$/, 'Review queue'],
  [/^\/decision\/[^/]+\/override$/, 'Override decision'],
  [/^\/decision\//, 'Decision'],
  [/^\/bulk$/, 'Approve low-risk decisions'],
  [/^\/audit$/, 'Audit trail'],
];

export function Layout() {
  const state = useAppState();
  const actions = useActions();
  const toast = useToast();
  const wasReset = useStorageWasReset();
  const location = useLocation();
  const spacious = location.pathname === '/' || location.pathname === '/audit';
  const prevPath = useRef(location.pathname);

  useEffect(() => {
    if (wasReset) toast({ message: copy.storageReset });
  }, [wasReset, toast]);

  // Page title, and move focus to the new page's heading on navigation (not on open/close of the sheet).
  useEffect(() => {
    const title = TITLES.find(([re]) => re.test(location.pathname))?.[1] ?? 'Page not found';
    document.title = `${title} · Second Look`;
    const prev = prevPath.current;
    prevPath.current = location.pathname;
    const sheetToggle =
      prev === `${location.pathname}/override` || location.pathname === `${prev}/override`;
    if (prev !== location.pathname && !sheetToggle) {
      window.scrollTo(0, 0);
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    }
  }, [location.pathname]);

  return (
    <AppShell
      unreviewedCount={unreviewedCount(state)}
      user={state.user}
      spacious={spacious}
      onResetDemo={() => {
        actions.resetDemo();
        toast({ message: copy.resetDone });
      }}
    >
      <Outlet />
    </AppShell>
  );
}
