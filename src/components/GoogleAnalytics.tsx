'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { GA_MEASUREMENT_ID, initializeAnalytics } from '@/lib/analytics';

export function GoogleAnalytics() {
  useEffect(() => {
    initializeAnalytics();
  }, []);

  if (process.env.NODE_ENV !== 'production') {
    return null;
  }

  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      strategy="afterInteractive"
    />
  );
}
