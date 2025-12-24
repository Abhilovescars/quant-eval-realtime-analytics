import '../styles/globals.css'

import React from 'react';
import ToastClientWrapper from '../components/ToastClientWrapper';

export const metadata = {
  title: 'Quant Eval - Next Frontend',
  description: 'Pair analytics frontend (Next.js app router)',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <div className="max-w-7xl mx-auto p-4">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold">Quant Eval — Dashboard</h1>
          </header>

          {/* Global Toaster — mounted once for entire app (client wrapper) */}
          <ToastClientWrapper />

          {children}
        </div>
      </body>
    </html>
  );
}