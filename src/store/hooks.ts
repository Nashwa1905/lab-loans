import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';
// Pakai ini, bukan useDispatch/useSelector polos, supaya `state` dan `dispatch` bertipe lengkap.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();