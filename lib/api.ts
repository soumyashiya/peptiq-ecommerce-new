/**
 * Client for the Central Order Management microservice.
 * Base URL and endpoint contracts: see user-order-api-new.md.
 */
import { brand } from '@/lib/content';

export const API_BASE =
  'https://www.microservices.tech';
  // 'http://localhost:5003';
const TOKEN_KEY = 'peptiq-token';

/* ── JWT storage ─────────────────────────────────────────────────────────── */

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token: string) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
};

export const clearToken = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

/* ── Error normalization ─────────────────────────────────────────────────── */

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

const messageFromBody = (body: unknown, fallback: string): string => {
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if (typeof b.error === 'string') return b.error;
    if (typeof b.message === 'string') return b.message;
  }
  return fallback;
};

/* ── Core fetch wrapper ──────────────────────────────────────────────────── */

type ApiInit = Omit<RequestInit, 'body'> & {
  /** JSON body — serialized automatically. */
  json?: unknown;
  /** Multipart form body — pass a FormData instance as-is. */
  form?: FormData;
  /** Attach the JWT (if one is stored). Defaults to true when a token exists. */
  auth?: boolean;
};

export async function apiFetch<T = unknown>(path: string, init: ApiInit = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers = new Headers(init.headers);

  /*
   * Names the storefront on every call, so anything the service brands —
   * order confirmation, password reset, the newsletter welcome — comes out as
   * Peptiq rather than falling back to Alluvi.
   *
   * Set here rather than per call site because the brand matters to more
   * endpoints than the three that send mail today, and a new endpoint should
   * not have to remember it.
   *
   * `brand.domain` is the storefront key the order service issued for this
   * site, not its public URL — see the note there. A storefront built from
   * this codebase changes it in one place and nowhere else.
   * A caller that passes its own X-Storefront wins.
   */
  if (!headers.has('X-Storefront')) headers.set('X-Storefront', brand.domain);

  const wantAuth = init.auth ?? true;
  if (wantAuth) {
    const token = getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  let body: BodyInit | undefined;
  if (init.form) {
    body = init.form; // do NOT set Content-Type; the browser adds the boundary
  } else if (init.json !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(init.json);
  }

  const res = await fetch(url, { ...init, headers, body });

  const contentType = res.headers.get('content-type') || '';
  const parsed: unknown = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    throw new ApiError(messageFromBody(parsed, `Request failed (${res.status})`), res.status, parsed);
  }

  return parsed as T;
}

/* ── Manual payment capture ──────────────────────────────────────────────── */
/*
 * Bank-transfer orders email the customer a link containing an opaque token.
 * That token is the only credential these three endpoints accept — there is no
 * Authorization header involved — so every call here passes `auth: false`.
 * See API_DOCUMENTATION §8.
 */

export type CaptureBank = {
  payeeName: string;
  sortCode: string;
  accountNumber: string;
  reference: string;
};

export type CaptureValidateResponse = {
  ok: true;
  order: Record<string, unknown>;
  items: Record<string, unknown>[];
  payments: Record<string, unknown>[];
  /** True only when no promo is applied yet and the order has no bundle item. */
  allowPromo: boolean;
  bank: CaptureBank;
};

export type CaptureApplyPromoResponse = {
  ok: true;
  promoCode: string;
  promoDiscountPercent: number;
  discountAmount: number;
  total: number;
};

/** `received` = approved · `rejected` · `pending` = verifier unavailable. */
export type CapturePaymentStatus = 'received' | 'rejected' | 'pending';

export type CaptureUploadResponse = {
  ok: true;
  screenshotUrl: string;
  screenshotFilename: string;
  verification: unknown;
  payment_status: CapturePaymentStatus;
  /** Present when payment_status is `pending`. */
  verification_error?: string;
};

export const paymentCapture = {
  /** Token failures come back as 400 *or* 404 — treat both as an invalid link. */
  validate: (token: string) =>
    apiFetch<CaptureValidateResponse>('/api/payment-capture/validate', {
      method: 'POST',
      json: { token },
      auth: false,
    }),

  applyPromo: (token: string, promoCode: string) =>
    apiFetch<CaptureApplyPromoResponse>('/api/payment-capture/apply-promo', {
      method: 'POST',
      json: { token, promoCode },
      auth: false,
    }),

  /**
   * Multipart upload — the file field must be named `paymentScreenshot`
   * (max 25 MB). A 200 does NOT mean approved: read `payment_status`.
   */
  upload: (token: string, file: File) => {
    const form = new FormData();
    form.append('token', token);
    form.append('paymentScreenshot', file);
    return apiFetch<CaptureUploadResponse>('/api/payment-capture/upload', {
      method: 'POST',
      form,
      auth: false,
    });
  },
};
