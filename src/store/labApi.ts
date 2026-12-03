import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL, USER_HEADER } from '../api/client';
import type { BorrowInput, CreateToolInput, Loan, Tool } from '../types';

interface LoansQuery {
  open?: boolean;
  borrower?: string;
}

export const labApi = createApi({
  reducerPath: 'labApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
  }),
  tagTypes: ['Tool', 'Loan'],
  endpoints: (build) => ({
    getTools: build.query<Tool[], void>({
      query: () => '/tools',
      providesTags: (result) => [
        { type: 'Tool' as const, id: 'LIST' },
        ...(result ?? []).map((tool) => ({ type: 'Tool' as const, id: tool.id })),
      ],
    }),
    getTool: build.query<Tool, number>({
      query: (id) => `/tools/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Tool' as const, id }],
    }),
    createTool: build.mutation<Tool, CreateToolInput>({
      query: (body) => ({ url: '/tools', method: 'POST', body }),
      // Setelah create, daftar alat ditarik ulang dari server (bukan optimistic update).
      invalidatesTags: ['Tool'],
    }),
    deleteTool: build.mutation<void, number>({
      // DELETE balas 204 tanpa body; parsing JSON akan gagal, jadi response-nya teks kosong.
      query: (id) => ({ url: `/tools/${id}`, method: 'DELETE', responseHandler: 'text' }),
      // responseHandler 'text' mengembalikan '' untuk body kosong; dinormalkan ke undefined
      // supaya tipe void di endpoint ini benar.
      transformResponse: () => undefined,
      invalidatesTags: ['Tool', 'Loan'],
    }),
    // Backend mem-parsing open sebagai string "1", bukan boolean, dan borrower sebagai teks.
    // `borrower` bisa digabung dengan `open`; keduanya difilter di server.
    getLoans: build.query<Loan[], LoansQuery | undefined>({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg?.open) params.set('open', '1');
        const borrower = arg?.borrower?.trim();
        if (borrower) params.set('borrower', borrower);
        const query = params.toString();
        return query ? `/loans?${query}` : '/loans';
      },
      providesTags: (result) => [
        { type: 'Loan' as const, id: 'LIST' },
        ...(result ?? []).map((loan) => ({ type: 'Loan' as const, id: loan.id })),
      ],
    }),
    borrowTool: build.mutation<Loan, BorrowInput & { operator: string }>({
      query: ({ operator, ...body }) => ({
        url: '/loans',
        method: 'POST',
        body,
        headers: { [USER_HEADER]: operator },
      }),
      invalidatesTags: ['Tool', 'Loan'],
    }),
    returnLoan: build.mutation<Loan, { id: number; operator: string }>({
      query: ({ id, operator }) => ({
        url: `/loans/${id}/return`,
        method: 'PUT',
        headers: { [USER_HEADER]: operator },
      }),
      invalidatesTags: ['Tool', 'Loan'],
    }),
  }),
});

export const {
  useGetToolsQuery,
  useGetToolQuery,
  useCreateToolMutation,
  useDeleteToolMutation,
  useGetLoansQuery,
  useBorrowToolMutation,
  useReturnLoanMutation,
} = labApi;