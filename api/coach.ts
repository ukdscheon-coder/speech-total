// Vercel entry for /api/coach. The logic lives in netlify/functions/coach.mts (shared runtime, Web-standard Request/Response).
export { default } from '../netlify/functions/coach.mts';

export const config = { runtime: 'edge' };
