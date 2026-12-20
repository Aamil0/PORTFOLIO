'use client';

import type { ReactNode } from 'react';
import { AudioProvider } from '@/components/audio/AudioProvider';
import { ThemeProvider } from '@/components/theme/ThemeProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AudioProvider>{children}</AudioProvider>
    </ThemeProvider>
  );
}
