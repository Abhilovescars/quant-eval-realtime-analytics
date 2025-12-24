// frontend/components/ToastClientWrapper.js
'use client';
import React from 'react';
import ToastProvider from './ToastProvider';

/**
 * Small client wrapper so the layout (a Server Component) can import a Client Component.
 * This avoids using next/dynamic with ssr:false in a server file.
 */
export default function ToastClientWrapper() {
  return <ToastProvider />;
}
