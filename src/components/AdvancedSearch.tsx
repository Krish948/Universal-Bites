import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter, X } from 'lucide-react';

export interface AdvancedSearchFilters {
  priceRange: [number, number];
  calorieRange: [number, number];
  selectedDietary: string[];
  searchName: string;
  sortBy: 'name' | 'price-low' | 'price-high' | 'calories' | 'protein';
}

interface AdvancedSearchProps {
  filters: AdvancedSearchFilters;
  onFiltersChange: (next: AdvancedSearchFilters) => void;
  onApply: () => void;
  onReset: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const AdvancedSearch = ({ filters, onFiltersChange, onApply, onReset, isOpen, onClose }: AdvancedSearchProps) => {
  const dietaryOptions = [
    { id: 'veg', label: 'Vegetarian Only' },
    { id: 'nonveg', label: 'Non-Vegetarian' },
    { id: 'special', label: 'Daily Special' },
  ];

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ x: -400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -400, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="fixed left-0 top-0 h-full max-w-sm bg-background border-r shadow-lg overflow-y-auto"
      >
        <Card className="border-0 rounded-0">
          <CardHeader className="sticky top-0 bg-background border-b flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Advanced Search
            </CardTitle>
            <button onClick={onClose} className="p-1 hover:bg-muted rounded">
              <X className="w-4 h-4" />
            </button>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {/* Search Name */}
            <div>
              <Label>Search by name</Label>
              <Input
                placeholder="e.g., Dosa, Biryani..."
                value={filters.searchName}
                onChange={e => onFiltersChange({ ...filters, searchName: e.target.value })}
                className="mt-2"
              />
            </div>

            {/* Price Range */}
            <div>
              <Label>Price Range: ₹{filters.priceRange[0]} - ₹{filters.priceRange[1]}</Label>
              <Slider
                value={filters.priceRange}
                onValueChange={(range) => onFiltersChange({ ...filters, priceRange: range as [number, number] })}
                min={0}
                max={200}
                step={5}
                className="mt-3"
              />
            </div>

            {/* Calorie Range */}
            <div>
              <Label>Calorie Range: {filters.calorieRange[0]} - {filters.calorieRange[1]} kcal</Label>
              <Slider
                value={filters.calorieRange}
                onValueChange={(range) => onFiltersChange({ ...filters, calorieRange: range as [number, number] })}
                min={0}
                max={600}
                step={50}
                className="mt-3"
              />
            </div>

            {/* Dietary Options */}
            <div>
              <Label>Dietary Preferences</Label>
              <div className="space-y-2 mt-3">
                {dietaryOptions.map(option => (
                  <div key={option.id} className="flex items-center">
                    <Checkbox
                      id={option.id}
                      checked={filters.selectedDietary.includes(option.id)}
                      onCheckedChange={checked => {
                        const next = checked
                          ? [...filters.selectedDietary, option.id]
                          : filters.selectedDietary.filter(id => id !== option.id);

                        if (checked) {
                          onFiltersChange({ ...filters, selectedDietary: next });
                        } else {
                          onFiltersChange({ ...filters, selectedDietary: next });
                        }
                      }}
                    />
                    <Label htmlFor={option.id} className="ml-2 cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Sort By */}
            <div>
              <Label>Sort By</Label>
              <select
                value={filters.sortBy}
                onChange={e => onFiltersChange({ ...filters, sortBy: e.target.value as AdvancedSearchFilters['sortBy'] })}
                className="w-full mt-2 p-2 rounded border bg-background"
              >
                <option value="name">Name (A-Z)</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="calories">Calories (Low to High)</option>
                <option value="protein">Protein (High to Low)</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button onClick={onApply} className="flex-1 gradient-primary">
                Apply Filters
              </Button>
              <Button onClick={onReset} variant="outline" className="flex-1">
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};
