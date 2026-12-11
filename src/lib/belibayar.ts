import { createHmac } from 'node:crypto';
import { getEnv, type RuntimeEnv } from './env';

export type BelibayarMethod = 'qris' | 'ewallet' | 'virtual_account' | 'card';

export interface BelibayarChannel {
  code: string;
  name: string;
  method: BelibayarMethod | string;
  logo_url: string;
}

export interface BelibayarChannelGroup {
  id: string;
  label: string;
  channels: BelibayarChannel[];
}

interface BelibayarChannelsResponse {
  success: boolean;
  messages?: string;
  data?: {
    channels?: BelibayarChannel[];
  };
}

const RETAIL_CODES = new Set(['INDOMARET', 'ALFAMART']);

/**
 * Fallback daftar channel resmi sesuai dokumentasi Belibayar
 * saat kredensial .env belum diisi atau API belum dapat dijangkau.
 */
export const FALLBACK_BELIBAYAR_CHANNELS: BelibayarChannel[] = [
  { code: 'QRIS', name: 'QRIS', method: 'qris', logo_url: '' },
  { code: 'OVO', name: 'OVO', method: 'ewallet', logo_url: '' },
  { code: 'DANA', name: 'DANA', method: 'ewallet', logo_url: '' },
  { code: 'SPAY', name: 'ShopeePay', method: 'ewallet', logo_url: '' },
  { code: 'ASTRA', name: 'AstraPay', method: 'ewallet', logo_url: '' },
  { code: 'SC', name: 'SpeedCash', method: 'ewallet', logo_url: '' },
  { code: 'BCA', name: 'VA BCA', method: 'virtual_account', logo_url: '' },
  { code: 'BNI', name: 'VA BNI', method: 'virtual_account', logo_url: '' },
  { code: 'BRI', name: 'VA BRI', method: 'virtual_account', logo_url: '' },
  { code: 'MANDIRI', name: 'VA Mandiri', method: 'virtual_account', logo_url: '' },
  { code: 'PERMATA', name: 'VA Permata', method: 'virtual_account', logo_url: '' },
  { code: 'BSI', name: 'VA BSI', method: 'virtual_account', logo_url: '' },
  { code: 'MUAMALAT', name: 'VA Muamalat', method: 'virtual_account', logo_url: '' },
  { code: 'CIMB', name: 'VA CIMB Niaga', method: 'virtual_account', logo_url: '' },
  { code: 'SINARMAS', name: 'VA Sinarmas', method: 'virtual_account', logo_url: '' },
  { code: 'BNC', name: 'VA BNC', method: 'virtual_account', logo_url: '' },
  { code: 'MAYBANK', name: 'VA Maybank', method: 'virtual_account', logo_url: '' },
  { code: 'INDOMARET', name: 'Indomaret', method: 'virtual_account', logo_url: '' },
  { code: 'ALFAMART', name: 'Alfamart', method: 'virtual_account', logo_url: '' },
];

export function groupBelibayarChannels(channels: BelibayarChannel[]): BelibayarChannelGroup[] {
  const qris: BelibayarChannel[] = [];
  const ewallet: BelibayarChannel[] = [];
  const vaBank: BelibayarChannel[] = [];
  const retail: BelibayarChannel[] = [];
  const card: BelibayarChannel[] = [];

  for (const ch of channels) {
    if (ch.method === 'qris') {
      qris.push(ch);
    } else if (ch.method === 'ewallet') {
      ewallet.push(ch);
    } else if (ch.method === 'virtual_account') {
      if (RETAIL_CODES.has(ch.code.toUpperCase())) {
        retail.push(ch);
      } else {
        vaBank.push(ch);
      }
    } else if (ch.method === 'card') {
      card.push(ch);
    }
  }

  return [
    { id: 'qris', label: 'QRIS', channels: qris },
    { id: 'ewallet', label: 'E-Wallet', channels: ewallet },
    { id: 'virtual_account', label: 'Virtual Account Bank', channels: vaBank },
    { id: 'retail', label: 'Retail (Bayar di Kasir)', channels: retail },
    { id: 'card', label: 'Kartu Kredit / Debit', channels: card },
  ].filter((group) => group.channels.length > 0);
}

