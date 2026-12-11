import type { APIRoute } from 'astro';
import { getBelibayarChannels } from '../../../lib/belibayar';

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const runtimeEnv = locals.runtime?.env;
  const result = await getBelibayarChannels(runtimeEnv);

  return new Response(
    JSON.stringify(
      {
        source: result.source,
        error: result.error || null,
        debug: result.debug,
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
