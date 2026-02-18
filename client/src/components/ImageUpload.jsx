import { useState, useRef } from 'react';

export default function ImageUpload({ onUpload, label = 'Upload Photo', accept = 'image/*' }) {
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    setPreview(URL.createObjectURL(file));
    onUpload(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }

  function handleDrag(e) {
    e.preventDefault();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200
        ${dragActive ? 'border-accent bg-accent/10' : 'border-surface-700 hover:border-surface-500 bg-surface-900/50'}
        ${preview ? 'p-0 overflow-hidden' : 'p-8'}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFile(e.target.files[0]);
          e.target.value = '';
        }}
      />
      {preview ? (
        <div className="relative aspect-square">
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="text-xs text-white/80">Tap to change</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setPreview(null);
              }}
              className="text-xs text-white/80 bg-white/20 px-2 py-1 rounded-lg backdrop-blur-sm"
            >
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-surface-800 flex items-center justify-center">
            <svg className="w-6 h-6 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-surface-300">{label}</p>
            <p className="text-xs text-surface-500 mt-1">Tap to capture or drag & drop</p>
          </div>
        </div>
      )}
    </div>
  );
}