export interface BelibayarChargeInput {
  reference?: string;
  amount: number;
  method: BelibayarMethod | string;
  channel?: string;
  customerName: string;
  customerEmail: string;
  expiredTime?: number;
  callbackUrl?: string;
}

export interface BelibayarChargeData {
  reference: string;
  transaction_id: string;
  order_id?: string;
  payment_method: string;
  payment_channel?: string;
  amount: number;
  currency?: string;
  customer_name?: string;
  customer_email?: string;
  qr_content?: string;
  qr_url?: string;
  va_number?: string;
  checkout_url?: string;
  payment_url?: string;
  redirect_url?: string;
  deeplink?: string;
  status: string;
  expired_at?: number;
}

export interface BelibayarChargeResponse {
  success: boolean;
  messages?: string;
  code?: string;
  data?: BelibayarChargeData;
}

function getBelibayarConfig(runtimeEnv?: RuntimeEnv) {
  const apiKey = getEnv('BELIBAYAR_API_KEY', runtimeEnv);
  const secretKey = getEnv('BELIBAYAR_SECRET_KEY', runtimeEnv);
  const baseUrl = (getEnv('BELIBAYAR_BASE_URL', runtimeEnv) || 'https://api.belibayar.id').replace(
    /\/+$/,
    ''
  );
  const isSandbox = (getEnv('BELIBAYAR_SANDBOX', runtimeEnv) || 'false').toLowerCase() === 'true';
  const callbackUrl = getEnv('BELIBAYAR_CALLBACK_URL', runtimeEnv);

  return { apiKey, secretKey, baseUrl, isSandbox, callbackUrl };
}

