/**
 * Backend routes are mounted at /api (e.g. POST /api/auth/login).
 * Ensures NEXT_PUBLIC_API_URL works whether or not the deployer included /api.
 */
export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim() || 'http://localhost:3000/api';
  const withoutTrailingSlash = raw.replace(/\/+$/, '');
  if (withoutTrailingSlash.endsWith('/api')) {
    return withoutTrailingSlash;
  }
  return `${withoutTrailingSlash}/api`;
}
