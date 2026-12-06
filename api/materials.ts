// Vercel entry for /api/materials. The logic lives in netlify/functions/materials.mts (shared runtime, Web-standard Request/Response).
export { default } from '../netlify/functions/materials.mts';

export const config = { runtime: 'edge' };
