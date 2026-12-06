// Vercel entry for /api/turn. The logic lives in netlify/functions/turn.mts (shared runtime, Web-standard Request/Response).
export { default } from '../netlify/functions/turn.mts';

export const config = { runtime: 'edge' };
