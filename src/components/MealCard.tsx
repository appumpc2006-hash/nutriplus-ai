import { CheckCircle2, RefreshCw } from 'lucide-react';
import type { MealItem } from '../types/nutrition.ts';

interface MealCardProps {
  meal: MealItem;
  isSwapping: boolean;
  disabled: boolean;
  swapNotice?: string | null;
  onSwap: (meal: MealItem) => void;
}

export function MealCard({
  meal,
  isSwapping,
  disabled,
  swapNotice,
  onSwap,
}: MealCardProps) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 transition-colors hover:border-slate-300 print-break-inside-avoid">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-emerald-700">
            {meal.slot} <span aria-hidden="true">·</span>{' '}
            <span className="text-slate-500 font-normal">{meal.portionSize}</span>
          </p>
          <h3 className="text-base font-semibold text-slate-900 mt-1 leading-snug">
            {meal.dishName}
          </h3>
        </div>

        <button
          type="button"
          disabled={disabled || isSwapping}
          onClick={() => onSwap(meal)}
          aria-label={`Swap ${meal.slot}: ${meal.dishName}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer no-print"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isSwapping ? 'animate-spin text-emerald-600' : ''}`}
            aria-hidden="true"
          />
          {isSwapping ? 'Swapping...' : 'Swap Meal'}
        </button>
      </div>

      {/* Macro Strip */}
      <div className="grid grid-cols-4 gap-3 mt-4 py-3 border-y border-slate-100">
        <div>
          <span className="block text-[11px] text-slate-500">Calories</span>
          <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
            {meal.calories} kcal
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-500">Protein</span>
          <span className="text-sm font-semibold text-emerald-700 font-mono tabular-nums">
            {meal.proteinG}g
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-500">Carbs</span>
          <span className="text-sm font-semibold text-amber-700 font-mono tabular-nums">
            {meal.carbsG}g
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-slate-500">Fats</span>
          <span className="text-sm font-semibold text-sky-700 font-mono tabular-nums">
            {meal.fatsG}g
          </span>
        </div>
      </div>

      {/* Prep Tip */}
      <p className="text-xs text-slate-600 mt-3 leading-relaxed">
        <span className="font-medium text-slate-800">Prep tip:</span> {meal.prepTip}
      </p>

      {/* Inline Swap Status Message */}
      {swapNotice && (
        <p
          role="status"
          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 no-print"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{swapNotice}</span>
        </p>
      )}
    </article>
  );
}
