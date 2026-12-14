import type {
  ActivityLevel,
  AggregatedGroceryItem,
  BmiCategory,
  DayPlan,
  HealthMetrics,
  IngredientCategory,
  MealsPerDay,
  UserProfile,
} from '../types/nutrition.ts';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  Sedentary: 1.2,
  'Lightly Active': 1.375,
  'Moderately Active': 1.55,
  'Very Active': 1.725,
};

export const ACTIVITY_DESCRIPTIONS: Record<ActivityLevel, string> = {
  Sedentary: 'Desk job, little or no structured exercise',
  'Lightly Active': 'Light walks or 1–3 workouts per week',
  'Moderately Active': 'Moderate exercise 3–5 days per week',
  'Very Active': 'Intense training or physical work 6–7 days/week',
};

export const SAMPLE_PROFILE: UserProfile = {
  fullName: 'Rohan Verma',
  age: 26,
  gender: 'Male',
  heightCm: 175,
  currentWeightKg: 78,
  targetWeightKg: 71,
  activityLevel: 'Moderately Active',
  fitnessGoal: 'Weight Loss',
  dietaryPreference: 'Vegetarian',
  cuisineStyle: 'Indian',
  allergies: 'Peanuts, shellfish',
  budgetTier: 'Student/Budget-Friendly',
  mealsPerDay: 5,
};

export const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  age: 28,
  gender: 'Female',
  heightCm: 165,
  currentWeightKg: 64,
  targetWeightKg: 60,
  activityLevel: 'Lightly Active',
  fitnessGoal: 'General Wellness',
  dietaryPreference: 'Vegetarian',
  cuisineStyle: 'Mixed',
  allergies: '',
  budgetTier: 'Standard',
  mealsPerDay: 4,
};

export function getMealSlots(mealsPerDay: MealsPerDay): string[] {
  if (mealsPerDay === 3) {
    return ['Breakfast', 'Lunch', 'Dinner'];
  }
  if (mealsPerDay === 4) {
    return ['Breakfast', 'Lunch', 'Evening Snack', 'Dinner'];
  }
  return ['Breakfast', 'Morning Snack', 'Lunch', 'Evening Snack', 'Dinner'];
}

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function calculateHealthMetrics(profile: UserProfile): HealthMetrics {
  const heightM = Math.max(0.5, profile.heightCm / 100);
  const bmiRaw = profile.currentWeightKg / (heightM * heightM);
  const bmi = Math.round(bmiRaw * 10) / 10;
  const bmiCategory = getBmiCategory(bmi);

  // Mifflin-St Jeor Equation
  const genderOffset =
    profile.gender === 'Male' ? 5 : profile.gender === 'Female' ? -161 : -78;
  const bmrRaw =
    10 * profile.currentWeightKg +
    6.25 * profile.heightCm -
    5 * profile.age +
    genderOffset;
  const bmr = Math.max(800, Math.round(bmrRaw));

  const multiplier = ACTIVITY_MULTIPLIERS[profile.activityLevel] ?? 1.375;
  const tdee = Math.round(bmr * multiplier);

  const safeFloor = profile.gender === 'Male' ? 1500 : 1200;
  let dailyCalorieTarget = tdee;

  if (profile.fitnessGoal === 'Weight Loss') {
    dailyCalorieTarget = Math.max(safeFloor, tdee - 450);
  } else if (profile.fitnessGoal === 'Muscle Gain') {
    dailyCalorieTarget = tdee + 300;
  } else if (profile.fitnessGoal === 'General Wellness') {
    if (bmiCategory === 'Overweight' || bmiCategory === 'Obese') {
      dailyCalorieTarget = Math.max(safeFloor, tdee - 250);
    } else if (bmiCategory === 'Underweight') {
      dailyCalorieTarget = tdee + 200;
    } else {
      dailyCalorieTarget = tdee;
    }
  }

  // Macronutrient ratio split tailored to diet & goal
  let proteinPct = 25;
  let carbsPct = 48;
  let fatsPct = 27;

  if (profile.dietaryPreference === 'Keto') {
    proteinPct = 25;
    carbsPct = 8;
    fatsPct = 67;
  } else if (profile.fitnessGoal === 'Muscle Gain') {
    proteinPct = 30;
    carbsPct = 45;
    fatsPct = 25;
  } else if (profile.fitnessGoal === 'Weight Loss') {
    proteinPct = 32;
    carbsPct = 38;
    fatsPct = 30;
  }

  const proteinCalories = Math.round((dailyCalorieTarget * proteinPct) / 100);
  const carbsCalories = Math.round((dailyCalorieTarget * carbsPct) / 100);
  const fatsCalories = Math.round((dailyCalorieTarget * fatsPct) / 100);

  const activityWaterBonus: Record<ActivityLevel, number> = {
    Sedentary: 0,
    'Lightly Active': 0.3,
    'Moderately Active': 0.5,
    'Very Active': 0.8,
  };

  const waterRaw =
    profile.currentWeightKg * 0.033 +
    (activityWaterBonus[profile.activityLevel] ?? 0.3);
  const waterIntakeLiters = Math.round(Math.max(1.8, waterRaw) * 10) / 10;

  return {
    bmi,
    bmiCategory,
    bmr,
    tdee,
    dailyCalorieTarget,
    waterIntakeLiters,
    protein: {
      grams: Math.round(proteinCalories / 4),
      calories: proteinCalories,
      percentage: proteinPct,
    },
    carbs: {
      grams: Math.round(carbsCalories / 4),
      calories: carbsCalories,
      percentage: carbsPct,
    },
    fats: {
      grams: Math.round(fatsCalories / 9),
      calories: fatsCalories,
      percentage: fatsPct,
    },
    weightDifferenceKg:
      Math.round((profile.targetWeightKg - profile.currentWeightKg) * 10) / 10,
  };
}

