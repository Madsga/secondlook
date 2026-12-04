import { createHashRouter, RouterProvider, type RouteObject } from 'react-router-dom';
import { ToastProvider } from './components/Toast/Toast';
import { AppStateProvider } from './data/context';
import type { AppState } from './data/types';
import { AuditPage } from './pages/AuditPage';
import { BulkPage } from './pages/BulkPage';
import { DetailPage } from './pages/DetailPage';
import { Layout } from './pages/Layout';
import { NotFound } from './pages/NotFound';
import { OverrideSheet } from './pages/OverrideSheet';
import { QueuePage } from './pages/QueuePage';

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <QueuePage /> },
      {
        path: '/decision/:id',
        element: <DetailPage />,
        children: [{ path: 'override', element: <OverrideSheet /> }],
      },
      { path: '/bulk', element: <BulkPage /> },
      { path: '/audit', element: <AuditPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

/**
 * Hash routing keeps the static build working on any host (GitHub Pages, a portfolio subfolder)
 * without server rewrites. Routes are still /, /decision/:id, /decision/:id/override, /bulk, /audit.
 */
const router = createHashRouter(routes);

export function App({ initialState }: { initialState?: AppState }) {
  return (
    <AppStateProvider initialState={initialState}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AppStateProvider>
  );
}
