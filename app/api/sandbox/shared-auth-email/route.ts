import { routeSandboxAuthEmail } from '@/lib/email/sandbox-auth-router';
export const runtime = 'nodejs';
export async function POST(request: Request) { return routeSandboxAuthEmail(request); }
