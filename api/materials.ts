// Vercel Node entry for /api/materials. Logic lives in server/materials.ts (Web-standard Request/Response).
import handler from '../server/materials.ts';

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
