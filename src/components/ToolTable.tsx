import { useState } from 'react';
import { errorMessage } from '../api/client';
import { useDeleteToolMutation, useGetToolsQuery } from '../store/labApi';
import { selectAvailableCount, selectTools } from '../store/selectors';
import { useAppSelector } from '../store/hooks';

function DeleteToolButton({ toolId, toolName }: { toolId: number; toolName: string }) {
  const [deleteTool, { isLoading }] = useDeleteToolMutation();
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (isLoading) return;
    setError(null);
    try {
      await deleteTool(toolId).unwrap();
    } catch (err) {
      // 400 saat alat sedang dipinjam, 404 saat tidak ada.
      setError(errorMessage(err, 'Gagal menghapus alat'));
    }
  }

  return (
    <>
      <button onClick={handleClick} disabled={isLoading} aria-label={`Hapus ${toolName}`}>
        {isLoading ? 'Menghapus…' : 'Hapus'}
      </button>
      {error && (
        <span role="alert" style={{ color: 'crimson' }}>
          {error}
        </span>
      )}
    </>
  );
}

export function ToolTable() {
  const { isLoading, isError, error } = useGetToolsQuery();
  const tools = useAppSelector(selectTools);
  const availableCount = useAppSelector(selectAvailableCount);

  if (isLoading && !tools) return <p>Memuat…</p>;
  if (isError) {
    return <p role="alert">Gagal memuat alat: {errorMessage(error, 'terjadi kesalahan')}</p>;
  }

  return (
    <>
      <p>
        <strong>{availableCount}</strong> dari <strong>{tools?.length ?? 0}</strong> alat tersedia
      </p>
      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {(tools ?? []).map((tool) => (
            <tr key={tool.id}>
              <td>{tool.code}</td>
              <td>{tool.name}</td>
              <td>{tool.available ? '🟢 Tersedia' : '🔴 Dipinjam'}</td>
              <td>
                <DeleteToolButton toolId={tool.id} toolName={tool.name} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}