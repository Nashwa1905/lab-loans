import { useEffect, useState } from 'react';
import { errorMessage } from '../api/client';
import { useGetLoansQuery, useReturnLoanMutation } from '../store/labApi';
import { useAppSelector } from '../store/hooks';

/**
 * Hook `useReturnLoanMutation` dipanggil di dalam komponen per baris, bukan sekali
 * di LoanList. Kalau dipanggil sekali, `isLoading`-nya berlaku untuk seluruh
 * component: klik satu baris akan menonaktifkan semua tombol sekaligus.
 * Satu hook per baris -> satu `isLoading` per baris.
 */
function ReturnButton({ loanId }: { loanId: number }) {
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
      setError(errorMessage(err, 'Gagal mengembalikan alat'));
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
  const [borrower, setBorrower] = useState('');

  // borrower difilter server lewat ?borrower=, jadi diketik tidak memicu request tiap karakter.
  useEffect(() => {
    const timer = setTimeout(() => setBorrower(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: loans, isLoading, isFetching, isError, error } = useGetLoansQuery({
    open: onlyOpen,
    borrower,
  });

  if (isLoading && !loans) return <p>Memuat…</p>;
  if (isError) {
    return <p role="alert">Gagal memuat daftar: {errorMessage(error, 'terjadi kesalahan')}</p>;
  }
  if (!loans) return <p>Memuat…</p>;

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
        {isFetching && <span> Memuat…</span>}
      </div>
      {loans.length === 0 ? (
        <p>Tidak ada peminjaman yang cocok.</p>
      ) : (
        <ul>
          {loans.map((loan) => (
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
