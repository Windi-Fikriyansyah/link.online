export type RuntimeEnv = Record<string, string | undefined>;

/**
 * Membaca environment variable secara aman di Cloudflare Workers (locals.runtime.env)
 * maupun lokal/Node (import.meta.env & process.env).
 */
export function getEnv(key: string, runtimeEnv?: RuntimeEnv): string {
  const fromRuntime = runtimeEnv?.[key];
  if (typeof fromRuntime === 'string' && fromRuntime.trim() !== '') {
    return fromRuntime.trim();
  }

  const fromMeta = (import.meta.env as Record<string, unknown> | undefined)?.[key];
  if (typeof fromMeta === 'string' && fromMeta.trim() !== '') {
    return fromMeta.trim();
  }

  if (typeof process !== 'undefined' && process.env) {
    const fromProcess = process.env[key];
    if (typeof fromProcess === 'string' && fromProcess.trim() !== '') {
      return fromProcess.trim();
    }
  }

  return '';
}
