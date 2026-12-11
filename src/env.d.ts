/// <reference types="astro/client" />

type RuntimeEnv = Record<string, string | undefined>;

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
