'use client';
import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function OHLCUpload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) {
      setFile(f);
    }
  };

  const upload = async () => {
    if (!file) return toast.error('Select a file');
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await axios.post('http://localhost:8000/upload_ohlc', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Uploaded');
      setUploadedFile(res.data?.filename || file.name);
      if (onUploaded) onUploaded(res.data?.filename || file.name);
      // clear selected file input visually (but keep uploadedFile)
      setFile(null);
      // if you want to clear the input element value, user can re-select same file next time
    } catch (e) {
      console.error('upload err', e);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl shadow-lg max-w-xl">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-semibold text-indigo-200">Upload OHLC CSV</h4>
        <div className="text-xs text-slate-400">Upload .csv or .json</div>
      </div>

      <div className="space-y-3">
        <label className="block text-xs text-slate-300">Choose file</label>

        <div className="flex items-center gap-3">
          <label
            htmlFor="ohlc-file"
            className="inline-flex items-center gap-2 px-3 py-2 bg-slate-800 border border-slate-700 rounded-md cursor-pointer hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <svg className="w-4 h-4 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V3m0 0L8 7m4-4 4 4" />
            </svg>
            <span className="text-slate-100 text-sm">{file ? file.name : 'Select file'}</span>
            <input
              id="ohlc-file"
              type="file"
              accept=".csv,.json"
              onChange={handleFile}
              className="sr-only"
            />
          </label>

          <button
            onClick={upload}
            disabled={uploading}
            className={`px-4 py-2 rounded-md text-white focus:outline-none focus:ring-2 ${
              uploading ? 'bg-indigo-500 cursor-wait focus:ring-indigo-300' : 'bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-400'
            }`}
            aria-disabled={uploading}
            title="Upload selected file"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>

          <button
            onClick={() => { setFile(null); setUploadedFile(null); toast('Cleared', { icon: '🧹' }); }}
            className="px-3 py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500"
            title="Clear selection / last upload"
          >
            Clear
          </button>
        </div>

        <div className="text-xs text-slate-400">
          {uploadedFile ? (
            <span>Uploaded: <strong className="text-slate-100">{uploadedFile}</strong></span>
          ) : (
            <span>No uploaded file yet</span>
          )}
        </div>

        <div className="text-xs text-slate-500">
          Tip: files should be CSV with columns like <code>ts,open,high,low,close,volume</code> or a JSON array of OHLC objects.
        </div>
      </div>
    </div>
  );
}
