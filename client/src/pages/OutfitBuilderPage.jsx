import { useState, useEffect } from 'react';
import ClothingCard from '../components/ClothingCard';
import LoadingSpinner from '../components/LoadingSpinner';
import OutfitCard from '../components/OutfitCard';
import { getClosetItems, generateOutfit } from '../api/client';

const OCCASIONS = [
  { value: 'Casual day out', icon: '👕', desc: 'Relaxed, everyday style' },
  { value: 'Work / business professional', icon: '💼', desc: 'Office-ready attire' },
  { value: 'Date night', icon: '🌙', desc: 'Impress with elegance' },
  { value: 'Formal / black tie', icon: '🎩', desc: 'Gala & event ready' },
  { value: 'Gym / athletic', icon: '🏋️', desc: 'Performance wear' },
  { value: 'Beach / vacation', icon: '🏖️', desc: 'Sun and surf style' },
  { value: 'Weekend brunch', icon: '🥂', desc: 'Smart casual vibes' },
];

const AI_MESSAGES = [
  'Analyzing your wardrobe...',
  'Matching colors and styles...',
  'Considering the occasion...',
  'Putting together the perfect look...',
  'Almost there...',
];

export default function OutfitBuilderPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [occasion, setOccasion] = useState('');
  const [generating, setGenerating] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getClosetItems()
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!generating) return;
    let idx = 0;
    setAiMessage(AI_MESSAGES[0]);
    const interval = setInterval(() => {
      idx = (idx + 1) % AI_MESSAGES.length;
      setAiMessage(AI_MESSAGES[idx]);
    }, 3000);
    return () => clearInterval(interval);
  }, [generating]);

  async function handleGenerate() {
    if (!occasion) return;
    setGenerating(true);
    setResult(null);
    setError('');
    try {
      const data = await generateOutfit(occasion);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <LoadingSpinner message="Loading closet items..." />;

  if (items.length === 0) {
    return (
      <div className="text-center py-16 fade-in">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-900 flex items-center justify-center">
          <svg className="w-8 h-8 text-surface-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
          </svg>
        </div>
        <p className="text-surface-400 text-sm font-medium">Add items to your closet first</p>
        <p className="text-surface-600 text-xs mt-1">Go to Closet tab to upload clothing photos</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="text-lg font-semibold">Outfit Builder</h2>
        <p className="text-xs text-surface-500 mt-0.5">
          Select an occasion and let AI style you from your closet
        </p>
      </div>

      {/* Occasion selector */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">Occasion</p>
        <div className="grid grid-cols-2 gap-2">
          {OCCASIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => setOccasion(o.value)}
              className={`text-left p-3 rounded-xl border transition-all duration-200
                ${occasion === o.value
                  ? 'border-accent bg-accent/10'
                  : 'border-surface-800 bg-surface-900 hover:border-surface-600'
                }`}
            >
              <span className="text-lg">{o.icon}</span>
              <p className="text-xs font-medium text-surface-200 mt-1">{o.value}</p>
              <p className="text-[10px] text-surface-500 mt-0.5">{o.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Your closet preview */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">
          Your Closet ({items.length} items)
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {items.slice(0, 8).map((item) => (
            <div key={item.id} className="aspect-square rounded-lg overflow-hidden bg-surface-900">
              <img
                src={`/uploads/closet/${item.filename}`}
                alt={item.label}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
          {items.length > 8 && (
            <div className="aspect-square rounded-lg bg-surface-800 flex items-center justify-center">
              <span className="text-xs text-surface-400 font-medium">+{items.length - 8}</span>
            </div>
          )}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={!occasion || generating}
        className={`w-full py-3.5 text-sm font-semibold rounded-xl transition-all duration-200
          ${occasion && !generating
            ? 'bg-accent text-white hover:bg-accent-dark glow-pulse'
            : 'bg-surface-800 text-surface-500 cursor-not-allowed'
          }`}
      >
        {generating ? 'Generating...' : 'Generate Outfit'}
      </button>

      {/* Loading state */}
      {generating && (
        <div className="text-center py-8 fade-in">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-2 border-surface-700" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent animate-spin" />
            <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-accent-light animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <p className="text-sm text-accent font-medium">{aiMessage}</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-4 fade-in">
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="fade-in space-y-4">
          <h3 className="text-sm font-semibold text-accent">AI Recommendation</h3>
          <OutfitCard outfit={{
            ...result,
            ai_reasoning: result.reasoning,
            ai_rating: result.rating,
            ai_missing: result.missing,
            created_at: new Date().toISOString(),
            favorite: 0,
          }} />
        </div>
      )}
    </div>
  );
}
