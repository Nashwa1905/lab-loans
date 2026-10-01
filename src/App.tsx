import { AddToolForm } from './components/AddToolForm';
import { BorrowForm } from './components/BorrowForm';
import { LoanList } from './components/LoanList';
import { ToolTable } from './components/ToolTable';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { clearError, setOperator } from './store/labSlice';

// Tidak ada useEffect/dispatch fetch lagi: tiap komponen yang butuh data memanggil
// hook RTK Query-nya sendiri, dan middleware fetching yang mengatur cache & re-fetch.
export default function App() {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.lab.error);
  const operator = useAppSelector((state) => state.lab.operator);

  return (
    <main>
      <h1>Peminjaman Alat Lab</h1>

      {error && (
        <div role="alert" style={{ color: 'crimson' }}>
          <span>{error}</span>
          <button type="button" onClick={() => dispatch(clearError())} aria-label="Tutup pesan">
            ✕
          </button>
        </div>
      )}

      <label>
        Petugas:{' '}
        <input
          value={operator}
          onChange={(e) => dispatch(setOperator(e.target.value))}
          placeholder="Nama petugas"
        />
      </label>

      <h2>Tambah alat</h2>
      <AddToolForm />

      <h2>Pinjam alat</h2>
      <BorrowForm />

      <h2>Daftar alat</h2>
      <ToolTable />

      <h2>Peminjaman</h2>
      <LoanList />
    </main>
  );
}