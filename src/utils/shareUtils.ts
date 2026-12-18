export const PUBLIC_STORE_URL =
  'https://ais-pre-l5fce5vxczz32qugvzhlxf-94035783995.europe-west3.run.app';

export function getShareableStoreUrl(): string {
  if (typeof window === 'undefined') return PUBLIC_STORE_URL;
  if (window.location.hostname.includes('ais-dev-')) {
    return PUBLIC_STORE_URL;
  }
  return window.location.origin;
}
