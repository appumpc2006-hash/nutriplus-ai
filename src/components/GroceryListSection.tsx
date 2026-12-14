import { Check, RotateCcw, ShoppingBasket } from 'lucide-react';
import type { AggregatedGroceryItem, IngredientCategory } from '../types/nutrition.ts';
import { GROCERY_CATEGORIES } from '../utils/nutrition.ts';

interface GroceryListSectionProps {
  groupedItems: Record<IngredientCategory, AggregatedGroceryItem[]>;
  checkedKeys: Record<string, boolean>;
  scopeLabel: string;
  onToggleItem: (key: string) => void;
  onClearChecked: () => void;
}

export function GroceryListSection({
  groupedItems,
  checkedKeys,
  scopeLabel,
  onToggleItem,
  onClearChecked,
}: GroceryListSectionProps) {
  const allItems = GROCERY_CATEGORIES.flatMap((cat) => groupedItems[cat]);
  const totalCount = allItems.length;
  const checkedCount = allItems.filter((item) => checkedKeys[item.key]).length;
  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  if (totalCount === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <ShoppingBasket
          className="w-8 h-8 text-slate-300 mx-auto mb-3"
          aria-hidden="true"
        />
        <h3 className="text-base font-semibold text-slate-900">
          No grocery items yet
        </h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          Generate a daily or weekly meal plan first to automatically build your
          categorized shopping checklist.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Grocery Summary Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex-1 min-w-[220px]">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Smart Grocery Checklist
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{scopeLabel}</p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700">
              {checkedCount} / {totalCount} items checked
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-emerald-600 rounded-full transition-all duration-200"
            />
          </div>
        </div>

        {checkedCount > 0 && (
          <button
            type="button"
            onClick={onClearChecked}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Uncheck All
          </button>
        )}
      </div>

      {/* 4 Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {GROCERY_CATEGORIES.map((category) => {
          const items = groupedItems[category];
          const categoryChecked = items.filter((i) => checkedKeys[i.key]).length;

          return (
            <section
              key={category}
              className="bg-white border border-slate-200 rounded-xl p-5"
            >
              <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
                <h4 className="text-sm font-semibold text-slate-900">
                  {category}
                </h4>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {categoryChecked}/{items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  No items required in this category.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 mt-1">
                  {items.map((item) => {
                    const isChecked = Boolean(checkedKeys[item.key]);
                    return (
                      <li key={item.key}>
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.key)}
                          className="w-full min-h-[42px] py-2 flex items-center justify-between gap-3 text-left group cursor-pointer"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-white border-slate-300 group-hover:border-emerald-500'
                              }`}
                            >
                              {isChecked && (
                                <Check className="w-3 h-3" aria-hidden="true" />
                              )}
                            </span>
                            <span
                              className={`text-sm truncate ${
                                isChecked
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-800'
                              }`}
                            >
                              {item.name}
                            </span>
                          </span>
                          <span
                            className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                              isChecked ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            {item.quantity} {item.unit}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
