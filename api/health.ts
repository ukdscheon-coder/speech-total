// Vercel Node entry for /api/health. Logic lives in server/health.ts (Web-standard Request/Response).
import handler from '../server/health.ts';

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
