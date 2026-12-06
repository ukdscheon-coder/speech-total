// Vercel Node entry for /api/transcribe. Logic lives in server/transcribe.ts (Web-standard Request/Response).
import handler from '../server/transcribe.ts';

export default function route(request: Request): Promise<Response> {
  return handler(request);
}
