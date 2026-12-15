import { CATEGORIES_CONFIG } from '../../mocks/prendasData';

export default function CategoryFilters({
  activeCategory,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-space-sm pb-space-xs">
    <div className="flex items-center gap-space-xs overflow-x-auto pb-space-xs scrollbar-none min-w-0 md:flex-initial">
      {CATEGORIES_CONFIG.map((cat) => {
        const isActive = activeCategory === cat.id;

        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`shrink-0 px-space-md py-1.5 rounded-full font-label-md text-label-md flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ${
              isActive
                ? 'bg-brand-burgundy text-on-brand-burgundy font-bold'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
            type="button"
          >
            {cat.icon && (
              <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
            )}
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>

    {onSearchChange && (
      <div className="relative w-full md:flex-1 md:min-w-48">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-brand-plum pointer-events-none">
          search
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar prendas..."
          aria-label="Buscar prendas"
          className="w-full pl-10 pr-4 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-brand-burgundy font-label-md text-label-md placeholder:text-on-surface-variant focus:outline-none focus:border-brand-plum focus:ring-2 focus:ring-brand-plum/30"
        />
      </div>
    )}
    </div>
  );
}
