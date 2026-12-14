import { useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type {
  ActivityLevel,
  BudgetTier,
  CuisineStyle,
  DietaryPreference,
  FitnessGoal,
  Gender,
  MealsPerDay,
  PlanHorizon,
  UserProfile,
} from '../types/nutrition.ts';
import { ACTIVITY_DESCRIPTIONS, validateProfile } from '../utils/nutrition.ts';

interface ProfileFormProps {
  profile: UserProfile;
  horizon: PlanHorizon;
  isGenerating: boolean;
  step?: number;
  onStepChange?: (step: number) => void;
  onProfileChange: (next: UserProfile) => void;
  onHorizonChange: (horizon: PlanHorizon) => void;
  onLoadSample: () => void;
  onReset: () => void;
  onSubmit: () => void;
}

const GENDERS: Gender[] = ['Male', 'Female', 'Other'];
const ACTIVITY_LEVELS: ActivityLevel[] = [
  'Sedentary',
  'Lightly Active',
  'Moderately Active',
  'Very Active',
];
const FITNESS_GOALS: FitnessGoal[] = [
  'Weight Loss',
  'Muscle Gain',
  'Maintenance',
  'General Wellness',
];
const DIETARY_PREFS: DietaryPreference[] = [
  'Vegetarian',
  'Non-Vegetarian',
  'Eggetarian',
  'Vegan',
  'Keto',
];
const CUISINE_STYLES: CuisineStyle[] = [
  'Indian',
  'Mediterranean',
  'Continental',
  'Mixed',
];
const BUDGET_TIERS: BudgetTier[] = ['Student/Budget-Friendly', 'Standard'];
const MEALS_OPTIONS: MealsPerDay[] = [3, 4, 5];

const STEPS = [
  { id: 0, label: 'Biometrics' },
  { id: 1, label: 'Activity & Goals' },
  { id: 2, label: 'Diet & Kitchen' },
] as const;

export function ProfileForm({
  profile,
  horizon,
  isGenerating,
  step: controlledStep,
  onStepChange,
  onProfileChange,
  onHorizonChange,
  onLoadSample,
  onReset,
  onSubmit,
}: ProfileFormProps) {
  const [internalStep, setInternalStep] = useState<number>(0);
  const [touchedErrors, setTouchedErrors] = useState<Record<string, string>>({});

  const step = controlledStep ?? internalStep;
  const setStep = (next: number | ((prev: number) => number)) => {
    const resolved = typeof next === 'function' ? next(step) : next;
    setInternalStep(resolved);
    onStepChange?.(resolved);
  };

  const updateField = <K extends keyof UserProfile>(
    key: K,
    value: UserProfile[K],
  ) => {
    const updated = { ...profile, [key]: value };
    // Auto-align Maintenance / General Wellness when user sets a clear weight-loss target
    if (
      (key === 'targetWeightKg' || key === 'currentWeightKg') &&
      Number.isFinite(updated.targetWeightKg) &&
      Number.isFinite(updated.currentWeightKg) &&
      updated.targetWeightKg < updated.currentWeightKg &&
      (updated.fitnessGoal === 'Maintenance' ||
        updated.fitnessGoal === 'General Wellness')
    ) {
      updated.fitnessGoal = 'Weight Loss';
    }
    onProfileChange(updated);
    if (touchedErrors[key]) {
      const nextErrors = validateProfile(updated);
      setTouchedErrors(nextErrors);
    }
  };

  const losingWeightConflict =
    Number.isFinite(profile.targetWeightKg) &&
    Number.isFinite(profile.currentWeightKg) &&
    profile.targetWeightKg < profile.currentWeightKg &&
    profile.fitnessGoal === 'Muscle Gain';
  const gainingWeightConflict =
    Number.isFinite(profile.targetWeightKg) &&
    Number.isFinite(profile.currentWeightKg) &&
    profile.targetWeightKg > profile.currentWeightKg &&
    profile.fitnessGoal === 'Weight Loss';
  const hasGoalConflict = losingWeightConflict || gainingWeightConflict;

  const handleNumberInput = (
    key: 'age' | 'heightCm' | 'currentWeightKg' | 'targetWeightKg',
    raw: string,
  ) => {
    const parsed = raw === '' ? NaN : Number(raw);
    updateField(key, parsed);
  };

  const handleStepNext = () => {
    if (step === 0) {
      const currentErrors = validateProfile(profile);
      setTouchedErrors(currentErrors);
      if (Object.keys(currentErrors).length > 0) return;
    }
    setStep((prev) => Math.min(2, prev + 1));
  };

  const handleGenerateClick = () => {
    const currentErrors = validateProfile(profile);
    setTouchedErrors(currentErrors);
    if (Object.keys(currentErrors).length > 0) {
      setStep(0);
    }
    onSubmit();
  };

  return (
    <section
      id="profile-section"
      aria-label="User Nutrition Profile Form"
      className="bg-white border border-slate-200 rounded-xl p-6 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Nutrition Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Step {step + 1} of 3 — {STEPS[step].label}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTouchedErrors({});
              onLoadSample();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Load Sample Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setTouchedErrors({});
              onReset();
            }}
            title="Reset profile to defaults"
            aria-label="Reset profile to defaults"
            className="inline-flex items-center justify-center w-8 h-8 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Stepper Tabs */}
      <div
        role="tablist"
        aria-label="Profile form steps"
        className="flex items-stretch gap-1 p-1 mt-4 bg-slate-100 rounded-lg w-full box-border"
      >
        {STEPS.map((s) => {
          const isActive = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setStep(s.id)}
              className={`min-w-0 flex-1 flex items-center justify-center text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-normal text-center leading-tight px-2 py-2 box-border max-w-full cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.id + 1}. {s.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-5">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="input-full-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="input-full-name"
                type="text"
                placeholder="e.g., Rahul Sharma"
                value={profile.fullName ?? ''}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="input-age"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Age (years)
                </label>
                <input
                  id="input-age"
                  type="number"
                  min={13}
                  max={100}
                  value={Number.isNaN(profile.age) ? '' : profile.age}
                  onChange={(e) => handleNumberInput('age', e.target.value)}
                  className={`w-full px-3 py-2 text-sm tabular-nums bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 ${
                    touchedErrors.age ? 'border-red-400' : 'border-slate-200'
                  }`}
                />
                {touchedErrors.age && (
                  <p className="text-xs text-red-600 mt-1">{touchedErrors.age}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="input-height"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Height (cm)
                </label>
                <input
                  id="input-height"
                  type="number"
                  min={110}
                  max={240}
                  value={Number.isNaN(profile.heightCm) ? '' : profile.heightCm}
                  onChange={(e) => handleNumberInput('heightCm', e.target.value)}
                  className={`w-full px-3 py-2 text-sm tabular-nums bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 ${
                    touchedErrors.heightCm ? 'border-red-400' : 'border-slate-200'
                  }`}
                />
                {touchedErrors.heightCm && (
                  <p className="text-xs text-red-600 mt-1">
                    {touchedErrors.heightCm}
                  </p>
                )}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Gender
              </span>
              <div className="grid grid-cols-3 gap-2 w-full">
                {GENDERS.map((g) => {
                  const selected = profile.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateField('gender', g)}
                      className={`box-border max-w-full py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg border transition-colors text-center whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="input-current-weight"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Current Weight (kg)
                </label>
                <input
                  id="input-current-weight"
                  type="number"
                  min={30}
                  max={250}
                  step="0.5"
                  value={
                    Number.isNaN(profile.currentWeightKg)
                      ? ''
                      : profile.currentWeightKg
                  }
                  onChange={(e) =>
                    handleNumberInput('currentWeightKg', e.target.value)
                  }
                  className={`w-full px-3 py-2 text-sm tabular-nums bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 ${
                    touchedErrors.currentWeightKg
                      ? 'border-red-400'
                      : 'border-slate-200'
                  }`}
                />
                {touchedErrors.currentWeightKg && (
                  <p className="text-xs text-red-600 mt-1">
                    {touchedErrors.currentWeightKg}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="input-target-weight"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Target Weight (kg)
                </label>
                <input
                  id="input-target-weight"
                  type="number"
                  min={30}
                  max={250}
                  step="0.5"
                  value={
                    Number.isNaN(profile.targetWeightKg)
                      ? ''
                      : profile.targetWeightKg
                  }
                  onChange={(e) =>
                    handleNumberInput('targetWeightKg', e.target.value)
                  }
                  className={`w-full px-3 py-2 text-sm tabular-nums bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 ${
                    touchedErrors.targetWeightKg
                      ? 'border-red-400'
                      : 'border-slate-200'
                  }`}
                />
                {touchedErrors.targetWeightKg && (
                  <p className="text-xs text-red-600 mt-1">
                    {touchedErrors.targetWeightKg}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Activity Level
              </span>
              <div className="space-y-2">
                {ACTIVITY_LEVELS.map((level) => {
                  const selected = profile.activityLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => updateField('activityLevel', level)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium ${
                            selected ? 'text-emerald-950' : 'text-slate-900'
                          }`}
                        >
                          {level}
                        </span>
                        {selected && (
                          <span className="text-xs font-medium text-emerald-700">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {ACTIVITY_DESCRIPTIONS[level]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Fitness Goal
              </span>
              <div className="grid grid-cols-2 gap-2 w-full">
                {FITNESS_GOALS.map((goal) => {
                  const selected = profile.fitnessGoal === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => updateField('fitnessGoal', goal)}
                      className={`box-border max-w-full py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-normal text-center leading-snug cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {goal}
                    </button>
                  );
                })}
              </div>

              {hasGoalConflict && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      {losingWeightConflict
                        ? `Target weight (${profile.targetWeightKg} kg) is lower than current weight (${profile.currentWeightKg} kg), but Muscle Gain adds +300 kcal surplus.`
                        : `Target weight (${profile.targetWeightKg} kg) is higher than current weight (${profile.currentWeightKg} kg), but Weight Loss sets a caloric deficit.`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'fitnessGoal',
                        losingWeightConflict ? 'Weight Loss' : 'Muscle Gain',
                      )
                    }
                    className="px-2.5 py-1 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-300/80 rounded-md cursor-pointer"
                  >
                    Switch to {losingWeightConflict ? 'Weight Loss' : 'Muscle Gain'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Dietary Preference
              </span>
              <div className="flex flex-wrap gap-2 w-full">
                {DIETARY_PREFS.map((pref) => {
                  const selected = profile.dietaryPreference === pref;
                  return (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => updateField('dietaryPreference', pref)}
                      className={`box-border max-w-full py-2 px-3.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {pref}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Cuisine Style
              </span>
              <div className="grid grid-cols-2 gap-2 w-full">
                {CUISINE_STYLES.map((style) => {
                  const selected = profile.cuisineStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => updateField('cuisineStyle', style)}
                      className={`box-border max-w-full py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg border transition-colors text-center whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Daily Budget Tier
              </span>
              <div className="grid grid-cols-2 gap-2 w-full">
                {BUDGET_TIERS.map((tier) => {
                  const selected = profile.budgetTier === tier;
                  const displayLabel =
                    tier === 'Student/Budget-Friendly'
                      ? 'Student / Budget-Friendly'
                      : tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => updateField('budgetTier', tier)}
                      className={`box-border max-w-full min-h-[44px] flex items-center justify-center px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg border whitespace-normal text-center leading-snug transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {displayLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Meals Per Day
              </span>
              <div className="grid grid-cols-3 gap-2 w-full">
                {MEALS_OPTIONS.map((count) => {
                  const selected = profile.mealsPerDay === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => updateField('mealsPerDay', count)}
                      className={`box-border max-w-full py-2.5 px-2 text-xs sm:text-sm font-medium rounded-lg border tabular-nums text-center whitespace-nowrap transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {count} Meals
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="input-allergies"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Food Allergies / Exclusions (optional)
              </label>
              <input
                id="input-allergies"
                type="text"
                placeholder="e.g., Peanuts, lactose, mushrooms, shellfish"
                value={profile.allergies}
                onChange={(e) => updateField('allergies', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* Plan Horizon & Navigation Footer */}
      <div className="mt-6 pt-5 border-t border-slate-100 space-y-4">
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">
            Plan Duration
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg w-full box-border">
            <button
              type="button"
              onClick={() => onHorizonChange('daily')}
              className={`box-border max-w-full py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-normal text-center leading-tight cursor-pointer ${
                horizon === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daily Plan (1 Day)
            </button>
            <button
              type="button"
              onClick={() => onHorizonChange('weekly')}
              className={`box-border max-w-full py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-normal text-center leading-tight cursor-pointer ${
                horizon === 'weekly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Weekly Plan (7 Days)
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 2 ? (
            <button
              type="button"
              onClick={handleStepNext}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Next Step
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateClick}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Generating your custom plan...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Generate {horizon === 'weekly' ? 'Weekly' : 'Daily'} Plan
                </>
              )}
            </button>
          )}
        </div>

        {step < 2 && (
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerateClick}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Generating your custom plan...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Generate {horizon === 'weekly' ? 'Weekly' : 'Daily'} Plan Now
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
}
