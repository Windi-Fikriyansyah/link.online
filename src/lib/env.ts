export type RuntimeEnv = Record<string, unknown>;

/**
 * Akses statis agar Vite/Astro dapat membaca variabel dari .env lokal maupun build-time.
 */
function getStaticMetaEnv(key: string): string | undefined {
  switch (key) {
    case 'BELIBAYAR_BASE_URL':
      return import.meta.env.BELIBAYAR_BASE_URL;
    case 'BELIBAYAR_API_KEY':
      return import.meta.env.BELIBAYAR_API_KEY;
    case 'BELIBAYAR_SECRET_KEY':
      return import.meta.env.BELIBAYAR_SECRET_KEY;
    case 'BELIBAYAR_WEBHOOK_SECRET':
      return import.meta.env.BELIBAYAR_WEBHOOK_SECRET;
    case 'BELIBAYAR_SANDBOX':
      return import.meta.env.BELIBAYAR_SANDBOX;
    case 'BELIBAYAR_CALLBACK_URL':
      return import.meta.env.BELIBAYAR_CALLBACK_URL;
    case 'SUPABASE_URL':
      return import.meta.env.SUPABASE_URL;
    case 'SUPABASE_SERVICE_ROLE_KEY':
      return import.meta.env.SUPABASE_SERVICE_ROLE_KEY;
    case 'RESEND_API_KEY':
      return import.meta.env.RESEND_API_KEY;
    case 'RESEND_FROM_EMAIL':
      return import.meta.env.RESEND_FROM_EMAIL;
    case 'PRODUCT_DOWNLOAD_URL':
      return import.meta.env.PRODUCT_DOWNLOAD_URL;
    case 'PRODUCT_R2_FILE_KEY':
      return import.meta.env.PRODUCT_R2_FILE_KEY;
    case 'APP_BASE_URL':
      return import.meta.env.APP_BASE_URL;
    case 'DOWNLOAD_TOKEN_SECRET':
      return import.meta.env.DOWNLOAD_TOKEN_SECRET;
    default:
      return undefined;
  }
}

/**
 * Membaca environment variable secara aman di Cloudflare Workers (locals.runtime.env),
 * Node/nodejs_compat (process.env), maupun lokal (.env via import.meta.env statis).
 */
export function getEnv(key: string, runtimeEnv?: RuntimeEnv): string {
  const fromRuntime = runtimeEnv?.[key];
  if (typeof fromRuntime === 'string' && fromRuntime.trim() !== '') {
    return fromRuntime.trim();
  }

  if (typeof process !== 'undefined' && process.env) {
    const fromProcess = process.env[key];
    if (typeof fromProcess === 'string' && fromProcess.trim() !== '') {
      return fromProcess.trim();
    }
  }

  const fromMeta = getStaticMetaEnv(key);
  if (typeof fromMeta === 'string' && fromMeta.trim() !== '') {
    return fromMeta.trim();
  }

  return '';
}
