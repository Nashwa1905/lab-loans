import { useMemo, useState } from 'react';
import { errorMessage } from '../api/client';
import { useGetLoansQuery, useReturnLoanMutation } from '../store/labApi';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { pushError } from '../store/labSlice';

/**
 * Hook `useReturnLoanMutation` dipanggil di dalam komponen per baris, bukan sekali
 * di LoanList. Kalau dipanggil sekali, `isLoading`-nya berlaku untuk seluruh
 * component: klik satu baris akan menonaktifkan semua tombol sekaligus.
 * Satu hook per baris -> satu `isLoading` per baris.
 */
function ReturnButton({ loanId }: { loanId: number }) {
  const dispatch = useAppDispatch();
  const operator = useAppSelector((state) => state.lab.operator);
  const [returnLoan, { isLoading }] = useReturnLoanMutation();
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (isLoading) return;
    setError(null);
    try {
      // Idempoten di server, tapi tetap diperiksa di sini agar tidak terkirim berulang.
      await returnLoan({ id: loanId, operator: operator.trim() }).unwrap();
    } catch (err) {
      const message = errorMessage(err, 'Gagal mengembalikan alat');
      setError(message);
      dispatch(pushError(message));
    }
  }

  return (
    <>
      <button onClick={handleClick} disabled={isLoading || !operator.trim()}>
        {isLoading ? 'Mengembalikan…' : 'Kembalikan'}
      </button>
      {error && (
        <span role="alert" style={{ color: 'crimson' }}>
          {error}
        </span>
      )}
    </>
  );
}

export function LoanList() {
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [search, setSearch] = useState('');
  const { data: loans, isLoading, isError, error } = useGetLoansQuery({ open: onlyOpen });

  const visible = useMemo(() => {
    const list = loans ?? [];
    const keyword = search.trim().toLowerCase();
    if (!keyword) return list;
    // Pencarian dilakukan di sisi klien karena endpoint tidak menyediakan filter peminjam.
    return list.filter((loan) => loan.borrower.toLowerCase().includes(keyword));
  }, [loans, search]);

  if (isLoading && !loans) return <p>Memuat…</p>;
  if (isError) {
    return <p role="alert">Gagal memuat daftar: {errorMessage(error, 'terjadi kesalahan')}</p>;
  }

  return (
    <>
      <div>
        <label>
          <input
            type="checkbox"
            checked={onlyOpen}
            onChange={(e) => setOnlyOpen(e.target.checked)}
          />{' '}
          Belum kembali
        </label>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari peminjam"
          aria-label="Cari peminjam"
        />
      </div>
      {visible.length === 0 ? (
        <p>Tidak ada peminjaman yang cocok.</p>
      ) : (
        <ul>
          {visible.map((loan) => (
            <li key={loan.id}>
              <strong>{loan.toolName}</strong> oleh {loan.borrower}, sejak{' '}
              {new Date(loan.startedAt).toLocaleString('id-ID')}
              {loan.returnedAt
                ? ` · dikembalikan ${new Date(loan.returnedAt).toLocaleString('id-ID')}`
                : null}
              {loan.note ? ` · ${loan.note}` : null}
              {loan.returnedAt === null && <ReturnButton loanId={loan.id} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}