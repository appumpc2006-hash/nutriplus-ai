import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Download,
  Leaf,
  Loader2,
  ShoppingBasket,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { ExportReportModal } from './components/ExportReportModal.tsx';
import { GroceryListSection } from './components/GroceryListSection.tsx';
import { HealthMetricsDashboard } from './components/HealthMetricsDashboard.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { MealCard } from './components/MealCard.tsx';
import { PrintDietReport } from './components/PrintDietReport.tsx';
import { ProfileForm } from './components/ProfileForm.tsx';
import type {
  DietPlanResponse,
  MealItem,
  PlanHorizon,
  UserProfile,
} from './types/nutrition.ts';
import {
  generateFallbackDietPlan,
  generateFallbackSwapMeal,
} from './utils/fallbackMeals.ts';
import {
  DEFAULT_PROFILE,
  SAMPLE_PROFILE,
  aggregateGroceryList,
  calculateHealthMetrics,
  validateProfile,
} from './utils/nutrition.ts';

const STORAGE_KEYS = {
  profile: 'nutriplan_profile_v1',
  plan: 'nutriplan_plan_v1',
  checked: 'nutriplan_grocery_checked_v1',
};

type WorkspaceTab = 'meals' | 'grocery';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.profile);
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch {
      // Ignore storage read error
    }
    return DEFAULT_PROFILE;
  });

  const [horizon, setHorizon] = useState<PlanHorizon>('daily');

  const [plan, setPlan] = useState<DietPlanResponse | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.plan);
      if (saved) return JSON.parse(saved) as DietPlanResponse;
    } catch {
      // Ignore storage read error
    }
    return null;
  });

  const [checkedGroceryKeys, setCheckedGroceryKeys] = useState<
    Record<string, boolean>
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.checked);
      if (saved) return JSON.parse(saved) as Record<string, boolean>;
    } catch {
      // Ignore storage read error
    }
    return {};
  });

  const [view, setView] = useState<'landing' | 'planner'>('landing');
  const [formStep, setFormStep] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('meals');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [groceryScope, setGroceryScope] = useState<'all' | 'day'>('all');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [swappingMealId, setSwappingMealId] = useState<string | null>(null);
  const [swapNotices, setSwapNotices] = useState<Record<string, string>>({});
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [offlineNotice, setOfflineNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasValidationAlert, setHasValidationAlert] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage write error
    }
  }, [profile]);

  useEffect(() => {
    try {
      if (plan) {
        localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(plan));
      } else {
        localStorage.removeItem(STORAGE_KEYS.plan);
      }
    } catch {
      // Ignore storage write error
    }
  }, [plan]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.checked,
        JSON.stringify(checkedGroceryKeys),
      );
    } catch {
      // Ignore storage write error
    }
  }, [checkedGroceryKeys]);

  const safeProfile: UserProfile = useMemo(
    () => ({
      ...profile,
      age: Number.isFinite(profile.age) ? profile.age : 28,
      heightCm: Number.isFinite(profile.heightCm) ? profile.heightCm : 165,
      currentWeightKg: Number.isFinite(profile.currentWeightKg)
        ? profile.currentWeightKg
        : 64,
      targetWeightKg: Number.isFinite(profile.targetWeightKg)
        ? profile.targetWeightKg
        : 60,
    }),
    [profile],
  );

  const metrics = useMemo(
    () => calculateHealthMetrics(safeProfile),
    [safeProfile],
  );

  const activeDay = useMemo(() => {
    if (!plan || plan.days.length === 0) return null;
    return plan.days[selectedDayIndex] ?? plan.days[0];
  }, [plan, selectedDayIndex]);

  const groceryDays = useMemo(() => {
    if (!plan) return [];
    if (plan.horizon === 'weekly' && groceryScope === 'day' && activeDay) {
      return [activeDay];
    }
    return plan.days;
  }, [plan, groceryScope, activeDay]);

  const groceryByCategory = useMemo(
    () => aggregateGroceryList(groceryDays),
    [groceryDays],
  );

  const totalGroceryItems = useMemo(
    () =>
      Object.values(groceryByCategory).reduce(
        (sum, list) => sum + list.length,
        0,
      ),
    [groceryByCategory],
  );

  const scrollToDashboardResults = () => {
    window.setTimeout(() => {
      const target =
        document.getElementById('metrics-section') ||
        document.getElementById('workspace-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleGeneratePlan = async (overrideHorizon?: PlanHorizon) => {
    const validationErrors = validateProfile(profile);
    const errorMessages = Object.values(validationErrors);
    if (errorMessages.length > 0) {
      setFormStep(0);
      setHasValidationAlert(true);
      setErrorMsg(`Please fix your Biometrics before generating: ${errorMessages.join(' ')}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetHorizon = overrideHorizon ?? horizon;
    setHorizon(targetHorizon);
    setHasValidationAlert(false);
    setErrorMsg(null);
    setOfflineNotice(null);
    setActiveTab('meals');
    setIsGenerating(true);

    // Immediately bring the loading/results workspace into view
    window.setTimeout(() => {
      const workspaceEl = document.getElementById('workspace-section');
      if (workspaceEl) {
        workspaceEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);

    setSwapNotices({});

    const fetchPlanOnce = async (): Promise<DietPlanResponse> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 18000);
      try {
        const response = await fetch('/api/generate-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            profile: safeProfile,
            metrics,
            horizon: targetHorizon,
          }),
        });

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Non-JSON response');
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'AI service busy');
        }

        const generated = data as DietPlanResponse;
        if (!Array.isArray(generated.days) || generated.days.length === 0) {
          throw new Error('Empty plan returned');
        }

        return generated;
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    try {
      let generated: DietPlanResponse;
      try {
        generated = await fetchPlanOnce();
      } catch {
        // Retry once automatically before falling back to local engine
        await new Promise((resolve) => window.setTimeout(resolve, 750));
        generated = await fetchPlanOnce();
      }

      setPlan(generated);
      setSelectedDayIndex(0);
      setActiveTab('meals');
      setCheckedGroceryKeys({});
      setSwapNotices({});
      setOfflineNotice(null);
      scrollToDashboardResults();
    } catch {
      const fallbackPlan = generateFallbackDietPlan(
        safeProfile,
        metrics,
        targetHorizon,
      );
      setPlan(fallbackPlan);
      setSelectedDayIndex(0);
      setActiveTab('meals');
      setCheckedGroceryKeys({});
      setSwapNotices({});
      setOfflineNotice(
        'Using Smart Offline Nutrition Engine — Plan matched to your exact calorie & macro targets.',
      );
      scrollToDashboardResults();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSwapMeal = async (mealToReplace: MealItem) => {
    if (!plan || !activeDay) return;
    setHasValidationAlert(false);
    setErrorMsg(null);
    setSwappingMealId(mealToReplace.id);

    const applyReplacement = (replacement: MealItem, notice: string) => {
      setPlan((prev) => {
        if (!prev) return prev;
        const updatedDays = prev.days.map((day, dIdx) => {
          if (dIdx !== selectedDayIndex) return day;
          const updatedMeals = day.meals.map((m) =>
            m.id === mealToReplace.id ? replacement : m,
          );
          return {
            ...day,
            meals: updatedMeals,
            totalCalories: updatedMeals.reduce((s, m) => s + m.calories, 0),
            totalProteinG: updatedMeals.reduce((s, m) => s + m.proteinG, 0),
            totalCarbsG: updatedMeals.reduce((s, m) => s + m.carbsG, 0),
            totalFatsG: updatedMeals.reduce((s, m) => s + m.fatsG, 0),
          };
        });
        return { ...prev, days: updatedDays };
      });
      setSwapNotices((prev) => ({
        ...prev,
        [replacement.id]: notice,
      }));
    };

    const fetchSwapOnce = async (): Promise<MealItem> => {
      const existingDishNames = activeDay.meals.map((m) => m.dishName);
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch('/api/swap-meal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            profile: safeProfile,
            mealToReplace,
            existingDishNames,
          }),
        });

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Non-JSON response');
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'AI service busy');
        }

        return data.meal as MealItem;
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    try {
      let swappedMeal: MealItem;
      try {
        swappedMeal = await fetchSwapOnce();
      } catch {
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        swappedMeal = await fetchSwapOnce();
      }

      applyReplacement(
        swappedMeal,
        'Swapped with an equal-calorie AI alternative. Plan totals updated.',
      );
    } catch {
      const fallbackMeal = generateFallbackSwapMeal(
        safeProfile,
        metrics,
        mealToReplace,
        activeDay.meals.map((m) => m.dishName),
      );
      applyReplacement(
        fallbackMeal,
        'Swapped via Smart Offline Nutrition Engine — matched to your exact calories & macros.',
      );
    } finally {
      setSwappingMealId(null);
    }
  };

  const handleLoadSample = () => {
    setProfile(SAMPLE_PROFILE);
    setErrorMsg(null);
    setOfflineNotice(null);
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setPlan(null);
    setCheckedGroceryKeys({});
    setSwapNotices({});
    setErrorMsg(null);
    setOfflineNotice(null);
  };

  const handlePrint = () => {
    if (!plan) return;
    setExportModalOpen(true);
  };

  const navigateToSection = (sectionId: string, tab?: WorkspaceTab) => {
    if (tab) setActiveTab(tab);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartPlanner = (prefill?: Partial<UserProfile>) => {
    if (prefill) {
      setProfile((prev) => ({ ...prev, ...prefill }));
      setPlan(null);
      setCheckedGroceryKeys({});
    }
    setErrorMsg(null);
    setView('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchDemo = () => {
    setProfile(SAMPLE_PROFILE);
    setErrorMsg(null);
    setView('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'landing') {
    return (
      <LandingPage
        onStartPlanner={handleStartPlanner}
        onLaunchDemo={handleLaunchDemo}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            NutriPlan AI
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => {
                setView('landing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('profile-section')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('metrics-section')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Metrics
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('workspace-section', 'meals')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Meal Plan
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('workspace-section', 'grocery')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Grocery List
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleGeneratePlan()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {plan ? 'Regenerate Plan' : 'Generate Plan'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main id="top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 no-print">
        {/* Page Heading */}
        <div className="mb-7 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Personalized Nutrition &amp; Diet Planning
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
            Calculate your exact calorie and macronutrient targets, generate daily
            or 7-day meal plans tailored to your cuisine, swap individual dishes
            instantly, and export a categorized grocery checklist.
          </p>
        </div>

        {/* Error / Validation Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-900"
          >
            <div className="flex items-start gap-2.5 flex-1 min-w-[240px]">
              <AlertCircle
                className="w-4 h-4 text-rose-600 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {hasValidationAlert && (
                <button
                  type="button"
                  onClick={() => {
                    setProfile(safeProfile);
                    setHasValidationAlert(false);
                    setErrorMsg(null);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Auto-Fill Defaults
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setHasValidationAlert(false);
                  setErrorMsg(null);
                }}
                className="text-xs font-medium text-rose-700 hover:text-rose-900 whitespace-nowrap cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Friendly Offline Engine Info Notice */}
        {offlineNotice && !errorMsg && (
          <div
            role="status"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs sm:text-sm text-emerald-900"
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
              <CheckCircle2
                className="w-4 h-4 text-emerald-600 shrink-0"
                aria-hidden="true"
              />
              <span>{offlineNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setOfflineNotice(null)}
              className="text-xs font-medium text-emerald-800 hover:text-emerald-950 whitespace-nowrap cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 2-Column Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 items-start">
          {/* Left Column: Multi-Step Input Form */}
          <div className="lg:sticky lg:top-24">
            <ProfileForm
              profile={profile}
              horizon={horizon}
              isGenerating={isGenerating}
              step={formStep}
              onStepChange={setFormStep}
              onProfileChange={setProfile}
              onHorizonChange={setHorizon}
              onLoadSample={() => {
                setHasValidationAlert(false);
                handleLoadSample();
              }}
              onReset={() => {
                setHasValidationAlert(false);
                handleReset();
              }}
              onSubmit={() => handleGeneratePlan()}
            />
          </div>

          {/* Right Column: Live Health Metrics + AI Plan & Grocery Workspace */}
          <div className="space-y-6 min-w-0">
            <HealthMetricsDashboard
              profile={safeProfile}
              metrics={metrics}
              onSelectGoal={(goal) =>
                setProfile((prev) => ({ ...prev, fitnessGoal: goal }))
              }
            />

            {/* Meal Plan & Smart Grocery List Tabs */}
            <section id="workspace-section" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Diet plan workspace tabs"
                  className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'meals'}
                    onClick={() => setActiveTab('meals')}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'meals'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
                    {plan?.horizon === 'weekly' ? 'Weekly Meal Plan' : 'Meal Plan'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'grocery'}
                    onClick={() => setActiveTab('grocery')}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'grocery'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ShoppingBasket className="w-3.5 h-3.5" aria-hidden="true" />
                    Smart Grocery List
                    {totalGroceryItems > 0 && (
                      <span className="font-mono tabular-nums text-emerald-700">
                        ({totalGroceryItems})
                      </span>
                    )}
                  </button>
                </div>

                {plan && (
                  <div className="flex items-center gap-2">
                    {activeTab === 'grocery' && plan.horizon === 'weekly' && (
                      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setGroceryScope('all')}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                            groceryScope === 'all'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Full Week
                        </button>
                        <button
                          type="button"
                          onClick={() => setGroceryScope('day')}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                            groceryScope === 'day'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {activeDay?.day || 'Selected Day'}
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download PDF
                    </button>
                  </div>
                )}
              </div>

              {/* Loading Skeleton */}
              {isGenerating && (
                <div
                  aria-busy="true"
                  aria-label="Generating personalized meal plan"
                  className="space-y-4"
                >
                  <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-3">
                    <Loader2
                      className="w-5 h-5 text-emerald-600 animate-spin shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Generating your custom plan...
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Balancing {metrics.dailyCalorieTarget.toLocaleString()} kcal ·{' '}
                        {metrics.protein.grams}g protein · {safeProfile.cuisineStyle}{' '}
                        {safeProfile.dietaryPreference.toLowerCase()} {horizon === 'weekly' ? '7-day menu' : 'daily menu'}
                      </p>
                    </div>
                  </div>
                  {Array.from({ length: safeProfile.mealsPerDay }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse space-y-3"
                    >
                      <div className="h-3 w-36 bg-slate-200 rounded" />
                      <div className="h-5 w-64 bg-slate-200 rounded" />
                      <div className="grid grid-cols-4 gap-3 py-3 border-y border-slate-100">
                        <div className="h-8 bg-slate-100 rounded" />
                        <div className="h-8 bg-slate-100 rounded" />
                        <div className="h-8 bg-slate-100 rounded" />
                        <div className="h-8 bg-slate-100 rounded" />
                      </div>
                      <div className="h-3 w-4/5 bg-slate-100 rounded" />
                    </div>
                  ))}
                </div>
              )}

              {/* Empty State (no plan yet) */}
              {!isGenerating && !plan && activeTab === 'meals' && (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                    <CalendarDays className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Ready to build your personalized meal plan
                  </h3>
                  <p className="text-sm text-slate-500 mt-1.5 max-w-lg mx-auto">
                    Your live metrics target{' '}
                    <span className="font-semibold text-slate-800 tabular-nums">
                      {metrics.dailyCalorieTarget.toLocaleString()} kcal/day
                    </span>{' '}
                    ({metrics.protein.grams}g protein, {metrics.carbs.grams}g carbs,{' '}
                    {metrics.fats.grams}g fats). Generate a 1-day blueprint or a
                    full 7-day weekly menu.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleGeneratePlan('daily')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      Generate Daily Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGeneratePlan('weekly')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      Generate 7-Day Weekly Plan
                    </button>
                  </div>
                </div>
              )}

              {/* Populated Meal Plan Tab */}
              {!isGenerating && plan && activeTab === 'meals' && activeDay && (
                <div className="space-y-4">
                  {/* Weekly Day Selector */}
                  {plan.horizon === 'weekly' && plan.days.length > 1 && (
                    <div
                      role="tablist"
                      aria-label="Days of the week"
                      className="flex items-center gap-1.5 overflow-x-auto pb-1"
                    >
                      {plan.days.map((d, idx) => {
                        const isSelected = idx === selectedDayIndex;
                        return (
                          <button
                            key={d.day}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setSelectedDayIndex(idx)}
                            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {d.day}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Day Summary Banner */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                        <span>{activeDay.day}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500 font-normal">
                          {activeDay.meals.length} meals planned
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-1">
                        {plan.summaryNote}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-2.5 shrink-0">
                      <div>
                        <span className="block text-[10px] font-sans text-slate-500">
                          Plan Total
                        </span>
                        <span className="font-semibold text-slate-900">
                          {activeDay.totalCalories} kcal
                        </span>
                      </div>
                      <div className="h-6 w-px bg-slate-200" />
                      <div>
                        <span className="block text-[10px] font-sans text-slate-500">
                          Protein
                        </span>
                        <span className="font-semibold text-emerald-700">
                          {activeDay.totalProteinG}g
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-sans text-slate-500">
                          Carbs
                        </span>
                        <span className="font-semibold text-amber-700">
                          {activeDay.totalCarbsG}g
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-sans text-slate-500">
                          Fats
                        </span>
                        <span className="font-semibold text-sky-700">
                          {activeDay.totalFatsG}g
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Meal Cards */}
                  <div className="space-y-3.5">
                    {activeDay.meals.map((meal) => (
                      <MealCard
                        key={meal.id}
                        meal={meal}
                        isSwapping={swappingMealId === meal.id}
                        disabled={isGenerating || swappingMealId !== null}
                        swapNotice={swapNotices[meal.id] ?? null}
                        onSwap={handleSwapMeal}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Smart Grocery List Tab */}
              {!isGenerating && activeTab === 'grocery' && (
                <GroceryListSection
                  groupedItems={groceryByCategory}
                  checkedKeys={checkedGroceryKeys}
                  scopeLabel={
                    plan
                      ? plan.horizon === 'weekly' && groceryScope === 'all'
                        ? 'Aggregated across all 7 days of your weekly plan'
                        : `Aggregated from ${activeDay?.day || 'your daily'} meal plan`
                      : 'Generate a meal plan to populate ingredients'
                  }
                  onToggleItem={(key) =>
                    setCheckedGroceryKeys((prev) => ({
                      ...prev,
                      [key]: !prev[key],
                    }))
                  }
                  onClearChecked={() => setCheckedGroceryKeys({})}
                />
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Download Nutrition Report Modal */}
      <ExportReportModal
        isOpen={exportModalOpen}
        profile={safeProfile}
        metrics={metrics}
        plan={plan}
        groceryByCategory={groceryByCategory}
        onClose={() => setExportModalOpen(false)}
      />

      {/* Print-Only Formatted Nutrition Report */}
      <PrintDietReport
        profile={safeProfile}
        metrics={metrics}
        plan={plan}
        groceryByCategory={groceryByCategory}
      />
    </div>
  );
}