export async function createBelibayarCharge(
  input: BelibayarChargeInput,
  runtimeEnv?: RuntimeEnv
): Promise<{
  ok: boolean;
  status: number;
  payload: BelibayarChargeResponse;
}> {
  const { apiKey, secretKey, baseUrl, isSandbox, callbackUrl } = getBelibayarConfig(runtimeEnv);

  if (!apiKey || !secretKey) {
    return {
      ok: false,
      status: 500,
      payload: {
        success: false,
        messages:
          'Kredensial Belibayar belum diatur di .env (BELIBAYAR_API_KEY & BELIBAYAR_SECRET_KEY).',
      },
    };
  }

  const reference =
    input.reference ||
    `WK-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const isQris = input.method === 'qris';
  const payMethod: Record<string, string> = isQris
    ? { method: 'qris' }
    : input.channel
      ? { method: input.method, channel: input.channel }
      : { method: input.method };

  const body: Record<string, unknown> = {
    reference,
    amount: Math.round(input.amount),
    pay_method: payMethod,
    customer_name: input.customerName,
    customer_email: input.customerEmail,
  };

  if (isQris) {
    body.static_qr = false;
  }
  if (input.expiredTime) {
    body.expired_time = input.expiredTime;
  }
  const effectiveCallback = input.callbackUrl || callbackUrl;
  if (effectiveCallback) {
    body.callback_url = effectiveCallback;
  }

  const rawBody = JSON.stringify(body);
  const signature = createHmac('sha256', secretKey).update(rawBody).digest('hex');
  const path = isSandbox ? '/direct/v1/sandbox/payment/charge' : '/direct/v1/payment/charge';

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
        'X-Signature': signature,
      },
      body: rawBody,
    });

    const data = (await response.json().catch(() => ({}))) as BelibayarChargeResponse;

    if (!response.ok || !data?.success) {
      return {
        ok: false,
        status: response.status || 400,
        payload: {
          success: false,
          code: data?.code,
          messages:
            data?.messages ||
            (response.status === 403
              ? 'Channel pembayaran ini belum diaktifkan di dashboard Belibayar.'
              : `Gagal membuat pembayaran (HTTP ${response.status}).`),
        },
      };
    }

    return {
      ok: true,
      status: response.status,
      payload: data,
    };
  } catch (error) {
    console.error('[belibayar] Charge error:', error);
    return {
      ok: false,
      status: 502,
      payload: {
        success: false,
        messages: 'Tidak dapat terhubung ke server Belibayar. Coba beberapa saat lagi.',
      },
    };
  }
}

export async function getBelibayarPaymentStatus(
  reference: string,
  runtimeEnv?: RuntimeEnv
): Promise<{
  ok: boolean;
  status: number;
  payload: BelibayarChargeResponse;
}> {
  const { apiKey, secretKey, baseUrl, isSandbox } = getBelibayarConfig(runtimeEnv);

  if (!apiKey || !secretKey) {
    return {
      ok: false,
      status: 500,
      payload: {
        success: false,
        messages: 'Kredensial Belibayar belum diatur di .env.',
      },
    };
  }

  const encodedRef = encodeURIComponent(reference);
  const path = isSandbox
    ? `/direct/v1/sandbox/payment/status/${encodedRef}`
    : `/direct/v1/payment/status/${encodedRef}`;
  const signature = createHmac('sha256', secretKey).update(path).digest('hex');

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'GET',
      headers: {
        'X-Api-Key': apiKey,
        'X-Signature': signature,
      },
    });

    const data = (await response.json().catch(() => ({}))) as BelibayarChargeResponse;

    if (!response.ok || !data?.success) {
      return {
        ok: false,
        status: response.status || 400,
        payload: {
          success: false,
          code: data?.code,
          messages: data?.messages || `Gagal memeriksa status pembayaran (HTTP ${response.status}).`,
        },
      };
    }

    return {
      ok: true,
      status: response.status,
      payload: data,
    };
  } catch (error) {
    console.error('[belibayar] Inquiry status error:', error);
    return {
      ok: false,
      status: 502,
      payload: {
        success: false,
        messages: 'Tidak dapat terhubung ke server Belibayar.',
      },
    };
  }
}

export async function getBelibayarChannels(runtimeEnv?: RuntimeEnv): Promise<{
  channels: BelibayarChannel[];
  groups: BelibayarChannelGroup[];
  source: 'api' | 'fallback';
  error?: string;
  debug: {
    hasApiKey: boolean;
    hasSecretKey: boolean;
    baseUrl: string;
    isSandbox: boolean;
    path: string;
  };
}> {
  const { apiKey, secretKey, baseUrl, isSandbox } = getBelibayarConfig(runtimeEnv);
  const path = isSandbox ? '/direct/v1/sandbox/channels' : '/direct/v1/channels';
  const debug = {
    hasApiKey: Boolean(apiKey),
    hasSecretKey: Boolean(secretKey),
    baseUrl,
    isSandbox,
    path,
  };

  if (!apiKey || !secretKey) {
    return {
      channels: FALLBACK_BELIBAYAR_CHANNELS,
      groups: groupBelibayarChannels(FALLBACK_BELIBAYAR_CHANNELS),
      source: 'fallback',
      error: 'BELIBAYAR_API_KEY atau BELIBAYAR_SECRET_KEY kosong di runtime environment.',
      debug,
    };
  }

  const signature = createHmac('sha256', secretKey).update(path).digest('hex');

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'GET',
      headers: {
        'X-Api-Key': apiKey,
        'X-Signature': signature,
      },
    });

    const rawText = await response.text();
    let payload: BelibayarChannelsResponse | null = null;
    try {
      payload = JSON.parse(rawText) as BelibayarChannelsResponse;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const errMsg = `HTTP ${response.status}: ${payload?.messages || rawText.slice(0, 200)}`;
      console.warn('[belibayar] Channels API error:', errMsg);
      return {
        channels: FALLBACK_BELIBAYAR_CHANNELS,
        groups: groupBelibayarChannels(FALLBACK_BELIBAYAR_CHANNELS),
        source: 'fallback',
        error: errMsg,
        debug,
      };
    }

    const channels = payload?.data?.channels;

    if (payload?.success && Array.isArray(channels) && channels.length > 0) {
      return {
        channels,
        groups: groupBelibayarChannels(channels),
        source: 'api',
        debug,
      };
    }

    return {
      channels: FALLBACK_BELIBAYAR_CHANNELS,
      groups: groupBelibayarChannels(FALLBACK_BELIBAYAR_CHANNELS),
      source: 'fallback',
      error: payload?.messages || 'API mengembalikan daftar channel kosong.',
      debug,
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.warn('[belibayar] Gagal mengambil channel dari API, menggunakan fallback:', errMsg);
    return {
      channels: FALLBACK_BELIBAYAR_CHANNELS,
      groups: groupBelibayarChannels(FALLBACK_BELIBAYAR_CHANNELS),
      source: 'fallback',
      error: errMsg,
      debug,
    };
  }
}
