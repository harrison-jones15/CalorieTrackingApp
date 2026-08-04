import { LogEntry, MacroTargets } from '../types';

function totalsForItem(item: LogEntry) {
  const caloriesForItem = Number(item.calories ?? 0);
  const proteinForItem = Number(item.protein ?? 0);

  return { 
    caloriesForItem,
    proteinForItem 
  };
}

export function calculateDailyTotals(items: LogEntry[], target: MacroTargets) {
    const safeItems = Array.isArray(items) ? items : [];
    const targetCalories = typeof target?.calories === 'number' ? target.calories : 0;
    const consumed = safeItems.reduce(
        (acc, item) => {
            const { caloriesForItem, proteinForItem } = totalsForItem(item);
            acc.calories += isFinite(caloriesForItem) ? caloriesForItem : 0;
            acc.protein += isFinite(proteinForItem) ? proteinForItem : 0;
            return acc;
        },
        { calories: 0, protein: 0 }
    );
    
    const consumedCalories = Math.round(consumed.calories);
    const consumedProtein = Math.round(consumed.protein);
    const remainingCalories = Math.max(0, Math.round(targetCalories - consumedCalories));

    return {
        consumedCalories,
        consumedProtein,
        remainingCalories,
    };
}