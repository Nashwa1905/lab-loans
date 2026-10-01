import { createSelector } from '@reduxjs/toolkit';
import { labApi } from './labApi';
import type { RootState } from './index';
import type { Loan, Tool } from '../types';

const selectToolsResult = labApi.endpoints.getTools.select(undefined);
const selectLoansResult = labApi.endpoints.getLoans.select(undefined);

export const selectTools = (state: RootState): Tool[] | undefined =>
  selectToolsResult(state).data;

export const selectLoans = (state: RootState): Loan[] | undefined =>
  selectLoansResult(state).data;

// createSelector hanya menghitung ulang saat `tools` berubah referensinya,
// jadi tidak menyaring ulang seluruh array tiap render.
export const selectAvailableCount = createSelector([selectTools], (tools) =>
  (tools ?? []).filter((t) => t.available).length,
);

export const selectAvailableTools = createSelector([selectTools], (tools) =>
  (tools ?? []).filter((t) => t.available),
);

export const selectOperator = (state: RootState) => state.lab.operator;