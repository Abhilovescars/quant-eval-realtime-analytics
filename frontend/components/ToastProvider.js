// frontend/components/ToastProvider.js
'use client';
import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 6000,
        style: {
          background: '#0f172a', // dark slate
          color: 'white',
          borderRadius: '8px',
          padding: '10px 14px',
          fontSize: '14px',
        },
        success: { style: { background: '#065f46', color: 'white' } },
        error: { style: { background: '#7f1d1d', color: 'white' } },
      }}
    />
  );
}
