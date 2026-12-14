import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DayPlan,
  DietPlanResponse,
  HealthMetrics,
  MealItem,
  PlanHorizon,
  UserProfile,
} from './src/types/nutrition.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = 'gemini-4-hydrogen';

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getSlotsForMealsPerDay(mealsPerDay: number): string[] {
  if (mealsPerDay === 3) return ['Breakfast', 'Lunch', 'Dinner'];
  if (mealsPerDay === 4) return ['Breakfast', 'Lunch', 'Evening Snack', 'Dinner'];
  return ['Breakfast', 'Morning Snack', 'Lunch', 'Evening Snack', 'Dinner'];
}

const INGREDIENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Clean ingredient name without quantities.' },
    quantity: { type: Type.NUMBER, description: 'Numeric quantity needed for this meal.' },
    unit: { type: Type.STRING, description: 'Unit such as g, ml, pcs, tbsp, tsp, cup.' },
    category: {
      type: Type.STRING,
      enum: [
        'Vegetables & Fruits',
        'Grains & Pulses',
        'Dairy & Proteins',
        'Spices & Essentials',
      ],
    },
  },
  required: ['name', 'quantity', 'unit', 'category'],
};

const MEAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    slot: { type: Type.STRING, description: 'Meal slot name, e.g. Breakfast, Lunch.' },
    dishName: { type: Type.STRING, description: 'Appetizing, specific dish name.' },
    portionSize: { type: Type.STRING, description: 'Clear household + gram portion size.' },
    calories: { type: Type.NUMBER, description: 'Meal calories in kcal.' },
    proteinG: { type: Type.NUMBER, description: 'Protein in grams.' },
    carbsG: { type: Type.NUMBER, description: 'Carbohydrates in grams.' },
    fatsG: { type: Type.NUMBER, description: 'Fats in grams.' },
    prepTip: { type: Type.STRING, description: 'Concise 1-line preparation tip.' },
    ingredients: {
      type: Type.ARRAY,
      items: INGREDIENT_SCHEMA,
      description: '3 to 6 core ingredients for grocery aggregation.',
    },
  },
  required: [
    'slot',
    'dishName',
    'portionSize',
    'calories',
    'proteinG',
    'carbsG',
    'fatsG',
    'prepTip',
    'ingredients',
  ],
};

const DIET_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summaryNote: {
      type: Type.STRING,
      description: 'Brief 1-2 sentence nutritionist summary tailored to this user.',
    },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: {
            type: Type.STRING,
            description: 'Day label, e.g., Today, or Monday through Sunday.',
          },
          meals: {
            type: Type.ARRAY,
            items: MEAL_SCHEMA,
          },
        },
        required: ['day', 'meals'],
      },
    },
  },
  required: ['summaryNote', 'days'],
};

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * 2 ** (attempt - 1)));
    }
  }
  throw lastError;
}

function normalizeMeal(raw: Partial<MealItem>, fallbackSlot: string, index: number): MealItem {
  return {
    id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    slot: raw.slot || fallbackSlot,
    dishName: raw.dishName || 'Balanced Nutrition Bowl',
    portionSize: raw.portionSize || '1 serving',
    calories: Math.max(0, Math.round(Number(raw.calories) || 0)),
    proteinG: Math.max(0, Math.round(Number(raw.proteinG) || 0)),
    carbsG: Math.max(0, Math.round(Number(raw.carbsG) || 0)),
    fatsG: Math.max(0, Math.round(Number(raw.fatsG) || 0)),
    prepTip: raw.prepTip || 'Prepare fresh using minimal oil and balanced seasoning.',
    ingredients: Array.isArray(raw.ingredients)
      ? raw.ingredients.map((ing) => ({
          name: String(ing.name || '').trim(),
          quantity: Number(ing.quantity) > 0 ? Number(ing.quantity) : 1,
          unit: String(ing.unit || 'pcs').trim(),
          category: ing.category || 'Spices & Essentials',
        }))
      : [],
  };
}

