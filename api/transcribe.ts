// Vercel Edge entry for /api/transcribe. Logic lives in server/transcribe.ts (Web-standard Request/Response).
import handler from '../server/transcribe.ts';

export const config = { runtime: 'edge' };

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
