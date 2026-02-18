export default function OutfitCard({ outfit, onToggleFavorite, onDelete }) {
  const date = new Date(outfit.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-surface-900 rounded-2xl overflow-hidden fade-in">
      {/* Item collage */}
      <div className={`grid gap-0.5 ${outfit.items.length <= 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {outfit.items.map((item) => (
          <div key={item.id} className="aspect-square">
            <img
              src={`/uploads/closet/${item.filename}`}
              alt={item.label || item.item_type}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-accent/20 text-accent">
              {outfit.occasion}
            </span>
            <p className="text-[10px] text-surface-500 mt-1.5">{date}</p>
          </div>
          <div className="flex gap-2">
            {onToggleFavorite && (
              <button
                onClick={() => onToggleFavorite(outfit.id)}
                className="w-8 h-8 rounded-full bg-surface-800 flex items-center justify-center hover:bg-surface-700 transition-colors"
              >
                <svg
                  className={`w-4 h-4 ${outfit.favorite ? 'text-red-400 fill-red-400' : 'text-surface-400'}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(outfit.id)}
                className="w-8 h-8 rounded-full bg-surface-800 flex items-center justify-center hover:bg-red-900/40 transition-colors"
              >
                <svg className="w-4 h-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {outfit.ai_reasoning && (
          <div className="bg-surface-800/60 rounded-xl p-3 space-y-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-surface-500 font-medium mb-1">Style Reasoning</p>
              <p className="text-xs text-surface-300 leading-relaxed">{outfit.ai_reasoning}</p>
            </div>
            {outfit.ai_rating && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-surface-500 font-medium mb-1">Rating</p>
                <p className="text-xs text-surface-300">{outfit.ai_rating}</p>
              </div>
            )}
            {outfit.ai_missing && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-surface-500 font-medium mb-1">Missing Pieces</p>
                <p className="text-xs text-surface-300">{outfit.ai_missing}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
