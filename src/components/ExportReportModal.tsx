import { useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import type {
  AggregatedGroceryItem,
  DietPlanResponse,
  HealthMetrics,
  IngredientCategory,
  UserProfile,
} from '../types/nutrition.ts';
import { GROCERY_CATEGORIES } from '../utils/nutrition.ts';
import { generateNutritionPdf } from '../utils/reportExport.ts';

interface ExportReportModalProps {
  isOpen: boolean;
  profile: UserProfile;
  metrics: HealthMetrics;
  plan: DietPlanResponse | null;
  groceryByCategory: Record<IngredientCategory, AggregatedGroceryItem[]>;
  onClose: () => void;
}

export function ExportReportModal({
  isOpen,
  profile,
  metrics,
  plan,
  groceryByCategory,
  onClose,
}: ExportReportModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen || !plan) return null;

  const displayName = profile.fullName?.trim();

  const handleDownloadPdf = () => {
    setIsDownloading(true);
    try {
      generateNutritionPdf(profile, metrics, plan, groceryByCategory);
    } catch {
      try {
        window.print();
      } catch {
        // Handled silently if print dialog is blocked
      }
    } finally {
      window.setTimeout(() => setIsDownloading(false), 300);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="export-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {displayName
                ? `Download Nutrition Report — ${displayName}`
                : 'Download Nutrition Report'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {displayName
                ? `Download your personalized diet plan PDF for ${displayName}`
                : 'Download your personalized diet plan as a PDF'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Single Primary Action Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            Download PDF
          </button>
        </div>

        {/* Clean Scrollable Preview */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <div>
              <span className="text-slate-500 block">Profile</span>
              {displayName && (
                <span className="font-semibold text-slate-900 block">
                  {displayName}
                </span>
              )}
              <span className="font-semibold text-slate-900">
                {profile.age}y · {profile.gender} · {profile.heightCm}cm
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">BMI &amp; BMR</span>
              <span className="font-semibold font-mono tabular-nums text-slate-900">
                {metrics.bmi} ({metrics.bmiCategory}) · {metrics.bmr} kcal
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Daily Target</span>
              <span className="font-semibold font-mono tabular-nums text-emerald-700">
                {metrics.dailyCalorieTarget} kcal · {metrics.waterIntakeLiters}L
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Macros (P / C / F)</span>
              <span className="font-semibold font-mono tabular-nums text-slate-900">
                {metrics.protein.grams}g / {metrics.carbs.grams}g /{' '}
                {metrics.fats.grams}g
              </span>
            </div>
          </div>

          {plan.days.map((day) => (
            <div key={day.day} className="space-y-2">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-1">
                <h3 className="font-semibold text-slate-900">{day.day}</h3>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {day.totalCalories} kcal · P {day.totalProteinG}g · C{' '}
                  {day.totalCarbsG}g · F {day.totalFatsG}g
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {day.meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="py-2 flex flex-wrap items-baseline justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-emerald-700">
                        {meal.slot}:
                      </span>{' '}
                      <span className="font-medium text-slate-900">
                        {meal.dishName}
                      </span>{' '}
                      <span className="text-slate-500">({meal.portionSize})</span>
                    </div>
                    <span className="font-mono tabular-nums text-slate-700">
                      {meal.calories} kcal · P {meal.proteinG}g / C {meal.carbsG}g /
                      F {meal.fatsG}g
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-2">
              Smart Grocery Checklist
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {GROCERY_CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className="border border-slate-200 rounded-lg p-3 bg-slate-50/50"
                >
                  <div className="font-semibold text-slate-900 mb-1">{cat}</div>
                  <ul className="space-y-1 text-slate-700">
                    {groceryByCategory[cat].map((item) => (
                      <li key={item.key} className="flex justify-between gap-2">
                        <span>{item.name}</span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {item.quantity} {item.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
