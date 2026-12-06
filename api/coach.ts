// Vercel entry for /api/coach. The logic lives in netlify/functions/coach.mts (shared runtime, Web-standard Request/Response).
export { default } from '../server/coach.ts';

export const config = { runtime: 'edge' };
