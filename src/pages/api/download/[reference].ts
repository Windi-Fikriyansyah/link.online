import type { APIRoute } from 'astro';
import { getEnv } from '../../../lib/env';
import { verifyDownloadToken } from '../../../lib/download';
import { getTransactionByReference } from '../../../lib/supabase';

export const prerender = false;

export const GET: APIRoute = async ({ params, url, locals }) => {
  const runtimeEnv = locals.runtime?.env;
  const reference = String(params.reference || '').trim();
  const token = String(url.searchParams.get('token') || '').trim();

  if (!reference || !token) {
    return new Response('Link unduhan tidak valid.', { status: 400 });
  }

  // 1. Verifikasi tanda tangan token download (hanya ada di email pembeli)
  if (!verifyDownloadToken(reference, token, runtimeEnv)) {
    return new Response('Token unduhan tidak valid atau ditolak.', { status: 403 });
  }

  // 2. Verifikasi status transaksi di Supabase harus benar-benar PAID
  const tx = await getTransactionByReference(reference, runtimeEnv);
  const paidStatuses = ['paid', 'success', 'settled', 'completed'];

  if (!tx || !paidStatuses.includes(String(tx.status || '').toLowerCase())) {
    return new Response('Transaksi belum lunas atau tidak ditemukan.', { status: 403 });
  }

  // 3. Ambil file dari Private Cloudflare R2 Bucket
  const fileKey = getEnv('PRODUCT_R2_FILE_KEY', runtimeEnv);
  const bucket = runtimeEnv?.DOWNLOADS_BUCKET;

  if (!bucket || !fileKey) {
    return new Response(
      'File unduhan belum dikonfigurasi di Cloudflare R2 (binding DOWNLOADS_BUCKET / PRODUCT_R2_FILE_KEY).',
      { status: 503 }
    );
  }

  const object = await bucket.get(fileKey);
  if (!object) {
    return new Response('File aplikasi tidak ditemukan di penyimpanan R2.', { status: 404 });
  }

  const fileName = fileKey.split('/').pop() || 'aplikasi.zip';
  const headers = new Headers();
  headers.set(
    'Content-Type',
    object.httpMetadata?.contentType || 'application/octet-stream'
  );
  headers.set('Content-Disposition', `attachment; filename="${fileName.replace(/"/g, '')}"`);
  if (typeof object.size === 'number') {
    headers.set('Content-Length', String(object.size));
  }
  headers.set('Cache-Control', 'private, no-store');

  return new Response(object.body, {
    status: 200,
    headers,
  });
};
