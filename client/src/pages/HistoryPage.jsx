import { useState, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import OutfitCard from '../components/OutfitCard';
import { getOutfits, toggleFavorite, deleteOutfit } from '../api/client';

export default function HistoryPage() {
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'favorites'

  useEffect(() => {
    loadOutfits();
  }, []);

  async function loadOutfits() {
    try {
      const data = await getOutfits();
      setOutfits(data);
    } catch (err) {
      console.error('Failed to load outfits:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleFavorite(id) {
    try {
      const result = await toggleFavorite(id);
      setOutfits((prev) =>
        prev.map((o) => (o.id === id ? { ...o, favorite: result.favorite } : o))
      );
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this outfit?')) return;
    try {
      await deleteOutfit(id);
      setOutfits((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      console.error('Failed to delete outfit:', err);
    }
  }

  if (loading) return <LoadingSpinner message="Loading outfit history..." />;

  const filtered = filter === 'favorites' ? outfits.filter((o) => o.favorite) : outfits;

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Outfit History</h2>
          <p className="text-xs text-surface-500">{outfits.length} generated outfits</p>
        </div>
      </div>

      {/* Filter */}
      {outfits.length > 0 && (
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors
              ${filter === 'all' ? 'bg-accent text-white' : 'bg-surface-800 text-surface-400'}`}
          >
            All ({outfits.length})
          </button>
          <button
            onClick={() => setFilter('favorites')}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors
              ${filter === 'favorites' ? 'bg-accent text-white' : 'bg-surface-800 text-surface-400'}`}
          >
            Favorites ({outfits.filter((o) => o.favorite).length})
          </button>
        </div>
      )}

      {/* Outfit list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-900 flex items-center justify-center">
            <svg className="w-8 h-8 text-surface-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-surface-500 text-sm">
            {filter === 'favorites' ? 'No favorite outfits yet' : 'No outfits generated yet'}
          </p>
          <p className="text-surface-600 text-xs mt-1">
            {filter === 'favorites'
              ? 'Tap the heart on an outfit to save it'
              : 'Go to Build tab to create your first outfit'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
