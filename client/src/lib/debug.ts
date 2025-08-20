// Debug utilities for development
export const debugLog = (...args: any[]) => {
  if (import.meta.env?.DEV || localStorage.getItem('debug') === 'true') {
    console.log('[DEBUG]', ...args);
  }
};

export const debugError = (...args: any[]) => {
  if (import.meta.env?.DEV || localStorage.getItem('debug') === 'true') {
    console.error('[ERROR]', ...args);
  }
};

// Enable debug mode in console: localStorage.setItem('debug', 'true')
// Disable debug mode: localStorage.removeItem('debug')