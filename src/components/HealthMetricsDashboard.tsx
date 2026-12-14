import { AlertTriangle, Droplets, Flame, Scale, Target } from 'lucide-react';
import type {
  BmiCategory,
  FitnessGoal,
  HealthMetrics,
  UserProfile,
} from '../types/nutrition.ts';

interface HealthMetricsDashboardProps {
  profile: UserProfile;
  metrics: HealthMetrics;
  onSelectGoal?: (goal: FitnessGoal) => void;
}

const BMI_BADGE_STYLES: Record<BmiCategory, string> = {
  Underweight: 'bg-sky-50 text-sky-800 border-sky-200',
  Normal: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Overweight: 'bg-amber-50 text-amber-800 border-amber-200',
  Obese: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function HealthMetricsDashboard({
  profile,
  metrics,
  onSelectGoal,
}: HealthMetricsDashboardProps) {
  const calorieDelta = metrics.dailyCalorieTarget - metrics.tdee;
  const losingWeightConflict =
    profile.targetWeightKg < profile.currentWeightKg &&
    profile.fitnessGoal === 'Muscle Gain';
  const gainingWeightConflict =
    profile.targetWeightKg > profile.currentWeightKg &&
    profile.fitnessGoal === 'Weight Loss';
  const hasGoalConflict = losingWeightConflict || gainingWeightConflict;
  const calorieDeltaLabel =
    calorieDelta === 0
      ? 'Maintenance target'
      : calorieDelta < 0
        ? `${Math.abs(calorieDelta)} kcal daily deficit`
        : `+${calorieDelta} kcal daily surplus`;

  const weightDiffLabel =
    metrics.weightDifferenceKg === 0
      ? 'At target weight'
      : metrics.weightDifferenceKg < 0
        ? `${Math.abs(metrics.weightDifferenceKg)} kg to lose`
        : `+${metrics.weightDifferenceKg} kg to gain`;

  const displayName = profile.fullName?.trim();

  return (
    <section
      id="metrics-section"
      aria-label="Health Metrics Dashboard"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {displayName
              ? `Health Metrics & Daily Targets for ${displayName}`
              : 'Health Metrics & Daily Targets'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculated via Mifflin-St Jeor equation · {profile.dietaryPreference} ·{' '}
            {profile.fitnessGoal}
          </p>
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums">
          {profile.currentWeightKg} kg → {profile.targetWeightKg} kg ({weightDiffLabel})
        </span>
      </div>

      {/* 4-Column KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 py-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Scale className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            Body Mass Index
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="text-2xl font-bold text-slate-900 tabular-nums font-mono">
              {metrics.bmi.toFixed(1)}
            </span>
            <span
              className={`px-2 py-0.5 text-xs font-medium border rounded-md whitespace-nowrap ${BMI_BADGE_STYLES[metrics.bmiCategory]}`}
            >
              {metrics.bmiCategory}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Healthy range: 18.5 – 24.9
          </p>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Flame className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            Basal Metabolic Rate
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {metrics.bmr.toLocaleString()}
            <span className="text-xs font-sans font-normal text-slate-500 ml-1">
              kcal
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Resting energy burn/day</p>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Target className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            Total Daily Burn (TDEE)
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {metrics.tdee.toLocaleString()}
            <span className="text-xs font-sans font-normal text-slate-500 ml-1">
              kcal
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{profile.activityLevel}</p>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Droplets className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
            Daily Water Intake
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-mono">
            {metrics.waterIntakeLiters.toFixed(1)}
            <span className="text-xs font-sans font-normal text-slate-500 ml-1">
              L / day
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Approx. {Math.round((metrics.waterIntakeLiters * 1000) / 250)} glasses
            (250 ml)
          </p>
        </div>
      </div>

      {/* Calorie Target & Macronutrient Breakdown */}
      <div className="pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Recommended Daily Calorie Target
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-bold text-emerald-700 tabular-nums font-mono">
                {metrics.dailyCalorieTarget.toLocaleString()}
              </span>
              <span className="text-sm font-medium text-slate-600">
                kcal / day
              </span>
              <span className="text-xs text-slate-500">
                · {calorieDeltaLabel}
              </span>
              {hasGoalConflict && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md">
                  <AlertTriangle className="w-3 h-3 text-amber-600" aria-hidden="true" />
                  {losingWeightConflict
                    ? 'Surplus conflicts with weight loss target'
                    : 'Deficit conflicts with weight gain target'}
                </span>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Split across {profile.mealsPerDay} meals/day (~
            {Math.round(metrics.dailyCalorieTarget / profile.mealsPerDay)} kcal avg)
          </div>
        </div>

        {hasGoalConflict && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 bg-amber-50/80 border border-amber-200 rounded-lg text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                {losingWeightConflict
                  ? `Your target weight (${profile.targetWeightKg} kg) is below your current weight (${profile.currentWeightKg} kg), while Muscle Gain adds a +300 kcal surplus.`
                  : `Your target weight (${profile.targetWeightKg} kg) is above your current weight (${profile.currentWeightKg} kg), while Weight Loss creates a caloric deficit.`}
              </span>
            </div>
            {onSelectGoal && (
              <button
                type="button"
                onClick={() =>
                  onSelectGoal(losingWeightConflict ? 'Weight Loss' : 'Muscle Gain')
                }
                className="px-3 py-1.5 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-300/80 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to {losingWeightConflict ? 'Weight Loss' : 'Muscle Gain'}
              </button>
            )}
          </div>
        )}

        {/* Combined Macro Ratio Bar */}
        <div
          aria-label="Macronutrient calorie distribution"
          className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100 mb-5"
        >
          <div
            style={{ width: `${metrics.protein.percentage}%` }}
            className="bg-emerald-600 h-full"
            title={`Protein ${metrics.protein.percentage}%`}
          />
          <div
            style={{ width: `${metrics.carbs.percentage}%` }}
            className="bg-amber-500 h-full"
            title={`Carbs ${metrics.carbs.percentage}%`}
          />
          <div
            style={{ width: `${metrics.fats.percentage}%` }}
            className="bg-sky-500 h-full"
            title={`Fats ${metrics.fats.percentage}%`}
          />
        </div>

        {/* Individual Macro Progress Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-800">Protein</span>
              <span className="font-mono tabular-nums text-slate-700 font-semibold">
                {metrics.protein.grams}g · {metrics.protein.percentage}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${metrics.protein.percentage}%` }}
                className="h-full bg-emerald-600 rounded-full"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {metrics.protein.calories} kcal (4 kcal/g)
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-800">Carbohydrates</span>
              <span className="font-mono tabular-nums text-slate-700 font-semibold">
                {metrics.carbs.grams}g · {metrics.carbs.percentage}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${metrics.carbs.percentage}%` }}
                className="h-full bg-amber-500 rounded-full"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {metrics.carbs.calories} kcal (4 kcal/g)
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-800">Healthy Fats</span>
              <span className="font-mono tabular-nums text-slate-700 font-semibold">
                {metrics.fats.grams}g · {metrics.fats.percentage}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${metrics.fats.percentage}%` }}
                className="h-full bg-sky-500 rounded-full"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {metrics.fats.calories} kcal (9 kcal/g)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
