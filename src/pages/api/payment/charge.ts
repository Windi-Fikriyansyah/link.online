import type { APIRoute } from 'astro';
import { createBelibayarCharge } from '../../../lib/belibayar';
import { saveCustomerAndTransaction } from '../../../lib/supabase';
import { allProducts } from '../../../data/storefront';

export const prerender = false;

function parseRupiahToNumber(priceText: string): number {
  const digits = priceText.replace(/[^\d]/g, '');
  return digits ? Number.parseInt(digits, 10) : 0;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const runtimeEnv = locals.runtime?.env;
  try {
    const body = (await request.json().catch(() => null)) as {
      productTitle?: string;
      priceText?: string;
      customerName?: string;
      customerEmail?: string;
      method?: string;
      channel?: string;
    } | null;

    if (!body) {
      return new Response(
        JSON.stringify({ success: false, messages: 'Request body tidak valid.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim();
    const method = String(body.method || '').trim();
    const channel = String(body.channel || '').trim();

    if (!customerName) {
      return new Response(
        JSON.stringify({ success: false, messages: 'Nama lengkap wajib diisi.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!customerEmail || !customerEmail.includes('@')) {
      return new Response(
        JSON.stringify({ success: false, messages: 'Alamat email tidak valid.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!method) {
      return new Response(
        JSON.stringify({ success: false, messages: 'Pilih metode pembayaran terlebih dahulu.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (method !== 'qris' && method !== 'card' && !channel) {
      return new Response(
        JSON.stringify({ success: false, messages: 'Channel pembayaran wajib dipilih.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const matchedProduct = allProducts.find(
      (p) => p.title.toLowerCase() === String(body.productTitle || '').trim().toLowerCase()
    );
    const amount = matchedProduct
      ? parseRupiahToNumber(matchedProduct.price)
      : parseRupiahToNumber(String(body.priceText || ''));

    if (!amount || amount <= 0) {
      return new Response(
        JSON.stringify({ success: false, messages: 'Nominal pembayaran tidak valid.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const result = await createBelibayarCharge(
      {
        amount,
        method,
        channel: method === 'qris' ? undefined : channel,
        customerName,
        customerEmail,
      },
      runtimeEnv
    );

    if (result.ok && result.payload.data) {
      await saveCustomerAndTransaction(
        {
          customerName,
          customerEmail,
          productSlug: matchedProduct?.slug,
          productTitle: matchedProduct?.title || String(body.productTitle || 'Produk Digital'),
          chargeData: result.payload.data,
        },
        runtimeEnv
      );
    }

    return new Response(JSON.stringify(result.payload), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[api/payment/charge] Unexpected error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        messages: 'Terjadi kesalahan saat memproses pembayaran.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
