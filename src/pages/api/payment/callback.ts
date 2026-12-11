import type { APIRoute } from 'astro';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { updateTransactionStatus } from '../../../lib/supabase';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const rawBody = Buffer.from(await request.arrayBuffer());
  const webhookSecret =
    import.meta.env.BELIBAYAR_WEBHOOK_SECRET?.trim() ||
    process.env.BELIBAYAR_WEBHOOK_SECRET?.trim() ||
    '';

  const signature = (
    request.headers.get('x-belibayar-signature') ||
    request.headers.get('X-Belibayar-Signature') ||
    ''
  ).trim();

  if (!webhookSecret) {
    console.warn('[api/payment/callback] BELIBAYAR_WEBHOOK_SECRET belum diisi di .env');
    return new Response(
      JSON.stringify({
        success: false,
        messages: 'BELIBAYAR_WEBHOOK_SECRET belum dikonfigurasi di server',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  const isValid =
    expected.length === signature.length &&
    timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(signature, 'utf8'));

  if (!isValid) {
    return new Response(
      JSON.stringify({ success: false, messages: 'Invalid signature' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const payload = JSON.parse(rawBody.toString('utf8')) as Record<string, unknown>;

    if (typeof payload.event === 'string' && payload.event.startsWith('withdrawal.')) {
      // Notifikasi penarikan — balas 200 OK agar tidak dianggap gagal
      console.log('[api/payment/callback] Withdrawal webhook diterima:', {
        event: payload.event,
        status: payload.status,
        internal_reference: payload.internal_reference,
      });
    } else if (!Object.hasOwn(payload, 'event')) {
      // Notifikasi pembayaran (paid, expired, cancelled)
      const reference = String(payload.reference || '').trim();
      const status = String(payload.status || '').trim().toLowerCase();

      if (reference && status) {
        await updateTransactionStatus(reference, status, payload);
      }
    } else {
      console.log('[api/payment/callback] Event tidak dikenali:', payload.event);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[api/payment/callback] Invalid JSON payload:', error);
    return new Response(
      JSON.stringify({ success: false, messages: 'Invalid JSON payload' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
