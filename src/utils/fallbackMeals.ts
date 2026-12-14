import type {
  DayPlan,
  DietPlanResponse,
  DietaryPreference,
  HealthMetrics,
  MealIngredient,
  MealItem,
  PlanHorizon,
  UserProfile,
} from '../types/nutrition.ts';
import { getMealSlots } from '../utils/nutrition.ts';

interface MealTemplate {
  dishName: string;
  basePortion: string;
  baseCalories: number;
  dietTags: DietaryPreference[];
  cuisines: Array<UserProfile['cuisineStyle']>;
  budgetFriendly: boolean;
  prepTip: string;
  ingredients: MealIngredient[];
  slots: string[];
}

const MEAL_BANK: MealTemplate[] = [
  // Breakfast
  {
    dishName: 'Masala Oats with Roasted Peanuts & Vegetables',
    basePortion: '1 bowl (300 g)',
    baseCalories: 360,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Simmer rolled oats with diced carrots, peas, turmeric, and a squeeze of lemon.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Rolled oats', quantity: 60, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Carrots', quantity: 50, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Green peas', quantity: 40, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Turmeric & cumin', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Moong Dal Chilla with Mint Yogurt Dip',
    basePortion: '2 chillas (260 g)',
    baseCalories: 340,
    dietTags: ['Vegetarian', 'Eggetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Blend soaked yellow moong dal with ginger and sear on a lightly oiled tawa.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Yellow moong dal', quantity: 75, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Greek yogurt / curd', quantity: 80, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Fresh mint leaves', quantity: 15, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Cold-pressed oil', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Besan Chilla Stuffed with Spiced Paneer',
    basePortion: '2 stuffed chillas (280 g)',
    baseCalories: 410,
    dietTags: ['Vegetarian', 'Eggetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Whisk chickpea flour with ajwain, fold in grated paneer and chopped coriander.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Besan (gram flour)', quantity: 70, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Paneer', quantity: 70, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Onion & tomato', quantity: 80, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Ajwain & chili flakes', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Vegetable Poha with Roasted Chickpeas',
    basePortion: '1 plate (290 g)',
    baseCalories: 350,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Rinse flattened rice lightly and toss with mustard seeds, curry leaves, and roasted chana.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Flattened rice (poha)', quantity: 70, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Roasted chickpeas', quantity: 30, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Onion & bell pepper', quantity: 80, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Mustard seeds & turmeric', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Spinach & Herb Scramble with Whole-Grain Toast',
    basePortion: '3 eggs + 2 slices (290 g)',
    baseCalories: 410,
    dietTags: ['Non-Vegetarian', 'Eggetarian'],
    cuisines: ['Continental', 'Mediterranean', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Fold baby spinach into whisked eggs over low heat and serve with toasted whole-grain bread.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Eggs', quantity: 3, unit: 'pcs', category: 'Dairy & Proteins' },
      { name: 'Whole-grain bread', quantity: 2, unit: 'pcs', category: 'Grains & Pulses' },
      { name: 'Baby spinach', quantity: 60, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Olive oil & black pepper', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Mediterranean Greek Yogurt Parfait with Chia & Berries',
    basePortion: '1 bowl (280 g)',
    baseCalories: 370,
    dietTags: ['Vegetarian', 'Eggetarian', 'Non-Vegetarian'],
    cuisines: ['Mediterranean', 'Continental', 'Mixed'],
    budgetFriendly: false,
    prepTip: 'Layer thick yogurt with chia seeds, seasonal berries, and toasted rolled oats.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Greek yogurt', quantity: 180, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Mixed berries', quantity: 80, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Rolled oats', quantity: 35, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Chia seeds', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Tofu Scramble with Sautéed Tomatoes & Whole-Wheat Toast',
    basePortion: '1 plate (300 g)',
    baseCalories: 380,
    dietTags: ['Vegan', 'Vegetarian'],
    cuisines: ['Continental', 'Mediterranean', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Crumble firm tofu with turmeric, nutritional yeast, cherry tomatoes, and garlic.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Firm tofu', quantity: 140, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Whole-wheat bread', quantity: 2, unit: 'pcs', category: 'Grains & Pulses' },
      { name: 'Tomatoes & spinach', quantity: 90, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Turmeric & olive oil', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Avocado & Cheddar Spinach Omelette',
    basePortion: '3 eggs + 1/2 avocado (260 g)',
    baseCalories: 460,
    dietTags: ['Keto', 'Non-Vegetarian', 'Eggetarian'],
    cuisines: ['Continental', 'Mediterranean', 'Mixed'],
    budgetFriendly: false,
    prepTip: 'Cook 3-egg omelette in butter with wilted spinach and top with sliced avocado.',
    slots: ['Breakfast'],
    ingredients: [
      { name: 'Eggs', quantity: 3, unit: 'pcs', category: 'Dairy & Proteins' },
      { name: 'Avocado', quantity: 75, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Cheddar cheese', quantity: 30, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Butter & herbs', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Keto Paneer Bhurji with Sautéed Zucchini',
    basePortion: '1 bowl (250 g)',
    baseCalories: 430,
    dietTags: ['Keto', 'Vegetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Sauté crumbled paneer with zucchini ribbons, ginger, cumin, and ghee.',
    slots: ['Breakfast', 'Lunch', 'Dinner'],
    ingredients: [
      { name: 'Paneer', quantity: 130, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Zucchini', quantity: 100, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Ghee / butter', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
      { name: 'Cumin & coriander powder', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },

  // Snacks
  {
    dishName: 'Sprouted Moong & Cucumber Chaat',
    basePortion: '1 small bowl (160 g)',
    baseCalories: 170,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Toss steamed moong sprouts with diced cucumber, tomato, lemon juice, and chaat masala.',
    slots: ['Morning Snack', 'Evening Snack'],
    ingredients: [
      { name: 'Moong sprouts', quantity: 90, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Cucumber & tomato', quantity: 70, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Lemon & chaat masala', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Roasted Makhana & Spiced Buttermilk',
    basePortion: '30 g makhana + 250 ml chaas',
    baseCalories: 185,
    dietTags: ['Vegetarian', 'Eggetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Dry-roast fox nuts with a pinch of turmeric and pair with chilled cumin buttermilk.',
    slots: ['Morning Snack', 'Evening Snack'],
    ingredients: [
      { name: 'Makhana (fox nuts)', quantity: 30, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Buttermilk / curd', quantity: 250, unit: 'ml', category: 'Dairy & Proteins' },
      { name: 'Roasted cumin & rock salt', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Apple Slices with Sunflower Seed Butter',
    basePortion: '1 medium apple + 1 tbsp butter',
    baseCalories: 195,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Continental', 'Mediterranean', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Slice crisp apple and pair with creamy seed butter and a dusting of cinnamon.',
    slots: ['Morning Snack', 'Evening Snack'],
    ingredients: [
      { name: 'Apple', quantity: 1, unit: 'pcs', category: 'Vegetables & Fruits' },
      { name: 'Sunflower seed butter', quantity: 1, unit: 'tbsp', category: 'Dairy & Proteins' },
      { name: 'Cinnamon powder', quantity: 0.5, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Hummus with Carrot & Bell Pepper Sticks',
    basePortion: '70 g hummus + 120 g veggies',
    baseCalories: 190,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Mediterranean', 'Continental', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Serve smooth chickpea hummus with crunchy bell pepper strips and carrot batons.',
    slots: ['Morning Snack', 'Evening Snack'],
    ingredients: [
      { name: 'Chickpea hummus', quantity: 70, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Carrots & bell peppers', quantity: 120, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Paprika & olive oil', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Boiled Eggs with Black Pepper & Cherry Tomatoes',
    basePortion: '2 eggs + 80 g tomatoes',
    baseCalories: 175,
    dietTags: ['Non-Vegetarian', 'Eggetarian', 'Keto'],
    cuisines: ['Continental', 'Indian', 'Mediterranean', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Halve jammy-boiled eggs, season with cracked pepper and serve alongside cherry tomatoes.',
    slots: ['Morning Snack', 'Evening Snack'],
    ingredients: [
      { name: 'Eggs', quantity: 2, unit: 'pcs', category: 'Dairy & Proteins' },
      { name: 'Cherry tomatoes', quantity: 80, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Black pepper & sea salt', quantity: 0.5, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Cucumber & Almond Keto Crunch Bowl',
    basePortion: '25 g almonds + 100 g cucumber',
    baseCalories: 185,
    dietTags: ['Keto', 'Vegan', 'Vegetarian', 'Eggetarian', 'Non-Vegetarian'],
    cuisines: ['Indian', 'Mediterranean', 'Continental', 'Mixed'],
    budgetFriendly: false,
    prepTip: 'Pair roasted salted almonds with chilled cucumber rounds and a squeeze of lime.',
    slots: ['Morning Snack', 'Evening Snack'],
    ingredients: [
      { name: 'Almonds', quantity: 25, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Cucumber', quantity: 100, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Sea salt & lime', quantity: 0.5, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },

  // Lunch & Dinner
  {
    dishName: 'Rajma Masala with Brown Rice & Kachumber Salad',
    basePortion: '1 bowl rajma + 150 g cooked rice',
    baseCalories: 520,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Simmer kidney beans in a light tomato-ginger gravy and pair with steamed brown rice.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Kidney beans (rajma)', quantity: 75, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Brown rice', quantity: 60, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Cucumber, onion & tomato', quantity: 120, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Garam masala & cumin', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Palak Paneer with Two Multigrain Rotis',
    basePortion: '200 g curry + 2 rotis',
    baseCalories: 540,
    dietTags: ['Vegetarian', 'Eggetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Blanch spinach into a silky puree, fold in seared paneer cubes, and serve with warm rotis.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Spinach (palak)', quantity: 180, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Paneer', quantity: 90, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Multigrain atta', quantity: 70, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Garlic, ginger & cumin', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Dal Tadka, Quinoa Pulao & Stir-Fried Green Beans',
    basePortion: '1 bowl dal + 150 g pulao',
    baseCalories: 510,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Temper toor dal with garlic and cumin, and serve over fluffy vegetable quinoa.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Toor / yellow lentils', quantity: 65, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Quinoa or brown rice', quantity: 55, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Green beans & carrots', quantity: 120, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Cumin, turmeric & oil', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Chana Masala with Jeera Millet Bowl',
    basePortion: '220 g chana + 140 g millet',
    baseCalories: 500,
    dietTags: ['Vegetarian', 'Eggetarian', 'Vegan'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Simmer boiled chickpeas with roasted cumin and serve over steamed foxtail millet.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Chickpeas (kabuli chana)', quantity: 80, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Millet or rice', quantity: 55, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Tomatoes & onions', quantity: 110, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Coriander & cumin powder', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Tandoori Chicken Breast with Jeera Rice & Raita',
    basePortion: '160 g chicken + 140 g rice',
    baseCalories: 540,
    dietTags: ['Non-Vegetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Marinate chicken in spiced yogurt and pan-grill until charred; serve with cucumber raita.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Chicken breast', quantity: 160, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Basmati or brown rice', quantity: 60, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Cucumber & yogurt', quantity: 110, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Tandoori spice & lemon', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Egg Curry with Two Whole-Wheat Rotis & Salad',
    basePortion: '2 eggs + 2 rotis',
    baseCalories: 510,
    dietTags: ['Eggetarian', 'Non-Vegetarian'],
    cuisines: ['Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Simmer boiled eggs in a light onion-tomato masala and serve with hot phulkas.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Eggs', quantity: 2, unit: 'pcs', category: 'Dairy & Proteins' },
      { name: 'Whole-wheat flour', quantity: 70, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Tomato, onion & cucumber', quantity: 130, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Turmeric & garam masala', quantity: 1, unit: 'tsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Mediterranean Chickpea, Quinoa & Feta Bowl',
    basePortion: '1 large bowl (360 g)',
    baseCalories: 520,
    dietTags: ['Vegetarian', 'Eggetarian'],
    cuisines: ['Mediterranean', 'Continental', 'Mixed'],
    budgetFriendly: false,
    prepTip: 'Toss warm quinoa with roasted chickpeas, cherry tomatoes, olives, and crumbled feta.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Quinoa', quantity: 65, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Chickpeas', quantity: 70, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Feta cheese', quantity: 40, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Cherry tomatoes & cucumber', quantity: 120, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Olive oil & oregano', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Herb Grilled Chicken with Roasted Sweet Potato & Broccoli',
    basePortion: '170 g chicken + 180 g sides',
    baseCalories: 540,
    dietTags: ['Non-Vegetarian'],
    cuisines: ['Mediterranean', 'Continental', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Roast sweet potato cubes and broccoli florets with rosemary alongside grilled chicken breast.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Chicken breast', quantity: 170, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Sweet potato', quantity: 130, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Broccoli', quantity: 110, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Olive oil & rosemary', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Tofu & Edamame Brown Rice Stir-Fry',
    basePortion: '1 large bowl (350 g)',
    baseCalories: 510,
    dietTags: ['Vegan', 'Vegetarian', 'Eggetarian'],
    cuisines: ['Continental', 'Mediterranean', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Crisp cubed tofu in a hot pan with bell peppers, broccoli, sesame, and soy-ginger glaze.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Firm tofu', quantity: 140, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Brown rice', quantity: 60, unit: 'g', category: 'Grains & Pulses' },
      { name: 'Broccoli & bell peppers', quantity: 140, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Sesame oil & ginger', quantity: 1, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Garlic Butter Tofu & Broccoli Cauliflower Rice Bowl',
    basePortion: '1 bowl (320 g)',
    baseCalories: 490,
    dietTags: ['Keto', 'Vegetarian', 'Vegan'],
    cuisines: ['Continental', 'Mediterranean', 'Indian', 'Mixed'],
    budgetFriendly: true,
    prepTip: 'Sear firm tofu in olive oil with grated cauliflower rice, broccoli, and garlic herbs.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Firm tofu', quantity: 150, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Cauliflower & broccoli', quantity: 200, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Olive oil & garlic', quantity: 1.5, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
  {
    dishName: 'Lemon Herb Chicken & Avocado Zucchini Salad',
    basePortion: '1 plate (330 g)',
    baseCalories: 530,
    dietTags: ['Keto', 'Non-Vegetarian'],
    cuisines: ['Mediterranean', 'Continental', 'Mixed'],
    budgetFriendly: false,
    prepTip: 'Slice grilled lemon chicken over sautéed zucchini and avocado drizzled with olive oil.',
    slots: ['Lunch', 'Dinner'],
    ingredients: [
      { name: 'Chicken thigh / breast', quantity: 170, unit: 'g', category: 'Dairy & Proteins' },
      { name: 'Avocado & zucchini', quantity: 170, unit: 'g', category: 'Vegetables & Fruits' },
      { name: 'Olive oil & lemon juice', quantity: 1.5, unit: 'tbsp', category: 'Spices & Essentials' },
    ],
  },
];

function parseAllergyTerms(allergies: string): string[] {
  return allergies
    .toLowerCase()
    .split(/[,;/\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
}

function matchesAllergies(template: MealTemplate, allergyTerms: string[]): boolean {
  if (allergyTerms.length === 0) return false;
  const textBlob = [
    template.dishName,
    template.prepTip,
    ...template.ingredients.map((i) => i.name),
  ]
    .join(' ')
    .toLowerCase();

  return allergyTerms.some((term) => textBlob.includes(term));
}

function normalizeSlotName(slot: string): string {
  const lower = slot.toLowerCase();
  if (lower.includes('breakfast')) return 'Breakfast';
  if (lower.includes('lunch')) return 'Lunch';
  if (lower.includes('dinner') || lower.includes('supper')) return 'Dinner';
  if (lower.includes('morning')) return 'Morning Snack';
  if (lower.includes('evening') || lower.includes('afternoon') || lower.includes('snack')) {
    return 'Evening Snack';
  }
  return 'Lunch';
}

function selectTemplatesForSlot(
  slot: string,
  profile: UserProfile,
  allergyTerms: string[],
): MealTemplate[] {
  const normalizedSlot = normalizeSlotName(slot);
  const safePool = MEAL_BANK.filter(
    (m) => m.slots.includes(normalizedSlot) && !matchesAllergies(m, allergyTerms),
  );

  // Strict diet filter first
  let dietMatched = safePool.filter((m) =>
    m.dietTags.includes(profile.dietaryPreference),
  );
  if (dietMatched.length === 0) {
    // Broaden safely (never serve meat/eggs to Veg/Vegan)
    if (profile.dietaryPreference === 'Vegan') {
      dietMatched = safePool.filter((m) => m.dietTags.includes('Vegan'));
    } else if (profile.dietaryPreference === 'Vegetarian') {
      dietMatched = safePool.filter((m) => m.dietTags.includes('Vegetarian'));
    } else {
      dietMatched = safePool;
    }
  }

  // Prefer matching cuisine & budget
  const ranked = [...dietMatched].sort((a, b) => {
    const aCuisine = a.cuisines.includes(profile.cuisineStyle) ? 2 : 0;
    const bCuisine = b.cuisines.includes(profile.cuisineStyle) ? 2 : 0;
    const aBudget =
      profile.budgetTier === 'Student/Budget-Friendly' && a.budgetFriendly ? 1 : 0;
    const bBudget =
      profile.budgetTier === 'Student/Budget-Friendly' && b.budgetFriendly ? 1 : 0;
    return bCuisine + bBudget - (aCuisine + aBudget);
  });

  return ranked.length > 0
    ? ranked
    : MEAL_BANK.filter((m) => m.slots.includes(normalizedSlot));
}

function getSlotShare(slot: string, mealsPerDay: number): number {
  if (mealsPerDay === 3) {
    if (slot === 'Breakfast') return 0.28;
    if (slot === 'Lunch') return 0.38;
    return 0.34;
  }
  if (mealsPerDay === 4) {
    if (slot === 'Breakfast') return 0.25;
    if (slot === 'Lunch') return 0.33;
    if (slot === 'Evening Snack') return 0.12;
    return 0.3;
  }
  if (slot === 'Breakfast') return 0.24;
  if (slot === 'Morning Snack') return 0.1;
  if (slot === 'Lunch') return 0.3;
  if (slot === 'Evening Snack') return 0.1;
  return 0.26;
}

function instantiateMeal(
  template: MealTemplate,
  slot: string,
  targetCalories: number,
  metrics: HealthMetrics,
  dayIndex: number,
  slotIndex: number,
): MealItem {
  const scale = Math.max(0.65, Math.min(1.65, targetCalories / template.baseCalories));
  const calories = Math.round(targetCalories);
  const proteinG = Math.round(
    (calories / metrics.dailyCalorieTarget) * metrics.protein.grams,
  );
  const carbsG = Math.round(
    (calories / metrics.dailyCalorieTarget) * metrics.carbs.grams,
  );
  const fatsG = Math.max(
    4,
    Math.round((calories - proteinG * 4 - carbsG * 4) / 9),
  );

  return {
    id: `fallback-${dayIndex}-${slotIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slot,
    dishName: template.dishName,
    portionSize:
      scale > 1.2
        ? `${template.basePortion} (large portion)`
        : scale < 0.85
          ? `${template.basePortion} (light portion)`
          : template.basePortion,
    calories,
    proteinG,
    carbsG,
    fatsG,
    prepTip: template.prepTip,
    ingredients: template.ingredients.map((ing) => ({
      ...ing,
      quantity: Math.max(0.5, Math.round(ing.quantity * scale * 10) / 10),
    })),
  };
}

export function generateFallbackDietPlan(
  profile: UserProfile,
  metrics: HealthMetrics,
  horizon: PlanHorizon,
): DietPlanResponse {
  const slots = getMealSlots(profile.mealsPerDay);
  const allergyTerms = parseAllergyTerms(profile.allergies || '');
  const dayLabels =
    horizon === 'weekly'
      ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      : ['Today'];

  const days: DayPlan[] = dayLabels.map((dayLabel, dayIdx) => {
    const usedDishes = new Set<string>();
    const meals: MealItem[] = slots.map((slot, slotIdx) => {
      const candidates = selectTemplatesForSlot(slot, profile, allergyTerms);
      const nonRepeating = candidates.filter((c) => !usedDishes.has(c.dishName));
      const pool = nonRepeating.length > 0 ? nonRepeating : candidates;
      const chosen = pool[(dayIdx + slotIdx) % pool.length];
      usedDishes.add(chosen.dishName);

      const slotShare = getSlotShare(slot, profile.mealsPerDay);
      const targetCalories = Math.round(metrics.dailyCalorieTarget * slotShare);

      return instantiateMeal(
        chosen,
        slot,
        targetCalories,
        metrics,
        dayIdx,
        slotIdx,
      );
    });

    return {
      day: dayLabel,
      meals,
      totalCalories: meals.reduce((s, m) => s + m.calories, 0),
      totalProteinG: meals.reduce((s, m) => s + m.proteinG, 0),
      totalCarbsG: meals.reduce((s, m) => s + m.carbsG, 0),
      totalFatsG: meals.reduce((s, m) => s + m.fatsG, 0),
    };
  });

  return {
    horizon,
    summaryNote: `Balanced ${profile.cuisineStyle} ${profile.dietaryPreference.toLowerCase()} plan targeting ${metrics.dailyCalorieTarget.toLocaleString()} kcal/day (${metrics.protein.grams}g protein, ${metrics.carbs.grams}g carbs, ${metrics.fats.grams}g fats).`,
    days,
  };
}

export function generateFallbackSwapMeal(
  profile: UserProfile,
  _metrics: HealthMetrics,
  mealToReplace: MealItem,
  existingDishNames: string[],
): MealItem {
  const allergyTerms = parseAllergyTerms(profile.allergies || '');
  const candidates = selectTemplatesForSlot(mealToReplace.slot, profile, allergyTerms);
  const excluded = new Set(
    [mealToReplace.dishName, ...existingDishNames].map((n) => n.toLowerCase()),
  );
  const freshPool = candidates.filter(
    (c) => !excluded.has(c.dishName.toLowerCase()),
  );
  const nonSamePool = candidates.filter(
    (c) => c.dishName.toLowerCase() !== mealToReplace.dishName.toLowerCase(),
  );
  const pool =
    freshPool.length > 0
      ? freshPool
      : nonSamePool.length > 0
        ? nonSamePool
        : candidates;

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const scale = Math.max(
    0.65,
    Math.min(1.65, mealToReplace.calories / chosen.baseCalories),
  );

  return {
    id: `fallback-swap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slot: mealToReplace.slot,
    dishName: chosen.dishName,
    portionSize:
      scale > 1.2
        ? `${chosen.basePortion} (large portion)`
        : scale < 0.85
          ? `${chosen.basePortion} (light portion)`
          : chosen.basePortion,
    calories: mealToReplace.calories,
    proteinG: mealToReplace.proteinG,
    carbsG: mealToReplace.carbsG,
    fatsG: mealToReplace.fatsG,
    prepTip: chosen.prepTip,
    ingredients: chosen.ingredients.map((ing) => ({
      ...ing,
      quantity: Math.max(0.5, Math.round(ing.quantity * scale * 10) / 10),
    })),
  };
}
