import { createHmac, timingSafeEqual } from 'node:crypto';
import { getEnv, type RuntimeEnv } from './env';

function getTokenSecret(runtimeEnv?: RuntimeEnv): string {
  return (
    getEnv('DOWNLOAD_TOKEN_SECRET', runtimeEnv) ||
    getEnv('BELIBAYAR_WEBHOOK_SECRET', runtimeEnv) ||
    getEnv('BELIBAYAR_SECRET_KEY', runtimeEnv)
  );
}

export function createDownloadToken(reference: string, runtimeEnv?: RuntimeEnv): string {
  const secret = getTokenSecret(runtimeEnv);
  if (!secret || !reference) return '';
  return createHmac('sha256', secret).update(`download:${reference}`).digest('hex');
}

export function verifyDownloadToken(
  reference: string,
  providedToken: string,
  runtimeEnv?: RuntimeEnv
): boolean {
  const expected = createDownloadToken(reference, runtimeEnv);
  const provided = providedToken.trim().toLowerCase();
  if (!expected || !provided || expected.length !== provided.length) {
    return false;
  }
  return timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'));
}

export function buildSecureDownloadUrl(
  reference: string,
  fallbackOrigin: string,
  runtimeEnv?: RuntimeEnv
): string {
  const r2FileKey = getEnv('PRODUCT_R2_FILE_KEY', runtimeEnv);
  if (!r2FileKey) {
    return getEnv('PRODUCT_DOWNLOAD_URL', runtimeEnv);
  }

  const baseUrl = (
    getEnv('APP_BASE_URL', runtimeEnv) ||
    fallbackOrigin ||
    'https://link.webkite.online'
  ).replace(/\/+$/, '');
  const token = createDownloadToken(reference, runtimeEnv);
  if (!token) {
    return getEnv('PRODUCT_DOWNLOAD_URL', runtimeEnv);
  }

  return `${baseUrl}/api/download/${encodeURIComponent(reference)}?token=${encodeURIComponent(token)}`;
}
