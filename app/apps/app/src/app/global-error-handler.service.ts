import { ErrorHandler, inject, Injectable } from '@angular/core';
import { MatomoTracker } from 'ngx-matomo-client';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
  matomoTracker = inject(MatomoTracker);

  // eslint-disable-next-line
  handleError(error: any): void {
    // Ignore 404 errors for legal pages - they're expected when pages don't exist yet
    if (
      error instanceof HttpErrorResponse &&
      error.status === 404 &&
      error.url?.includes('/v1/legal-pages/type/')
    ) {
      return; // Silently ignore these expected 404s
    }

    // Ignore errors from browser extensions (e.g., Blackbox AI coding assistant)
    const errorMessage = error?.message || error?.toString() || '';
    const errorStack = error?.stack || '';
    if (
      errorMessage.includes('useblackbox.io') ||
      errorMessage.includes('Failed to fetch') ||
      errorStack.includes('useblackbox.io') ||
      errorStack.includes('index.iife.js')
    ) {
      return; // Silently ignore browser extension errors
    }

    this.matomoTracker.trackEvent('Exception', error.message ?? error.toString(), 'Crash', 1);
    console.error(error);
  }
}
