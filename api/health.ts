// Vercel Edge entry for /api/health. Logic lives in server/health.ts (Web-standard Request/Response).
import handler from '../server/health.ts';

export const config = { runtime: 'edge' };

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
