import type {
  AggregatedGroceryItem,
  DietPlanResponse,
  HealthMetrics,
  IngredientCategory,
  UserProfile,
} from '../types/nutrition.ts';
import { GROCERY_CATEGORIES } from '../utils/nutrition.ts';

interface PrintDietReportProps {
  profile: UserProfile;
  metrics: HealthMetrics;
  plan: DietPlanResponse | null;
  groceryByCategory: Record<IngredientCategory, AggregatedGroceryItem[]>;
}

export function PrintDietReport({
  profile,
  metrics,
  plan,
  groceryByCategory,
}: PrintDietReportProps) {
  if (!plan) return null;

  const displayName = profile.fullName?.trim();

  return (
    <div className="hidden print:block text-slate-900 space-y-6">
      {/* Header */}
      <div className="border-b-2 border-emerald-600 pb-4 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {displayName
              ? `NutriPlan AI — Nutrition Report for ${displayName}`
              : 'NutriPlan AI — Personalized Nutrition Report'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {profile.dietaryPreference} · {profile.cuisineStyle} Cuisine ·{' '}
            {profile.fitnessGoal} ({profile.budgetTier})
          </p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <div>Generated {new Date().toLocaleDateString()}</div>
          <div>{plan.horizon === 'weekly' ? '7-Day Weekly Plan' : 'Daily Plan'}</div>
        </div>
      </div>

      {/* Biometrics & Targets Summary */}
      <div className="grid grid-cols-5 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs">
        <div>
          <span className="text-slate-500 block">Profile</span>
          <span className="font-semibold">
            {displayName ? `${displayName} · ` : ''}
            {profile.age}y · {profile.gender} · {profile.heightCm}cm
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Weight Goal</span>
          <span className="font-semibold tabular-nums">
            {profile.currentWeightKg}kg → {profile.targetWeightKg}kg
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">BMI / BMR / TDEE</span>
          <span className="font-semibold tabular-nums">
            {metrics.bmi} ({metrics.bmiCategory}) · {metrics.bmr} / {metrics.tdee}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Daily Target</span>
          <span className="font-semibold tabular-nums">
            {metrics.dailyCalorieTarget} kcal · {metrics.waterIntakeLiters}L water
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Macros (P/C/F)</span>
          <span className="font-semibold tabular-nums">
            {metrics.protein.grams}g / {metrics.carbs.grams}g / {metrics.fats.grams}g
          </span>
        </div>
      </div>

      {plan.summaryNote && (
        <p className="text-sm text-slate-700 italic">{plan.summaryNote}</p>
      )}

      {/* Days & Meals */}
      <div className="space-y-6">
        {plan.days.map((day) => (
          <div key={day.day} className="space-y-2 print-break-inside-avoid">
            <div className="flex items-baseline justify-between border-b border-slate-300 pb-1">
              <h2 className="text-base font-bold text-slate-900">{day.day}</h2>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                Total: {day.totalCalories} kcal · P {day.totalProteinG}g · C{' '}
                {day.totalCarbsG}g · F {day.totalFatsG}g
              </span>
            </div>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1.5 pr-3 font-medium">Meal</th>
                  <th className="py-1.5 pr-3 font-medium">Dish &amp; Prep Tip</th>
                  <th className="py-1.5 pr-3 font-medium">Portion</th>
                  <th className="py-1.5 text-right font-medium">kcal</th>
                  <th className="py-1.5 text-right font-medium">P / C / F</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {day.meals.map((meal) => (
                  <tr key={meal.id}>
                    <td className="py-2 pr-3 font-semibold align-top whitespace-nowrap">
                      {meal.slot}
                    </td>
                    <td className="py-2 pr-3 align-top">
                      <div className="font-semibold text-slate-900">
                        {meal.dishName}
                      </div>
                      <div className="text-slate-600 mt-0.5">{meal.prepTip}</div>
                    </td>
                    <td className="py-2 pr-3 align-top whitespace-nowrap">
                      {meal.portionSize}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums align-top whitespace-nowrap">
                      {meal.calories}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums align-top whitespace-nowrap">
                      {meal.proteinG}g / {meal.carbsG}g / {meal.fatsG}g
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {/* Grocery Summary */}
      <div className="pt-4 border-t border-slate-300 print-break-inside-avoid">
        <h2 className="text-base font-bold text-slate-900 mb-3">
          Grocery Checklist
        </h2>
        <div className="grid grid-cols-2 gap-4 text-xs">
          {GROCERY_CATEGORIES.map((cat) => (
            <div key={cat} className="border border-slate-200 rounded p-3">
              <h3 className="font-semibold text-slate-900 mb-1.5">{cat}</h3>
              <ul className="space-y-1">
                {groceryByCategory[cat].map((item) => (
                  <li key={item.key} className="flex justify-between gap-2">
                    <span>[ ] {item.name}</span>
                    <span className="font-mono tabular-nums text-slate-600">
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
  );
}
