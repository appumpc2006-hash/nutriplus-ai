import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Droplets,
  Flame,
  Globe2,
  GraduationCap,
  Leaf,
  Menu,
  RefreshCw,
  ShoppingBasket,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { FitnessGoal, Gender, UserProfile } from '../types/nutrition.ts';
import { SAMPLE_PROFILE, calculateHealthMetrics } from '../utils/nutrition.ts';

interface LandingPageProps {
  onStartPlanner: (prefill?: Partial<UserProfile>) => void;
  onLaunchDemo: () => void;
}

const PROJECT_CREATORS = [
  {
    role: 'Member 1',
    name: 'YOGESH.M',
    usn: '1CR24CS216',
  },
  {
    role: 'Member 2',
    name: 'RAKSHIT.CM',
    usn: '1CR24CS143',
  },
] as const;

const HERO_SAMPLE_MEALS = [
  {
    slot: 'Lunch',
    dish: 'Paneer Tikka Quinoa Bowl',
    portion: '1 bowl (340 g)',
    calories: 480,
    protein: 32,
    carbs: 46,
    fats: 16,
  },
  {
    slot: 'Lunch',
    dish: 'Herb Grilled Chicken & Millet Salad',
    portion: '1 plate (360 g)',
    calories: 485,
    protein: 38,
    carbs: 42,
    fats: 15,
  },
  {
    slot: 'Lunch',
    dish: 'Moong Dal Chilla with Mint Yogurt',
    portion: '3 chillas (310 g)',
    calories: 470,
    protein: 29,
    carbs: 52,
    fats: 14,
  },
];

const SAMPLE_BLUEPRINTS: Array<{
  title: string;
  subtitle: string;
  calories: string;
  macros: string;
  meals: string[];
  profile: Partial<UserProfile>;
}> = [
  {
    title: 'Indian Vegetarian Fat Loss',
    subtitle: 'Budget-friendly · 5 meals/day · High fiber',
    calories: '1,850 kcal',
    macros: 'P 148g · C 176g · F 62g',
    meals: [
      'Breakfast: Besan Chilla with Paneer Stuffing',
      'Lunch: Rajma Brown Rice & Cucumber Kachumber',
      'Dinner: Palak Tofu with 2 Multigrain Rotis',
    ],
    profile: SAMPLE_PROFILE,
  },
  {
    title: 'Mediterranean Muscle Gain',
    subtitle: 'Standard budget · 4 meals/day · Lean protein',
    calories: '2,650 kcal',
    macros: 'P 198g · C 298g · F 74g',
    meals: [
      'Breakfast: Greek Yogurt Parfait with Walnuts & Oats',
      'Lunch: Lemon Herb Chicken, Quinoa & Hummus',
      'Dinner: Baked Salmon with Roasted Sweet Potatoes',
    ],
    profile: {
      age: 25,
      gender: 'Male',
      heightCm: 180,
      currentWeightKg: 74,
      targetWeightKg: 79,
      activityLevel: 'Very Active',
      fitnessGoal: 'Muscle Gain',
      dietaryPreference: 'Non-Vegetarian',
      cuisineStyle: 'Mediterranean',
      allergies: '',
      budgetTier: 'Standard',
      mealsPerDay: 4,
    },
  },
  {
    title: 'Keto Wellness & Focus',
    subtitle: 'Low carb · 3 meals/day · Healthy fats',
    calories: '1,950 kcal',
    macros: 'P 122g · C 39g · F 145g',
    meals: [
      'Breakfast: Spinach Cheddar Omelette with Avocado',
      'Lunch: Paneer & Zucchini Cauliflower Rice Stir-Fry',
      'Dinner: Butter Garlic Tofu & Broccoli Skillet',
    ],
    profile: {
      age: 32,
      gender: 'Female',
      heightCm: 168,
      currentWeightKg: 66,
      targetWeightKg: 64,
      activityLevel: 'Lightly Active',
      fitnessGoal: 'Maintenance',
      dietaryPreference: 'Keto',
      cuisineStyle: 'Mixed',
      allergies: 'Shellfish',
      budgetTier: 'Standard',
      mealsPerDay: 3,
    },
  },
];

