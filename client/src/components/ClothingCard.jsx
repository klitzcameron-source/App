const TYPE_LABELS = {
  top: 'Top',
  bottom: 'Bottom',
  shoes: 'Shoes',
  outerwear: 'Outerwear',
  accessory: 'Accessory',
  dress: 'Dress',
};

const TYPE_COLORS = {
  top: 'bg-blue-500/20 text-blue-300',
  bottom: 'bg-emerald-500/20 text-emerald-300',
  shoes: 'bg-amber-500/20 text-amber-300',
  outerwear: 'bg-purple-500/20 text-purple-300',
  accessory: 'bg-pink-500/20 text-pink-300',
  dress: 'bg-rose-500/20 text-rose-300',
};

export default function ClothingCard({ item, onDelete, selected, onSelect }) {
  return (
    <div
      onClick={() => onSelect?.(item.id)}
      className={`group relative rounded-xl overflow-hidden bg-surface-900 transition-all duration-200
        ${onSelect ? 'cursor-pointer' : ''}
        ${selected ? 'ring-2 ring-accent scale-[0.97]' : 'hover:scale-[0.98]'}
      `}
    >
      <div className="aspect-square">
        <img
          src={`/uploads/closet/${item.filename}`}
          alt={item.label || item.item_type}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

      {/* Type badge */}
      <span className={`absolute top-2 left-2 text-[10px] font-medium px-2 py-0.5 rounded-full ${TYPE_COLORS[item.item_type] || 'bg-surface-700 text-surface-300'}`}>
        {TYPE_LABELS[item.item_type] || item.item_type}
      </span>

      {/* Selection indicator */}
      {selected && (
        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-accent flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
      )}

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-2.5">
        <p className="text-xs font-medium text-white truncate">
          {item.label || 'Unlabeled'}
        </p>
        <div className="flex gap-1.5 mt-1">
          {item.color && (
            <span className="text-[10px] text-white/60">{item.color}</span>
          )}
          {item.season && item.season !== 'all' && (
            <span className="text-[10px] text-white/60">
              {item.season}
            </span>
          )}
        </div>
      </div>

      {/* Delete button */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item.id);
          }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center
            opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <svg className="w-4 h-4 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
