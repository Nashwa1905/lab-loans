import type { ApiErrorBody } from '../types';

/**
 * Satu-satunya sumber base URL. Isi lewat env: VITE_API_URL=http://localhost:3000
 * Nilai default dipakai supaya `npm run dev` tetap jalan tanpa file .env.
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** Header wajib untuk endpoint yang mencatat aktivitas petugas. */
export const USER_HEADER = 'x-user';

interface FetchErrorShape {
  status?: number | string;
  data?: ApiErrorBody | string;
  message?: unknown;
  error?: unknown;
}

function messageFromBody(body: ApiErrorBody | string | undefined): string | undefined {
  if (typeof body === 'string') return body.trim() || undefined;
  const message = body?.message;
  // 400 validasi mengirim array; 409/401/404 mengirim string.
  if (Array.isArray(message)) {
    const joined = message.filter(Boolean).join(', ');
    return joined || undefined;
  }
  if (typeof message === 'string') return message.trim() || undefined;
  return undefined;
}

/**
 * Ubah error dari fetchBaseQuery (`{ status, data }`) menjadi string siap tampil.
 * Pesan dari server dipakai apa adanya; `fallback` hanya untuk kasus tanpa pesan.
 */
export function errorMessage(error: unknown, fallback = 'Terjadi kesalahan'): string {
  if (typeof error === 'string' && error.trim()) return error;
  if (error && typeof error === 'object') {
    const shape = error as FetchErrorShape;
    return messageFromBody(shape.data) ?? messageFromBody(shape.message as ApiErrorBody) ?? fallback;
  }
  return fallback;
}

/** Status HTTP dari error fetchBaseQuery, atau undefined kalau bukan error HTTP. */
export function errorStatus(error: unknown): number | undefined {
  if (error && typeof error === 'object') {
    const status = (error as FetchErrorShape).status;
    if (typeof status === 'number') return status;
  }
  return undefined;
}