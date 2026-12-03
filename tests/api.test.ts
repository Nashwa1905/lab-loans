import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { labApi } from '../src/store/labApi';
import type { Loan, Tool } from '../src/types';

/**
 * Test integrasi lapis API tanpa backend: `fetch` diganti fungsi palsu yang
 * merekam request dan membalas JSON. Ini menguji hal yang tidak bisa diuji reducer:
 * URL, query string, header x-user, dan bentuk parsing untuk DELETE 204.
 */
type Call = { url: string; method: string; headers: Headers; body?: string };

let calls: Call[] = [];
let tools: Tool[] = [{ id: 1, code: 'OSC-01', name: 'Osiloskop Rigol', available: true }];
let loans: Loan[] = [];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function stubFetch(handler: (call: Call) => Response) {
  vi.stubGlobal('fetch', async (input: Request | string | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : new Request(input, init);
    const call: Call = {
      url: request.url,
      method: request.method,
      headers: new Headers(request.headers),
      body: request.method === 'GET' ? undefined : await request.clone().text(),
    };
    calls.push(call);
    return handler(call);
  });
}

function makeStore() {
  return configureStore({
    reducer: { [labApi.reducerPath]: labApi.reducer },
    middleware: (g) => g().concat(labApi.middleware),
  });
}

const base = 'http://localhost:3000';

beforeEach(() => {
  calls = [];
  tools = [{ id: 1, code: 'OSC-01', name: 'Osiloskop Rigol', available: true }];
  loans = [];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('labApi', () => {
  it('GET /tools memakai base URL dari VITE_API_URL', async () => {
    stubFetch(() => json(tools));
    const store = makeStore();
    const result = await store
      .dispatch(labApi.endpoints.getTools.initiate(undefined, { subscribe: false }))
      .unwrap();

    expect(result).toEqual(tools);
    expect(calls[0].url).toBe(`${base}/tools`);
    expect(calls[0].method).toBe('GET');
  });

  it('?open=1 dikirim sebagai string "1", bukan boolean', async () => {
    stubFetch(() => json(loans));
    const store = makeStore();
    await store
      .dispatch(labApi.endpoints.getLoans.initiate({ open: true }, { subscribe: false }))
      .unwrap();

    expect(calls[0].url).toBe(`${base}/loans?open=1`);
  });

  it('tanpa filter, GET /loans tidak membawa query string', async () => {
    stubFetch(() => json(loans));
    const store = makeStore();
    await store
      .dispatch(labApi.endpoints.getLoans.initiate(undefined, { subscribe: false }))
      .unwrap();

    expect(calls[0].url).toBe(`${base}/loans`);
  });

  it('borrower dikirim ke server, bukan disaring di sisi klien', async () => {
    stubFetch(() => json(loans));
    const store = makeStore();
    await store
      .dispatch(labApi.endpoints.getLoans.initiate({ borrower: 'Sari' }, { subscribe: false }))
      .unwrap();

    expect(calls[0].url).toBe(`${base}/loans?borrower=Sari`);
  });

  it('borrower digabung dengan open, dan di-encode', async () => {
    stubFetch(() => json(loans));
    const store = makeStore();
    await store
      .dispatch(
        labApi.endpoints.getLoans.initiate(
          { open: true, borrower: 'Sari & Budi' },
          { subscribe: false },
        ),
      )
      .unwrap();

    expect(calls[0].url).toBe(`${base}/loans?open=1&borrower=Sari+%26+Budi`);
  });

  it('borrower kosong tidak menambah query string', async () => {
    stubFetch(() => json(loans));
    const store = makeStore();
    await store
      .dispatch(labApi.endpoints.getLoans.initiate({ borrower: '   ' }, { subscribe: false }))
      .unwrap();

    expect(calls[0].url).toBe(`${base}/loans`);
  });

  it('POST /loans mengirim body tanpa operator dan header x-user', async () => {
    const loan: Loan = {
      id: 7,
      toolId: 1,
      toolName: 'Osiloskop Rigol',
      borrower: 'Budi',
      startedAt: '2026-09-29T08:00:00.000Z',
      returnedAt: null,
      note: null,
      recordedBy: 'Rina',
      returnedBy: null,
    };
    stubFetch(() => json(loan, 201));
    const store = makeStore();
    const result = await store
      .dispatch(
        labApi.endpoints.borrowTool.initiate({
          toolId: 1,
          borrower: 'Budi',
          operator: 'Rina',
        }),
      )
      .unwrap();

    expect(result).toEqual(loan);
    expect(calls[0].method).toBe('POST');
    expect(calls[0].headers.get('x-user')).toBe('Rina');
  });

  it('POST /loans tidak mengirim operator di body', async () => {
    stubFetch(() => json({ id: 7 }, 201));
    const store = makeStore();
    await store
      .dispatch(
        labApi.endpoints.borrowTool.initiate({
          toolId: 3,
          borrower: 'Budi',
          note: 'Untuk praktikum',
          operator: 'Rina',
        }),
      )
      .unwrap();

    // operator hanya lewat header; body harus tetap mengikuti DTO backend.
    expect(JSON.parse(calls[0].body as string)).toEqual({
      toolId: 3,
      borrower: 'Budi',
      note: 'Untuk praktikum',
    });
  });

  it('PUT /loans/:id/return mengirim x-user dan URL yang benar', async () => {
    stubFetch(() => json({ id: 7 }));
    const store = makeStore();
    await store
      .dispatch(labApi.endpoints.returnLoan.initiate({ id: 7, operator: 'Rina' }))
      .unwrap();

    expect(calls[0].method).toBe('PUT');
    expect(calls[0].url).toBe(`${base}/loans/7/return`);
    expect(calls[0].headers.get('x-user')).toBe('Rina');
  });

  it('DELETE /tools/:id menangani 204 tanpa body', async () => {
    // 204 tanpa body akan gagal di-parsing sebagai JSON kalau responseHandler tidak diubah.
    stubFetch(() => new Response(null, { status: 204 }));
    const store = makeStore();
    // 204 tidak punya body, jadi hasil mutation memang undefined.
    const result = await store.dispatch(labApi.endpoints.deleteTool.initiate(1)).unwrap();

    expect(calls[0].method).toBe('DELETE');
    expect(calls[0].url).toBe(`${base}/tools/1`);
    expect(result).toBeUndefined();
  });

  it('409 diteruskan apa adanya supaya pesan server bisa ditampilkan', async () => {
    stubFetch(() =>
      json({ statusCode: 409, message: 'Osiloskop Rigol sedang dipinjam oleh Sari' }, 409),
    );
    const store = makeStore();
    const err = await store
      .dispatch(labApi.endpoints.borrowTool.initiate({ toolId: 1, borrower: 'Budi', operator: 'Rina' }))
      .unwrap()
      .catch((e: unknown) => e);

    expect(err).toMatchObject({
      status: 409,
      data: { message: 'Osiloskop Rigol sedang dipinjam oleh Sari' },
    });
  });
});