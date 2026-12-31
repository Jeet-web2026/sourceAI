import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Provider } from 'react-redux';
import { store } from './store/index.ts';
import { TooltipProvider } from './components/ui/tooltip.tsx';
import { setAuthFailureHandler } from './services/api.ts';
import { clearUser } from './store/auth/authSlice.ts';
import { queryClient, persister } from './lib/queryClient.ts';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Toaster } from './components/ui/sonner.tsx';

setAuthFailureHandler(() => {
  store.dispatch(clearUser());
  queryClient.clear();
  void persister.removeClient();
});

if (new URLSearchParams(window.location.search).has('payment')) {
  window.localStorage.removeItem('REACT_QUERY_OFFLINE_CACHE');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{
          persister,
          maxAge: 24 * 60 * 60 * 1000,
          dehydrateOptions: {
            shouldDehydrateQuery: (query) =>
              query.queryKey[0] === 'subscription' && query.state.status === 'success',
          },
        }}
      >
        <TooltipProvider>
          <App />
          <Toaster position="top-right" richColors closeButton duration={3000} />
        </TooltipProvider>
      </PersistQueryClientProvider>
    </Provider>
  </StrictMode>,
)