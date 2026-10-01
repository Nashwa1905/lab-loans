import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Request API dibuat ke URL absolut dari VITE_API_URL, bukan lewat proxy,
  // jadi CORS di backend yang mengaturPolicy ini (origin dev di localhost:5173).
});