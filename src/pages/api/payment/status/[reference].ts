import type { APIRoute } from 'astro';
import { getBelibayarPaymentStatus } from '../../../../lib/belibayar';
import { getTransactionByReference, updateTransactionStatus } from '../../../../lib/supabase';

export const prerender = false;

export const GET: APIRoute = async ({ params, locals }) => {
  const runtimeEnv = locals.runtime?.env;
  const reference = String(params.reference || '').trim();

  if (!reference) {
    return new Response(
      JSON.stringify({ success: false, messages: 'Referensi transaksi tidak valid.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 1. Cek langsung ke Belibayar Inquiry Status API
  const inquiry = await getBelibayarPaymentStatus(reference, runtimeEnv);

  if (inquiry.ok && inquiry.payload.data) {
    const liveStatus = String(inquiry.payload.data.status || 'pending').toLowerCase();
    await updateTransactionStatus(reference, liveStatus, inquiry.payload.data, runtimeEnv);

    return new Response(
      JSON.stringify({
        success: true,
        source: 'belibayar',
        data: {
          reference,
          status: liveStatus,
          transaction_id: inquiry.payload.data.transaction_id || null,
          amount: inquiry.payload.data.amount,
          payment_method: inquiry.payload.data.payment_method,
          payment_channel: inquiry.payload.data.payment_channel,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 2. Fallback cek status terbaru dari Supabase (misalnya sudah diupdate via webhook)
  const stored = await getTransactionByReference(reference, runtimeEnv);
  if (stored) {
    return new Response(
      JSON.stringify({
        success: true,
        source: 'supabase',
        data: {
          reference: stored.reference,
          status: String(stored.status || 'pending').toLowerCase(),
          transaction_id: stored.transaction_id,
          amount: stored.amount,
          payment_method: stored.payment_method,
          payment_channel: stored.payment_channel,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({
      success: false,
      messages: inquiry.payload.messages || 'Status transaksi belum dapat diperiksa.',
    }),
    { status: inquiry.status || 404, headers: { 'Content-Type': 'application/json' } }
  );
};
