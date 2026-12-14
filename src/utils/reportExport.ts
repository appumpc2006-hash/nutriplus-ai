import { jsPDF } from 'jspdf';
import type {
  AggregatedGroceryItem,
  DietPlanResponse,
  HealthMetrics,
  IngredientCategory,
  UserProfile,
} from '../types/nutrition.ts';
import { GROCERY_CATEGORIES } from './nutrition.ts';

export function generateNutritionPdf(
  profile: UserProfile,
  metrics: HealthMetrics,
  plan: DietPlanResponse,
  groceryByCategory: Record<IngredientCategory, AggregatedGroceryItem[]>,
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  const displayName = profile.fullName?.trim();

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  const titleText = displayName
    ? `NutriPlan AI - Nutrition Report for ${displayName}`
    : 'NutriPlan AI - Personalized Nutrition Report';
  const titleLines = doc.splitTextToSize(titleText, contentWidth);
  doc.text(titleLines, margin, y);

  y += titleLines.length * 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${profile.dietaryPreference} | ${profile.cuisineStyle} Cuisine | ${profile.fitnessGoal} (${profile.budgetTier}) | Generated ${new Date().toLocaleDateString()}`,
    margin,
    y,
  );

  y += 4;
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  // Metrics Summary Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  const colW = contentWidth / 4;
  const summaryCols = [
    {
      label: displayName ? `Profile: ${displayName}` : 'Profile',
      value: `${profile.age}y, ${profile.gender}, ${profile.heightCm}cm`,
      sub: `${profile.currentWeightKg}kg -> ${profile.targetWeightKg}kg`,
    },
    {
      label: 'BMI & BMR / TDEE',
      value: `BMI ${metrics.bmi} (${metrics.bmiCategory})`,
      sub: `BMR ${metrics.bmr} | TDEE ${metrics.tdee}`,
    },
    {
      label: 'Daily Target',
      value: `${metrics.dailyCalorieTarget.toLocaleString()} kcal / day`,
      sub: `Water: ${metrics.waterIntakeLiters} L / day`,
    },
    {
      label: 'Macros (P / C / F)',
      value: `${metrics.protein.grams}g / ${metrics.carbs.grams}g / ${metrics.fats.grams}g`,
      sub: `${metrics.protein.percentage}% / ${metrics.carbs.percentage}% / ${metrics.fats.percentage}%`,
    },
  ];

  summaryCols.forEach((col, idx) => {
    const x = margin + 4 + idx * colW;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const labelText = doc.splitTextToSize(col.label, colW - 6)[0] || col.label;
    doc.text(labelText, x, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(col.value, x, y + 12.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(col.sub, x, y + 18.5);
  });

  y += 30;

  if (plan.summaryNote) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const noteLines = doc.splitTextToSize(plan.summaryNote, contentWidth);
    ensureSpace(noteLines.length * 4.5 + 4);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 4.5 + 5;
  }

  // Days & Meals
  for (const day of plan.days) {
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text(day.day, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(5, 150, 105);
    const totalsText = `Total: ${day.totalCalories} kcal  |  P ${day.totalProteinG}g  |  C ${day.totalCarbsG}g  |  F ${day.totalFatsG}g`;
    doc.text(totalsText, pageWidth - margin, y, { align: 'right' });

    y += 2.5;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;

    for (const meal of day.meals) {
      const dishTitle = `${meal.slot}: ${meal.dishName} (${meal.portionSize})`;
      const dishLines = doc.splitTextToSize(dishTitle, contentWidth - 52);
      const tipLines = doc.splitTextToSize(`Prep tip: ${meal.prepTip}`, contentWidth - 4);
      const rowHeight = dishLines.length * 4.2 + tipLines.length * 3.8 + 5;

      ensureSpace(rowHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(dishLines, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      const macroStr = `${meal.calories} kcal  (${meal.proteinG}P / ${meal.carbsG}C / ${meal.fatsG}F)`;
      doc.text(macroStr, pageWidth - margin, y, { align: 'right' });

      y += dishLines.length * 4.2 + 0.8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      doc.text(tipLines, margin + 2, y);

      y += tipLines.length * 3.8 + 2.5;
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y, pageWidth - margin, y);
      y += 3.5;
    }

    y += 3;
  }

  // Categorized Smart Grocery Checklist
  ensureSpace(22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Smart Grocery Checklist', margin, y);
  y += 3;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  for (const category of GROCERY_CATEGORIES) {
    const items = groceryByCategory[category];
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(5, 150, 105);
    doc.text(category, margin, y);
    y += 4.5;

    if (items.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      doc.text('No items required', margin + 2, y);
      y += 5;
    } else {
      for (const item of items) {
        ensureSpace(5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(`[ ] ${item.name}`, margin + 2, y);
        doc.setTextColor(100, 116, 139);
        doc.text(`${item.quantity} ${item.unit}`, pageWidth - margin, y, {
          align: 'right',
        });
        y += 4.5;
      }
      y += 2;
    }
  }

  const filename =
    plan.horizon === 'weekly'
      ? 'nutriplan-weekly-diet-plan.pdf'
      : 'nutriplan-daily-diet-plan.pdf';
  doc.save(filename);
}
