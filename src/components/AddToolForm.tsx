import { useState, type FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { useCreateToolMutation } from '../store/labApi';

export function AddToolForm() {
  const [createTool, { isLoading }] = useCreateToolMutation();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  // Error milik form ini saja, jadi lokal — tidak masuk banner global.
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // isLoading dicek lagi di sini: nutty Enter cepat dua kali sebelum render ulang.
    if (isLoading) return;
    setFormError(null);
    try {
      await createTool({ code: code.trim(), name: name.trim() }).unwrap();
      setCode('');
      setName('');
    } catch (err) {
      // 409 kode duplikat: pesan server ditampilkan apa adanya.
      setFormError(errorMessage(err, 'Gagal menyimpan alat'));
    }
  }

  const disabled = isLoading || !code.trim() || !name.trim();

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Kode alat"
        aria-label="Kode alat"
      />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nama alat"
        aria-label="Nama alat"
      />
      <button disabled={disabled}>{isLoading ? 'Menyimpan…' : 'Tambah alat'}</button>
      {formError && (
        <p role="alert" style={{ color: 'crimson' }}>
          {formError}
        </p>
      )}
    </form>
  );
}