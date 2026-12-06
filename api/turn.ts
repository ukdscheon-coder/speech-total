// Vercel Edge entry for /api/turn. Logic lives in server/turn.ts (Web-standard Request/Response).
import handler from '../server/turn.ts';

export const config = { runtime: 'edge' };

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
