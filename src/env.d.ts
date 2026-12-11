/// <reference types="astro/client" />

interface R2ObjectBodyLike {
  body: ReadableStream;
  size: number;
  etag?: string;
  httpMetadata?: {
    contentType?: string;
  };
}

interface R2BucketLike {
  get(key: string): Promise<R2ObjectBodyLike | null>;
}

type RuntimeEnv = Record<string, string | undefined> & {
  DOWNLOADS_BUCKET?: R2BucketLike;
};

interface CloudflareExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

declare namespace App {
  interface Locals {
    runtime?: {
      env?: RuntimeEnv;
      ctx?: CloudflareExecutionContext;
    };
  }
}
