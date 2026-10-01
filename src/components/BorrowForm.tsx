import { useState, type FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { useBorrowToolMutation, useGetToolsQuery } from '../store/labApi';
import { selectAvailableTools, selectOperator } from '../store/selectors';
import { useAppSelector } from '../store/hooks';

export function BorrowForm() {
  useGetToolsQuery();
  // Selector memo: tidak menyaring ulang tiap render kalau tools tidak berubah.
  const available = useAppSelector(selectAvailableTools);
  const operator = useAppSelector(selectOperator);
  const [borrowTool, { isLoading }] = useBorrowToolMutation();
  const [toolId, setToolId] = useState<number | ''>('');
  const [borrower, setBorrower] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (toolId === '') return;
    // Tanpa operator, backend membalas 401. Tahan lebih dulu daripada mengirim sia-sia.
    if (!operator.trim()) {
      setFormError('Isi nama petugas di atas sebelum mencatat peminjaman');
      return;
    }
    // isLoading dicek lagi di sini agar tidak terkirim dua POST /loans.
    if (isLoading) return;
    setFormError(null);
    try {
      await borrowTool({ toolId, borrower: borrower.trim(), note: note.trim() || undefined, operator: operator.trim() }).unwrap();
      setToolId('');
      setBorrower('');
      setNote('');
    } catch (err) {
      // 409 "alat sedang dipinjam" itu perilaku normal, tampilkan pesannya.
      setFormError(errorMessage(err, 'Gagal menyimpan peminjaman'));
    }
  }

  const disabled = isLoading || toolId === '' || !borrower.trim();

  return (
    <form onSubmit={handleSubmit}>
      <select value={toolId} onChange={(e) => setToolId(e.target.value ? Number(e.target.value) : '')}>
        <option value="">— Pilih alat —</option>
        {available.map((t) => (
          <option key={t.id} value={t.id}>
            {t.code} · {t.name}
          </option>
        ))}
      </select>
      <input value={borrower} onChange={(e) => setBorrower(e.target.value)} placeholder="Nama peminjam" />
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan (opsional)" />
      <button disabled={disabled}>{isLoading ? 'Menyimpan…' : 'Pinjam'}</button>
      {formError && (
        <p role="alert" style={{ color: 'crimson' }}>
          {formError}
        </p>
      )}
    </form>
  );
}