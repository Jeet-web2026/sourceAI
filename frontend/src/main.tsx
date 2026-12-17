import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Provider } from 'react-redux';
import { store } from './store/index.ts';
import { TooltipProvider } from './components/ui/tooltip.tsx';
import { setAuthFailureHandler } from './services/api.ts';
import { clearUser } from './store/auth/authSlice.ts';
import { queryClient } from './lib/queryClient.ts';
import { QueryClientProvider } from '@tanstack/react-query';

setAuthFailureHandler(() => {
  store.dispatch(clearUser());
  queryClient.clear();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </QueryClientProvider>
    </Provider>
  </StrictMode>,
)
