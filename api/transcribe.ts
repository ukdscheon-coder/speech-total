// Vercel entry for /api/transcribe. The logic lives in netlify/functions/transcribe.mts (shared runtime, Web-standard Request/Response).
export { default } from '../netlify/functions/transcribe.mts';

export const config = { runtime: 'edge' };
