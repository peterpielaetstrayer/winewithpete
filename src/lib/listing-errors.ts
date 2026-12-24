import { errorResponse } from './api-response';

export function listingError(source: 'products' | 'events' | 'essays', error: unknown) {
  // Only log a database error code or a broad failure class. Never send raw
  // connection errors, query details or request bodies to a reader.
  const code = error && typeof error === 'object' && 'code' in error ? error.code : null;
  const message = error && typeof error === 'object' && 'message' in error ? error.message : null;
  const reason = typeof code === 'string' && /^(?:[A-Z0-9]{5}|PGRST\d{3})$/.test(code)
    ? code
    : typeof message === 'string' && /fetch failed|abort|timeout/i.test(message)
      ? 'connection'
      : 'unavailable';
  console.error('Public listing unavailable', { source, reason });
  const response = errorResponse('Failed to fetch ' + source, undefined, 'LISTING_UNAVAILABLE', 503);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