const FAQS = [
  {
    question: 'How does NutriPlan AI calculate my daily calories and macros?',
    answer:
      'Your resting metabolic rate (BMR) is computed with the clinically validated Mifflin-St Jeor equation using age, gender, height, and weight, then scaled by your activity multiplier (TDEE) and adjusted safely for your goal.',
  },
  {
    question: 'What happens when I click Swap Meal on a dish?',
    answer:
      'NutriPlan AI regenerates only that specific meal slot while matching its original calorie and macronutrient budget, keeping your full-day totals and dietary exclusions intact.',
  },
  {
    question: 'Does it support Indian, Vegetarian, Eggetarian, and allergy filters?',
    answer:
      'Yes. Every generated plan and replacement dish strictly enforces your dietary preference (Vegetarian, Non-Vegetarian, Eggetarian, Vegan, or Keto), cuisine style, budget tier, and custom excluded ingredients.',
  },
  {
    question: 'Can I save or print my meal plan and grocery list?',
    answer:
      'Yes. Your Smart Grocery List automatically combines quantities across your daily or 7-day weekly menu by category, and the Download / Print button formats a clean PDF report.',
  },
];

export function LandingPage({ onStartPlanner, onLaunchDemo }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroMealIdx, setHeroMealIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Mini Live Calculator state
  const [calcGender, setCalcGender] = useState<Gender>('Male');
  const [calcAge, setCalcAge] = useState<number>(27);
  const [calcWeight, setCalcWeight] = useState<number>(74);
  const [calcGoal, setCalcGoal] = useState<FitnessGoal>('Weight Loss');

  const miniMetrics = useMemo(() => {
    const safeAge = Number.isFinite(calcAge) ? Math.min(100, Math.max(13, calcAge)) : 27;
    const safeWeight = Number.isFinite(calcWeight)
      ? Math.min(250, Math.max(30, calcWeight))
      : 74;

    return calculateHealthMetrics({
      fullName: '',
      age: safeAge,
      gender: calcGender,
      heightCm: calcGender === 'Female' ? 164 : 175,
      currentWeightKg: safeWeight,
      targetWeightKg:
        calcGoal === 'Weight Loss'
          ? Math.max(45, safeWeight - 5)
          : calcGoal === 'Muscle Gain'
            ? safeWeight + 4
            : safeWeight,
      activityLevel: 'Moderately Active',
      fitnessGoal: calcGoal,
      dietaryPreference: 'Vegetarian',
      cuisineStyle: 'Mixed',
      allergies: '',
      budgetTier: 'Standard',
      mealsPerDay: 4,
    });
  }, [calcGender, calcAge, calcWeight, calcGoal]);

  const activeHeroMeal = HERO_SAMPLE_MEALS[heroMealIdx];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#hero"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            NutriPlan AI
          </a>

          {/* Zone 2: Single-line smooth-scroll navigation links */}
          <nav
            aria-label="Landing Page Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="group relative py-1 hover:text-emerald-600 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-0.5 w-full bg-emerald-600 scale-x-0 origin-left transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="group relative py-1 hover:text-emerald-600 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-0.5 w-full bg-emerald-600 scale-x-0 origin-left transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sample-plans')}
              className="group relative py-1 hover:text-emerald-600 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sample Plans
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-0.5 w-full bg-emerald-600 scale-x-0 origin-left transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="group relative py-1 hover:text-emerald-600 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-0.5 w-full bg-emerald-600 scale-x-0 origin-left transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </button>
          </nav>

          {/* Zone 3: Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onStartPlanner()}
              className="group hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#10B981] hover:bg-[#059669] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-95 rounded-lg transition-all duration-200 ease-out whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create My Plan
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sample-plans')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Sample Plans
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              FAQ
            </button>
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onStartPlanner()}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg text-center"
              >
                Create My Plan →
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="hero"
        className="relative bg-gradient-to-b from-slate-50 to-white border-b border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs sm:text-sm font-semibold text-emerald-700 tracking-wide">
                AI-Powered Precision Nutrition · Biometric Macro Engine
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-slate-900 leading-[1.1] text-balance">
                Your Body. Your Goals. Your Custom Diet Plan.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                NutriPlan AI calculates your exact calorie and macronutrient targets
                from your age, gender, weight, and activity level—then builds daily
                and 7-day meal plans matched to your cuisine, budget, and dietary
                preferences.
              </p>

              {/* Dual CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartPlanner()}
                  className="group inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#10B981] hover:bg-[#059669] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-95 rounded-lg transition-all duration-200 ease-out whitespace-nowrap cursor-pointer"
                >
                  Get Your Free Plan
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('sample-plans')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 hover:-translate-y-0.5 active:scale-95 rounded-lg transition-all duration-200 ease-out whitespace-nowrap cursor-pointer"
                >
                  See Sample Menu
                </button>
              </div>

              {/* Clean unboxed highlight strip */}
              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  BMR &amp; Macro Auto-Calc
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  100% Customizable Meals
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  Smart Grocery Lists
                </span>
              </div>
            </div>

            {/* Right Column: Interactive Hero Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-medium text-slate-500">
                      Daily Calorie Target
                    </span>
                    <div className="mt-0.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                      2,150{' '}
                      <span className="text-sm font-sans font-medium text-slate-500">
                        kcal
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-slate-500 block mb-1">
                      BMI Status
                    </span>
                    <span className="inline-block px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md font-mono tabular-nums">
                      Normal · 22.4
                    </span>
                  </div>
                </div>

                {/* Macro Progress Bars */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">Protein</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        150g · 28%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full w-[72%] bg-emerald-600 rounded-full" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">
                        Carbohydrates
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        220g · 41%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full w-[82%] bg-amber-500 rounded-full" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">Healthy Fats</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        65g · 31%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full w-[62%] bg-sky-500 rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Sample Interactive Meal Preview */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-emerald-700">
                        {activeHeroMeal.slot} · {activeHeroMeal.portion}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                        {activeHeroMeal.dish}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroMealIdx(
                          (prev) => (prev + 1) % HERO_SAMPLE_MEALS.length,
                        )
                      }
                      className="group inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/70 hover:text-emerald-700 active:scale-95 rounded-lg transition-all duration-200 ease-out whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw
                        className="w-3 h-3 transition-transform duration-300 group-hover:rotate-180"
                        aria-hidden="true"
                      />
                      Swap Preview
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                    <span className="font-semibold text-slate-900">
                      {activeHeroMeal.calories} kcal
                    </span>
                    <span>P {activeHeroMeal.protein}g</span>
                    <span>C {activeHeroMeal.carbs}g</span>
                    <span>F {activeHeroMeal.fats}g</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works: 3-Step Visual Flow */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-emerald-700 tracking-wide">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
              From your biometrics to a complete meal plan in three steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-slate-50/70 border border-slate-200 rounded-xl p-6">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white text-xs font-bold font-mono tabular-nums">
                01
              </span>
              <h3 className="text-lg font-semibold text-slate-900 mt-4">
                Enter Your Biometrics
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Provide your age, gender, height, current and target weight, and
                weekly activity level so the Mifflin-St Jeor engine sets an accurate
                baseline.
              </p>
            </article>

            <article className="bg-slate-50/70 border border-slate-200 rounded-xl p-6">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white text-xs font-bold font-mono tabular-nums">
                02
              </span>
              <h3 className="text-lg font-semibold text-slate-900 mt-4">
                Set Goals &amp; Preferences
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Pick Weight Loss, Muscle Gain, Maintenance, or General Wellness along
                with Vegetarian, Vegan, Eggetarian, Keto, Indian, or global
                cuisines.
              </p>
            </article>

            <article className="bg-slate-50/70 border border-slate-200 rounded-xl p-6">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white text-xs font-bold font-mono tabular-nums">
                03
              </span>
              <h3 className="text-lg font-semibold text-slate-900 mt-4">
                Get Your Interactive Plan
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Receive structured daily or 7-day menus with one-click meal swapping,
                auto-aggregated grocery lists, and clean PDF export.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Core Features Bento Grid (3x2) */}
      <section
        id="features"
        className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-emerald-700 tracking-wide">
              Core Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
              Built for real kitchens, real budgets, and precise nutrition
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <article className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-150 hover:border-emerald-300 hover:shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <Flame className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Automated BMR &amp; TDEE Engine
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Scientific calorie targets calculated directly from your resting
                metabolic rate and daily activity multiplier.
              </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-150 hover:border-emerald-300 hover:shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Smart Macro Balancing
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Optimal Protein, Carbohydrate, and Fat splits calibrated automatically
                to your fitness goal and diet mode.
              </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-150 hover:border-emerald-300 hover:shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                One-Click Meal Swapper
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Dislike a dish? Swap any single meal for a fresh alternative with
                matching calories and macros in one click.
              </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-150 hover:border-emerald-300 hover:shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                <Globe2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Cultural &amp; Dietary Filters
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Native support for Indian, Mediterranean, Continental, Veg,
                Eggetarian, Vegan, Keto, student budgets, and allergy exclusions.
              </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-150 hover:border-emerald-300 hover:shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <ShoppingBasket className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Auto-Categorized Grocery List
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Aggregates every ingredient from your daily or weekly plan into
                Produce, Grains &amp; Pulses, Dairy &amp; Proteins, and Spices.
              </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-150 hover:border-emerald-300 hover:shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center mb-4">
                <Droplets className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Hydration &amp; BMI Insights
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Visualizes BMI classification, daily water intake in liters, and
                exports clean print-ready PDF nutrition summaries.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Sample Plans Showcase */}
      <section id="sample-plans" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-emerald-700 tracking-wide">
                Sample Blueprints
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
                Explore example menus across cuisines and goals
              </h2>
            </div>
            <button
              type="button"
              onClick={onLaunchDemo}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap cursor-pointer"
            >
              Open Interactive Demo
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SAMPLE_BLUEPRINTS.map((bp) => (
              <article
                key={bp.title}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-slate-500">{bp.subtitle}</p>
                  <h3 className="text-lg font-semibold text-slate-900 mt-1">
                    {bp.title}
                  </h3>
                  <div className="mt-3 flex items-baseline justify-between py-2.5 border-y border-slate-100 text-xs font-mono tabular-nums">
                    <span className="font-semibold text-emerald-700">
                      {bp.calories}
                    </span>
                    <span className="text-slate-600">{bp.macros}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-slate-600">
                    {bp.meals.map((m) => (
                      <li key={m} className="leading-snug">
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onStartPlanner(bp.profile)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  Load Blueprint in Planner
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Mini Live Calculator Teaser */}
      <section
        id="calculator"
        className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200/80"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 tracking-wide">
                    Live Calorie &amp; Protein Estimator
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">
                    Preview your daily targets right now
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Gender
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['Male', 'Female', 'Other'] as Gender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setCalcGender(g)}
                          className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            calcGender === g
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Goal
                    </span>
                    <select
                      aria-label="Fitness Goal"
                      value={calcGoal}
                      onChange={(e) => setCalcGoal(e.target.value as FitnessGoal)}
                      className="w-full py-2 px-3 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    >
                      <option value="Weight Loss">Weight Loss</option>
                      <option value="Muscle Gain">Muscle Gain</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="General Wellness">General Wellness</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="mini-age"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Age (years)
                    </label>
                    <input
                      id="mini-age"
                      type="number"
                      min={13}
                      max={100}
                      value={Number.isNaN(calcAge) ? '' : calcAge}
                      onChange={(e) =>
                        setCalcAge(e.target.value === '' ? NaN : Number(e.target.value))
                      }
                      className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mini-weight"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Weight (kg)
                    </label>
                    <input
                      id="mini-weight"
                      type="number"
                      min={30}
                      max={250}
                      value={Number.isNaN(calcWeight) ? '' : calcWeight}
                      onChange={(e) =>
                        setCalcWeight(
                          e.target.value === '' ? NaN : Number(e.target.value),
                        )
                      }
                      className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>

              {/* Live Output Panel */}
              <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                  <span className="text-xs font-medium text-slate-600">
                    Estimated Daily Target
                  </span>
                  <Activity
                    className="w-4 h-4 text-emerald-600"
                    aria-hidden="true"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs text-slate-500">Calories</span>
                    <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                      {miniMetrics.dailyCalorieTarget.toLocaleString()}
                    </span>
                    <span className="block text-xs text-slate-500">kcal / day</span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500">Protein</span>
                    <span className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">
                      {miniMetrics.protein.grams}g
                    </span>
                    <span className="block text-xs text-slate-500">
                      {miniMetrics.protein.percentage}% of calories
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-600 font-mono tabular-nums pt-2 border-t border-slate-200/80 flex justify-between">
                  <span>Carbs: {miniMetrics.carbs.grams}g</span>
                  <span>Fats: {miniMetrics.fats.grams}g</span>
                  <span>Water: {miniMetrics.waterIntakeLiters}L</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onStartPlanner({
                      gender: calcGender,
                      age: Number.isFinite(calcAge) ? calcAge : 27,
                      currentWeightKg: Number.isFinite(calcWeight) ? calcWeight : 74,
                      targetWeightKg:
                        calcGoal === 'Weight Loss'
                          ? Math.max(45, (Number.isFinite(calcWeight) ? calcWeight : 74) - 5)
                          : calcGoal === 'Muscle Gain'
                            ? (Number.isFinite(calcWeight) ? calcWeight : 74) + 4
                            : Number.isFinite(calcWeight)
                              ? calcWeight
                              : 74,
                      fitnessGoal: calcGoal,
                    })
                  }
                  className="group w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#10B981] hover:bg-[#059669] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-95 rounded-lg transition-all duration-200 ease-out cursor-pointer"
                >
                  Create Full Meal Plan
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold text-emerald-700 tracking-wide">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
              Common questions about NutriPlan AI
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed pr-8">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-14 bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Build your custom diet plan in under 60 seconds
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2">
              Calculate your exact macros, generate daily or weekly meal plans, and
              export your grocery list at zero cost.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onLaunchDemo}
              className="px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Demo Preview
            </button>
            <button
              type="button"
              onClick={() => onStartPlanner()}
              className="group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#10B981] hover:bg-[#059669] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-95 rounded-lg transition-all duration-200 ease-out whitespace-nowrap cursor-pointer"
            >
              Start Planning Now
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <span className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              NutriPlan AI
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="hover:text-slate-900 cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('sample-plans')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Sample Plans
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faq')}
                className="hover:text-slate-900 cursor-pointer"
              >
                FAQ
              </button>
              <button
                type="button"
                onClick={() => onStartPlanner()}
                className="text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                Open Diet Planner
              </button>
            </div>
          </div>

          {/* Project Creators Credit Section */}
          <div className="pt-6 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Created &amp; Developed By
                </h3>
                <p className="text-xs font-medium text-emerald-700 mt-0.5">
                  College Mini-Project • NutriPlan AI
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROJECT_CREATORS.map((member) => (
                <div
                  key={member.role}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-medium text-slate-500">
                        {member.role}
                      </span>
                      <span className="block text-sm font-semibold text-slate-900 truncate">
                        {member.name}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
                    USN: {member.usn}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              Nutritional Disclaimer: NutriPlan AI provides general informational
              meal estimates and is not a substitute for professional medical or
              dietetic advice.
            </p>
            <p className="whitespace-nowrap shrink-0">
              © {new Date().getFullYear()} NutriPlan AI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
