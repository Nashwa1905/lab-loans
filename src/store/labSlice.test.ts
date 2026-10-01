import { describe, expect, it } from 'vitest';
import labReducer, { clearError, pushError, setOperator } from './labSlice';

function state(overrides: Partial<Parameters<typeof labReducer>[0]> = {}) {
  return { operator: '', error: null, ...overrides };
}

describe('labSlice', () => {
  it('menyimpan nama petugas untuk header x-user', () => {
    const after = labReducer(state(), setOperator('Rina'));
    expect(after.operator).toBe('Rina');
  });

  it('menyimpan pesan error dari pushError', () => {
    const after = labReducer(state(), pushError('Osiloskop Rigol sedang dipinjam oleh Sari'));
    expect(after.error).toBe('Osiloskop Rigol sedang dipinjam oleh Sari');
  });

  it('membersihkan error saat clearError', () => {
    const after = labReducer(state({ error: 'Boom' }), clearError());
    expect(after.error).toBeNull();
  });
});