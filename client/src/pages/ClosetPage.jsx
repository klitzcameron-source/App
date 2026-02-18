import { useState, useEffect } from 'react';
import ImageUpload from '../components/ImageUpload';
import ClothingCard from '../components/ClothingCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getClosetItems, uploadClosetItem, deleteClosetItem } from '../api/client';

const ITEM_TYPES = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'shoes', label: 'Shoes' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'dress', label: 'Dress' },
  { value: 'accessory', label: 'Accessory' },
];

const SEASONS = ['all', 'spring', 'summer', 'fall', 'winter'];

const COLORS = [
  'black', 'white', 'gray', 'navy', 'blue', 'red', 'green',
  'brown', 'beige', 'pink', 'purple', 'yellow', 'orange', 'multi',
];

export default function ClosetPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [meta, setMeta] = useState({ item_type: 'top', color: '', season: 'all', label: '' });
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    try {
      const data = await getClosetItems();
      setItems(data);
    } catch (err) {
      console.error('Failed to load closet:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    if (!pendingFile) return;
    setUploading(true);
    try {
      await uploadClosetItem(pendingFile, meta);
      setPendingFile(null);
      setMeta({ item_type: 'top', color: '', season: 'all', label: '' });
      setShowUpload(false);
      await loadItems();
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this item from your closet?')) return;
    try {
      await deleteClosetItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }

  const filtered = filter === 'all' ? items : items.filter((i) => i.item_type === filter);

  if (loading) return <LoadingSpinner message="Loading your closet..." />;

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">My Closet</h2>
          <p className="text-xs text-surface-500">{items.length} items</p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-accent text-white text-sm font-medium rounded-xl hover:bg-accent-dark transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Item
        </button>
      </div>

      {/* Upload form */}
      {showUpload && (
        <div className="bg-surface-900 rounded-2xl p-4 space-y-4 fade-in border border-surface-800">
          <ImageUpload
            label="Photograph clothing item"
            onUpload={(file) => setPendingFile(file)}
          />

          {pendingFile && (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Label (e.g., Blue Oxford Shirt)"
                value={meta.label}
                onChange={(e) => setMeta({ ...meta, label: e.target.value })}
                className="w-full bg-surface-800 border border-surface-700 rounded-xl px-3 py-2.5 text-sm text-surface-200 placeholder:text-surface-500 focus:outline-none focus:border-accent"
              />

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-surface-500 font-medium mb-1 block">Type</label>
                  <select
                    value={meta.item_type}
                    onChange={(e) => setMeta({ ...meta, item_type: e.target.value })}
                    className="w-full bg-surface-800 border border-surface-700 rounded-lg px-2 py-2 text-xs text-surface-200 focus:outline-none focus:border-accent"
                  >
                    {ITEM_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-surface-500 font-medium mb-1 block">Color</label>
                  <select
                    value={meta.color}
                    onChange={(e) => setMeta({ ...meta, color: e.target.value })}
                    className="w-full bg-surface-800 border border-surface-700 rounded-lg px-2 py-2 text-xs text-surface-200 focus:outline-none focus:border-accent"
                  >
                    <option value="">Select...</option>
                    {COLORS.map((c) => (
                      <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-surface-500 font-medium mb-1 block">Season</label>
                  <select
                    value={meta.season}
                    onChange={(e) => setMeta({ ...meta, season: e.target.value })}
                    className="w-full bg-surface-800 border border-surface-700 rounded-lg px-2 py-2 text-xs text-surface-200 focus:outline-none focus:border-accent"
                  >
                    {SEASONS.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full py-2.5 bg-accent text-white text-sm font-medium rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Add to Closet'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Filter pills */}
      {items.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
          <button
            onClick={() => setFilter('all')}
            className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition-colors
              ${filter === 'all' ? 'bg-accent text-white' : 'bg-surface-800 text-surface-400 hover:text-surface-200'}`}
          >
            All
          </button>
          {ITEM_TYPES.map((t) => {
            const count = items.filter((i) => i.item_type === t.value).length;
            if (count === 0) return null;
            return (
              <button
                key={t.value}
                onClick={() => setFilter(t.value)}
                className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition-colors
                  ${filter === t.value ? 'bg-accent text-white' : 'bg-surface-800 text-surface-400 hover:text-surface-200'}`}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-900 flex items-center justify-center">
            <svg className="w-8 h-8 text-surface-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75v16.5" />
            </svg>
          </div>
          <p className="text-surface-500 text-sm">Your closet is empty</p>
          <p className="text-surface-600 text-xs mt-1">Add clothing items to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((item) => (
            <ClothingCard key={item.id} item={item} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
