/// <reference types="astro/client" />
declare global {
interface Env {
  DB: D1Database;
  MEDIA?: R2Bucket;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD: string;
  SESSION_SECRET: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM: string;
  SITE_URL: string;
  SITE_ACCESS_CODE: string;
}

type PagesFunction<E = Env> = (context: { request: Request; env: E; params: Record<string, string>; waitUntil(promise: Promise<unknown>): void; next(input?: Request | string, init?: RequestInit): Promise<Response>; data: Record<string, unknown> }) => Response | Promise<Response>;
}
export {};
