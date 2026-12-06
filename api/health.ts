// Vercel entry for /api/health. The logic lives in netlify/functions/health.mts (shared runtime, Web-standard Request/Response).
export { default } from '../netlify/functions/health.mts';

export const config = { runtime: 'edge' };
