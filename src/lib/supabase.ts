import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { BelibayarChargeData } from './belibayar';

let cachedClient: SupabaseClient | null = null;

function getSupabaseAdmin(): SupabaseClient | null {
  const url = import.meta.env.SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim();
  const serviceRoleKey =
    import.meta.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return cachedClient;
}

export interface SaveTransactionInput {
  customerName: string;
  customerEmail: string;
  productSlug?: string;
  productTitle: string;
  chargeData: BelibayarChargeData;
}

export async function saveCustomerAndTransaction(input: SaveTransactionInput): Promise<{
  saved: boolean;
  skipped?: boolean;
  customerId?: string;
  transactionRowId?: string;
  error?: string;
}> {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    console.warn(
      '[supabase] SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur. Penyimpanan dilewati.'
    );
    return { saved: false, skipped: true };
  }

  const normalizedEmail = input.customerEmail.trim().toLowerCase();
  const nowIso = new Date().toISOString();

  // 1. Upsert customer berdasarkan email
  const { data: customer, error: customerError } = await supabase
    .from('customers')
    .upsert(
      {
        email: normalizedEmail,
        name: input.customerName.trim(),
        updated_at: nowIso,
      },
      { onConflict: 'email' }
    )
    .select('id')
    .single();

  if (customerError || !customer) {
    console.error('[supabase] Gagal menyimpan customer:', customerError);
    return { saved: false, error: customerError?.message || 'Gagal menyimpan customer' };
  }

  // 2. Simpan transaksi terkait customer tersebut
  const tx = input.chargeData;
  const paymentUrl = tx.checkout_url || tx.payment_url || tx.redirect_url || tx.deeplink || null;
  const expiredAtIso =
    typeof tx.expired_at === 'number' ? new Date(tx.expired_at * 1000).toISOString() : null;

  const { data: transaction, error: txError } = await supabase
    .from('transactions')
    .upsert(
      {
        customer_id: customer.id,
        reference: tx.reference,
        transaction_id: tx.transaction_id || null,
        product_slug: input.productSlug || null,
        product_title: input.productTitle,
        amount: Math.round(tx.amount),
        currency: tx.currency || 'IDR',
        payment_method: tx.payment_method,
        payment_channel: tx.payment_channel || null,
        status: tx.status || 'pending',
        va_number: tx.va_number || null,
        qr_url: tx.qr_url || null,
        qr_content: tx.qr_content || null,
        payment_url: paymentUrl,
        expired_at: expiredAtIso,
        raw_response: tx,
        updated_at: nowIso,
      },
      { onConflict: 'reference' }
    )
    .select('id')
    .single();

  if (txError || !transaction) {
    console.error('[supabase] Gagal menyimpan transaksi:', txError);
    return { saved: false, customerId: customer.id, error: txError?.message };
  }

  return {
    saved: true,
    customerId: customer.id,
    transactionRowId: transaction.id,
  };
}

export interface StoredTransaction {
  reference: string;
  transaction_id: string | null;
  product_slug: string | null;
  product_title: string;
  amount: number;
  currency: string;
  payment_method: string;
  payment_channel: string | null;
  status: string;
  va_number: string | null;
  qr_url: string | null;
  qr_content: string | null;
  payment_url: string | null;
  expired_at: string | null;
  customer_email?: string | null;
  customer_name?: string | null;
}

export async function getTransactionByReference(
  reference: string
): Promise<StoredTransaction | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase || !reference) return null;

  const { data, error } = await supabase
    .from('transactions')
    .select(
      'reference, transaction_id, product_slug, product_title, amount, currency, payment_method, payment_channel, status, va_number, qr_url, qr_content, payment_url, expired_at, customers(name, email)'
    )
    .eq('reference', reference)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const customerRel = Array.isArray(data.customers) ? data.customers[0] : data.customers;

  return {
    reference: data.reference,
    transaction_id: data.transaction_id,
    product_slug: data.product_slug,
    product_title: data.product_title,
    amount: data.amount,
    currency: data.currency,
    payment_method: data.payment_method,
    payment_channel: data.payment_channel,
    status: data.status,
    va_number: data.va_number,
    qr_url: data.qr_url,
    qr_content: data.qr_content,
    payment_url: data.payment_url,
    expired_at: data.expired_at,
    customer_name: customerRel?.name ?? null,
    customer_email: customerRel?.email ?? null,
  };
}

export async function updateTransactionStatus(
  reference: string,
  status: string,
  rawPayload?: unknown
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase || !reference || !status) return false;

  const updateData: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };

  if (rawPayload) {
    updateData.raw_response = rawPayload;
  }

  const { error } = await supabase
    .from('transactions')
    .update(updateData)
    .eq('reference', reference);

  if (error) {
    console.error('[supabase] Gagal update status transaksi:', error);
    return false;
  }

  return true;
}
