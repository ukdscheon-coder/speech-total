// Vercel entry for /api/materials. The logic lives in netlify/functions/materials.mts (shared runtime, Web-standard Request/Response).
export { default } from '../server/materials.ts';

export const config = { runtime: 'edge' };