function normalizeDay(rawDay: { day?: string; meals?: Partial<MealItem>[] }, slots: string[]): DayPlan {
  const meals = (rawDay.meals || []).map((meal, idx) =>
    normalizeMeal(meal, slots[idx] || `Meal ${idx + 1}`, idx),
  );
  return {
    day: rawDay.day || 'Today',
    meals,
    totalCalories: meals.reduce((sum, m) => sum + m.calories, 0),
    totalProteinG: meals.reduce((sum, m) => sum + m.proteinG, 0),
    totalCarbsG: meals.reduce((sum, m) => sum + m.carbsG, 0),
    totalFatsG: meals.reduce((sum, m) => sum + m.fatsG, 0),
  };
}

function parseGeminiJson<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

function mapApiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  if (rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'AI service key is not configured.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'AI service key is invalid or unauthorized.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'AI service rate limit reached.',
    };
  }
  if (
    rawMessage.includes('503') ||
    rawMessage.includes('UNAVAILABLE') ||
    rawMessage.toLowerCase().includes('high demand') ||
    rawMessage.toLowerCase().includes('overloaded')
  ) {
    return {
      status: 503,
      message: 'AI meal service is temporarily busy.',
    };
  }
  return {
    status: 500,
    message: 'AI meal service is temporarily unavailable.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-plan', async (req: Request, res: Response) => {
    try {
      const {
        profile,
        metrics,
        horizon,
      }: {
        profile?: UserProfile;
        metrics?: HealthMetrics;
        horizon?: PlanHorizon;
      } = req.body || {};

      if (!profile || !metrics) {
        res.status(400).json({ error: 'User profile and calculated metrics are required.' });
        return;
      }

      const planHorizon: PlanHorizon = horizon === 'weekly' ? 'weekly' : 'daily';
      const slots = getSlotsForMealsPerDay(profile.mealsPerDay);
      const dayLabels =
        planHorizon === 'weekly'
          ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
          : ['Today'];

      const ai = createAiClient();

      const prompt = `Create a personalized ${planHorizon === 'weekly' ? '7-day weekly' : '1-day daily'} meal plan for the following profile.

User Biometrics & Goal:
- Age: ${profile.age}, Gender: ${profile.gender}, Height: ${profile.heightCm} cm
- Current Weight: ${profile.currentWeightKg} kg, Target Weight: ${profile.targetWeightKg} kg
- Activity Level: ${profile.activityLevel}
- Fitness Goal: ${profile.fitnessGoal}

Daily Nutritional Targets (HIT THESE CLOSELY EACH DAY, within ±5%):
- Daily Calorie Target: ${metrics.dailyCalorieTarget} kcal
- Protein Target: ${metrics.protein.grams}g (${metrics.protein.percentage}%)
- Carbs Target: ${metrics.carbs.grams}g (${metrics.carbs.percentage}%)
- Fats Target: ${metrics.fats.grams}g (${metrics.fats.percentage}%)

Dietary & Culinary Rules:
- Dietary Preference: ${profile.dietaryPreference} (STRICTLY obey this — e.g. Vegetarian = no meat/fish/eggs; Eggetarian = vegetarian + eggs allowed; Vegan = zero animal/dairy products; Keto = very low carb; Non-Vegetarian = balanced meats/fish/eggs + plants)
- Cuisine Style: ${profile.cuisineStyle}
- Allergies / Exclusions: ${profile.allergies?.trim() ? profile.allergies.trim() : 'None specified'} (NEVER include these ingredients)
- Budget Tier: ${profile.budgetTier} (${profile.budgetTier === 'Student/Budget-Friendly' ? 'use affordable, accessible staple ingredients like oats, lentils, eggs/paneer, seasonal veggies, rice, bananas' : 'standard everyday nutritious ingredients'})
- Exact Meals Per Day: ${profile.mealsPerDay} meals using these exact slot names in order: ${slots.join(', ')}

Days to Generate (${dayLabels.length}): ${dayLabels.join(', ')}
${planHorizon === 'weekly' ? 'Ensure strong variety across Monday to Sunday so meals do not repeat monotonously.' : ''}
For every meal, provide realistic portionSize, accurate calories, proteinG, carbsG, fatsG, a crisp 1-line prepTip, and 3-5 core ingredients with numeric quantity, unit (g, ml, pcs, tbsp, tsp, cup), and category ('Vegetables & Fruits', 'Grains & Pulses', 'Dairy & Proteins', or 'Spices & Essentials').`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a Certified Clinical Nutritionist and Chef. Return strictly valid JSON matching the requested schema. Ensure daily meal calories and macros sum closely to the user targets and strictly respect dietary preferences and allergies.',
            responseMimeType: 'application/json',
            responseSchema: DIET_PLAN_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      );

      const parsed = parseGeminiJson<{
        summaryNote?: string;
        days?: Array<{ day?: string; meals?: Partial<MealItem>[] }>;
      }>(response.text);

      if (!Array.isArray(parsed.days) || parsed.days.length === 0) {
        throw new Error('Gemini returned an empty meal plan. Please try again.');
      }

      const normalizedDays = parsed.days.map((d, idx) =>
        normalizeDay(
          {
            day: d.day || dayLabels[idx] || `Day ${idx + 1}`,
            meals: d.meals || [],
          },
          slots,
        ),
      );

      const payload: DietPlanResponse = {
        horizon: planHorizon,
        summaryNote:
          parsed.summaryNote ||
          `Tailored ${profile.cuisineStyle} ${profile.dietaryPreference.toLowerCase()} plan targeting ${metrics.dailyCalorieTarget} kcal/day.`,
        days: normalizedDays,
      };

      res.json(payload);
    } catch (error) {
      const mapped = mapApiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/swap-meal', async (req: Request, res: Response) => {
    try {
      const {
        profile,
        mealToReplace,
        existingDishNames,
      }: {
        profile?: UserProfile;
        mealToReplace?: MealItem;
        existingDishNames?: string[];
      } = req.body || {};

      if (!profile || !mealToReplace) {
        res.status(400).json({ error: 'Profile and mealToReplace are required.' });
        return;
      }

      const ai = createAiClient();

      const prompt = `Generate ONE alternative replacement meal for the "${mealToReplace.slot}" slot.

Target Nutrition (match these closely within ±5%):
- Calories: ${mealToReplace.calories} kcal
- Protein: ${mealToReplace.proteinG}g
- Carbs: ${mealToReplace.carbsG}g
- Fats: ${mealToReplace.fatsG}g

Dietary & Culinary Rules:
- Dietary Preference: ${profile.dietaryPreference} (STRICTLY obey)
- Cuisine Style: ${profile.cuisineStyle}
- Budget Tier: ${profile.budgetTier}
- Allergies / Exclusions: ${profile.allergies?.trim() ? profile.allergies.trim() : 'None'}
- Must be a DIFFERENT dish from: ${[mealToReplace.dishName, ...(existingDishNames || [])].slice(0, 12).join(', ')}

Keep slot exactly "${mealToReplace.slot}". Include dishName, portionSize, calories, proteinG, carbsG, fatsG, a 1-line prepTip, and 3-5 ingredients.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a Certified Nutritionist. Return strictly valid JSON for a single replacement meal matching the schema and exact target calories/macros.',
            responseMimeType: 'application/json',
            responseSchema: MEAL_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      );

      const parsed = parseGeminiJson<Partial<MealItem>>(response.text);
      const replacement = normalizeMeal(parsed, mealToReplace.slot, 0);
      replacement.slot = mealToReplace.slot;

      res.json({ meal: replacement });
    } catch (error) {
      const mapped = mapApiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NutriPlan AI server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
