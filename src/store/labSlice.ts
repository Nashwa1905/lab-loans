import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * Setelah migrasi ke RTK Query, server data tidak lagi lewat slice ini:
 * status loading dan error setiap request sudah punya sendiri (isLoading, error).
 * Yang tersisa di sini hanya state UI lintas komponen: nama petugas untuk
 * header x-user, dan pesan error global beserta tombol penutupnya.
 */
interface LabState {
  operator: string;
  error: string | null;
}

const initialState: LabState = {
  operator: '',
  error: null,
};

const labSlice = createSlice({
  name: 'lab',
  initialState,
  reducers: {
    setOperator(state, action: PayloadAction<string>) {
      state.operator = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    pushError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
  },
});

export const { setOperator, clearError, pushError } = labSlice.actions;
export default labSlice.reducer;