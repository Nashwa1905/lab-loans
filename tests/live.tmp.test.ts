import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { labApi } from '../src/store/labApi';
import { errorMessage } from '../src/api/client';

// Dibuat untuk verifikasi lokal terhadap stub backend di localhost:3000.
function makeStore() {
  return configureStore({
    reducer: { [labApi.reducerPath]: labApi.reducer },
    middleware: (g) => g().concat(labApi.middleware),
  });
}

describe('live', () => {
  it('alur utama', async () => {
    const store = makeStore();

    const tools = await store
      .dispatch(labApi.endpoints.getTools.initiate(undefined, { subscribe: false, forceRefetch: true }))
      .unwrap();
    expect(tools.length).toBeGreaterThan(0);

    const created = await store
      .dispatch(labApi.endpoints.createTool.initiate({ code: 'TST-01', name: 'Alat Uji' }))
      .unwrap();
    expect(created.code).toBe('TST-01');

    const dup = await store
      .dispatch(labApi.endpoints.createTool.initiate({ code: 'TST-01', name: 'Duplikat' }))
      .unwrap()
      .catch((e: unknown) => e);
    expect(errorMessage(dup, 'x')).toContain('sudah dipakai');

    const noAuth = await store
      .dispatch(labApi.endpoints.borrowTool.initiate({ toolId: created.id, borrower: 'Budi', operator: '' }))
      .unwrap()
      .catch((e: unknown) => e);
    expect((noAuth as { status: number }).status).toBe(401);

    const loan = await store
      .dispatch(labApi.endpoints.borrowTool.initiate({ toolId: created.id, borrower: 'Budi', operator: 'Rina' }))
      .unwrap();
    expect(loan.borrower).toBe('Budi');
    expect(loan.recordedBy).toBe('Rina');

    const conflict = await store
      .dispatch(labApi.endpoints.borrowTool.initiate({ toolId: created.id, borrower: 'Sari', operator: 'Rina' }))
      .unwrap()
      .catch((e: unknown) => e);
    expect((conflict as { status: number }).status).toBe(409);
    expect(errorMessage(conflict, 'x')).toContain('sedang dipinjam oleh Budi');

    const open = await store
      .dispatch(labApi.endpoints.getLoans.initiate({ open: true }, { subscribe: false, forceRefetch: true }))
      .unwrap();
    expect(open.some((l) => l.id === loan.id)).toBe(true);

    const returned = await store
      .dispatch(labApi.endpoints.returnLoan.initiate({ id: loan.id, operator: 'Dimas' }))
      .unwrap();
    expect(returned.returnedBy).toBe('Dimas');
    const returnedAt = returned.returnedAt;
    await new Promise((r) => setTimeout(r, 50));
    const again = await store
      .dispatch(labApi.endpoints.returnLoan.initiate({ id: loan.id, operator: 'Dimas' }))
      .unwrap();
    expect(again.returnedAt).toBe(returnedAt);

    const del = await store.dispatch(labApi.endpoints.deleteTool.initiate(created.id)).unwrap();
    expect(del).toBeUndefined();
  });
});