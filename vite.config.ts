import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Tidak ada proxy: fetchBaseQuery memakai URL absolut dari VITE_API_URL (src/api/client.ts),
  // jadi CORS di backend yang mengatur kebijakan ini. Backend sudah mengizinkan
  // origin dev http://localhost:5173.
});
