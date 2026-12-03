// Retired on public Sandbox2. Owner review now lives only on the separate
// all-Vercel-auth protected owner-review deployment; never issue public persona keys.
export function GET() {
  return new Response('Not found', { status: 404, headers: {
    'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer',
  } });
}
