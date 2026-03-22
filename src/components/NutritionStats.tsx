import { motion } from 'framer-motion';
import { MenuItem } from '@/data/menuData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Zap, Droplet } from 'lucide-react';

interface NutritionStatsProps {
  item: MenuItem;
}

export const NutritionStats = ({ item }: NutritionStatsProps) => {
  const nutrients = [
    { label: 'Calories', value: item.calories, icon: Flame, unit: 'kcal', color: 'text-orange-500' },
    { label: 'Protein', value: item.protein, icon: Zap, unit: 'g', color: 'text-blue-500' },
    { label: 'Fats', value: item.fats, icon: Droplet, unit: 'g', color: 'text-red-500' },
  ];

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-sm">Nutritional Information</h4>
      <div className="grid grid-cols-3 gap-2">
        {nutrients.map(nutrient => {
          const Icon = nutrient.icon;
          return (
            <motion.div
              key={nutrient.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-2 rounded-lg bg-muted/50"
            >
              <div className={`flex items-center gap-1 mb-1 ${nutrient.color}`}>
                <Icon className="w-3 h-3" />
                <span className="text-xs font-semibold">{nutrient.label}</span>
              </div>
              <p className="text-sm font-bold">{nutrient.value}{nutrient.unit}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
