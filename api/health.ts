// Vercel entry for /api/health. The logic lives in netlify/functions/health.mts (shared runtime, Web-standard Request/Response).
export { default } from '../server/health.ts';

export const config = { runtime: 'edge' };
