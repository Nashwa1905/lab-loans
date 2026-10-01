import { configureStore } from '@reduxjs/toolkit';
import { labApi } from './labApi';
import labReducer from './labSlice';

export const store = configureStore({
  reducer: {
    lab: labReducer,
    [labApi.reducerPath]: labApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(labApi.middleware),
});

// Tipe diturunkan dari store itu sendiri, jadi tidak perlu ditulis manual.
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;