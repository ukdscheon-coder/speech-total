// Vercel Node entry for /api/coach. Logic lives in server/coach.ts (Web-standard Request/Response).
import handler from '../server/coach.ts';

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
