'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <SettingsProvider>
            <AuthProvider>
              <CartProvider>
                {children}
                <Toaster
                  position="top-right"
                  toastOptions={{
                    style: {
                      borderRadius: '12px',
                      background: '#2F5D3A',
                      color: '#FBF7EC',
                    },
                  }}
                />
              </CartProvider>
            </AuthProvider>
          </SettingsProvider>
        </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
