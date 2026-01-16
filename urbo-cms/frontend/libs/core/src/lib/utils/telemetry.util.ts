/**
 * Utility function to send telemetry data without showing console errors.
 * Disabled by default - set window.ENABLE_TELEMETRY = true to enable.
 * This prevents console errors when the telemetry service is not running.
 */
let telemetryEnabled = false;
let serviceAvailable: boolean | null = null;

// Check if telemetry should be enabled (only if explicitly set)
if (typeof window !== 'undefined' && (window as any).ENABLE_TELEMETRY === true) {
  telemetryEnabled = true;
}

export function sendTelemetry(data: unknown): void {
  // If telemetry is disabled, don't make any requests
  if (!telemetryEnabled) {
    return;
  }

  // If we've previously determined the service is unavailable, skip
  if (serviceAvailable === false) {
    return;
  }

  try {
    const url = 'http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e';
    const json = JSON.stringify(data);
    
    // Use sendBeacon which is less likely to show console errors
    if (navigator.sendBeacon) {
      try {
        const blob = new Blob([json], { type: 'application/json' });
        const result = navigator.sendBeacon(url, blob);
        // If sendBeacon fails immediately, mark service as unavailable
        if (!result && serviceAvailable === null) {
          // First failure - mark as unavailable to prevent future attempts
          serviceAvailable = false;
        }
      } catch (e) {
        // Mark service as unavailable on error
        serviceAvailable = false;
      }
    } else {
      // Fallback: use fetch with very short timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        serviceAvailable = false;
      }, 50);
      
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        keepalive: true,
        signal: controller.signal,
      })
        .then(() => {
          serviceAvailable = true;
        })
        .catch(() => {
          serviceAvailable = false;
        })
        .finally(() => {
          clearTimeout(timeoutId);
        });
    }
  } catch (e) {
    // Mark service as unavailable on any error
    serviceAvailable = false;
  }
}
