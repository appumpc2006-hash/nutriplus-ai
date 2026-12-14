export type Gender = 'Male' | 'Female' | 'Other';

export type ActivityLevel =
  | 'Sedentary'
  | 'Lightly Active'
  | 'Moderately Active'
  | 'Very Active';

export type FitnessGoal =
  | 'Weight Loss'
  | 'Muscle Gain'
  | 'Maintenance'
  | 'General Wellness';

export type DietaryPreference =
  | 'Vegetarian'
  | 'Non-Vegetarian'
  | 'Eggetarian'
  | 'Vegan'
  | 'Keto';

export type CuisineStyle =
  | 'Indian'
  | 'Mediterranean'
  | 'Continental'
  | 'Mixed';

export type BudgetTier = 'Student/Budget-Friendly' | 'Standard';

export type MealsPerDay = 3 | 4 | 5;

export type PlanHorizon = 'daily' | 'weekly';

export type BmiCategory = 'Underweight' | 'Normal' | 'Overweight' | 'Obese';

export type IngredientCategory =
  | 'Vegetables & Fruits'
  | 'Grains & Pulses'
  | 'Dairy & Proteins'
  | 'Spices & Essentials';

export interface UserProfile {
  fullName: string;
  age: number;
  gender: Gender;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
  dietaryPreference: DietaryPreference;
  cuisineStyle: CuisineStyle;
  allergies: string;
  budgetTier: BudgetTier;
  mealsPerDay: MealsPerDay;
}

export interface MacroTarget {
  grams: number;
  calories: number;
  percentage: number;
}

export interface HealthMetrics {
  bmi: number;
  bmiCategory: BmiCategory;
  bmr: number;
  tdee: number;
  dailyCalorieTarget: number;
  waterIntakeLiters: number;
  protein: MacroTarget;
  carbs: MacroTarget;
  fats: MacroTarget;
  weightDifferenceKg: number;
}

export interface MealIngredient {
  name: string;
  quantity: number;
  unit: string;
  category: IngredientCategory;
}

export interface MealItem {
  id: string;
  slot: string;
  dishName: string;
  portionSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  prepTip: string;
  ingredients: MealIngredient[];
}

export interface DayPlan {
  day: string;
  meals: MealItem[];
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatsG: number;
}

export interface DietPlanResponse {
  horizon: PlanHorizon;
  summaryNote: string;
  days: DayPlan[];
}

export interface AggregatedGroceryItem {
  key: string;
  name: string;
  quantity: number;
  unit: string;
  category: IngredientCategory;
}