export function validateProfile(profile: UserProfile): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!Number.isFinite(profile.age) || profile.age < 13 || profile.age > 100) {
    errors.age = 'Age must be between 13 and 100 years.';
  }
  if (
    !Number.isFinite(profile.heightCm) ||
    profile.heightCm < 110 ||
    profile.heightCm > 240
  ) {
    errors.heightCm = 'Height must be between 110 and 240 cm.';
  }
  if (
    !Number.isFinite(profile.currentWeightKg) ||
    profile.currentWeightKg < 30 ||
    profile.currentWeightKg > 250
  ) {
    errors.currentWeightKg = 'Current weight must be between 30 and 250 kg.';
  }
  if (
    !Number.isFinite(profile.targetWeightKg) ||
    profile.targetWeightKg < 30 ||
    profile.targetWeightKg > 250
  ) {
    errors.targetWeightKg = 'Target weight must be between 30 and 250 kg.';
  }
  return errors;
}

export const GROCERY_CATEGORIES: IngredientCategory[] = [
  'Vegetables & Fruits',
  'Grains & Pulses',
  'Dairy & Proteins',
  'Spices & Essentials',
];

function normalizeUnit(unit: string): string {
  const cleaned = unit.trim().toLowerCase();
  if (cleaned === 'grams' || cleaned === 'gram') return 'g';
  if (cleaned === 'kilograms' || cleaned === 'kilogram') return 'kg';
  if (cleaned === 'milliliters' || cleaned === 'millilitre') return 'ml';
  if (cleaned === 'liters' || cleaned === 'litre') return 'L';
  if (cleaned === 'tablespoon' || cleaned === 'tablespoons') return 'tbsp';
  if (cleaned === 'teaspoon' || cleaned === 'teaspoons') return 'tsp';
  if (cleaned === 'piece' || cleaned === 'pieces') return 'pcs';
  if (cleaned === 'cups') return 'cup';
  return cleaned || 'pcs';
}

export function aggregateGroceryList(
  days: DayPlan[],
): Record<IngredientCategory, AggregatedGroceryItem[]> {
  const grouped = new Map<string, AggregatedGroceryItem>();

  for (const day of days) {
    for (const meal of day.meals) {
      for (const ing of meal.ingredients ?? []) {
        const cleanName = ing.name.trim();
        if (!cleanName) continue;
        const unit = normalizeUnit(ing.unit);
        const category: IngredientCategory = GROCERY_CATEGORIES.includes(
          ing.category,
        )
          ? ing.category
          : 'Spices & Essentials';
        const key = `${category}::${cleanName.toLowerCase()}::${unit}`;
        const qty = Number.isFinite(ing.quantity) && ing.quantity > 0 ? ing.quantity : 1;

        const existing = grouped.get(key);
        if (existing) {
          existing.quantity = Math.round((existing.quantity + qty) * 10) / 10;
        } else {
          grouped.set(key, {
            key,
            name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
            quantity: Math.round(qty * 10) / 10,
            unit,
            category,
          });
        }
      }
    }
  }

  const result: Record<IngredientCategory, AggregatedGroceryItem[]> = {
    'Vegetables & Fruits': [],
    'Grains & Pulses': [],
    'Dairy & Proteins': [],
    'Spices & Essentials': [],
  };

  for (const item of grouped.values()) {
    result[item.category].push(item);
  }

  for (const cat of GROCERY_CATEGORIES) {
    result[cat].sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}
