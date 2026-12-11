import type { APIRoute } from 'astro';
import { getBelibayarChannels } from '../../../lib/belibayar';
import { getEnv } from '../../../lib/env';

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const runtimeEnv = locals.runtime?.env;
  const result = await getBelibayarChannels(runtimeEnv);
  const r2FileKey = getEnv('PRODUCT_R2_FILE_KEY', runtimeEnv);

  return new Response(
    JSON.stringify(
      {
        source: result.source,
        error: result.error || null,
        debug: result.debug,
        r2Debug: {
          hasR2Bucket: Boolean(runtimeEnv?.DOWNLOADS_BUCKET),
          hasR2FileKey: Boolean(r2FileKey),
          r2FileKey: r2FileKey || null,
          appBaseUrl: getEnv('APP_BASE_URL', runtimeEnv) || null,
          hasWebhookSecret: Boolean(getEnv('BELIBAYAR_WEBHOOK_SECRET', runtimeEnv)),
          hasDownloadTokenSecret: Boolean(getEnv('DOWNLOAD_TOKEN_SECRET', runtimeEnv)),
        },
        channelCount: result.channels.length,
        channels: result.channels,
      },
      null,
      2
    ),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
