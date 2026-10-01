import { describe, expect, it } from 'vitest';
import { errorMessage, errorStatus } from './client';

describe('errorMessage', () => {
  it('mengambil pesan string dari error.data.message (bentuk fetchBaseQuery)', () => {
    const error = {
      status: 409,
      data: { statusCode: 409, message: 'Osiloskop Rigol sedang dipinjam oleh Sari' },
    };
    expect(errorMessage(error, 'fallback')).toBe('Osiloskop Rigol sedang dipinjam oleh Sari');
  });

  it('menggabungkan array message dari validasi 400', () => {
    const error = { status: 400, data: { statusCode: 400, message: ['toolId must be an integer number'] } };
    expect(errorMessage(error, 'fallback')).toBe('toolId must be an integer number');
  });

  it('memakai fallback kalau server tidak mengirim pesan', () => {
    expect(errorMessage({ status: 500, data: null }, 'Gagal menyimpan alat')).toBe(
      'Gagal menyimpan alat',
    );
  });

  it('menangani string langsung dan nilai null', () => {
    expect(errorMessage('Jaringan gagal')).toBe('Jaringan gagal');
    expect(errorMessage(null, 'fallback')).toBe('fallback');
    expect(errorMessage(undefined, 'fallback')).toBe('fallback');
  });
});

describe('errorStatus', () => {
  it('mengembalikan status HTTP dari error', () => {
    expect(errorStatus({ status: 401, data: { message: 'x-user wajib diisi' } })).toBe(401);
  });

  it('mengembalikan undefined untuk error non-HTTP', () => {
    expect(errorStatus({ status: 'FETCH_ERROR' })).toBeUndefined();
    expect(errorStatus('boom')).toBeUndefined();
  });
});